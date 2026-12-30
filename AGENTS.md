<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# Dreamy UI Monorepo

## Overview

This is a Bun + Turbo monorepo. UI is split across **source registry**, **published logic**, and a **generated website copy**.

## Package manager: always Bun

**Always use Bun in this repository — never pnpm, npm, or yarn.** This applies to installs, package scripts, and local binaries:

| Task | Command |
|------|---------|
| Install dependencies | `bun install` |
| Add a dependency | `bun add <pkg>` / `bun add -d <pkg>` |
| Run a root/workspace script | `bun run <script>` |
| Run a script in one package | `bun --filter <package> <script>` |
| Run a local binary | `bun run <binary> [args]` |
| Execute a one-off package binary | `bunx <binary> [args]` |

- `bun.lock` is the lockfile of record. Do **not** run `pnpm install`, generate/update `pnpm-lock.yaml`, or use `pnpm`/`npx` anywhere in the workflow.
- Inside another package directory, still use `bun run <script>` (or `bun --filter` from the root).

```
dreamy-ui/
├── components/          # SOURCE — colocated <name>/index.tsx, <name>.ts, *.stories.tsx, *.test*.tsx
├── packages/
│   ├── react/           # @dreamy-ui/react — hooks, provider, UI SDK primitives
│   ├── cli/             # @dreamy-ui/cli — `dreamy` CLI
│   ├── panda-preset/    # @dreamy-ui/panda-preset — design tokens & Panda v2 preset
│   └── mcp/             # @dreamy-ui/mcp — local-first + remote MCP server
└── website/             # Documentation & demo site (React Router v7)
    ├── app/             # Routes, docs, playground — safe to edit
    ├── docs/            # MDX documentation source
    ├── stories/         # Cross-component Storybook stories
    ├── components/      # GENERATED — never edit
    ├── recipes/         # GENERATED — never edit
    ├── patterns/        # GENERATED — never edit
    └── public/          # Registry JSON — written by components build script
```

## Code quality bar

Dreamy UI is a **component library used by many developers**. Every change must meet this bar:

- **Performant** — avoid unnecessary re-renders, memoize only when it matters, use stable refs/callbacks, prefer CSS over JS for visual state, lazy-load heavy sub-trees. No slow patterns in hot paths.
- **Bug-free & accessible** — correct ARIA, keyboard navigation, focus management, form integration. Handle edge cases (disabled, loading, controlled/uncontrolled, SSR/RSC).
- **Ultra-readable** — clear names, small focused functions, JSDoc on public props. Other developers will read and copy this code.
- **Clean separation** — component files contain **composition and rendering only**. State, a11y, DOM behavior, and utilities live in `@dreamy-ui/react`.

**Component file rule:** `components/<name>/index.tsx` should mostly be top-level components that wrap UI SDK primitives or hooks from `@dreamy-ui/react` and apply recipes/patterns. Move shared helpers and non-UI logic into `packages/react/src/`.

**No Panda styling in component files:** `components/<name>/index.tsx` must **not** use Panda style props (`px`, `color`, `fontWeight`, `display`, `variant`, `size`, etc.) or layout pattern props for component-specific visuals. All visual styling belongs in `components/<name>/<name>.ts` (recipe or pattern). Component files wire structure, behavior, and `createStyleContext` slots only. For conditional visuals, use `data-*` attributes (e.g. `data-selected`, `data-hidden`) and target them in the recipe with `&[data-selected=true]`.

```tsx
// ✅ Recipe handles styles
option: {
  color: "fg.medium",
  "&[data-selected=true]": { color: "fg" }
}

// ✅ Component sets state only
<OptionButton data-selected={dataAttr(isSelected)} type="button" />

// ❌ Do not put Panda props on component elements
<Button color="fg" px={2} variant="link" />
```

Use `withContext(dreamy.button, "option")` (or `dreamy.div`, etc.) for slot elements — not `Button`, `Flex`, or other styled components with their own recipes unless that component is intentionally reused as-is.

---

## Package roles

| Location | Package | Purpose |
|----------|---------|---------|
| `packages/react` | `@dreamy-ui/react` | Headless hooks and logic (`useSelect`, `useModal`, etc.). Components import from here. |
| `components/` | `@dreamy-ui/registry` | Raw Dreamy UI component source (UI + recipes + patterns). **Only place to edit component markup, styles, and recipes.** |
| `packages/cli` | `@dreamy-ui/cli` | Reads registry JSON and writes generated files into consumer projects (including `website/components/`). |
| `website/` | `dreamy-ui-website` | Docs site. Imports components via `@/ui` → `website/components/ui/`. |

