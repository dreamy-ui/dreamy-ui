import { defineSlotRecipe } from "@pandacss/dev";

export const jsonTreeView = defineSlotRecipe({
    className: "json-tree-view",
    description:
        "An interactive JSON tree viewer with syntax-highlighted semantic token colors, collapsible branches, preview counts, indentation guide lines, circular reference safety, and hover copy actions.",
    slots: [
        "root",
        "tree",
        "item",
        "row",
        "indicator",
        "spacer",
        "group",
        "key",
        "punctuation",
        "value",
        "preview",
        "typeTag",
        "copyButton",
        "empty"
    ],
    jsx: [
        "JsonTreeView.Root",
        "JsonTreeView.Key",
        "JsonTreeView.Punctuation",
        "JsonTreeView.Value",
        "JsonTreeView.Preview"
    ],
    base: {
        root: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            fontFamily: "mono",
            fontSize: "var(--json-tree-font-size)",
            lineHeight: "1.6",
            color: "fg",
            overflowX: "auto",
            "--json-tree-indent": "1.25rem"
        },
        tree: {
            display: "flex",
            flexDirection: "column",
            width: "full",
            minWidth: "max-content",
            outline: "none"
        },
        item: {
            display: "flex",
            flexDirection: "column",
            outline: "none",
            "&:focus-visible > [data-slot=tree-label], &:focus-visible > [data-slot=row]": {
                outline: "2px solid",
                outlineColor: "{colors.primary}",
                outlineOffset: "-2px"
            }
        },
        row: {
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "1",
            minHeight: "var(--json-tree-row-height)",
            paddingInline: "var(--json-tree-row-padding-x)",
            borderRadius: "l1",
            cursor: "default",
            transition: "background-color 120ms {easings.default}",
            "&[data-branch]": {
                cursor: "pointer"
            },
            _hover: {
                bg: "{colors.alpha.50}",
                "& [data-slot=copyButton]": {
                    opacity: 1
                }
            },
            _focusWithin: {
                "& [data-slot=copyButton]": {
                    opacity: 1
                }
            },
            "&[data-selected]": {
                bg: "{colors.primary.subtle}"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        indicator: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            width: "var(--json-tree-icon-size)",
            height: "var(--json-tree-icon-size)",
            color: "fg.disabled",
            transition: "transform 150ms {easings.default}, color 120ms {easings.default}",
            "&[data-expanded]": {
                transform: "rotate(90deg)"
            },
            "&:hover": {
                color: "fg"
            },
            "& svg": {
                width: "var(--json-tree-icon-size)",
                height: "var(--json-tree-icon-size)"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        spacer: {
            display: "inline-block",
            flexShrink: 0,
            width: "var(--json-tree-icon-size)",
            height: "var(--json-tree-icon-size)"
        },
        group: {
            position: "relative",
            display: "grid",
            gridTemplateRows: "1fr",
            paddingInlineStart: "var(--json-tree-indent)",
            opacity: 1,
            transition:
                "grid-template-rows 180ms {easings.default}, opacity 140ms {easings.default}",
            "& > [data-slot='json-tree-group-inner']": {
                minHeight: 0,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column"
            },
            "&[data-starting-style], &[data-ending-style]": {
                gridTemplateRows: "0fr",
                opacity: 0
            },
            "&[hidden]": {
                display: "none"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        key: {
            color: "info.subtleFg",
            fontWeight: "medium",
            whiteSpace: "nowrap",
            "&[data-index]": {
                color: "fg.disabled",
                fontWeight: "normal"
            },
            "&[data-root]": {
                color: "fg.medium",
                fontWeight: "semibold"
            }
        },
        punctuation: {
            color: "fg.disabled",
            whiteSpace: "pre"
        },
        value: {
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            "&[data-kind=string]": {
                color: "success.subtleFg"
            },
            "&[data-kind=number], &[data-kind=bigint]": {
                color: "info.subtleFg"
            },
            "&[data-kind=boolean]": {
                color: "warning.subtleFg",
                fontWeight: "medium"
            },
            "&[data-kind=null], &[data-kind=undefined]": {
                color: "fg.disabled",
                fontStyle: "italic"
            },
            "&[data-kind=date], &[data-kind=regexp]": {
                color: "error.subtleFg"
            },
            "&[data-kind=symbol], &[data-kind=function]": {
                color: "fg.medium",
                fontStyle: "italic"
            },
            "&[data-kind=circular]": {
                color: "error.subtleFg",
                fontWeight: "medium"
            }
        },
        preview: {
            color: "fg.disabled",
            fontSize: "0.9em",
            whiteSpace: "nowrap",
            marginInlineStart: "0.5"
        },
        typeTag: {
            color: "fg.disabled",
            fontSize: "0.78em",
            paddingInline: "1.5",
            borderRadius: "l1",
            bg: "{colors.alpha.50}",
            marginInlineStart: "1",
            lineHeight: "1.4",
            whiteSpace: "nowrap"
        },
        copyButton: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            marginInlineStart: "1.5",
            width: "var(--json-tree-copy-size)",
            height: "var(--json-tree-copy-size)",
            borderRadius: "l1",
            color: "fg.disabled",
            cursor: "pointer",
            opacity: 0,
            transition: "opacity 120ms {easings.default}, background-color 120ms {easings.default}, color 120ms {easings.default}",
            "&:hover": {
                bg: "{colors.alpha.100}",
                color: "fg"
            },
            "&[data-copied]": {
                opacity: 1,
                color: "success.subtleFg"
            },
            "& svg": {
                width: "calc(var(--json-tree-copy-size) - 6px)",
                height: "calc(var(--json-tree-copy-size) - 6px)"
            },
            _focusVisible: {
                opacity: 1,
                outline: "2px solid",
                outlineColor: "{colors.primary}",
                outlineOffset: "1px"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transition: "none"
            }
        },
        empty: {
            color: "fg.disabled",
            fontStyle: "italic",
            padding: "2"
        }
    },
    variants: {
        variant: {
            surface: {
                root: {
                    bg: "{colors.bg.surface}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border}",
                    borderRadius: "l3",
                    padding: "var(--json-tree-padding)"
                }
            },
            subtle: {
                root: {
                    bg: "{colors.bg.subtle}",
                    borderWidth: "1px",
                    borderStyle: "solid",
                    borderColor: "{colors.border}",
                    borderRadius: "l3",
                    padding: "var(--json-tree-padding)"
                }
            },
            plain: {
                root: {
                    bg: "transparent",
                    borderWidth: "0",
                    padding: "0"
                }
            }
        },
        showLines: {
            true: {
                group: {
                    _before: {
                        content: '""',
                        position: "absolute",
                        insetStart: "calc(var(--json-tree-icon-size) / 2 + var(--json-tree-row-padding-x))",
                        top: "0",
                        bottom: "0",
                        width: "1px",
                        bg: "{colors.border}",
                        pointerEvents: "none"
                    }
                }
            },
            false: {}
        },
        size: {
            sm: {
                root: {
                    "--json-tree-font-size": "{fontSizes.xs}",
                    "--json-tree-row-height": "{sizes.6}",
                    "--json-tree-row-padding-x": "{spacing.1}",
                    "--json-tree-padding": "{spacing.2.5}",
                    "--json-tree-icon-size": "{sizes.3.5}",
                    "--json-tree-copy-size": "{sizes.5}"
                }
            },
            md: {
                root: {
                    "--json-tree-font-size": "{fontSizes.sm}",
                    "--json-tree-row-height": "{sizes.7}",
                    "--json-tree-row-padding-x": "{spacing.1.5}",
                    "--json-tree-padding": "{spacing.3.5}",
                    "--json-tree-icon-size": "{sizes.4}",
                    "--json-tree-copy-size": "{sizes.5.5}"
                }
            },
            lg: {
                root: {
                    "--json-tree-font-size": "{fontSizes.md}",
                    "--json-tree-row-height": "{sizes.8}",
                    "--json-tree-row-padding-x": "{spacing.2}",
                    "--json-tree-padding": "{spacing.4}",
                    "--json-tree-icon-size": "{sizes.4.5}",
                    "--json-tree-copy-size": "{sizes.6}"
                }
            }
        }
    },
    defaultVariants: {
        variant: "surface",
        size: "md",
        showLines: true
    }
});
