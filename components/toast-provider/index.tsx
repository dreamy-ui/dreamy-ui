"use client";

import {
    type IToast,
    type Position,
    ToastActionsContext,
    ToastContext,
    type ToastDismissDetails,
    type ToastPromiseMessages,
    type ToastWithRender,
    type ToastWithoutRender,
    getId,
    useReducedMotion
} from "@dreamy-ui/react";
import {
    type ToastType,
    type Toaster,
    ToastRegion as UiSdkToastRegion,
    createToaster
} from "@ui-sdk/react/toast";
import {
    type PropsWithChildren,
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState
} from "react";
import { toast as toastRecipe } from "styled-system/recipes";
import { Toast } from "../toast";

export interface ToastProviderProps extends PropsWithChildren {
    /**
     * Default props applied to every toast created via `useToast().toast()`.
     */
    defaultToastProps?: Partial<IToast>;
    /**
     * Maximum visible toasts per position region.
     */
    maxVisible?: number;
    /**
     * Whether the toast stack is always expanded. Otherwise it expands while pointer or focus is inside.
     * @default false
     */
    expanded?: boolean;
    /**
     * Keyboard shortcut that moves focus to the toast region and back, or `null` to turn it off.
     * @default "F6"
     */
    shortcut?: string | null;
    /**
     * Screen reader announcement once a toast's action or close button has been pending for a second.
     */
    pendingAnnouncement?: string;
    /**
     * Accessible name for the toast region landmark.
     */
    "aria-label"?: string;
    /**
     * Logs every state change with its reason to the console in development builds.
     */
    debug?: boolean;
}

const emptyObject: Partial<IToast> = {};

const POSITION_CONFIG = [
    { position: "top-left", side: "top", align: "start" },
    { position: "top", side: "top", align: "center" },
    { position: "top-right", side: "top", align: "end" },
    { position: "bottom-left", side: "bottom", align: "start" },
    { position: "bottom", side: "bottom", align: "center" },
    { position: "bottom-right", side: "bottom", align: "end" }
] as const;

type ToasterMap = Record<Position, Toaster<string>>;

interface ToastMotionControl {
    registerElement: (id: string, el: HTMLElement | null) => void;
    armExitGate: (id: string) => void;
    finishExitGate: (id: string) => void;
    reduceMotion: boolean;
}

const ToasterMapContext = createContext<{
    toasters: ToasterMap;
    motionControl: ToastMotionControl;
} | null>(null);

function createToasterMap(): ToasterMap {
    return {
        "top-left": createToaster<string>(),
        top: createToaster<string>(),
        "top-right": createToaster<string>(),
        "bottom-left": createToaster<string>(),
        bottom: createToaster<string>(),
        "bottom-right": createToaster<string>()
    };
}

function mapStatusToType(status: IToast["status"]): ToastType {
    switch (status) {
        case "success":
        case "error":
        case "warning":
        case "info":
        case "loading":
            return status;
        default:
            return "default";
    }
}

/**
 * ToastProvider component — hosts UI SDK toast queues and renders regions by position.
 *
 * @see Docs https://dreamy-ui.com/docs/components/toast
 */