## Overlay modularity (Popover)

Dropdown-style components (**Menu**, **Select**, **Autocomplete**, **DatePicker**, **TimeInput**, etc.) must share consistent floating positioning and Motion transitions with Popover/UI SDK popup primitives.

- **Surface token rule:** Use `bg.surface` for cards and elevated inline containers (matches canvas in light mode, 4% lift in dark mode), `bg.subtle` (`98.5%` light / `2%` dark) for subtle inset wells, and `bg.muted` (`97%` light / `8%` dark) for recessed tracks, folder tabs, and card hover fills. `bg.panel` is **only for floating overlay components** (Modal, Drawer, Popover, Select, Autocomplete, Menu, HoverCard, ActionBar, Toast) — never use `bg.panel` on cards or static containers.

See [dreamy-ui-ui-sdk-migration](.agents/skills/dreamy-ui-ui-sdk-migration/SKILL.md) for UI SDK composition rules.

## Recipes vs patterns

| | Recipe | Pattern |
|---|--------|---------|
| **Use for** | Interactive / themed UI (Button, Select, Modal) | Layout primitives (Flex, Stack, Grid) |
| **Panda API** | `defineRecipe` or `defineSlotRecipe` | `definePattern` |
| **Has variants/sizes?** | Yes | No |
| **File** | `components/<name>/<name>.ts` | `components/<name>/<name>.ts` |
| **Import in UI** | `styled-system/recipes` | `styled-system/patterns` |

**Compound components** (e.g. `Select.Root`, `Select.Trigger`) use `defineSlotRecipe` with slots mapped to sub-components. Check `components/select/select.ts` / `components/select/index.tsx` as the reference.

**Layout-only components** (e.g. Flex) use a pattern, not a recipe. Check `components/flex/flex.ts` / `components/flex/index.tsx`.

---

## Registry pipeline

Raw source in `components/` is **not** used directly by the website. It flows through a build + CLI sync:

```
components/<name>/index.tsx & <name>.ts
        │
        ▼  bun run components  (or components:watch)
website/public/components|recipes|patterns/*.json
        │
        ▼  bun run dreamy add (triggered by watch script)
website/components/ui|recipes|patterns
```

1. **`bun run components`** — one-shot: serializes `components/` into JSON under `website/public/`.
2. **`bun run components:watch`** — watches `components/`, re-runs the build on change, then runs `bun run dreamy add` in `website/` to regenerate `website/components/`, `website/recipes/`, and `website/patterns/`.

The watch script expects the website dev server on `localhost:3000` (`bun run dev`).

### Do NOT edit (generated)

- `website/components/` — generated by `dreamy add`
- `website/recipes/` — generated
- `website/patterns/` — generated
- `website/public/components|recipes|patterns/*.json` — generated by the registry build script

---

## Changing an existing component

When the user asks to add a variant, size, prop, behavior, or fix a component — treat it as a **full deliverable**, not just a source edit.

### Files to edit

| What changed | Edit |
|--------------|------|
| Markup, composition, visual structure | `components/<name>/index.tsx` |
| Variants, sizes, colors, slots | `components/<name>/<name>.ts` |
| State, a11y, keyboard, controlled logic | `packages/react/src/` or `@ui-sdk/*` |
| Shared utilities | `packages/react/src/utils/` or `packages/react/src/hooks/` |
| Unit & type tests | `components/<name>/<name>.test.tsx`, `components/<name>/<name>.test-d.tsx` |
| Component stories | `components/<name>/<name>.stories.tsx` |
| Docs MDX | `website/docs/5.components/<name>.mdx` |
| Interactive docs demos (when applicable) | `website/app/src/ui/docs/components/<plural>.tsx` + `website/app/src/ui/docs/MDXContent.tsx` |

**Only edit the component's own directory (`components/<name>/`), its logic/tests/stories/docs, and shared preset/react modules when genuinely required.** Do not scatter changes across unrelated files.

### Workflow

