# dreamy-ui-website

## 3.0.2

### Patch Changes

-   **Docs compilation & navigation updates:** Added `rehype-static-code.ts`, bumped `MDX_STORAGE_VERSION` to `mdx-jsx-v3` with selective MDX description serialization in `docs-sync.ts`, added inline code styling in `panda.config.ts`, and refined docs layout/navigation components.
-   **Landing & blog polish:** Updated landing sections, hero entrance keyframes in `panda.config.ts`, blog listing and article pages, `BlogCoverArt`, `Logo`, and v3 default version fallbacks in `_index.tsx` and `middlewares.ts`.
-   **Registry & recipe sync:** Synced `website/components/ui/ripple.tsx`, `website/components/ui/image-cropper.tsx`, `website/components/recipes/toast.ts`, and `website/components/recipes/menu.ts` (`bg` matching `components/menu/menu.ts`), and updated the component count in `README.md`.
-   Updated dependencies
    -   @dreamy-ui/panda-preset@3.0.2
    -   @dreamy-ui/react@3.0.2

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
