"use client";

import { ChevronLeftIcon, ChevronRightIcon, dataAttr } from "@dreamy-ui/react";
import {
    type CalendarDayState,
    CalendarDay as UiSdkCalendarDay,
    CalendarGrid as UiSdkCalendarGrid,
    CalendarHeading as UiSdkCalendarHeading,
    CalendarMonthSelect as UiSdkCalendarMonthSelect,
    CalendarNext as UiSdkCalendarNext,
    CalendarPrevious as UiSdkCalendarPrevious,
    CalendarWeekday as UiSdkCalendarWeekday,
    CalendarWeekdays as UiSdkCalendarWeekdays,
    CalendarWeeks as UiSdkCalendarWeeks,
    CalendarYearSelect as UiSdkCalendarYearSelect
} from "@ui-sdk/react/calendar";
import type { CSSProperties, ComponentProps, ReactNode } from "react";
import { css, cx } from "styled-system/css";
import { type HTMLDreamyProps, splitCssProps } from "styled-system/jsx";
import { Box, type BoxProps } from "../box";
import { Flex, type FlexProps } from "../flex";
import { Icon } from "../icon";
import { IconButton, type IconButtonProps } from "../icon-button";
import { useDatePickerUi } from "./date-picker-ui-context";

type UiSdkSelectBaseProps = ComponentProps<typeof UiSdkCalendarMonthSelect>;

export interface PickerSelectProps
    extends Omit<HTMLDreamyProps<"select">, "value" | "defaultValue" | "children" | "render">,
        Pick<UiSdkSelectBaseProps, "children" | "render"> {}

