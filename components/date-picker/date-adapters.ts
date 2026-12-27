import { todayDate } from "@ui-sdk/core/date";
import type { DateMatcher, DateMatchers } from "@ui-sdk/react/calendar";
import dayjs from "dayjs";
import type { MutableRefObject, Ref } from "react";

export function combineRefs<T>(...refs: (Ref<T> | undefined)[]): (node: T | null) => void {
    return (node) => {
        for (const ref of refs) {
            if (!ref) continue;
            if (typeof ref === "function") {
                ref(node);
            } else {
                (ref as MutableRefObject<T | null>).current = node;
            }
        }
    };
}

export interface DreamyDateRange {
    start: Date | null;
    end: Date | null;
}

function pad2(n: number): string {
    return String(n).padStart(2, "0");
}

function pad4(n: number): string {
    if (n < 0) {
        return `-${String(Math.abs(n)).padStart(4, "0")}`;
    }
    return String(n).padStart(4, "0");
}

const MAX_PREDICATE_SCAN_DAYS = 3660;

export function getTodayIso(today?: string, timeZone?: string): string {
    if (today) return today;
    return todayDate(timeZone);
}

export function isIsoDateWithinBounds(
    iso: string | null | undefined,
    options: {
        minDate?: Date;
        maxDate?: Date;
        min?: string;
        max?: string;
    }
): boolean {
    if (!iso) return false;
    const minIso = options.min ?? jsDateToIsoDate(options.minDate) ?? undefined;
    const maxIso = options.max ?? jsDateToIsoDate(options.maxDate) ?? undefined;
    if (minIso && iso < minIso) return false;
    if (maxIso && iso > maxIso) return false;
    return true;
}

function matchesSingleMatcher(iso: string, matcher: DateMatcher): boolean {
    if (typeof matcher === "string") {
        return iso === matcher;
    }
    if (typeof matcher === "function") {
        return matcher(iso);
    }
    if ("from" in matcher) {
        return iso >= matcher.from && iso <= matcher.to;
    }
    if ("weekday" in matcher) {
        const parsed = isoDateToJsDate(iso);
        return parsed ? matcher.weekday.includes(parsed.getDay()) : false;
    }
    if ("before" in matcher) {
        return iso < matcher.before;
    }
    return iso > matcher.after;
}

export function matchesDateMatchers(
    iso: string | null | undefined,
    matchers: DateMatchers | null | undefined
): boolean {
    if (!iso || !matchers) {
        return false;
    }
    const list = Array.isArray(matchers) ? matchers : [matchers];
    return list.some((matcher) => matchesSingleMatcher(iso, matcher));
}

export function isPresetDateAllowed(
    date: Date | null | undefined,
    options: {
        minDate?: Date;
        maxDate?: Date;
        min?: string;
        max?: string;
        unavailable?: DateMatchers;
    }
): boolean {
    if (!date) return false;
    const iso = jsDateToIsoDate(date);
    if (!iso) return false;
    if (!isIsoDateWithinBounds(iso, options)) return false;
    if (matchesDateMatchers(iso, options.unavailable)) return false;
    return true;
}

function rangeMatchesSingleMatcher(
    startIso: string,
    endIso: string,
    start: dayjs.Dayjs,
    days: number,
    matcher: DateMatcher
): boolean {
    if (typeof matcher === "string") {
        return matcher >= startIso && matcher <= endIso;
    }
    if ("from" in matcher) {
        return matcher.from <= endIso && matcher.to >= startIso;
    }
    if ("before" in matcher) {
        return startIso < matcher.before;
    }
    if ("after" in matcher) {
        return endIso > matcher.after;
    }
    if ("weekday" in matcher) {
        if (matcher.weekday.length === 0) return false;
        if (days >= 7) return true;
        const startWeekday = start.day();
        for (let offset = 0; offset < days; offset++) {
            if (matcher.weekday.includes((startWeekday + offset) % 7)) {
                return true;
            }
        }
        return false;
    }
    if (days > MAX_PREDICATE_SCAN_DAYS) {
        return matcher(startIso) || matcher(endIso);
    }
    for (let offset = 0; offset < days; offset++) {
        const iso = jsDateToIsoDate(start.add(offset, "day").toDate());
        if (iso && matcher(iso)) {
            return true;
        }
    }
    return false;
}

export function isPresetRangeAllowed(
    range: DreamyDateRange | null | undefined,
    options: {
        minDate?: Date;
        maxDate?: Date;
        min?: string;
        max?: string;
        minDays?: number;
        maxDays?: number;
        unavailable?: DateMatchers;
        allowUnavailable?: boolean;
    }
): boolean {
    if (!range?.start || !range?.end) return false;
    const start = dayjs(range.start).startOf("day");
    const end = dayjs(range.end).startOf("day");
    if (!start.isValid() || !end.isValid() || end.isBefore(start, "day")) return false;

    const startIso = jsDateToIsoDate(range.start);
    const endIso = jsDateToIsoDate(range.end);
    if (!startIso || !endIso) return false;

    if (!isPresetDateAllowed(range.start, options) || !isPresetDateAllowed(range.end, options)) {
        return false;
    }

    const days = end.diff(start, "day") + 1;
    if (options.minDays !== undefined && days < options.minDays) return false;
    if (options.maxDays !== undefined && days > options.maxDays) return false;

    if (options.unavailable && !options.allowUnavailable) {
        const list = Array.isArray(options.unavailable)
            ? options.unavailable
            : [options.unavailable];
        if (list.some((matcher) => rangeMatchesSingleMatcher(startIso, endIso, start, days, matcher))) {
            return false;
        }
    }

    return true;
}

export function jsDateToIsoDate(date: Date | null | undefined): string | null {
    if (!date || Number.isNaN(date.getTime())) {
        return null;
    }
    return `${pad4(date.getFullYear())}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function isoDateToJsDate(iso: string | null | undefined): Date | null {
    if (!iso) {
        return null;
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!match) {
        return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) {
        return null;
    }
    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }
    return date;
}

export function rangeToIsoRange(
    range: DreamyDateRange | null | undefined
): [string, string] | null {
    if (!range?.start || !range?.end) {
        return null;
    }
    const start = jsDateToIsoDate(range.start);
    const end = jsDateToIsoDate(range.end);
    if (!start || !end) {
        return null;
    }
    return [start, end];
}

export function isoRangeToRange(
    iso: readonly [string, string] | null | undefined
): DreamyDateRange | null {
    if (!iso || iso.length < 2) {
        return null;
    }
    return {
        start: isoDateToJsDate(iso[0]),
        end: isoDateToJsDate(iso[1])
    };
}
