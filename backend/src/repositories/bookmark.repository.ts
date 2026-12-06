import { query } from "../common/config/database.config";
import { logger } from "../common/config/logger.config";
import type { Bookmark } from "../common/interface/db.interface";

/**
 * Creates a new bookmark or returns existing if conflict.
 */
export const create = async (
  userId: string, 
  recipeId: string
): Promise<Bookmark> => {
  const res = await query<Bookmark>(
    `INSERT INTO bookmarks (user_id, recipe_id) 
     VALUES ($1, $2) 
     ON CONFLICT (user_id, recipe_id) DO UPDATE SET created_at = CURRENT_TIMESTAMP 
     RETURNING id, user_id, recipe_id, created_at`,
    [userId, recipeId]
  );
  return res[0];
};

/**
 * Deletes a bookmark by user ID and recipe ID.
 */
export const deleteByUserAndRecipeId = async (
  userId: string,
  recipeId: string
): Promise<void> => {
  const res = await query(
    `DELETE FROM bookmarks 
     WHERE user_id = $1 AND recipe_id = $2 
     RETURNING id`,
    [userId, recipeId]
  );

  if (res.length === 0) {
    logger.warn("Bookmark not found for deletion", {
      context: "BookmarkRepository",
      userId,
      recipeId,
    });
  }
};

/**
 * Finds a bookmark by user ID and recipe ID.
 */
export const findByUserAndRecipeId = async (
  userId: string,
  recipeId: string
): Promise<Bookmark | null> => {
  const res = await query<Bookmark>(
    `SELECT id, user_id, recipe_id, created_at FROM bookmarks
     WHERE user_id = $1 AND recipe_id = $2`,
    [userId, recipeId]
  );
  return res[0] || null;
};