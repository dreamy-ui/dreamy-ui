---
name: tailwind-to-dreamy
description: >-
  Convert copy-paste Tailwind CSS / shadcn / Radix UI React components into
  idiomatic Dreamy UI and Panda CSS v2 code. Maps utility classes, colors,
  surfaces, typography, radii, shadows, states, dark mode, keyframes,
  animations, cva recipes, and component primitives to Dreamy JSX style props,
  semantic tokens, and Motion. Use whenever pasting, migrating, porting, or
  rewriting Tailwind CSS components into a Dreamy UI project.
metadata:
  tags: tailwind, migration, dreamy-ui, panda-css, tokens, keyframes, frontend
---

# Tailwind CSS → Dreamy UI

Fast, repeatable playbook for rewriting copy-paste Tailwind CSS (and shadcn/ui / Radix / Tailwind UI) React components into idiomatic **Dreamy UI + Panda CSS v2**.

Read [dreamy-ui](../dreamy-ui/SKILL.md) and [dreamy-ui-frontend](../dreamy-ui-frontend/SKILL.md) for library defaults and MCP setup. For theme/config changes, see [dreamy-ui-theming](../dreamy-ui-theming/SKILL.md).

---

## Fast 5-Step Workflow

1. **Identify real Dreamy components first.** Call Dreamy UI MCP `list_components` → `get_component` for every interactive piece (modal, dialog, tabs, select, dropdown, switch, card, badge, etc.). Install missing ones with `bunx @dreamy-ui/cli add <ids> --yes`. Never hand-roll an accessible primitive Dreamy already ships.
2. **Swap tags & helpers.** Replace raw HTML wrappers with Dreamy layout primitives (`Box`, `Flex`, `Stack`/`HStack`/`VStack`, `Grid`, `Wrap`, `Divider`, `Text`, `Heading`, `Span`, `Icon`). Remove `cn`/`clsx`/`tailwind-merge` and `class-variance-authority`.
3. **Convert classes → JSX style props + semantic tokens.** Move utility strings directly into Panda JSX props on Dreamy components. Replace palette grays and `dark:` pairs with semantic tokens (`bg.surface`, `fg`, `fg.medium`, `border`, `primary`, `l2`, etc.).
4. **Convert states, responsive prefixes, and motion.** Turn `hover:` / `focus-visible:` / `md:` / `data-[state=open]:` into Panda condition props (`_hover`, `_focusVisible`, `{ base, md }`, `_open`). Map `animate-*` to Dreamy animation tokens, custom `@keyframes` to `panda.config.ts` `theme.extend.keyframes`, and enter/exit transitions to `motion/react` or Dreamy overlay components.
5. **Verify.** Confirm zero leftover Tailwind classes or `dark:` hacks, no dynamic token strings, run `bunx panda codegen` (if you touched `panda.config.ts`), and run typecheck.

**Hard styling rules:**
- Use **JSX style props** — do **not** emit `className={css(...)}`, `css={{ ... }}`, or Tailwind utility strings.
- Use `cva()` from `styled-system/css` only for multi-variant **custom** elements (never for things Dreamy already ships, and never add config recipes for ordinary app components).
- If unsure about a token name, query **Panda CSS MCP** (`get_semantic_tokens`, `get_tokens`, `get_color_palette`) rather than inventing one.

---

## Component Replacement Map

Import from the project's UI alias (default `@/ui`). Verify exact exports/compound parts via MCP `get_component` before writing JSX.

