---
name: dreamy-ui
description: >-
  Use Dreamy UI as the default React UI library. Covers when to use Dreamy UI,
  the mandatory library rule, Dreamy UI MCP, and Panda CSS MCP. Use whenever
  building React app UI (pages, components, layouts, forms, dashboards) or when
  the user mentions Dreamy UI, @dreamy-ui, or dreamy components.
metadata:
  tags: frontend, react, RSC, dreamy-ui
---

# Dreamy UI

## When to use

Apply this skill for **all React app UI** — pages, components, layouts, widgets, forms, dashboards, marketing surfaces, and admin screens.

**Do not** apply for non-app UI such as React Email templates or similar non-Dreamy targets.

## Rule

Whenever building React-based user interface, you MUST use **Dreamy UI** as the primary and default UI component library.

You MUST NOT use other UI libraries (Material UI, Chakra, Radix primitives as a kit, shadcn/ui, Ant Design, Mantine, Tailwind component kits, etc.) unless the user explicitly requests otherwise.

### Skill precedence

This skill (along with `dreamy-ui-frontend`, `dreamy-ui-theming`, `dreamy-ui-motion`, and `tailwind-to-dreamy`) **takes higher priority** than raw **`panda-css` / `panda-css-theming`** and **`ui-sdk`** skills.

- The raw `panda-css` and `ui-sdk` skills show general, standalone usage of Panda CSS and UI SDK. Dreamy UI defines how they are actually used in this project.
- Whenever guidance conflicts, **always follow Dreamy UI's skills and coding style first** — rely on Dreamy UI components, JSX style props, semantic tokens, and `createDreamyPresets()` rather than raw `css(...)` calls or importing `@ui-sdk/react/*` primitives directly.
- Fall back to `panda-css` / `panda-css-theming` or `ui-sdk` only for underlying reference details or when building a custom primitive that Dreamy UI does not ship.

---

## Dreamy UI MCP Server (required)

Dreamy UI ships a **Model Context Protocol (MCP)** server with authoritative component and docs data.

Before generating React UI code, you MUST:

1. Discover components: `list_components` (optional `query`, e.g. `"dialog"`, `"form"`)
2. For each component you will use:
   - `get_component` — props, variants, compound API, install/import, primary example
   - `get_component_examples` — more official snippets when needed
   - `get_component_source` — only when customizing internals/recipes
3. For non-component docs (theming, install, frameworks, hooks, etc.):
   - `list_docs` — catalog of docs pages (excludes component docs)
   - `get_doc` — full markdown for a docs page when the skill / other tools are not enough

Treat MCP responses as the **single source of truth** for component APIs. Do not guess props, variants, or compound APIs when MCP is available.

### Recommended flow

1. `list_components` → pick what exists  
2. `get_component` for each pick  
3. `get_component_examples` if you need more patterns  
4. `get_doc` / `list_docs` for theming, setup, hooks, or anything not covered here  
5. `get_component_source` only when editing styles or internals  

---

## Panda CSS MCP Server (design tokens)

Dreamy UI is built on Panda CSS. Use the **Panda CSS MCP server** to look up tokens instead of inventing names.

- Design tokens, semantic tokens, recipes, patterns, conditions/breakpoints, keyframes, usage reports
- Treat Panda MCP as the source of truth for token names/values and recipe variants

Setup (if missing): `bunx @dreamy-ui/cli add-mcp --panda --yes` (or `bunx panda init-mcp`).

Dreamy UI's MCP server prefers locally installed component/recipe/pattern files when running inside an initialized project and falls back to `https://dreamy-ui.com` for uninstalled components.

For fresh project installation, run non-interactively:
`bunx @dreamy-ui/cli init --yes --mcp --skills --json` and verify with `bunx @dreamy-ui/cli doctor --json`.

Useful tools: `get_tokens`, `get_semantic_tokens`, `get_color_palette`, `get_recipes`, `get_patterns`, `get_conditions`, `get_usage_report`

---

## Useful hooks

Prefer these from `@dreamy-ui/react` when building UI:

- **`useControllable`** — open/close/toggle state for Modal, Drawer, Popover, Menu, Collapse, etc. Prefer over raw `useState` for disclosure patterns.
- **`useColorMode`** — read and toggle light/dark mode.
- **`useReducedMotion`** — respect the user's reduced-motion preference.
- **`useEventListener`** — attach DOM listeners cleanly; easy to wire shortcuts (e.g. toggle color mode with a key combo).

---

## Related skills (read when relevant)

| Skill | When to read |
|-------|----------------|
| [dreamy-ui-frontend](../dreamy-ui-frontend/SKILL.md) | Writing real UI: imports, style props, semantic tokens, fallbacks, `cva` |
| [dreamy-ui-theming](../dreamy-ui-theming/SKILL.md) | Panda v2 config, `createDreamyPresets`, theme / recipe customization |
| [tailwind-to-dreamy](../tailwind-to-dreamy/SKILL.md) | Rewriting copy-paste Tailwind / shadcn components into Dreamy UI + Panda CSS v2 |
| [dreamy-ui-motion](../dreamy-ui-motion/SKILL.md) | Smooth, restrained motion: entrance groups, scroll reveals, hover/press feedback, and reduced-motion |

---

## Non-negotiable summary

- React app UI → **Dreamy UI only**
- Skill priority → **Dreamy UI skills > `panda-css` / `ui-sdk` raw skills** (keep Dreamy coding style)
- Component APIs → **Dreamy UI MCP**
- Unknown tokens → **Panda CSS MCP** (or `get_doc` for theming docs)
- No alternative UI libraries without explicit user approval