1. **Check UI SDK docs first (when UI SDK-backed)** — before modifying any component backed by `@ui-sdk/react` or `@ui-sdk/core`, read the installed docs in `components/node_modules/@ui-sdk/react/docs/` (start with `llms.txt`, then the specific component doc) and `components/node_modules/@ui-sdk/core/docs/`. Follow [ui-sdk](.agents/skills/ui-sdk/SKILL.md) and [dreamy-ui-ui-sdk-migration](.agents/skills/dreamy-ui-ui-sdk-migration/SKILL.md) — never guess UI SDK props, `data-slot`/state attributes, or popup behavior from memory.
2. **Read similar components first** — find the closest existing component and mirror its patterns (compound API, recipe structure, hook shape, prop naming).
3. **Edit source** — component + recipe/pattern + hook/preset as needed.
4. **Keep tests, stories, and docs in sync automatically (never wait to be asked)**:
   - Update `components/<name>/<name>.test.tsx` (and `components/<name>/<name>.test-d.tsx` whenever the public prop/type API changed).
   - Update `components/<name>/<name>.stories.tsx` with stories covering every new variant, size, color scheme, or state.
   - Update `website/docs/5.components/<name>.mdx` with updated sections, `<Wrapper>` demos, and code snippets reflecting the full public API.
   - Update or add interactive demos in `website/app/src/ui/docs/components/<plural>.tsx` and register them in `website/app/src/ui/docs/MDXContent.tsx` when applicable.
5. **Verify rendered DOM and computed styles in a real browser** — run unit/type tests (`bun --filter @dreamy-ui/registry test`) and verify rendered DOM, interactions, and **computed styles** in a real browser via Playwright/Storybook (`cd website && bun run story` / `cd website && bun run test:e2e`). **Never guess visual styles, contrast, font sizes, or layout from CSS source alone** — jsdom does not compute CSS.
6. Remind the developer to run `bun run components:watch` + `bun run dev` if changes are not visible — **do not** manually copy into `website/components/` or run `dreamy add` yourself.

### Storybook conventions

- Path: `components/<kebab-name>/<kebab-name>.stories.tsx` (or `website/stories/` for cross-component stories)
- Import from `@/ui`
- Export named story functions (`Base`, `Variants`, `Sizes`, `Color`, etc.)
- Cover every variant, size, and meaningful prop combination
- Use `Flex` / `Group` for layout in stories

### Documentation conventions

- Path: `website/docs/5.components/<kebab-name>.mdx`
- Frontmatter: `title`, `description`, `isServerComponent`, `source`, `themeSource`
- Structure: Installation (`bunx @dreamy-ui/cli add <name>`) → Usage → subsections per feature
- Each subsection: description → `<Wrapper>` live demo → fenced `tsx` code block
- Complex demos: lazy-load from `website/app/src/ui/docs/components/` via `MDXContent.tsx`

---

## Creating a new component

When the user says e.g. *"make me a new Color Picker with recipe variants and sizes"* — deliver a **complete, production-ready component** in one pass. Do not stop at the `.tsx` file.

### Step 1 — Research before writing

If the component uses `@ui-sdk/react` or `@ui-sdk/core`, read `components/node_modules/@ui-sdk/react/docs/llms.txt` (and the relevant component/core doc under `components/node_modules/@ui-sdk/react/docs/` or `components/node_modules/@ui-sdk/core/docs/`) first, following [ui-sdk](.agents/skills/ui-sdk/SKILL.md) and [dreamy-ui-ui-sdk-migration](.agents/skills/dreamy-ui-ui-sdk-migration/SKILL.md).

Pick 2–3 similar existing components and read:

- Their `components/<name>/index.tsx` (API shape, `"use client"` usage, `dreamy()` calls)
- Their recipe/pattern file (`components/<name>/<name>.ts`)
- Their hook(s) in `packages/react/src/components/<name>/` (if applicable)
- Their tests, story, and MDX doc (`<name>.test.tsx`, `<name>.test-d.tsx`, `<name>.stories.tsx`, `website/docs/5.components/<name>.mdx`)

| Component type | Study these |
|----------------|-------------|
| Simple styled control (Button, Badge) | `components/button/index.tsx`, `button.ts`, `button.stories.tsx`, `button.mdx` |
| Compound / overlay (Select, Modal) | `components/select/index.tsx`, `select.ts`, `select.stories.tsx`, `select.mdx` |
| Layout primitive | `components/flex/index.tsx`, `flex.ts`, `flex.stories.tsx`, `flex.mdx` |
| Form input with a11y | `components/checkbox/index.tsx`, `checkbox.ts`, `checkbox.test.tsx`, `field/` |

### Step 2 — Create source files

