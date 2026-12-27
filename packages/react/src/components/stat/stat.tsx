import type { SVGProps } from "react";

export const ArrowUpIcon = (props: SVGProps<SVGSVGElement>) => {
    const isDecorative = !props["aria-label"] && !props["aria-labelledby"];
    return (
        <svg
            aria-hidden={isDecorative ? true : undefined}
            fill="none"
            focusable="false"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path d="m5 12 7-7 7 7" />
            <path d="M12 19V5" />
        </svg>
    );
};

export const ArrowDownIcon = (props: SVGProps<SVGSVGElement>) => {
    const isDecorative = !props["aria-label"] && !props["aria-labelledby"];
    return (
        <svg
            aria-hidden={isDecorative ? true : undefined}
            fill="none"
            focusable="false"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path d="M12 5v14" />
            <path d="m19 12-7 7-7-7" />
        </svg>
    );
};
