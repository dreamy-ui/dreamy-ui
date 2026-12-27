import type { ConditionalValue } from '../types/system';
import type { ConfigRecipeRuntimeFn, RecipeVariantMap } from '../types/recipe';

export type SpanVariant = {}

export type SpanVariantProps = {
  [K in keyof SpanVariant]?: ConditionalValue<SpanVariant[K]>
}

export type SpanVariantMap = RecipeVariantMap<SpanVariant>

export type SpanRecipe = ConfigRecipeRuntimeFn<SpanVariantProps, SpanVariantMap>

export declare const span: SpanRecipe;