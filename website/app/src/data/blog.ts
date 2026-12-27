import { TOTAL_COMPONENTS } from "~/src/ui/pages/components/catalog";

export interface BlogAuthor {
    name: string;
    handle: string;
    role: string;
    bio: string;
    avatar: string;
    githubUrl: string;
    sponsorUrl: string;
}

export type BlogCategory = "Release" | "Engineering" | "Guide" | "Community";

export interface BlogTocItem {
    id: string;
    label: string;
}

export interface BlogPostMeta {
    slug: string;
    title: string;
    shortTitle: string;
    description: string;
    excerpt: string;
    category: BlogCategory;
    version?: string;
    publishedAt: string;
    readingTime: string;
    featured?: boolean;
    bannerText: string;
    bannerCta: string;
    coverVariant: "v3-release";
    author: BlogAuthor;
    tags: string[];
    toc: BlogTocItem[];
}

export const IMEXOODEEX_AUTHOR: BlogAuthor = {
    name: "ImExoOdeex",
    handle: "@ImExoOdeex",
    role: "Creator of Dreamy UI",
    bio: "I build Dreamy UI. React components on top of Panda CSS, UI SDK, and Motion.",
    avatar: "https://github.com/ImExoOdeex.png",
    githubUrl: "https://github.com/ImExoOdeex",
    sponsorUrl: "https://github.com/sponsors/ImExoOdeex"
};

export const BLOG_POSTS: BlogPostMeta[] = [
    {
        slug: "introducing-dreamy-ui-v3",
        title: "Dreamy UI v3 is out",
        shortTitle: "Dreamy UI v3 is out",
        description: `Typed CSS props via Panda CSS v2, ${TOTAL_COMPONENTS} components you own in your repo, a small semantic token set, plus an MCP server and skills so coding agents stop hallucinating APIs.`,
        excerpt: `Typed CSS props so coding agents stop writing broken styles, ${TOTAL_COMPONENTS} components you copy into your own repo, a small OKLCH token set, and an MCP server that reads your actual files.`,
        category: "Release",
        version: "v3.0",
        publishedAt: "2026-12-25",
        readingTime: "5 min read",
        featured: true,
        bannerText: `Dreamy UI v3 is out. Typed CSS, ${TOTAL_COMPONENTS} components, and a local-first MCP server.`,
        bannerCta: "Read post",
        coverVariant: "v3-release",
        author: IMEXOODEEX_AUTHOR,
        tags: ["Release", "Panda CSS", "AI Agents", "MCP", "UI SDK"],
        toc: [
            { id: "why-v3", label: "Why this exists" },
            { id: "typesafe-css", label: "Typed CSS" },
            { id: "modular-components", label: `${TOTAL_COMPONENTS} components you own` },
            { id: "compact-design-system", label: "A smaller token set" },
            { id: "ai-native-tooling", label: "MCP, skills, and llms.txt" },
            { id: "trade-offs", label: "Performance and honest catches" },
            { id: "guides", label: "Stack guides" },
            { id: "get-started", label: "Install it" }
        ]
    }
];

export function getAllBlogPosts(): BlogPostMeta[] {
    return [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getFeaturedBlogPost(): BlogPostMeta | null {
    const posts = getAllBlogPosts();
    return posts.find((post) => post.featured) ?? posts[0] ?? null;
}

export function getBlogPostBySlug(slug: string): BlogPostMeta | null {
    return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}

export function getAdjacentBlogPosts(slug: string): {
    previous: BlogPostMeta | null;
    next: BlogPostMeta | null;
} {
    const posts = getAllBlogPosts();
    const index = posts.findIndex((post) => post.slug === slug);
    if (index === -1) {
        return { previous: null, next: null };
    }

    return {
        previous: posts[index + 1] ?? null,
        next: posts[index - 1] ?? null
    };
}

export function formatBlogDate(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number);
    if (!year || !month || !day) return isoDate;

    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(Date.UTC(year, month - 1, day)));
}
