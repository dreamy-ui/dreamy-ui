import { outdent } from "outdent";
import { codeToHtml } from "shiki";
import { cursorDarkTheme } from "./theme";

export interface BlogCodeSnippet {
    html: string;
    raw: string;
    lang: string;
    title: string;
}

const V3_RAW_SNIPPETS = {
    typesafe: {
        title: "AgentCard.tsx",
        lang: "tsx",
        code: outdent`
            import { Badge, Button, Card, HStack } from "@/ui";

            export function AgentCard() {
              return (
                <Card.Root>
                  <Card.Body gap={4}>
                    <HStack justify="space-between" w="full">
                      <Card.Title>Typed by default</Card.Title>
                      <Badge dot scheme="success" variant="subtle">Verified</Badge>
                    </HStack>
                    <Card.Description>
                      If an agent passes a token that doesn't exist, TypeScript
                      catches it before the browser ever sees it.
                    </Card.Description>
                    <HStack gap={2}>
                      <Button size="sm" variant="primary">Ship it</Button>
                      <Button size="sm" variant="outline">Inspect recipe</Button>
                    </HStack>
                  </Card.Body>
                </Card.Root>
              );
            }
        `
    },
    preset: {
        title: "panda.config.ts",
        lang: "ts",
        code: outdent`
            import { createDreamyPresets, dreamyPlugin } from "@dreamy-ui/panda-preset";
            import { defineConfig } from "@pandacss/dev";

            export default defineConfig({
              preflight: true,
              jsxFramework: "react",
              jsxFactory: "dreamy",
              presets: createDreamyPresets({
                backgrounds: { light: "#FFFFFF", dark: "#080808" },
                fonts: { body: "Geist", heading: "Manrope" },
                primaryColor: { light: "#3B82F6", dark: "#74A6F8" },
                secondaryColor: "#908EFD",
                rounded: "lg"
              }),
              plugins: [dreamyPlugin()]
            });
        `
    },
    mcp: {
        title: "Setup MCP + Skills",
        lang: "bash",
        code: outdent`
            # Point your editor at the Dreamy UI MCP (add --panda for Panda CSS MCP too)
            bunx @dreamy-ui/cli add-mcp --client cursor,claude,vscode --panda --yes

            # Pull the agent skills into your project
            bunx @dreamy-ui/cli add-skill --yes
        `
    },
    mcpJson: {
        title: ".mcp.json",
        lang: "json",
        code: outdent`
            {
              "mcpServers": {
                "dreamy-ui": {
                  "command": "npx",
                  "args": ["-y", "@dreamy-ui/mcp"]
                }
              }
            }
        `
    },
    quickstart: {
        title: "Quick start",
        lang: "bash",
        code: outdent`
            # Set up Panda CSS, preset, and dreamy.json
            bunx @dreamy-ui/cli init

            # Copy over whichever components you actually want
            bunx @dreamy-ui/cli add button card modal select command

            # Optional: wire up MCP and skills for your coding agent
            bunx @dreamy-ui/cli add-mcp --yes
            bunx @dreamy-ui/cli add-skill --yes
        `
    }
} as const;

export type V3CodeKey = keyof typeof V3_RAW_SNIPPETS;
export type BlogCodeMap = Record<V3CodeKey, BlogCodeSnippet>;

async function highlight(code: string, lang: string): Promise<string> {
    return codeToHtml(code, {
        lang,
        theme: cursorDarkTheme as any
    });
}

export async function getBlogCodesBySlug(slug: string): Promise<BlogCodeMap | null> {
    if (slug !== "introducing-dreamy-ui-v3") {
        return null;
    }

    const entries = await Promise.all(
        (Object.entries(V3_RAW_SNIPPETS) as [V3CodeKey, (typeof V3_RAW_SNIPPETS)[V3CodeKey]][]).map(
            async ([key, item]) => {
                const html = await highlight(item.code, item.lang);
                return [
                    key,
                    {
                        html,
                        raw: item.code,
                        lang: item.lang,
                        title: item.title
                    } satisfies BlogCodeSnippet
                ] as const;
            }
        )
    );

    return Object.fromEntries(entries) as BlogCodeMap;
}