| Tailwind / shadcn / HTML pattern | Dreamy UI replacement |
|---|---|
| `<div className="flex ...">` | `<Flex>` (`col`, `row`, `center`, `itemsCenter`, `contentBetween`) |
| `<div className="flex flex-col space-y-4">` | `<VStack gap={4}>` or `<Stack gap={4}>` (use `separator={<Divider />}` for `divide-y`) |
| `<div className="flex items-center space-x-2">` | `<HStack gap={2}>` |
| `<div className="grid grid-cols-3 gap-4">` | `<Grid columns={3} gap={4}>` (`<GridItem colSpan={2}>`) |
| `<div className="flex flex-wrap gap-2">` | `<Wrap gap={2}>` |
| `<div className="relative ...">` / generic wrapper | `<Box>` |
| `<hr />` / separator | `<Divider />` |
| Card container (`rounded-xl border bg-card shadow`) | `<Card.Root>` (`Header`, `Title`, `Description`, `Body`, `Footer`) |
| `<button>` (text / with icon) | `<Button>` (check `variant`, `size`, `scheme`, `isLoading`) |
| Icon-only `<button>` | `<IconButton aria-label="..." icon={<... />} />` |
| Close `×` button | `<CloseButton />` |
| `<a>` styled link | `<Link>` |
| `<h1>`–`<h6>` | `<Heading as="h1" size="...">` |
| `<p>` / inline text | `<Text>` / `<Span>` |
| Inline SVG icon wrapper | `<Icon as={...} boxSize={4} />` |
| `<span className="sr-only">` | `<VisuallyHidden>` (or `srOnly` prop) |
| Pill / tag / status chip | `<Badge>` (`variant`, `scheme`) |
| Callout / banner | `<Alert status="..." />` |
| `<kbd>` shortcut chip | `<Kbd>` |
| User avatar + fallback | `<Avatar>` (`AvatarImage`, `AvatarFallback`) |
| Input / textarea / form field | `<Field.Root>`, `<Input>` / `<InputGroup>`, `<Textarea>`, `<NumberInput>`, `<PasswordInput>`, `<PinInput>`, `<FileUpload>`, `<ColorPicker>`, `<Editable>` |
| Toggle / checkbox / radio / slider | `<Switch>`, `<Checkbox>`, `<CheckboxCard>`, `<Radio>`/`<RadioGroup>`, `<RadioCard>`, `<Slider>`, `<RangeSlider>` |
| Segmented tabs / pill toggle | `<SegmentedControl.Root>` |
| Tabs | `<Tabs.Root>`, `<Tabs.List>`, `<Tabs.Tab>`, `<Tabs.Panels>`, `<Tabs.Panel>` |
| Accordion / collapsible | `<Accordion.Root>` |
| Dialog / AlertDialog | `<Modal.Root>`, `<AlertDialog.Root>` |
| Sheet / side panel | `<Drawer.Root>` |
| DropdownMenu | `<Menu.Root>` |
| Popover / HoverCard | `<Popover.Root>`, `<HoverCard.Root>` |
| Tooltip | `<Tooltip>` |
| Select / Combobox / Command palette | `<Select.Root>`, `<Autocomplete.Root>`, `<Command.Root>` / `<Command.Dialog>` |
| Empty state / KPI metric | `<EmptyState.Root>`, `<Stat.Root>` |
| Loading shimmer / spinner / bar | `<Skeleton>` / `<SkeletonText>`, `<Spinner>`, `<Progress>`, `<ProgressCircular>` |
| Code copy block | `<Snippet.Root>` |
| Breadcrumb / Pagination / Stepper / Timeline / Tree | `<Breadcrumb>`, `<Pagination>`, `<Stepper>`, `<Timeline>`, `<Tree>` |
| Toast / floating selection bar | `<Toast>` (`toast`), `<ActionBar>` |

If a pattern has no Dreamy equivalent, compose it from Dreamy primitives (`Flex`, `Box`, `Heading`, `Text`, `Button`, etc.). Ask the user before introducing any external UI library.

---

## Colors & Surface Hierarchy (Delete Most `dark:` Classes)

Map Tailwind palette colors and shadcn tokens to Dreamy semantic tokens first — they automatically adapt to light/dark mode and brand themes.

