import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const stackConfig = {
  transform(props) {
    const { direction, gap, align, justify, ...rest } = props;
    return {
      display: "flex",
      flexDirection: direction === "horizontal" ? "row" : "column",
      alignItems: align,
      justifyContent: justify,
      gap,
      ...rest
    };
  },
  defaultValues: {
    direction: "vertical",
    gap: "8px",
    align: "center"
  }
}

export function stackRaw(styles) {
  const s = getPatternStyles(stackConfig, styles || {})
  return stackConfig.transform(s, patternFns)
}

export const stack = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function stack(styles = {}) {
  return css(stackRaw(styles))
}), { raw: stackRaw, propKeys: ["align","direction","gap","justify"] })