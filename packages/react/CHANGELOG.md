# @dreamy-ui/react

## 3.0.2

### Patch Changes

-   **Ripple animation engine & pointer tracking:** Added `ripple-animation.ts` Web Animations API helpers and updated `useRipple` to track active pointer IDs, clear ripples when disabled or reduced-motion changes, and avoid redundant state updates.

## 3.0.1

### Patch Changes

-   **Ripple hook fixes:** Centered keyboard-triggered ripples using `trigger.clientWidth`/`trigger.clientHeight`, avoided unnecessary state updates in `onClear` when a ripple key is already gone, and cleared `currentRipple` when the active ripple is removed.

## 3.0.0

### Major Changes

-   **UI SDK behavior layer:** Migrated interactive primitives and component behavior off Ark UI and custom hooks onto UI SDK (`@ui-sdk/core` and `@ui-sdk/react` `0.1.0-beta.26`).
-   **Breaking prop API standardization:** Adopted UI SDK-native state/event props (`value`/`defaultValue`/`onValueChange`, `open`/`defaultOpen`/`onOpenChange`, `checked`/`defaultChecked`/`onCheckedChange`, `disabled`, `readOnly`, `required`, `invalid`). Removed legacy Dreamy aliases (`isChecked`, `isOpen`, `onChangeValue`, `onOpen`, `onClose`).
-   **Motion & RSC updates:** Preserved `"use client"` entry directive and aligned transitions with Motion v15.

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

### Minor Changes

-   -   Add new `Snippet` component
    -   Unify portal components under a single Top Layer using the browser top-layer API
    -   Migrate overlay positioning to Floating UI
    -   Add background color tokens and chroma-based alpha color tuning
    -   Improve keyboard navigation in Select and Autocomplete
    -   Refactor `Input.Group` API and remove `forwardRef` for React 19 support
    -   Move component source to root `components/` registry
    -   Fix range slider render bug, date picker layout IDs, and various component fixes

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

## 1.0.2

### Patch Changes

-   no-externalized styled-system
-   Updated dependencies
    -   @dreamy-ui/panda-preset@1.0.2

## 1.0.1

### Patch Changes

-   fix panda plugin
-   Updated dependencies
    -   @dreamy-ui/panda-preset@1.0.1

## 1.0.0

### Major Changes

-   V1

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@1.0.0

## 0.4.1

### Patch Changes

-   fix missing Menu styles & body font not applying
-   Updated dependencies
    -   @dreamy-ui/system@0.4.1

## 0.4.0

### Minor Changes

-   3a8dde7: Add Toasts and Editable

### Patch Changes

-   Updated dependencies [3a8dde7]
    -   @dreamy-ui/system@0.4.0

## 0.3.1

### Patch Changes

-   Hotfix for "Field" not updating properly it's children
-   Updated dependencies
    -   @dreamy-ui/system@0.3.1

## 0.3.0

### Minor Changes

-   4e9025f: Add Switch & Add Menu & make pin input a wrapper by default

### Patch Changes

-   Updated dependencies [4e9025f]
    -   @dreamy-ui/system@0.3.0

## 0.2.0

### Minor Changes

-   Support for react 19

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/system@0.2.0

## 0.1.0

### Minor Changes

-   f84948e: Migrate to "motion" from "framer-motion"
-   Add `onChangeValue`

### Patch Changes

-   Updated dependencies [f84948e]
-   Updated dependencies
    -   @dreamy-ui/system@0.1.0
