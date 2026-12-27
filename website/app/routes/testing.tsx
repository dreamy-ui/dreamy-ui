import {
    Accordion,
    Autocomplete,
    Button,
    DatePicker,
    Icon,
    Menu,
    Pagination,
    RangeSlider
} from "@/ui";
import { Flex } from "@/ui";
import { MotionFlex } from "@/ui";
import { Select } from "@/ui";
import { Switch } from "@/ui";
import { Text } from "@/ui";
import { useColorMode, useControllable, useUpdateLayoutEffect } from "@dreamy-ui/react";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { PiSpinner } from "react-icons/pi";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import type { Route } from "./+types/testing";

export function meta({ matches }: Route.MetaArgs) {
    return buildSeoMeta({
        title: "Testing - Dreamy UI",
        description:
            "Build performant, accessible React interfaces for humans and AI agents with Dreamy UI.",
        ogImagePath: "/og-image",
        origin: getOriginFromMatches(matches)
    });
}

export async function action({ request }: Route.ActionArgs) {
    const formData = await request.formData();
    const value = formData.get("test-select");
    const sliderValue = formData.get("slider");
    const switchValue = formData.get("switch");
    const checkboxValue = formData.get("checkbox");

    console.table({
        value,
        sliderValue,
        switchValue: switchValue === "",
        checkboxValue: checkboxValue === ""
    });

    return {
        success: true
    };
}

const MotionButton = m.create(Button);

export default function Test() {
    const { isOpen, onOpen, onClose } = useControllable();
    const [plainSwitch, setPlainSwitch] = useState(false);
    const [controlledSwitch, setControlledSwitch] = useState(false);

    const { colorMode, toggleColorMode } = useColorMode();

    useUpdateLayoutEffect(() => {
        setPlainSwitch(colorMode === "dark");
    }, [colorMode]);

    return (
        <Flex
            align={"start"}
            col
            gap={10}
        >
            <RangeSlider.Root maxW={"150px"}>
                <RangeSlider.Track>
                    <RangeSlider.FilledTrack />
                    <RangeSlider.Thumb index={0} />
                    <RangeSlider.Thumb index={1} />
                </RangeSlider.Track>
            </RangeSlider.Root>

            <Pagination.Root
                defaultPage={1}
                pageSize={10}
                total={100}
            >
                <Pagination.PrevTrigger />
                <Pagination.Items />
                <Pagination.NextTrigger />
            </Pagination.Root>

            <Button
                fDir={"col"}
                isLoading
                loadingText="Loading..."
                rightIcon={<Icon render={<PiSpinner />} />}
                size={"lg"}
                variant={"primary"}
                w={"full"}
            >
                Primary
            </Button>

            <MotionButton
                initial
                layout
                layoutId="modal"
                onClick={onOpen}
                transition={{
                    duration: 0.2,
                    ease: "easeInOut"
                }}
            >
                Open
            </MotionButton>

            <AnimatePresence>
                {isOpen && (
                    <Flex
                        bottom={0}
                        center
                        fixed
                        left={0}
                        onClick={onClose}
                        right={0}
                        top={0}
                    >
                        <MotionFlex
                            bg={"red"}
                            h={20}
                            initial
                            layout
                            layoutId="modal"
                            w={40}
                        />
                    </Flex>
                )}
            </AnimatePresence>

            <Accordion.Root>
                <Accordion.Item value="1">
                    <Accordion.Trigger>
                        <Text>Accordion Item 1</Text>
                    </Accordion.Trigger>
                    <Accordion.Content>
                        <Text>Accordion Content 1</Text>
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>

            {/* Test cases for switch animation */}
            <Flex
                col
                gap={4}
            >
                <Text
                    fontSize="lg"
                    fontWeight="bold"
                >
                    Switch Animation Tests
                </Text>

                <Flex
                    col
                    gap={2}
                >
                    <Text>1. Color Mode Switch (animates):</Text>
                    <Switch
                        checked={colorMode === "dark"}
                        onCheckedChange={() => toggleColorMode()}
                    />
                </Flex>

                <Flex
                    col
                    gap={2}
                >
                    <Text>2. Plain Switch (no animation):</Text>
                    <Switch
                        checked={plainSwitch}
                        onCheckedChange={(checked) => setPlainSwitch(checked)}
                    />
                </Flex>

                <Flex
                    col
                    gap={2}
                >
                    <Text>3. Controlled Switch (no animation):</Text>
                    <Switch
                        checked={controlledSwitch}
                        onCheckedChange={(checked) => setControlledSwitch(checked)}
                    />
                </Flex>
            </Flex>

            <Select.Root
                items={Array.from({ length: 250 }, (_, index) => ({
                    value: index.toString(),
                    label: index.toString()
                }))}
            >
                <Select.Trigger
                    placeholder="Select a favorite fruit"
                    w={"250px"}
                />
                <Select.VirtualContent />
            </Select.Root>

            <Menu.Root>
                <Menu.Trigger>
                    <Button>Open Menu</Button>
                </Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>Item 1</Menu.Item>
                    <Menu.Item>Item 2</Menu.Item>
                    <Menu.TriggerItem label="More options">
                        <Menu.Content>
                            <Menu.Item>Sub Item 1</Menu.Item>
                            <Menu.Item>Sub Item 2</Menu.Item>
                            <Menu.Item>Sub Item 3</Menu.Item>
                        </Menu.Content>
                    </Menu.TriggerItem>
                </Menu.Content>
            </Menu.Root>

            <DatePicker.Root>
                <DatePicker.Calendar></DatePicker.Calendar>
            </DatePicker.Root>
        </Flex>
    );
}
// function RenderDreamy() {
// 	const start = performance.now();
// 	const elements = Array.from({ length: 1000 }).map((_, index) => (
// 		<Box
// 			key={index}
// 			bg={"red"}
// 			w={"100px"}
// 			h={"100px"}
// 			m={2}
// 			rounded={"md"}
// 		/>
// 	));
// 	const end = performance.now();
// 	console.log(`Time taken dreamy: ${end - start} milliseconds`);
// 	return elements;
// }

// function RenderDiv() {
// 	const start = performance.now();
// 	const elements = Array.from({ length: 1000 }).map((_, index) => (
// 		<div
// 			key={index}
// 			style={{
// 				width: "100px",
// 				height: "100px",
// 				margin: "10px",
// 				borderRadius: "10px",
// 				backgroundColor: "red"
// 			}}
// 		/>
// 	));
// 	const end = performance.now();
// 	console.log(`Time taken div: ${end - start} milliseconds`);
// 	return elements;
// }