| Tailwind / shadcn class | Dreamy prop | Notes |
|---|---|---|
| `bg-background` / `bg-white dark:bg-zinc-950` | `bg="bg"` | Page/app canvas |
| `bg-card` / `bg-white dark:bg-zinc-900` | `bg="bg.surface"` | Cards & elevated inline containers (pair with border/shadow) |
| `bg-gray-50 dark:bg-zinc-900/50` | `bg="bg.subtle"` | Quiet inset wells, stat boxes nested inside cards |
| `bg-muted` / `bg-secondary` / `bg-gray-100 dark:bg-zinc-800` | `bg="bg.muted"` | Tracks, recessed wells, folder tabs, hover fills |
| `bg-popover` (dialogs, menus, tooltips, toasts **only**) | `bg="bg.panel"` | **Floating overlays ONLY — never on static cards or sections** |
| `text-gray-900 dark:text-white` / headings | `color="fg.max"` | Highest-contrast text |
| `text-foreground` / `text-gray-800 dark:text-zinc-100` | `color="fg"` | Default body text |
| `text-muted-foreground` / `text-gray-500 dark:text-zinc-400` | `color="fg.medium"` | Secondary / muted text |
| `text-gray-400` (disabled) | `color="fg.disabled"` | Disabled state text |
| `bg-primary` / `text-primary-foreground` | `bg="primary"` / `color="primary.fg"` | Also `primary.hover`, `primary.active`, `primary.subtle`, `primary.subtleFg` |
| `bg-secondary` (brand) / `text-secondary-foreground` | `bg="secondary"` / `color="secondary.fg"` | Also `secondary.hover`, `secondary.active`, `secondary.subtle`, `secondary.subtleFg` |
| `bg-destructive` / `text-destructive-foreground` | `bg="error"` / `color="error.fg"` | Also `success`, `warning`, `info` (each has `.fg`, `.subtle`, `.subtleFg`) |
| `border` / `border-gray-200 dark:border-zinc-800` | `border="default"` or `borderColor="border"` | Also `border="muted"`, `border="hover"` |
| `bg-black/5 dark:bg-white/5` … `/70` | `bg="alpha.50"` … `bg="alpha.950"` | Adaptive translucent neutral overlay |
| `bg-zinc-900 text-white dark:bg-white dark:text-black` | `bg="inverted"` `color="bg"` | High-contrast inverted surface |
| `bg-primary/10`, `border-border/50` | `bg="primary/10"`, `borderColor="border/50"` | Panda opacity modifier syntax works on semantic tokens |

**Raw color scales:** Dreamy includes Tailwind-named OKLCH color scales (`slate`, `gray`, `zinc`, `neutral`, `stone`, `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`, `blackAlpha`, `whiteAlpha`, `black`, `white`, `transparent`, `current`). Use raw scales only for intentional fixed accents (charts, status illustrations, gradients) that should not follow semantic tokens.

---

## Class → JSX Style Prop Reference

### Layout, Spacing & Sizing

Numeric spacing and sizing scales match Tailwind (`1` = `0.25rem`, `4` = `1rem`, `0.5` = `0.125rem`, `1.5` = `0.375rem`, `4.5` = `1.125rem`, etc.).

