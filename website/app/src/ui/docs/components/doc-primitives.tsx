"use client";

import {
    Badge,
    Box,
    Flex,
    Grid,
    HStack,
    Heading,
    Icon,
    Link as DreamLink,
    Table,
    Tabs,
    Text
} from "@/ui";
import { useClipboard } from "@dreamy-ui/react";
import {
    Children,
    type ElementType,
    type PropsWithChildren,
    type ReactNode,
    isValidElement,
    useMemo,
    useRef
} from "react";
import { dreamy } from "styled-system/jsx";
import {
    LuArrowUpRight,
    LuCheck,
    LuChevronRight,
    LuCircleCheck,
    LuCopy,
    LuFileCode2,
    LuInfo,
    LuLightbulb,
    LuOctagonAlert,
    LuTerminal,
    LuTriangleAlert
} from "react-icons/lu";
import { Link } from "~/src/ui/global/Link";

export function extractReactText(node: ReactNode): string {
    if (node == null || typeof node === "boolean") return "";
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(extractReactText).join("");
    if (isValidElement<{ children?: ReactNode }>(node)) {
        return extractReactText(node.props?.children);
    }
    return "";
}

/* -------------------------------------------------------------------------- */
/*                                  CodeBlock                                 */
/* -------------------------------------------------------------------------- */

const LANG_LABELS: Record<string, string> = {
    ts: "TypeScript",
    tsx: "TSX",
    js: "JavaScript",
    jsx: "JSX",
    bash: "Bash",
    sh: "Shell",
    json: "JSON",
    css: "CSS",
    md: "Markdown",
    mdx: "MDX",
    yaml: "YAML"
};

interface CodeFigureProps {
    children?: ReactNode;
    "data-rehype-pretty-code-figure"?: string;
    "data-code-html"?: string;
    "data-language"?: string;
    "data-title"?: string;
    [key: string]: unknown;
}

export function CodeFigure({ children, ...rest }: CodeFigureProps) {
    const isCodeFigure = "data-rehype-pretty-code-figure" in rest;
    if (!isCodeFigure) {
        return <figure {...(rest as any)}>{children}</figure>;
    }

    const staticHtml = rest["data-code-html"];
    if (typeof staticHtml === "string") {
        return (
            <CodeBlockFrame
                html={staticHtml}
                language={typeof rest["data-language"] === "string" ? rest["data-language"] : ""}
                title={typeof rest["data-title"] === "string" ? rest["data-title"] : null}
            />
        );
    }

    let title: string | null = null;
    let language = "";
    const bodyChildren: ReactNode[] = [];

    for (const child of Children.toArray(children)) {
        if (isValidElement<Record<string, unknown>>(child)) {
            if ("data-rehype-pretty-code-title" in child.props) {
                title = extractReactText(child.props.children as ReactNode).trim() || null;
                if (typeof child.props["data-language"] === "string") {
                    language = child.props["data-language"];
                }
                continue;
            }
            if (typeof child.props["data-language"] === "string" && !language) {
                language = child.props["data-language"];
            }
        }
        bodyChildren.push(child);
    }

    return (
        <CodeBlockFrame
            language={language}
            title={title}
        >
            {bodyChildren}
        </CodeBlockFrame>
    );
}

interface CodeBlockFrameProps {
    title?: string | null;
    language?: string;
    html?: string;
    children?: ReactNode;
}