| File | Action |
|------|--------|
| `components/<kebab-name>/index.tsx` | Main component(s). PascalCase exports. `"use client"` when hooks/browser APIs are used. |
| `components/<kebab-name>/<kebab-name>.ts` | Colocated recipe (`defineRecipe`/`defineSlotRecipe`) with variants, sizes, color schemes, `jsx` array — or `definePattern` for layout primitives. |
| `components/<kebab-name>/<kebab-name>.test.tsx` | Vitest + Testing Library unit/accessibility tests. |
| `components/<kebab-name>/<kebab-name>.test-d.tsx` | Vitest type tests (`assertType`, invalid prop checks). |
| `packages/react/src/components/<kebab-name>/use-<kebab-name>.ts` | Headless hook (only when not directly handled by `@ui-sdk/*`). |
| `packages/react/src/components/<kebab-name>/index.ts` | Re-export hook(s) and context (when applicable). |
| `packages/react/src/components/index.ts` | Add `export * from "./<kebab-name>"` (when applicable). |

### Step 3 — Hook design (`@dreamy-ui/react`)

- File: `packages/react/src/components/<name>/use-<name>.ts`
- Export `usePascalCase` function returning prop getters, state, and refs
- For compound components: export `Provider` + `useContext` via `createContext` (see `use-select.ts`)
- Reuse shared hooks: `useControllable`, `useDOMRef`, `mergeRefs`, `dataAttr`, `ariaAttr`, `useField`, etc.
- Use `interface` for props (not `type` aliases for objects)
- Use normal `function` declarations (not arrow functions) where possible
- Keep the component `.tsx` thin — it should wire hook output to styled elements

### Step 4 — Recipe design

- Use `defineRecipe` for single-element components, `defineSlotRecipe` for compound
- Use `defineParts` for multi-part styling
- Include `defaultVariants`, `variants` (variant, size, scheme), and `staticCss: ["*"]`
- List all JSX component names in the recipe's `jsx` array
- Follow token names from `@dreamy-ui/panda-preset` (see existing recipes for `getColorSchemes` usage)

### Step 5 — Component file design

```tsx
"use client"; // only when needed

import { useColorPicker, dataAttr } from "@dreamy-ui/react";
import { createStyleContext, dreamy } from "styled-system/jsx";
import { colorPicker } from "styled-system/recipes";

const { withProvider, withContext } = createStyleContext(colorPicker);
const Trigger = withContext(dreamy.button, "trigger");

export function ColorPicker(props: ColorPickerProps) {
    const { getRootProps, getTriggerProps, isOpen } = useColorPicker(props);
    return (
        <dreamy.div {...getRootProps()}>
            <Trigger data-open={dataAttr(isOpen)} {...getTriggerProps()} />
        </dreamy.div>
    );
}
```

- **No Panda style props in `.tsx`** — colors, spacing, typography, layout, and variants live in the recipe/pattern only; use `data-*` + recipe selectors for stateful styles
- Public props get JSDoc comments
- Link to docs: `@See Docs https://dreamy-ui.com/docs/components/<name>`
- Use `dataAttr` / `ariaAttr` from `@dreamy-ui/react` for state attributes

### Step 6 — Storybook & tests (required, automatic)

Create `components/<kebab-name>/<kebab-name>.stories.tsx` (and `*.test.tsx` / `*.test-d.tsx`) with coverage for:

- Base usage
- Every variant
- Every size
- Color schemes (if applicable)
- Loading / disabled / error states
- Any compound sub-component examples

### Step 7 — Documentation (required, automatic)

Create `website/docs/5.components/<kebab-name>.mdx` with:

```yaml
---
title: Color Picker
description: Short one-line description.
isServerComponent: false
source: /components/color-picker/index.tsx
themeSource: /components/color-picker/color-picker.ts
---
```

Include Installation, Usage, and a subsection per feature (variants, sizes, controlled mode, etc.) with live demos and code blocks.

For complex interactive examples, create `website/app/src/ui/docs/components/<plural>.tsx` and register lazy imports in `MDXContent.tsx`.

### Step 8 — Verify

- No edits in generated `website/components/`, `website/recipes/`, `website/patterns/`
- Hook exported from `packages/react/src/components/index.ts` (if applicable)
- Tests (`*.test.tsx`, `*.test-d.tsx`), story (`*.stories.tsx`), and MDX (`website/docs/5.components/<name>.mdx`) reflect the full public API
- Run unit/type checks (`bun --filter @dreamy-ui/registry test` and `bun --filter @dreamy-ui/registry typecheck`)
- Verify rendered DOM and computed styles in a real browser (Playwright/Storybook) — never guess visual styles from CSS source alone
- Code is performant, accessible, and readable

### Naming cheat sheet