| Tailwind | Dreamy / Panda prop |
|---|---|
| `flex` / `inline-flex` / `grid` / `block` / `hidden` | `display="flex"` / `"inline-flex"` / `"grid"` / `"block"` / `"none"` (or `<Flex>`, `<Grid>`) |
| `flex-col` / `flex-row` / `flex-wrap` | `col` / `row` / `wrapped` (on `<Flex>`) or `flexDirection="column"` / `flexWrap="wrap"` |
| `items-center` / `items-start` / `items-end` / `items-baseline` / `items-stretch` | `itemsCenter` / `itemsStart` / `itemsEnd` / `itemsBaseline` / `itemsStretch` (or `align="center"`) |
| `justify-center` / `justify-between` / `justify-around` / `justify-evenly` / `justify-start` / `justify-end` | `contentCenter` / `contentBetween` / `contentAround` / `contentEvenly` / `contentStart` / `contentEnd` (or `justify="space-between"`) |
| `items-center justify-center` | `center` |
| `flex-1` / `grow` / `shrink-0` / `basis-0` | `flex={1}` / `grow={1}` / `shrink={0}` / `basis={0}` |
| `gap-4` / `gap-x-3` / `gap-y-2` | `gap={4}` / `columnGap={3}` / `rowGap={2}` |
| `space-y-4` / `space-x-2` | **Prefer** `gap={4}` on `<VStack>` / `<HStack>` / `<Flex>` |
| `divide-y divide-border` | **Prefer** `<VStack separator={<Divider />}>` |
| `p-4` / `px-6` / `py-2` / `pt-4` / `mt-auto` / `-mx-4` | `p={4}` / `px={6}` / `py={2}` / `pt={4}` / `mt="auto"` / `mx={-4}` |
| `w-full` / `h-full` / `w-full h-full` | `w="full"` (`full`) / `h="full"` / `boxFull` |
| `w-screen` / `min-h-screen` | `w="100vw"` / `minH="100vh"` |
| `size-4` / `w-4 h-4` | `boxSize={4}` (NOT `size={4}` — on Dreamy components `size` is a recipe variant!) |
| `max-w-sm` … `max-w-7xl` / `max-w-prose` | `maxW="sm"` … `maxW="7xl"` / `maxW="prose"` (`8xl` = `90rem`) |
| `relative` / `absolute` / `fixed` / `sticky` | `relative` / `absolute` / `fixed` / `sticky` (boolean props) |
| `inset-0` / `top-2 right-2` | `inset={0}` / `top={2} right={2}` |
| `overflow-hidden` / `overflow-x-auto` | `overflow="hidden"` / `overflowX="auto"` |
| `aspect-square` / `aspect-[4/3]` / `aspect-video` / `aspect-[21/9]` | `square` / `standard` / `video` / `ultrawide` (or `aspectRatio="16 / 9"`) |
| `z-10` / `z-40` / `z-50` | `zIndex="docked"` / `"overlay"` / `"modal"` / `"popover"` / `"toast"` / `"tooltip"` (tokens: `hide` -1, `base` 0, `docked` 10, `dropdown` 1000, `sticky` 1100, `banner` 1200, `overlay` 1300, `modal` 1400, `popover` 1500, `skipLink` 1600, `toast` 1700, `tooltip` 1800) |
| `pointer-events-none` / `select-none` / `cursor-pointer` | `pointerEvents="none"` / `userSelect="none"` / `cursor="pointer"` |

### Typography

| Tailwind | Dreamy / Panda prop |
|---|---|
| `text-xs` / `text-sm` | `fontSize="xs"` / `"sm"` (or `<Text size="xs">`) |
| `text-base` | **`fontSize="md"`** (Dreamy uses `md` for `1rem`, not `base`!) |
| `text-lg` … `text-9xl` | `fontSize="lg"` … `"9xl"` (also `2xs` = `0.5rem`) |
| `font-thin` … `font-black` | `fontWeight="thin"` / `"extralight"` / `"light"` / `"normal"` / `"medium"` / `"semibold"` / `"bold"` / `"extrabold"` / `"black"` |
| `font-medium` | **Always use `fontWeight="medium"`** (avoid the boolean `medium` utility prop — it maps to `fontWeights.normal`) |
| `font-sans` / `font-mono` | `fontFamily="body"` / `"heading"` / `"mono"` |
| `leading-none` / `tight` / `normal` / `relaxed` / `loose` | `lineHeight="none"` / `"tight"` / `"normal"` / `"relaxed"` / `"loose"` (or `leading="..."`) |
| `tracking-tighter` / `tight` / `normal` / `wide` / `wider` / `widest` | `letterSpacing="tighter"` / `"tight"` / `"normal"` / `"wide"` / `"wider"` / `"widest"` (or `tracking="..."`) |
| `text-center` / `text-left` / `text-right` / `text-justify` | `textCenter` / `textLeft` / `textRight` / `textJustify` (or `textAlign="..."`) |
| `truncate` | `truncate` (boolean prop) |
| `line-clamp-2` | `lineClamp={2}` |
| `whitespace-nowrap` / `break-words` | `textNowrap` (or `whiteSpace="nowrap"`) / `textBreak` |
| `uppercase` / `lowercase` / `capitalize` / `normal-case` | `uppercase` / `lowercase` / `capitalize` / `normalCase` |
| `italic` / `not-italic` / `underline` / `line-through` / `no-underline` | `italic` / `notItalic` / `underline` / `lineThrough` / `noUnderline` |
| Responsive heading scale (`text-2xl md:text-3xl`) | `textStyle="3xl"` (Dreamy `textStyles` `xs`–`7xl` include responsive font sizes + line-heights + tight tracking on `4xl`–`7xl`) |

