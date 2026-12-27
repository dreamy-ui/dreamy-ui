import type { ConditionalValue, SystemStyleObject } from '../types/system';

export interface HeadingProperties {
  size?: ConditionalValue<"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl">
  variant?: ConditionalValue<"heading" | "link">
}

type HeadingRestStyles = Omit<SystemStyleObject, keyof HeadingProperties>

interface HeadingStyles extends HeadingProperties, HeadingRestStyles {}

interface HeadingPatternFn {
  (styles?: HeadingStyles): string
  raw: (styles?: HeadingStyles) => SystemStyleObject
  propKeys: Array<keyof HeadingProperties>
}

export declare function headingRaw(styles?: HeadingStyles): SystemStyleObject;

export declare const heading: HeadingPatternFn;