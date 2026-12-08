import { query } from "../common/config/database.config";
import type { RecipeLog } from "../common/interface/db.interface";
import type { CreateRecipeLogInput, UpdateRecipeLogInput } from "../common/schema/recipe-log.schema";

const RECIPE_LOG_COLUMNS = "id, user_id, recipe_id, note, cooking_result, created_at";

/**
 * Creates a new recipe log.
 */
export const create = async (
  userId: string,
  recipeId: string,
  data: CreateRecipeLogInput
): Promise<RecipeLog> => {
  const res = await query<RecipeLog>(
    `INSERT INTO recipe_logs (user_id, recipe_id, note, cooking_result)
     VALUES ($1, $2, $3, $4)
     RETURNING ${RECIPE_LOG_COLUMNS}`,
    [userId, recipeId, data.note ?? null, data.cooking_result]
  );
  return res[0];
};

/**
 * Finds all recipe logs for a user and recipe, newest first.
 */
export const findByUserAndRecipeId = async (
  userId: string,
  recipeId: string
): Promise<RecipeLog[]> => {
  return await query<RecipeLog>(
    `SELECT ${RECIPE_LOG_COLUMNS} FROM recipe_logs
     WHERE user_id = $1 AND recipe_id = $2
     ORDER BY created_at DESC, id DESC`,
    [userId, recipeId]
  );
};

/**
 * Finds a single recipe log by its ID and user ID.
 */
export const findByIdAndUserId = async (
  logId: string,
  userId: string
): Promise<RecipeLog | null> => {
  const res = await query<RecipeLog>(
    `SELECT ${RECIPE_LOG_COLUMNS} FROM recipe_logs
     WHERE id = $1 AND user_id = $2`,
    [logId, userId]
  );
  return res[0] ?? null;
};

/**
 * Updates an existing recipe log by ID and user ID.
 * Only fields present in `data` are changed.
 *
 * @returns The updated log, or null if no log matches the ID and user
 */
export const updateByIdAndUserId = async (
  logId: string,
  userId: string,
  data: UpdateRecipeLogInput
): Promise<RecipeLog | null> => {
  const fields: string[] = [];
  const values: unknown[] = [];

  if (data.note !== undefined) {
    values.push(data.note);
    fields.push(`note = $${values.length}`);
  }
  if (data.cooking_result !== undefined) {
    values.push(data.cooking_result);
    fields.push(`cooking_result = $${values.length}`);
  }

  if (fields.length === 0) {
    return await findByIdAndUserId(logId, userId);
  }

  values.push(logId, userId);

  const res = await query<RecipeLog>(
    `UPDATE recipe_logs SET ${fields.join(", ")}
     WHERE id = $${values.length - 1} AND user_id = $${values.length}
     RETURNING ${RECIPE_LOG_COLUMNS}`,
    values
  );

  return res[0] ?? null;
};

/**
 * Deletes a recipe log by its ID and user ID.
 *
 * @returns true if a log was deleted, false if none matched
 */
export const deleteByIdAndUserId = async (
  logId: string,
  userId: string
): Promise<boolean> => {
  const res = await query(
    `DELETE FROM recipe_logs WHERE id = $1 AND user_id = $2 RETURNING id`,
    [logId, userId]
  );
  return res.length > 0;
};