### Borders, Radii, Shadows, Effects & Gradients

| Tailwind | Dreamy / Panda prop |
|---|---|
| `border` | `border="default"` (`1px solid {colors.border}`) — or `border="muted"` / `border="hover"` |
| `border border-border` / `border-2` | `borderWidth="1px" borderColor="border"` / `borderWidth="2px"` |
| `border-t` / `border-b` / `border-r` / `border-l` | `borderTopWidth="1px"` / `borderBottomWidth="1px"` / etc. |
| `rounded-sm` / `rounded-md` / `rounded-lg` / `rounded-xl` | **Prefer semantic radii** so `createDreamyPresets({ rounded })` controls the whole app: `rounded="l05"` (tiny), `"l1"` (inputs/buttons/nested), `"l2"` (cards/default), `"l3"` (modals/large panels), or padding-matched `"p-2"`–`"p-6"` (nested cards) |
| `rounded-full` / `rounded-none` | `rounded="full"` / `rounded="none"` |
| `shadow-xs` / `shadow-sm` / `shadow-md` / `shadow-lg` / `shadow-xl` / `shadow-2xl` | `shadow="xs"` / `"sm"` / `"md"` / `"lg"` / `"xl"` / `"2xl"` (adaptive light/dark!) |
| `shadow-inner` | `shadow="inset-2xs"` / `"inset-xs"` / `"inset-sm"` |
| `opacity-50` | `opacity={0.5}` (or `op={0.5}`) |
| `backdrop-blur-sm` / `md` / `lg` / `xl` | **`backdropFilter="auto" backdropBlur="md"`** (both props are required! Tokens: `sm` 4px, `base` 8px, `md` 12px, `lg` 16px, `xl` 24px, `2xl` 40px, `3xl` 64px) |
| `blur-md` | `filter="auto" blur="md"` |
| `bg-gradient-to-r from-indigo-500 to-purple-500` | `bgGradient="to-r" gradientFrom="indigo.500" gradientTo="purple.500"` (or `bgLinear`) |
| `bg-gradient-to-r ... bg-clip-text text-transparent` | `textGradient="to-r" gradientFrom="primary" gradientTo="secondary"` |
| `ring-2 ring-ring ring-offset-2` | `focusRing="outside" focusRingWidth="2px" focusRingColor="primary" focusRingOffset="2px"` (usually inside `_focusVisible`) |
| `w-[340px]` / `grid-cols-[auto_1fr]` | Check nearest token first; if truly custom, use raw CSS value `w="340px"` / `gridTemplateColumns="auto 1fr"` |

---

## States, Dark Mode, Responsive & Group/Peer

