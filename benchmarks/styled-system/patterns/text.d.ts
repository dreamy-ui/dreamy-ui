import type { ConditionalValue, SystemStyleObject } from '../types/system';

export interface TextProperties {
  size?: ConditionalValue<"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl">
  variant?: ConditionalValue<"heading" | "link">
}

type TextRestStyles = Omit<SystemStyleObject, keyof TextProperties>

interface TextStyles extends TextProperties, TextRestStyles {}

interface TextPatternFn {
  (styles?: TextStyles): string
  raw: (styles?: TextStyles) => SystemStyleObject
  propKeys: Array<keyof TextProperties>
}

export declare function textRaw(styles?: TextStyles): SystemStyleObject;

export declare const text: TextPatternFn;