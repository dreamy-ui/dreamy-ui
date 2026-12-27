import { createSlotRecipe } from './runtime';

const segmentedControlConfig = {"name":"segmentedControl","className":"segmented-control","slots":["root","indicator","item"],"defaultVariants":{"size":"md","variant":"filled"},"variantMap":{"variant":["filled","surface","outline"],"size":["sm","md","lg"],"fitted":["true"]}}

export const segmentedControl = /* @__PURE__ */ createSlotRecipe(segmentedControlConfig)