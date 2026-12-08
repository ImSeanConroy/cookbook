import type {
  Bookmark,
  RecipeEntity,
  RecipeLog,
} from "../../src/common/interface/db.interface";
import type {
  RecipeInput,
  RecipeResponse,
  RecipeSummary,
} from "../../src/common/schema/recipe.schema";

export const USER_ID = "user-1";
export const OTHER_USER_ID = "user-2";
export const RECIPE_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";
export const LOG_ID = "0a1b2c3d-4e5f-4a6b-8c7d-8e9f0a1b2c3d";
export const TIMESTAMP = "2026-07-21T17:45:39.204Z";

/** Builds a flat recipe row as returned by the recipe repository. */
export const buildRecipeEntity = (
  overrides: Partial<RecipeEntity> = {}
): RecipeEntity => ({
  id: RECIPE_ID,
  title: "Pasta",
  subtitle: "Yummy pasta",
  description: "Delicious weeknight pasta",
  cookTime: 15,
  servings: 2,
  difficulty: "beginner",
  includeInMealPlan: true,
  mealTypes: ["lunch"],
  dietaryPreferences: [],
  cuisine: "Italian",
  imageUrl: "https://img.test/pasta.png",
  calories: 200,
  protein: 10,
  carbs: 30,
  fat: 5,
  sugars: 2,
  fiber: 3,
  saturatedFat: 1,
  sodium: 100,
  bookmarked: false,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
});

/** Builds a valid (already parsed) create-recipe request body. */
export const buildRecipeInput = (
  overrides: Partial<RecipeInput> = {}
): RecipeInput => ({
  title: "Pasta",
  subtitle: "Yummy pasta",
  description: "Delicious weeknight pasta",
  meta: {
    cookTime: 15,
    servings: 2,
    difficulty: "beginner",
    includeInMealPlan: true,
    cuisine: "Italian",
    mealTypes: ["lunch"],
    dietaryPreferences: [],
  },
  media: { imageUrl: "https://img.test/pasta.png" },
  nutrition: {
    calories: 200,
    protein: 10,
    carbs: 30,
    fat: 5,
    sugars: 2,
    fiber: 3,
    saturatedFat: 1,
    sodium: 100,
  },
  ingredients: [{ name: "salt", quantity: 1, unit: "tsp", optional: false }],
  steps: ["Boil water", "Cook pasta"],
  ...overrides,
});

/** Builds a nested recipe response as returned by the recipe service. */
export const buildRecipeResponse = (
  overrides: Partial<RecipeResponse> = {}
): RecipeResponse => ({
  ...buildRecipeInput(),
  id: RECIPE_ID,
  bookmarked: false,
  timestamps: { createdAt: TIMESTAMP, updatedAt: TIMESTAMP },
  ...overrides,
});

export const buildRecipeSummary = (
  overrides: Partial<RecipeSummary> = {}
): RecipeSummary => ({
  id: RECIPE_ID,
  title: "Pasta",
  subtitle: "Yummy pasta",
  cookTime: 15,
  difficulty: "beginner",
  cuisine: "Italian",
  calories: 200,
  imageUrl: "https://img.test/pasta.png",
  bookmarked: false,
  createdAt: TIMESTAMP,
  ...overrides,
});

export const buildRecipeLog = (overrides: Partial<RecipeLog> = {}): RecipeLog => ({
  id: LOG_ID,
  userId: USER_ID,
  recipeId: RECIPE_ID,
  note: "Great",
  cookingResult: "success",
  createdAt: new Date(TIMESTAMP),
  ...overrides,
});

export const buildBookmark = (overrides: Partial<Bookmark> = {}): Bookmark => ({
  id: "bookmark-1",
  user_id: USER_ID,
  recipe_id: RECIPE_ID,
  created_at: new Date(TIMESTAMP),
  ...overrides,
});
