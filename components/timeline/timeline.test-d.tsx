import { assertType } from "vitest";
import type {
    TimelineConnectorProps,
    TimelineContentProps,
    TimelineController,
    TimelineDescriptionProps,
    TimelineIndicatorProps,
    TimelineItemProps,
    TimelineItemState,
    TimelineOrientation,
    TimelineRootProps,
    TimelineState,
    TimelineStatus,
    TimelineTimeProps,
    TimelineTitleProps
} from "./index";

assertType<TimelineOrientation | undefined>({} as TimelineRootProps["orientation"]);
assertType<boolean | undefined>({} as TimelineRootProps["loop"]);
assertType<boolean | undefined>({} as TimelineRootProps["feed"]);
assertType<boolean | undefined>({} as TimelineRootProps["busy"]);
assertType<TimelineController | undefined>({} as TimelineRootProps["controller"]);
assertType<TimelineStatus | undefined>({} as TimelineItemProps["status"]);

assertType<TimelineRootProps>({
    "aria-label": "Order status",
    orientation: "horizontal",
    variant: "outline",
    size: "lg",
    scheme: "success",
    loop: false,
    feed: false,
    busy: false,
    children: (state: TimelineState) => state.orientation
});

assertType<TimelineItemProps>({
    value: "step-1",
    status: "current",
    children: (state: TimelineItemState) => state.status
});

assertType<TimelineTimeProps>({
    dateTime: "2026-11-01",
    children: "Nov 1"
});

assertType<TimelineIndicatorProps>({ children: null });
assertType<TimelineConnectorProps>({ children: null });
assertType<TimelineContentProps>({ children: "Body" });
assertType<TimelineTitleProps>({ children: "Title" });
assertType<TimelineDescriptionProps>({ children: "Description" });

assertType<TimelineItemProps>({
    // @ts-expect-error invalid status
    status: "invalid"
});

assertType<TimelineRootProps>({
    // @ts-expect-error invalid orientation
    orientation: "diagonal"
});
