import {
    Accordion,
    ActionBar,
    Alert,
    AlertDialog,
    Autocomplete,
    Avatar,
    AvatarGroup,
    Badge,
    Box,
    Breadcrumb,
    Button,
    Calendar,
    Card,
    Checkbox,
    CheckboxCard,
    CheckboxGroup,
    CloseButton,
    ColorPicker,
    Command,
    ContextMenu,
    DarkTheme,
    DatePicker,
    DateRangePicker,
    Divider,
    Link as DreamLink,
    Editable,
    EmptyState,
    Field,
    Fieldset,
    FileUpload,
    Flex,
    type FlexProps,
    Grid,
    GridItem,
    Group,
    HStack,
    Heading,
    type HeadingProps,
    HoverCard,
    Icon,
    IconButton,
    Image,
    ImageCropper,
    Input,
    JsonTreeView,
    Kbd,
    LightTheme,
    List,
    Menu,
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
    TextareaNoAutoSize,
    TimeInput,
    Timeline,
    Tooltip,
    Tree,
    VStack,
    VisuallyHidden,
    VisuallyHiddenInput,
    Wrap
} from "@/ui";
import { Portal, useToast } from "@dreamy-ui/react";
import React, {
    type ComponentType,
    type PropsWithChildren,
    type ReactNode,
    Suspense,
    lazy,
    useEffect,
    useMemo
} from "react";
import * as prodJsxRuntime from "react/jsx-runtime";
import { BiHome, BiSearch } from "react-icons/bi";
import { FaPaypal, FaReact, FaVuejs } from "react-icons/fa";
import { FiCoffee, FiCreditCard } from "react-icons/fi";
import { HiColorSwatch, HiExternalLink, HiOutlineMail } from "react-icons/hi";
import { IoAdd, IoClose } from "react-icons/io5";
import {
    LuAlarmClock,
    LuBanana,
    LuBattery,
    LuBell,
    LuBot,
    LuChartBar,
    LuCheck,
    LuCherry,
    LuChevronDown,
    LuChevronRight,
    LuCitrus,
    LuCopy,
    LuDollarSign,
    LuFileWarning,
    LuHeart,
    LuHouse,
    LuLamp,
    LuLayoutDashboard,
    LuMessageSquare,
    LuPlus,
    LuSearch,
    LuSettings,
    LuShield,
    LuShoppingCart,
    LuTrash,
    LuUser,
    LuWarehouse
} from "react-icons/lu";
import { PiConfetti } from "react-icons/pi";
import { RiNextjsLine } from "react-icons/ri";
import { SiApple, SiReactrouter } from "react-icons/si";
import { Link as RemixLink } from "react-router";
import type { MdxContent } from "~/src/.server/docs";
import { slugifyHeading } from "~/src/functions/string";
import { Link, ReactRouterLink } from "~/src/ui/global/Link";
import {
    ApiTable,
    Callout,
    CodeFigure,
    DocCard,
    DocCardGrid,
    DocTabs,
    MdxBlockquote,
    Step,
    Steps,
    extractReactText
} from "./components/doc-primitives";
import { IntroductionCards } from "./components/introduction-cards";
import { PMTabs } from "./components/pm-tabs";

function LazyFallback() {
    return (
        <Skeleton
            h={20}
            rounded={"md"}
            w={"full"}
        />
    );
}

function wrapLazy(LazyComp: any) {
    return function LazyWrapper(props: any) {
        return (
            <Suspense fallback={<LazyFallback />}>
                <LazyComp {...props} />
            </Suspense>
        );
    };
}

const PlatformSpecificKbd = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/kbds").then((m) => ({ default: m.PlatformSpecificKbd }))
    )
);

const SuccessFlowButton = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/buttons").then((m) => ({ default: m.SuccessFlowButton }))
    )
);
const ErrorFlowButton = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/buttons").then((m) => ({ default: m.ErrorFlowButton }))
    )
);
const StatusWidthButton = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/buttons").then((m) => ({ default: m.StatusWidthButton }))
    )
);

const ControlledMenu = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/menus").then((m) => ({ default: m.ControlledMenu }))
    )
);
const InteractiveMenu = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/menus").then((m) => ({ default: m.InteractiveMenu }))
    )
);
const VariantMenu = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/menus").then((m) => ({ default: m.VariantMenu })))
);
const VariantMenus = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/menus").then((m) => ({ default: m.VariantMenus })))
);

const BasicModal = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/modals").then((m) => ({ default: m.BasicModal })))
);
const PlacementModal = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/modals").then((m) => ({ default: m.PlacementModal }))
    )
);
const ScrollableInsideModal = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/modals").then((m) => ({
            default: m.ScrollableInsideModal
        }))
    )
);
const ScrollableOutsideModal = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/modals").then((m) => ({
            default: m.ScrollableOutsideModal
        }))
    )
);
const SizeModals = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/modals").then((m) => ({ default: m.SizeModals })))
);

const BasicDrawer = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/drawers").then((m) => ({ default: m.BasicDrawer })))
);
const VariantDrawers = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/drawers").then((m) => ({ default: m.VariantDrawers }))
    )
);
const PlacementDrawers = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/drawers").then((m) => ({ default: m.PlacementDrawers }))
    )
);
const SizeDrawers = wrapLazy(
    lazy(() => import("~/src/ui/docs/components/drawers").then((m) => ({ default: m.SizeDrawers })))
);
const ScrollableInsideDrawer = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/drawers").then((m) => ({
            default: m.ScrollableInsideDrawer
        }))
    )
);

const ControlledPopover = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/popovers").then((m) => ({ default: m.ControlledPopover }))
    )
);
const FocusPopover = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/popovers").then((m) => ({ default: m.FocusPopover }))
    )
);
const PlacementPopovers = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/popovers").then((m) => ({ default: m.PlacementPopovers }))
    )
);
const SizePopovers = wrapLazy(
    lazy(() =>
        import("~/src/ui/docs/components/popovers").then((m) => ({ default: m.SizePopovers }))
    )
);

const ControlledTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.ControlledTabs })))
);
const VariantTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.VariantTabs })))
);
const SizeTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.SizeTabs })))
);

const ControlledAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.ControlledAccordion })))
);

const ControlledHoverCard = wrapLazy(
    lazy(() => import("./components/hover-cards").then((m) => ({ default: m.ControlledHoverCard })))
);

const ControlledStepper = wrapLazy(
    lazy(() => import("./components/steppers").then((m) => ({ default: m.ControlledStepper })))
);
const StepperWithIcons = wrapLazy(
    lazy(() => import("./components/steppers").then((m) => ({ default: m.StepperWithIcons })))
);
const StepperWithColors = wrapLazy(
    lazy(() => import("./components/steppers").then((m) => ({ default: m.StepperWithColors })))
);

const ActionBarMultiple = wrapLazy(
    lazy(() => import("./components/action-bars").then((m) => ({ default: m.ActionBarMultiple })))
);
const ActionBarSizes = wrapLazy(
    lazy(() => import("./components/action-bars").then((m) => ({ default: m.ActionBarSizes })))
);
const ActionBarTable = wrapLazy(
    lazy(() => import("./components/action-bars").then((m) => ({ default: m.ActionBarTable })))
);
const ActionBarWithClose = wrapLazy(
    lazy(() => import("./components/action-bars").then((m) => ({ default: m.ActionBarWithClose })))
);
const ControlledActionBar = wrapLazy(
    lazy(() => import("./components/action-bars").then((m) => ({ default: m.ControlledActionBar })))
);

const AsyncAutocomplete = wrapLazy(
    lazy(() => import("./components/autocompletes").then((m) => ({ default: m.AsyncAutocomplete })))
);
const AsyncSearchAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.AsyncSearchAutocomplete }))
    )
);
const AutocompleteWithIcon = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.AutocompleteWithIcon }))
    )
);
const ControlledAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.ControlledAutocomplete }))
    )
);
const VirtualAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.VirtualAutocomplete }))
    )
);

const BarChartExample = wrapLazy(
    lazy(() => import("./components/charts").then((m) => ({ default: m.BarChartExample })))
);
const LineChartExample = wrapLazy(
    lazy(() => import("./components/charts").then((m) => ({ default: m.LineChartExample })))
);
const PieChartExample = wrapLazy(
    lazy(() => import("./components/charts").then((m) => ({ default: m.PieChartExample })))
);

