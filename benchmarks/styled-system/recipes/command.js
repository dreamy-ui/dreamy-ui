import { createSlotRecipe } from './runtime';

const commandConfig = {"name":"command","slots":["root","inputWrapper","inputIcon","input","list","empty","status","group","groupLabel","item","itemIcon","itemText","shortcut","separator","footer","hint","dialogContent","srOnly"],"defaultVariants":{"size":"md","variant":"inline"},"variantMap":{"variant":["inline","plain"],"size":["sm","md","lg"]}}

export const command = /* @__PURE__ */ createSlotRecipe(commandConfig)