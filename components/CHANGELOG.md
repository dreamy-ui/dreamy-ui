# @dreamy-ui/registry

## 3.0.2

### Patch Changes

-   **Ripple component rewrite:** Switched `Ripple` to imperative Web Animations API hold/release animations via `@dreamy-ui/react` helpers with unmount cleanup and expanded unit tests.
-   **Toast centering & swipe transitions:** Changed centered toast region alignment from `transform: translateX(-50%)` to `translate: -50% 0`, added swipe-direction exit transitions (`left`/`right`/`up`/`down`) with easing, updated reduced-motion handling, and added regression tests.
-   **ImageCropper zoom thumb fix:** Moved `Slider.Thumb` inside `Slider.Track` in `ImageCropper.Zoom` and added matching test assertions.
-   Updated dependencies
    -   @dreamy-ui/panda-preset@3.0.2
    -   @dreamy-ui/react@3.0.2

## 3.0.1

### Patch Changes

-   **Polymorphic `as` prop for pattern primitives:** Switched layout and typography pattern primitives (`Box`, `Flex`, `Stack`/`HStack`/`VStack`, `Grid`/`GridItem`, `Divider`, `Wrap`, `Text`, `Heading`, `VisuallyHidden`) from `render` to Panda's native `as` prop, omitted `render` from their prop types, and updated internal consumers (`Alert`, `AlertDialog`, `Drawer`, `Image`, `Modal`, `Popover`, `Spinner`, `UiSdkCalendar`), stories, and unit/type tests.
-   **Button & Ripple fixes:** Kept `Button` children mounted across ripple activation with a stable Fragment shape, composed `onPointerUp`/`onPointerCancel`/`onPointerLeave`/`onBlur` handlers with ripple cleanup, skipped ripples when pending/disabled (`data-pending`, `data-disabled`, `aria-disabled="true"`), and ensured ripple click cleanup runs in `finally` if `onClick` throws. Refined `Ripple` animation timing with clamped duration and `easeOut` easing while keeping held ripples visible until release.
-   **Windows watcher fix:** Resolved `bun` via `cmd.exe` in `components/scripts/components.watch.ts` on Windows so `.cmd`/`.bat` shims work without `DEP0190`.
-   Updated dependencies
    -   @dreamy-ui/panda-preset@3.0.1
    -   @dreamy-ui/react@3.0.1

## 3.0.0

### Major Changes

-   **Full UI SDK migration:** Removed `@ark-ui/react` and migrated interactive registry components onto `@ui-sdk/react` and `@ui-sdk/core` (`0.1.0-beta.26`).
-   **Breaking prop renames:** Standardized state/event props across components (`value`/`onValueChange`, `open`/`onOpenChange`, `checked`/`onCheckedChange`, `disabled`, `readOnly`, `required`, `invalid`).
-   **Colocated recipes & Panda CSS v2:** Split theme recipes alongside components with semantic OKLCH tokens and zero Panda style props in component files.
-   **Expanded component catalog & tests:** Added comprehensive Vitest unit/type test coverage across the registry.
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

## 2.1.3

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.3
    -   @dreamy-ui/react@2.1.3

## 2.1.2

### Patch Changes

-   fix `initialFocusRef` not working
-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.2
    -   @dreamy-ui/react@2.1.2

## 2.1.1

### Patch Changes

-   fix backdrop-filter not working
-   Updated dependencies
    -   @dreamy-ui/panda-preset@2.1.1
    -   @dreamy-ui/react@2.1.1

## 2.1.0

### Patch Changes

-   Updated dependencies
    -   @dreamy-ui/react@2.1.0
    -   @dreamy-ui/panda-preset@2.1.0
