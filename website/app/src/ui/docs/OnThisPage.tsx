import { Box } from "@/ui";
import { Button } from "@/ui";
import { Divider } from "@/ui";
import { Flex, type FlexProps } from "@/ui";
import { Heading } from "@/ui";
import { Icon } from "@/ui";
import { useEventListener } from "@dreamy-ui/react";
import { Fragment, memo, useEffect, useState } from "react";
import { BiChevronUp, BiEdit } from "react-icons/bi";
import { LuFileText } from "react-icons/lu";
import { useLocation, useRouteLoaderData } from "react-router";
import type { Route } from "../../../routes/+types/docs.$section.$page";
import { useSections } from "~/src/hooks/useSections";
import { Link } from "~/src/ui/global/Link";

export default function OnThisPage() {
    const { pathname } = useLocation();
    const doc = useRouteLoaderData<Route.ComponentProps["loaderData"]>(
        "routes/docs.$section.$page"
    );

    if (pathname === "/docs/components" || pathname === "/docs/components/") {
        return null;
    }

    if (!doc || !doc.headings?.length) {
        return (
            <Box
                flexShrink={0}
                mdDown={{
                    display: "none"
                }}
                minW={200}
                w={"200px"}
            />
        );
    }

    return (
        <Flex
            as="aside"
            col
            display={{
                base: "none",
                md: "flex"
            }}
            flexGrow={0}
            flexShrink={0}
            gap={4}
            h={"fit-content"}
            mdDown={{
                display: "none"
            }}
            minW={200}
            p={2}
            pos={"sticky"}
            top={20}
            w={"200px"}
        >
            <Heading size={"md"}>On this page</Heading>
            <Flex
                col
                gap={2}
                pl={2}
            >
                <OnThisPageHeadings gap={1} />
            </Flex>

            <Divider />

            <ActionButtons />
        </Flex>
    );
}

export const OnThisPageHeadings = memo((props: FlexProps) => {
    const doc = useRouteLoaderData<Route.ComponentProps["loaderData"]>(
        "routes/docs.$section.$page"
    );
    const { pathname } = useLocation();
    const [activeId, setActiveId] = useState<string>("");

    useEffect(() => {
        const ids: string[] = [];
        for (const h of doc?.headings ?? []) {
            if (h.id) ids.push(h.id);
            for (const sub of h.headings ?? []) {
                if (sub.id) ids.push(sub.id);
            }
        }
        if (ids.length === 0) return;

        const HEADER_OFFSET = 120;
        let frameId: number | null = null;
        let cachedElements: HTMLElement[] = [];

        const resolveElements = () =>
            ids
                .map((id) => {
                    const el = document.getElementById(id);
                    return el instanceof HTMLElement ? el : null;
                })
                .filter((el): el is HTMLElement => el !== null);

        const updateActiveHeading = () => {
            frameId = null;
            if (cachedElements.length === 0) {
                cachedElements = resolveElements();
            }
            if (cachedElements.length === 0) {
                setActiveId(ids[0]);
                return;
            }

            const docEl = document.documentElement;
            const isAtBottom =
                docEl.scrollHeight > window.innerHeight + 16 &&
                window.innerHeight + window.scrollY >= docEl.scrollHeight - 8;

            if (isAtBottom) {
                setActiveId(cachedElements[cachedElements.length - 1].id);
                return;
            }

            let currentId = cachedElements[0].id;
            for (const el of cachedElements) {
                if (el.getBoundingClientRect().top <= HEADER_OFFSET) {
                    currentId = el.id;
                } else {
                    break;
                }
            }
            setActiveId(currentId);
        };

        const scheduleUpdate = () => {
            if (frameId !== null) return;
            frameId = window.requestAnimationFrame(updateActiveHeading);
        };

        cachedElements = resolveElements();
        updateActiveHeading();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate, { passive: true });

        let observer: MutationObserver | null = null;
        if (cachedElements.length < ids.length) {
            const target = document.querySelector("main") ?? document.body;
            observer = new MutationObserver(() => {
                cachedElements = resolveElements();
                if (cachedElements.length >= ids.length) {
                    observer?.disconnect();
                    observer = null;
                }
                scheduleUpdate();
            });
            observer.observe(target, { childList: true, subtree: true });
        }

        return () => {
            if (frameId !== null) {
                window.cancelAnimationFrame(frameId);
            }
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            observer?.disconnect();
        };
    }, [doc?.headings, pathname]);

    return (
        <Flex
            col
            {...props}
        >
            {doc?.headings?.map((heading) => {
                const isActive = activeId === heading.id;
                return (
                    <Fragment key={heading.id}>
                        <Link
                            _hover={{
                                color: "fg",
                                textDecoration: "underline"
                            }}
                            color={isActive ? "primary" : "fg.medium"}
                            fontSize={"sm"}
                            fontWeight={isActive ? 500 : 400}
                            to={`#${heading.id}`}
                            transition={"color 0.2s"}
                            unstyled
                        >
                            {heading.text}
                        </Link>
                        {!!heading.headings?.length &&
                            heading.headings.map((subHeading) => {
                                const isSubActive = activeId === subHeading.id;
                                return (
                                    <Link
                                        _hover={{
                                            color: "fg",
                                            textDecoration: "underline"
                                        }}
                                        color={isSubActive ? "primary" : "fg.medium"}
                                        fontSize={"sm"}
                                        fontWeight={isSubActive ? 500 : 400}
                                        key={subHeading.id}
                                        pl={3}
                                        to={`#${subHeading.id}`}
                                        transition={"color 0.2s"}
                                        unstyled
                                    >
                                        {subHeading.text}
                                    </Link>
                                );
                            })}
                    </Fragment>
                );
            })}
        </Flex>
    );
});

