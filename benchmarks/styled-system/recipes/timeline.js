import { createSlotRecipe } from './runtime';

const timelineConfig = {"name":"timeline","slots":["root","item","indicator","connector","content","title","time","description"],"defaultVariants":{"scheme":"primary","size":"md","variant":"solid"},"variantMap":{"variant":["solid","subtle","outline"],"scheme":["primary","secondary","success","warning","error","info","none"],"size":["sm","md","lg"]}}

export const timeline = /* @__PURE__ */ createSlotRecipe(timelineConfig)