| Layer | Convention | Example |
|-------|------------|---------|
| UI source file | `index.tsx` inside `<kebab-case>/` | `components/color-picker/index.tsx` |
| Recipe / pattern file | `<kebab-case>.ts` | `components/color-picker/color-picker.ts` |
| Unit / type tests | `<kebab-case>.test.tsx` / `.test-d.tsx` | `color-picker.test.tsx` |
| Hook file | `use-kebab-case.ts` | `use-color-picker.ts` |
| Hook export | `usePascalCase` | `useColorPicker` |
| React export | `PascalCase` | `ColorPicker` |
| Story file | `<kebab-case>.stories.tsx` | `components/color-picker/color-picker.stories.tsx` |
| Docs MDX | `<kebab-case>.mdx` in `5.components/` | `5.components/color-picker.mdx` |
| Interactive demo | plural `<kebab-case>.tsx` | `color-pickers.tsx` |
| Docs URL | `/docs/components/<slug>` | `/docs/components/color-picker` |

---

## Agent rules

### Always do (component work)

- **Use Bun for every install, script, and binary** — `bun install`, `bun run <script>`, `bun --filter`, `bunx`
- **Check UI SDK docs first** in `components/node_modules/@ui-sdk/react/docs/` and `components/node_modules/@ui-sdk/core/docs/` when working on UI SDK-backed components (following [ui-sdk](.agents/skills/ui-sdk/SKILL.md) and [dreamy-ui-ui-sdk-migration](.agents/skills/dreamy-ui-ui-sdk-migration/SKILL.md))
- Edit root `components/` and `packages/react/` for component changes
- **Automatically** update `components/<name>/<name>.test.tsx` (and `*.test-d.tsx` if API changed) when fixing or changing a component
- **Automatically** update `components/<name>/<name>.stories.tsx` when the component API or visuals change
- **Automatically** update `website/docs/5.components/<name>.mdx` (and interactive demos in `website/app/src/ui/docs/components/` + `MDXContent.tsx` if needed) — **never wait for the user to ask**
- **Verify rendered DOM and computed styles in a real browser** (Playwright/Storybook) — never guess visual styles from CSS source alone
- Study existing similar components before implementing
- Keep component files thin; put logic in `@dreamy-ui/react` or `@ui-sdk/*`
- **Never put Panda style props in `components/<name>/index.tsx`** — recipes/patterns only
- Write the best, most performant, cleanest code possible

### Never do

- Manually copy files from `components/` into `website/components/`
- Run `bun run dreamy add` yourself to sync the website
- Edit `website/components/`, `website/recipes/`, or `website/patterns/` as a shortcut
- Ship a component change without matching test, Storybook, and docs updates
- Guess computed CSS styles, contrast, or layout without verifying in a real browser
- Put heavy logic or utility functions in `components/<name>/index.tsx`

### Registry watch

Assume the developer runs `bun run components:watch` during component work. Only suggest `bun run components` (one-shot) when watch is clearly not running. Do **not** start or suggest `components:watch` when not working on components.

### Imports

**Website app code:**
```ts
import { Button, Flex } from "@/ui";
```
Never import from root `components/ui` in website app code.

**Registry source:**
```ts
import { useSelect } from "@dreamy-ui/react";
import { button } from "styled-system/recipes";
import { flex } from "styled-system/patterns";
```

TypeScript in `components/` resolves `styled-system/*` via `components/tsconfig.json` → `website/styled-system/*`. Run `bun run codegen` from the repo root if those types are missing.

---

## Common scripts

| Script | When |
|--------|------|
| `bun run dev` | Start website (and turbo dev tasks) |
| `bun run dev:lib` | Watch-build react, cli, panda-preset |
| `bun run components:watch` | Developer runs while editing registry — agent should not duplicate this |
| `bun run components` | One-shot registry JSON build |
| `bun run build:dev` | Build all packages for local development |
| `bun run typecheck` | Typecheck packages + website |

---

## Related skills & rules

- Consumer skills: [dreamy-ui](.agents/skills/dreamy-ui/SKILL.md), [dreamy-ui-frontend](.agents/skills/dreamy-ui-frontend/SKILL.md), [dreamy-ui-theming](.agents/skills/dreamy-ui-theming/SKILL.md), [tailwind-to-dreamy](.agents/skills/tailwind-to-dreamy/SKILL.md), [dreamy-ui-motion](.agents/skills/dreamy-ui-motion/SKILL.md) + Dreamy UI MCP
- UI SDK migration: [dreamy-ui-ui-sdk-migration](.agents/skills/dreamy-ui-ui-sdk-migration/SKILL.md)
- Releasing & publishing: [dreamy-ui-release](.agents/skills/dreamy-ui-release/SKILL.md)
- Website routing: `.cursor/rules/react-router.mdc`
- Frontend conventions: `.cursor/rules/dreamy-ui.mdc`
