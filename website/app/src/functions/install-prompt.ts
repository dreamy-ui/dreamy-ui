export const INSTALL_PROMPT = `In this project, install and configure Dreamy UI (Panda CSS v2 + UI SDK + Motion) via this command:

bunx @dreamy-ui/cli init --yes --mcp --skills --optional-skills --lint --json

(Use the matching runner for this project's package manager if not Bun: \`npx @dreamy-ui/cli\`, \`pnpm dlx @dreamy-ui/cli\`, or \`yarn dlx @dreamy-ui/cli\`. Useful optional flags if needed: \`--framework <nextjs|react-router|tanstack|vite|custom>\`, \`--components-dir <dir>\`, \`--ui-alias <alias>\`, \`--styled-system-alias <alias>\`, \`--client <claude,cursor,vscode,windsurf,codex,all>\`, \`--panda\` / \`--no-panda\`, \`--agent <claude-code,cursor,codex>\`, or \`--force\` to overwrite an existing \`dreamy.json\` / \`panda.config.ts\`.)

After running init, make sure everything is cleanly installed and configured:

1. Check the JSON output from \`init\` and fix anything skipped or failed:
   - \`package.json\` has \`"type": "module"\` (required by Panda CSS v2) and a \`"prepare": "panda codegen"\` script.
   - \`panda.config.ts\` (or \`.js\`) uses \`createDreamyPresets()\`, \`dreamyPlugin()\`, \`splitThemeRecipes()\`, \`importMap\` (including your UI alias, default \`"@/ui"\`), and imports \`recipes\` and \`patterns\` from their generated barrel files.
   - Your framework bundler is wired with \`@pandacss/vite\` (Vite, React Router v7, TanStack Start) or \`@pandacss/postcss\` (Next.js / custom) and any leftover Tailwind CSS plugin/directives are removed if migrating.
   - Your global CSS entry declares \`@layer reset, base, tokens, recipes, utilities;\` and is imported in your app root (or linked in \`__root.tsx\` for TanStack Start).
   - \`tsconfig.json\` includes \`"styled-system/**/*"\` and maps your UI alias (default \`"@/ui"\`) and \`"styled-system/*"\` paths.
   - \`DreamyProvider\` wraps the app root (with SSR color mode wiring if using Next.js, React Router v7, or TanStack Start).
   - \`styled-system/\` is generated cleanly via \`panda codegen\`.

2. Configure Panda CSS linting (\`@pandacss/eslint-plugin\`) if the CLI could not update your linter automatically (or if this project uses ESLint v9+ or Oxlint):
   - Install it as a dev dependency if missing: \`bun add -d @pandacss/eslint-plugin\` (or matching package manager).
   - For ESLint v9+ flat config (\`eslint.config.mjs\` / \`.js\` / \`.ts\`):
     import panda from "@pandacss/eslint-plugin";
     export default [
         await panda.configs.recommended({ configPath: "./panda.config.ts" })
     ];
     (Note: legacy \`.eslintrc*\` / ESLint < 9 and \`.cjs\` configs are not supported for top-level \`await\` — migrate to flat config or skip and report it to me.)
   - For Oxlint (\`.oxlintrc.json\`), add the plugin and explicit rules (Oxlint does not auto-expand presets):
     {
         "jsPlugins": ["@pandacss/eslint-plugin/oxlint"],
         "rules": {
             "@pandacss/no-invalid-token-paths": "error",
             "@pandacss/no-invalid-nesting": "error",
             "@pandacss/no-dynamic-styling": "warn",
             "@pandacss/no-unsafe-token-fn-usage": "warn",
             "@pandacss/file-not-included": "error",
             "@pandacss/no-deprecated": "warn",
             "@pandacss/no-debug": "warn",
             "@pandacss/extraction-diagnostics": "warn",
             "@pandacss/prefer-token": ["warn", { "categories": ["colors"] }]
         }
     }
   - If the project uses Biome or has no linter, do not force-install ESLint — just note it.

3. Verify the installation end-to-end:
   - Run \`bunx @dreamy-ui/cli doctor --json\` and resolve every reported failure/warning until there are 0 failures.
   - Run \`panda codegen\`, the project's typecheck, and its linter (if configured) to verify everything passes with no errors.
   - Check \`dreamy.json\` and confirm starter components (\`button\`, \`flex\`, \`text\`, \`heading\`) were installed; add any additional components needed with \`bunx @dreamy-ui/cli add <component-1> <component-2> --yes\`.

4. Before writing any UI code in this project:
   - Read the installed default agent skills: Dreamy UI (\`dreamy-ui\`, \`dreamy-ui-frontend\`, \`dreamy-ui-theming\`, \`tailwind-to-dreamy\`, \`dreamy-ui-motion\`), Panda CSS (\`panda-css\`, \`panda-css-theming\`), and UI SDK (\`ui-sdk\`).
   - Read the installed optional UI/UX agent skills: \`frontend-design\`, \`emil-design-eng\`, \`break-ui\`, and \`better-ui\`.
   - Use the Dreamy UI MCP server (\`list_components\`, \`get_component\`, \`get_component_examples\`) for exact component APIs and the Panda CSS MCP server for tokens.
   - Import components from the configured UI alias (default \`"@/ui"\`) and style with JSX style props + semantic tokens (\`bg.surface\` for cards & elevated inline containers, \`bg.subtle\` / \`bg.muted\` for inset & muted fills, \`fg\`, \`fg.medium\`, \`border\`, \`primary\`, \`l1\`/\`l2\`/\`l3\`). Reserve \`bg.panel\` for floating overlays only.

Reference docs: https://dreamy-ui.com/llms.txt
`;
