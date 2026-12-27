import { Flex, HStack, Icon, IconButton } from "@/ui";
import { useEventListener } from "@dreamy-ui/react";
import { useEffect, useState } from "react";
import { FaDiscord } from "react-icons/fa";
import { useLocation } from "react-router";
import { showMobileHeader, useMobileHeaderHidden } from "~/src/hooks/useMobileHeaderHidden";
import { Link } from "~/src/ui/global/Link";
import Search from "~/src/ui/global/Search";
import GithubButton from "./GithubButton";
import { Logo } from "./Logo";
import { ToggleThemeButton } from "./ToggleThemeButton";
import HamburgerMenu from "./mobile/HamburgerMenu";

interface Props {
    isMenuOpen: boolean;
    setIsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface NavItem {
    label: string;
    to: string;
    isExternal?: boolean;
    icon?: typeof FaDiscord;
    isActive?: (pathname: string) => boolean;
}

const navItems: NavItem[] = [
    {
        label: "Docs",
        to: "/docs",
        isActive: (pathname) => pathname.startsWith("/docs")
    },
    {
        label: "Theme Builder",
        to: "/theme-builder",
        isActive: (pathname) => pathname === "/theme-builder"
    },
    {
        label: "Discord",
        to: "/discord",
        isExternal: true,
        icon: FaDiscord
    }
];

export default function Header({ isMenuOpen, setIsMenuOpen }: Props) {
    const [hasScrolled, setHasScrolled] = useState(false);
    const { pathname } = useLocation();
    const isThemeBuilder = pathname === "/theme-builder";
    const isHeaderHidden = useMobileHeaderHidden();
    const isHidden = isHeaderHidden && !isMenuOpen;

    useEffect(() => {
        showMobileHeader();
    }, [pathname, isMenuOpen]);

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

    return (
        <Flex
            _focusWithin={{
                transform: "translate3d(0, 0, 0)"
            }}
            _motionReduce={{
                transition: "none"
            }}
            render={<header />}
            backdropBlur={hasScrolled ? "sm" : "none"}
            backdropFilter={"auto"}
            bg={
                hasScrolled
                    ? "color-mix(in srgb, {colors.bg} 70%, transparent 10%)"
                    : "transparent"
            }
            borderBottomWidth={"1px"}
            borderColor={hasScrolled || isThemeBuilder ? "border" : "transparent"}
            contentBetween
            data-hidden={isHidden ? "true" : undefined}
            full
            h={16}
            itemsCenter
            pos={"sticky"}
            row
            top={0}
            transform={{
                base: isHidden ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
                md: "translate3d(0, 0, 0)"
            }}
            transition={
                "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease-out, border-color 0.2s ease-out, backdrop-filter 0.2s ease-out"
            }
            willChange={{
                base: "transform",
                md: "auto"
            }}
            zIndex={"sticky"}
        >
            <Flex
                contentBetween
                full
                maxW={isThemeBuilder ? "full" : "8xl"}
                mx={"auto"}
                px={isThemeBuilder ? 6 : 4}
            >
                <Logo />

                <HStack
                    gap={{
                        base: 2,
                        md: 3
                    }}
                >
                    <HStack
                        aria-label="Primary navigation"
                        render={<nav />}
                        display={{
                            base: "none",
                            md: "flex"
                        }}
                        gap={6}
                        mr={2}
                    >
                        {navItems.map((item) => {
                            const active = item.isActive?.(pathname) ?? false;
                            return (
                                <Link
                                    _hover={{
                                        color: "fg",
                                        textDecoration: "none"
                                    }}
                                    alignItems={"center"}
                                    color={active ? "fg" : "fg.medium"}
                                    display={"inline-flex"}
                                    fontSize={"sm"}
                                    fontWeight={500}
                                    gap={1.5}
                                    isExternal={item.isExternal}
                                    key={item.to}
                                    prefetch={item.isExternal ? "none" : "intent"}
                                    to={item.to}
                                    transition={"colors"}
                                    unstyled
                                    whiteSpace={"nowrap"}
                                >
                                    {item.icon && (
                                        <Icon
                                            render={<item.icon />}
                                            boxSize={4}
                                            flexShrink={0}
                                        />
                                    )}
                                    {item.label}
                                </Link>
                            );
                        })}
                    </HStack>

                    <Search />
                    <GithubButton />
                    <ToggleThemeButton />

                    <IconButton
                        _hover={{
                            bg: "transparent"
                        }}
                        aria-label={`${isMenuOpen ? "Close" : "Open"} Menu`}
                        display={{
                            base: "inline-flex",
                            md: "none"
                        }}
                        icon={<HamburgerMenu isOpen={isMenuOpen} />}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        variant={"ghost"}
                    />
                </HStack>
            </Flex>
        </Flex>
    );
}
