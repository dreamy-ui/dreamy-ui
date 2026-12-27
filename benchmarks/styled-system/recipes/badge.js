import { createRecipe } from './runtime';

const badgeConfig = {"name":"badge","defaultVariants":{"dot":false,"scheme":"primary","variant":"pill"},"compoundVariants":[{"scheme":"none","variant":"pillOutline","className":"badge--compound__scheme_none__variant_pillOutline"}],"variantMap":{"variant":["outline","subtle","plain","pill","pillOutline"],"dot":["true","false"],"scheme":["primary","secondary","success","warning","error","info","none"],"dotScheme":["primary","secondary","success","warning","error","info","none"]}}

export const badge = /* @__PURE__ */ createRecipe(badgeConfig)