export function CodeBlockFrame({ title, language = "", html, children }: CodeBlockFrameProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const { copy, copied } = useClipboard({ timeout: 2000 });

    const langLabel =
        LANG_LABELS[language.toLowerCase()] ?? (language ? language.toUpperCase() : "Code");
    const isShell = ["bash", "sh", "shell", "zsh"].includes(language.toLowerCase());

    function handleCopy() {
        const pre = containerRef.current?.querySelector("pre");
        const raw = pre?.textContent ?? "";
        if (raw) {
            copy(raw.replace(/\n$/, ""));
        }
    }

    return (
        <Flex
            border={"1px solid"}
            borderColor={"border"}
            className="doc-code-block"
            col
            css={{
                contentVisibility: "auto",
                containIntrinsicSize: "auto 180px"
            }}
            maxW={"full"}
            my={3}
            overflow={"hidden"}
            ref={containerRef}
            rounded={"l2"}
            w={"full"}
        >
            <Box
                className="dark"
                color={"fg"}
                colorScheme={"dark"}
                data-theme="dark"
                w={"full"}
            >
                <Flex
                    align={"center"}
                    bg={"#141416"}
                    borderBottomWidth={"1px"}
                    borderColor={"whiteAlpha.100"}
                    contentBetween
                    px={3.5}
                    py={2}
                    w={"full"}
                >
                    <HStack
                        gap={2}
                        minW={0}
                    >
                        <Icon
                            render={isShell ? <LuTerminal /> : <LuFileCode2 />}
                            boxSize={"3.5"}
                            color={"fg.medium"}
                            flexShrink={0}
                        />
                        <Text
                            color={title ? "fg" : "fg.medium"}
                            css={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                            }}
                            fontFamily={"mono"}
                            fontWeight={title ? "medium" : "normal"}
                            size={"xs"}
                        >
                            {title ?? langLabel}
                        </Text>
                        {title && language && (
                            <Badge
                                fontFamily={"mono"}
                                variant={"subtle"}
                            >
                                {language}
                            </Badge>
                        )}
                    </HStack>

                    <dreamy.button
                        _hover={{ bg: "whiteAlpha.100", color: "fg.max" }}
                        alignItems={"center"}
                        aria-label={copied ? "Copied" : "Copy code"}
                        bg={"transparent"}
                        boxSize={6}
                        color={copied ? "success" : "fg.medium"}
                        cursor={"pointer"}
                        display={"inline-flex"}
                        flexShrink={0}
                        justifyContent={"center"}
                        onClick={handleCopy}
                        rounded={"l2"}
                        title={copied ? "Copied!" : "Copy code"}
                        transition={"colors"}
                        type={"button"}
                    >
                        <Icon
                            render={copied ? <LuCheck /> : <LuCopy />}
                            boxSize={"3.5"}
                        />
                    </dreamy.button>
                </Flex>

                {html !== undefined ? (
                    <Box
                        bg={"#1a1a1a"}
                        css={{
                            "& pre": {
                                margin: "0!",
                                borderRadius: "0!",
                                background: "transparent!"
                            }
                        }}
                        // Trusted Shiki HTML generated server-side from our own MDX docs.
                        dangerouslySetInnerHTML={{ __html: html }}
                        overflowX={"auto"}
                        w={"full"}
                    />
                ) : (
                    <Box
                        bg={"#1a1a1a"}
                        css={{
                            "& pre": {
                                margin: "0!",
                                borderRadius: "0!",
                                background: "transparent!"
                            }
                        }}
                        overflowX={"auto"}
                        w={"full"}
                    >
                        {children}
                    </Box>
                )}
            </Box>
        </Flex>
    );
}

/* -------------------------------------------------------------------------- */
/*                                   Callout                                  */
/* -------------------------------------------------------------------------- */

export type CalloutStatus = "info" | "tip" | "warning" | "error" | "success";

interface CalloutConfig {
    label: string;
    icon: ElementType;
    schemeColor: string;
}

const CALLOUT_MAP: Record<CalloutStatus, CalloutConfig> = {
    info: {
        label: "Note",
        icon: LuInfo,
        schemeColor: "info"
    },
    tip: {
        label: "Tip",
        icon: LuLightbulb,
        schemeColor: "primary"
    },
    success: {
        label: "Best Practice",
        icon: LuCircleCheck,
        schemeColor: "success"
    },
    warning: {
        label: "Warning",
        icon: LuTriangleAlert,
        schemeColor: "warning"
    },
    error: {
        label: "Caution",
        icon: LuOctagonAlert,
        schemeColor: "error"
    }
};

