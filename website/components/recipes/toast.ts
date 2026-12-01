import { defineParts } from "@dreamy-ui/panda-preset";
import { defineRecipe } from "@pandacss/dev";

const parts = defineParts({
    root: { selector: "&" },
    icon: { selector: "& [data-part='icon']" },
    title: { selector: "& [data-part='title']" },
    description: { selector: "& [data-part='description']" },
    container: { selector: "& [data-part='container']" },
    action: { selector: "& [data-part='action']" },
    cancel: { selector: "& [data-part='cancel']" },
    close: { selector: "& [data-part='close']" }
});

export { parts as toastParts };

export const toast = defineRecipe({
    className: "toast",
    description:
        "A transient toast notification with icon, title, description, and close button for brief feedback. Default styling uses panel background with blur, border, and shadow; status drives icon color — no recipe variant keys beyond size.",
    staticCss: ["*"],
    jsx: ["Toast"],
    base: parts({
        root: {
            "--y": "calc(var(--toast-index, 0) * -12px)",
            position: "absolute",
            insetInline: 0,
            bottom: 0,
            listStyle: "none",
            w: "fit-content",
            maxWidth: "100%",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            paddingX: 4,
            paddingY: 3,
            borderRadius: "l2",
            gap: 2,
            boxShadow: "md",
            zIndex: "calc(var(--z-index-toast, 100) - var(--toast-index, 0))",
            overflow: "hidden",
            height: "var(--toast-height, auto)",
            pointerEvents: "auto",
            userSelect: "none",
            translate: "var(--toast-swipe-x, 0px) calc(var(--y, 0px) + var(--toast-swipe-y, 0px))",
            scale: "calc(1 - var(--toast-index, 0) * 0.05)",
            transitionProperty: "translate, scale, opacity, height",
            transitionDuration: "400ms",
            "[data-side='top'] &": {
                top: 0,
                bottom: "auto",
                "--y": "calc(var(--toast-index, 0) * 12px)"
            },
            "[data-align='end'] &": {
                marginInlineStart: "auto"
            },
            "[data-align='center'] &": {
                marginInline: "auto"
            },
            "&:not([data-front], [data-expanded])": {
                height: "var(--toast-front-height, auto)"
            },
            "&[data-expanded]": {
                "--y": "calc(-1 * (var(--toast-offset, 0px) + var(--toast-index, 0) * 12px))",
                scale: "1"
            },
            "[data-side='top'] &[data-expanded]": {
                "--y": "calc(var(--toast-offset, 0px) + var(--toast-index, 0) * 12px)"
            },
            "&[data-swiping]": {
                transition: "none"
            },
            "[data-variant='default']&": {
                bg: "bg.panel",
                backdropFilter: "blur({blurs.base})",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "border"
            },
            "@media (prefers-reduced-motion: reduce)": {
                transitionProperty: "opacity"
            }
        },
        container: {
            display: "flex",
            flexDirection: "column",
            gap: 0.5
        },
        action: {
            flexShrink: 0
        },
        cancel: {
            flexShrink: 0
        },
        title: {
            fontWeight: "semibold",
            fontSize: "md",
            textWrap: "wrap",
            display: "flex",
            alignItems: "center",
            gap: 2,
            margin: 0,
            "[data-closable]&": {
                mr: 4
            }
        },
        description: {
            ml: 7,
            margin: 0
        },
        icon: {
            width: "5",
            height: "5",
            flexShrink: 0,
            "[data-status='success']&, [data-type='success']&": {
                color: "{colors.success}",
                fill: "{colors.success}",
                stroke: "{colors.success}"
            },
            "[data-status='warning']&, [data-type='warning']&": {
                color: "{colors.warning}",
                fill: "{colors.warning}"
            },
            "[data-status='error']&, [data-type='error']&": {
                color: "{colors.error}",
                fill: "{colors.error}"
            },
            "[data-status='info']&, [data-type='info']&": {
                color: "{colors.info}",
                fill: "{colors.info}",
                stroke: "{colors.info}"
            },
            "[data-status='loading']&, [data-type='loading']&": {
                color: "{colors.info}",
                fill: "{colors.info}",
                stroke: "{colors.info}"
            }
        },
        close: {
            position: "absolute",
            top: 1,
            right: 1
        }
    })
});
