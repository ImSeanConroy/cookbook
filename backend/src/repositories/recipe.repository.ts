import type { RecipeEntity } from "../common/interface/db.interface";
import { query } from "../common/config/database.config";
import { logger } from "../common/config/logger.config";
import { RecipeSummary } from "../common/schema/recipe.schema";

interface RecipeRow {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cookTime: number;
  servings: number;
  difficulty: RecipeEntity["difficulty"];
  includeInMealPlan: boolean;
  mealTypes: RecipeEntity["mealTypes"];
  dietaryPreferences: RecipeEntity["dietaryPreferences"];
  cuisine: RecipeEntity["cuisine"];
  imageUrl: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  sugars: number | null;
  fiber: number | null;
  saturatedFat: number | null;
  sodium: number | null;
  bookmarked?: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface RecipeSummaryRow {
  id: string;
  title: string;
  subtitle: string;
  cookTime: number;
  difficulty: RecipeSummary["difficulty"];
  cuisine: RecipeSummary["cuisine"];
  calories: number | null;
  imageUrl: string;
  bookmarked?: boolean;
  createdAt: Date | string;
}

const toIsoString = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : String(value);

const mapRowToEntity = (row: RecipeRow): RecipeEntity => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle,
  description: row.description,
  cookTime: row.cookTime,
  servings: row.servings,
  difficulty: row.difficulty,
  includeInMealPlan: row.includeInMealPlan,
  mealTypes: row.mealTypes,
  dietaryPreferences: row.dietaryPreferences,
  cuisine: row.cuisine,
  imageUrl: row.imageUrl,
  calories: row.calories,
  protein: row.protein,
  carbs: row.carbs,
  fat: row.fat,
  sugars: row.sugars,
  fiber: row.fiber,
  saturatedFat: row.saturatedFat,
  bookmarked: Boolean(row.bookmarked),
  sodium: row.sodium,
  createdAt: toIsoString(row.createdAt),
  updatedAt: toIsoString(row.updatedAt),
});

const mapRowToSummary = (row: RecipeSummaryRow): RecipeSummary => ({
  id: row.id,
  title: row.title,
  subtitle: row.subtitle,
  cookTime: row.cookTime,
  difficulty: row.difficulty,
  cuisine: row.cuisine,
  calories: row.calories,
  imageUrl: row.imageUrl,
  bookmarked: Boolean(row.bookmarked),
  createdAt: toIsoString(row.createdAt),
});

const COLUMN_MAP: Record<
  keyof Omit<RecipeEntity, "id" | "bookmarked" | "createdAt" | "updatedAt">,
  string
> = {
  title: "title",
  subtitle: "subtitle",
  description: "description",
  cookTime: "cook_time",
  servings: "servings",
  difficulty: "difficulty",
  includeInMealPlan: "include_in_meal_plan",
  mealTypes: "meal_types",
  dietaryPreferences: "dietary_preferences",
  cuisine: "cuisine",
  imageUrl: "image_url",
  calories: "calories",
  protein: "protein",
  carbs: "carbs",
  fat: "fat",
  sugars: "sugars",
  fiber: "fiber",
  saturatedFat: "saturated_fat",
  sodium: "sodium",
};

const applyCookTimeFilter = (
  cookTime: string[] | undefined,
  whereClauses: string[],
  prefix = ""
) => {
  if (!cookTime?.length) return;
  const col = `${prefix}cook_time`;
  const timeConditions: string[] = [];

  for (const time of cookTime) {
    switch (time) {
      case "UNDER_15":
        timeConditions.push(`${col} < 15`);
        break;
      case "BETWEEN_15_AND_30":
        timeConditions.push(`${col} BETWEEN 15 AND 30`);
        break;
      case "BETWEEN_30_AND_60":
        timeConditions.push(`${col} BETWEEN 30 AND 60`);
        break;
      case "OVER_60":
        timeConditions.push(`${col} > 60`);
        break;
    }
  }

  if (timeConditions.length) {
    whereClauses.push(`(${timeConditions.join(" OR ")})`);
  }
};

/**
 * Creates a new recipe in the database.
 *
 * @param data - Recipe data excluding id, ingredients, steps, created_at, and updated_at
 * @returns The newly created recipe
 */
export const create = async (
  data: Omit<RecipeEntity, "id" | "bookmarked" | "createdAt" | "updatedAt">
): Promise<RecipeEntity | null> => {
  const res = await query<RecipeRow>(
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
    ]
  );

  if (res.length === 0) {
    logger.error("Failed to insert recipe", {
      context: "RecipeRepository",
      title: data.title,
    });
    return null;
  }

  return mapRowToEntity(res[0]);
};

/**
 * Finds a recipe by its ID.
 *
 * @param id - Recipe ID
 * @returns The recipe object or null if not found
 */
