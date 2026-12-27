import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type SkeletonVariantProps, skeleton } from "styled-system/recipes";

export interface SkeletonProps extends HTMLDreamyProps<"div">, SkeletonVariantProps {}

const StyledSkeleton = dreamy("div", skeleton);

/**
 * Skeleton component — loading placeholder block.
 *
 * @see Docs https://dreamy-ui.com/docs/components/skeleton
 *
 * @example
 * ```tsx
 * <Skeleton h="4" w="full" />
 * ```
 */
export function Skeleton(props: SkeletonProps) {
    return <StyledSkeleton {...props} />;
}

export interface SkeletonTextProps extends SkeletonProps {
    /**
     * Number of lines to display.
     * @default 1
     */
    lines?: number;
}

/**
 * SkeletonText component — multi-line text loading placeholder.
 *
 * @see Docs https://dreamy-ui.com/docs/components/skeleton
 *
 * @example
 * ```tsx
 * <SkeletonText lines={3} />
 * ```
 */
export function SkeletonText(props: SkeletonTextProps) {
    const { lines = 1, id, "data-testid": dataTestId, children, ...rest } = props as SkeletonTextProps & {
        "data-testid"?: string;
    };

    if (rest.isLoaded) {
        return (
            <div
                data-skeleton-text-wrapper
                data-testid={dataTestId}
                id={id}
            >
                <StyledSkeleton
                    data-skeleton-text
                    {...rest}
                >
                    {children}
                </StyledSkeleton>
            </div>
        );
    }

    return (
        <div
            data-skeleton-text-wrapper
            data-testid={dataTestId}
            id={id}
        >
            {Array.from({ length: lines }).map((_, index) => (
                <StyledSkeleton
                    data-skeleton-text
                    key={index}
                    {...rest}
                />
            ))}
        </div>
    );
}
