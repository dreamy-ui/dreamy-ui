import { serialize } from "next-mdx-remote/serialize";
import { outdent } from "outdent";
import rehypePrettyCode, { type Options } from "rehype-pretty-code";
import { cursorDarkTheme } from "./theme";

const codes = {
    panda: outdent`
import { Badge, Button, Card, Flex, Heading, HStack, Text } from "@/ui";

export function DeployCard() {
    return (
        <Card.Root bg="bg.subtle" border="1px solid" borderColor="border" rounded="l3">
            <Card.Body gap={4} p={6}>
                <HStack contentBetween w="full">
                    <Heading size="lg">Production API</Heading>
                    <Badge dot scheme="success" variant="pillOutline">Healthy</Badge>
                </HStack>
                <Text color="fg.medium" size="sm">
                    Zero-runtime atomic CSS extracted at build time with Panda CSS v2.
                </Text>
                <Flex gap={2} pt={1}>
                    <Button size="sm" variant="primary">Deploy</Button>
                    <Button size="sm" variant="outline">Inspect tokens</Button>
                </Flex>
            </Card.Body>
        </Card.Root>
    );
}
`,
    theme: outdent`
import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "./components/patterns";
import { recipes as recipeDefinitions } from "./components/recipes";

const { recipes, slotRecipes } = splitThemeRecipes(recipeDefinitions);

export default defineConfig({
    preflight: true,
    jsxFramework: "react",
    jsxStyleProps: "all",
    jsxFactory: "dreamy",
    importMap: {
        css: ["styled-system/css"],
        recipes: ["styled-system/recipes"],
        patterns: ["styled-system/patterns"],
        jsx: ["styled-system/jsx", "@/ui"]
    },
    include: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: createDreamyPresets({
        backgrounds: { light: "#FFFFFF", dark: "#080808" },
        fonts: { body: "Geist", heading: "Manrope" },
        primaryColor: { light: "#3B82F6", dark: "#74A6F8" },
        secondaryColor: "#FD8EBC",
        rounded: "lg"
    }),
    plugins: [dreamyPlugin()],
    patterns: { extend: patterns },
    theme: {
        extend: { recipes, slotRecipes }
    }
});
`,
    mcp: outdent`
{
    "mcpServers": {
        "dreamy-ui": {
            "command": "npx",
            "args": ["-y", "@dreamy-ui/mcp"]
        }
    }
}
`
};

export async function getLandingPageCodes() {
    const [panda, theme, mcp] = await Promise.all([
        serializeCode(codes.panda, "tsx"),
        serializeCode(codes.theme, "ts"),
        serializeCode(codes.mcp, "json")
    ]);

    return {
        panda,
        theme,
        mcp
    };
}

async function serializeCode(code: string, lang: "tsx" | "ts" | "json" = "tsx") {
    return serialize(`\`\`\`${lang}\n${code}\n\`\`\``, {
        parseFrontmatter: true,
        mdxOptions: {
            rehypePlugins: [
                [
                    rehypePrettyCode,
                    {
                        defaultLang: lang,
                        theme: cursorDarkTheme as any
                    } satisfies Options
                ]
            ]
        }
    });
}
