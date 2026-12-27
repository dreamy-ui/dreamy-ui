export type ComponentGroupId =
    | "layout"
    | "typography"
    | "actions"
    | "forms"
    | "selection"
    | "pickers"
    | "data-display"
    | "navigation"
    | "feedback"
    | "overlays"
    | "utilities";

export interface ComponentGroup {
    id: ComponentGroupId;
    label: string;
    description: string;
}

export interface ComponentItem {
    slug: string;
    title: string;
    description: string;
    group: ComponentGroupId;
    badge?: "New" | "Updated";
}

export const NEW_COMPONENTS = new Set([
    "time-input",
    "radio-card",
    "action-bar",
    "empty-state",
    "range-slider",
    "calendar",
    "date-picker",
    "autocomplete",
    "fieldset",
    "file-upload",
    "hover-card",
    "pagination",
    "stepper",
    "drawer"
]);

export const UPDATED_COMPONENTS = new Set(["menu", "tabs", "select"]);

export function getComponentStatusBadge(slugOrName: string): "New" | "Updated" | undefined {
    const normalized = slugOrName.trim().toLowerCase().replaceAll(" ", "-");
    if (NEW_COMPONENTS.has(normalized)) return "New";
    if (UPDATED_COMPONENTS.has(normalized)) return "Updated";
    return undefined;
}

export const COMPONENT_GROUPS: ComponentGroup[] = [
    {
        id: "layout",
        label: "Layout",
        description: "Primitives for structure, alignment, spacing, and visual separation."
    },
    {
        id: "typography",
        label: "Typography",
        description: "Text, headings, and keyboard shortcut labels."
    },
    {
        id: "actions",
        label: "Actions",
        description: "Interactive triggers, contextual toolbars, and command palettes."
    },
    {
        id: "forms",
        label: "Forms & Inputs",
        description: "Text entry, numeric steppers, inline editing, and accessible field wrappers."
    },
    {
        id: "selection",
        label: "Selection & Controls",
        description: "Toggles, choice cards, dropdowns, autocomplete, and continuous sliders."
    },
    {
        id: "pickers",
        label: "Pickers & Uploads",
        description: "Ratings, dates, times, colors, and file selection."
    },
    {
        id: "data-display",
        label: "Data Display",
        description: "Structured views for content, metrics, media, and hierarchies."
    },
    {
        id: "navigation",
        label: "Navigation",
        description: "Wayfinding across pages, sections, and multi-step flows."
    },
    {
        id: "feedback",
        label: "Feedback",
        description: "Status banners, progress indicators, skeletons, and notifications."
    },
    {
        id: "overlays",
        label: "Overlays",
        description: "Dialogs, drawers, popovers, menus, and floating tips."
    },
    {
        id: "utilities",
        label: "Utilities",
        description: "Icons, portals, scoped theming, motion transitions, and a11y helpers."
    }
];

