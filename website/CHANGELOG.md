# dreamy-ui-website

## 3.0.1

### Patch Changes

-   **Docs search & server caching:** Switched docs search to a client-side cached search index (`GET /api/docs/search`, `doc-search.ts`, `Search.tsx`) backed by server `LRUCache` and in-flight deduplication in `docs.ts`. Batched `docs-sync.ts` hash lookups, simplified `llms.ts`, initialized `evlog` logger in dev/prod servers, and avoided overwriting existing `Cache-Control` headers in prefetch middleware.
-   **Navigation, layout & `as` prop migration:** Reworked `MobileDocsNav.tsx` with unified panel state, Escape handling, and dynamic viewport height; migrated website JSX and MDX docs from `render` to `as` on pattern primitives; updated `Logo.tsx`, `NextPreviousButton.tsx`, landing `Features.tsx`, `AnnouncementBanner.tsx`, and `ComponentsIndexPage.tsx`.
-   **Assets & Docker build:** Added favicon/webmanifest set and `theme-color` meta tag, updated wallpapers, removed the legacy analytics script tag from `root.tsx`, and updated `Dockerfile` to default `VITE_SOURCE_REPO` and run `docs:sync` during build.
-   Updated dependencies
    -   @dreamy-ui/panda-preset@3.0.1
    -   @dreamy-ui/react@3.0.1

## 3.0.0

### Major Changes

-   **v3 release launch:** Added Dreamy UI v3 release blog post, announcement banner, and updated docs for UI SDK, Panda CSS v2, and AI agent tooling (`llms.txt`, MCP server, skills).
-   **Theme Builder:** Added interactive Theme Builder with live previews and code export.
-   **Bun runtime & analytics:** Migrated tooling/Docker build to Bun and added PostHog client/server integration.
-   Updated dependencies
    -   @dreamy-ui/panda-preset@3.0.0
    -   @dreamy-ui/react@3.0.0

## 2.1.5

### Patch Changes

-   add TimeInput component
-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.5
    -   @dreamy-ui/react@2.1.5

## 2.1.4

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.4
    -   @dreamy-ui/react@2.1.4

## 2.1.4

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.3
    -   @dreamy-ui/react@2.1.3
    -   react-router@undefined

## 0.0.5

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.2
    -   @dreamy-ui/react@2.1.2

## 0.0.4

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.1
    -   @dreamy-ui/react@2.1.1

## 0.0.3

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/react@2.1.0
    -   react-router@undefined
    -   @dreamy-ui/panda-preset@2.1.0