export const findById = async (id: string): Promise<RecipeEntity | null> => {
  const res = await query<RecipeRow>("SELECT * FROM recipes WHERE id = $1", [id]);
  return res.length === 0 ? null : mapRowToEntity(res[0]);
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
    const paramIdx = values.length;
    whereClauses.push(`(recipes.title ILIKE $${paramIdx} OR recipes.subtitle ILIKE $${paramIdx})`);
  }

  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(`recipes.difficulty = ANY($${values.length})`);
  }

  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(`recipes.cuisine = ANY($${values.length})`);
  }

  if (mealTypes?.length) {
    values.push(mealTypes);
    whereClauses.push(`recipes.meal_types && $${values.length}`);
  }

  if (dietaryPreferences?.length) {
    values.push(dietaryPreferences);
    whereClauses.push(`recipes.dietary_preferences && $${values.length}`);
  }

  applyCookTimeFilter(cookTime, whereClauses, "recipes.");

  if (whereClauses.length) {
    baseQuery += " WHERE " + whereClauses.join(" AND ");
  }

  const res = await query<{ count: string }>(baseQuery, values);
  return res.length === 0 ? 0 : parseInt(res[0].count, 10);
};

/**
 * Retrieves all recipes with optional filters, sorting, and pagination.
 *
 * @param params - Filters, sort option, limit, and offset
 * @returns Array of recipe summary objects (flat shape, no ingredients/steps)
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
}): Promise<RecipeSummary[]> => {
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
    const paramIdx = values.length;

    whereClauses.push(
      `(recipes.title ILIKE $${paramIdx} OR recipes.subtitle ILIKE $${paramIdx})`
    );
  }

  // Difficulty filter
  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(`recipes.difficulty = ANY($${values.length})`);
  }

  // Cuisine filter
  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(`recipes.cuisine = ANY($${values.length})`);
  }

  // Meal types filter
  if (mealTypes?.length) {
    values.push(mealTypes);
    whereClauses.push(`recipes.meal_types && $${values.length}`);
  }

  // Dietary preferences filter
  if (dietaryPreferences?.length) {
    values.push(dietaryPreferences);
    whereClauses.push(`recipes.dietary_preferences && $${values.length}`);
  }

  // Cook time filter
  applyCookTimeFilter(cookTime, whereClauses, "recipes.");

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

  const res = await query<RecipeSummaryRow>(baseQuery, values);
  return res.map(mapRowToSummary);
};

/**
 * Retrieves recipes used for meal-plan generation.
 */
export const getMealPlan = async ({
  mealTypes,
  cuisine,
  difficulty,
  cookTime,
}: {
  mealTypes?: string[];
  cuisine?: string[];
  difficulty?: string[];
  cookTime?: string[];
}): Promise<RecipeEntity[]> => {
  const values: unknown[] = [true];
  let baseQuery = `
    SELECT *
    FROM recipes
    WHERE include_in_meal_plan = $1
  `;

  const whereClauses: string[] = [];

  if (mealTypes?.length) {
    values.push(mealTypes);
    whereClauses.push(`meal_types && $${values.length}`);
  }

  if (cuisine?.length) {
    values.push(cuisine);
    whereClauses.push(`cuisine = ANY($${values.length})`);
  }

  if (difficulty?.length) {
    values.push(difficulty);
    whereClauses.push(`difficulty = ANY($${values.length})`);
  }

  applyCookTimeFilter(cookTime, whereClauses);

  if (whereClauses.length) {
    baseQuery += " AND " + whereClauses.join(" AND ");
  }

  const res = await query<RecipeRow>(baseQuery, values);
  return res.map(mapRowToEntity);
};

/**
 * Updates a recipe by its ID.
 *
 * @param data - Partial recipe object including `id`
 * @returns The updated recipe object or null if not found
 */
export const update = async (
  id: string,
  data: Partial<Omit<RecipeEntity, "id" | "bookmarked" | "createdAt" | "updatedAt">>
): Promise<RecipeEntity | null> => {
  const fields: string[] = [];
  const values: unknown[] = [];
  let i = 1;

  for (const [key, val] of Object.entries(data)) {
    const column = COLUMN_MAP[key as keyof typeof COLUMN_MAP];
    if (val !== undefined && column) {
      fields.push(`${column} = $${i++}`);
      values.push(val);
    }
  }

  if (fields.length === 0) {
    return await findById(id);
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const res = await query<RecipeRow>(
    `UPDATE recipes SET ${fields.join(", ")} WHERE id = $${i} RETURNING *;`,
    values
  );

  if (res.length === 0) {
    logger.warn("Recipe not found for update", {
      context: "RecipeRepository",
      recipeId: id,
    });
    return null;
  }

  return mapRowToEntity(res[0]);
};

/**
 * Checks whether a recipe with the given ID exists.
 *
 * @param id - Recipe ID
 * @returns true if the recipe exists
 */
export const existsById = async (id: string): Promise<boolean> => {
  const res = await query("SELECT 1 FROM recipes WHERE id = $1", [id]);
  return res.length > 0;
};

/**
 * Deletes a recipe by its ID.
 *
 * @param id - Recipe ID
 * @returns The deleted recipe object or null if not found
 */
export const deleteById = async (id: string): Promise<RecipeEntity | null> => {
  const res = await query<RecipeRow>(
    "DELETE FROM recipes WHERE id = $1 RETURNING *",
    [id]
  );

  if (res.length === 0) {
    logger.warn("Recipe not found for deletion", {
      context: "RecipeRepository",
      recipeId: id,
    });
    return null;
  }

  return mapRowToEntity(res[0]);
};