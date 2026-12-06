import { MotionFlex } from "@/ui";
import { Flex } from "@/ui";
import { TRANSITION_EASINGS } from "@dreamy-ui/react";
import { type PropsWithChildren, useState } from "react";
import { useLocation } from "react-router";
import { useIsMobile } from "~/src/hooks/useIsMobile";
import HeroBackdrop from "~/src/ui/pages/landing/HeroBackdrop";
import BlurryGradients from "./BlurryGradients";
import Footer from "./Footer";
import Header from "./Header";
import ThemeCustomizerDrawer from "./ThemeCustomizerDrawer";
import MobileMenu from "./mobile/MobileMenu";

export default function AppLayout({ children }: PropsWithChildren) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isMobile = useIsMobile();

    const { pathname } = useLocation();
    const isDocs = pathname.includes("/docs");
    const isLanding = pathname === "/";
    const isThemeBuilder = pathname === "/theme-builder";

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
                transition={{
                    duration: 0.3,
                    ease: TRANSITION_EASINGS.easeInOut
                }}
                w={"full"}
            >
                {isLanding && <HeroBackdrop />}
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
                        base: isDocs || isThemeBuilder ? 0 : 10,
                        md: isThemeBuilder ? 0 : 20
                    }}
                    mx="auto"
                    pos={"relative"}
                    px={isThemeBuilder ? 0 : 4}
                >
                    {children}
                </Flex>
                {!isThemeBuilder && <Footer />}
                {!isThemeBuilder && <BlurryGradients />}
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
