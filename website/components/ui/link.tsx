import { type RenderProp, renderElement } from "@ui-sdk/react/primitive";

import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type LinkVariantProps, link } from "styled-system/recipes";
import type { SystemStyleObject } from "styled-system/types";

export interface LinkProps extends HTMLDreamyProps<"a">, LinkVariantProps {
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

type LinkBaseProps = Omit<React.ComponentPropsWithoutRef<"a">, keyof SystemStyleObject> & {
    isExternal?: boolean;
    render?: RenderProp<Record<string, never>>;
};

function LinkBase({ isExternal, render, rel, target, className, ...props }: LinkBaseProps) {
    const resolvedTarget = target ?? (isExternal ? "_blank" : undefined);
    const resolvedRel = rel ?? (resolvedTarget === "_blank" ? "noopener noreferrer" : undefined);

    if (render) {
        return renderElement(
            "a",
            {
                ...props,
                ...(resolvedTarget !== undefined ? { target: resolvedTarget } : {}),
                ...(resolvedRel !== undefined ? { rel: resolvedRel } : {}),
                className: className || undefined
            },
            render
        );
    }

    return (
        <a
            {...props}
            className={className || undefined}
            rel={resolvedRel}
            target={resolvedTarget}
        />
    );
}

const StyledLink = dreamy(LinkBase, link, {
    forwardProps: ["isExternal", "render"]
});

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
    return <StyledLink {...props} />;
}
