# @dreamy-ui/cli

The official CLI for Dreamy UI projects.

## Installation

```bash
bun add -d @dreamy-ui/cli
```

Or run on demand with `bunx` (or `npx` / `pnpm dlx`):

```bash
bunx @dreamy-ui/cli [command]
```

## Commands

### `init`

Initialize Dreamy UI in your project with Panda CSS v2 and UI SDK. Supports full non-interactive flags for CI and AI coding assistants (auto-enabled when `--yes`, `--json`, or non-TTY stdin is detected).

```bash
bunx @dreamy-ui/cli init
```

```bash
# Non-interactive AI setup (configures framework, Panda v2, components, MCP, and all skill packs)
bunx @dreamy-ui/cli init --yes --mcp --skills --optional-skills --json
```

**Features:**

- Automatically detects your framework (React Router v7, Next.js, TanStack Start, Vite, or custom)
- Installs Panda CSS v2 (`@pandacss/vite` for Vite-based frameworks, `@pandacss/postcss` for Next.js) and Dreamy UI packages
- Creates `dreamy.json` and `panda.config.ts` with `createDreamyPresets()`, `splitThemeRecipes()`, and `importMap`
- Updates `vite.config` (`@pandacss/vite`) or `postcss.config.mjs` (`@pandacss/postcss`) and removes Tailwind CSS when replaced
- Sets up CSS `@layer` rules, `package.json` (`"type": "module"` + `prepare`), `tsconfig.json` aliases, and `DreamyProvider`
- Adds starter components (`button`, `flex`, `text`, `heading`) and runs `panda codegen`
- Optionally configures Dreamy UI MCP (`--mcp`) and Agent Skills (`--skills`)

**Key Options:**

- `-y, --yes` — Skip all prompts and use defaults (auto-enabled in non-TTY)
- `-f, --force` — Overwrite existing `dreamy.json` and `panda.config` without prompting
- `--framework <name>` — Override framework (`nextjs`, `react-router`, `tanstack`, `vite`, `custom`)
- `--components-dir`, `--recipes-dir`, `--patterns-dir`, `--provider-path`, `--css-path` — Override generated paths
- `--ui-alias`, `--styled-system-alias`, `--no-barrel`, `--tsx` / `--no-tsx`
- `--mcp` / `--no-mcp`, `--client <clients>`, `--panda` / `--no-panda`
- `--skills` / `--no-skills`, `--optional-skills` / `--no-optional-skills`, `--agent <agents>`
- `--dreamy-version <version>` — Version, dist-tag, or specifier to install for `@dreamy-ui/*` packages (e.g. `latest`, `dev`, `2.1.5`, `workspace:*`)
- `--skip-install`, `--skip-components`, `--skip-codegen`
- `--json` — Output structured JSON summary (implies `--yes`)

### `add`

Add components, dependencies, recipes, and patterns to your project:

```bash
bunx @dreamy-ui/cli add button input card
bunx @dreamy-ui/cli add --all --yes
```

### `remove`

Safely remove installed components and unshared modules/recipes/patterns:

```bash
bunx @dreamy-ui/cli remove accordion
```

### `doctor`

Verify `dreamy.json`, registry connectivity, peer requirements, `panda.config.ts`, `tsconfig.json`, CSS `@layer`, `styled-system/`, and barrels:

```bash
bunx @dreamy-ui/cli doctor --json
```

### `add-mcp`

Configure the Dreamy UI MCP server (and optionally Panda CSS MCP) for AI clients (`claude`, `cursor`, `vscode`, `windsurf`, `codex`, or `all`):

```bash
bunx @dreamy-ui/cli add-mcp --client cursor,claude --yes
```

### `add-skill`

Install agent skills in two packs:

- **Default pack** (Dreamy UI, Panda CSS, UI SDK): `dreamy-ui`, `dreamy-ui-frontend`, `dreamy-ui-theming`, `tailwind-to-dreamy`, `dreamy-ui-motion`, `panda-css`, `panda-css-theming`, `ui-sdk`
- **Optional UI/UX pack** (`--optional`): `frontend-design`, `emil-design-eng`, `break-ui`, `better-ui`

```bash
# Default pack only (non-interactive)
bunx @dreamy-ui/cli add-skill --yes

# Default + optional UI/UX pack (non-interactive)
bunx @dreamy-ui/cli add-skill --optional --yes
```

### `list` & `diff`

```bash
bunx @dreamy-ui/cli list
bunx @dreamy-ui/cli diff button
```

## Quick Start

1. **Initialize Dreamy UI:**

```bash
bunx @dreamy-ui/cli init
```

2. **Add components you need:**

```bash
bunx @dreamy-ui/cli add button input card
```

3. **Import from your UI alias (`@/ui`):**

```tsx
import { Button } from "@/ui";

export default function App() {
	return <Button variant="primary">Hello Dreamy UI!</Button>;
}
```

## Documentation

For detailed documentation, visit [dreamy-ui.com/docs](https://dreamy-ui.com/docs).

## License

MIT
