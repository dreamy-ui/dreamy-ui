<div align="center">

<a href="https://dreamy-ui.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./website/public/dreamy-ui-wallpaper.png" />
    <source media="(prefers-color-scheme: light)" srcset="./website/public/dreamy-ui-wallpaper-light.png" />
    <img alt="Dreamy UI — Accessible React components for humans and AI agents" src="./website/public/dreamy-ui-wallpaper.png" width="100%" />
  </picture>
</a>

<br />
<br />

<h1>Dreamy UI</h1>

<p>
  <strong>Zero-runtime, accessible React components built for humans and AI agents.</strong><br />
  Powered by <a href="https://panda-css.com">Panda CSS v2</a>, <a href="https://github.com/vercel-labs/ui">UI SDK</a>, and <a href="https://motion.dev">Motion</a> — with owned source, semantic tokens, and native MCP &amp; Skills.
</p>

<p>
  <a href="https://www.npmjs.com/package/@dreamy-ui/react">
    <img src="https://img.shields.io/npm/v/@dreamy-ui/react?style=flat-square&label=%40dreamy-ui%2Freact&color=74a6f8&labelColor=18181b" alt="@dreamy-ui/react npm version" />
  </a>
  <a href="https://www.npmjs.com/package/@dreamy-ui/cli">
    <img src="https://img.shields.io/npm/v/@dreamy-ui/cli?style=flat-square&label=%40dreamy-ui%2Fcli&color=74a6f8&labelColor=18181b" alt="@dreamy-ui/cli npm version" />
  </a>
  <a href="https://github.com/dreamy-ui/dreamy-ui/stargazers">
    <img src="https://img.shields.io/github/stars/dreamy-ui/dreamy-ui?style=flat-square&color=74a6f8&labelColor=18181b" alt="GitHub Stars" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-74a6f8?style=flat-square&labelColor=18181b" alt="MIT License" />
  </a>
  <a href="https://dreamy-ui.com/discord">
    <img src="https://img.shields.io/badge/discord-community-74a6f8?style=flat-square&logo=discord&logoColor=white&labelColor=18181b" alt="Discord Community" />
  </a>
</p>

<p>
  <a href="https://dreamy-ui.com/docs"><strong>Documentation</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://dreamy-ui.com/docs/components"><strong>Components</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://dreamy-ui.com/theme-builder"><strong>Theme Builder</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://dreamy-ui.com/docs/ai-agents/mcp-server"><strong>MCP &amp; Skills</strong></a>
  &nbsp;&middot;&nbsp;
  <a href="https://dreamy-ui.com/llms.txt"><strong>llms.txt</strong></a>
</p>

</div>

---

## Why Dreamy UI?