| Tailwind | Panda CSS v2 / Dreamy |
|---|---|
| `sm:` / `md:` / `lg:` / `xl:` / `2xl:` | `prop={{ base: ..., sm: ..., md: ..., lg: ..., xl: ..., "2xl": ... }}` |
| `hover:*` | `_hover={{ ... }}` |
| `focus:*` / `focus-visible:*` | `_focus={{ ... }}` / `_focusVisible={{ ... }}` |
| `active:*` | `_active={{ ... }}` |
| `disabled:*` / `aria-disabled:*` | `_disabled={{ ... }}` |
| `placeholder:*` | `_placeholder={{ color: "fg.disabled" }}` |
| `dark:*` | **First replace with semantic tokens.** Only when truly asymmetric: `prop={{ base: ..., _dark: ... }}` or `_dark={{ ... }}` (Dreamy uses `[data-theme=dark] &`) |
| `data-[state=open]:*` / `data-[state=closed]:*` | `_open={{ ... }}` / `_closed={{ ... }}` (or `&[data-state=open]`) |
| `data-[state=checked]:*` / `data-[selected=true]:*` | `_checked={{ ... }}` / `_selected={{ ... }}` |
| `aria-selected:*` / `aria-expanded:*` | `_ariaSelected={{ ... }}` / `_ariaExpanded={{ ... }}` |
| `group` + `group-hover:translate-x-1` | `className="group"` on parent + `_groupHover={{ transform: "translateX(4px)" }}` on child |
| `peer` + `peer-checked:*` | `className="peer"` + `_peerChecked={{ ... }}` — **prefer** Dreamy controlled state or compound components instead |
| `before:*` / `after:*` | `_before={{ content: '""', ... }}` / `_after={{ content: '""', ... }}` |
| First/last/odd/even child | `_first`, `_last`, `_odd`, `_even` |

**Static extraction rule:** Panda cannot resolve runtime template strings like ``bg={`${color}.500`}``. Use literal branches (`bg={isError ? "error.subtle" : "success.subtle"}`) or component `scheme` props.

---

## Keyframes, Animations, Transitions & Motion

### Built-in Dreamy Animations & Keyframes

Reuse built-ins before defining custom keyframes:

| Tailwind | Dreamy prop | Built-in value |
|---|---|---|
| `animate-spin` | `animation="spin"` | `spin 1s linear infinite` |
| `animate-ping` | `animation="ping"` | `ping 1s cubic-bezier(0, 0, 0.2, 1) infinite` |
| `animate-pulse` | `animation="pulse"` | `pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite` |
| `animate-bounce` | `animation="bounce"` | `bounce 1s infinite` |

Additional built-in keyframes available by name in `animation`: `spinner-spin`, `progress-spin`, `progress`, `stripe`, `bg-position`, `otp-caret-blink`.

### Transitions, Durations & Easings

| Tailwind | Dreamy token |
|---|---|
| `duration-75` / `100` / `150` / `200` / `300` / `500` | `transitionDuration`: `"fastest"` (50ms), `"faster"` (100ms), `"fast"` (150ms), `"normal"` (200ms), `"slow"` (300ms), `"slower"` (400ms), `"slowest"` (500ms) |
| `ease-in` / `ease-out` / `ease-in-out` | `transitionTimingFunction`: `"ease-in"`, `"ease-out"`, `"ease-in-out"`, `"default"`, `"pulse"`, `"emphasized-in"`, `"emphasized-out"` |
| `transition-colors duration-200 ease-out` | `transition="colors"` `transitionDuration="normal"` `transitionTimingFunction="ease-out"` |
| `transition-all duration-150` | `transition="all"` `transitionDuration="fast"` |
| `transition-transform` | `transition="transform"` |

### Custom Keyframes & `tailwindcss-animate` / `tw-animate-css`

1. **Simple CSS loops / marquee / shimmer / custom `@keyframes`:** add to `panda.config.ts` under `theme.extend.keyframes` (and optionally `theme.extend.tokens.animations`), then run `bunx panda codegen`:

   ```ts
   // panda.config.ts
   theme: {
     extend: {
       keyframes: {
         shimmer: {
           "0%": { transform: "translateX(-100%)" },
           "100%": { transform: "translateX(100%)" }
         }
       },
       tokens: {
         animations: {
           shimmer: { value: "shimmer 1.8s ease-in-out infinite" }
         }
       }
     }
   }
   ```

   Then use `animation="shimmer"` in JSX.
