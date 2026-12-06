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
    const doc = useRouteLoaderData<Route.ComponentProps["loaderData"]>(
        "routes/docs.$section.$page"
    );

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
            as={"aside"}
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

        setActiveId(ids[0]);
        const elements = ids
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible.length > 0 && visible[0].target.id) {
                    setActiveId(visible[0].target.id);
                }
            },
            {
                rootMargin: "-80px 0px -65% 0px",
                threshold: 0.1
            }
        );

        for (const el of elements) {
            observer.observe(el);
        }

        return () => observer.disconnect();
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
                            fontWeight={isActive ? 600 : 500}
                            to={`#${heading.id}`}
                            transition={"color 0.2s"}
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
            pl={2}
        >
            <Button
                as={
                    <a
                        href={githubDocUrl}
                        rel="noreferrer"
                        target="_blank"
                    />
                }
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                rightIcon={<Icon as={BiEdit} />}
                size={"sm"}
                variant={"link"}
            >
                Edit this page
            </Button>
            <Button
                as={
                    <a
                        href={markdownUrl}
                        rel="noreferrer"
                        target="_blank"
                    />
                }
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                rightIcon={<Icon as={LuFileText} />}
                size={"sm"}
                variant={"link"}
            >
                View as Markdown
            </Button>
            <Button
                fontWeight={500}
                h={"fit"}
                justifyContent={"space-between"}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                opacity={hasScrolled ? 1 : 0}
                rightIcon={<Icon as={BiChevronUp} />}
                size={"sm"}
                transition={"opacity 0.2s, color 0.2s"}
                transitionTimingFunction={"ease-in-out"}
                variant={"link"}
            >
                Back to top
            </Button>
        </Flex>
    );
}
