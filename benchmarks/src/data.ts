export const NAV_LINKS = [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "Docs", href: "#docs" },
    { label: "Changelog", href: "#changelog" }
] as const;

export const SOCIAL_PROOF_NAMES = [
    "Ada Lovelace",
    "Grace Hopper",
    "Linus Torvalds",
    "Dan Abramov"
] as const;

export const STATS = [
    { label: "Components", value: "90+", detail: "Accessible & composable" },
    { label: "CSS Runtime", value: "0 KB", detail: "Compiled at build time" },
    { label: "SSR Speed", value: "Fast", detail: "Native HTML output" },
    { label: "Bundle Impact", value: "Minimal", detail: "Tree-shakeable modules" }
] as const;

export const FEATURES = [
    {
        tag: "Performance",
        title: "Zero-Runtime Styling",
        description:
            "Panda CSS extracts design tokens and style props into static atomic classes during your build."
    },
    {
        tag: "Accessibility",
        title: "Keyboard & ARIA Ready",
        description:
            "Interactive primitives follow WAI-ARIA authoring practices with full keyboard navigation."
    },
    {
        tag: "Theming",
        title: "Semantic Design Tokens",
        description:
            "Light and dark modes adapt automatically with consistent surface, border, and foreground tokens."
    },
    {
        tag: "SSR",
        title: "Streaming Compatible",
        description:
            "No runtime style sheet registries or hydration mismatch workarounds required on the server."
    },
    {
        tag: "Composition",
        title: "Compound Component API",
        description:
            "Predictable Root, Header, Body, and Footer parts make complex layouts easy to maintain."
    },
    {
        tag: "DX",
        title: "Full TypeScript Support",
        description:
            "Autocomplete every token, spacing scale, color scheme, and variant directly in JSX."
    }
] as const;

export const PRICING_TIERS = [
    {
        name: "Starter",
        badge: "Free",
        price: "$0",
        description: "Everything needed to ship side projects and prototypes.",
        cta: "Get Started",
        featured: false,
        perks: [
            "All core UI components",
            "Light and dark theme tokens",
            "Static CSS extraction",
            "Community support"
        ]
    },
    {
        name: "Pro",
        badge: "Popular",
        price: "$29",
        description: "For growing teams shipping production React applications.",
        cta: "Start Free Trial",
        featured: true,
        perks: [
            "Everything in Starter",
            "Advanced data & overlay widgets",
            "Custom preset builder",
            "Priority issue triage"
        ]
    },
    {
        name: "Enterprise",
        badge: "Custom",
        price: "$99",
        description: "Dedicated support, SLAs, and design system consulting.",
        cta: "Contact Sales",
        featured: false,
        perks: [
            "Everything in Pro",
            "Shared multi-brand tokens",
            "Performance & a11y audits",
            "Dedicated Slack channel"
        ]
    }
] as const;

export const BOX_INDICES = Array.from({ length: 1000 }, (_, i) => i);
export const BUTTON_INDICES = Array.from({ length: 1000 }, (_, i) => i);
export const CARD_INDICES = Array.from({ length: 200 }, (_, i) => i);
