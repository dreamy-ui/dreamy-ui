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
import { useCallback, useEffect, useMemo, useState } from "react";
import { BiSearch } from "react-icons/bi";
import { LuSearch } from "react-icons/lu";
import { MdNavigateNext } from "react-icons/md";
import { Link as ReactRouterLink } from "react-router";
import {
    type DocSearchIndexEntry,
    type PreparedDocSearchEntry,
    prepareDocSearchIndex,
    searchDocsIndex
} from "~/src/functions/doc-search";
import { formatDocsLabel } from "~/src/functions/string";
import useDebounce from "~/src/hooks/useDebounce";
import { useRoot } from "~/src/hooks/useRoot";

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

interface SearchIndexResponse {
    index?: DocSearchIndexEntry[];
    error?: string;
}

type IndexState = "idle" | "loading" | "ready" | "error";

const RECENT_SEARCHES_KEY = "recentSearches";
const MAX_RECENT_SEARCHES = 5;
const DEV_CLIENT_INDEX_TTL_MS = 30_000;

let cachedSearchIndex: PreparedDocSearchEntry[] | null = null;
let cachedSearchIndexAt = 0;
let inFlightSearchIndex: Promise<PreparedDocSearchEntry[]> | null = null;

function isClientIndexFresh(): boolean {
    if (!cachedSearchIndex) return false;
    if (!import.meta.env.DEV) return true;
    return Date.now() - cachedSearchIndexAt < DEV_CLIENT_INDEX_TTL_MS;
}

function fetchSearchIndex(): Promise<PreparedDocSearchEntry[]> {
    if (inFlightSearchIndex) {
        return inFlightSearchIndex;
    }

    inFlightSearchIndex = fetch("/api/docs/search?mode=index")
        .then(async (response) => {
            if (!response.ok) {
                throw new Error(`Search index request failed (${response.status})`);
            }
            const payload = (await response.json()) as SearchIndexResponse;
            if (!Array.isArray(payload.index)) {
                throw new Error(payload.error || "Invalid search index response");
            }
            const prepared = prepareDocSearchIndex(payload.index);
            cachedSearchIndex = prepared;
            cachedSearchIndexAt = Date.now();
            return prepared;
        })
        .finally(() => {
            inFlightSearchIndex = null;
        });

    return inFlightSearchIndex;
}

export default function Search() {
    const { isOpen, onOpen, onClose, onToggle } = useControllable();
    const posthog = usePostHog();

    const [query, setQuery] = useState("");
    const [searchIndex, setSearchIndex] = useState<PreparedDocSearchEntry[] | null>(
        () => cachedSearchIndex
    );
    const [indexState, setIndexState] = useState<IndexState>(() =>
        cachedSearchIndex ? "ready" : "idle"
    );
    const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);

    const ensureSearchIndex = useCallback(() => {
        if (isClientIndexFresh()) {
            if (cachedSearchIndex && searchIndex !== cachedSearchIndex) {
                setSearchIndex(cachedSearchIndex);
                setIndexState("ready");
            }
            return;
        }

        const hasCached = cachedSearchIndex !== null;
        if (!hasCached) {
            setIndexState("loading");
        }

        void fetchSearchIndex()
            .then((prepared) => {
                setSearchIndex(prepared);
                setIndexState("ready");
            })
            .catch(() => {
                if (!hasCached) {
                    setIndexState("error");
                }
            });
    }, [searchIndex]);

    useEffect(() => {
        if (isOpen) {
            ensureSearchIndex();
        }
    }, [isOpen, ensureSearchIndex]);

    const trimmedQuery = query.trim();

    const searchResults = useMemo(() => {
        if (!searchIndex || trimmedQuery.length === 0) {
            return [];
        }
        return searchDocsIndex(searchIndex, trimmedQuery, 10);
    }, [searchIndex, trimmedQuery]);

    useDebounce(
        () => {
            if (!isOpen || indexState !== "ready" || trimmedQuery.length === 0) return;
            posthog?.capture("docs_search_performed", {
                query_length: trimmedQuery.length,
                result_count: searchResults.length
            });
        },
        [isOpen, indexState, trimmedQuery, searchResults.length],
        500
    );

    useEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "k" && e[getActionKeyCode()]) {
            e.preventDefault();
            if (!isOpen) {
                ensureSearchIndex();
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
        },
        [addRecentSearch, onClose, posthog]
    );

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            if (nextOpen) {
                ensureSearchIndex();
                onOpen();
            } else {
                onClose();
            }
        },
        [ensureSearchIndex, onOpen, onClose]
    );

    const isSearching = trimmedQuery.length > 0 && indexState === "loading";
    const hasSearchError = trimmedQuery.length > 0 && indexState === "error";
    const showingSearchResults = trimmedQuery.length > 0 && indexState === "ready";
    const hasSearchResults = searchResults.length > 0;
    const showSkeleton = isSearching;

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
                        ensureSearchIndex();
                        posthog?.capture("docs_search_opened", { trigger: "button" });
                    }
                    onToggle();
                }}
                onFocus={ensureSearchIndex}
                onMouseEnter={ensureSearchIndex}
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
                        ensureSearchIndex();
                        posthog?.capture("docs_search_opened", { trigger: "button" });
                    }
                    onToggle();
                }}
                onFocus={ensureSearchIndex}
                onMouseEnter={ensureSearchIndex}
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
                    onQueryChange={setQuery}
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
                                            key={doc.path}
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
