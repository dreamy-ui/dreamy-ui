import {
    Accordion,
    ActionBar,
    Alert,
    AlertDialog,
    Autocomplete,
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarImage,
    Badge,
    Box,
    Breadcrumb,
    Button,
    Card,
    Checkbox,
    CheckboxCard,
    CheckboxGroup,
    CloseButton,
    Collapse,
    ColorPicker,
    Command,
    DarkTheme,
    DatePicker,
    DateRangePicker,
    Divider,
    Drawer,
    Editable,
    EmptyState,
    Field,
    Fieldset,
    FileUpload,
    Flex,
    Grid,
    GridItem,
    Group,
    HStack,
    Heading,
    HoverCard,
    Icon,
    IconButton,
    Image,
    ImageCropper,
    Input,
    JsonTreeView,
    Kbd,
    LightTheme,
    Link,
    List,
    Menu,
    Modal,
    MotionBox,
    MotionFlex,
    NumberInput,
    Pagination,
    PasswordInput,
    PinInput,
    Popover,
    Progress,
    ProgressCircular,
    Radio,
    RadioCard,
    RadioGroup,
    RangeSlider,
    Rating,
    Ripple,
    Scale,
    SegmentedControl,
    Select,
    Skeleton,
    SkeletonText,
    Slider,
    Snippet,
    Span,
    Spinner,
    Stack,
    Stat,
    Stepper,
    Switch,
    Table,
    Tabs,
    Text,
    Textarea,
    TimeInput,
    Timeline,
    Tooltip,
    Tree,
    VStack,
    VisuallyHidden,
    VisuallyHiddenInput,
    Wrap
} from "@/ui";
import { useState } from "react";
import { LuCheck, LuInfo, LuSearch } from "react-icons/lu";
import { buildSeoMeta, getOriginFromMatches } from "~/src/functions/seo";
import type { Route } from "./+types/transform-test";

export function meta({ matches }: Route.MetaArgs) {
    return buildSeoMeta({
        title: "Panda Transform Test - Dreamy UI",
        description:
            "Interactive Vite Inspect matrix verifying Panda CSS transform: true across every Dreamy UI component and known caveats.",
        ogImagePath: "/og-image",
        origin: getOriginFromMatches(matches)
    });
}

function Section({
    id,
    title,
    description,
    children
}: {
    id: string;
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <Card.Root
            id={id}
            p="5"
            variant="outline"
        >
            <Card.Header p="0" pb="4">
                <Card.Title color="fg">{title}</Card.Title>
                <Card.Description color="fg.medium">{description}</Card.Description>
            </Card.Header>
            <Card.Body
                display="flex"
                flexDirection="column"
                gap="4"
                p="0"
            >
                {children}
            </Card.Body>
        </Card.Root>
    );
}

function SubLabel({ children }: { children: React.ReactNode }) {
    return (
        <Text
            color="fg.medium"
            fontFamily="mono"
            fontSize="xs"
            fontWeight="semibold"
        >
            {children}
        </Text>
    );
}

