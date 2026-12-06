import { z } from "zod";
import { registry } from "../../lib/openapi";
import { COOKING_RESULTS } from "../constants/recipe.constants";

export const cookingResultSchema = registry.register(
  "CookingResult",
  z.enum(COOKING_RESULTS)
);

export const createRecipeLogSchema = registry.register(
  "CreateRecipeLogInput",
  z.object({
    note: z.string().trim().nullable().optional().default(null),
    cooking_result: cookingResultSchema.default("success"),
    rating: z.number().int().min(1).max(5).nullable().optional().default(null),
  })
);

export const updateRecipeLogSchema = registry.register(
  "UpdateRecipeLogInput",
  z.object({
    note: z.string().trim().nullable().optional(),
    cooking_result: cookingResultSchema.optional(),
    rating: z.number().int().min(1).max(5).nullable().optional(),
  })
);

export type CookingResult = z.infer<typeof cookingResultSchema>;

export type CreateRecipeLogInput = z.infer<typeof createRecipeLogSchema>;
export type UpdateRecipeLogInput = z.infer<typeof updateRecipeLogSchema>;