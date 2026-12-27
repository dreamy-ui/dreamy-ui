import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const vstackConfig = {
  transform(props) {
    const { justify, gap, align, ...rest } = props;
    return {
      display: "flex",
      flexDirection: "column",
      alignItems: align,
      justifyContent: justify,
      gap,
      ...rest
    };
  },
  defaultValues: {
    gap: "8px",
    align: "start"
  }
}

export function vstackRaw(styles) {
  const s = getPatternStyles(vstackConfig, styles || {})
  return vstackConfig.transform(s, patternFns)
}

export const vstack = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function vstack(styles = {}) {
  return css(vstackRaw(styles))
}), { raw: vstackRaw, propKeys: ["align","gap","justify"] })