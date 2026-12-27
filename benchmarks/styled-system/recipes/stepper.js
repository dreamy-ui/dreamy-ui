import { createSlotRecipe } from './runtime';

const stepperConfig = {"name":"stepper","slots":["root","list","item","trigger","indicator","title","description","separator","content","completedContent","nextTrigger","prevTrigger"],"defaultVariants":{"scheme":"primary","size":"md","variant":"solid"},"variantMap":{"variant":["solid","subtle"],"scheme":["primary","secondary","success","warning","error","info","none"],"size":["sm","md","lg"]}}

export const stepper = /* @__PURE__ */ createSlotRecipe(stepperConfig)