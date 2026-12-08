import * as RecipeLogRepo from "../repositories/recipe-log.repository";
import * as RecipeRepo from "../repositories/recipe.repository";
import { NotFoundException } from "../utils/app-error";
import type { RecipeLog } from "../common/interface/db.interface";
import type { CreateRecipeLogInput, UpdateRecipeLogInput } from "../common/schema/recipe-log.schema";

/**
 * Treats a blank or whitespace-only note as "no note" so it is stored as NULL.
 * `undefined` is kept so partial updates leave the column untouched.
 */
const normalizeNote = (
  note: string | null | undefined
): string | null | undefined => {
  if (note === undefined || note === null) return note;
  const trimmed = note.trim();
  return trimmed === "" ? null : trimmed;
};

/**
 * Throws if the recipe does not exist, so callers get a 404 instead of a
 * foreign-key violation.
 */
const assertRecipeExists = async (recipeId: string): Promise<void> => {
  if (!(await RecipeRepo.existsById(recipeId))) {
    throw new NotFoundException("Recipe not found");
  }
};

/**
 * Creates a new recipe log for an authenticated user and recipe.
 *
 * @param userId - The ID of the user creating the recipe log
 * @param recipeId - The ID of the recipe being logged
 * @param data - The log details
 * @returns The created recipe log
 * @throws NotFoundException if the recipe does not exist
 */
export const createRecipeLogService = async (
  userId: string,
  recipeId: string,
  data: CreateRecipeLogInput
): Promise<RecipeLog> => {
  await assertRecipeExists(recipeId);

  return await RecipeLogRepo.create(userId, recipeId, {
    ...data,
    note: normalizeNote(data.note) ?? null,
  });
};

/**
 * Gets all recipe logs for an authenticated user and recipe, newest first.
 *
 * @param userId - The ID of the user
 * @param recipeId - The ID of the recipe
 * @returns The user's logs for the recipe (empty if none)
 * @throws NotFoundException if the recipe does not exist
 */
export const getRecipeLogsByRecipeIdService = async (
  userId: string,
  recipeId: string
): Promise<RecipeLog[]> => {
  await assertRecipeExists(recipeId);

  return await RecipeLogRepo.findByUserAndRecipeId(userId, recipeId);
};

/**
 * Updates an existing recipe log owned by the authenticated user.
 *
 * @param userId - The ID of the user updating the recipe log
 * @param logId - The ID of the recipe log entry
 * @param data - The fields to update
 * @returns The updated recipe log
 * @throws NotFoundException if the log does not exist or belongs to another user
 */
export const updateRecipeLogService = async (
  userId: string,
  logId: string,
  data: UpdateRecipeLogInput
): Promise<RecipeLog> => {
  const updated = await RecipeLogRepo.updateByIdAndUserId(logId, userId, {
    ...data,
    note: normalizeNote(data.note),
  });

  if (!updated) {
    throw new NotFoundException("Recipe log not found");
  }

  return updated;
};

/**
 * Deletes a recipe log owned by the authenticated user.
 *
 * @param userId - The ID of the user removing the recipe log
 * @param logId - The ID of the recipe log entry
 * @throws NotFoundException if the log does not exist or belongs to another user
 */
export const deleteRecipeLogService = async (
  userId: string,
  logId: string
): Promise<void> => {
  const deleted = await RecipeLogRepo.deleteByIdAndUserId(logId, userId);

  if (!deleted) {
    throw new NotFoundException("Recipe log not found");
  }
};