const CheckboxCardGroupControl = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.CheckboxCardGroupControl }))
    )
);
const CheckboxGroupControl = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.CheckboxGroupControl })))
);
const ControlledCheckbox = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.ControlledCheckbox })))
);
const ControlledCheckboxCard = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.ControlledCheckboxCard }))
    )
);

const ControlledDatePicker = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.ControlledDatePicker }))
    )
);
const DatePickerWithFooter = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.DatePickerWithFooter }))
    )
);

const ControlledEditable = wrapLazy(
    lazy(() => import("./components/editables").then((m) => ({ default: m.ControlledEditable })))
);
const FinalFocusRefEditable = wrapLazy(
    lazy(() => import("./components/editables").then((m) => ({ default: m.FinalFocusRefEditable })))
);
const StartWithEditViewEditable = wrapLazy(
    lazy(() =>
        import("./components/editables").then((m) => ({ default: m.StartWithEditViewEditable }))
    )
);

const FileUploadCustomList = wrapLazy(
    lazy(() =>
        import("./components/file-uploads").then((m) => ({ default: m.FileUploadCustomList }))
    )
);

const UseActionKey = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseActionKey })))
);
const UseCanUseDOM = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseCanUseDOM })))
);
const UseClipboard = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseClipboard })))
);
const UseColorMode = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseColorMode })))
);
const UseControllable = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseControllable })))
);
const UseControllableModal = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseControllableModal })))
);
const UseEventListener = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseEventListener })))
);
const UseReducedMotion = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseReducedMotion })))
);
const UseUpdateEffect = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseUpdateEffect })))
);
const UseControllableState = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseControllableState })))
);
const UseSteps = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseSteps })))
);
const UseFocusRing = wrapLazy(
    lazy(() => import("./components/hooks").then((m) => ({ default: m.UseFocusRing })))
);

const ControlledPinInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.ControlledPinInput })))
);

const ControlledTimeInput = wrapLazy(
    lazy(() =>
        import("./components/time-inputs").then((m) => ({ default: m.ControlledTimeInput }))
    )
);

const LinkButton = wrapLazy(
    lazy(() => import("./components/others").then((m) => ({ default: m.LinkButton })))
);
const BouncySwitchDemo = wrapLazy(
    lazy(() => import("./components/others").then((m) => ({ default: m.BouncySwitchDemo })))
);

const ControlledPagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.ControlledPagination }))
    )
);
const CustomItemPagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.CustomItemPagination }))
    )
);

const ControlledRadioCards = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.ControlledRadioCards })))
);
const ControlledRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.ControlledRadios })))
);

const ControlledRangeSlider = wrapLazy(
    lazy(() =>
        import("./components/range-sliders").then((m) => ({ default: m.ControlledRangeSlider }))
    )
);
const MaxMinRangeSlider = wrapLazy(
    lazy(() => import("./components/range-sliders").then((m) => ({ default: m.MaxMinRangeSlider })))
);
const PriceRangeSlider = wrapLazy(
    lazy(() => import("./components/range-sliders").then((m) => ({ default: m.PriceRangeSlider })))
);
const MultipleThumbsSlider = wrapLazy(
    lazy(() =>
        import("./components/range-sliders").then((m) => ({ default: m.MultipleThumbsSlider }))
    )
);
const MinStepsRangeSlider = wrapLazy(
    lazy(() =>
        import("./components/range-sliders").then((m) => ({ default: m.MinStepsRangeSlider }))
    )
);
const CommitRangeSlider = wrapLazy(
    lazy(() => import("./components/range-sliders").then((m) => ({ default: m.CommitRangeSlider })))
);
const ControllerRangeSlider = wrapLazy(
    lazy(() =>
        import("./components/range-sliders").then((m) => ({ default: m.ControllerRangeSlider }))
    )
);
const FormRangeSlider = wrapLazy(
    lazy(() => import("./components/range-sliders").then((m) => ({ default: m.FormRangeSlider })))
);
const CustomRenderingRangeSlider = wrapLazy(
    lazy(() =>
        import("./components/range-sliders").then((m) => ({
            default: m.CustomRenderingRangeSlider
        }))
    )
);

const AsyncSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.AsyncSelect })))
);
const ControlledSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.ControlledSelect })))
);
const ItemsSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.ItemsSelect })))
);
const SelectInModal = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.SelectInModal })))
);

const ControlledSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.ControlledSlider })))
);
const MaxMinSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.MaxMinSlider })))
);
const FieldSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.FieldSlider })))
);
const DisabledSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.DisabledSlider })))
);
const ReadOnlySlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.ReadOnlySlider })))
);
const StepAndBoundsSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.StepAndBoundsSlider })))
);
const LargeStepSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.LargeStepSlider })))
);
const FormatAndLocaleSliders = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.FormatAndLocaleSliders })))
);
const CommitSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.CommitSlider })))
);
const ControllerSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.ControllerSlider })))
);
const FormSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.FormSlider })))
);
const VerticalSliders = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.VerticalSliders })))
);
const CustomRenderingSlider = wrapLazy(
    lazy(() => import("./components/sliders").then((m) => ({ default: m.CustomRenderingSlider })))
);

const ControlledSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.ControlledSwitch })))
);
const DescriptionSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.DescriptionSwitch })))
);
const ChoiceCardSwitches = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.ChoiceCardSwitches })))
);
const DisabledAndReadOnlySwitches = wrapLazy(
    lazy(() =>
        import("./components/switches").then((m) => ({ default: m.DisabledAndReadOnlySwitches }))
    )
);
const FormSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.FormSwitch })))
);
const ValidationSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.ValidationSwitch })))
);
const AsyncSaveSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.AsyncSaveSwitch })))
);
const CustomThumbSwitch = wrapLazy(
    lazy(() => import("./components/switches").then((m) => ({ default: m.CustomThumbSwitch })))
);

const InteractiveProgress = wrapLazy(
    lazy(() => import("./components/progresses").then((m) => ({ default: m.InteractiveProgress })))
);
const FormatAndLocaleProgress = wrapLazy(
    lazy(() =>
        import("./components/progresses").then((m) => ({ default: m.FormatAndLocaleProgress }))
    )
);
const ValueLabelProgress = wrapLazy(
    lazy(() => import("./components/progresses").then((m) => ({ default: m.ValueLabelProgress })))
);
const InteractiveProgressCircular = wrapLazy(
    lazy(() =>
        import("./components/progresses").then((m) => ({ default: m.InteractiveProgressCircular }))
    )
);
const FormatAndLocaleProgressCircular = wrapLazy(
    lazy(() =>
        import("./components/progresses").then((m) => ({
            default: m.FormatAndLocaleProgressCircular
        }))
    )
);
const ValueLabelProgressCircular = wrapLazy(
    lazy(() =>
        import("./components/progresses").then((m) => ({ default: m.ValueLabelProgressCircular }))
    )
);

const UpdateToast = wrapLazy(
    lazy(() => import("./components/toasts").then((m) => ({ default: m.UpdateToast })))
);

const Collapsed = wrapLazy(
    lazy(() => import("./components/transitions").then((m) => ({ default: m.Collapsed })))
);
const Scaled = wrapLazy(
    lazy(() => import("./components/transitions").then((m) => ({ default: m.Scaled })))
);
const TextCollapsed = wrapLazy(
    lazy(() => import("./components/transitions").then((m) => ({ default: m.TextCollapsed })))
);

const StationAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.StationAutocomplete }))
    )
);

const PackageManagerSnippet = wrapLazy(
    lazy(() => import("./components/snippets").then((m) => ({ default: m.PackageManagerSnippet })))
);

const CustomCopySnippet = wrapLazy(
    lazy(() => import("./components/snippets").then((m) => ({ default: m.CustomCopySnippet })))
);

const TokenBreakpoints = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenBreakpoints })))
);
const TokenColors = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenColors })))
);
const TokenSemanticColors = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenSemanticColors })))
);
const TokenSpacings = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenSpacings })))
);
const TokenRadii = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenRadii })))
);
const TokenShadows = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenShadows })))
);
const TokenSizings = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenSizings })))
);
const TokenFonts = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenFonts })))
);
const TokenFontSizes = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenFontSizes })))
);
const TokenFontWeights = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenFontWeights })))
);
const TokenLetterSpacings = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenLetterSpacings })))
);
const TokenLineHeights = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenLineHeights })))
);
const TokenKeyframes = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenKeyframes })))
);
const TokenBlurs = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenBlurs })))
);
const TokenDurations = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenDurations })))
);
const TokenEasings = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenEasings })))
);
const TokenZIndex = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenZIndex })))
);
const TokenAspectRatios = wrapLazy(
    lazy(() => import("./components/token-docs").then((m) => ({ default: m.TokenAspectRatios })))
);