function ActionButtons() {
    const { pathname } = useLocation();
    const { sections } = useSections();

    const [hasScrolled, setHasScrolled] = useState(false);
    useEventListener(
        "scroll",
        () => {
            if (window.scrollY > 0 && !hasScrolled) {
                setHasScrolled(true);
            } else if (window.scrollY === 0 && hasScrolled) {
                setHasScrolled(false);
            }
        },
        null,
        { fireOnMount: true }
    );

    function getGithubDocPath() {
        const path = pathname.split("/").slice(2).join("/");
        let folder = path.split("/")[0] ?? "";
        let file = path.split("/")[1] ?? "";

        const foundSectionIndex = sections.findIndex(
            (s) => s.slugified.toLowerCase() === folder.toLowerCase()
        );
        const section = foundSectionIndex !== -1 ? sections[foundSectionIndex] : undefined;
        const folderIndex = section?.index ?? foundSectionIndex + 1;
        folder = `${folderIndex}.${folder}`;

        if (!folder.includes("components") && section) {
            const foundFileIndex = section.sections.findIndex((s) => s.slug === pathname);
            const page = foundFileIndex !== -1 ? section.sections[foundFileIndex] : undefined;
            const fileIndex = page?.index ?? foundFileIndex + 1;
            file = `${fileIndex}.${file}`;
        }
        return `${folder}/${file}`;
    }
    const githubDocUrl = `https://github.com/${import.meta.env.VITE_SOURCE_REPO}/blob/main/website/docs/${getGithubDocPath()}.mdx`;
    const markdownUrl = `${pathname}.mdx`;

    return (
        <Flex
            col
            color={"fg.medium"}
            gap={2}
            w={"full"}
        >
            <Button
                _hover={{
                    bg: "transparent",
                    color: "fg.max"
                }}
                color={"fg.medium"}
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                px={0}
                render={
                    <a
                        href={githubDocUrl}
                        rel="noreferrer"
                        target="_blank"
                    />
                }
                rightIcon={<Icon render={<BiEdit />} />}
                size={"sm"}
                variant={"link"}
                w={"full"}
            >
                Edit this page
            </Button>
            <Button
                _hover={{
                    bg: "transparent",
                    color: "fg.max"
                }}
                color={"fg.medium"}
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                px={0}
                render={
                    <a
                        href={markdownUrl}
                        rel="noreferrer"
                        target="_blank"
                    />
                }
                rightIcon={<Icon render={<LuFileText />} />}
                size={"sm"}
                variant={"link"}
                w={"full"}
            >
                View as Markdown
            </Button>
            <Button
                _hover={{
                    bg: "transparent",
                    color: "fg.max"
                }}
                aria-hidden={!hasScrolled}
                color={"fg.medium"}
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                opacity={hasScrolled ? 1 : 0}
                pointerEvents={hasScrolled ? "auto" : "none"}
                px={0}
                rightIcon={<Icon render={<BiChevronUp />} />}
                size={"sm"}
                tabIndex={hasScrolled ? 0 : -1}
                transition={"opacity 0.2s, color 0.2s"}
                transitionTimingFunction={"ease-in-out"}
                variant={"link"}
                w={"full"}
            >
                Back to top
            </Button>
        </Flex>
    );
}