2. **Enter/exit animations (`animate-in fade-in-0 zoom-in-95 slide-in-from-top-2`, `animate-out`):**
   - For **overlays** (Modal, Drawer, Popover, Menu, Select, Tooltip, HoverCard, Toast): **delete them** — Dreamy UI components already animate open/close with Motion and respect `useReducedMotion`.
   - For **custom sections / cards / reveals**: use `m` from `motion/react` (matching `DreamyProvider`'s LazyMotion setup) and guard with `useReducedMotion()` from `@dreamy-ui/react`.

---

## Variants & Helper Cleanup

| Tailwind ecosystem helper | Dreamy replacement |
|---|---|
| `cn(...)` / `clsx(...)` / `twMerge(...)` | Delete — pass Panda JSX style props directly. For joining plain class names (e.g. from `cva`), use `cx()` from `styled-system/css`. |
| `cva` from `class-variance-authority` | Replace with `cva` from `styled-system/css` (object style syntax, not class strings). Apply via `className={recipe({ tone })}`. |
| `VariantProps<typeof ...>` from CVA | Use `RecipeVariantProps<typeof ...>` from `styled-system/css`. |

---

## Before / After Example

### Before (Tailwind + shadcn copy-paste)

```tsx
<div className="group flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800/60">
  <div className="flex items-center justify-between">
    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
      <span className="size-1.5 animate-pulse rounded-full bg-indigo-500" />
      Live
    </span>
    <ArrowUpRight className="size-4 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5" />
  </div>
  <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white">
    Edge Deployments
  </h3>
  <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
    Zero-config previews shipped globally.
  </p>
</div>
```

### After (Dreamy UI + Panda CSS v2)

```tsx
import { Badge, Box, Flex, Heading, HStack, Icon, Text } from "@/ui";
import { LuArrowUpRight } from "react-icons/lu";

<Flex
  _hover={{ bg: "bg.muted", borderColor: "border.hover" }}
  bg="bg.surface"
  border="default"
  className="group"
  col
  gap={3}
  p={5}
  rounded="l2"
  shadow="sm"
  transition="all"
  transitionDuration="normal"
>
  <HStack contentBetween full>
    <Badge gap={1.5} rounded="full" scheme="primary" variant="subtle">
      <Box animation="pulse" bg="primary" boxSize={1.5} rounded="full" />
      Live
    </Badge>
    <Icon
      _groupHover={{ transform: "translateX(2px)" }}
      as={LuArrowUpRight}
      boxSize={4}
      color="fg.medium"
      transition="transform"
      transitionDuration="normal"
    />
  </HStack>
  <Heading color="fg.max" letterSpacing="tight" size="md">
    Edge Deployments
  </Heading>
  <Text color="fg.medium" lineHeight="relaxed" size="sm">
    Zero-config previews shipped globally.
  </Text>
</Flex>
```

---

## Common Pitfalls Checklist

- [ ] **No `bg.panel` on cards** — use `bg.surface` (`bg.subtle` / `bg.muted` for inset/hover fills). `bg.panel` is for floating overlays only.
- [ ] **`text-base` → `fontSize="md"`** — there is no `fontSize="base"`.
- [ ] **`size-*` → `boxSize={...}`** — on Dreamy components, `size` selects a recipe variant, not width/height.
- [ ] **`font-medium` → `fontWeight="medium"`** — avoid the boolean `medium` utility prop (it sets `fontWeights.normal`).
- [ ] **`backdrop-blur-*` needs `backdropFilter="auto"`** alongside `backdropBlur="..."`.
- [ ] **No dynamic token strings** like ``bg={`${tone}.500`}`` — use literal branches or `scheme`.
- [ ] **Remove leftover Tailwind imports/helpers** (`class-variance-authority`, `tailwind-merge`, `cn()`, `dark:*`, `animate-in`, `data-[state=*]:`).
- [ ] **Check Dreamy MCP `get_component`** for exact props/variants on every Dreamy component you import, and run `bunx panda codegen` + typecheck after adding custom keyframes.
