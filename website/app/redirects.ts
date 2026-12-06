interface Redirect {
    path: string | string[];
    redirect: string;
}

export default [
    {
        path: ["/discord", "/help", "/support", "/contact"],
        redirect: "https://discord.gg/gTSuFWnWy8"
    },
    {
        path: "/sponsor",
        redirect: "https://github.com/sponsors/ImExoOdeex"
    },
    {
        path: ["/source", "/github"],
        redirect: "https://github.com/dreamy-ui/dreamy-ui"
    },
    {
        path: ["/bluesky"],
        redirect: "https://bsky.app/profile/dreamy-ui.com"
    },
    {
        path: "/docs/theming/gotchas",
        redirect: "/docs/guide/styling"
    },
    {
        path: "/docs/frameworks/remix",
        redirect: "/docs/frameworks/react-router"
    },
    {
        path: "/docs/hooks",
        redirect: "/docs/guide/hooks"
    },
    {
        path: "/docs/hooks/use-action-key",
        redirect: "/docs/guide/hooks#useactionkey"
    },
    {
        path: "/docs/hooks/use-can-use-dom",
        redirect: "/docs/guide/hooks#usecanusedom"
    },
    {
        path: "/docs/hooks/use-clipboard",
        redirect: "/docs/guide/hooks#useclipboard"
    },
    {
        path: "/docs/hooks/use-color-mode",
        redirect: "/docs/guide/hooks#usecolormode"
    },
    {
        path: "/docs/hooks/use-controllable",
        redirect: "/docs/guide/hooks#usecontrollable"
    },
    {
        path: "/docs/hooks/use-event-listener",
        redirect: "/docs/guide/hooks#useeventlistener"
    },
    {
        path: "/docs/hooks/use-reduced-motion",
        redirect: "/docs/guide/hooks#usereducedmotion"
    },
    {
        path: "/docs/hooks/use-safe-layout-effect",
        redirect: "/docs/guide/hooks#usesafelayouteffect"
    },
    {
        path: "/docs/hooks/use-update-effect",
        redirect: "/docs/guide/hooks#useupdateeffect"
    }
] satisfies Redirect[];
