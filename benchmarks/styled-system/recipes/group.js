import { createRecipe } from './runtime';

const groupConfig = {"name":"group","defaultVariants":{"attached":false,"orientation":"horizontal"},"compoundVariants":[{"attached":true,"orientation":"horizontal","className":"group--compound__attached_true__orientation_horizontal"},{"attached":true,"orientation":"vertical","className":"group--compound__attached_true__orientation_vertical"}],"variantMap":{"orientation":["horizontal","vertical"],"attached":["true","false"],"grow":["true"],"stacking":["first-on-top","last-on-top"]}}

export const group = /* @__PURE__ */ createRecipe(groupConfig)