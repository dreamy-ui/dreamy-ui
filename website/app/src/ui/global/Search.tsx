import {
    Button,
    Command,
    Flex,
    Icon,
    IconButton,
    Kbd,
    Spinner,
    Text
} from "@/ui";
import {
    getActionKeyCode,
    useActionKey,
    useControllable,
    useEventListener,
    useUpdateEffect
} from "@dreamy-ui/react";
import { useCallback, useState } from "react";
import { BiSearch } from "react-icons/bi";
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

    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);

    const fetcher = useFetcher<SearchActionData>();

    useDebounce(
        function submitSearch() {
            const trimmed = query.trim();
            setDebouncedQuery(trimmed);

            if (trimmed.length > 0) {
                fetcher.submit(
                    { query: trimmed },
                    {
                        method: "POST",
                        action: "/api/docs/search"
                    }
                );
            }
        },
        [query],
        100
    );

    useEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "k" && e[getActionKeyCode()]) {
            e.preventDefault();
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
        (doc: SearchDocItem) => {
            addRecentSearch(doc);
            onClose();
            setQuery("");
            setDebouncedQuery("");
        },
        [addRecentSearch, onClose]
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
        (fetcher.state !== "idle" || trimmedQuery !== debouncedQuery);
    const hasSearchError = Boolean(
        debouncedQuery.length > 0 &&
            trimmedQuery.length > 0 &&
            fetcher.data &&
            "error" in fetcher.data &&
            fetcher.data.error
    );
    const searchResults =
        debouncedQuery.length > 0 &&
        trimmedQuery.length > 0 &&
        fetcher.data &&
        "docs" in fetcher.data &&
        fetcher.data.docs
            ? fetcher.data.docs
            : [];
    const showingSearchResults = debouncedQuery.length > 0 && trimmedQuery.length > 0;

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
                            as={BiSearch}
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
                onClick={onToggle}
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
                        as={BiSearch}
                        boxSize="5"
                        color="fg"
                    />
                }
                onClick={onToggle}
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
                            setDebouncedQuery("");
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
                        maxLength={100}
                        placeholder="Search docs…"
                        spellCheck={false}
                    />
                    <Command.Loading>
                        <Spinner
                            color="primary"
                            size="sm"
                        />
                        <span>Searching docs…</span>
                    </Command.Loading>
                    <Command.Empty>
                        {(state) => {
                            if (state.loading) {
                                return null;
                            }
                            if (hasSearchError) {
                                return "Something went wrong while searching.";
                            }
                            if (showingSearchResults) {
                                return "No results found.";
                            }
                            return "No recent searches.";
                        }}
                    </Command.Empty>
                    <Command.List>
                        {showingSearchResults ? (
                            searchResults.length > 0 && (
                                <Command.Group>
                                    <Command.GroupLabel>Results</Command.GroupLabel>
                                    {searchResults.map((doc) => (
                                        <SearchDoc
                                            doc={doc}
                                            key={`doc-${doc.path}-${debouncedQuery}`}
                                            onSelect={() => handleSelect(doc)}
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
                                            onSelect={() => handleSelect(search)}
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
                as={MdNavigateNext}
                boxSize="5"
                color="fg.medium"
                flexShrink={0}
            />
        </Command.Item>
    );
}
