import { MotionFlex } from "@/ui";
import { Flex } from "@/ui";
import { TRANSITION_EASINGS } from "@dreamy-ui/react";
import { type CSSProperties, type PropsWithChildren, useState } from "react";
import { useLocation } from "react-router";
import { useIsMobile } from "~/src/hooks/useIsMobile";
import HeroBackdrop from "~/src/ui/pages/landing/HeroBackdrop";
import AnnouncementBanner, { BANNER_HEIGHT, useAnnouncementBanner } from "./AnnouncementBanner";
import Footer from "./Footer";
import Header from "./Header";
import ThemeCustomizerDrawer from "./ThemeCustomizerDrawer";
import MobileMenu from "./mobile/MobileMenu";

export default function AppLayout({ children }: PropsWithChildren) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isMobile = useIsMobile();
    const banner = useAnnouncementBanner();

    const { pathname } = useLocation();
    const isDocs = pathname.includes("/docs");
    const isLanding = pathname === "/";
    const isThemeBuilder = pathname === "/theme-builder";
    const isBlog = pathname.startsWith("/blog");

    return (
        <>
            <MotionFlex
                animate={{
                    x: isMenuOpen ? "-80vw" : 0
                }}
                col
                flex={1}
                isolation={"isolate"}
                minH={"100dvh"}
                pos={"relative"}
                style={
                    {
                        "--banner-height": banner.isOpen ? BANNER_HEIGHT : "0px"
                    } as CSSProperties
                }
                transition={{
                    duration: 0.3,
                    ease: TRANSITION_EASINGS.easeInOut
                }}
                w={"full"}
            >
                {isLanding && <HeroBackdrop />}
                <AnnouncementBanner
                    featuredPost={banner.featuredPost}
                    isHiddenOnRoute={banner.isHiddenOnRoute}
                    isOpen={banner.isOpen}
                    onDismiss={banner.dismiss}
                />
                <Header
                    isMenuOpen={isMenuOpen}
                    setIsMenuOpen={setIsMenuOpen}
                />
                <Flex
                    alignItems={"flex-start"}
                    column
                    flex={1}
                    full
                    gap={isThemeBuilder ? 0 : 10}
                    maxW={isThemeBuilder ? "full" : "8xl"}
                    mt={{
                        base: isDocs || isThemeBuilder ? 0 : isBlog ? 8 : 10,
                        md: isThemeBuilder ? 0 : isBlog ? 12 : 20,
                        lg: isThemeBuilder || isLanding ? 0 : isBlog ? 12 : 20
                    }}
                    mx="auto"
                    pos={"relative"}
                    px={isThemeBuilder ? 0 : 4}
                >
                    {children}
                </Flex>
                {!isThemeBuilder && <Footer />}
            </MotionFlex>

            {isMobile && (
                <MobileMenu
                    isOpen={isMenuOpen}
                    setIsOpen={setIsMenuOpen}
                />
            )}

            <ThemeCustomizerDrawer />
        </>
    );
}
