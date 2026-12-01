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
                    gap={10}
                    maxW={"8xl"}
                    mt={{
                        base: isDocs ? 0 : 10,
                        md: 20
                    }}
                    mx="auto"
                    pos={"relative"}
                    px={4}
                >
                    {children}
                </Flex>
                <Footer />
                <BlurryGradients />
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