// Batch 2 demos
const FieldSelectControl = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.FieldSelectControl })))
);
const CustomFieldControl = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.CustomFieldControl })))
);
const ValidationField = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.ValidationField })))
);
const ExternalErrorField = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.ExternalErrorField })))
);
const CharacterCountField = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.CharacterCountField })))
);
const FieldSetBasic = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.FieldSetBasic })))
);
const DisabledFieldSet = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.DisabledFieldSet })))
);
const FieldSetCheckboxGroup = wrapLazy(
    lazy(() => import("./components/fields").then((m) => ({ default: m.FieldSetCheckboxGroup })))
);

const ClearableInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.ClearableInput })))
);
const DisabledAndReadOnlyInputs = wrapLazy(
    lazy(() =>
        import("./components/inputs").then((m) => ({ default: m.DisabledAndReadOnlyInputs }))
    )
);
const ValidationInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.ValidationInput })))
);
const ControlledInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.ControlledInput })))
);
const FilteredInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.FilteredInput })))
);
const ControllerInput = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.ControllerInput })))
);
const InputPasswordDemo = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PasswordInput })))
);
const InputNumberDemo = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.NumberInput })))
);
const ControlledNumberInput = wrapLazy(
    lazy(() =>
        import("./components/number-inputs").then((m) => ({ default: m.ControlledNumberInput }))
    )
);
const NumberInputScrubDemo = wrapLazy(
    lazy(() =>
        import("./components/number-inputs").then((m) => ({ default: m.NumberInputScrubDemo }))
    )
);
const NumberInputControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/number-inputs").then((m) => ({
            default: m.NumberInputControllerDemo
        }))
    )
);
const NumberInputFormDemo = wrapLazy(
    lazy(() =>
        import("./components/number-inputs").then((m) => ({ default: m.NumberInputFormDemo }))
    )
);
const ControlledPasswordInput = wrapLazy(
    lazy(() =>
        import("./components/password-inputs").then((m) => ({ default: m.ControlledPasswordInput }))
    )
);
const PasswordChecklistDemo = wrapLazy(
    lazy(() =>
        import("./components/password-inputs").then((m) => ({ default: m.PasswordChecklistDemo }))
    )
);
const PasswordCapsLockDemo = wrapLazy(
    lazy(() =>
        import("./components/password-inputs").then((m) => ({ default: m.PasswordCapsLockDemo }))
    )
);
const PasswordControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/password-inputs").then((m) => ({ default: m.PasswordControllerDemo }))
    )
);
const PasswordFormDemo = wrapLazy(
    lazy(() =>
        import("./components/password-inputs").then((m) => ({ default: m.PasswordFormDemo }))
    )
);
const SizesRating = wrapLazy(
    lazy(() => import("./components/ratings").then((m) => ({ default: m.SizesRating })))
);
const SchemesRating = wrapLazy(
    lazy(() => import("./components/ratings").then((m) => ({ default: m.SchemesRating })))
);
const CustomIconRating = wrapLazy(
    lazy(() => import("./components/ratings").then((m) => ({ default: m.CustomIconRating })))
);
const ControlledRating = wrapLazy(
    lazy(() => import("./components/ratings").then((m) => ({ default: m.ControlledRating })))
);
const FormRating = wrapLazy(
    lazy(() => import("./components/ratings").then((m) => ({ default: m.FormRating })))
);
const VariantsSegmentedControl = wrapLazy(
    lazy(() =>
        import("./components/segmented-controls").then((m) => ({
            default: m.VariantsSegmentedControl
        }))
    )
);
const SizesSegmentedControl = wrapLazy(
    lazy(() =>
        import("./components/segmented-controls").then((m) => ({
            default: m.SizesSegmentedControl
        }))
    )
);
const IconsSegmentedControl = wrapLazy(
    lazy(() =>
        import("./components/segmented-controls").then((m) => ({
            default: m.IconsSegmentedControl
        }))
    )
);
const ControlledSegmentedControl = wrapLazy(
    lazy(() =>
        import("./components/segmented-controls").then((m) => ({
            default: m.ControlledSegmentedControl
        }))
    )
);
const FormSegmentedControl = wrapLazy(
    lazy(() =>
        import("./components/segmented-controls").then((m) => ({
            default: m.FormSegmentedControl
        }))
    )
);
const BasicAlertDialog = wrapLazy(
    lazy(() => import("./components/alert-dialogs").then((m) => ({ default: m.BasicAlertDialog })))
);
const DestructiveAlertDialog = wrapLazy(
    lazy(() =>
        import("./components/alert-dialogs").then((m) => ({ default: m.DestructiveAlertDialog }))
    )
);
const ControlledAlertDialog = wrapLazy(
    lazy(() =>
        import("./components/alert-dialogs").then((m) => ({ default: m.ControlledAlertDialog }))
    )
);
const AsyncAlertDialog = wrapLazy(
    lazy(() => import("./components/alert-dialogs").then((m) => ({ default: m.AsyncAlertDialog })))
);
const ConfirmAlertDialog = wrapLazy(
    lazy(() =>
        import("./components/alert-dialogs").then((m) => ({ default: m.ConfirmAlertDialog }))
    )
);
const ShortcutAlertDialog = wrapLazy(
    lazy(() =>
        import("./components/alert-dialogs").then((m) => ({ default: m.ShortcutAlertDialog }))
    )
);
const BasicCommand = wrapLazy(
    lazy(() => import("./components/commands").then((m) => ({ default: m.BasicCommand })))
);
const DialogCommand = wrapLazy(
    lazy(() => import("./components/commands").then((m) => ({ default: m.DialogCommand })))
);
const SizesCommand = wrapLazy(
    lazy(() => import("./components/commands").then((m) => ({ default: m.SizesCommand })))
);
const PagesCommand = wrapLazy(
    lazy(() => import("./components/commands").then((m) => ({ default: m.PagesCommand })))
);
const LoadingCommand = wrapLazy(
    lazy(() => import("./components/commands").then((m) => ({ default: m.LoadingCommand })))
);
const BasicColorPickerDemo = wrapLazy(
    lazy(() =>
        import("./components/color-pickers").then((m) => ({ default: m.BasicColorPickerDemo }))
    )
);
const InlineColorPickerDemo = wrapLazy(
    lazy(() =>
        import("./components/color-pickers").then((m) => ({ default: m.InlineColorPickerDemo }))
    )
);
const WheelToggleColorPickerDemo = wrapLazy(
    lazy(() =>
        import("./components/color-pickers").then((m) => ({
            default: m.WheelToggleColorPickerDemo
        }))
    )
);
const FullColorPickerDemo = wrapLazy(
    lazy(() =>
        import("./components/color-pickers").then((m) => ({ default: m.FullColorPickerDemo }))
    )
);
const ControlledColorPickerDemo = wrapLazy(
    lazy(() =>
        import("./components/color-pickers").then((m) => ({
            default: m.ControlledColorPickerDemo
        }))
    )
);
const BasicImageCropperDemo = wrapLazy(
    lazy(() =>
        import("./components/image-croppers").then((m) => ({ default: m.BasicImageCropperDemo }))
    )
);
const AspectRatioImageCropperDemo = wrapLazy(
    lazy(() =>
        import("./components/image-croppers").then((m) => ({
            default: m.AspectRatioImageCropperDemo
        }))
    )
);
const AvatarFrameCropperDemo = wrapLazy(
    lazy(() =>
        import("./components/image-croppers").then((m) => ({ default: m.AvatarFrameCropperDemo }))
    )
);
const TimelineWithController = wrapLazy(
    lazy(() =>
        import("./components/timelines").then((m) => ({ default: m.TimelineWithController }))
    )
);
const TimelineFeedDemo = wrapLazy(
    lazy(() => import("./components/timelines").then((m) => ({ default: m.TimelineFeedDemo })))
);
const BasicTreeDemo = wrapLazy(
    lazy(() => import("./components/trees").then((m) => ({ default: m.BasicTreeDemo })))
);
const CheckableTreeDemo = wrapLazy(
    lazy(() => import("./components/trees").then((m) => ({ default: m.CheckableTreeDemo })))
);
const ControlledTreeDemo = wrapLazy(
    lazy(() => import("./components/trees").then((m) => ({ default: m.ControlledTreeDemo })))
);
const BasicJsonTreeDemo = wrapLazy(
    lazy(() =>
        import("./components/json-tree-views").then((m) => ({ default: m.BasicJsonTreeDemo }))
    )
);
const RichTypesJsonTreeDemo = wrapLazy(
    lazy(() =>
        import("./components/json-tree-views").then((m) => ({ default: m.RichTypesJsonTreeDemo }))
    )
);
const ControlledJsonTreeDemo = wrapLazy(
    lazy(() =>
        import("./components/json-tree-views").then((m) => ({ default: m.ControlledJsonTreeDemo }))
    )
);
const NumberInputChevrons = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.NumberInputChevrons })))
);
const PinInputPattern = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputPattern })))
);
const PinInputValidation = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputValidation })))
);
const PinInputCommit = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputCommit })))
);
const PinInputForm = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputForm })))
);
const PinInputController = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputController })))
);
const PinInputCustomSlot = wrapLazy(
    lazy(() => import("./components/inputs").then((m) => ({ default: m.PinInputCustomSlot })))
);

