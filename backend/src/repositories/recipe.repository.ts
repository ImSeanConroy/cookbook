import { RecipeEntity } from "../common/interface/recipe.interface";
import { query } from "../common/config/database.config";
import { logger } from "../common/config/logger.config";

/**
 * Creates a new recipe in the database.
 *
 * @param data - Recipe data excluding id, ingredients, steps, created_at, and updated_at
 * @returns The newly created recipe
 */
export const create = async (
  data: Omit<
    RecipeEntity,
    "id" | "ingredients" | "steps" | "createdAt" | "updatedAt"
  >
  ): Promise<RecipeEntity | null> => {
  const res = await query(
    `INSERT INTO recipes (
      title, subtitle, description, cook_time, servings, difficulty,
      cuisine, image_url, include_in_meal_plan, meal_types, dietary_preferences,
      calories, protein, carbs, fat, sugars, fiber, saturated_fat, sodium
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11,
      $12, $13, $14, $15, $16, $17, $18, $19
    )
    RETURNING *`,
    [
      data.title,
      data.subtitle,
      data.description,
      data.cookTime,
      data.servings,
      data.difficulty,
      data.cuisine,
      data.imageUrl,
      data.includeInMealPlan,
      data.mealTypes,
      data.dietaryPreferences,
      data.calories,
      data.protein,
      data.carbs,
      data.fat,
      data.sugars,
      data.fiber,
      data.saturatedFat,
      data.sodium,
    ],
  );

  if (res.length === 0) {
    logger.error("Failed to insert recipe", {
      context: "RecipeRepository",
      title: data.title,
    });
    return null;
  }

  return res[0] as RecipeEntity;
};

/**
 * Finds a recipe by its ID.
 *
 * @param id - Recipe ID
 * @returns The recipe object or null if not found
 */
export const findById = async (id: string): Promise<RecipeEntity | null> => {
  const res = await query("SELECT * FROM recipes WHERE id = $1", [id]);

  if (res.length === 0) {
    return null;
  }

  return res[0] as RecipeEntity;
};

/**
 * Returns the count of recipes, optionally filtered.
 *
 * @param filters - Optional filters: queryText, difficulty, cuisine, cookTime, isBookmarked
 * @returns The total number of matching recipes
 */
export const getCount = async ({
  queryText,
  difficulty,
  cuisine,
  mealTypes,
  dietaryPreferences,
  cookTime,
  userId,
  isBookmarked,
}: {
  queryText?: string;
  difficulty?: string[];
  cuisine?: string[];
  mealTypes?: string[];
  dietaryPreferences?: string[];
  cookTime?: string[];
  userId?: string;
  isBookmarked?: boolean;
}): Promise<number> => {
  let baseQuery = "SELECT COUNT(DISTINCT recipes.id) FROM recipes";
  const values: unknown[] = [];
  const whereClauses: string[] = [];

  if (isBookmarked && userId) {
    values.push(userId);
    baseQuery += ` INNER JOIN bookmarks ON recipes.id = bookmarks.recipe_id AND bookmarks.user_id = $${values.length}`;
  }

  if (queryText) {
    values.push(`%${queryText}%`);
    whereClauses.push(`title ILIKE $${values.length} OR subtitle ILIKE $${values.length + 1}`);
    values.push(`%${queryText}%`);
  }

  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(`difficulty = ANY($${values.length})`);
  }

  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(`cuisine = ANY($${values.length})`);
  }

  if (mealTypes?.length) {
    values.push(mealTypes);
    whereClauses.push(`meal_types && $${values.length}`);
  }

  if (dietaryPreferences?.length) {
    values.push(dietaryPreferences);
    whereClauses.push(`dietary_preferences && $${values.length}`);
  }

  if (cookTime?.length) {
    const timeConditions: string[] = [];

    cookTime.forEach((time) => {
      switch (time) {
        case "UNDER_15":
          timeConditions.push("cook_time < 15");
          break;
        case "BETWEEN_15_AND_30":
          timeConditions.push("cook_time BETWEEN 15 AND 30");
          break;
        case "BETWEEN_30_AND_60":
          timeConditions.push("cook_time BETWEEN 30 AND 60");
          break;
        case "OVER_60":
          timeConditions.push("cook_time > 60");
          break;
      }
    });

    if (timeConditions.length) {
      whereClauses.push(`(${timeConditions.join(" OR ")})`);
    }
  }

  if (whereClauses.length) {
    baseQuery += " WHERE " + whereClauses.join(" AND ");
  }

  const res = await query<{ count: string }>(baseQuery, values);

  if (res.length === 0) {
    return 0;
  }

  const count = parseInt(res[0].count, 10);

  return count;
};

