"use client";

import { dataAttr } from "@dreamy-ui/react";
import type { ChangeDetails } from "@ui-sdk/core";
import type { DateMatchers } from "@ui-sdk/react/calendar";
import {
    type DateInputController,
    type DateInputSegmentData,
    type DateInputSegmentProps,
    type DateInputState,
    type DateInputValueChangeReason,
    DateInput as UiSdkDateInput,
    DateInputSegment as UiSdkDateInputSegment,
    createDateInputController
} from "@ui-sdk/react/date-input";
import type React from "react";
import {
    type CSSProperties,
    type ComponentProps,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useRef
} from "react";

export { createDateInputController };
export type {
    DateInputController,
    DateInputSegmentData,
    DateInputSegmentProps,
    DateInputState,
    DateInputValueChangeReason
};

function composeDateInputControllers(
    internalController: DateInputController,
    externalController?: DateInputController
): DateInputController {
    const attachSym = Symbol.for("ui-sdk.controller.attach");
    const detachSym = Symbol.for("ui-sdk.controller.detach");

    return new Proxy(internalController, {
        get(target, key, receiver) {
            if (key === attachSym || key === detachSym) {
                return (api: unknown) => {
                    (target as unknown as Record<symbol, (a: unknown) => void>)[key]?.(api);
                    if (externalController) {
                        (externalController as unknown as Record<symbol, (a: unknown) => void>)[
                            key
                        ]?.(api);
                    }
                };
            }
            return Reflect.get(target, key, receiver);
        }
    });
}

export interface SegmentedDateFieldProps
    extends Omit<
        ComponentProps<typeof UiSdkDateInput>,
        "value" | "defaultValue" | "onValueChange" | "children" | "name"
    > {
    /**
     * External ISO date string (`YYYY-MM-DD`) synced with the parent picker.
     */
    value: string | null;
    /**
     * Fires when segments form a complete ISO date or when a filled date becomes partial/empty.
     * Returning `false` signals a rejected edit and reverts segments back to the current `value`.
     */
    onIsoChange: (
        nextIso: string | null,
        details: ChangeDetails<DateInputValueChangeReason>
    ) => boolean | void;
    /**
     * Fires when the presence of any filled segment changes (including partial edits).
     */
    onHasInputChange?: (hasInput: boolean) => void;
    /**
     * Marks the field and segments as invalid (in addition to min/max/unavailable validation).
     */
    invalid?: boolean;
    /**
     * Unavailable date matchers propagated from the parent picker.
     */
    unavailable?: DateMatchers;
    /**
     * Opens the associated calendar popup (used for Alt+ArrowDown).
     */
    onOpenCalendar?: () => void;
    /**
     * Registers a callback that clears all segments (including partial edits).
     */
    onRegisterClear?: (clearFn: () => void) => () => void;
    /**
     * Registers a callback that focuses the first editable segment.
     */
    onRegisterFocus?: (focusFn: () => void) => () => void;
    /**
     * Optional props applied to every editable segment.
     */
    segmentProps?: Partial<Omit<DateInputSegmentProps, "segment">>;
    /**
     * Optional props applied to literal separator segments.
     */
    separatorProps?: Partial<Omit<DateInputSegmentProps, "segment">>;
    /**
     * Custom children or render function for segments.
     */
    children?: ReactNode | ((state: DateInputState) => ReactNode);
}

/**
 * Shared segmented date input backed by `@ui-sdk/react/date-input`.
 * Synchronizes full ISO dates bidirectionally with `DatePicker` / `DateRangePicker`
 * while preserving partial segment edits until cleared or reset.
 */
