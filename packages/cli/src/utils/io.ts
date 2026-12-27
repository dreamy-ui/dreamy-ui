import { mkdirSync } from "node:fs";

export function ensureDir(dirPath: string): void {
	mkdirSync(dirPath, { recursive: true });
}
