import { describe, expect, it } from "bun:test";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { updateSplitJsxProps } from "../src/plugin/update-split-jsx-props";

const SAMPLE_HELPER = `const hasOwn = Object.prototype.hasOwnProperty

export function splitJsxProps(props, shouldForward, variantSet, isCssProperty) {
  for (const key in props) {
    if (!hasOwn.call(props, key)) continue
    const value = props[key]
    if (shouldForward(key)) {
      continue
    } else if (isCssProperty(key)) {
      continue
    }
  }
}
`;

describe("updateSplitJsxProps", () => {
    it("handles concurrent calls in the same millisecond without ENOENT", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-helper-"));
        try {
            const helperPath = path.join(dir, "helper.js");
            await fs.writeFile(helperPath, SAMPLE_HELPER);

            await Promise.all([
                updateSplitJsxProps(dir),
                updateSplitJsxProps(dir),
                updateSplitJsxProps(dir),
                updateSplitJsxProps(dir)
            ]);

            const updated = await fs.readFile(helperPath, "utf8");
            expect(updated).toContain("function dreamyUiIsDataProp(key, value)");
            expect(updated).toContain("} else if (isCssProperty(key) && !dreamyUiIsDataProp(key, value)) {");

            const files = await fs.readdir(dir);
            expect(files).toEqual(["helper.js"]);
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });

    it("throws without modifying helper.js when the insertion marker is missing", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-helper-missing-"));
        const original = `export function splitJsxProps(props, shouldForward, variantSet, isCssProperty) {
  for (const key in props) {
    if (shouldForward(key)) {
      continue
    } else if (isCssProperty(key)) {
      continue
    }
  }
}
`;
        try {
            const helperPath = path.join(dir, "helper.js");
            await fs.writeFile(helperPath, original);

            await expect(updateSplitJsxProps(dir)).rejects.toThrow("insertion marker");
            expect(await fs.readFile(helperPath, "utf8")).toBe(original);
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });

    it("patches helper.mjs when index.mjs is present", async () => {
        const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dreamy-helper-mjs-"));
        try {
            await fs.writeFile(path.join(dir, "index.mjs"), "");
            const helperPath = path.join(dir, "helper.mjs");
            await fs.writeFile(helperPath, SAMPLE_HELPER);

            await updateSplitJsxProps(dir);
            const updated = await fs.readFile(helperPath, "utf8");
            expect(updated).toContain("function dreamyUiIsDataProp(key, value)");
        } finally {
            await fs.rm(dir, { recursive: true, force: true });
        }
    });
});