export interface CalloutProps {
    status?: CalloutStatus;
    title?: string;
    children: ReactNode;
}

export function Callout({ status = "info", title, children }: CalloutProps) {
    const config = CALLOUT_MAP[status] ?? CALLOUT_MAP.info;
    const colorToken = `var(--colors-${config.schemeColor})`;

    return (
        <Flex
            border={"1px solid"}
            col
            gap={1.5}
            my={3}
            px={4}
            py={3.5}
            rounded={"l2"}
            style={{
                background: `color-mix(in srgb, ${colorToken} 6%, var(--colors-bg))`,
                borderColor: `color-mix(in srgb, ${colorToken} 28%, var(--colors-border))`
            }}
            w={"full"}
        >
            <HStack gap={2}>
                <Icon
                    render={<config.icon />}
                    boxSize={"4"}
                    flexShrink={0}
                    style={{ color: colorToken }}
                />
                <Text
                    fontWeight={"semibold"}
                    size={"sm"}
                    style={{ color: colorToken }}
                >
                    {title ?? config.label}
                </Text>
            </HStack>
            <Box
                color={"fg.medium"}
                css={{
                    "& p": {
                        margin: 0
                    },
                    "& p + p": {
                        marginTop: 2
                    }
                }}
                fontSize={"sm"}
                lineHeight={"relaxed"}
                pl={6}
            >
                {children}
            </Box>
        </Flex>
    );
}

const PREFIX_REGEX = /^(info|tip|note|warning|warn|error|danger|caution|success):\s*/i;

function stripPrefixFromChildren(children: ReactNode): {
    status: CalloutStatus;
    title?: string;
    content: ReactNode;
} {
    const raw = extractReactText(children).trimStart();
    const match = raw.match(PREFIX_REGEX);

    let status: CalloutStatus = "info";
    if (match) {
        const key = match[1].toLowerCase();
        if (key === "tip") status = "tip";
        else if (key === "warning" || key === "warn") status = "warning";
        else if (key === "error" || key === "danger" || key === "caution") status = "error";
        else if (key === "success") status = "success";
        else status = "info";
    }

    if (!match) {
        return { status, content: children };
    }

    let stripped = false;
    function stripFirst(node: ReactNode): ReactNode {
        if (stripped) return node;
        if (typeof node === "string") {
            const next = node.replace(PREFIX_REGEX, "");
            if (next !== node) {
                stripped = true;
            }
            return next;
        }
        if (Array.isArray(node)) {
            return node.map((item, idx) => (idx === 0 || !stripped ? stripFirst(item) : item));
        }
        if (isValidElement<{ children?: ReactNode }>(node) && node.props?.children != null) {
            return {
                ...node,
                props: {
                    ...node.props,
                    children: stripFirst(node.props.children)
                }
            };
        }
        return node;
    }

    return {
        status,
        content: stripFirst(children)
    };
}

export function MdxBlockquote({ children }: { children?: ReactNode }) {
    const { status, title, content } = stripPrefixFromChildren(children);
    return (
        <Callout
            status={status}
            title={title}
        >
            {content}
        </Callout>
    );
}

/* -------------------------------------------------------------------------- */
/*                                 Steps / Step                               */
/* -------------------------------------------------------------------------- */

export function Steps({ children }: PropsWithChildren) {
    const items = Children.toArray(children).filter(Boolean);

    return (
        <Flex
            col
            gap={0}
            my={4}
            w={"full"}
        >
            {items.map((child, index) => {
                if (!isValidElement<StepProps>(child)) return child;
                const isLast = index === items.length - 1;
                return (
                    <StepItem
                        key={child.key ?? `step-${index}`}
                        stepNumber={index + 1}
                        isLast={isLast}
                        {...child.props}
                    />
                );
            })}
        </Flex>
    );
}

export interface StepProps extends PropsWithChildren {
    title: string;
}

