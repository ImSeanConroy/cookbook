import type { RecipeLogType } from "@/types/recipe-log";
import type { RecipeMutationInput } from "@/lib/api/recipes";

export const RECIPE_ID = "recipe-1";

export const buildRecipeLog = (overrides: Partial<RecipeLogType> = {}): RecipeLogType => ({
  id: "log-1",
  userId: "user-1",
  recipeId: RECIPE_ID,
  note: "Turned out great",
  cookingResult: "success",
  createdAt: "2026-07-21T17:45:39.204Z",
  ...overrides,
});

export const buildRecipeFormValues = (
  overrides: Partial<RecipeMutationInput> = {}
): RecipeMutationInput => ({
  title: "Pasta",
  subtitle: "Weeknight pasta",
  description: "A quick and easy pasta dish",
  cook_time: 20,
  servings: 2,
  difficulty: "beginner",
  includeInMealPlan: true,
  mealTypes: ["dinner"],
  dietaryPreferences: ["vegetarian"],
  cuisine: "Italian",
  image_url: "https://img.test/pasta.png",
  calories: 500,
  protein: 20,
  carbs: 60,
  fat: 15,
  fiber: 5,
  sugars: 6,
  saturated_fat: 3,
  sodium: 400,
  ingredients: [{ name: "Pasta", quantity: 200, unit: "g" }],
  steps: ["Boil the pasta", "Add the sauce"],
  ...overrides,
});
