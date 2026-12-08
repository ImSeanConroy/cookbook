import type { CookingResult } from "@/components/forms/log-entry-form.schema";

/**
 * A cooking history entry as returned by the API.
 */
export type RecipeLogType = {
  id: string;
  userId: string;
  recipeId: string;
  note: string | null;
  cookingResult: CookingResult;
  createdAt: string;
};

/**
 * Request body for creating or updating a log entry.
 */
export type RecipeLogInput = {
  note?: string | null;
  cooking_result?: CookingResult;
};
