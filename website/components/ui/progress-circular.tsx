"use client";

import { dataAttr } from "@dreamy-ui/react";
import {
    Progress as UiSdkProgress,
    ProgressLabel as UiSdkProgressLabel,
    ProgressValue as UiSdkProgressValue,
    type GaugeLabelDetails,
    type NumberFormat
} from "@ui-sdk/react/progress";
import { type HTMLDreamyProps, dreamy } from "styled-system/jsx";
import { type ProgressCircularVariantProps, progressCircular } from "styled-system/recipes";

export type { GaugeLabelDetails, NumberFormat };

interface ProgressCircularOptions {
    /**
     * Current progress value between `min` and `max`. Omit or pass `null` for indeterminate state.
     */
    value?: number | null;
    /**
     * Visible label rendered below the ring via `ProgressLabel`.
     */
    label?: string;
    /**
     * Shows formatted `ProgressValue` inside the center of the ring.
     */
    showValueLabel?: boolean;
    /**
     * Overrides the visible value text inside the ring.
     */
    valueLabel?: string;
    /**
     * The lowest value.
     * @default 0
     */
    min?: number;
    /**
     * The highest value.
     * @default 100
     */
    max?: number;
    /**
     * Forces the indeterminate animation. Otherwise a `null` or missing
     * `value` is indeterminate.
     */
    isIndeterminate?: boolean;
    /**
     * Marks the indicator as disabled.
     */
    disabled?: boolean;
    /**
     * Speed of the indeterminate animation.
     * @default "1.5s"
     */
    speed?: string;
}

export interface ProgressCircularProps
    extends ProgressCircularOptions,
        Omit<
            HTMLDreamyProps<"div">,
            | "defaultValue"
            | "onChange"
            | "min"
            | "max"
            | "value"
            | "aria-valuemax"
            | "aria-valuemin"
            | "aria-valuenow"
        >,
        ProgressCircularVariantProps {
    "aria-label"?: string;
    /**
     * How the value reads for screen readers.
     */
    format?: NumberFormat;
    /**
     * The locale the value is formatted in.
     */
    locale?: string;
    /**
     * Accessible value text function receiving `(value, details)`.
     */
    getValueLabel?: (value: number | null, details: GaugeLabelDetails<number | null>) => string;
    /**
     * Logs state transitions in development builds.
     */
    debug?: boolean;
}

const StyledProgressCircular = dreamy(UiSdkProgress, progressCircular);

const CIRCLE_STYLE = {
    "--radius": "calc(var(--size) / 2 - var(--thickness) / 2)",
    cx: "calc(var(--size) / 2)",
    cy: "calc(var(--size) / 2)",
    r: "var(--radius)",
    fill: "transparent",
    strokeWidth: "var(--thickness)"
} as React.CSSProperties;

/**
 * ProgressCircular component — circular SVG progress indicator.
 *
 * @see Docs https://dreamy-ui.com/docs/components/progress-circular
 *
 * @example
 * ```tsx
 * <ProgressCircular value={60} showValueLabel aria-label="Loading" />
 * ```
 */
export function ProgressCircular(props: ProgressCircularProps) {
    const {
        label,
        showValueLabel,
        valueLabel,
        value,
        min = 0,
        max = 100,
        isIndeterminate: isIndeterminateProp,
        disabled,
        speed = "1.5s",
        children,
        "aria-label": ariaLabel,
        "aria-valuetext": ariaValueText,
        format,
        locale,
        getValueLabel,
        debug,
        style,
        ...rest
    } = props;

    const isIndeterminate = isIndeterminateProp ?? value == null;
    const safeMin = Number.isFinite(min) ? min : 0;
    const safeMax = Math.max(safeMin, Number.isFinite(max) ? max : 100);
    const progressValue = isIndeterminate ? null : Number.isFinite(value) ? value! : safeMin;
    const range = safeMax - safeMin;
    const percent =
        progressValue == null
            ? 0
            : range <= 0
              ? progressValue >= safeMax
                  ? 100
                  : 0
              : Math.min(100, Math.max(0, ((progressValue - safeMin) / range) * 100));

    return (
        <StyledProgressCircular
            {...rest}
            aria-label={ariaLabel}
            data-disabled={dataAttr(disabled)}
            data-indeterminate={dataAttr(isIndeterminate)}
            debug={debug}
            format={format}
            getValueLabel={
                getValueLabel ??
                (ariaValueText != null || valueLabel != null
                    ? () => ariaValueText ?? valueLabel ?? ""
                    : undefined)
            }
            locale={locale}
            max={max}
            min={min}
            style={
                {
                    "--speed": speed,
                    ...(style as React.CSSProperties)
                } as React.CSSProperties
            }
            value={progressValue}
        >
            <div data-part="circleContainer">
                <svg
                    aria-hidden="true"
                    data-indeterminate={dataAttr(isIndeterminate)}
                    data-part="circle"
                    style={
                        {
                            width: "var(--size)",
                            height: "var(--size)",
                            "--speed": speed
                        } as React.CSSProperties
                    }
                >
                    <circle
                        data-part="circleTrack"
                        style={CIRCLE_STYLE}
                    />
                    <circle
                        data-indeterminate={dataAttr(isIndeterminate)}
                        data-part="circleRange"
                        style={
                            {
                                ...CIRCLE_STYLE,
                                "--percent": percent,
                                "--circumference":
                                    "calc(2 * 3.14159 * var(--radius))",
                                "--offset":
                                    "calc(var(--circumference) * (100 - var(--percent)) / 100)",
                                strokeDashoffset:
                                    "calc(var(--circumference) * ((100 - var(--percent)) / 100))",
                                strokeDasharray: isIndeterminate
                                    ? undefined
                                    : "var(--circumference)",
                                transformOrigin: "center",
                                transform: "rotate(-90deg)",
                                opacity: !isIndeterminate && percent === 0 ? 0 : undefined
                            } as React.CSSProperties
                        }
                    />
                </svg>
                {showValueLabel ? (
                    <UiSdkProgressValue data-part="valueText">{valueLabel}</UiSdkProgressValue>
                ) : null}
            </div>
            {label ? <UiSdkProgressLabel data-part="label">{label}</UiSdkProgressLabel> : null}
            {children}
        </StyledProgressCircular>
    );
}