export function Step({ children, title }: StepProps) {
    return (
        <StepItem
            isLast
            stepNumber={1}
            title={title}
        >
            {children}
        </StepItem>
    );
}

function StepItem({
    title,
    children,
    stepNumber,
    isLast
}: StepProps & { stepNumber: number; isLast: boolean }) {
    return (
        <Flex
            align={"stretch"}
            gap={4}
            w={"full"}
        >
            <Flex
                align={"center"}
                col
                flexShrink={0}
            >
                <Flex
                    bg={"bg.subtle"}
                    border={"1px solid"}
                    borderColor={"border"}
                    boxSize={"7"}
                    center
                    color={"fg"}
                    flexShrink={0}
                    fontFamily={"mono"}
                    fontSize={"xs"}
                    fontWeight={"semibold"}
                    rounded={"full"}
                >
                    {stepNumber}
                </Flex>
                {!isLast && (
                    <Box
                        bg={"border"}
                        flex={1}
                        my={1}
                        w={"1px"}
                    />
                )}
            </Flex>

            <Flex
                col
                flex={1}
                gap={2}
                minW={0}
                pb={isLast ? 0 : 7}
            >
                <Heading
                    as="h3"
                    fontWeight={"semibold"}
                    mt={0.5}
                    size={"md"}
                >
                    {title}
                </Heading>
                <Flex
                    col
                    gap={2}
                    minW={0}
                    w={"full"}
                >
                    {children}
                </Flex>
            </Flex>
        </Flex>
    );
}

/* -------------------------------------------------------------------------- */
/*                               DocTabs / DocTab                             */
/* -------------------------------------------------------------------------- */

export interface DocTabProps extends PropsWithChildren {
    label: string;
    value?: string;
}

function DocTab(_props: DocTabProps) {
    return null;
}

