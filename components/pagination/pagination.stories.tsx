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
