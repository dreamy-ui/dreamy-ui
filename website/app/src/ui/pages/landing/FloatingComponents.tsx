import {
    Badge,
    Box,
    Button,
    Card,
    Field,
    Flex,
    Grid,
    HStack,
    Heading,
    PinInput,
    Select,
    Slider,
    Spinner,
    Stat,
    Switch,
    Text
} from "@/ui";
import { useColorMode } from "@dreamy-ui/react";
import { type RefObject, useRef, useState } from "react";
import { useCountUp } from "react-countup";
import { LuFlaskConical, LuGlobe, LuLaptop, LuLayers } from "react-icons/lu";
import { useLoaderData } from "react-router";
import type { Route } from "rr/app/routes/+types/_index";
import { formatCompactCount } from "~/src/functions/number";
import ExploreComponents from "./ExploreComponents";

const environments = [
    { value: "production", label: "Production", icon: <LuGlobe /> },
    { value: "staging", label: "Staging", icon: <LuLayers /> },
    { value: "preview", label: "Preview", icon: <LuFlaskConical /> },
    { value: "local", label: "Local", icon: <LuLaptop /> }
];

interface GithubStarsCountProps {
    stars: number;
}

function GithubStarsCount({ stars }: GithubStarsCountProps) {
    const ref = useRef<HTMLElement>(null);
    const [hasStarted, setHasStarted] = useState(false);

    useCountUp({
        start: 0,
        end: stars,
        onStartCallback: () => setHasStarted(true),
        duration: 1.2,
        delay: 0.3,
        formattingFn: formatCompactCount,
        ref: ref as RefObject<HTMLElement>
    });

    return <span ref={ref}>{!hasStarted && "0"}</span>;
}

function getGithubStarsGrowthPercent(stars: number): number | null {
    const prevStars = stars - 1;
    if (prevStars <= 0) return null;

    return Math.round((1 / prevStars) * 100);
}

interface GithubStarsGrowthCountProps {
    stars: number;
}

function GithubStarsGrowthCount({ stars }: GithubStarsGrowthCountProps) {
    const percent = getGithubStarsGrowthPercent(stars);
    const ref = useRef<HTMLElement>(null);
    const [hasStarted, setHasStarted] = useState(false);

    useCountUp({
        start: 0,
        end: percent ?? 0,
        onStartCallback: () => setHasStarted(true),
        duration: 1.5,
        delay: 0.3,
        prefix: "+",
        suffix: "%",
        ref: ref as RefObject<HTMLElement>
    });

    if (percent == null) {
        return <>+100%</>;
    }

    return <span ref={ref}>{!hasStarted && "+0%"}</span>;
}

interface ComponentCardProps {
    title: string;
    children: React.ReactNode;
}

function ComponentCard({ title, children }: ComponentCardProps) {
    return (
        <Card.Root
            _hover={{ borderColor: "border.hover" }}
            bg={"bg.surface/90"}
            boxShadow={{ _light: "xs", _dark: "none" }}
            center
            col
            full
            size={"sm"}
            transition={"border-color 0.2s"}
        >
            <Card.Body
                center
                col
                gap={4}
                justify={"space-between"}
                w={"full"}
            >
                <Flex
                    center
                    col
                    flex={1}
                    w={"full"}
                >
                    {children}
                </Flex>
                <Text
                    color={"fg.medium"}
                    fontFamily={"mono"}
                    size={"xs"}
                >
                    {title}
                </Text>
            </Card.Body>
        </Card.Root>
    );
}