const AutoResizeTextarea = wrapLazy(
    lazy(() => import("./components/textareas").then((m) => ({ default: m.AutoResizeTextarea })))
);
const ControlledTextarea = wrapLazy(
    lazy(() => import("./components/textareas").then((m) => ({ default: m.ControlledTextarea })))
);
const FormControllerTextarea = wrapLazy(
    lazy(() =>
        import("./components/textareas").then((m) => ({ default: m.FormControllerTextarea }))
    )
);
const DisabledAndInvalidTextarea = wrapLazy(
    lazy(() =>
        import("./components/textareas").then((m) => ({ default: m.DisabledAndInvalidTextarea }))
    )
);
const SubmitShortcutTextarea = wrapLazy(
    lazy(() =>
        import("./components/textareas").then((m) => ({ default: m.SubmitShortcutTextarea }))
    )
);

const DescriptionCheckbox = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.DescriptionCheckbox })))
);
const DisabledAndReadOnlyCheckbox = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.DisabledAndReadOnlyCheckbox }))
    )
);
const IndeterminateCheckbox = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.IndeterminateCheckbox }))
    )
);
const ControllerCheckbox = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.ControllerCheckbox })))
);
const FormCheckbox = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.FormCheckbox })))
);
const ParentCheckboxGroup = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.ParentCheckboxGroup })))
);
const DisabledCheckboxGroup = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.DisabledCheckboxGroup }))
    )
);
const ControllerCheckboxGroup = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.ControllerCheckboxGroup }))
    )
);
const FormCheckboxGroup = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.FormCheckboxGroup })))
);
const CustomRenderCheckbox = wrapLazy(
    lazy(() => import("./components/checkboxes").then((m) => ({ default: m.CustomRenderCheckbox })))
);
const CheckboxCardDisabledAndReadOnly = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({
            default: m.CheckboxCardDisabledAndReadOnly
        }))
    )
);
const CheckboxCardIndeterminate = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.CheckboxCardIndeterminate }))
    )
);
const CheckboxCardController = wrapLazy(
    lazy(() =>
        import("./components/checkboxes").then((m) => ({ default: m.CheckboxCardController }))
    )
);

// Batch 3 demos
const DescriptionRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.DescriptionRadios })))
);
const FieldsetLegendRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.FieldsetLegendRadios })))
);
const DisabledReadOnlyRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.DisabledReadOnlyRadios })))
);
const ControllerRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.ControllerRadios })))
);
const FormRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.FormRadios })))
);
const ValidationRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.ValidationRadios })))
);
const CustomRenderRadios = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.CustomRenderRadios })))
);
const DisabledReadOnlyRadioCards = wrapLazy(
    lazy(() =>
        import("./components/radioes").then((m) => ({ default: m.DisabledReadOnlyRadioCards }))
    )
);
const FormRadioCards = wrapLazy(
    lazy(() => import("./components/radioes").then((m) => ({ default: m.FormRadioCards })))
);

const GroupedSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.GroupedSelect })))
);
const IconsSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.IconsSelect })))
);
const SearchGroupsSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.SearchGroupsSelect })))
);
const SelectAllSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.SelectAllSelect })))
);
const AsyncSearchSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.AsyncSearchSelect })))
);
const DisabledReadOnlySelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.DisabledReadOnlySelect })))
);
const ValidationFormSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.ValidationFormSelect })))
);
const ControllerSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.ControllerSelect })))
);
const SheetPresentationSelect = wrapLazy(
    lazy(() => import("./components/selects").then((m) => ({ default: m.SheetPresentationSelect })))
);

const GroupedAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.GroupedAutocomplete }))
    )
);
const IconsAutocomplete = wrapLazy(
    lazy(() => import("./components/autocompletes").then((m) => ({ default: m.IconsAutocomplete })))
);
const MultipleChipsAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.MultipleChipsAutocomplete }))
    )
);
const CreateOptionAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.CreateOptionAutocomplete }))
    )
);
const CustomValueAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.CustomValueAutocomplete }))
    )
);
const ControllerAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({ default: m.ControllerAutocomplete }))
    )
);
const ValidationFormAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({
            default: m.ValidationFormAutocomplete
        }))
    )
);
const SheetPresentationAutocomplete = wrapLazy(
    lazy(() =>
        import("./components/autocompletes").then((m) => ({
            default: m.SheetPresentationAutocomplete
        }))
    )
);

const FileUploadButton = wrapLazy(
    lazy(() => import("./components/file-uploads").then((m) => ({ default: m.FileUploadButton })))
);
const FileUploadValidation = wrapLazy(
    lazy(() =>
        import("./components/file-uploads").then((m) => ({ default: m.FileUploadValidation }))
    )
);
const FileUploadAttachments = wrapLazy(
    lazy(() =>
        import("./components/file-uploads").then((m) => ({ default: m.FileUploadAttachments }))
    )
);
const FileUploadExternalController = wrapLazy(
    lazy(() =>
        import("./components/file-uploads").then((m) => ({
            default: m.FileUploadExternalController
        }))
    )
);
const FileUploadFormField = wrapLazy(
    lazy(() =>
        import("./components/file-uploads").then((m) => ({ default: m.FileUploadFormField }))
    )
);

// Batch 4 demos
const ControlledCalendar = wrapLazy(
    lazy(() => import("./components/calendars").then((m) => ({ default: m.ControlledCalendar })))
);
const RangeCalendarDemo = wrapLazy(
    lazy(() => import("./components/calendars").then((m) => ({ default: m.RangeCalendarDemo })))
);
const MultipleCalendarDemo = wrapLazy(
    lazy(() => import("./components/calendars").then((m) => ({ default: m.MultipleCalendarDemo })))
);
const MonthYearSelectCalendar = wrapLazy(
    lazy(() =>
        import("./components/calendars").then((m) => ({ default: m.MonthYearSelectCalendar }))
    )
);
const UnavailableCalendarDemo = wrapLazy(
    lazy(() =>
        import("./components/calendars").then((m) => ({ default: m.UnavailableCalendarDemo }))
    )
);
const CustomDaysCalendar = wrapLazy(
    lazy(() => import("./components/calendars").then((m) => ({ default: m.CustomDaysCalendar })))
);
const CalendarControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/calendars").then((m) => ({ default: m.CalendarControllerDemo }))
    )
);
const UnavailableDatesPicker = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.UnavailableDatesPicker }))
    )
);
const TwoMonthsDatePicker = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.TwoMonthsDatePicker }))
    )
);
const MonthYearSelectDatePicker = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.MonthYearSelectDatePicker }))
    )
);
const CustomDaysDatePicker = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.CustomDaysDatePicker }))
    )
);
const DatePickerPresetsAndClear = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.DatePickerPresetsAndClear }))
    )
);
const DatePickerControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/date-pickers").then((m) => ({ default: m.DatePickerControllerDemo }))
    )
);
const DatePickerFormDemo = wrapLazy(
    lazy(() => import("./components/date-pickers").then((m) => ({ default: m.DatePickerFormDemo })))
);