/**
 * Retrieves all recipes with optional filters, sorting, and pagination.
 *
 * @param params - Filters, sort option, limit, and offset
 * @returns Array of recipe objects
 */
export const getAll = async ({
  offset = 0,
  limit = 12,
  queryText,
  difficulty,
  cuisine,
  mealTypes,
  dietaryPreferences,
  cookTime,
  sortBy = "newest",
  userId,
  isBookmarked,
}: {
  offset?: number;
  limit?: number;
  queryText?: string;
  difficulty?: string[];
  cuisine?: string[];
  mealTypes?: string[];
  dietaryPreferences?: string[];
  cookTime?: string[];
  sortBy?: string;
  userId?: string;
  isBookmarked?: boolean;
}): Promise<RecipeEntity[]> => {
  const values: unknown[] = [];

  let baseQuery = `
    SELECT
      recipes.id,
      recipes.title,
      recipes.subtitle,
      recipes.cook_time,
      recipes.difficulty,
      recipes.cuisine,
      recipes.calories,
      recipes.image_url,
      recipes.created_at,
      ${
        userId
          ? `EXISTS (
              SELECT 1
              FROM bookmarks b
              WHERE b.recipe_id = recipes.id
              AND b.user_id = $1
            )`
          : "false"
      } AS bookmarked
    FROM recipes
  `;

  if (userId) {
    values.push(userId);
  }

  const whereClauses: string[] = [];

  // Bookmark filter
  if (isBookmarked && userId) {
    whereClauses.push(`
      EXISTS (
        SELECT 1
        FROM bookmarks b
        WHERE b.recipe_id = recipes.id
        AND b.user_id = $1
      )
    `);
  }

  // Search filter
  if (queryText) {
    values.push(`%${queryText}%`);
    values.push(`%${queryText}%`);

    whereClauses.push(`
      (
        recipes.title ILIKE $${values.length - 1}
        OR recipes.subtitle ILIKE $${values.length}
      )
    `);
  }

  // Difficulty filter
  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(
      `recipes.difficulty = ANY($${values.length})`
    );
  }

  // Cuisine filter
  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(
      `recipes.cuisine = ANY($${values.length})`
    );
  }

  // Meal types filter
  if (mealTypes?.length) {
    values.push(mealTypes);
    whereClauses.push(
      `recipes.meal_types && $${values.length}`
    );
  }

  // Dietary preferences filter
  if (dietaryPreferences?.length) {
    values.push(dietaryPreferences);
    whereClauses.push(
      `recipes.dietary_preferences && $${values.length}`
    );
  }

  // Cook time filter
  if (cookTime?.length) {
    const timeConditions: string[] = [];

    cookTime.forEach((time) => {
      switch (time) {
        case "UNDER_15":
          timeConditions.push("recipes.cook_time < 15");
          break;

        case "BETWEEN_15_AND_30":
          timeConditions.push(
            "recipes.cook_time BETWEEN 15 AND 30"
          );
          break;

        case "BETWEEN_30_AND_60":
          timeConditions.push(
            "recipes.cook_time BETWEEN 30 AND 60"
          );
          break;

        case "OVER_60":
          timeConditions.push("recipes.cook_time > 60");
          break;
      }
    });

    if (timeConditions.length) {
      whereClauses.push(
        `(${timeConditions.join(" OR ")})`
      );
    }
  }

  // Apply WHERE conditions
  if (whereClauses.length) {
    baseQuery += ` WHERE ${whereClauses.join(" AND ")}`;
  }

  // Sorting
  let orderClause = "ORDER BY recipes.created_at DESC";

  switch (sortBy) {
    case "oldest":
      orderClause = "ORDER BY recipes.created_at ASC";
      break;

    case "az":
      orderClause = "ORDER BY recipes.title ASC";
      break;

    case "za":
      orderClause = "ORDER BY recipes.title DESC";
      break;
  }

  // Pagination
  values.push(limit, offset);

  baseQuery += `
    ${orderClause}
    LIMIT $${values.length - 1}
    OFFSET $${values.length}
  `;

  const res = await query(baseQuery, values);

  return res as RecipeEntity[];
};

