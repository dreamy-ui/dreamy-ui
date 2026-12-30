import { splitProps } from "@dreamy-ui/react/rsc";

import { cx } from "styled-system/css";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import {
    type GridItemProperties,
    type GridProperties,
    grid,
    gridItem
} from "styled-system/patterns";

export interface GridProps
    extends Omit<HTMLDreamyProps<"div">, keyof GridProperties | "render">,
        GridProperties {}

/**
 * Grid component — responsive CSS grid layout container.
 *
 * @see Docs https://dreamy-ui.com/docs/components/grid
 *
 * @example
 * ```tsx
 * <Grid columns={3} gap={4}>
 *   <GridItem>1</GridItem>
 *   <GridItem>2</GridItem>
 *   <GridItem>3</GridItem>
 * </Grid>
 * ```
 */
export function Grid(props: GridProps) {
    const [patternProps, { className, ...restProps }] = splitProps(props, [
        "gap",
        "columnGap",
        "rowGap",
        "columns",
        "minChildWidth"
    ]);

    return (
        <dreamy.div
            className={cx(grid(patternProps), className as string | undefined)}
            {...restProps}
        />
    );
}

export interface GridItemProps
    extends Omit<HTMLDreamyProps<"div">, keyof GridItemProperties | "render">,
        GridItemProperties {}

/**
 * Grid Item — child cell within a grid layout.
 *
 * @see Docs https://dreamy-ui.com/docs/components/grid
 */
export function GridItem(props: GridItemProps) {
    const [patternProps, { className, ...restProps }] = splitProps(props, [
        "colSpan",
        "rowSpan",
        "colStart",
        "rowStart",
        "colEnd",
        "rowEnd"
    ]);

    return (
        <dreamy.div
            className={cx(gridItem(patternProps), className as string | undefined)}
            {...restProps}
        />
    );
}
