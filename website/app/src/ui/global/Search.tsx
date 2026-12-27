import {
    Button,
    Command,
    Flex,
    Icon,
    IconButton,
    Kbd,
    Skeleton,
    Spinner,
    Text,
    VisuallyHidden
} from "@/ui";
import {
    getActionKeyCode,
    useActionKey,
    useControllable,
    useEventListener,
    useUpdateEffect
} from "@dreamy-ui/react";
import { usePostHog } from "@posthog/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BiSearch } from "react-icons/bi";
import { LuSearch } from "react-icons/lu";
import { MdNavigateNext } from "react-icons/md";
import { Link as ReactRouterLink, useFetcher } from "react-router";
import type { DocSearchResult } from "~/src/.server/docs";
import { formatDocsLabel } from "~/src/functions/string";
import useDebounce from "~/src/hooks/useDebounce";
import { useRoot } from "~/src/hooks/useRoot";

interface SearchActionData {
    docs?: DocSearchResult[];
    error?: string;
}

interface RecentSearch {
    title: string;
    description?: string | null;
    sectionTitle?: string;
    path: string;
    at: number;
}

interface SearchDocItem {
    title: string;
    description?: string | null;
    sectionTitle?: string;
    path: string;
}

const RECENT_SEARCHES_KEY = "recentSearches";
const MAX_RECENT_SEARCHES = 5;

