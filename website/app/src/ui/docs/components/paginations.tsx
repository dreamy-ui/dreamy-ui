import { Button, Flex, HStack, Pagination, Span, Text, VStack } from "@/ui";
import { useState } from "react";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";
import { DemoLog, useDemoLog } from "./demo-log";

export function ControlledPagination() {
    const [page, setPage] = useState(1);

    return (
        <Pagination.Root
            onPageChange={(nextPage) => setPage(nextPage)}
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

export function CustomItemPagination() {
    return (
        <Pagination.Root
            defaultPage={5}
            pageSize={10}
            total={200}
        >
            <Pagination.PrevTrigger />
            <Pagination.Items
                render={(page) => (
                    <Span
                        px={2}
                        whiteSpace="nowrap"
                    >
                        Page {page}
                    </Span>
                )}
            />
            <Pagination.NextTrigger />
        </Pagination.Root>
    );
}

export function BasicLoggedPagination() {
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <Pagination.Root
                aria-label="Pagination"
                onPageChange={(page, details) => log(`Page ${page} (${details.reason})`)}
                pageCount={10}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function TotalAndPageSizePagination() {
    const { entries, log, clear } = useDemoLog();
    const [page, setPage] = useState(2);
    const [pageSize, setPageSize] = useState(20);
    const total = 95;

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={3}
                wrap="wrap"
            >
                <Text fontSize="sm">
                    Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of{" "}
                    {total}
                </Text>
                <HStack gap={1}>
                    {[10, 20, 50].map((size) => (
                        <Button
                            key={size}
                            onClick={() => {
                                setPageSize(size);
                                setPage(1);
                                log(`${size} rows per page`);
                            }}
                            size="xs"
                            variant={pageSize === size ? "primary" : "outline"}
                        >
                            {size} / page
                        </Button>
                    ))}
                </HStack>
            </HStack>
            <Pagination.Root
                onPageChange={(next) => {
                    setPage(next);
                    log(`Page ${next}`);
                }}
                page={page}
                pageSize={pageSize}
                total={total}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function LinksPagination() {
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

export function DisabledPagination() {
    const [disabled, setDisabled] = useState(true);
    const [controller] = useState(() => Pagination.createPaginationController());

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack gap={2}>
                <Button
                    onClick={() => setDisabled((prev) => !prev)}
                    size="sm"
                    variant="outline"
                >
                    {disabled ? "Enable pagination" : "Disable pagination"}
                </Button>
                <Button
                    onClick={() => controller.next()}
                    size="sm"
                    variant="ghost"
                >
                    Controller: Next
                </Button>
            </HStack>
            <Pagination.Root
                controller={controller}
                defaultPage={3}
                disabled={disabled}
                pageCount={8}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
        </VStack>
    );
}

export function ControllerPagination() {
    const [controller] = useState(() => Pagination.createPaginationController());
    const [blockNavigation, setBlockNavigation] = useState(false);
    const { entries, log, clear } = useDemoLog();

    return (
        <VStack
            align="start"
            gap={3}
            w="full"
        >
            <HStack
                gap={2}
                wrap="wrap"
            >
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
                <Button
                    onClick={() => setBlockNavigation((prev) => !prev)}
                    size="sm"
                    variant={blockNavigation ? "primary" : "ghost"}
                >
                    {blockNavigation ? "Changes blocked" : "Block changes"}
                </Button>
            </HStack>
            <Pagination.Root
                controller={controller}
                onPageChange={(next, details) => {
                    if (blockNavigation) {
                        details.cancel();
                        log(`Canceled change to ${next} (${details.reason})`);
                        return;
                    }
                    log(`Page ${next} (${details.reason})`);
                }}
                pageSize={10}
                total={100}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>
            <DemoLog
                entries={entries}
                onClear={clear}
            />
        </VStack>
    );
}

export function CustomRenderPagination() {
    return (
        <Pagination.Root
            defaultPage={3}
            pageCount={10}
        >
            <Pagination.PrevTrigger
                px={2.5}
                render={(props, state) => (
                    <button
                        {...props}
                        title={state.disabled ? undefined : `Go to page ${state.page}`}
                    />
                )}
                w="auto"
            >
                {(state) => (
                    <HStack gap={1}>
                        <LuArrowLeft aria-hidden="true" />
                        {!state.disabled ? <Span aria-hidden="true">{state.page}</Span> : null}
                    </HStack>
                )}
            </Pagination.PrevTrigger>
            <Pagination.Items />
            <Pagination.NextTrigger
                px={2.5}
                render={(props, state) => (
                    <button
                        {...props}
                        title={state.disabled ? undefined : `Go to page ${state.page}`}
                    />
                )}
                w="auto"
            >
                {(state) => (
                    <HStack gap={1}>
                        {!state.disabled ? <Span aria-hidden="true">{state.page}</Span> : null}
                        <LuArrowRight aria-hidden="true" />
                    </HStack>
                )}
            </Pagination.NextTrigger>
        </Pagination.Root>
    );
}

export function PaginationRangeDots() {
    const [slide, setSlide] = useState(5);
    const items = Pagination.paginationRange({
        page: slide,
        pageCount: 15,
        siblings: 1,
        boundaries: 1
    });

    return (
        <VStack
            align="start"
            gap={2}
        >
            <Text fontSize="sm">Slide {slide} of 15</Text>
            <Flex
                aria-label="Slides"
                gap={1.5}
                role="group"
            >
                {items.map((item) =>
                    typeof item === "number" ? (
                        <Button
                            aria-current={item === slide ? "true" : undefined}
                            aria-label={`Slide ${item}`}
                            key={item}
                            onClick={() => setSlide(item)}
                            size="xs"
                            variant={item === slide ? "primary" : "outline"}
                        >
                            {item}
                        </Button>
                    ) : (
                        <Span
                            aria-hidden
                            color="fg.medium"
                            key={item}
                            px={1}
                        >
                            …
                        </Span>
                    )
                )}
            </Flex>
        </VStack>
    );
}
