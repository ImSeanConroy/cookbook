import { query } from "../common/config/database.config";
import type { Ingredient } from "../common/schema/recipe.schema";

/**
 * Creates a new ingredient for a given recipe.
 *
 * @param recipeId - The ID of the recipe the ingredient belongs to
 * @param data - The ingredient data (name and quantity)
 * @returns The created ingredient object
 */
export const create = async (
  recipeId: string,
  data: Ingredient,
): Promise<Ingredient> => {
  const res = await query<Ingredient>(
    `INSERT INTO ingredients (recipe_id, name, quantity, unit, optional) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING name, quantity, unit, optional`,
    [recipeId, data.name, data.quantity, data.unit, data.optional ?? false]
  );

  return res[0];
};

/**
 * Retrieves all ingredients associated with a specific recipe.
 *
 * @param recipeId - The ID of the recipe
 * @returns An array of ingredient objects
 */
export const findByRecipeId = async (
  recipeId: string,
): Promise<Ingredient[]> => {
  const res = await query<Ingredient>(
    `SELECT name, quantity, unit, optional
     FROM ingredients 
     WHERE recipe_id = $1 
     ORDER BY name ASC`,
    [recipeId],
  );

  return res;
};

/**
 * Deletes all ingredients for a specific recipe.
 *
 * @param recipe_id - The ID of the recipe
 * @returns void
 */
export const deleteByRecipeId = async (
  recipeId: string
): Promise<void> => {
  await query(`DELETE FROM ingredients WHERE recipe_id = $1`, [
    recipeId,
  ]);
};
