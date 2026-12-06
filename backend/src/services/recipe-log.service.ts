import * as RecipeLogRepo from "../repositories/recipe-log.repository";
import { NotFoundException } from "../utils/app-error";
import type { RecipeLog } from "../common/interface/db.interface";
import type { CreateRecipeLogInput } from "../common/schema/recipe-log.schema";

/**
 * Creates a new recipe log for an authenticated user and recipe.
 *
 * @param userId - The ID of the user creating the recipe log
 * @param recipeId - The ID of the recipe being logged
 * @returns The created bookmark object
 */
export const createRecipeLogService = async (
  userId: string,
  recipeId: string,
  data: CreateRecipeLogInput
): Promise<RecipeLog> => {
  return await RecipeLogRepo.create(userId, recipeId, data);
};

/**
 * Gets recipe logs for an authenticated user and recipe.
 *
 * @param userId - The ID of the user creating the recipe log
 * @param recipeId - The ID of the recipe being logged
 * @returns The created bookmark object
 */
export const getRecipeLogByIdService = async (
  userId: string,
  recipeId: string
): Promise<RecipeLog | null> => {
  return await RecipeLogRepo.findByUserAndRecipeId(userId, recipeId);
};

/**
 * Deletes an existing recipe log by user ID and recipe ID.
 *
 * @param userId - The ID of the user removing the recipe log
 * @param recipeId - The ID of the recipe
 * @throws NotFoundException if the recipe log does not exist
 */
export const deleteRecipeLogService = async (
  userId: string,
  recipeId: string
): Promise<void> => {
  const existing = await RecipeLogRepo.findByUserAndRecipeId(userId, recipeId);
  if (!existing) {
    throw new NotFoundException("Recipe log not found");
  }
  await RecipeLogRepo.deleteByUserAndRecipeId(userId, recipeId);
};