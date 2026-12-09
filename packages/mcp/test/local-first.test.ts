import { afterEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getComponentSourceBundle } from "../src/lib/component-data";
import { listLocalComponentIds, readLocalComponent, readLocalRecipe } from "../src/lib/local";

const tempDirs: string[] = [];

function createTempProject() {
	const dir = mkdtempSync(join(tmpdir(), "dreamy-mcp-"));
	tempDirs.push(dir);
	return dir;
}

afterEach(() => {
	while (tempDirs.length > 0) {
		const dir = tempDirs.pop();
		if (dir) {
			rmSync(dir, { recursive: true, force: true });
		}
	}
});

describe("MCP local-first resolution", () => {
	test("reads local component and recipe from dreamy.json paths before server fallback", async () => {
		const root = createTempProject();
		mkdirSync(join(root, "src/ui"), { recursive: true });
		mkdirSync(join(root, "src/recipes"), { recursive: true });
		mkdirSync(join(root, "src/patterns"), { recursive: true });

		writeFileSync(
			join(root, "dreamy.json"),
			JSON.stringify({
				tsx: true,
				paths: {
					components: "src/ui",
					recipes: "src/recipes",
					patterns: "src/patterns"
				}
			}),
			"utf-8"
		);

		writeFileSync(
			join(root, "src/ui/custom-card.tsx"),
			`import { customCard } from "styled-system/recipes";
export interface CustomCardProps { title: string; }
export function CustomCard({ title }: CustomCardProps) {
  return <div className={customCard()}>{title}</div>;
}
`,
			"utf-8"
		);

		writeFileSync(
			join(root, "src/recipes/custom-card.ts"),
			`import { defineRecipe } from "@pandacss/dev";
export const customCard = defineRecipe({
  className: "custom-card",
  variants: { tone: { soft: {}, solid: {} } },
  defaultVariants: { tone: "soft" }
});
`,
			"utf-8"
		);

		expect(listLocalComponentIds(root)).toEqual(["custom-card"]);
		const localComp = readLocalComponent("custom-card", root);
		expect(localComp?.recipeIds).toEqual(["custom-card"]);

		const localRec = readLocalRecipe("custom-card", "custom-card", root);
		expect(localRec?.fileName).toBe("custom-card.ts");

		const bundle = await getComponentSourceBundle("custom-card", root);
		expect(bundle.ok).toBe(true);
		if (bundle.ok) {
			expect(bundle.data.sourceOrigin).toBe("local");
			expect(bundle.data.recipes[0]?.origin).toBe("local");
		}
	});
});
