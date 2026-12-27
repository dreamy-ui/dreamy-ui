import { Button, HStack, Pagination, VStack } from "@/ui";
import type { Meta } from "@storybook/react-vite";
import { useState } from "react";

export default {
    title: "Pagination"
} satisfies Meta;

export function Base() {
    return (
        <Pagination.Root
            defaultPage={1}
            pageSize={10}
            total={100}
        >
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
        </Pagination.Root>
    );
}

export function FirstAndLast() {
    return (
        <Pagination.Root
            defaultPage={5}
            pageSize={10}
            total={100}
        >
            <Pagination.FirstTrigger />
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
            <Pagination.LastTrigger />
        </Pagination.Root>
    );
}

export function Controlled() {
    const [page, setPage] = useState(1);

    return (
        <Pagination.Root
            onPageChange={(next) => setPage(next)}
            page={page}
            pageSize={10}
            total={100}
        >
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
            <Pagination.PageText
                format="compact"
                ml={4}
            />
        </Pagination.Root>
    );
}

export function Disabled() {
    return (
        <Pagination.Root
            defaultPage={3}
            disabled
            pageSize={10}
            total={100}
        >
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
        </Pagination.Root>
    );
}

export function WithLinks() {
    return (
        <Pagination.Root
            defaultPage={2}
            getHref={(page) => `#page-${page}`}
            pageCount={8}
        >
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
        </Pagination.Root>
    );
}

export function ImperativeController() {
    const [controller] = useState(() => Pagination.createPaginationController());

    return (
        <VStack
            align="start"
            gap={3}
        >
            <HStack gap={2}>
                <Button
                    onClick={() => controller.previous()}
                    size="sm"
                    variant="outline"
                >
                    Prev
                </Button>
                <Button
                    onClick={() => controller.setPage(5)}
                    size="sm"
                    variant="outline"
                >
                    Jump to 5
                </Button>
                <Button
                    onClick={() => controller.next()}
                    size="sm"
                    variant="outline"
                >
                    Next
                </Button>
            </HStack>
            <Pagination.Root
                controller={controller}
                pageSize={10}
                total={100}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
        </VStack>
    );
}

export function Sizes() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            {(["sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
                <Pagination.Root
                    defaultPage={1}
                    key={size}
                    pageSize={10}
                    size={size}
                    total={100}
                >
                    <Pagination.PrevTrigger />
                    <Pagination.Items />
                    <Pagination.NextTrigger />
                </Pagination.Root>
            ))}
        </VStack>
    );
}

export function PageTextFormats() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            {(["short", "compact", "long"] as const).map((format) => (
                <Pagination.Root
                    defaultPage={3}
                    key={format}
                    pageSize={10}
                    total={100}
                >
                    <Pagination.PrevTrigger />
                    <Pagination.Items />
                    <Pagination.NextTrigger />
                    <Pagination.PageText
                        format={format}
                        ml={4}
                    />
                </Pagination.Root>
            ))}
        </VStack>
    );
}

export function SiblingsAndBoundaries() {
    return (
        <VStack
            align="start"
            gap={4}
        >
            <Pagination.Root
                boundaries={1}
                defaultPage={10}
                pageCount={20}
                siblings={1}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
            <Pagination.Root
                boundaries={2}
                defaultPage={10}
                pageCount={20}
                siblings={2}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
        </VStack>
    );
}

export function ManualItemsAndEllipsis() {
    return (
        <Pagination.Root
            page={5}
            total={100}
        >
            <Pagination.PrevTrigger />
            <Pagination.Item page={1} />
            <Pagination.Ellipsis />
            <Pagination.Item page={4} />
            <Pagination.Item page={5} />
            <Pagination.Item page={6} />
            <Pagination.Ellipsis />
            <Pagination.Item page={10} />
            <Pagination.NextTrigger />
        </Pagination.Root>
    );
}

export function WithContext() {
    return (
        <Pagination.Root
            defaultPage={2}
            pageSize={10}
            total={100}
        >
            <Pagination.Context>
                {(state) => (
                    <HStack gap={3}>
                        <Pagination.PrevTrigger />
                        <span>
                            Page {state.page} of {state.pageCount}
                        </span>
                        <Pagination.NextTrigger />
                    </HStack>
                )}
            </Pagination.Context>
        </Pagination.Root>
    );
}

export function Translations() {
    return (
        <Pagination.Root
            defaultPage={3}
            pageSize={10}
            total={100}
            translations={{
                rootLabel: "Pagination des résultats",
                firstTriggerLabel: "Première page",
                prevTriggerLabel: "Page précédente",
                nextTriggerLabel: "Page suivante",
                lastTriggerLabel: "Dernière page",
                itemLabel: ({ page }) => `Page ${page}`
            }}
        >
            <Pagination.FirstTrigger />
            <Pagination.PrevTrigger />
            <Pagination.Items />
            <Pagination.NextTrigger />
            <Pagination.LastTrigger />
        </Pagination.Root>
    );
}

export function CustomRendering() {
    return (
        <Pagination.Root
            defaultPage={3}
            pageCount={10}
        >
            <Pagination.PrevTrigger
                render={(props, state) => (
                    <button
                        {...props}
                        title={state.disabled ? undefined : `Go to page ${state.page}`}
                    />
                )}
            >
                {(state) => (state.disabled ? "Prev" : `← ${state.page}`)}
            </Pagination.PrevTrigger>
            <Pagination.Items render={(page) => `P${page}`} />
            <Pagination.NextTrigger>
                {(state) => (state.disabled ? "Next" : `${state.page} →`)}
            </Pagination.NextTrigger>
        </Pagination.Root>
    );
}
