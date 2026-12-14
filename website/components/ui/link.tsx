import { splitProps } from "@dreamy-ui/react/rsc";
import { type RenderProp, renderElement } from "@ui-sdk/react/primitive";

import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy, splitCssProps } from "styled-system/jsx";
import { type TextProperties, text } from "styled-system/patterns";

export interface LinkProps extends HTMLDreamyProps<"a">, TextProperties {
    /**
     * Sets `target="_blank"` (and `rel="noopener noreferrer"` when `rel` is omitted) on the link.
     * If `true`, the link will open in a new tab.
     */
    isExternal?: boolean;
    /**
     * Renders the link as another element or framework link component (e.g. Next.js `Link`,
     * React Router `Link`, or TanStack Router `Link`). Supports a React element or a render function.
     */
    render?: RenderProp<Record<string, never>>;
}

/**
 * Link component — styled anchor for navigation.
 *
 * @see Docs https://dreamy-ui.com/docs/components/link
 *
 * @example
 * ```tsx
 * <Link href="/docs">Documentation</Link>
 * ```
 */
export function Link(props: LinkProps) {
    const { isExternal, render, className, rel, target, ...rest } = props;

    const [patternProps, restProps] = splitProps(rest, ["variant", "size"]);
    const resolvedTarget = target ?? (isExternal ? "_blank" : undefined);
    const resolvedRel = rel ?? (isExternal ? "noopener noreferrer" : undefined);

    const [cssProps, domProps] = splitCssProps(restProps);
    const {
        as: _as,
        asChild: _asChild,
        unstyled,
        ...elementProps
    } = domProps as Record<string, unknown> & {
        as?: unknown;
        asChild?: unknown;
        unstyled?: boolean;
    };
    const { css: cssProp, ...styleProps } = cssProps as Record<string, unknown> & {
        css?: Parameters<typeof css>[0];
    };

    const patternClass = unstyled
        ? undefined
        : text({
              variant: "link",
              ...patternProps
          });
    const userStyleClass =
        Object.keys(styleProps).length > 0 || cssProp
            ? css(styleProps as Parameters<typeof css>[0], cssProp)
            : undefined;
    const mergedClassName = cx(patternClass, userStyleClass, className as string | undefined);

    if (render) {
        return renderElement(
            "a",
            {
                ...elementProps,
                ...(resolvedTarget !== undefined ? { target: resolvedTarget } : {}),
                ...(resolvedRel !== undefined ? { rel: resolvedRel } : {}),
                className: mergedClassName || undefined
            },
            render
        );
    }

    const { unstyled: _unstyled, ...dreamyProps } = domProps as Record<string, unknown> & {
        unstyled?: boolean;
    };

    return (
        <dreamy.a
            {...(dreamyProps as HTMLDreamyProps<"a">)}
            className={mergedClassName}
            rel={resolvedRel}
            target={resolvedTarget}
        />
    );
}
