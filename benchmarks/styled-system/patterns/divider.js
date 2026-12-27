import { getPatternStyles, patternFns } from './runtime';
import { memo } from '../helpers';
import { css } from '../css/index';

const dividerConfig = {
  transform(props, { map }) {
    const { orientation, thickness, color, backgroundColor, background, bg, borderColor, ...rest } = props;
    return {
      "--thickness": thickness,
      width: map(orientation, (v) => v === "vertical" ? void 0 : "100%"),
      height: map(orientation, (v) => v === "horizontal" ? void 0 : "100%"),
      borderTopWidth: map(orientation, (v) => v === "horizontal" ? "var(--thickness)" : "0px"),
      borderLeftWidth: map(orientation, (v) => v === "vertical" ? "var(--thickness)" : "0px"),
      borderStyle: "solid",
      borderColor: color ?? backgroundColor ?? background ?? bg ?? borderColor ?? "border",
      ...rest
    };
  },
  defaultValues: {
    orientation: "horizontal",
    thickness: "1px"
  }
}

export function dividerRaw(styles) {
  const s = getPatternStyles(dividerConfig, styles || {})
  return dividerConfig.transform(s, patternFns)
}

export const divider = /* @__PURE__ */ Object.assign(/* @__PURE__ */ memo(function divider(styles = {}) {
  return css(dividerRaw(styles))
}), { raw: dividerRaw, propKeys: ["color","orientation","thickness"] })