function slugValue(input: string) {
    return input.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const DocTabs = Object.assign(
    function DocTabs({
        children,
        defaultValue
    }: PropsWithChildren<{ defaultValue?: string }>) {
        const items = useMemo(() => {
            return Children.toArray(children)
                .map((child) => {
                    if (!isValidElement<DocTabProps>(child)) return null;
                    const label = child.props?.label;
                    if (!label) return null;
                    const value = child.props?.value ?? slugValue(label);
                    return {
                        label,
                        value,
                        content: child.props.children
                    };
                })
                .filter(Boolean) as Array<{
                label: string;
                value: string;
                content: ReactNode;
            }>;
        }, [children]);

        if (items.length === 0) return null;

        return (
            <Box
                my={3}
                w={"full"}
            >
                <Tabs.Root
                    defaultValue={defaultValue ?? items[0].value}
                    size={"sm"}
                    variant={"filled"}
                >
                    <Tabs.List flexWrap={"wrap"}>
                        {items.map((item) => (
                            <Tabs.Tab
                                key={item.value}
                                value={item.value}
                            >
                                {item.label}
                            </Tabs.Tab>
                        ))}
                    </Tabs.List>
                    <Tabs.Panels mt={3}>
                        {items.map((item) => (
                            <Tabs.Panel
                                key={item.value}
                                value={item.value}
                            >
                                <Flex
                                    col
                                    gap={2}
                                    w={"full"}
                                >
                                    {item.content}
                                </Flex>
                            </Tabs.Panel>
                        ))}
                    </Tabs.Panels>
                </Tabs.Root>
            </Box>
        );
    },
    { Tab: DocTab }
);

/* -------------------------------------------------------------------------- */
/*                             DocCard / DocCardGrid                          */
/* -------------------------------------------------------------------------- */

export interface DocCardProps {
    title: string;
    description: string;
    href?: string;
    badge?: string;
    scheme?: "primary" | "secondary" | "success" | "info" | "warning";
    icon?: ElementType;
}

export function DocCardGrid({
    children,
    columns = 2
}: PropsWithChildren<{ columns?: 1 | 2 | 3 }>) {
    return (
        <Grid
            columnGap={4}
            columns={{ base: 1, md: columns }}
            my={4}
            rowGap={4}
            w={"full"}
        >
            {children}
        </Grid>
    );
}

export function DocCard({
    title,
    description,
    href,
    badge,
    scheme = "primary",
    icon: IconComponent
}: DocCardProps) {
    const colorVar = `var(--colors-${scheme})`;

    const content = (
        <Flex
            _hover={
                href
                    ? {
                          borderColor: "border.hover",
                          bg: "bg.muted"
                      }
                    : undefined
            }
            bg={"bg.surface"}
            border={"1px solid"}
            borderColor={"border"}
            col
            gap={3}
            h={"full"}
            p={5}
            rounded={"xl"}
            transition={"colors"}
            w={"full"}
        >
            <HStack
                contentBetween
                w={"full"}
            >
                <HStack gap={2.5}>
                    {IconComponent && (
                        <Flex
                            boxSize={"8"}
                            center
                            rounded={"lg"}
                            style={{
                                background: `color-mix(in srgb, ${colorVar} 14%, transparent)`
                            }}
                        >
                            <Icon
                                render={<IconComponent />}
                                boxSize={"4"}
                                style={{ color: colorVar }}
                            />
                        </Flex>
                    )}
                    <Text
                        color={"fg.max"}
                        fontWeight={"semibold"}
                        size={"md"}
                    >
                        {title}
                    </Text>
                </HStack>

                {badge ? (
                    <Badge
                        rounded={"full"}
                        scheme={scheme}
                        variant={"pill"}
                    >
                        {badge}
                    </Badge>
                ) : href ? (
                    <Icon
                        render={href.startsWith("http") ? <LuArrowUpRight /> : <LuChevronRight />}
                        boxSize={"4"}
                        color={"fg.medium"}
                    />
                ) : null}
            </HStack>

            <Text
                color={"fg.medium"}
                lineHeight={"relaxed"}
                size={"sm"}
            >
                {description}
            </Text>
        </Flex>
    );

    if (href) {
        if (href.startsWith("http")) {
            return (
                <DreamLink
                    _hover={{ textDecoration: "none" }}
                    display={"block"}
                    h={"full"}
                    href={href}
                    rel={"noreferrer"}
                    target={"_blank"}
                    textDecoration={"none"}
                    w={"full"}
                >
                    {content}
                </DreamLink>
            );
        }

        return (
            <Link
                _hover={{ textDecoration: "none" }}
                display={"block"}
                h={"full"}
                textDecoration={"none"}
                to={href}
                w={"full"}
            >
                {content}
            </Link>
        );
    }

    return content;
}

/* -------------------------------------------------------------------------- */
/*                                  ApiTable                                  */
/* -------------------------------------------------------------------------- */

export interface ApiTableProps {
    headers: string[];
    rows: Array<Array<string>>;
}

export function ApiTable({ headers, rows }: ApiTableProps) {
    return (
        <Box
            my={3}
            overflowX={"auto"}
            w={"full"}
        >
            <Table.Root
                full
                variant={"bordered"}
            >
                <Table.Table>
                    <Table.Header>
                        <Table.Row>
                            {headers.map((header) => (
                                <Table.ColumnHeader key={header}>{header}</Table.ColumnHeader>
                            ))}
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {rows.map((row, rowIndex) => (
                            <Table.Row key={`row-${rowIndex}`}>
                                {row.map((cell, cellIndex) => (
                                    <Table.Cell
                                        color={cellIndex === 0 ? "fg" : "fg.medium"}
                                        fontFamily={cellIndex === 0 || cellIndex === 1 ? "mono" : undefined}
                                        fontSize={"sm"}
                                        fontWeight={cellIndex === 0 ? "medium" : undefined}
                                        key={`cell-${rowIndex}-${cellIndex}`}
                                    >
                                        {cell}
                                    </Table.Cell>
                                ))}
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Table>
            </Table.Root>
        </Box>
    );
}