const RAW_COMPONENT_ITEMS: Omit<ComponentItem, "badge">[] = [
    // Layout (8)
    {
        slug: "box",
        title: "Box",
        description: "Fundamental layout div with full styled-system prop support.",
        group: "layout"
    },
    {
        slug: "flex",
        title: "Flex",
        description: "Flexbox container with shorthand alignment and direction props.",
        group: "layout"
    },
    {
        slug: "grid",
        title: "Grid",
        description: "CSS Grid container for responsive multi-column layouts.",
        group: "layout"
    },
    {
        slug: "stack",
        title: "Stack",
        description: "Arrange items vertically or horizontally with optional separators.",
        group: "layout"
    },
    {
        slug: "wrap",
        title: "Wrap",
        description: "Space items evenly and wrap onto new lines as needed.",
        group: "layout"
    },
    {
        slug: "group",
        title: "Group",
        description: "Cluster related controls like buttons together seamlessly.",
        group: "layout"
    },
    {
        slug: "divider",
        title: "Divider",
        description: "Subtle horizontal or vertical rule to separate content.",
        group: "layout"
    },
    {
        slug: "span",
        title: "Span",
        description: "Inline styled span element for targeted text treatment.",
        group: "layout"
    },

    // Typography (3)
    {
        slug: "heading",
        title: "Heading",
        description: "Semantic HTML headings with consistent scale and weight.",
        group: "typography"
    },
    {
        slug: "text",
        title: "Text",
        description: "Styled paragraph primitive for body copy and labels.",
        group: "typography"
    },
    {
        slug: "kbd",
        title: "Keyboard Key",
        description: "Display keyboard shortcuts and key combinations cleanly.",
        group: "typography"
    },

    // Actions (4)
    {
        slug: "button",
        title: "Button",
        description: "Primary interactive action control with variants, sizes, and loading state.",
        group: "actions"
    },
    {
        slug: "close-button",
        title: "Close Button",
        description: "Compact dismiss control for modals, drawers, and alerts.",
        group: "actions"
    },
    {
        slug: "action-bar",
        title: "Action Bar",
        description: "Floating bottom toolbar for bulk actions on selected items.",
        group: "actions"
    },
    {
        slug: "command",
        title: "Command",
        description: "Keyboard-first Cmd+K palette with search, grouping, and shortcuts.",
        group: "actions"
    },

    // Forms & Inputs (8)
    {
        slug: "field",
        title: "Field",
        description: "Attach accessible labels, helper text, and validation errors to inputs.",
        group: "forms"
    },
    {
        slug: "fieldset",
        title: "Fieldset",
        description: "Group related form controls under a shared accessible legend.",
        group: "forms"
    },
    {
        slug: "input",
        title: "Input",
        description: "Single-line text field with variants, sizes, and addon slots.",
        group: "forms"
    },
    {
        slug: "textarea",
        title: "Textarea",
        description: "Multi-line text input with optional auto-resizing height.",
        group: "forms"
    },
    {
        slug: "password-input",
        title: "Password Input",
        description: "Password field with visibility toggle and Caps Lock detection.",
        group: "forms"
    },
    {
        slug: "number-input",
        title: "Number Input",
        description: "Numeric input with steppers, locale formatting, and drag scrubbing.",
        group: "forms"
    },
    {
        slug: "pin-input",
        title: "Pin Input",
        description: "Segmented input for OTP verification codes and short pins.",
        group: "forms"
    },
    {
        slug: "editable",
        title: "Editable",
        description: "Inline text editing that swaps smoothly between preview and input.",
        group: "forms"
    },

    // Selection & Controls (10)
    {
        slug: "checkbox",
        title: "Checkbox",
        description: "Select one or more options with checked and indeterminate states.",
        group: "selection"
    },
    {
        slug: "checkbox-card",
        title: "Checkbox Card",
        description: "Rich selectable card behaving as an accessible multi-select checkbox.",
        group: "selection"
    },
    {
        slug: "radio",
        title: "Radio",
        description: "Choose a single option from a mutually exclusive group.",
        group: "selection"
    },
    {
        slug: "radio-card",
        title: "Radio Card",
        description: "Rich selectable card behaving as an accessible radio option.",
        group: "selection"
    },
    {
        slug: "switch",
        title: "Switch",
        description: "Accessible toggle control for binary on/off preferences.",
        group: "selection"
    },
    {
        slug: "segmented-control",
        title: "Segmented Control",
        description: "Compact option switcher with a smooth sliding indicator.",
        group: "selection"
    },
    {
        slug: "select",
        title: "Select",
        description: "Accessible dropdown for single or multi-value selection.",
        group: "selection"
    },
    {
        slug: "autocomplete",
        title: "Autocomplete",
        description: "Searchable text input that filters matching options as you type.",
        group: "selection"
    },
    {
        slug: "slider",
        title: "Slider",
        description: "Adjust a value along a track with pointer and keyboard controls.",
        group: "selection"
    },
    {
        slug: "range-slider",
        title: "Range Slider",
        description: "Pick a min/max range with dual draggable thumbs.",
        group: "selection"
    },

    // Pickers & Uploads (6)
    {
        slug: "rating",
        title: "Rating",
        description: "Interactive star score selector with hover preview and half steps.",
        group: "pickers"
    },
    {
        slug: "calendar",
        title: "Calendar",
        description: "Standalone inline month grid for single, multiple, or range date selection.",
        group: "pickers"
    },
    {
        slug: "date-picker",
        title: "Date Picker",
        description: "Segmented date input paired with a floating calendar popover.",
        group: "pickers"
    },
    {
        slug: "date-range-picker",
        title: "Date Range Picker",
        description: "Start and end date segments with a shared range calendar.",
        group: "pickers"
    },
    {
        slug: "time-input",
        title: "Time Input",
        description: "Type hours, minutes, and periods one segment at a time.",
        group: "pickers"
    },
    {
        slug: "color-picker",
        title: "Color Picker",
        description: "Choose colors via saturation area, hue slider, or color wheel.",
        group: "pickers"
    },
    {
        slug: "file-upload",
        title: "File Upload",
        description: "Drag-and-drop zone and trigger to select and list files.",
        group: "pickers"
    },

    // Data Display (14)
    {
        slug: "accordion",
        title: "Accordion",
        description: "Vertically stacked panels that expand and collapse content.",
        group: "data-display"
    },
    {
        slug: "avatar",
        title: "Avatar",
        description: "Profile picture with automatic initials and fallback icon support.",
        group: "data-display"
    },
    {
        slug: "badge",
        title: "Badge",
        description: "Compact status or count label to highlight key metadata.",
        group: "data-display"
    },
    {
        slug: "card",
        title: "Card",
        description: "Flexible container with header, body, and footer slots.",
        group: "data-display"
    },
    {
        slug: "empty-state",
        title: "Empty State",
        description: "Clear placeholder shown when data is missing or filtered out.",
        group: "data-display"
    },
    {
        slug: "image",
        title: "Image",
        description: "Enhanced img element with fit, radius, and fallback handling.",
        group: "data-display"
    },
    {
        slug: "image-cropper",
        title: "Image Cropper",
        description: "Pan, zoom, rotate, flip, and resize an interactive crop region.",
        group: "data-display"
    },
    {
        slug: "json-tree-view",
        title: "JSON Tree View",
        description: "Interactive inspector for nested JSON and runtime objects.",
        group: "data-display"
    },
    {
        slug: "list",
        title: "List",
        description: "Ordered, unordered, and styled lists for structured items.",
        group: "data-display"
    },
    {
        slug: "snippet",
        title: "Snippet",
        description: "Code block wrapper with toolbar header and one-click copy.",
        group: "data-display"
    },
    {
        slug: "stat",
        title: "Stat",
        description: "Display a headline metric with label and trend indicator.",
        group: "data-display"
    },
    {
        slug: "table",
        title: "Table",
        description: "Structured rows and columns with clean visual variants.",
        group: "data-display"
    },
    {
        slug: "timeline",
        title: "Timeline",
        description: "Chronological events with status nodes and connecting lines.",
        group: "data-display"
    },
    {
        slug: "tree",
        title: "Tree",
        description: "Hierarchical tree view with expand, selection, and guide lines.",
        group: "data-display"
    },

    // Navigation (5)
    {
        slug: "breadcrumb",
        title: "Breadcrumb",
        description: "Show the current page path within a site hierarchy.",
        group: "navigation"
    },
    {
        slug: "link",
        title: "Link",
        description: "Accessible anchor component with consistent hover styling.",
        group: "navigation"
    },
    {
        slug: "pagination",
        title: "Pagination",
        description: "Move through pages of results with prev, next, and page controls.",
        group: "navigation"
    },
    {
        slug: "stepper",
        title: "Stepper",
        description: "Track progress through multi-step onboarding or checkout flows.",
        group: "navigation"
    },
    {
        slug: "tabs",
        title: "Tabs",
        description: "Switch between related views inside the same screen.",
        group: "navigation"
    },

    // Feedback (6)
    {
        slug: "alert",
        title: "Alert",
        description: "Inline banner highlighting status updates or important warnings.",
        group: "feedback"
    },
    {
        slug: "progress",
        title: "Progress",
        description: "Linear bar for determinate or indeterminate task progress.",
        group: "feedback"
    },
    {
        slug: "progress-circular",
        title: "Progress Circular",
        description: "Radial progress ring with accessible formatted value support.",
        group: "feedback"
    },
    {
        slug: "skeleton",
        title: "Skeleton",
        description: "Animated placeholder preserving layout while content loads.",
        group: "feedback"
    },
    {
        slug: "spinner",
        title: "Spinner",
        description: "Compact loading indicator for inline and button states.",
        group: "feedback"
    },
    {
        slug: "toast",
        title: "Toast",
        description: "Brief non-intrusive notifications for user and system events.",
        group: "feedback"
    },

    // Overlays (8)
    {
        slug: "alert-dialog",
        title: "Alert Dialog",
        description: "Focused confirmation dialog guarding sensitive or destructive actions.",
        group: "overlays"
    },
    {
        slug: "context-menu",
        title: "Context Menu",
        description: "Contextual action menu opened on right-click, long press, or Shift+F10.",
        group: "overlays"
    },
    {
        slug: "drawer",
        title: "Drawer",
        description: "Slide-over panel for secondary content, filters, and forms.",
        group: "overlays"
    },
    {
        slug: "hover-card",
        title: "Hover Card",
        description: "Preview card revealed when hovering or focusing a trigger.",
        group: "overlays"
    },
    {
        slug: "menu",
        title: "Menu",
        description: "Accessible dropdown list of contextual actions and shortcuts.",
        group: "overlays"
    },
    {
        slug: "modal",
        title: "Modal",
        description: "Centered dialog overlay for focused forms and details.",
        group: "overlays"
    },
    {
        slug: "popover",
        title: "Popover",
        description: "Floating content anchored cleanly to a trigger element.",
        group: "overlays"
    },
    {
        slug: "tooltip",
        title: "Tooltip",
        description: "Brief contextual label shown on hover or keyboard focus.",
        group: "overlays"
    },

    // Utilities (5)
    {
        slug: "icon",
        title: "Icon",
        description: "Styled SVG wrapper supporting Dreamy size and color props.",
        group: "utilities"
    },
    {
        slug: "portal",
        title: "Portal",
        description: "Render children into a DOM node outside the current hierarchy.",
        group: "utilities"
    },
    {
        slug: "theme",
        title: "Theme",
        description: "Lock a subtree to light or dark mode independently.",
        group: "utilities"
    },
    {
        slug: "transitions",
        title: "Transitions",
        description: "Motion-powered Collapse, Fade, and Scale animation helpers.",
        group: "utilities"
    },
    {
        slug: "visually-hidden",
        title: "Visually Hidden",
        description: "Hide content visually while keeping it readable by screen readers.",
        group: "utilities"
    }
];

export const COMPONENT_ITEMS: ComponentItem[] = RAW_COMPONENT_ITEMS.map((item) => ({
    ...item,
    badge: getComponentStatusBadge(item.slug)
}));

export const TOTAL_COMPONENTS = COMPONENT_ITEMS.length;
