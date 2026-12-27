import { defineSlotRecipe } from "@pandacss/dev";

export const inputGroup = defineSlotRecipe({
    className: "inputGroup",
    description:
        "An input group that attaches prefix/suffix blocks or inline addons to a text input. Prefix and suffix use a soft tinted background and border merged with the input's border radius — no variant options.",
    slots: ["root", "prefix", "suffix", "startAddon", "endAddon"],
    jsx: [
        "Input.Group",
        "Input.Prefix",
        "Input.Suffix",
        "Input.StartAddon",
        "Input.EndAddon",
        "Input.Clear"
    ],
    base: {
        root: {
            display: "flex",
            alignItems: "stretch",
            width: "fit-content",
            position: "relative",
            isolation: "isolate",
            "& > input, & > textarea": {
                flex: 1,
                minWidth: 0
            },
            "& [data-part='clear'], & [data-slot='input-clear']": {
                position: "absolute",
                top: "50%",
                insetInlineEnd: 1.5,
                transform: "translateY(-50%)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "6",
                height: "6",
                borderRadius: "l1",
                color: "fg.medium",
                cursor: "pointer",
                bg: "transparent",
                border: "none",
                zIndex: 1,
                _hover: {
                    color: "fg",
                    bg: "alpha.100"
                },
                _focusVisible: {
                    outline: "2px solid {colors.primary}",
                    outlineOffset: "1px"
                },
                _disabled: {
                    opacity: 0.4,
                    cursor: "not-allowed"
                }
            },
            "&:has([data-part='end-addon']) [data-part='clear'], &:has([data-part='end-addon']) [data-slot='input-clear']":
                {
                    insetInlineEnd: "2.5rem"
                },
            "&:has([data-part='suffix']) > [data-part='clear'], &:has([data-part='suffix']) > [data-slot='input-clear']":
                {
                    position: "relative",
                    top: "auto",
                    insetInlineEnd: "auto",
                    transform: "none",
                    alignSelf: "center",
                    flexShrink: 0,
                    marginInlineStart: "-2rem",
                    marginInlineEnd: "0.5rem"
                }
        },
        prefix: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "0 0 auto",
            flexShrink: 0,
            width: "auto",
            whiteSpace: "nowrap",
            px: 3,
            bg: "alpha.50",
            border: "1px solid",
            borderColor: "border",
            borderEnd: "none",
            borderStartRadius: "l2"
        },
        suffix: {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "0 0 auto",
            flexShrink: 0,
            width: "auto",
            whiteSpace: "nowrap",
            px: 3,
            bg: "alpha.50",
            border: "1px solid",
            borderColor: "border",
            borderStart: "none",
            borderEndRadius: "l2"
        },
        startAddon: {
            position: "absolute",
            top: "50%",
            insetInlineStart: 0,
            transform: "translateY(-50%)",
            flex: "0 0 auto",
            width: "2.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            zIndex: 1
        },
        endAddon: {
            position: "absolute",
            top: "50%",
            insetInlineEnd: 0,
            transform: "translateY(-50%)",
            flex: "0 0 auto",
            width: "2.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            whiteSpace: "nowrap",
            zIndex: 1
        }
    }
});
