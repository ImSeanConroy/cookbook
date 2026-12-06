import { query } from "../common/config/database.config";
import type { Step } from "../common/interface/db.interface";

/**
 * Creates a new step for a specific recipe.
 *
 * @param recipeId - The ID of the recipe the step belongs to
 * @param data - The step data (step number and instruction)
 * @returns The created step object
 */
export const create = async (
  recipeId: string, 
  data: Step
): Promise<Step> => {
  const res = await query<Step>(
    `INSERT INTO steps (recipe_id, step_number, instruction)
     VALUES ($1, $2, $3) 
     RETURNING step_number, instruction`,
    [recipeId, data.step_number, data.instruction]
  );

  return res[0];
};

/**
 * Retrieves all steps for a specific recipe, ordered by step number.
 *
 * @param recipeId - The ID of the recipe
 * @returns An array of step objects
 */
export const findByRecipeId = async (
  recipeId: string
): Promise<Step[]> => {
  const res = await query<Step>(
    `SELECT step_number, instruction FROM steps
     WHERE recipe_id = $1
     ORDER BY step_number ASC`,
    [recipeId]
  );

  return res;
};

/**
 * Deletes all steps associated with a specific recipe.
 *
 * @param recipeId - The ID of the recipe
 * @returns void
 */
export const deleteByRecipeId = async (
  recipeId: string
): Promise<void> => {
  await query(`DELETE FROM steps WHERE recipe_id = $1`, [
    recipeId,
  ]);
};
