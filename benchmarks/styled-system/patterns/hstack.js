import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const hstackConfig = {
  transform(props) {
    const { justify, gap, align, ...rest } = props;
    return {
      display: "flex",
      flexDirection: "row",
      alignItems: align,
      justifyContent: justify,
      gap,
      ...rest
    };
  },
  defaultValues: {
    gap: "8px",
    align: "center"
  }
}

export function hstackRaw(styles) {
  const s = getPatternStyles(hstackConfig, styles || {})
  return hstackConfig.transform(s, patternFns)
}

export const hstack = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function hstack(styles = {}) {
  return css(hstackRaw(styles))
}), { raw: hstackRaw, propKeys: ["align","gap","justify"] })