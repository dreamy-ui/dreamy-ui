export async function loader() {
    const prompt = `Install and configure Dreamy UI (Panda CSS v2 + UI SDK) in this React project.

Follow these steps non-interactively using Bun (or the project's package manager):

1. Run the non-interactive initializer with MCP and agent skills enabled:
   bunx @dreamy-ui/cli init --yes --mcp --skills --json

   Useful optional flags if you need to customize paths or skip parts:
   --framework <nextjs|react-router|tanstack|vite|custom>
   --components-dir <dir> --ui-alias <alias> --styled-system-alias <alias>
   --client <claude,cursor,vscode,windsurf,codex,all> --panda / --no-panda
   --agent <claude-code,cursor,codex>
   --force (overwrite existing dreamy.json / panda.config.ts)

2. Verify the setup cleanly:
   bunx @dreamy-ui/cli doctor --json
   Confirm 0 failures (checks dreamy.json, Panda v2 createDreamyPresets() + splitThemeRecipes() + importMap, @pandacss/vite or @pandacss/postcss, CSS @layer directive, tsconfig paths, and styled-system/).

3. Add any additional components needed with:
   bunx @dreamy-ui/cli add <component-1> <component-2> --yes

4. Before writing UI code:
   - Read the installed Dreamy UI agent skills (dreamy-ui, dreamy-ui-frontend, dreamy-ui-theming).
   - Use the Dreamy UI MCP server (list_components, get_component, get_component_examples) for exact component APIs and Panda CSS MCP for tokens.
   - Import components from your configured UI alias (default: "@/ui") and style with JSX style props + semantic tokens (bg.subtle, bg.muted, fg, fg.medium, border, primary, l1/l2/l3). Reserve bg.panel for floating overlays only.

Reference docs: https://dreamy-ui.com/llms.txt
`;

    return new Response(prompt, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
}