export default function TransformTestPage() {
    const [scaleOpen, setScaleOpen] = useState(true);
    const [collapseOpen, setCollapseOpen] = useState(true);
    const [actionBarOpen, setActionBarOpen] = useState(false);

    return (
        <Box
            bg="bg"
            color="fg"
            minH="100vh"
            px="6"
            py="10"
        >
            <Stack
                gap="8"
                maxW="1200px"
                mx="auto"
            >
                <VStack
                    align="start"
                    gap="2"
                >
                    <Badge
                        scheme="primary"
                        variant="pillOutline"
                    >
                        Vite Inspect Matrix
                    </Badge>
                    <Heading
                        color="fg"
                        size="2xl"
                    >
                        Panda CSS transform: true Test Page
                    </Heading>
                    <Text
                        color="fg.medium"
                        maxW="72ch"
                    >
                        Toggle <Kbd>transform: true</Kbd> in{" "}
                        <Kbd>website/vite.config.ts</Kbd> and open{" "}
                        <Kbd>/__inspect/</Kbd> on{" "}
                        <Kbd>app/routes/transform-test.tsx</Kbd> to inspect the exact
                        build-time output for every Dreamy UI component and caveat.
                    </Text>
                </VStack>

                {/* 1. Fixed components */}
                <Section
                    description="Components fixed in this pass: Link recipe, MotionBox, MotionFlex, Span, Scale, and Avatar subcomponents."
                    id="fixed-components"
                    title="1. Fixed Components"
                >
                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>Link (basic, isExternal, variant, size, render)</SubLabel>
                        <Wrap gap="4">
                            <Link
                                color="primary"
                                href="#fixed-components"
                                p="1"
                            >
                                Basic Link
                            </Link>
                            <Link
                                color="secondary"
                                href="https://dreamy-ui.com"
                                isExternal
                                p="1"
                                size="lg"
                            >
                                External Large Link
                            </Link>
                            <Link
                                color="fg"
                                href="#fixed-components"
                                p="1"
                                variant="heading"
                            >
                                Heading Variant Link
                            </Link>
                            <Link
                                color="success"
                                p="1"
                                render={<a href="#fixed-components" />}
                            >
                                Element Render Link
                            </Link>
                            <Link
                                color="warning"
                                p="1"
                                render={(props) => (
                                    <a
                                        {...props}
                                        href="#fixed-components"
                                    />
                                )}
                            >
                                Function Render Link
                            </Link>
                            <Link
                                color="fg.medium"
                                href="#fixed-components"
                                unstyled
                            >
                                Unstyled Link
                            </Link>
                        </Wrap>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>MotionBox &amp; MotionFlex (no transition prop — should transform)</SubLabel>
                        <HStack
                            gap="4"
                            wrap="wrap"
                        >
                            <MotionBox
                                animate={{ opacity: 1 }}
                                bg="bg.surface"
                                border="1px solid"
                                borderColor="border"
                                initial={{ opacity: 0.7 }}
                                p="4"
                                rounded="l2"
                                whileHover={{ scale: 1.02 }}
                            >
                                MotionBox (transforms!)
                            </MotionBox>
                            <MotionFlex
                                align="center"
                                animate={{ x: 0 }}
                                bg="bg.surface"
                                border="1px solid"
                                borderColor="border"
                                direction="row"
                                gap="2"
                                initial={{ x: -6 }}
                                justify="between"
                                p="4"
                                rounded="l2"
                            >
                                <Span color="primary">MotionFlex</Span>
                                <Badge scheme="success">OK</Badge>
                            </MotionFlex>
                        </HStack>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>Span, Scale, Collapse</SubLabel>
                        <HStack
                            gap="4"
                            wrap="wrap"
                        >
                            <Span
                                bg="bg.subtle"
                                color="primary"
                                px="3"
                                py="1"
                                rounded="l1"
                            >
                                Styled Span
                            </Span>
                            <Button
                                onClick={() => setScaleOpen((v) => !v)}
                                size="sm"
                                variant="outline"
                            >
                                Toggle Scale
                            </Button>
                            <Scale
                                bg="bg.surface"
                                border="1px solid"
                                borderColor="border"
                                open={scaleOpen}
                                p="3"
                                rounded="l2"
                            >
                                Scale content
                            </Scale>
                            <Button
                                onClick={() => setCollapseOpen((v) => !v)}
                                size="sm"
                                variant="outline"
                            >
                                Toggle Collapse
                            </Button>
                        </HStack>
                        <Collapse
                            bg="bg.subtle"
                            open={collapseOpen}
                            p="3"
                            rounded="l2"
                        >
                            Collapse content
                        </Collapse>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>Avatar, AvatarImage, AvatarFallback, AvatarGroup</SubLabel>
                        <HStack gap="6">
                            <Avatar
                                bg="primary/20"
                                name="Ada Lovelace"
                                p="0.5"
                            />
                            <Avatar p="0.5">
                                <AvatarImage
                                    alt="Dreamy"
                                    rounded="full"
                                    src="/favicon.svg"
                                />
                                <AvatarFallback
                                    bg="secondary/20"
                                    color="fg"
                                >
                                    DU
                                </AvatarFallback>
                            </Avatar>
                            <AvatarGroup
                                gap="1"
                                maxAvatars={3}
                            >
                                <Avatar name="Alice Smith" />
                                <Avatar name="Bob Jones" />
                                <Avatar name="Cara Lee" />
                                <Avatar name="Dan Kim" />
                            </AvatarGroup>
                        </HStack>
                    </VStack>
                </Section>

                {/* 2. Previously skipped compound slots */}
                <Section
                    description="Compound subcomponents that were missing from slot recipe jsx arrays or relied on root namespaces in splitThemeRecipes."
                    id="fixed-compounds"
                    title="2. Previously Skipped Compound Subcomponents"
                >
                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <Box>
                            <SubLabel>PinInput.*</SubLabel>
                            <PinInput.Root
                                aria-label="Pin code"
                                mt="2"
                            >
                                <PinInput.Group gap="2">
                                    <PinInput.Field
                                        bg="bg.surface"
                                        index={0}
                                    />
                                    <PinInput.Field
                                        bg="bg.surface"
                                        index={1}
                                    />
                                    <PinInput.Separator color="fg.medium" />
                                    <PinInput.Field
                                        bg="bg.surface"
                                        index={2}
                                    />
                                    <PinInput.Field
                                        bg="bg.surface"
                                        index={3}
                                    />
                                </PinInput.Group>
                            </PinInput.Root>
                        </Box>

                        <Box minW="220px">
                            <SubLabel>Slider.Value &amp; RangeSlider.Value</SubLabel>
                            <Slider.Root
                                defaultValue={40}
                                mt="2"
                            >
                                <Slider.Value color="primary" />
                                <Slider.Track>
                                    <Slider.FilledTrack />
                                    <Slider.Thumb />
                                </Slider.Track>
                            </Slider.Root>
                            <RangeSlider.Root
                                defaultValue={[20, 70]}
                                mt="4"
                            >
                                <RangeSlider.Value color="secondary" />
                                <RangeSlider.Track>
                                    <RangeSlider.FilledTrack />
                                    <RangeSlider.Thumb index={0} />
                                    <RangeSlider.Thumb index={1} />
                                </RangeSlider.Track>
                            </RangeSlider.Root>
                        </Box>

                        <Box>
                            <SubLabel>AlertDialog.*</SubLabel>
                            <AlertDialog.Root>
                                <AlertDialog.Trigger
                                    mt="2"
                                    render={
                                        <Button
                                            size="sm"
                                            variant="outline"
                                        />
                                    }
                                >
                                    Open AlertDialog
                                </AlertDialog.Trigger>
                                <AlertDialog.Overlay />
                                <AlertDialog.Content p="5">
                                    <AlertDialog.Header p="0">
                                        <AlertDialog.Title color="fg">
                                            Confirm action
                                        </AlertDialog.Title>
                                    </AlertDialog.Header>
                                    <AlertDialog.Body p="0">
                                        <AlertDialog.Description color="fg.medium">
                                            All AlertDialog slots transform now.
                                        </AlertDialog.Description>
                                    </AlertDialog.Body>
                                    <AlertDialog.Footer p="0">
                                        <AlertDialog.Close
                                            p="1"
                                            render={<Button variant="ghost" />}
                                        >
                                            Close
                                        </AlertDialog.Close>
                                        <AlertDialog.Shortcut color="fg.medium">
                                            Esc
                                        </AlertDialog.Shortcut>
                                        <AlertDialog.Action>OK</AlertDialog.Action>
                                    </AlertDialog.Footer>
                                </AlertDialog.Content>
                            </AlertDialog.Root>
                        </Box>

                        <Box>
                            <SubLabel>Popover.Anchor</SubLabel>
                            <Popover.Root>
                                <Popover.Anchor>
                                    <Box
                                        bg="bg.subtle"
                                        mt="2"
                                        p="2"
                                        rounded="l1"
                                    >
                                        Anchored box
                                    </Box>
                                </Popover.Anchor>
                                <Popover.Trigger
                                    ml="2"
                                    render={
                                        <Button
                                            size="sm"
                                            variant="outline"
                                        />
                                    }
                                >
                                    Open
                                </Popover.Trigger>
                                <Popover.Content p="3">
                                    <Popover.Body p="0">Popover body</Popover.Body>
                                </Popover.Content>
                            </Popover.Root>
                        </Box>

                        <Box>
                            <SubLabel>Command.DialogTrigger / DialogShortcut</SubLabel>
                            <Command.DialogTrigger
                                mt="2"
                                p="2"
                            >
                                Search
                                <Command.DialogShortcut color="fg.medium">
                                    ⌘K
                                </Command.DialogShortcut>
                            </Command.DialogTrigger>
                        </Box>

                        <Box>
                            <SubLabel>Pagination.PageText</SubLabel>
                            <Pagination.Root
                                defaultPage={1}
                                mt="2"
                                pageSize={10}
                                total={50}
                            >
                                <Pagination.PrevTrigger />
                                <Pagination.PageText
                                    color="fg.medium"
                                    px="2"
                                />
                                <Pagination.NextTrigger />
                            </Pagination.Root>
                        </Box>
                    </HStack>

                    <Box maxW="280px">
                        <SubLabel>Autocomplete.* (Group, Trigger, Clear, Chips...)</SubLabel>
                        <Autocomplete.Root mt="2">
                            <Autocomplete.Label color="fg">Fruit</Autocomplete.Label>
                            <Autocomplete.Input
                                bg="bg.surface"
                                placeholder="Pick a fruit..."
                            />
                            <Autocomplete.Trigger p="1" />
                            <Autocomplete.Clear p="1" />
                            <Autocomplete.Content p="1">
                                <Autocomplete.Group p="1">
                                    <Autocomplete.GroupLabel color="fg.medium">
                                        Fruits
                                    </Autocomplete.GroupLabel>
                                    <Autocomplete.Item
                                        p="2"
                                        value="apple"
                                    >
                                        <Autocomplete.ItemText color="fg">
                                            Apple
                                        </Autocomplete.ItemText>
                                    </Autocomplete.Item>
                                    <Autocomplete.Separator my="1" />
                                    <Autocomplete.Item
                                        p="2"
                                        value="banana"
                                    >
                                        <Autocomplete.ItemText color="fg">
                                            Banana
                                        </Autocomplete.ItemText>
                                    </Autocomplete.Item>
                                </Autocomplete.Group>
                                <Autocomplete.Empty color="fg.medium">
                                    No results
                                </Autocomplete.Empty>
                            </Autocomplete.Content>
                        </Autocomplete.Root>
                    </Box>
                </Section>

                {/* 3. Known Panda v2.8 caveats & not-transformed */}
                <Section
                    description="Check these directly in Vite Inspect to verify the exact caveats documented in the report."
                    id="caveats"
                    title="3. Known Caveats &amp; Non-Transformed Exports"
                >
                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>
                            Caveat A: Box with asChild &amp; unstyled (Panda pattern leaks props onto &lt;div&gt;)
                        </SubLabel>
                        <HStack gap="4">
                            <Box
                                asChild
                                bg="bg.subtle"
                                p="2"
                            >
                                <a href="#caveats">Box asChild</a>
                            </Box>
                            <Box
                                bg="bg.subtle"
                                p="2"
                                unstyled
                            >
                                Box unstyled
                            </Box>
                        </HStack>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>
                            Caveat B: AvatarImage with function className + style prop (fn + " ...")
                        </SubLabel>
                        <Avatar>
                            <AvatarImage
                                alt="Fn className caveat"
                                className={(state) =>
                                    state.loadingStatus === "loaded" ? "img-loaded" : "img-loading"
                                }
                                p="0.5"
                                src="/favicon.svg"
                            />
                            <AvatarFallback>FN</AvatarFallback>
                        </Avatar>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>
                            Caveat C: MotionBox with transition=&#123;&#123; ... &#125;&#125; (transform skipped safely; CSS scan warns nested_property)
                        </SubLabel>
                        <MotionBox
                            animate={{ opacity: 1 }}
                            bg="bg.surface"
                            border="1px solid"
                            borderColor="border"
                            initial={{ opacity: 0.7 }}
                            p="3"
                            rounded="l2"
                            transition={{ type: "spring", stiffness: 120, damping: 16 }}
                        >
                            MotionBox with transition object
                        </MotionBox>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>
                            Fixed: Field.* &amp; List.* (via metadata slot recipes field-jsx / list-jsx)
                        </SubLabel>
                        <HStack
                            align="start"
                            gap="8"
                            wrap="wrap"
                        >
                            <Field.Root
                                maxW="240px"
                                p="2"
                            >
                                <Field.Label color="fg">Email</Field.Label>
                                <Input
                                    bg="bg.surface"
                                    placeholder="you@example.com"
                                />
                                <Field.Hint color="fg.medium">
                                    transforms via field-jsx
                                </Field.Hint>
                            </Field.Root>

                            <List.Root
                                p="2"
                                unordered
                            >
                                <List.Item color="fg">List item one</List.Item>
                                <List.Item color="fg.medium">List item two</List.Item>
                            </List.Root>
                        </HStack>
                    </VStack>

                    <Divider />

                    <VStack
                        align="start"
                        gap="2"
                    >
                        <SubLabel>Non-styled helper: Ripple (no style props)</SubLabel>
                        <Box
                            h="8"
                            overflow="hidden"
                            pos="relative"
                            w="32"
                        >
                            <Ripple
                                currentRipple={null}
                                onClear={() => {}}
                                ripples={[]}
                            />
                            <Text
                                color="fg.medium"
                                fontSize="xs"
                            >
                                Ripple host
                            </Text>
                        </Box>
                    </VStack>
                </Section>

                {/* 4. Patterns */}
                <Section
                    description="All 13 layout/typography pattern exports (Panda replaces tags with native HTML elements)."
                    id="patterns"
                    title="4. Patterns (transformed-to-html)"
                >
                    <Grid
                        columns={3}
                        gap="3"
                        p="2"
                    >
                        <GridItem
                            bg="bg.subtle"
                            colSpan={1}
                            p="3"
                            rounded="l2"
                        >
                            GridItem 1
                        </GridItem>
                        <GridItem
                            bg="bg.subtle"
                            colSpan={2}
                            p="3"
                            rounded="l2"
                        >
                            <Flex
                                align="center"
                                gap="3"
                                justify="between"
                            >
                                <Text color="fg">Flex + Text</Text>
                                <VisuallyHidden color="fg">SR only</VisuallyHidden>
                                <VisuallyHiddenInput
                                    name="sr-token"
                                    value="ok"
                                />
                            </Flex>
                        </GridItem>
                    </Grid>
                </Section>

                {/* 5. Single-recipe components */}
                <Section
                    description="Single-element components backed by defineRecipe (keep tag, rewrite style props to className)."
                    id="recipes"
                    title="5. Single-Recipe Components"
                >
                    <Wrap
                        align="center"
                        gap="3"
                    >
                        <Badge
                            p="1"
                            scheme="primary"
                        >
                            Badge
                        </Badge>
                        <Button
                            className="extra-btn"
                            color="fg"
                            p="2"
                            size="sm"
                            variant="solid"
                        >
                            Button
                        </Button>
                        <IconButton
                            aria-label="Search"
                            bg="bg.subtle"
                            icon={<Icon render={<LuSearch />} color="primary" />}
                            p="2"
                        />
                        <CloseButton p="1" />
                        <Kbd p="1">⌘K</Kbd>
                        <Spinner
                            color="primary"
                            size="sm"
                        />
                        <Switch
                            defaultChecked
                            p="1"
                        >
                            Switch
                        </Switch>
                        <Checkbox
                            defaultChecked
                            p="1"
                        >
                            Checkbox
                        </Checkbox>
                        <CheckboxGroup
                            defaultValue={["a"]}
                            p="1"
                        >
                            <Checkbox value="a">A</Checkbox>
                        </CheckboxGroup>
                        <RadioGroup
                            defaultValue="r1"
                            p="1"
                        >
                            <Radio value="r1">Radio</Radio>
                        </RadioGroup>
                        <Image
                            alt="Favicon"
                            h="8"
                            rounded="full"
                            src="/favicon.svg"
                            w="8"
                        />
                        <Progress
                            maxW="120px"
                            value={65}
                        />
                        <ProgressCircular
                            p="1"
                            size="sm"
                            value={65}
                        />
                        <Skeleton
                            h="6"
                            w="20"
                        />
                        <SkeletonText
                            lines={2}
                            w="32"
                        />
                        <Tooltip content="Tooltip tip">
                            <Button
                                p="2"
                                size="sm"
                                variant="outline"
                            >
                                Tooltip
                            </Button>
                        </Tooltip>
                    </Wrap>

                    <HStack
                        gap="4"
                        wrap="wrap"
                    >
                        <Group
                            attached
                            p="1"
                        >
                            <Button size="sm">One</Button>
                            <Button size="sm">Two</Button>
                        </Group>
                        <Alert
                            description="Alert recipe transforms cleanly."
                            p="3"
                            status="info"
                            title="Info Alert"
                        />
                        <Textarea
                            bg="bg.surface"
                            maxW="220px"
                            placeholder="Textarea"
                        />
                        <DarkTheme
                            bg="bg.surface"
                            p="2"
                            rounded="l1"
                        >
                            <Text fontSize="xs">DarkTheme</Text>
                        </DarkTheme>
                        <LightTheme
                            bg="bg.surface"
                            p="2"
                            rounded="l1"
                        >
                            <Text fontSize="xs">LightTheme</Text>
                        </LightTheme>
                    </HStack>
                </Section>

                {/* 6. Compound slot-recipe components */}
                <Section
                    description="All remaining compound components backed by defineSlotRecipe."
                    id="compounds"
                    title="6. Compound Slot-Recipe Components"
                >
                    <Accordion.Root
                        collapsible
                        p="1"
                    >
                        <Accordion.Item value="a">
                            <Accordion.Header p="1">
                                <Accordion.Trigger p="2">
                                    Accordion Item
                                </Accordion.Trigger>
                            </Accordion.Header>
                            <Accordion.Content p="2">
                                Accordion content
                            </Accordion.Content>
                        </Accordion.Item>
                    </Accordion.Root>

                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <Breadcrumb.Root p="1">
                            <Breadcrumb.List gap="1">
                                <Breadcrumb.Item>
                                    <Breadcrumb.Link href="#compounds">
                                        Home
                                    </Breadcrumb.Link>
                                </Breadcrumb.Item>
                                <Breadcrumb.Separator color="fg.medium" />
                                <Breadcrumb.Item>
                                    <Breadcrumb.CurrentLink color="fg">
                                        Transform Test
                                    </Breadcrumb.CurrentLink>
                                </Breadcrumb.Item>
                            </Breadcrumb.List>
                        </Breadcrumb.Root>

                        <Stat.Root
                            bg="bg.subtle"
                            p="3"
                            rounded="l2"
                        >
                            <Stat.Label color="fg.medium">Transformed</Stat.Label>
                            <Stat.ValueText color="primary">
                                491 / 514
                            </Stat.ValueText>
                            <Stat.Hint color="success">
                                <Stat.UpIndicator /> 95.5%
                            </Stat.Hint>
                        </Stat.Root>

                        <Rating.Root
                            defaultValue={4}
                            p="1"
                        />

                        <SegmentedControl.Root
                            defaultValue="a"
                            p="1"
                        >
                            <SegmentedControl.Indicator />
                            <SegmentedControl.Item
                                px="3"
                                value="a"
                            >
                                A
                            </SegmentedControl.Item>
                            <SegmentedControl.Item
                                px="3"
                                value="b"
                            >
                                B
                            </SegmentedControl.Item>
                        </SegmentedControl.Root>

                        <NumberInput.Root
                            defaultValue={42}
                            p="1"
                        >
                            <NumberInput.Group>
                                <NumberInput.Decrement />
                                <NumberInput.Input bg="bg.surface" />
                                <NumberInput.Increment />
                            </NumberInput.Group>
                        </NumberInput.Root>

                        <PasswordInput.Root p="1">
                            <PasswordInput.Input
                                bg="bg.surface"
                                placeholder="Secret"
                            />
                            <PasswordInput.Toggle p="1" />
                        </PasswordInput.Root>

                        <TimeInput.Root p="1">
                            <TimeInput.AIO bg="bg.surface" />
                        </TimeInput.Root>
                    </HStack>

                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <CheckboxCard.Root p="3">
                            <CheckboxCard.Header p="0">
                                <CheckboxCard.Title color="fg">
                                    CheckboxCard
                                </CheckboxCard.Title>
                                <CheckboxCard.Description color="fg.medium">
                                    Compound card
                                </CheckboxCard.Description>
                            </CheckboxCard.Header>
                            <CheckboxCard.Checkbox />
                        </CheckboxCard.Root>

                        <RadioCard.Root
                            p="3"
                            value="one"
                        >
                            <RadioCard.Header p="0">
                                <RadioCard.Title color="fg">
                                    RadioCard
                                </RadioCard.Title>
                                <RadioCard.Description color="fg.medium">
                                    Compound radio
                                </RadioCard.Description>
                            </RadioCard.Header>
                            <RadioCard.Radio />
                        </RadioCard.Root>

                        <Editable.Root
                            defaultValue="Editable text"
                            p="2"
                        >
                            <Editable.Preview color="fg" />
                            <Editable.Input bg="bg.surface" />
                        </Editable.Root>

                        <EmptyState.Root
                            bg="bg.subtle"
                            p="4"
                            rounded="l2"
                        >
                            <EmptyState.Content gap="2">
                                <EmptyState.Indicator color="primary">
                                    <LuInfo />
                                </EmptyState.Indicator>
                                <EmptyState.Title color="fg">
                                    EmptyState
                                </EmptyState.Title>
                                <EmptyState.Description color="fg.medium">
                                    No items here
                                </EmptyState.Description>
                            </EmptyState.Content>
                        </EmptyState.Root>
                    </HStack>

                    <HStack
                        align="start"
                        gap="4"
                        wrap="wrap"
                    >
                        <Menu.Root>
                            <Menu.Trigger
                                render={
                                    <Button
                                        size="sm"
                                        variant="outline"
                                    />
                                }
                            >
                                Menu
                            </Menu.Trigger>
                            <Menu.Content p="1">
                                <Menu.Item
                                    p="2"
                                    value="a"
                                >
                                    Item A
                                </Menu.Item>
                            </Menu.Content>
                        </Menu.Root>

                        <Modal.Root>
                            <Modal.Trigger
                                render={
                                    <Button
                                        size="sm"
                                        variant="outline"
                                    />
                                }
                            >
                                Modal
                            </Modal.Trigger>
                            <Modal.Overlay />
                            <Modal.Content p="5">
                                <Modal.Header p="0">
                                    <Modal.Title color="fg">Modal</Modal.Title>
                                </Modal.Header>
                                <Modal.Body p="0">Body</Modal.Body>
                                <Modal.Footer p="0">
                                    <Modal.CloseButton />
                                </Modal.Footer>
                            </Modal.Content>
                        </Modal.Root>

                        <Drawer.Root>
                            <Drawer.Trigger
                                render={
                                    <Button
                                        size="sm"
                                        variant="outline"
                                    />
                                }
                            >
                                Drawer
                            </Drawer.Trigger>
                            <Drawer.Overlay />
                            <Drawer.Content p="4">
                                <Drawer.Header p="0">
                                    <Drawer.Title color="fg">Drawer</Drawer.Title>
                                </Drawer.Header>
                                <Drawer.Body p="0">Drawer body</Drawer.Body>
                            </Drawer.Content>
                        </Drawer.Root>

                        <HoverCard.Root>
                            <HoverCard.Trigger
                                render={
                                    <Button
                                        size="sm"
                                        variant="outline"
                                    />
                                }
                            >
                                HoverCard
                            </HoverCard.Trigger>
                            <HoverCard.Content p="3">
                                <HoverCard.Body p="0">Hover content</HoverCard.Body>
                            </HoverCard.Content>
                        </HoverCard.Root>

                        <Button
                            onClick={() => setActionBarOpen((v) => !v)}
                            size="sm"
                            variant="outline"
                        >
                            Toggle ActionBar
                        </Button>
                        <ActionBar.Root
                            onOpenChange={(open) => setActionBarOpen(open)}
                            open={actionBarOpen}
                        >
                            <ActionBar.Content p="2">
                                <ActionBar.SelectionTrigger color="fg">
                                    1 selected
                                </ActionBar.SelectionTrigger>
                                <ActionBar.Separator />
                                <ActionBar.CloseTrigger />
                            </ActionBar.Content>
                        </ActionBar.Root>
                    </HStack>

                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <Select.Root>
                            <Select.Trigger
                                bg="bg.surface"
                                minW="160px"
                            >
                                <Select.Value placeholder="Select..." />
                            </Select.Trigger>
                            <Select.Content p="1">
                                <Select.Item
                                    p="2"
                                    value="one"
                                >
                                    One
                                </Select.Item>
                            </Select.Content>
                        </Select.Root>

                        <ColorPicker.Root defaultValue="#3b82f6">
                            <ColorPicker.Trigger p="1">
                                <ColorPicker.TriggerSwatch />
                                <ColorPicker.TriggerValue color="fg" />
                            </ColorPicker.Trigger>
                            <ColorPicker.Content p="3">
                                <ColorPicker.Body gap="2" />
                            </ColorPicker.Content>
                        </ColorPicker.Root>

                        <DatePicker.Root>
                            <DatePicker.AIO p="1" />
                        </DatePicker.Root>

                        <DateRangePicker.Root>
                            <DateRangePicker.AIO p="1" />
                        </DateRangePicker.Root>
                    </HStack>

                    <Tabs.Root defaultValue="t1">
                        <Tabs.List gap="2">
                            <Tabs.Tab
                                px="3"
                                value="t1"
                            >
                                Tab 1
                            </Tabs.Tab>
                            <Tabs.Tab
                                px="3"
                                value="t2"
                            >
                                Tab 2
                            </Tabs.Tab>
                        </Tabs.List>
                        <Tabs.Panels mt="2">
                            <Tabs.Panel
                                bg="bg.subtle"
                                p="3"
                                value="t1"
                            >
                                Panel 1
                            </Tabs.Panel>
                            <Tabs.Panel
                                bg="bg.subtle"
                                p="3"
                                value="t2"
                            >
                                Panel 2
                            </Tabs.Panel>
                        </Tabs.Panels>
                    </Tabs.Root>

                    <Table.Root p="1">
                        <Table.Table>
                            <Table.Header>
                                <Table.Row>
                                    <Table.ColumnHeader p="2">
                                        Component
                                    </Table.ColumnHeader>
                                    <Table.ColumnHeader p="2">
                                        Status
                                    </Table.ColumnHeader>
                                </Table.Row>
                            </Table.Header>
                            <Table.Body>
                                <Table.Row>
                                    <Table.Cell p="2">Table</Table.Cell>
                                    <Table.Cell
                                        color="success"
                                        p="2"
                                    >
                                        OK
                                    </Table.Cell>
                                </Table.Row>
                            </Table.Body>
                        </Table.Table>
                    </Table.Root>

                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <Snippet.Root p="1">
                            <Snippet.Header p="2">Install</Snippet.Header>
                            <Snippet.Body p="2">bun add @dreamy-ui/react</Snippet.Body>
                        </Snippet.Root>

                        <Fieldset.Root p="2">
                            <Fieldset.Legend color="fg">Fieldset</Fieldset.Legend>
                            <Fieldset.HelperText color="fg.medium">
                                Helper text
                            </Fieldset.HelperText>
                        </Fieldset.Root>

                        <FileUpload.Root p="1">
                            <FileUpload.Dropzone p="4">
                                <FileUpload.DropzoneContent color="fg.medium">
                                    Drop files
                                </FileUpload.DropzoneContent>
                            </FileUpload.Dropzone>
                        </FileUpload.Root>

                        <Stepper.Root
                            count={1}
                            p="1"
                            step={0}
                        >
                            <Stepper.List gap="2">
                                <Stepper.Item index={0}>
                                    <Stepper.Trigger
                                        index={0}
                                        p="1"
                                    >
                                        <Stepper.Indicator index={0}>
                                            <LuCheck />
                                        </Stepper.Indicator>
                                        <Stepper.Title color="fg">
                                            Step 1
                                        </Stepper.Title>
                                    </Stepper.Trigger>
                                </Stepper.Item>
                            </Stepper.List>
                        </Stepper.Root>
                    </HStack>

                    <HStack
                        align="start"
                        gap="6"
                        wrap="wrap"
                    >
                        <Timeline.Root p="2">
                            <Timeline.Item>
                                <Timeline.Indicator bg="primary" />
                                <Timeline.Connector />
                                <Timeline.Content p="1">
                                    <Timeline.Title color="fg">
                                        Fixed transforms
                                    </Timeline.Title>
                                    <Timeline.Description color="fg.medium">
                                        491 / 514 passing
                                    </Timeline.Description>
                                </Timeline.Content>
                            </Timeline.Item>
                        </Timeline.Root>

                        <Tree.Root
                            items={[
                                {
                                    value: "src",
                                    label: "src",
                                    children: [{ value: "index", label: "index.tsx" }]
                                }
                            ]}
                            p="2"
                        />

                        <JsonTreeView.Root
                            data={{ transform: true, passing: 491, total: 514 }}
                            p="2"
                        />

                        <ImageCropper.Root
                            p="2"
                            src="/favicon.svg"
                        >
                            <ImageCropper.Viewport>
                                <ImageCropper.Image alt="Crop" />
                            </ImageCropper.Viewport>
                        </ImageCropper.Root>
                    </HStack>
                </Section>
            </Stack>
        </Box>
    );
}