export default function Search() {
    const { isOpen, onOpen, onClose, onToggle } = useControllable();
    const posthog = usePostHog();

    const [query, setQuery] = useState("");
    const [lastLoadedQuery, setLastLoadedQuery] = useState("");
    const [searchResults, setSearchResults] = useState<DocSearchResult[]>([]);
    const [searchError, setSearchError] = useState(false);
    const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
    const pendingQueryRef = useRef("");

    const fetcher = useFetcher<SearchActionData>();

    useDebounce(
        function submitSearch() {
            const trimmed = query.trim();
            if (trimmed.length === 0) return;

            pendingQueryRef.current = trimmed;
            fetcher.submit(
                { query: trimmed },
                {
                    method: "POST",
                    action: "/api/docs/search"
                }
            );
        },
        [query],
        100
    );

    useEffect(() => {
        if (fetcher.state !== "idle" || !fetcher.data) return;
        const settledQuery = pendingQueryRef.current;
        if (!settledQuery || settledQuery !== query.trim()) return;

        setLastLoadedQuery(settledQuery);
        if ("error" in fetcher.data && fetcher.data.error) {
            setSearchError(true);
            setSearchResults([]);
        } else {
            setSearchError(false);
            setSearchResults(fetcher.data.docs ?? []);
        }
    }, [fetcher.state, fetcher.data, query]);

    const resetSearch = useCallback(() => {
        pendingQueryRef.current = "";
        setLastLoadedQuery("");
        setSearchResults([]);
        setSearchError(false);
    }, []);

    useEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "k" && e[getActionKeyCode()]) {
            e.preventDefault();
            if (!isOpen) {
                posthog?.capture("docs_search_opened", { trigger: "shortcut" });
            }
            onToggle();
        }
    });

    useUpdateEffect(() => {
        if (!isOpen) return;
        try {
            const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
            if (!stored) return;
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
                setRecentSearches(parsed);
            }
        } catch {
            // Ignore malformed localStorage entries.
        }
    }, [isOpen]);

    const addRecentSearch = useCallback((search: SearchDocItem) => {
        const newSearch: RecentSearch = {
            title: search.title,
            description: search.description,
            sectionTitle: search.sectionTitle,
            path: search.path,
            at: Date.now()
        };

        setRecentSearches((prev) => {
            const next = [
                newSearch,
                ...prev.filter((item) => item.path !== search.path)
            ].slice(0, MAX_RECENT_SEARCHES);
            try {
                localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
            } catch {
                // Ignore storage quota/access errors.
            }
            return next;
        });
    }, []);

    const handleSelect = useCallback(
        (doc: SearchDocItem, isRecent = false) => {
            posthog?.capture("docs_search_result_selected", {
                path: doc.path,
                title: doc.title,
                is_recent: isRecent
            });
            addRecentSearch(doc);
            onClose();
            setQuery("");
            resetSearch();
        },
        [addRecentSearch, onClose, posthog, resetSearch]
    );

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            if (nextOpen) {
                onOpen();
            } else {
                onClose();
            }
        },
        [onOpen, onClose]
    );

    const trimmedQuery = query.trim();
    const isSearching =
        trimmedQuery.length > 0 &&
        (fetcher.state !== "idle" || trimmedQuery !== lastLoadedQuery);
    const hasSearchError =
        trimmedQuery.length > 0 && lastLoadedQuery === trimmedQuery && searchError;
    const showingSearchResults = trimmedQuery.length > 0 && lastLoadedQuery.length > 0;
    const hasSearchResults = searchResults.length > 0;
    const showSkeleton = isSearching && (!showingSearchResults || !hasSearchResults);

    const { isMac } = useRoot();
    const actionKey = useActionKey(isMac ? "⌘" : "Ctrl");

    return (
        <>
            <Button
                _active={{
                    bg: "alpha.200"
                }}
                _hover={{
                    bg: "alpha.200"
                }}
                bg="alpha.100"
                boxShadow="xs"
                display={{
                    base: "none",
                    md: "inline-flex"
                }}
                justifyContent="space-between"
                leftIcon={
                    <span style={{ display: "inline-flex", alignItems: "center" }}>
                        <Icon
                            render={<BiSearch />}
                            boxSize="5"
                            color="fg.medium"
                        />
                        <Text
                            color="fg.medium"
                            fontWeight="normal"
                            ml={2}
                        >
                            Search...
                        </Text>
                    </span>
                }
                onClick={() => {
                    if (!isOpen) {
                        posthog?.capture("docs_search_opened", { trigger: "button" });
                    }
                    onToggle();
                }}
                rightIcon={<Kbd size="sm">{actionKey} K</Kbd>}
                variant="solid"
                w="250px"
            />
            <IconButton
                aria-label="Search docs"
                display={{
                    base: "inline-flex",
                    md: "none"
                }}
                icon={
                    <Icon
                        render={<BiSearch />}
                        boxSize="5"
                        color="fg"
                    />
                }
                onClick={() => {
                    if (!isOpen) {
                        posthog?.capture("docs_search_opened", { trigger: "button" });
                    }
                    onToggle();
                }}
                variant="ghost"
            />
            <Command.Dialog
                onOpenChange={handleOpenChange}
                open={isOpen}
                placement="top"
                size="xl"
                title="Search docs"
            >
                <Command.Root
                    filter={false}
                    loop
                    onQueryChange={(nextQuery) => {
                        setQuery(nextQuery);
                        if (nextQuery.trim().length === 0) {
                            resetSearch();
                        }
                    }}
                    query={query}
                    size="lg"
                    status={isSearching ? "loading" : hasSearchError ? "error" : "idle"}
                >
                    <Command.Input
                        aria-label="Search docs"
                        autoComplete="off"
                        endElement={
                            <Kbd
                                size="sm"
                                variant="subtle"
                            >
                                Esc
                            </Kbd>
                        }
                        icon={
                            <Flex
                                align="center"
                                boxSize="5"
                                justify="center"
                            >
                                {isSearching ? (
                                    <Spinner
                                        color="primary"
                                        size="sm"
                                        speed="0.7s"
                                    />
                                ) : (
                                    <Icon
                                        render={<LuSearch />}
                                        boxSize="1.05em"
                                    />
                                )}
                            </Flex>
                        }
                        maxLength={100}
                        placeholder="Search docs…"
                        spellCheck={false}
                    />
                    <VisuallyHidden
                        aria-atomic="true"
                        aria-live="polite"
                        role="status"
                    >
                        {isSearching ? "Searching docs…" : ""}
                    </VisuallyHidden>
                    {!isSearching && (
                        <Command.Empty>
                            {hasSearchError
                                ? "Something went wrong while searching."
                                : showingSearchResults
                                  ? "No results found."
                                  : "No recent searches."}
                        </Command.Empty>
                    )}
                    <Command.List style={{ transition: "opacity 150ms ease" }}>
                        {showSkeleton ? (
                            <SearchResultsSkeleton />
                        ) : showingSearchResults ? (
                            hasSearchResults && (
                                <Command.Group>
                                    <Command.GroupLabel>Results</Command.GroupLabel>
                                    {searchResults.map((doc) => (
                                        <SearchDoc
                                            doc={doc}
                                            key={`doc-${doc.path}-${lastLoadedQuery}`}
                                            onSelect={() => handleSelect(doc, false)}
                                        />
                                    ))}
                                </Command.Group>
                            )
                        ) : (
                            recentSearches.length > 0 && (
                                <Command.Group>
                                    <Command.GroupLabel>Recent searches</Command.GroupLabel>
                                    {recentSearches.map((search) => (
                                        <SearchDoc
                                            doc={search}
                                            isRecent
                                            key={`recent-${search.path}`}
                                            onSelect={() => handleSelect(search, true)}
                                        />
                                    ))}
                                </Command.Group>
                            )
                        )}
                    </Command.List>
                    <Command.Footer />
                </Command.Root>
            </Command.Dialog>
        </>
    );
}