export function UiSdkPickerMonthSelect(props: PickerSelectProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarMonthSelect
            {...(domProps as unknown as UiSdkSelectBaseProps)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export function UiSdkPickerYearSelect(props: PickerSelectProps) {
    const { className, style, ...rest } = props;
    const [cssProps, domProps] = splitCssProps(rest);

    return (
        <UiSdkCalendarYearSelect
            {...(domProps as unknown as ComponentProps<typeof UiSdkCalendarYearSelect>)}
            className={cx(className as string | undefined, css(cssProps))}
            style={style as CSSProperties | undefined}
        />
    );
}

export interface UiSdkPickerHeaderProps extends Omit<FlexProps, "direction"> {
    previousButtonProps?: Partial<IconButtonProps>;
    nextButtonProps?: Partial<IconButtonProps>;
    titleProps?: BoxProps;
    showMonthSelect?: boolean;
    showYearSelect?: boolean;
    monthSelectProps?: PickerSelectProps;
    yearSelectProps?: PickerSelectProps;
    children?: ReactNode;
}

export function UiSdkPickerHeader(props: UiSdkPickerHeaderProps) {
    const {
        previousButtonProps,
        nextButtonProps,
        titleProps,
        showMonthSelect,
        showYearSelect,
        monthSelectProps,
        yearSelectProps,
        children,
        ...rest
    } = props;

    return (
        <Flex
            alignItems="center"
            gap={2}
            justifyContent="space-between"
            w="full"
            {...rest}
        >
            {children !== undefined ? (
                children
            ) : (
                <>
                    <UiSdkCalendarPrevious
                        aria-label="Previous month"
                        render={
                            <IconButton
                                aria-label="Previous month"
                                size="sm"
                                type="button"
                                variant="ghost"
                                {...previousButtonProps}
                            />
                        }
                    >
                        <Icon render={<ChevronLeftIcon />} />
                    </UiSdkCalendarPrevious>
                    {showMonthSelect || showYearSelect ? (
                        <Flex
                            alignItems="center"
                            gap={1.5}
                            justifyContent="center"
                        >
                            <UiSdkCalendarHeading
                                render={
                                    <Box
                                        render={<h2 />}
                                        srOnly
                                        {...titleProps}
                                    />
                                }
                            />
                            {showMonthSelect ? (
                                <UiSdkPickerMonthSelect {...monthSelectProps} />
                            ) : null}
                            {showYearSelect ? (
                                <UiSdkPickerYearSelect {...yearSelectProps} />
                            ) : null}
                        </Flex>
                    ) : (
                        <UiSdkCalendarHeading
                            render={
                                <Box
                                    render={<h2 />}
                                    {...titleProps}
                                />
                            }
                        />
                    )}
                    <UiSdkCalendarNext
                        aria-label="Next month"
                        render={
                            <IconButton
                                aria-label="Next month"
                                size="sm"
                                type="button"
                                variant="ghost"
                                {...nextButtonProps}
                            />
                        }
                    >
                        <Icon render={<ChevronRightIcon />} />
                    </UiSdkCalendarNext>
                </>
            )}
        </Flex>
    );
}

export interface UiSdkCalendarMonthsProps extends BoxProps {
    gridId?: string;
    offset?: number;
    months?: number;
    hasFooter?: boolean;
    renderDay?: (state: CalendarDayState) => ReactNode;
    showSelectionIndicator?: boolean;
}

export interface UiSdkPickerCalendarProps extends Omit<UiSdkCalendarMonthsProps, "months" | "hasFooter"> {}

function CalendarMonthGrid({
    gridId,
    offset,
    renderDay,
    showSelectionIndicator
}: {
    gridId?: string;
    offset: number;
    renderDay?: (state: CalendarDayState) => ReactNode;
    showSelectionIndicator: boolean;
}) {
    return (
        <UiSdkCalendarGrid
            id={gridId}
            offset={offset}
        >
            <UiSdkCalendarWeekdays>
                {(index) => (
                    <UiSdkCalendarWeekday
                        index={index}
                        key={index}
                    />
                )}
            </UiSdkCalendarWeekdays>
            <UiSdkCalendarWeeks>
                {(cell) => (
                    <UiSdkCalendarDay
                        key={cell.date}
                        value={cell.date}
                    >
                        {(state) =>
                            renderDay ? (
                                renderDay(state)
                            ) : (
                                <>
                                    {showSelectionIndicator && state.selected ? (
                                        <div data-part="indicator" />
                                    ) : null}
                                    {state.label}
                                </>
                            )
                        }
                    </UiSdkCalendarDay>
                )}
            </UiSdkCalendarWeeks>
        </UiSdkCalendarGrid>
    );
}

export function UiSdkCalendarMonths(props: UiSdkCalendarMonthsProps) {
    const {
        gridId,
        offset,
        months,
        hasFooter = false,
        renderDay,
        showSelectionIndicator = true,
        ...boxProps
    } = props;

    const monthCount = Math.max(1, Math.floor(months ?? 1) || 1);

    return (
        <Box
            {...boxProps}
            data-months={monthCount > 1 ? monthCount : undefined}
            data-no-footer={dataAttr(!hasFooter)}
        >
            {offset !== undefined ? (
                <CalendarMonthGrid
                    gridId={gridId}
                    offset={offset}
                    renderDay={renderDay}
                    showSelectionIndicator={showSelectionIndicator}
                />
            ) : monthCount > 1 ? (
                <div
                    data-months={monthCount}
                    data-slot="calendar-grids"
                >
                    {Array.from({ length: monthCount }, (_, index) => (
                        <CalendarMonthGrid
                            gridId={
                                index === 0 ? gridId : gridId ? `${gridId}-${index}` : undefined
                            }
                            key={index}
                            offset={index}
                            renderDay={renderDay}
                            showSelectionIndicator={showSelectionIndicator}
                        />
                    ))}
                </div>
            ) : (
                <CalendarMonthGrid
                    gridId={gridId}
                    offset={0}
                    renderDay={renderDay}
                    showSelectionIndicator={showSelectionIndicator}
                />
            )}
        </Box>
    );
}

export function UiSdkPickerCalendar(props: UiSdkPickerCalendarProps) {
    const { hasFooter, months } = useDatePickerUi();

    return (
        <UiSdkCalendarMonths
            hasFooter={hasFooter}
            months={months}
            {...props}
        />
    );
}
