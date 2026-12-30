import { Badge, Box, Button, Divider, HStack, Heading, Icon, MotionBox } from "@/ui";
import { TRANSITION_EASINGS } from "@dreamy-ui/react";
import { useState } from "react";
import { MdOutlineFavorite } from "react-icons/md";
import { useLocation, useRouteLoaderData } from "react-router";
import type { Route } from "rr/app/+types/root";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { Link } from "~/src/ui/global/Link";

export function DreamLogoMark(props: HTMLDreamyProps<"svg">) {
    return (
        <dreamy.svg
            aria-hidden="true"
            color="primary"
            flexShrink={0}
            viewBox="0 0 578.74 298.58"
            xmlns="http://www.w3.org/2000/svg"
            {...props}
        >
            <path
                d="M34 264.58 L34 264.58 M177.64 68.12 C151.87 88.64 139.87 122.12 105.28 130.3 C95 132.74 84.3 134 74.49 138 C30.26 156 34.08 213.39 34.08 253 L34.08 253 L34.08 264.58 L544.7 264.58 L544.7 253 L544.7 253 C544.7 247.37 544.56 241.74 544.23 236.11 C541.79 194 528.07 151.85 493.8 125 C459.91 98.49 414 96.46 380 70.46 C349.47 47.13 311.35 33.78 273.1 34 C238.349 34.319 204.72 46.339 177.64 68.12 Z"
                fill="currentColor"
                fillOpacity={0.2}
                stroke="none"
            />
            <path
                d="M34 264.581 L34 264.581 M177.64 68.121 C151.87 88.641 139.87 122.121 105.28 130.301 C95 132.741 84.3 134.001 74.49 138.001 C30.26 156.001 34.08 213.391 34.08 253.001 L34.08 253.001 L34.08 264.581 L544.7 264.581 L544.7 253.001 L544.7 253.001 C544.7 247.371 544.56 241.741 544.23 236.111 C541.79 194.001 528.07 151.851 493.8 125.001 C459.91 98.491 414 96.461 380 70.461 C349.47 47.131 311.35 33.781 273.1 34.001 C238.349 34.32 204.72 46.34 177.64 68.121 Z"
                fill="none"
                stroke="currentColor"
                strokeMiterlimit={10}
                strokeWidth={68}
            />
        </dreamy.svg>
    );
}

export function Logo() {
    const [isHovered, setIsHovered] = useState(false);

    const path = useLocation().pathname;
    const rootData = useRouteLoaderData<Route.ComponentProps["loaderData"]>("root");
    const majorVersion = rootData?.version?.split(".")[0] || "3";

    return (
        <HStack gap={4}>
            <Link
                alignItems={"center"}
                display={"flex"}
                gap={"8px"}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                to={"/"}
                unstyled
            >
                <DreamLogoMark boxSize={"8"} />
                <Box
                    h="30px"
                    overflow={"hidden"}
                >
                    <MotionBox
                        animate={{ y: isHovered ? -30 : 0 }}
                        initial={{ y: 0 }}
                        transition={{
                            duration: 0.3,
                            ease: TRANSITION_EASINGS.easeInOut
                        }}
                    >
                        <Heading size={"xl"}>Dreamy UI</Heading>
                    </MotionBox>
                    <MotionBox
                        animate={{ y: isHovered ? -30 : 0 }}
                        initial={{ y: 0 }}
                        transition={{
                            duration: 0.3,
                            ease: TRANSITION_EASINGS.easeInOut
                        }}
                    >
                        <Heading size={"xl"}>Your UI</Heading>
                    </MotionBox>
                </Box>
                <Badge scheme={"primary"}>v{majorVersion}</Badge>
            </Link>

            <Divider
                display={{
                    base: "none",
                    md: path.startsWith("/docs") ? "inline-flex" : "none"
                }}
                h={10}
                orientation="vertical"
            />

            <Button
                render={
                    <Link
                        isExternal
                        to={"/sponsor"}
                    />
                }
                display={{
                    base: "none",
                    md: path.startsWith("/docs") ? "inline-flex" : "none"
                }}
                leftIcon={
                    <Icon
                        render={<MdOutlineFavorite />}
                        color={"error"}
                    />
                }
                size={"sm"}
                variant={"link"}
            >
                Sponsor
            </Button>
        </HStack>
    );
}
