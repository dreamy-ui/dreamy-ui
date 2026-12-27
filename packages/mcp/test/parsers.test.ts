import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseDocs, stripMdxForLlm } from "../src/lib/parse-docs";
import { parseComponentProps, selectPrimaryInterfaces } from "../src/lib/parse-props";
import { parseRecipe } from "../src/lib/parse-recipe";

const PUBLIC_DIR = resolve(import.meta.dir, "../../../website/public");

describe("MCP parser regressions (TOOL-07, TOOL-08, TOOL-14)", () => {
	test("TOOL-07: handles JSDoc apostrophes, generic extends, nested types, and empty primary interfaces", () => {
		const ratingSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "components/rating.json"), "utf-8")
		).file.content;
		const ratingIfaces = parseComponentProps(ratingSrc);
		const ratingRoot = ratingIfaces.find((iface) => iface.name === "RatingRootProps");
		expect(ratingRoot).toBeDefined();
		expect(ratingRoot?.props.map((p) => p.name)).toEqual([
			"icon",
			"invalid",
			"render",
			"children"
		]);
		expect(ratingRoot?.extendsTypes.some((e) => e.includes("<") && !e.includes(">"))).toBe(false);

		const boxSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "components/box.json"), "utf-8")
		).file.content;
		const boxSelected = selectPrimaryInterfaces(parseComponentProps(boxSrc), "Box");
		expect(boxSelected.length).toBeGreaterThan(0);
		expect(boxSelected[0]?.name).toBe("BoxProps");

		const nestedSrc = `
export interface SampleProps {
  /** Example: { a: 1 } and star's tip */
  title?: string;
  onChange?: (value: {
    innerA: string;
    innerB: number;
  }) => void;
  disabled?: boolean;
}
`;
		const sample = parseComponentProps(nestedSrc)[0];
		expect(sample?.props.map((p) => p.name)).toEqual(["title", "onChange", "disabled"]);
	});

	test("TOOL-08: parses quoted size variants and indirect getColorSchemes refs", () => {
		const buttonSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "recipes/button.json"), "utf-8")
		).file.content;
		const buttonRecipe = parseRecipe("button", buttonSrc);
		expect(buttonRecipe.variants.size).toContain("2xl");

		const drawerSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "recipes/drawer.json"), "utf-8")
		).file.content;
		const drawerRecipe = parseRecipe("drawer", drawerSrc);
		expect(drawerRecipe.variants.size).toContain("2xl");
		expect(drawerRecipe.variants.size).toContain("8xl");

		const checkboxSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "recipes/checkbox.json"), "utf-8")
		).file.content;
		const checkboxRecipe = parseRecipe("checkbox", checkboxSrc);
		expect(checkboxRecipe.variants.scheme).toContain("primary");

		const progressCircularSrc = JSON.parse(
			readFileSync(resolve(PUBLIC_DIR, "recipes/progress-circular.json"), "utf-8")
		).file.content;
		const progressCircularRecipe = parseRecipe("progress-circular", progressCircularSrc);
		expect(progressCircularRecipe.variants.scheme).toContain("primary");
	});

	test("TOOL-14: parseDocs masks fenced headings, unquotes frontmatter, and preserves generics", () => {
		const mdx = `---
title: "Button"
description: 'Does cool things'
---

## Real
\`\`\`md
## Fake heading in code block
\`\`\`
More in Real
\`\`\`tsx
<Real />
\`\`\`
`;
		const parsed = parseDocs(mdx);
		expect(parsed.frontmatter.title).toBe("Button");
		expect(parsed.frontmatter.description).toBe("Does cool things");
		expect(parsed.examples.map((ex) => ex.title)).toEqual(["Real", "Real (2)"]);
		expect(parsed.examples[1]?.code).toBe("<Real />");

		const stripped = stripMdxForLlm(
			'Keep Array<string> and strip <MyComp foo="a>b" /> cleanly.'
		);
		expect(stripped).toContain("Array<string>");
		expect(stripped).not.toContain("MyComp");
		expect(stripped).not.toContain('b"');
	});
});
