import type { RecipeEntity } from "../common/interface/db.interface";
import type { RecipeInput } from "../common/schema/recipe.schema";

/**
 * Maps the nested API input (meta / nutrition / media) to the flat shape
 * used by the repository and the `recipes` table.
 *
 * Note: `ingredients` and `steps` are intentionally not included here;
 * they live in their own tables and are handled separately by the service.
 */
export const toRecipeEntity = (
  input: RecipeInput
): Omit<RecipeEntity, "id" | "bookmarked" | "createdAt" | "updatedAt"> => ({
  title: input.title,
  subtitle: input.subtitle,
  description: input.description,
  cookTime: input.meta.cookTime,
  servings: input.meta.servings,
  difficulty: input.meta.difficulty,
  // Zod already applies `.default(false)`, so no fallback is needed here.
  includeInMealPlan: input.meta.includeInMealPlan,
  mealTypes: input.meta.mealTypes,
  dietaryPreferences: input.meta.dietaryPreferences,
  cuisine: input.meta.cuisine,
  imageUrl: input.media.imageUrl,
  calories: input.nutrition.calories,
  protein: input.nutrition.protein,
  carbs: input.nutrition.carbs,
  fat: input.nutrition.fat,
  sugars: input.nutrition.sugars,
  fiber: input.nutrition.fiber,
  saturatedFat: input.nutrition.saturatedFat,
  sodium: input.nutrition.sodium,
});