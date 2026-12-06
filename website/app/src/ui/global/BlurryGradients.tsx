import { Box } from "@/ui";
import { useLocation } from "react-router";
import useScroll from "~/src/hooks/useScroll";

export default function BlurryGradients() {
    const { scrollY, scrollYProgress } = useScroll();
    const { pathname } = useLocation();
    const isLanding = pathname === "/";

    const opacity = (() => {
        if (!isLanding) return 1;
        if (typeof window === "undefined") return 0;

        const heroEnd = Math.min(820, window.innerHeight * 0.85);
        const fadeStart = heroEnd * 0.65;
        const fadeRange = heroEnd * 0.4;

        return Math.min(1, Math.max(0, (scrollY - fadeStart) / fadeRange));
    })();

    return (
        <Box
            inset={0}
            overflow={"hidden"}
            pointerEvents={"none"}
            pos={"fixed"}
            style={{
                opacity,
                transition: "opacity 0.2s ease-out"
            }}
            zIndex={-10}
        >
            <Box
                bg={"primary"}
                blur={"100px"}
                bottom={"auto"}
                filter={"auto"}
                h={"500px"}
                left={"auto"}
                opacity={{
                    _light: 0.15,
                    _dark: 0.1
                }}
                pos={"absolute"}
                right={0}
                rounded={"full"}
                style={{
                    transform: `translateY(${(scrollYProgress / 2) * 100}%)`
                }}
                top={0}
                translate={"auto"}
                w={"700px"}
                x={{
                    base: "0%",
                    md: "-30%"
                }}
                y={"20%"}
            />
            {/* bottom left */}
            <Box
                bg={"primary"}
                blur={"80px"}
                bottom={"auto"}
                filter={"auto"}
                h={"750px"}
                left={0}
                opacity={{
                    _light: 0.15,
                    _dark: 0.1
                }}
                pos={"absolute"}
                right={"auto"}
                rounded={"full"}
                style={{
                    transform: `translateY(${-(scrollYProgress / 2) * 100}%)`
                }}
                top={0}
                translate={"auto"}
                w={"750px"}
                x={"-20%"}
                y={{
                    base: "110%",
                    md: "150%"
                }}
            />
        </Box>
    );
}