/**
 * Retrieves recipes used for meal-plan generation.
 */
export const getMealPlan = async ({
  cuisine,
  difficulty,
  cookTime,
}: {
  cuisine?: string[];
  difficulty?: string[];
  cookTime?: string[];
}): Promise<RecipeEntity[]> => {
  const values: unknown[] = [true];
  let baseQuery = `
    SELECT id, title, subtitle, cook_time,
    difficulty, cuisine, calories, image_url,
    created_at
    FROM recipes
    WHERE include_in_meal_plan = $1
  `;

  const whereClauses: string[] = [];

  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(`cuisine = ANY($${values.length})`);
  }

  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(`difficulty = ANY($${values.length})`);
  }

  if (cookTime?.length) {
    const timeConditions: string[] = [];

    cookTime.forEach((time) => {
      switch (time) {
        case "UNDER_15":
          timeConditions.push("cook_time < 15");
          break;
        case "BETWEEN_15_AND_30":
          timeConditions.push("cook_time BETWEEN 15 AND 30");
          break;
        case "BETWEEN_30_AND_60":
          timeConditions.push("cook_time BETWEEN 30 AND 60");
          break;
        case "OVER_60":
          timeConditions.push("cook_time > 60");
          break;
      }
    });

    if (timeConditions.length) {
      whereClauses.push(`(${timeConditions.join(" OR ")})`);
    }
  }

  if (whereClauses.length) {
    baseQuery += " AND " + whereClauses.join(" AND ");
  }

  const res = await query(baseQuery, values);

  return res as RecipeEntity[];
};

/**
 * Updates a recipe by its ID.
 *
 * @param data - Partial recipe object including `id`
 * @returns The updated recipe object or null if not found
 */
export const update = async (
  data: Partial<Omit<RecipeEntity, "createdAt" | "updatedAt">>,
): Promise<RecipeEntity | null> => {
  const fields = [];
  const values: unknown[] = [];
  let i = 1;

  for (const [key, val] of Object.entries(data)) {
    if (val !== undefined && key !== "id") {
      fields.push(`${key} = $${i++}`);
      values.push(val);
    }
  }

  values.push(data.id);
  const res = await query(
    `UPDATE recipes SET ${fields.join(", ")} WHERE id = $${i} RETURNING *;`,
    values,
  );

  if (res.length === 0) {
    logger.warn("Recipe not found for update", {
      context: "RecipeRepository",
      recipeId: data.id,
    });
    return null;
  }

  return res[0] as RecipeEntity;
};

/**
 * Deletes a recipe by its ID.
 *
 * @param id - Recipe ID
 * @returns The deleted recipe object or null if not found
 */
export const deleteById = async (id: string): Promise<RecipeEntity | null> => {
  const res = await query("DELETE FROM recipes WHERE id = $1 RETURNING *", [
    id,
  ]);

  if (res.length === 0) {
    logger.warn("Recipe not found for deletion", {
      context: "RecipeRepository",
      recipeId: id,
    });
    return null;
  }

  return res[0] as RecipeEntity;
};