export default function FloatingComponents() {
    const { colorMode, toggleColorMode } = useColorMode();
    const { githubStars } = useLoaderData<Route.ComponentProps["loaderData"]>();
    const [sliderVal, setSliderVal] = useState(68);
    const sandboxRef = useRef<HTMLDivElement>(null);

    const [isButtonLoading, setIsButtonLoading] = useState(false);
    const handleButtonClick = () => {
        setIsButtonLoading(true);
        setTimeout(() => {
            setIsButtonLoading(false);
        }, 1000);
    };

    const [isOutlineButtonLoading, setIsOutlineButtonLoading] = useState(false);
    const handleOutlineButtonClick = () => {
        setIsOutlineButtonLoading(true);
        setTimeout(() => {
            setIsOutlineButtonLoading(false);
        }, 1000);
    };

    const [isGhostButtonLoading, setIsGhostButtonLoading] = useState(false);
    const handleGhostButtonClick = () => {
        setIsGhostButtonLoading(true);
        setTimeout(() => {
            setIsGhostButtonLoading(false);
        }, 1000);
    };

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const el = sandboxRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
        el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
        el.style.setProperty("--spot-opacity", "1");
    };

    const handleMouseLeave = () => {
        const el = sandboxRef.current;
        if (!el) return;
        el.style.setProperty("--spot-opacity", "0");
    };

    return (
        <Flex
            col
            gap={4}
            w={"full"}
        >
            <Box
                _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                animation={"hero-enter 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.22s both"}
                w={"full"}
            >
            <Box
                backdropBlur={"md"}
                backdropFilter={"auto"}
                bg={{ _light: "bg/60", _dark: "bg.panel/70" }}
                border={"1px solid"}
                borderColor={"border"}
                boxShadow={{ _light: "sm", _dark: "none" }}
                onMouseLeave={handleMouseLeave}
                onMouseMove={handleMouseMove}
                overflow={"hidden"}
                p={4}
                pos={"relative"}
                ref={sandboxRef}
                rounded={"p-4"}
                w={"full"}
            >
                {/* Pointer-reactive spotlight overlay */}
                <Box
                    inset={0}
                    pointerEvents={"none"}
                    pos={"absolute"}
                    rounded={"inherit"}
                    style={{
                        background:
                            "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 0%), color-mix(in srgb, var(--colors-primary) 12%, transparent), transparent 70%)",
                        opacity: "var(--spot-opacity, 0)"
                    }}
                    transition={"opacity 0.25s"}
                />

                <Flex
                    col
                    gap={3}
                    pos={"relative"}
                    w={"full"}
                >
                    <Grid
                        columns={{ base: 1, sm: 2 }}
                        gap={3}
                        w={"full"}
                    >
                        {/* Select Field */}
                        <Box
                            _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                            animation={"hero-enter-sm 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.27s both"}
                            display={"flex"}
                            h={"full"}
                        >
                            <ComponentCard title="Field + Select">
                            <Field.Root
                                required
                                w={"full"}
                            >
                                <Field.Label>Environment</Field.Label>
                                <Select.Root
                                    defaultValue="production"
                                    full
                                    items={environments}
                                    renderItem={(item) => (
                                        <HStack gap={2}>
                                            {item.icon}
                                            <Text>{item.label}</Text>
                                        </HStack>
                                    )}
                                >
                                    <Select.Trigger placeholder="Select environment" />
                                    <Select.Content />
                                </Select.Root>
                                <Field.Hint>Deployments route to this target</Field.Hint>
                            </Field.Root>
                            </ComponentCard>
                        </Box>

                        {/* Stats */}
                        <Box
                            _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                            animation={"hero-enter-sm 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both"}
                            display={"flex"}
                            h={"full"}
                        >
                            <ComponentCard title="Stat">
                            <Flex
                                center
                                col
                                gap={2}
                                w={"full"}
                            >
                                <Stat.Root
                                    size={"sm"}
                                    textCenter
                                    w={"min"}
                                >
                                    <Stat.Label textWrap={"nowrap"}>GitHub Stars</Stat.Label>
                                    <Stat.ValueText>
                                        {githubStars != null ? (
                                            <GithubStarsCount stars={githubStars} />
                                        ) : (
                                            "--"
                                        )}
                                    </Stat.ValueText>
                                    <Badge
                                        gap={1}
                                        mx={"auto"}
                                        px={2}
                                        py={0.5}
                                        rounded={"full"}
                                        scheme={"success"}
                                        variant={"subtle"}
                                    >
                                        <Stat.UpIndicator />
                                        {githubStars != null ? (
                                            <GithubStarsGrowthCount stars={githubStars} />
                                        ) : null}
                                    </Badge>
                                </Stat.Root>
                            </Flex>
                            </ComponentCard>
                        </Box>

                        {/* Dark mode switch + Slider */}
                        <Box
                            _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                            animation={"hero-enter-sm 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.37s both"}
                            display={"flex"}
                            h={"full"}
                        >
                            <ComponentCard title="Switch + Slider">
                            <Flex
                                col
                                gap={4}
                                w={"full"}
                            >
                                <Field.Root
                                    orientation={"horizontal"}
                                    w={"full"}
                                >
                                    <Field.Label>Dark mode</Field.Label>
                                    <Switch
                                        checked={colorMode === "dark"}
                                        data-preserve-transition=""
                                        onCheckedChange={() => toggleColorMode()}
                                    />
                                </Field.Root>

                                <Flex
                                    col
                                    gap={2}
                                    w={"full"}
                                >
                                    <HStack
                                        contentBetween
                                        w={"full"}
                                    >
                                        <Text
                                            color={"fg.medium"}
                                            fontFamily={"mono"}
                                            size={"xs"}
                                        >
                                            Opacity
                                        </Text>
                                        <Text
                                            color={"primary"}
                                            fontFamily={"mono"}
                                            size={"xs"}
                                        >
                                            {sliderVal}%
                                        </Text>
                                    </HStack>
                                    <Slider.Root
                                        max={100}
                                        min={0}
                                        onValueChange={(val) => setSliderVal(val)}
                                        size={"lg"}
                                        value={sliderVal}
                                    >
                                        <Slider.Track>
                                            <Slider.FilledTrack />
                                            <Slider.Thumb />
                                        </Slider.Track>
                                    </Slider.Root>
                                </Flex>
                            </Flex>
                            </ComponentCard>
                        </Box>

                        {/* Buttons */}
                        <Box
                            _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                            animation={"hero-enter-sm 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.42s both"}
                            display={"flex"}
                            h={"full"}
                        >
                            <ComponentCard title="Button">
                            <Flex
                                col
                                gap={2}
                                w={"full"}
                            >
                                <Button
                                    full
                                    isLoading={isButtonLoading}
                                    onClick={handleButtonClick}
                                    size={"sm"}
                                    variant={"primary"}
                                >
                                    Primary
                                </Button>
                                <Button
                                    full
                                    isLoading={isOutlineButtonLoading}
                                    onClick={handleOutlineButtonClick}
                                    size={"sm"}
                                    variant={"outline"}
                                >
                                    Outline
                                </Button>
                                <Button
                                    full
                                    isLoading={isGhostButtonLoading}
                                    onClick={handleGhostButtonClick}
                                    size={"sm"}
                                    variant={"ghost"}
                                >
                                    Ghost
                                </Button>
                            </Flex>
                            </ComponentCard>
                        </Box>
                    </Grid>

                    {/* Pin Input + Spinner row */}
                    <Box
                        _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                        animation={"hero-enter-sm 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.47s both"}
                    >
                        <Card.Root
                            _hover={{ borderColor: "border.hover" }}
                            bg={"bg.surface/90"}
                            boxShadow={{ _light: "xs", _dark: "none" }}
                            size={"sm"}
                            transition={"border-color 0.2s"}
                            w={"full"}
                        >
                            <Card.Body
                                align={"center"}
                                direction={{ base: "column", sm: "row" }}
                                gap={4}
                                justify={"space-between"}
                                w={"full"}
                            >
                                <Flex
                                    align={{ base: "center", sm: "flex-start" }}
                                    col
                                    gap={2}
                                >
                                    <Text
                                        color={"fg.medium"}
                                        fontFamily={"mono"}
                                        size={"xs"}
                                    >
                                        Verification code
                                    </Text>
                                    <PinInput.Root
                                        defaultValue="2137"
                                        size={"md"}
                                    >
                                        <PinInput.Field />
                                        <PinInput.Field />
                                        <PinInput.Field />
                                        <PinInput.Field />
                                    </PinInput.Root>
                                    <Text
                                        color={"fg.medium"}
                                        fontFamily={"mono"}
                                        size={"xs"}
                                    >
                                        PinInput
                                    </Text>
                                </Flex>

                                <Flex
                                    align={"center"}
                                    bg={"bg.subtle"}
                                    border={"1px solid"}
                                    borderColor={"border"}
                                    boxShadow={{ _light: "2xs", _dark: "none" }}
                                    gap={3}
                                    overflow={"hidden"}
                                    pos={"relative"}
                                    px={4}
                                    py={3}
                                    rounded={"l2"}
                                >
                                    {/* Tactile slider-driven glow & accent bar */}
                                    <Box
                                        bg={"primary/10"}
                                        inset={0}
                                        pointerEvents={"none"}
                                        pos={"absolute"}
                                        style={{ opacity: sliderVal / 100 }}
                                    />
                                    <Box
                                        bg={"primary"}
                                        bottom={0}
                                        left={0}
                                        pos={"absolute"}
                                        style={{ opacity: sliderVal / 100 }}
                                        top={0}
                                        w={"2px"}
                                    />
                                    <Spinner
                                        color={"primary"}
                                        pos={"relative"}
                                        size={"sm"}
                                    />
                                    <Flex
                                        col
                                        gap={0.5}
                                        pos={"relative"}
                                    >
                                        <Heading size={"xs"}>Syncing tokens</Heading>
                                        <Text
                                            color={"fg.medium"}
                                            fontFamily={"mono"}
                                            size={"xs"}
                                        >
                                            Spinner · {sliderVal}%
                                        </Text>
                                    </Flex>
                                </Flex>
                            </Card.Body>
                        </Card.Root>
                    </Box>
                </Flex>
            </Box>
            </Box>

            <Box
                _motionReduce={{ animation: "none", opacity: 1, transform: "none" }}
                animation={"hero-enter-sm 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.52s both"}
                display={"flex"}
                justifyContent={"center"}
                w={"full"}
            >
                <ExploreComponents />
            </Box>
        </Flex>
    );
}
