import { createSlotRecipe } from './runtime';

const toastConfig = {"name":"toast","slots":["region","root","container","title","description","icon","action","cancel","close"]}

export const toast = /* @__PURE__ */ createSlotRecipe(toastConfig)