const ControlledDateRangePicker = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.ControlledDateRangePicker
        }))
    )
);
const TwoMonthsDateRangePicker = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.TwoMonthsDateRangePicker
        }))
    )
);
const DateRangePickerWithPresets = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerWithPresets
        }))
    )
);
const DateRangePickerLimits = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerLimits
        }))
    )
);
const DateRangePickerWithFooter = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerWithFooter
        }))
    )
);
const DateRangePickerDismissible = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerDismissible
        }))
    )
);
const DateRangePickerMonthYearSelect = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerMonthYearSelect
        }))
    )
);
const DateRangePickerControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerControllerDemo
        }))
    )
);
const DateRangePickerFormDemo = wrapLazy(
    lazy(() =>
        import("./components/date-range-pickers").then((m) => ({
            default: m.DateRangePickerFormDemo
        }))
    )
);

const TimeInputEventsAndCancel = wrapLazy(
    lazy(() =>
        import("./components/time-inputs").then((m) => ({ default: m.TimeInputEventsAndCancel }))
    )
);
const TimeInputControllerDemo = wrapLazy(
    lazy(() =>
        import("./components/time-inputs").then((m) => ({ default: m.TimeInputControllerDemo }))
    )
);
const TimeInputFormDemo = wrapLazy(
    lazy(() => import("./components/time-inputs").then((m) => ({ default: m.TimeInputFormDemo })))
);
const TimeInputCustomSegments = wrapLazy(
    lazy(() =>
        import("./components/time-inputs").then((m) => ({ default: m.TimeInputCustomSegments }))
    )
);

// Batch 5 demos
const DialogFormModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.DialogFormModal })))
);
const ControlledEventsModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.ControlledEventsModal })))
);
const ShortcutModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.ShortcutModal })))
);
const ModalModesModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.ModalModesModal })))
);
const InlineFrameModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.InlineFrameModal })))
);
const DirtyFormModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.DirtyFormModal })))
);
const NestedModals = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.NestedModals })))
);
const MenuToModalDemo = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.MenuToModalDemo })))
);
const ControllerPayloadModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.ControllerPayloadModal })))
);
const SheetModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.SheetModal })))
);
const AsyncCloseModal = wrapLazy(
    lazy(() => import("./components/modals").then((m) => ({ default: m.AsyncCloseModal })))
);

const SnapPointsDrawer = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.SnapPointsDrawer })))
);
const ControlledSnapDrawer = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.ControlledSnapDrawer })))
);
const NonDismissibleDrawer = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.NonDismissibleDrawer })))
);
const NonModalMapDrawer = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.NonModalMapDrawer })))
);
const NestedDrawers = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.NestedDrawers })))
);
const OutletDrawer = wrapLazy(
    lazy(() => import("./components/drawers").then((m) => ({ default: m.OutletDrawer })))
);
const ActionSheetControllerDrawer = wrapLazy(
    lazy(() =>
        import("./components/drawers").then((m) => ({ default: m.ActionSheetControllerDrawer }))
    )
);

const PopoverFormDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.PopoverFormDemo })))
);
const DraftPopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.DraftPopoverDemo })))
);
const AnchorPopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.AnchorPopoverDemo })))
);
const ModalModesPopover = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.ModalModesPopover })))
);
const HoverPopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.HoverPopoverDemo })))
);
const ShortcutPopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.ShortcutPopoverDemo })))
);
const ControllerPayloadPopover = wrapLazy(
    lazy(() =>
        import("./components/popovers").then((m) => ({ default: m.ControllerPayloadPopover }))
    )
);
const SheetPopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.SheetPopoverDemo })))
);
const InlinePopoverDemo = wrapLazy(
    lazy(() => import("./components/popovers").then((m) => ({ default: m.InlinePopoverDemo })))
);

const CompoundShortcutTooltip = wrapLazy(
    lazy(() =>
        import("./components/tooltips").then((m) => ({ default: m.CompoundShortcutTooltip }))
    )
);
const SharedControllerTooltip = wrapLazy(
    lazy(() =>
        import("./components/tooltips").then((m) => ({ default: m.SharedControllerTooltip }))
    )
);
const AnchorTooltip = wrapLazy(
    lazy(() => import("./components/tooltips").then((m) => ({ default: m.AnchorTooltip })))
);
const DisabledButtonTooltip = wrapLazy(
    lazy(() => import("./components/tooltips").then((m) => ({ default: m.DisabledButtonTooltip })))
);
const KeepOpenCopyTooltip = wrapLazy(
    lazy(() => import("./components/tooltips").then((m) => ({ default: m.KeepOpenCopyTooltip })))
);
const TruncatedTextTooltip = wrapLazy(
    lazy(() => import("./components/tooltips").then((m) => ({ default: m.TruncatedTextTooltip })))
);
const ControlledTooltipDemo = wrapLazy(
    lazy(() => import("./components/tooltips").then((m) => ({ default: m.ControlledTooltipDemo })))
);
const CustomRenderTooltipDemo = wrapLazy(
    lazy(() =>
        import("./components/tooltips").then((m) => ({ default: m.CustomRenderTooltipDemo }))
    )
);

const HrefLinkHoverCard = wrapLazy(
    lazy(() => import("./components/hover-cards").then((m) => ({ default: m.HrefLinkHoverCard })))
);
const SharedControllerHoverCard = wrapLazy(
    lazy(() =>
        import("./components/hover-cards").then((m) => ({ default: m.SharedControllerHoverCard }))
    )
);
const CustomRenderHoverCard = wrapLazy(
    lazy(() =>
        import("./components/hover-cards").then((m) => ({ default: m.CustomRenderHoverCard }))
    )
);
const ControlledEventsHoverCard = wrapLazy(
    lazy(() =>
        import("./components/hover-cards").then((m) => ({ default: m.ControlledEventsHoverCard }))
    )
);

const IconsAndShortcutsMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.IconsAndShortcutsMenu })))
);
const CheckboxMenuDemo = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.CheckboxMenuDemo })))
);
const RadioGroupMenuDemo = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.RadioGroupMenuDemo })))
);
const SubmenuCompositionMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.SubmenuCompositionMenu })))
);
const ContextMenuDemo = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.ContextMenuDemo })))
);
const DisabledItemsMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.DisabledItemsMenu })))
);
const AsyncPendingMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.AsyncPendingMenu })))
);
const SheetPresentationMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.SheetPresentationMenu })))
);
const SharedControllerMenu = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.SharedControllerMenu })))
);
const DataMenuDemo = wrapLazy(
    lazy(() => import("./components/menus").then((m) => ({ default: m.DataMenuDemo })))
);

const BaseContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.BaseContextMenuDemo }))
    )
);
const VariantsContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.VariantsContextMenuDemo }))
    )
);
const SizesContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.SizesContextMenuDemo }))
    )
);
const RichContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.RichContextMenuDemo }))
    )
);
const DisabledContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.DisabledContextMenuDemo }))
    )
);
const SharedControllerContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({
            default: m.SharedControllerContextMenuDemo
        }))
    )
);
const DataContextMenuDemo = wrapLazy(
    lazy(() =>
        import("./components/context-menus").then((m) => ({ default: m.DataContextMenuDemo }))
    )
);

// Batch 6 demos
const DisabledAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.DisabledAccordion })))
);
const CollapsibleAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.CollapsibleAccordion })))
);
const KeepMountedAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.KeepMountedAccordion })))
);
const FindInPageAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.FindInPageAccordion })))
);
const ControllerAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.ControllerAccordion })))
);
const NestedAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.NestedAccordion })))
);
const SearchAccordion = wrapLazy(
    lazy(() => import("./components/accordions").then((m) => ({ default: m.SearchAccordion })))
);
const CustomRenderAccordion = wrapLazy(
    lazy(() =>
        import("./components/accordions").then((m) => ({ default: m.CustomRenderAccordion }))
    )
);

const DisabledTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.DisabledTabs })))
);
const IconsAndLinksTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.IconsAndLinksTabs })))
);
const ManualActivationTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.ManualActivationTabs })))
);
const LoopFalseTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.LoopFalseTabs })))
);
const FindInPageTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.FindInPageTabs })))
);
const ControllerTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.ControllerTabs })))
);
const CustomRenderTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.CustomRenderTabs })))
);
const KeepMountedDraftTabs = wrapLazy(
    lazy(() => import("./components/Tabs").then((m) => ({ default: m.KeepMountedDraftTabs })))
);

const BasicLoggedPagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.BasicLoggedPagination }))
    )
);
const TotalAndPageSizePagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.TotalAndPageSizePagination }))
    )
);
const LinksPagination = wrapLazy(
    lazy(() => import("./components/paginations").then((m) => ({ default: m.LinksPagination })))
);
const DisabledPagination = wrapLazy(
    lazy(() => import("./components/paginations").then((m) => ({ default: m.DisabledPagination })))
);
const ControllerPagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.ControllerPagination }))
    )
);
const CustomRenderPagination = wrapLazy(
    lazy(() =>
        import("./components/paginations").then((m) => ({ default: m.CustomRenderPagination }))
    )
);
const PaginationRangeDots = wrapLazy(
    lazy(() => import("./components/paginations").then((m) => ({ default: m.PaginationRangeDots })))
);

const ActionCancelToast = wrapLazy(
    lazy(() => import("./components/toasts").then((m) => ({ default: m.ActionCancelToast })))
);
const LinkActionToast = wrapLazy(
    lazy(() => import("./components/toasts").then((m) => ({ default: m.LinkActionToast })))
);
const PromiseToast = wrapLazy(
    lazy(() => import("./components/toasts").then((m) => ({ default: m.PromiseToast })))
);
const NonDismissibleToast = wrapLazy(
    lazy(() => import("./components/toasts").then((m) => ({ default: m.NonDismissibleToast })))
);
const IdUpdateAndDismissAllToast = wrapLazy(
    lazy(() =>
        import("./components/toasts").then((m) => ({ default: m.IdUpdateAndDismissAllToast }))
    )
);

const BasicLoggedButton = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.BasicLoggedButton })))
);
const PendingButton = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.PendingButton })))
);
const ErrorHandlingButton = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.ErrorHandlingButton })))
);
const FocusableDisabledButton = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.FocusableDisabledButton })))
);
const FormButtons = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.FormButtons })))
);
const DisabledFieldsetButton = wrapLazy(
    lazy(() => import("./components/buttons").then((m) => ({ default: m.DisabledFieldsetButton })))
);

const FallbackDelayAvatar = wrapLazy(
    lazy(() => import("./components/avatars").then((m) => ({ default: m.FallbackDelayAvatar })))
);
const LoadingStatusAvatar = wrapLazy(
    lazy(() => import("./components/avatars").then((m) => ({ default: m.LoadingStatusAvatar })))
);
const CustomFallbackAvatar = wrapLazy(
    lazy(() => import("./components/avatars").then((m) => ({ default: m.CustomFallbackAvatar })))
);
const InteractiveAvatar = wrapLazy(
    lazy(() => import("./components/avatars").then((m) => ({ default: m.InteractiveAvatar })))
);

interface MdxComponentProps {
    components?: Record<string, unknown>;
}

const COMPILED_MDX_CACHE_LIMIT = 60;
const compiledMdxCache = new Map<string, ComponentType<MdxComponentProps>>();
const EMPTY_COMPONENTS: Record<string, unknown> = {};

const mdxJsxRuntime: Record<string, unknown> = {
    ...prodJsxRuntime,
    // Handles dev-compiled MDX (which emits jsxDEV) synchronously without an async runtime import.
    jsxDEV: (
        type: React.ElementType,
        props: Record<string, unknown>,
        key?: React.Key,
        isStaticChildren?: boolean
    ) => (isStaticChildren ? prodJsxRuntime.jsxs : prodJsxRuntime.jsx)(type, props, key),
    useMDXComponents: () => EMPTY_COMPONENTS
};

function getCompiledMdxComponent(mdxContent: MdxContent): ComponentType<MdxComponentProps> {
    const cacheKey = mdxContent.compiledSource;
    const cached = compiledMdxCache.get(cacheKey);
    if (cached) {
        compiledMdxCache.delete(cacheKey);
        compiledMdxCache.set(cacheKey, cached);
        return cached;
    }

    const fullScope: Record<string, unknown> = {
        opts: mdxJsxRuntime,
        frontmatter: mdxContent.frontmatter,
        ...mdxContent.scope
    };
    const keys = Object.keys(fullScope);
    const values = Object.values(fullScope);
    const hydrateFn = Reflect.construct(Function, keys.concat(cacheKey));
    const Component = hydrateFn.apply(hydrateFn, values).default as ComponentType<MdxComponentProps>;

    if (compiledMdxCache.size >= COMPILED_MDX_CACHE_LIMIT) {
        const oldestKey = compiledMdxCache.keys().next().value;
        if (oldestKey !== undefined) {
            compiledMdxCache.delete(oldestKey);
        }
    }
    compiledMdxCache.set(cacheKey, Component);
    return Component;
}

interface Props {
    mdxContent: MdxContent;
}

