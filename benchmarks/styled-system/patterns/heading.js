import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const headingConfig = {
  transform(props, { map }) {
    const { variant, size, ...rest } = props;
    return {
      textStyle: size ?? map(variant, (v) => v === "heading" ? "xl" : void 0),
      fontWeight: map(variant, (v) => v === "heading" ? "bold" : v === "link" ? "semibold" : void 0),
      fontFamily: map(variant, (v) => v === "heading" ? "heading" : void 0),
      transition: map(variant, (v) => v === "link" ? "colors" : void 0),
      _hover: { color: map(variant, (v) => v === "link" ? "fg.max" : void 0) },
      ...rest
    };
  },
  defaultValues: { variant: "heading" }
}

export function headingRaw(styles) {
  const s = getPatternStyles(headingConfig, styles || {})
  return headingConfig.transform(s, patternFns)
}

export const heading = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function heading(styles = {}) {
  return css(headingRaw(styles))
}), { raw: headingRaw, propKeys: ["size","variant"] })