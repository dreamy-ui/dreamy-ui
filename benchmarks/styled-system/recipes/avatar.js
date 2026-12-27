import { createRecipe } from './runtime';

const avatarConfig = {"name":"avatar","defaultVariants":{"scheme":"none","size":"md","variant":"filled"},"variantMap":{"size":["sm","md","lg"],"showBorder":["true"],"scheme":["primary","secondary","success","warning","error","info","none"],"variant":["filled","subtle","outline"]}}

export const avatar = /* @__PURE__ */ createRecipe(avatarConfig)