import { z } from "zod";

export function componentIdSchema(componentIds: string[]) {
	if (componentIds.length > 0) {
		return z
			.enum(componentIds as [string, ...string[]])
			.describe("The Dreamy UI component id in kebab-case (e.g. switch, date-picker)");
	}

	return z
		.string()
		.min(1)
		.regex(/^[a-z0-9][a-z0-9-]*$/i, "Component id must contain only letters, numbers, and hyphens")
		.describe(
			"The Dreamy UI component id in kebab-case (e.g. switch, date-picker). Component list is currently unavailable."
		);
}
