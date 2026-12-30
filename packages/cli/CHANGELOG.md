# @dreamy-ui/cli

## 3.0.2

### Patch Changes

-   Version alignment bump with the `@dreamy-ui/*` 3.0.2 release group.

## 3.0.1

### Patch Changes

-   **Windows command resolution fix:** Updated `resolveExecTarget` to invoke `bun` and other package managers through `cmd.exe` without forcing `.cmd`, allowing both `.exe` and `.cmd`/`.bat` shims to resolve via `PATHEXT`. Exported `resolveExecTarget` and added regression tests.

## 3.0.0

### Major Changes

-   **v3 registry & Panda CSS v2 init:** Updated `init`, `add`, `remove`, `diff`, and `doctor` workflows for the v3 registry format, Panda CSS v2 setup, and `@pandacss/vite` / lint integration.
-   **AI tooling commands:** Added first-class `add-mcp` and `add-skill` commands with multi-client support.
-   **Manifest & security hardening:** Added strict peer requirement checks, custom alias/barrel handling, path-traversal guards, and JSONC-safe config patching.

## 2.1.5

### Patch Changes

-   add TimeInput component

## 2.1.4

### Patch Changes

-   fix REGISTRY_URL in cli

## 2.1.3

### Patch Changes

-   Add Drawer component & minor fixes

## 2.1.2

### Patch Changes

-   fix `initialFocusRef` not working

## 2.1.1

### Patch Changes

-   fix backdrop-filter not working

## 2.1.0

## 2.0.3

### Patch Changes

-   Component updates

## 2.0.2

### Patch Changes

-   fix bugs

## 2.0.1

### Patch Changes

-   fix CLI wrong registry url

## 2.0.0

### Major Changes

-   pre v2
