import { Link as DreamyLink, type LinkProps as DreamyLinkProps } from "@/ui";
import type { Ref } from "react";
import { Link as ReactRouterLink, type LinkProps as ReactRouterLinkProps } from "react-router";

export interface LinkProps
    extends Omit<DreamyLinkProps, "relative">,
        Omit<ReactRouterLinkProps, Exclude<keyof DreamyLinkProps, "relative">> {
    ref?: Ref<HTMLAnchorElement>;
}

export function Link({
    to,
    replace,
    state,
    relative,
    reloadDocument,
    preventScrollReset,
    discover,
    viewTransition,
    prefetch,
    ref,
    ...props
}: LinkProps) {
    return (
        <DreamyLink
            {...props}
            ref={ref}
            render={
                <ReactRouterLink
                    discover={discover}
                    prefetch={prefetch}
                    preventScrollReset={preventScrollReset}
                    relative={relative}
                    reloadDocument={reloadDocument}
                    replace={replace}
                    state={state}
                    to={to}
                    viewTransition={viewTransition}
                />
            }
        />
    );
}

export { DreamyLink, ReactRouterLink };
