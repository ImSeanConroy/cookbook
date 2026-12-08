import { z } from "zod";
import { registry } from "../../lib/openapi";
import { COOKING_RESULTS } from "../constants/recipe.constants";

export const recipeLogIdSchema = registry.register("RecipeLogId", z.uuid());

export const recipeLogRecipeIdSchema = z.uuid();

export const cookingResultSchema = registry.register(
  "CookingResult",
  z.enum(COOKING_RESULTS)
);

const noteSchema = z.string().trim().max(2000).nullable();

export const createRecipeLogSchema = registry.register(
  "CreateRecipeLogInput",
  z.object({
    note: noteSchema.optional().default(null),
    cooking_result: cookingResultSchema.default("success"),
  })
);

export const updateRecipeLogSchema = registry.register(
  "UpdateRecipeLogInput",
  z.object({
    note: noteSchema.optional(),
    cooking_result: cookingResultSchema.optional(),
  })
);

export const recipeLogResponseSchema = registry.register(
  "RecipeLog",
  z.object({
    id: z.uuid(),
    userId: z.string(),
    recipeId: z.uuid(),
    note: z.string().nullable(),
    cookingResult: cookingResultSchema,
    createdAt: z.string(),
  })
);

export type CookingResult = z.infer<typeof cookingResultSchema>;

export type CreateRecipeLogInput = z.infer<typeof createRecipeLogSchema>;
export type UpdateRecipeLogInput = z.infer<typeof updateRecipeLogSchema>;
