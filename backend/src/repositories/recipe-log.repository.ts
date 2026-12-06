import { query } from "../common/config/database.config";
import { logger } from "../common/config/logger.config";
import type { RecipeLog } from "../common/interface/db.interface";
import type { CreateRecipeLogInput } from "../common/schema/recipe-log.schema";

/**
 * Creates a new recipe log or returns existing if conflict.
 */
export const create = async (
  userId: string, 
  recipeId: string, 
  data: CreateRecipeLogInput
): Promise<RecipeLog> => {
  const res = await query<RecipeLog>(
    `INSERT INTO recipe_logs (user_id, recipe_id, note, cooking_result, rating) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, user_id, recipe_id, note, cooking_result, rating, created_at`,
    [userId, recipeId, data.note ?? null, data.cooking_result, data.rating]
  );
  return res[0];
};

/**
 * Deletes a recipe logs by user ID and recipe ID.
 */
export const deleteByUserAndRecipeId = async (
  userId: string,
  recipeId: string
): Promise<void> => {
  const res = await query(
    `DELETE FROM recipe_logs
     WHERE user_id = $1 AND recipe_id = $2
     RETURNING id`,
    [userId, recipeId]
  );

  if (res.length === 0) {
    logger.warn("RecipeLog not found for deletion", {
      context: "RecipeLogRepository",
      userId,
      recipeId,
    });
  }
};

/**
 * Finds recipe logs by user ID and recipe ID.
 */
export const findByUserAndRecipeId = async (
  userId: string,
  recipeId: string
): Promise<RecipeLog[] | null> => {
  const res = await query<RecipeLog>(
    `SELECT id, user_id, recipe_id, note, cooking_result, rating, created_at FROM recipe_logs
     WHERE user_id = $1 AND recipe_id = $2`,
    [userId, recipeId]
  );
  return res || null;
};