| Capability | What you get |
| :--- | :--- |
| **Zero-Runtime Styling** | Built on **Panda CSS v2** — write expressive, type-safe JSX style props compiled to static atomic CSS at build time. |
| **Owned Component Source** | Copy components, recipes, and layout patterns directly into your repository via `@dreamy-ui/cli`. Zero black-box overrides. |
| **80+ Accessible Components** | Composable primitives backed by **UI SDK** and **Motion** with keyboard navigation, focus management, ARIA, and reduced-motion support. |
| **AI-Native DX** | Ships an official **MCP server** (`@dreamy-ui/mcp`), installable **Agent Skills**, and a structured **`/llms.txt`** documentation index. |
| **Live OKLCH Theming** | Customize surfaces, semantic tokens, typography, radii, and WCAG contrast in the [Theme Builder](https://dreamy-ui.com/theme-builder) and export straight to `panda.config.ts`. |
| **React 19 & RSC Ready** | First-class React Server Components support with SSR-safe color mode hydration and zero layout flash. |

---

## Quick Start

Initialize Dreamy UI in an existing **Next.js**, **React Router v7**, **TanStack Start**, or **Vite** project:

```bash
bunx @dreamy-ui/cli init
```

<details>
<summary>Other package managers (npm, pnpm, yarn)</summary>

```bash
# npm
npx @dreamy-ui/cli init

# pnpm
pnpm dlx @dreamy-ui/cli init

# yarn
yarn dlx @dreamy-ui/cli init
```

</details>

Add any components from the registry along with their recipes and patterns:

```bash
bunx @dreamy-ui/cli add button card badge stack heading text
```

Use them with full TypeScript autocomplete and semantic tokens:

```tsx
import { Badge, Button, Card, Flex, HStack, Heading, Text } from "@/ui";

export function DeployCard() {
    return (
        <Card.Root maxW="md">
            <Card.Body gap={3}>
                <HStack contentBetween w="full">
                    <Heading size="lg">Production API</Heading>
                    <Badge dot scheme="success" variant="pillOutline">
                        Healthy
                    </Badge>
                </HStack>

                <Text color="fg.medium" size="sm">
                    Zero-runtime atomic CSS extracted at build time with Panda CSS v2.
                </Text>

                <Flex gap={2} pt={1}>
                    <Button size="sm" variant="primary">
                        Deploy
                    </Button>
                    <Button size="sm" variant="outline">
                        Inspect tokens
                    </Button>
                </Flex>
            </Card.Body>
        </Card.Root>
    );
}
```

---

## Built for Coding Agents

Dreamy UI is engineered so **Cursor**, **Claude Code**, **VS Code Copilot**, **Windsurf**, **Codex**, and **Antigravity** generate accurate, idiomatic UI on the first pass instead of hallucinating props or CSS classes.

### 1. MCP Server (`@dreamy-ui/mcp`)

Configure the local-first Dreamy UI MCP server (plus Panda CSS MCP) automatically:

```bash
bunx @dreamy-ui/cli add-mcp
```

Agents gain structured tools (`list_components`, `get_component`, `get_component_examples`, `get_component_source`, `get_doc`) that prefer your locally installed registry files and fall back to the Dreamy UI registry.

### 2. Agent Skills (`dreamy add-skill`)

Install portable playbooks for Dreamy UI, Panda CSS, UI SDK, Motion, and Tailwind-to-Dreamy conversion:

```bash
# Default pack (Dreamy UI, Panda CSS, UI SDK, Motion)
bunx @dreamy-ui/cli add-skill --yes

# Default + optional UI/UX design polish pack
bunx @dreamy-ui/cli add-skill --optional --yes
```

### 3. Single-URL Context (`llms.txt`)

Point Cursor `@Docs`, Windsurf rules, or custom RAG pipelines directly to:

```text
https://dreamy-ui.com/llms.txt
```

---

## Framework Guides

| Framework | Guide |
| :--- | :--- |
| **Next.js** (App Router & RSC) | [dreamy-ui.com/docs/frameworks/next.js](https://dreamy-ui.com/docs/frameworks/next.js) |
| **React Router v7** | [dreamy-ui.com/docs/frameworks/react-router](https://dreamy-ui.com/docs/frameworks/react-router) |
| **TanStack Start** | [dreamy-ui.com/docs/frameworks/tanstack](https://dreamy-ui.com/docs/frameworks/tanstack) |
| **Vite** | [dreamy-ui.com/docs/frameworks/vite](https://dreamy-ui.com/docs/frameworks/vite) |

---

## Monorepo Architecture

```text
dreamy-ui/
├── components/              # Registry source: colocated components, recipes, patterns, stories & tests
├── packages/
│   ├── react/               # @dreamy-ui/react — headless hooks, DreamyProvider & RSC utilities
│   ├── panda-preset/        # @dreamy-ui/panda-preset — OKLCH semantic tokens & Panda CSS v2 preset
│   ├── cli/                 # @dreamy-ui/cli — init, add, remove, diff, doctor, add-mcp & add-skill
│   └── mcp/                 # @dreamy-ui/mcp — local-first & remote Model Context Protocol server
└── website/                 # Documentation, Theme Builder & interactive playground (React Router v7)
```

---

## Local Development

This repository uses **Bun** and **Turborepo**.

```bash
# 1. Install dependencies
bun install

# 2. Build workspace packages for development
bun run build:dev

# 3. Start the documentation site & workspace dev tasks
bun run dev
```

### Working on Registry Components

Registry source lives in `components/<name>/` (each component collocates `index.tsx`, `<name>.ts`, `<name>.stories.tsx`, and tests). While editing components, run the registry watcher to serialize JSON into `website/public/` and sync generated files into `website/components/`:

```bash
bun run components:watch
```

### Storybook, Typecheck & Tests

```bash
# Launch Storybook
bun run story

# Typecheck all packages and website
bun run typecheck

# Run unit tests across workspace packages
bun run test
```

---

## Community & Contributing

Contributions, bug reports, and component proposals are always welcome.

- Join our **[Discord](https://dreamy-ui.com/discord)** and drop by `#contributing` if you have questions.
- Follow updates on **[Bluesky](https://dreamy-ui.com/bluesky)**.
- Support ongoing development via **[GitHub Sponsors](https://dreamy-ui.com/sponsor)**.

---

## Credits

Dreamy UI stands on the shoulders of extraordinary open-source work:

- **[Panda CSS](https://panda-css.com/)** — Zero-runtime CSS-in-JS styling engine and static extraction.
- **[UI SDK](https://github.com/vercel-labs/ui)** — Accessible headless component primitives and state machines.
- **[Motion](https://motion.dev/)** — Fluid, spring-driven React animations with reduced-motion support.
- **[Chakra UI](https://chakra-ui.com/)**, **[Untitled UI](https://www.untitledui.com/)**, and **[HeroUI](https://www.heroui.com/)** — Design system and component ergonomics inspiration.

## License

MIT — see [LICENSE](./LICENSE) for details.