export function SegmentedDateField(props: SegmentedDateFieldProps) {
    const {
        value,
        onIsoChange,
        onHasInputChange,
        controller: externalController,
        invalid = false,
        unavailable,
        min,
        max,
        locale,
        disabled = false,
        readOnly = false,
        required = false,
        form,
        onOpenCalendar,
        onRegisterClear,
        onRegisterFocus,
        onKeyDown,
        segmentProps,
        separatorProps,
        children,
        className,
        style,
        ...rest
    } = props;

    const initialValueRef = useRef<string | null>(value);
    const lastEmittedIsoRef = useRef<string | null>(value);
    const prevExternalIsoRef = useRef<string | null>(value);
    const latestValueRef = useRef<string | null>(value);
    const lastHasInputRef = useRef<boolean>(value !== null);
    latestValueRef.current = value;

    const internalController = useMemo(() => createDateInputController(), []);
    const compositeController = useMemo(
        () => composeDateInputControllers(internalController, externalController),
        [externalController, internalController]
    );

    const syncControllerToValue = useCallback(
        (targetValue: string | null) => {
            lastEmittedIsoRef.current = targetValue;
            prevExternalIsoRef.current = targetValue;
            if (targetValue === null) {
                internalController.clear();
            } else {
                internalController.setValue(targetValue);
            }
        },
        [internalController]
    );

    useEffect(() => {
        if (value === prevExternalIsoRef.current) {
            return;
        }
        prevExternalIsoRef.current = value;

        if (value === lastEmittedIsoRef.current) {
            return;
        }

        lastEmittedIsoRef.current = value;
        if (value === null) {
            internalController.clear();
        } else {
            internalController.setValue(value);
        }
    }, [internalController, value]);

    useEffect(() => {
        if (!onRegisterClear) return;
        return onRegisterClear(() => {
            lastEmittedIsoRef.current = null;
            prevExternalIsoRef.current = null;
            internalController.clear();
        });
    }, [internalController, onRegisterClear]);

    useEffect(() => {
        if (!onRegisterFocus) return;
        return onRegisterFocus(() => {
            internalController.focus();
        });
    }, [internalController, onRegisterFocus]);

    const handleValueChange = useCallback(
        (nextIso: string | null, details: ChangeDetails<DateInputValueChangeReason>) => {
            lastEmittedIsoRef.current = nextIso;
            if (details.reason === "reset") {
                queueMicrotask(() => {
                    const targetValue = latestValueRef.current;
                    if (lastEmittedIsoRef.current !== targetValue) {
                        syncControllerToValue(targetValue);
                    }
                });
                return;
            }
            const accepted = onIsoChange(nextIso, details);
            if (details.canceled || accepted === false) {
                queueMicrotask(() => {
                    const targetValue = latestValueRef.current;
                    if (nextIso !== null || targetValue !== null) {
                        syncControllerToValue(targetValue);
                    }
                });
            }
        },
        [onIsoChange, syncControllerToValue]
    );

    const handleKeyDown = useCallback(
        (event: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(event);
            if (!event.defaultPrevented && event.key === "ArrowDown" && event.altKey) {
                event.preventDefault();
                onOpenCalendar?.();
            }
        },
        [onKeyDown, onOpenCalendar]
    );

    return (
        <UiSdkDateInput
            {...rest}
            aria-invalid={invalid ? "true" : rest["aria-invalid"]}
            className={className}
            controller={compositeController}
            data-invalid={dataAttr(invalid)}
            data-readonly={dataAttr(readOnly)}
            data-required={dataAttr(required)}
            defaultValue={initialValueRef.current}
            disabled={disabled}
            form={form}
            locale={locale}
            max={max}
            min={min}
            onKeyDown={handleKeyDown}
            onValueChange={handleValueChange}
            readOnly={readOnly}
            required={required}
            style={style as CSSProperties | undefined}
            unavailable={unavailable}
        >
            {(state) => {
                if (onHasInputChange) {
                    const hasInput = state.segments.some((s) => s.editable && !s.empty);
                    if (hasInput !== lastHasInputRef.current) {
                        lastHasInputRef.current = hasInput;
                        queueMicrotask(() => onHasInputChange(hasInput));
                    }
                }
                if (typeof children === "function") {
                    return children(state);
                }
                if (children !== undefined) {
                    return children;
                }

                const isInvalid = Boolean(invalid || state.invalid);

                return state.segments.map((segment) => {
                    if (segment.editable) {
                        return (
                            <UiSdkDateInputSegment
                                key={segment.key}
                                {...segmentProps}
                                aria-invalid={isInvalid ? "true" : undefined}
                                data-invalid={dataAttr(isInvalid)}
                                segment={segment}
                            />
                        );
                    }

                    return (
                        <UiSdkDateInputSegment
                            key={segment.key}
                            {...separatorProps}
                            segment={segment}
                        />
                    );
                });
            }}
        </UiSdkDateInput>
    );
}
