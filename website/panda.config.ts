import { createDreamyPresets, dreamyPlugin, splitThemeRecipes } from "@dreamy-ui/panda-preset";
import { defineConfig } from "@pandacss/dev";
import { patterns } from "./components/patterns";
import { recipes as recipeDefinitions } from "./components/recipes";

const { recipes, slotRecipes } = splitThemeRecipes(recipeDefinitions);

export default defineConfig({
    preflight: true,
    importMap: {
css: ['styled-system/css'],
  recipes: ['styled-system/recipes'],
  patterns: ['styled-system/patterns'],
  jsx: ['styled-system/jsx', 
    '@/ui'
],
    },
    jsxFramework: "react",
    jsxStyleProps: "all",
    jsxFactory: "dreamy",
    outExtension: "js",
    include: [
        "./app/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}"
        // "../packages/react/dist/**/*.{js,jsx,ts,tsx}",
        // "../packages/panda-preset/dist/**/*.{js,jsx,ts,tsx}" // The preset location
    ],
    exclude: [],
    presets: createDreamyPresets({
            backgrounds: {
                dark: "#080808",
                light: "#FFF"
            },
            fonts: {
                body: "Geist",
                heading: "Manrope"
            },
            colorTuning: {
                // alpha: {
                //     hue: 240,
                //     chroma: {
                //         light: 0.02,
                //         dark: 0.015
                //     }
                // }
            },
            primaryColor: {
                light: "#3B82F6",
                dark: "#74a6f8"
            },
            // secondaryColor: "#fd8ebc",
            secondaryColor: "#908efd",
            rounded: "lg"
        }),
    patterns: {
        extend: patterns
    },
    theme: {
        extend: {
            recipes,
            slotRecipes,
            semanticTokens: {
                colors: {
                    tertiary: {
                        value: "#fbb36a"
                    }
                }
            },
            keyframes: {
                downUp: {
                    "0%": { transform: "translateY(0)" },
                    "50%": { transform: "translateY(20px)" },
                    "100%": { transform: "translateY(0)" }
                },
                "hero-enter": {
                    from: {
                        opacity: 0,
                        transform: "translate3d(0, 12px, 0)"
                    },
                    to: {
                        opacity: 1,
                        transform: "translate3d(0, 0, 0)"
                    }
                },
                "hero-enter-sm": {
                    from: {
                        opacity: 0,
                        transform: "translate3d(0, 8px, 0)"
                    },
                    to: {
                        opacity: 1,
                        transform: "translate3d(0, 0, 0)"
                    }
                },
                "hero-trace-enter": {
                    from: {
                        opacity: 0,
                        transform: "translate3d(0, 4px, 0)"
                    },
                    to: {
                        opacity: 1,
                        transform: "translate3d(0, 0, 0)"
                    }
                }
            }
        }
    },
    globalCss: {
        extend: {
            "*": {
                scrollPaddingTop: 24
            },
            "[data-slot$='-viewport']": {
                scrollPaddingTop: 0
            },
            html: {
                scrollBehavior: "smooth"
            },
            pre: {
                overflowX: "auto",
                padding: "1rem 0",
                borderRadius: "0.5rem",
                width: "100%",
                fontSize: "sm"
            },
            "pre [data-line]": {
                padding: "0 1rem",
                width: "fit-content"
            },
            "figure[data-rehype-pretty-code-figure]": {
                // it was breaking on mobile with 100%
                width: "100%",
                maxWidth: "100%",
                overflowX: "auto",
                margin: "auto",
                marginTop: 4,
                marginBottom: 4
            },
            "code span[data-line]": {
                width: "full"
            },
            "code[data-inline-code]": {
                fontSize: "small",
                marginInline: "0.1rem",
                background: "{colors.alpha.100}",
                color: "{colors.fg/80}",
                paddingX: "0.4rem",
                paddingY: "0.2rem",
                rounded: "sm"
            },
            "span[data-rehype-pretty-code-figure]": {
                fontSize: "small",
                marginInline: "0.1rem",
                "& code": {
                    background: "{colors.alpha.100}!",
                    paddingX: "0.4rem",
                    paddingY: "0.2rem",
                    rounded: "sm",
                    "& span > span": {
                        color: "{colors.fg/80}!"
                    }
                }
            },
            "span[data-highlighted-line]": {
                bg: "linear-gradient(to right, {colors.success/12}, transparent)"
            }
            // li: {
            //     _marker: {
            //         color: {
            //             base: "rgba(0, 0, 0, 0.67)",
            //             _dark: "rgba(255, 255, 255, 0.67)"
            //         }
            //     }
            // }
        }
    },
    staticCss: {
        extend: {
            recipes: "*",
            // css for docs, since panda does not extract css from mdx
            css: [
                {
                    properties: {
                        animationDelay: ["0s", "0.5s", "1s", "1.5s", "2s"],
                        minW: [20],
                        maxW: ["300px"],
                        bg: ["secondary", "bg.subtle"],
                        border: ["1px solid"],
                        borderColor: ["border", "primary/30", "secondary/30"],
                        color: ["white", "secondary", "fg", "fg.medium"],
                        fontSize: ["sm"],
                        fontWeight: [500],
                        p: [3, 2, 10],
                        justifyContent: ["between", "center"],
                        alignItems: ["center"],
                        flexDirection: ["column"],
                        flexWrap: ["wrap"],
                        // @ts-expect-error - boolean utilities work
                        center: [true],
                        full: [true],
                        wrapped: [true],
                        rounded: ["md", "inherit", "l2"],
                        boxSize: ["100px", "150px"],
                        w: ["250px", "100px", "1/3", "auto", "xs", "sm", "full"],
                        h: ["100px", "150px", "200px", "300px", 4, 6, 8],
                        resize: ["none", "vertical", "horizontal", "both"],
                        position: ["absolute", "relative"],
                        top: [0, "50%"],
                        left: [0],
                        right: [0],
                        bottom: [0],
                        overflow: ["hidden"],
                        flex: [1, "0 0 auto"],
                        pos: ["relative"],
                        opacity: [0],
                        display: ["flex"],
                        lineHeight: ["normal"],
                        whiteSpace: ["nowrap"],
                        transform: ["translateY(-50%)"],
                        marginEnd: ["-0.75rem"],
                        marginStart: ["-0.75rem"],
                        visibility: ["visible", "hidden"],
                        gap: [2, 3, 4, 6, 10]
                    }
                }
            ]
        }
    },
    plugins: [dreamyPlugin()]
});
