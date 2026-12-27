import { Grid, GridItem } from "@/ui";
import type { Meta } from "@storybook/react-vite";

export default {
    title: "Grid"
} satisfies Meta;

export function Base() {
    return (
        <Grid
            color="white"
            columns={3}
            w="full"
        >
            <GridItem
                bg="green.400"
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
            <GridItem
                bg="green.400"
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
        </Grid>
    );
}

export function UsingColSpanAndRowSpan() {
    return (
        <Grid
            color="white"
            columns={3}
            w="full"
        >
            <GridItem
                bg="green.400"
                colSpan={2}
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
                rowSpan={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
        </Grid>
    );
}

export function MinChildWidth() {
    return (
        <Grid
            color="white"
            minChildWidth="150px"
            w="full"
        >
            <GridItem
                bg="green.400"
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
            <GridItem
                bg="green.400"
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
            <GridItem
                bg="green.400"
                color="black"
                p={2}
            >
                1
            </GridItem>
            <GridItem
                bg="blue.400"
                p={2}
            >
                2
            </GridItem>
            <GridItem
                bg="purple.400"
                p={2}
            >
                3
            </GridItem>
        </Grid>
    );
}

export function ColumnAndRowGap() {
    return (
        <Grid
            color="white"
            columnGap={8}
            columns={3}
            rowGap={2}
            w="full"
        >
            {Array.from({ length: 6 }).map((_, i) => (
                <GridItem
                    bg={i % 2 === 0 ? "green.400" : "blue.400"}
                    color={i % 2 === 0 ? "black" : "white"}
                    key={i}
                    p={2}
                >
                    {i + 1}
                </GridItem>
            ))}
        </Grid>
    );
}

export function ExplicitPlacement() {
    return (
        <Grid
            color="white"
            columns={4}
            gap={3}
            w="full"
        >
            <GridItem
                bg="green.400"
                colEnd={3}
                colStart={1}
                color="black"
                p={2}
                rowEnd={3}
                rowStart={1}
            >
                col 1–3, row 1–3
            </GridItem>
            <GridItem
                bg="blue.400"
                colEnd={5}
                colStart={3}
                p={2}
                rowStart={1}
            >
                col 3–5, row 1
            </GridItem>
            <GridItem
                bg="purple.400"
                colEnd={5}
                colStart={3}
                p={2}
                rowStart={2}
            >
                col 3–5, row 2
            </GridItem>
        </Grid>
    );
}