export function ToastProvider({
    children,
    defaultToastProps = emptyObject,
    maxVisible,
    expanded,
    shortcut,
    pendingAnnouncement,
    "aria-label": ariaLabel,
    debug
}: ToastProviderProps) {
    const [toasters] = useState<ToasterMap>(createToasterMap);
    const [toasts, setToasts] = useState<IToast[]>([]);
    const toastsByIdRef = useRef<Map<string, IToast>>(new Map());
    const toastTokensRef = useRef<Map<string, object>>(new Map());
    const migratingIdsRef = useRef<Set<string>>(new Set());
    const toastElementsRef = useRef<Map<string, HTMLElement>>(new Map());
    const toastExitGatesRef = useRef<Map<string, Animation>>(new Map());
    const reduceMotion = useReducedMotion() ?? false;

    const registerElement = useCallback((id: string, el: HTMLElement | null) => {
        if (el) {
            toastElementsRef.current.set(id, el);
            return;
        }
        toastElementsRef.current.delete(id);
        const gate = toastExitGatesRef.current.get(id);
        if (gate) {
            try {
                gate.cancel();
            } catch {
                // ignore
            }
            toastExitGatesRef.current.delete(id);
        }
    }, []);

    const armExitGate = useCallback(
        (id: string) => {
            if (reduceMotion) return;
            const el = toastElementsRef.current.get(id);
            if (!el?.isConnected || typeof el.animate !== "function") return;
            const existing = toastExitGatesRef.current.get(id);
            if (existing) {
                try {
                    existing.cancel();
                } catch {
                    // ignore
                }
            }
            toastExitGatesRef.current.set(id, el.animate([], { duration: 600 }));
        },
        [reduceMotion]
    );

    const finishExitGate = useCallback((id: string) => {
        const gate = toastExitGatesRef.current.get(id);
        if (gate) {
            try {
                gate.finish();
            } catch {
                // ignore
            }
            toastExitGatesRef.current.delete(id);
        }
    }, []);

    const motionControl = useMemo<ToastMotionControl>(
        () => ({
            registerElement,
            armExitGate,
            finishExitGate,
            reduceMotion
        }),
        [armExitGate, finishExitGate, reduceMotion, registerElement]
    );

    useEffect(() => {
        return () => {
            for (const { position } of POSITION_CONFIG) {
                toasters[position].dismiss();
            }
            for (const gate of toastExitGatesRef.current.values()) {
                try {
                    gate.cancel();
                } catch {
                    // ignore
                }
            }
            toastExitGatesRef.current.clear();
            toastElementsRef.current.clear();
            toastsByIdRef.current.clear();
            toastTokensRef.current.clear();
            migratingIdsRef.current.clear();
        };
    }, [toasters]);

    const createDismissHandler = useCallback(
        (
            id: string,
            instanceToken: object,
            userOnDismiss?: (details: ToastDismissDetails) => void
        ) => {
            return (details: ToastDismissDetails) => {
                // Ignore dismissals triggered while migrating this toast across positions.
                if (migratingIdsRef.current.has(id)) return;
                // Ignore stale dismissals from an earlier instance that reused this id.
                if (toastTokensRef.current.get(id) !== instanceToken) return;
                userOnDismiss?.(details);
                if (details.canceled) return;
                armExitGate(id);
                toastTokensRef.current.delete(id);
                toastsByIdRef.current.delete(id);
                setToasts((prev) => prev.filter((item) => item.id !== id));
            };
        },
        [armExitGate]
    );

    const removeToast = useCallback(
        (id?: string) => {
            if (!id) {
                migratingIdsRef.current.clear();
                toastTokensRef.current.clear();
                toastsByIdRef.current.clear();
                setToasts([]);
                for (const { position } of POSITION_CONFIG) {
                    toasters[position].dismiss();
                }
                return;
            }
            const existing = toastsByIdRef.current.get(id);
            toastsByIdRef.current.delete(id);
            setToasts((prev) => prev.filter((item) => item.id !== id));
            if (existing) {
                toasters[existing.position].dismiss(id);
            } else {
                for (const { position } of POSITION_CONFIG) {
                    toasters[position].dismiss(id);
                }
            }
        },
        [toasters]
    );

    const pauseToast = useCallback((_id: string) => {
        // UI SDK ToastRegion automatically pauses timers on hover, focus, and blur.
    }, []);

    const resumeToast = useCallback((_id: string) => {
        // UI SDK ToastRegion automatically resumes timers when pointer/focus leaves.
    }, []);

    const toast = useCallback(
        (input: Partial<IToast>) => {
            const status = input.status ?? defaultToastProps.status ?? "info";
            const position = input.position ?? defaultToastProps.position ?? "bottom-right";
            const duration =
                input.duration ??
                defaultToastProps.duration ??
                (status === "loading" ? Number.POSITIVE_INFINITY : 5000);
            const isClosable = input.isClosable ?? defaultToastProps.isClosable ?? false;
            const rightContent = input.rightContent ?? defaultToastProps.rightContent;
            const action = input.action ?? defaultToastProps.action;
            const cancel = input.cancel ?? defaultToastProps.cancel;
            const dismissible = input.dismissible ?? defaultToastProps.dismissible ?? true;
            const priority =
                input.priority ??
                defaultToastProps.priority ??
                (status === "error" ? "assertive" : "polite");
            const onDismiss = input.onDismiss ?? defaultToastProps.onDismiss;
            const resolvedRender = (input.render ?? defaultToastProps.render) as
                | ((toast: ToastWithoutRender) => React.ReactNode)
                | undefined;

            const id =
                input.id ??
                (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
                    ? crypto.randomUUID()
                    : getId());
            const base = {
                ...input,
                id,
                status,
                position,
                duration,
                isClosable,
                rightContent,
                action,
                cancel,
                dismissible,
                priority,
                onDismiss
            };

            const nextToast: IToast =
                typeof resolvedRender === "function"
                    ? ({
                          ...(base as Omit<ToastWithRender, "render">),
                          render: resolvedRender
                      } as ToastWithRender)
                    : ({
                          ...(base as Omit<ToastWithoutRender, "render">),
                          render: undefined
                      } as ToastWithoutRender);

            const previous = toastsByIdRef.current.get(id);
            const exists = Boolean(previous);
            const isMovingPosition = previous !== undefined && previous.position !== position;
            const instanceToken = {};

            toastTokensRef.current.set(id, instanceToken);
            toastsByIdRef.current.set(id, nextToast);
            setToasts((prev) =>
                exists
                    ? prev.map((item) => (item.id === id ? nextToast : item))
                    : [...prev, nextToast]
            );

            if (isMovingPosition && previous) {
                migratingIdsRef.current.add(id);
                try {
                    toasters[previous.position].dismiss(id);
                } finally {
                    migratingIdsRef.current.delete(id);
                }
            }

            toasters[position]({
                id,
                title: nextToast.title ?? "",
                description: nextToast.description,
                type: mapStatusToType(status),
                duration,
                priority,
                action: action as never,
                cancel: cancel as never,
                dismissible,
                data: nextToast,
                onDismiss: createDismissHandler(id, instanceToken, onDismiss)
            });

            return id;
        },
        [createDismissHandler, defaultToastProps, toasters]
    );

    const updateToast = useCallback(
        (id: string, patch: Partial<IToast>): boolean => {
            const current = toastsByIdRef.current.get(id);
            if (!current) return false;

            const nextToast = { ...current, ...patch } as IToast;
            const isMovingPosition = nextToast.position !== current.position;
            const priority =
                nextToast.priority ?? (nextToast.status === "error" ? "assertive" : "polite");

            toastsByIdRef.current.set(id, nextToast);
            setToasts((prev) => prev.map((item) => (item.id === id ? nextToast : item)));

            if (isMovingPosition) {
                const instanceToken = {};
                toastTokensRef.current.set(id, instanceToken);
                migratingIdsRef.current.add(id);
                try {
                    toasters[current.position].dismiss(id);
                } finally {
                    migratingIdsRef.current.delete(id);
                }

                toasters[nextToast.position]({
                    id,
                    title: nextToast.title ?? "",
                    description: nextToast.description,
                    type: mapStatusToType(nextToast.status),
                    duration: nextToast.duration,
                    priority,
                    action: nextToast.action as never,
                    cancel: nextToast.cancel as never,
                    dismissible: nextToast.dismissible,
                    data: nextToast,
                    onDismiss: createDismissHandler(id, instanceToken, nextToast.onDismiss)
                });
                return true;
            }

            const currentToken = toastTokensRef.current.get(id) ?? {};
            toastTokensRef.current.set(id, currentToken);

            return toasters[current.position].update(id, {
                title: nextToast.title ?? "",
                description: nextToast.description,
                type: mapStatusToType(nextToast.status),
                duration: nextToast.duration,
                priority,
                action: nextToast.action as never,
                cancel: nextToast.cancel as never,
                dismissible: nextToast.dismissible,
                data: nextToast,
                onDismiss: createDismissHandler(id, currentToken, nextToast.onDismiss)
            });
        },
        [createDismissHandler, toasters]
    );

    const promise = useCallback(
        <Value,>(
            promiseInput: Promise<Value> | (() => Promise<Value>),
            messages: ToastPromiseMessages<Value>,
            options?: Partial<IToast>
        ): string => {
            const toErrorFallback = (err: unknown): Partial<IToast> => ({
                title: err instanceof Error ? err.message : "Something went wrong"
            });

            const resolveMsg = <T,>(
                msg: string | Partial<IToast> | ((v: T) => string | Partial<IToast>),
                val?: T
            ): Partial<IToast> => {
                const resolved =
                    typeof msg === "function"
                        ? (msg as (v: T) => string | Partial<IToast>)(val as T)
                        : msg;
                return typeof resolved === "string" ? { title: resolved } : resolved;
            };

            const safeResolveMsg = <T,>(
                msg: string | Partial<IToast> | ((v: T) => string | Partial<IToast>),
                val?: T
            ): { patch: Partial<IToast>; failed: boolean } => {
                try {
                    return { patch: resolveMsg(msg, val), failed: false };
                } catch (resolverErr) {
                    return { patch: toErrorFallback(resolverErr), failed: true };
                }
            };

            const settledDuration = options?.duration ?? defaultToastProps.duration ?? 5000;
            const loadingPatch = safeResolveMsg(messages.loading).patch;
            const id = toast({
                ...options,
                ...loadingPatch,
                status: "loading",
                duration: Number.POSITIVE_INFINITY
            });

            const transitionToError = (err: unknown) => {
                const resolved =
                    messages.error !== undefined
                        ? safeResolveMsg(messages.error, err).patch
                        : toErrorFallback(err);
                updateToast(id, {
                    duration: settledDuration,
                    ...resolved,
                    status: "error"
                });
            };

            let p: Promise<Value>;
            try {
                p = typeof promiseInput === "function" ? promiseInput() : promiseInput;
            } catch (syncErr) {
                transitionToError(syncErr);
                return id;
            }

            p.then(
                (value) => {
                    if (messages.success === undefined) {
                        removeToast(id);
                        return;
                    }
                    const { patch: successPatch, failed } = safeResolveMsg(messages.success, value);
                    updateToast(id, {
                        duration: settledDuration,
                        ...successPatch,
                        status: failed ? "error" : "success"
                    });
                },
                (err) => {
                    if (messages.error === undefined) {
                        removeToast(id);
                        return;
                    }
                    transitionToError(err);
                }
            );

            return id;
        },
        [defaultToastProps.duration, removeToast, toast, updateToast]
    );

    const actionsValue = useMemo(
        () => ({
            toast,
            promise,
            updateToast,
            removeToast,
            pauseToast,
            resumeToast
        }),
        [pauseToast, promise, removeToast, resumeToast, toast, updateToast]
    );

    const contextValue = useMemo(
        () => ({
            ...actionsValue,
            toasts
        }),
        [actionsValue, toasts]
    );

    const providerValue = useMemo(
        () => ({ toasters, motionControl }),
        [motionControl, toasters]
    );

    return (
        <ToasterMapContext.Provider value={providerValue}>
            <ToastActionsContext.Provider value={actionsValue}>
                <ToastContext.Provider value={contextValue}>
                    {children}
                    <ToastManager
                        aria-label={ariaLabel}
                        debug={debug}
                        expanded={expanded}
                        maxVisible={maxVisible}
                        pendingAnnouncement={pendingAnnouncement}
                        shortcut={shortcut}
                    />
                </ToastContext.Provider>
            </ToastActionsContext.Provider>
        </ToasterMapContext.Provider>
    );
}

