import type {
    ToastAction as UiSdkToastAction,
    ToastActionDetails,
    ToastCancel,
    ToastDismissDetails,
    ToastDismissReason
} from "@ui-sdk/core/toast";
import type { MotionProps } from "motion/react";
import { createContext, useContext } from "react";

export type {
    UiSdkToastAction as ToastActionData,
    ToastActionDetails,
    ToastCancel,
    ToastDismissDetails,
    ToastDismissReason
};

const positions = [
    "top",
    "top-left",
    "top-right",
    "bottom",
    "bottom-left",
    "bottom-right"
] as const;

export type Position = (typeof positions)[number];

export interface ToastContainerProps extends MotionProps {
    className?: string;
    style?: React.CSSProperties;
}

interface ToastBase {
    /**
     * Unique toast id. Generated automatically when creating a toast.
     */
    id: string;
    /**
     * Primary toast title text.
     */
    title?: string;
    /**
     * Secondary description shown under the title.
     */
    description?: string;
    /**
     * Visual status of the toast.
     */
    status: "success" | "error" | "info" | "warning" | "loading";
    /**
     * Auto-dismiss duration in milliseconds. Omit or use a large value for persistent toasts.
     */
    duration?: number;
    /**
     * Screen corner / edge where the toast is placed.
     */
    position: Position;
    /**
     * If `true`, a close button is shown on the toast.
     *
     * @default false
     */
    isClosable?: boolean;
    /**
     * Optional content rendered on the right side of the toast.
     */
    rightContent?: React.ReactNode;
    /**
     * Called when the pointer enters the toast (pauses dismissal when applicable).
     */
    onMouseEnter?: () => void;
    /**
     * Called when the pointer leaves the toast (resumes dismissal when applicable).
     */
    onMouseLeave?: () => void;
    /**
     * Motion/container props forwarded to the toast wrapper.
     */
    containerProps?: ToastContainerProps;
    /**
     * Optional primary action button or link inside the toast.
     */
    action?: UiSdkToastAction<React.ReactNode>;
    /**
     * Optional cancel/dismiss button inside the toast.
     */
    cancel?: ToastCancel<React.ReactNode>;
    /**
     * Whether the user can dismiss the toast via swipe, Escape, or Close.
     * @default true
     */
    dismissible?: boolean;
    /**
     * Screen reader announcement urgency (`"polite"` waits for pause, `"assertive"` interrupts).
     */
    priority?: "polite" | "assertive";
    /**
     * Called when the toast closes. Call `details.cancel()` to keep it open.
     */
    onDismiss?: (details: ToastDismissDetails) => void;
}

export interface ToastWithRender extends ToastBase {
    /**
     * Custom render function. Receives the toast data without a `render` field.
     */
    render: (toast: ToastWithoutRender) => React.ReactNode;
}

export interface ToastWithoutRender extends ToastBase {
    render?: undefined;
}

export type IToast = ToastWithRender | ToastWithoutRender;

export type ToastPromiseMessage<Value> =
    | string
    | Partial<IToast>
    | ((value: Value) => string | Partial<IToast>);

export interface ToastPromiseMessages<Value> {
    loading: string | Partial<IToast>;
    success?: ToastPromiseMessage<Value>;
    error?: ToastPromiseMessage<unknown>;
}

export interface ToastContextType {
    /**
     * Creates a toast and returns its id. Passing an existing `id` updates that toast in place.
     */
    toast(toast: Partial<IToast>): string;
    /**
     * Shows a loading toast for a Promise, then updates it to success or error when it settles.
     */
    promise<Value>(
        promise: Promise<Value> | (() => Promise<Value>),
        messages: ToastPromiseMessages<Value>,
        options?: Partial<IToast>
    ): string;
    /**
     * Updates an existing toast by id. Returns whether the toast was still open.
     */
    updateToast(id: string, toast: Partial<IToast>): boolean;
    /**
     * Removes a toast by id, or dismisses all toasts when omitted.
     */
    removeToast(id?: string): void;
    /**
     * Pauses auto-dismiss for a toast.
     * Note: UI SDK `ToastRegion` automatically pauses timers on hover, focus, and blur;
     * this method is retained as a no-op for API compatibility.
     */
    pauseToast(id: string): void;
    /**
     * Resumes auto-dismiss for a toast.
     * Note: UI SDK `ToastRegion` automatically resumes timers when pointer/focus leaves;
     * this method is retained as a no-op for API compatibility.
     */
    resumeToast(id: string): void;
    /**
     * Currently active toasts.
     */
    toasts: IToast[];
}

export type ToastActionsContextType = Omit<ToastContextType, "toasts">;

export const ToastActionsContext = createContext<ToastActionsContextType | null>(null);

export const ToastContext = createContext<ToastContextType | null>(null);

/**
 * Returns stable imperative toast actions without subscribing to the reactive `toasts` array.
 */
export function useToastActions() {
    const context = useContext(ToastActionsContext);
    if (!context) throw new Error("useToastActions must be used within a ToastProvider");
    return context;
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used within a ToastProvider");
    return context;
}