const SKELETON_ROWS = [
    { title: "36%", subtitle: "68%" },
    { title: "28%", subtitle: "52%" },
    { title: "42%", subtitle: "60%" }
] as const;

function SearchResultsSkeleton() {
    return (
        <Flex
            aria-hidden="true"
            col
            gap={0.5}
        >
            <Flex
                pb={1}
                pt={2.5}
                px={3}
            >
                <Skeleton
                    h="3"
                    rounded="l1"
                    w="14"
                />
            </Flex>
            {SKELETON_ROWS.map((row, index) => (
                <Flex
                    align="center"
                    gap={2.5}
                    key={index}
                    minH="11"
                    px={3}
                    py={2.5}
                    rounded="l2"
                >
                    <Flex
                        col
                        flex={1}
                        gap={1.5}
                        minW={0}
                    >
                        <Skeleton
                            h="3.5"
                            rounded="l1"
                            style={{ width: row.title }}
                        />
                        <Skeleton
                            h="3"
                            rounded="l1"
                            style={{ width: row.subtitle }}
                        />
                    </Flex>
                </Flex>
            ))}
        </Flex>
    );
}

interface SearchDocProps {
    doc: SearchDocItem | RecentSearch;
    isRecent?: boolean;
    onSelect: () => void;
}

function SearchDoc({ doc, isRecent, onSelect }: SearchDocProps) {
    const subtitle = isRecent
        ? new Date((doc as RecentSearch).at).toLocaleString()
        : doc.description || (doc.sectionTitle ? formatDocsLabel(doc.sectionTitle) : undefined);

    return (
        <Command.Item
            label={doc.title}
            onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                }
                onSelect();
            }}
            render={
                <ReactRouterLink
                    prefetch="intent"
                    style={{ textDecoration: "none" }}
                    to={doc.path}
                />
            }
            value={doc.path}
        >
            <Flex
                col
                flex={1}
                gap={0}
                minW={0}
            >
                <Text
                    color="fg"
                    fontSize="sm"
                    fontWeight="semibold"
                    truncate
                >
                    {doc.title}
                </Text>
                {subtitle && (
                    <Text
                        color="fg.medium"
                        fontSize="xs"
                        fontWeight="normal"
                        truncate
                    >
                        {subtitle}
                    </Text>
                )}
            </Flex>

            <Icon
                render={<MdNavigateNext />}
                boxSize="5"
                color="fg.medium"
                flexShrink={0}
            />
        </Command.Item>
    );
}