export interface ToastManagerProps {
    maxVisible?: number;
    expanded?: boolean;
    shortcut?: string | null;
    pendingAnnouncement?: string;
    "aria-label"?: string;
    debug?: boolean;
}

/**
 * ToastManager — renders UI SDK `ToastRegion` instances for each screen position.
 *
 * @internal Prefer using `ToastProvider`, which mounts this for you.
 */
export function ToastManager({
    maxVisible,
    expanded,
    shortcut,
    pendingAnnouncement,
    "aria-label": ariaLabel,
    debug
}: ToastManagerProps) {
    const ctx = useContext(ToasterMapContext);
    if (!ctx) return null;
    const { toasters, motionControl } = ctx;

    const { region: regionClass } = toastRecipe();

    return (
        <>
            {POSITION_CONFIG.map(({ position, side, align }) => (
                <UiSdkToastRegion
                    align={align}
                    aria-label={ariaLabel}
                    className={regionClass}
                    debug={debug}
                    expanded={expanded}
                    key={position}
                    maxVisible={maxVisible}
                    pendingAnnouncement={pendingAnnouncement}
                    shortcut={shortcut}
                    side={side}
                    toaster={toasters[position]}
                >
                    {(item, toastState) => {
                        const data = item.data as IToast | undefined;
                        if (!data) return null;
                        return (
                            <Toast
                                leaving={toastState.leaving}
                                onExitAnimationComplete={motionControl.finishExitGate}
                                reduceMotion={motionControl.reduceMotion}
                                registerElement={motionControl.registerElement}
                                toast={data}
                            />
                        );
                    }}
                </UiSdkToastRegion>
            ))}
        </>
    );
}
