export interface DocSearchResult {
    title: string;
    description: string | null;
    sectionTitle: string;
    path: string;
    filename: string;
}

export interface DocSearchIndexEntry extends DocSearchResult {
    searchText: string;
}

export interface PreparedDocSearchEntry extends DocSearchIndexEntry {
    titleLower: string;
    descriptionLower: string;
    sectionTitleLower: string;
    filenameLower: string;
}

export function prepareDocSearchIndex(
    entries: DocSearchIndexEntry[]
): PreparedDocSearchEntry[] {
    return entries.map((entry) => ({
        ...entry,
        titleLower: entry.title.toLowerCase(),
        descriptionLower: entry.description?.toLowerCase() ?? "",
        sectionTitleLower: entry.sectionTitle.toLowerCase(),
        filenameLower: entry.filename.toLowerCase()
    }));
}

function isWordBoundaryMatch(text: string, index: number): boolean {
    if (index === 0) return true;
    const prev = text.charCodeAt(index - 1);
    return prev === 32 || prev === 45 || prev === 47 || prev === 95;
}

function scoreField(text: string, query: string, exact: number, prefix: number, word: number, contains: number): number {
    if (!text) return 0;
    if (text === query) return exact;
    if (text.startsWith(query)) return prefix;
    const idx = text.indexOf(query);
    if (idx === -1) return 0;
    return isWordBoundaryMatch(text, idx) ? word : contains;
}

function scoreEntry(entry: PreparedDocSearchEntry, query: string, tokens: string[]): number {
    const titleScore = scoreField(entry.titleLower, query, 1000, 800, 680, 560);
    if (titleScore > 0) return titleScore;

    const filenameScore = scoreField(entry.filenameLower, query, 520, 460, 420, 360);
    if (filenameScore > 0) return filenameScore;

    if (entry.descriptionLower) {
        const descIdx = entry.descriptionLower.indexOf(query);
        if (descIdx !== -1) {
            return isWordBoundaryMatch(entry.descriptionLower, descIdx) ? 280 : 230;
        }
    }

    if (entry.sectionTitleLower.includes(query)) {
        return 190;
    }

    const bodyIdx = entry.searchText.indexOf(query);
    if (bodyIdx !== -1) {
        const positionBonus = Math.max(0, 20 - Math.floor(bodyIdx / 400));
        return 120 + positionBonus;
    }

    if (tokens.length > 1) {
        let tokenScore = 0;
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            if (entry.titleLower.includes(token)) {
                tokenScore += 45;
            } else if (entry.filenameLower.includes(token)) {
                tokenScore += 35;
            } else if (entry.descriptionLower.includes(token)) {
                tokenScore += 22;
            } else if (entry.sectionTitleLower.includes(token)) {
                tokenScore += 18;
            } else if (entry.searchText.includes(token)) {
                tokenScore += 10;
            } else {
                return 0;
            }
        }
        return tokenScore;
    }

    return 0;
}

export function searchDocsIndex(
    entries: PreparedDocSearchEntry[],
    query: string,
    limit = 10
): DocSearchResult[] {
    const normalized = query.trim().toLowerCase();
    if (!normalized || entries.length === 0) {
        return [];
    }

    const tokens = normalized.includes(" ")
        ? normalized.split(/\s+/).filter(Boolean)
        : [normalized];

    const matches: Array<{ entry: PreparedDocSearchEntry; score: number }> = [];

    for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const score = scoreEntry(entry, normalized, tokens);
        if (score > 0) {
            matches.push({ entry, score });
        }
    }

    matches.sort(
        (a, b) =>
            b.score - a.score ||
            a.entry.title.length - b.entry.title.length ||
            a.entry.title.localeCompare(b.entry.title)
    );

    const count = Math.min(matches.length, limit);
    const results = new Array<DocSearchResult>(count);
    for (let i = 0; i < count; i++) {
        const { title, description, sectionTitle, path, filename } = matches[i].entry;
        results[i] = { title, description, sectionTitle, path, filename };
    }

    return results;
}
