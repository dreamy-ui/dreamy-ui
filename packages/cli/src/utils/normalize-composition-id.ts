const REGISTRY_ID_RE = /^[a-z0-9][a-z0-9-]*$/i;

export function isValidRegistryId(id: string): boolean {
    return REGISTRY_ID_RE.test(id);
}

export function normalizeCompositionId(id: string) {
    return id
        .replace(/^\.\//, "")
        .replace(/^compositions\/ui\//, "")
        .replace(/^\.\.\/(?!\.\.\/)[^/]+\/([^/]+?)(?:\.(tsx|ts|jsx|js))?$/, "$1")
        .replace(/\.(tsx|ts|jsx|js)$/, "");
}
