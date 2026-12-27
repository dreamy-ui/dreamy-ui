import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const textConfig = { transform(props, { map }) {
  const { variant, size, ...rest } = props;
  return {
    textStyle: size ?? map(variant, (v) => v === "heading" ? "xl" : void 0),
    fontWeight: map(variant, (v) => v === "heading" ? "bold" : v === "link" ? "semibold" : void 0),
    fontFamily: map(variant, (v) => v === "heading" ? "heading" : void 0),
    transition: map(variant, (v) => v === "link" ? "colors" : void 0),
    _hover: { color: map(variant, (v) => v === "link" ? "fg.max" : void 0) },
    ...rest
  };
} }

export function textRaw(styles) {
  const s = getPatternStyles(textConfig, styles || {})
  return textConfig.transform(s, patternFns)
}

export const text = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function text(styles = {}) {
  return css(textRaw(styles))
}), { raw: textRaw, propKeys: ["size","variant"] })