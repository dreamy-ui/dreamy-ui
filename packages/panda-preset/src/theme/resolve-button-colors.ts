import { getContrastColor } from "@/theme/contrast";
import { getPresetOptions } from "@/theme/preset";

export function resolveButtonColors(): void {
    const options = getPresetOptions();

    if (options.primaryColor && !options.buttonPrimaryTextColor) {
        if (typeof options.primaryColor === "string") {
            options.buttonPrimaryTextColor = getContrastColor(options.primaryColor);
        } else {
            options.buttonPrimaryTextColor = {
                light: getContrastColor(options.primaryColor.light),
                dark: getContrastColor(options.primaryColor.dark)
            };
        }
    }

    if (options.secondaryColor && !options.buttonSecondaryTextColor) {
        if (typeof options.secondaryColor === "string") {
            options.buttonSecondaryTextColor = getContrastColor(options.secondaryColor);
        } else {
            options.buttonSecondaryTextColor = {
                light: getContrastColor(options.secondaryColor.light),
                dark: getContrastColor(options.secondaryColor.dark)
            };
        }
    }
}