export default function MDXContent({ mdxContent }: Props) {
    const { toast } = useToast();

    useEffect(() => {
        (window as any).toast = toast;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const comps = useMemo(() => {
        return { ...components, toast };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return useMemo(() => {
        const Content = getCompiledMdxComponent(mdxContent);
        return <Content components={comps} />;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mdxContent.compiledSource]);
}

export function createHId(text: ReactNode) {
    return slugifyHeading(extractReactText(text));
}

const DreamComponents = {
    PMTabs,
    Alert,
    Box,
    Flex,
    Button,
    Icon,
    Heading,
    Link: DreamLink,
    ReactRouterLink,
    Accordion,
    ActionBar,
    Breadcrumb,
    Text,
    Stack,
    VStack,
    HStack,
    Divider,
    Avatar,
    ControlledRadios,
    ControlledRadioCards,
    Progress,
    Input,
    Textarea,
    Image,
    CloseButton,
    IconButton,
    Field,
    RadioCard,
    List,
    BasicModal,
    ScrollableInsideModal,
    ScrollableOutsideModal,
    Spinner,
    SizeModals,
    PlacementModal,
    BasicDrawer,
    VariantDrawers,
    PlacementDrawers,
    SizeDrawers,
    ScrollableInsideDrawer,
    Stat,
    PinInput,
    AvatarGroup,
    Badge,
    // BasicPopover,
    SizePopovers,
    ControlledPopover,
    FocusPopover,
    PlacementPopovers,
    Kbd,
    PlatformSpecificKbd,
    SuccessFlowButton,
    ErrorFlowButton,
    StatusWidthButton,
    ControlledSlider,
    MaxMinSlider,
    FieldSlider,
    DisabledSlider,
    ReadOnlySlider,
    StepAndBoundsSlider,
    LargeStepSlider,
    FormatAndLocaleSliders,
    CommitSlider,
    ControllerSlider,
    FormSlider,
    VerticalSliders,
    CustomRenderingSlider,
    Slider,
    ControlledRangeSlider,
    MaxMinRangeSlider,
    PriceRangeSlider,
    MultipleThumbsSlider,
    MinStepsRangeSlider,
    CommitRangeSlider,
    ControllerRangeSlider,
    FormRangeSlider,
    CustomRenderingRangeSlider,
    RangeSlider,
    InteractiveProgress,
    FormatAndLocaleProgress,
    ValueLabelProgress,
    InteractiveProgressCircular,
    FormatAndLocaleProgressCircular,
    ValueLabelProgressCircular,
    Tabs,
    VariantTabs,
    ControlledTabs,
    SizeTabs,
    FileUpload,
    Checkbox,
    CheckboxGroup,
    CheckboxGroupControl,
    CheckboxCard,
    CheckboxCardGroupControl,
    Wrapper,
    Table,
    TextareaNoAutoSize,
    Grid,
    GridItem,
    Tooltip,
    VisuallyHidden,
    HiExternalLink,
    Skeleton,
    SkeletonText,
    Radio,
    Card,
    RadioGroup,
    Snippet,
    VisuallyHiddenInput,
    Select,
    AsyncSelect,
    ControlledSelect,
    ItemsSelect,
    SelectInModal,
    Popover,
    Collapsed,
    Scaled,
    TextCollapsed,
    ControlledAccordion,
    ControlledPinInput,
    Switch,
    ControlledCheckbox,
    ControlledCheckboxCard,
    ControlledSwitch,
    DescriptionSwitch,
    ChoiceCardSwitches,
    DisabledAndReadOnlySwitches,
    FormSwitch,
    ValidationSwitch,
    AsyncSaveSwitch,
    CustomThumbSwitch,
    ContextMenu,
    Menu,
    ProgressCircular,
    RemixLink,
    ControlledMenu,
    InteractiveMenu,
    Portal,
    ControlledEditable,
    FinalFocusRefEditable,
    UpdateToast,
    Editable,
    StartWithEditViewEditable,
    UseColorMode,
    UseReducedMotion,
    UseCanUseDOM,
    UseActionKey,
    UseEventListener,
    UseControllable,
    UseControllableModal,
    UseControllableState,
    UseSteps,
    UseFocusRing,
    UseUpdateEffect,
    UseClipboard,
    DarkTheme,
    LightTheme,
    Group,
    LinkButton,
    BouncySwitchDemo,
    Wrap,
    VariantMenus,
    VariantMenu,
    ActionBarMultiple,
    ActionBarSizes,
    ActionBarTable,
    ActionBarWithClose,
    ControlledActionBar,
    Span,
    BarChartExample,
    LineChartExample,
    PieChartExample,
    EmptyState,
    Calendar,
    ControlledCalendar,
    RangeCalendarDemo,
    MultipleCalendarDemo,
    MonthYearSelectCalendar,
    UnavailableCalendarDemo,
    CustomDaysCalendar,
    CalendarControllerDemo,
    DatePicker,
    DateRangePicker,
    ControlledDatePicker,
    DatePickerWithFooter,
    UnavailableDatesPicker,
    TwoMonthsDatePicker,
    MonthYearSelectDatePicker,
    CustomDaysDatePicker,
    DatePickerPresetsAndClear,
    DatePickerControllerDemo,
    DatePickerFormDemo,
    ControlledDateRangePicker,
    TwoMonthsDateRangePicker,
    DateRangePickerWithPresets,
    DateRangePickerLimits,
    DateRangePickerWithFooter,
    DateRangePickerDismissible,
    DateRangePickerMonthYearSelect,
    DateRangePickerControllerDemo,
    DateRangePickerFormDemo,
    TimeInput,
    ControlledTimeInput,
    TimeInputEventsAndCancel,
    TimeInputControllerDemo,
    TimeInputFormDemo,
    TimeInputCustomSegments,
    FileUploadCustomList,
    FileUploadButton,
    FileUploadValidation,
    FileUploadAttachments,
    FileUploadExternalController,
    FileUploadFormField,
    Fieldset,
    FieldSelectControl,
    CustomFieldControl,
    ValidationField,
    ExternalErrorField,
    CharacterCountField,
    FieldSetBasic,
    DisabledFieldSet,
    FieldSetCheckboxGroup,
    ClearableInput,
    DisabledAndReadOnlyInputs,
    ValidationInput,
    ControlledInput,
    FilteredInput,
    ControllerInput,
    InputPasswordDemo,
    InputNumberDemo,
    NumberInputChevrons,
    NumberInput,
    ControlledNumberInput,
    NumberInputScrubDemo,
    NumberInputControllerDemo,
    NumberInputFormDemo,
    PasswordInput,
    ControlledPasswordInput,
    PasswordChecklistDemo,
    PasswordCapsLockDemo,
    PasswordControllerDemo,
    PasswordFormDemo,
    Rating,
    SizesRating,
    SchemesRating,
    CustomIconRating,
    ControlledRating,
    FormRating,
    SegmentedControl,
    VariantsSegmentedControl,
    SizesSegmentedControl,
    IconsSegmentedControl,
    ControlledSegmentedControl,
    FormSegmentedControl,
    AlertDialog,
    BasicAlertDialog,
    DestructiveAlertDialog,
    ControlledAlertDialog,
    AsyncAlertDialog,
    ConfirmAlertDialog,
    ShortcutAlertDialog,
    Command,
    BasicCommand,
    DialogCommand,
    SizesCommand,
    PagesCommand,
    LoadingCommand,
    ColorPicker,
    BasicColorPickerDemo,
    InlineColorPickerDemo,
    WheelToggleColorPickerDemo,
    FullColorPickerDemo,
    ControlledColorPickerDemo,
    ImageCropper,
    BasicImageCropperDemo,
    AspectRatioImageCropperDemo,
    AvatarFrameCropperDemo,
    Timeline,
    TimelineWithController,
    TimelineFeedDemo,
    Tree,
    BasicTreeDemo,
    CheckableTreeDemo,
    ControlledTreeDemo,
    JsonTreeView,
    BasicJsonTreeDemo,
    RichTypesJsonTreeDemo,
    ControlledJsonTreeDemo,
    PinInputPattern,
    PinInputValidation,
    PinInputCommit,
    PinInputForm,
    PinInputController,
    PinInputCustomSlot,
    AutoResizeTextarea,
    ControlledTextarea,
    FormControllerTextarea,
    DisabledAndInvalidTextarea,
    SubmitShortcutTextarea,
    DescriptionCheckbox,
    DisabledAndReadOnlyCheckbox,
    IndeterminateCheckbox,
    ControllerCheckbox,
    FormCheckbox,
    ParentCheckboxGroup,
    DisabledCheckboxGroup,
    ControllerCheckboxGroup,
    FormCheckboxGroup,
    CustomRenderCheckbox,
    CheckboxCardDisabledAndReadOnly,
    CheckboxCardIndeterminate,
    CheckboxCardController,
    DescriptionRadios,
    FieldsetLegendRadios,
    DisabledReadOnlyRadios,
    ControllerRadios,
    FormRadios,
    ValidationRadios,
    CustomRenderRadios,
    DisabledReadOnlyRadioCards,
    FormRadioCards,
    GroupedSelect,
    IconsSelect,
    SearchGroupsSelect,
    SelectAllSelect,
    AsyncSearchSelect,
    DisabledReadOnlySelect,
    ValidationFormSelect,
    ControllerSelect,
    SheetPresentationSelect,
    GroupedAutocomplete,
    IconsAutocomplete,
    MultipleChipsAutocomplete,
    CreateOptionAutocomplete,
    CustomValueAutocomplete,
    ControllerAutocomplete,
    ValidationFormAutocomplete,
    SheetPresentationAutocomplete,
    DialogFormModal,
    ControlledEventsModal,
    ShortcutModal,
    ModalModesModal,
    InlineFrameModal,
    DirtyFormModal,
    NestedModals,
    MenuToModalDemo,
    ControllerPayloadModal,
    SheetModal,
    AsyncCloseModal,
    SnapPointsDrawer,
    ControlledSnapDrawer,
    NonDismissibleDrawer,
    NonModalMapDrawer,
    NestedDrawers,
    OutletDrawer,
    ActionSheetControllerDrawer,
    PopoverFormDemo,
    DraftPopoverDemo,
    AnchorPopoverDemo,
    ModalModesPopover,
    HoverPopoverDemo,
    ShortcutPopoverDemo,
    ControllerPayloadPopover,
    SheetPopoverDemo,
    InlinePopoverDemo,
    CompoundShortcutTooltip,
    SharedControllerTooltip,
    AnchorTooltip,
    DisabledButtonTooltip,
    KeepOpenCopyTooltip,
    TruncatedTextTooltip,
    ControlledTooltipDemo,
    CustomRenderTooltipDemo,
    HrefLinkHoverCard,
    SharedControllerHoverCard,
    CustomRenderHoverCard,
    ControlledEventsHoverCard,
    IconsAndShortcutsMenu,
    CheckboxMenuDemo,
    RadioGroupMenuDemo,
    SubmenuCompositionMenu,
    ContextMenuDemo,
    DisabledItemsMenu,
    AsyncPendingMenu,
    SheetPresentationMenu,
    SharedControllerMenu,
    DataMenuDemo,
    BaseContextMenuDemo,
    VariantsContextMenuDemo,
    SizesContextMenuDemo,
    RichContextMenuDemo,
    DisabledContextMenuDemo,
    SharedControllerContextMenuDemo,
    DataContextMenuDemo,
    DisabledAccordion,
    CollapsibleAccordion,
    KeepMountedAccordion,
    FindInPageAccordion,
    ControllerAccordion,
    NestedAccordion,
    SearchAccordion,
    CustomRenderAccordion,
    DisabledTabs,
    IconsAndLinksTabs,
    ManualActivationTabs,
    LoopFalseTabs,
    FindInPageTabs,
    ControllerTabs,
    CustomRenderTabs,
    KeepMountedDraftTabs,
    BasicLoggedPagination,
    TotalAndPageSizePagination,
    LinksPagination,
    DisabledPagination,
    ControllerPagination,
    CustomRenderPagination,
    PaginationRangeDots,
    ActionCancelToast,
    LinkActionToast,
    PromiseToast,
    NonDismissibleToast,
    IdUpdateAndDismissAllToast,
    BasicLoggedButton,
    PendingButton,
    ErrorHandlingButton,
    FocusableDisabledButton,
    FormButtons,
    DisabledFieldsetButton,
    FallbackDelayAvatar,
    LoadingStatusAvatar,
    CustomFallbackAvatar,
    InteractiveAvatar,
    Pagination,
    ControlledPagination,
    CustomItemPagination,
    Autocomplete,
    ControlledAutocomplete,
    AutocompleteWithIcon,
    AsyncAutocomplete,
    AsyncSearchAutocomplete,
    VirtualAutocomplete,
    HoverCard,
    ControlledHoverCard,
    Stepper,
    ControlledStepper,
    StepperWithIcons,
    StepperWithColors,
    StationAutocomplete,
    PackageManagerSnippet,
    CustomCopySnippet,
    IntroductionCards,
    Callout,
    Steps,
    Step,
    DocTabs,
    DocCard,
    DocCardGrid,
    ApiTable,
    TokenBreakpoints,
    TokenColors,
    TokenSemanticColors,
    TokenSpacings,
    TokenRadii,
    TokenShadows,
    TokenSizings,
    TokenFonts,
    TokenFontSizes,
    TokenFontWeights,
    TokenLetterSpacings,
    TokenLineHeights,
    TokenKeyframes,
    TokenBlurs,
    TokenDurations,
    TokenEasings,
    TokenZIndex,
    TokenAspectRatios
};

function Wrapper({ children, ...props }: PropsWithChildren<FlexProps>) {
    return (
        <Flex
            align={"flex-start"}
            border={"1px solid"}
            borderColor={"border"}
            col
            gap={2}
            p={{
                base: 4,
                md: 10
            }}
            rounded={"p-4"}
            w={"full"}
            {...props}
        >
            {children}
        </Flex>
    );
}

function MdxTable({ children, ...props }: any) {
    return (
        <Table.Root
            full
            my={4}
            variant={'bordered'}
        >
            <Table.Table {...props}>{children}</Table.Table>
        </Table.Root>
    );
}

function MdxTableHead(props: any) {
    return <Table.Header {...props} />;
}

function MdxTableBody(props: any) {
    return <Table.Body {...props} />;
}

function MdxTableRow(props: any) {
    return <Table.Row {...props} />;
}

function MdxTableColumnHeader(props: any) {
    return <Table.ColumnHeader {...props} />;
}

function MdxTableCell(props: any) {
    return (
        <Table.Cell
            color={"fg.medium"}
            {...props}
        />
    );
}

const icons = {
    IoClose,
    HiOutlineMail,
    FiCoffee,
    BiSearch,
    PiConfetti,
    IoAdd,
    BiHome,
    FaReact,
    RiNextjsLine,
    FaPaypal,
    FiCreditCard,
    SiApple,
    FaVuejs,
    SiReactrouter,
    LuAlarmClock,
    LuBanana,
    LuBattery,
    LuBell,
    LuBot,
    LuChartBar,
    LuCheck,
    LuCherry,
    LuChevronDown,
    LuChevronRight,
    LuCitrus,
    LuCopy,
    LuDollarSign,
    LuFileWarning,
    LuHeart,
    LuHouse,
    LuLamp,
    LuLayoutDashboard,
    LuMessageSquare,
    LuPlus,
    LuSearch,
    LuSettings,
    LuShield,
    LuShoppingCart,
    LuTrash,
    LuUser,
    LuWarehouse,
    HiColorSwatch
};

const components: any = {
    p: (props: any) => (
        <Text
            color={"fg.medium"}
            fontWeight={400}
            lineHeight={"relaxed"}
            {...props}
        />
    ),
    h1: (props: any) => (
        <DefaultHeading
            render={<h2 />}
            mb={3}
            mt={10}
            size={"3xl"}
            {...props}
        />
    ),
    h2: (props: any) => (
        <DefaultHeading
            render={<h2 />}
            mb={2}
            mt={8}
            size={"2xl"}
            {...props}
        />
    ),
    h3: (props: any) => (
        <DefaultHeading
            render={<h3 />}
            fontWeight={600}
            mb={1}
            mt={5}
            size={"lg"}
            {...props}
        />
    ),
    h4: (props: any) => (
        <DefaultHeading
            render={<h4 />}
            fontWeight={600}
            mb={1}
            mt={4}
            size={"md"}
            {...props}
        />
    ),
    figure: CodeFigure,
    hr: (props: any) => (
        <Divider
            my={5}
            {...props}
        />
    ),
    a: ({ href, children, ...props }: any) => {
        const isExternal = href?.startsWith("http");

        if (href?.startsWith("/")) {
            return (
                <Link
                    color={"fg"}
                    target={isExternal ? "_blank" : undefined}
                    // _hover={{
                    //     textDecoration: "underline"
                    // }}
                    textDecoration={"underline"}
                    textDecorationColor={"alpha.500"}
                    textDecorationThickness={"2px"}
                    textUnderlineOffset={"3px"}
                    to={href || "#"}
                    {...props}
                >
                    {children}{" "}
                    {isExternal && (
                        <Icon
                            render={<HiExternalLink />}
                            display={"inline-block"}
                        />
                    )}
                </Link>
            );
        }

        return (
            <DreamLink
                color={"fg"}
                href={href || "#"}
                target={isExternal ? "_blank" : undefined}
                textDecoration={"underline"}
                textDecorationColor={"alpha.500"}
                textDecorationThickness={"2px"}
                textUnderlineOffset={"3px"}
                {...props}
            >
                {children}{" "}
                {isExternal && (
                    <Icon
                        render={<HiExternalLink />}
                        display={"inline-block"}
                    />
                )}
            </DreamLink>
        );
    },
    em: (props: any) => (
        <Text
            as="em"
            // color={"fg.medium"}
            fontStyle="italic"
            {...props}
        />
    ),
    blockquote: MdxBlockquote,
    img: ({ alt = "image", ...props }) => {
        const isFullWidth = props.src?.includes("fullwidth=true");

        return (
            <Flex
                alignItems={"center"}
                as="span"
                col
                display={"inline-flex"}
                maxW={isFullWidth ? "3xl" : "lg"}
                w={"fit-content"}
            >
                <Image
                    alt={alt}
                    loading="lazy"
                    rounded={"md"}
                    {...props}
                />
                {alt && (
                    <Text
                        aria-hidden="true"
                        as="span"
                        bottom={1}
                        color={"fg.disabled"}
                        fontSize={"sm"}
                        fontWeight={500}
                    >
                        {alt}
                    </Text>
                )}
            </Flex>
        );
    },
    ul: (props: any) => (
        <List.Root
            unordered
            {...props}
        />
    ),
    ol: (props: any) => (
        <List.Root
            ordered
            {...props}
        />
    ),
    li: (props: any) => (
        <List.Item
            color={"fg.medium"}
            css={{
                // "&:not(:last-child)": {
                // 	mb: 1
                // },
                "& > strong": {
                    color: "fg!"
                }
            }}
            {...props}
        />
    ),
    strong: (props: any) => (
        <Text
            as="strong"
            color={"fg.medium"}
            fontWeight={600}
            {...props}
        />
    ),
    table: MdxTable,
    thead: MdxTableHead,
    tbody: MdxTableBody,
    tr: MdxTableRow,
    th: MdxTableColumnHeader,
    td: MdxTableCell,
    ...DreamComponents,
    ...icons
};

function DefaultHeading({ mt, mb, ...props }: HeadingProps) {
    const hId = useMemo(() => createHId(props.children), [props.children]);

    return (
        <Flex
            _first={{ mt: 0 }}
            align={"center"}
            className="group"
            mb={mb}
            mt={mt}
            w={"fit-content"}
        >
            <DreamLink
                _groupHover={{
                    opacity: 1,
                    width: "auto",
                    pr: 1
                }}
                aria-hidden="true"
                cursor="pointer"
                href={`#${hId}`}
                onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                }}
                opacity={0}
                overflow={"hidden"}
                tabIndex={-1}
                transition={"opacity 0.15s ease-out"}
                w={0}
            >
                <Heading
                    {...props}
                    as="span"
                >
                    #
                </Heading>
            </DreamLink>

            <DreamLink
                cursor="pointer"
                href={`#${hId}`}
                scrollMarginTop={24}
                w={"fit-content"}
            >
                <Heading
                    _hover={{
                        textDecoration: "underline"
                    }}
                    id={hId}
                    scrollMarginTop={24}
                    {...props}
                />
            </DreamLink>
        </Flex>
    );
}
