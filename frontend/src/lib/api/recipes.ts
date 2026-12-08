import { apiClient, request } from "@/lib/api-client";
import type { RecipeSummaryType, RecipeType } from "@/types/recipe";
import type {
  GenerateMealPlanInput,
  WeeklyMealPlanType,
} from "@/types/meal-plan";

export type RecipeMutationInput = {
  title: string;
  subtitle: string;
  description: string;
  cook_time: number;
  servings: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  includeInMealPlan: boolean;
  mealTypes: string[];
  dietaryPreferences: string[];
  cuisine: string;
  image_url: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugars: number;
  saturated_fat: number;
  sodium: number;
  ingredients: Array<{
    name: string;
    quantity: number;
    unit: string;
  }>;
  steps: string[];
};

type RecipeMutationPayload = {
  title: string;
  subtitle: string;
  description: string;
  meta: {
    cookTime: number;
    servings: number;
    difficulty: "beginner" | "intermediate" | "advanced";
    includeInMealPlan?: boolean;
    mealTypes: string[];
    dietaryPreferences: string[];
    cuisine: string;
  };
  media: {
    imageUrl: string;
  };
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sugars: number;
    saturatedFat: number;
    sodium: number;
  };
  ingredients: Array<{
    name: string;
    quantity: number;
    unit: string;
    optional?: boolean;
  }>;
  steps: string[];
};

const toRecipePayload = (
  payload: RecipeMutationInput
): RecipeMutationPayload => ({
  title: payload.title,
  subtitle: payload.subtitle,
  description: payload.description,
  meta: {
    cookTime: payload.cook_time,
    servings: payload.servings,
    difficulty: payload.difficulty,
    includeInMealPlan: payload.includeInMealPlan,
    mealTypes: payload.mealTypes,
    dietaryPreferences: payload.dietaryPreferences,
    cuisine: payload.cuisine,
  },
  media: {
    imageUrl: payload.image_url,
  },
  nutrition: {
    calories: payload.calories,
    protein: payload.protein,
    carbs: payload.carbs,
    fat: payload.fat,
    fiber: payload.fiber,
    sugars: payload.sugars,
    saturatedFat: payload.saturated_fat,
    sodium: payload.sodium,
  },
  ingredients: payload.ingredients,
  steps: payload.steps,
});

export type RecipeFilters = {
  page: number;
  limit: number;
  query?: string;
  cuisine?: string[];
  difficulty?: string[];
  mealTypes?: string[];
  dietaryPreferences?: string[];
  cookTime?: string[];
  isBookmarked?: boolean;
};

export type RecipeListResponse = {
  recipes: RecipeSummaryType[];
  totalPages: number;
  totalCount: number;
};

const toSearchParams = (filters: RecipeFilters) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return;

    if (Array.isArray(value)) {
      if (value.length > 0) params.append(key, value.join(","));
    } else {
      params.append(key, String(value));
    }
  });

  return params;
};

export const fetchRecipes = (filters: RecipeFilters, signal?: AbortSignal) =>
  request(async () => {
    const { data } = await apiClient.get("/recipe", {
      params: toSearchParams(filters),
      signal,
    });
    return {
      recipes: data.recipes ?? [],
      totalPages: data.meta?.totalPages || 1,
      totalCount: data.meta?.totalItems || 0,
    } satisfies RecipeListResponse;
  }, "Failed to fetch recipes");

export const fetchRecipe = (recipeId: string, signal?: AbortSignal) =>
  request(async () => {
    const { data } = await apiClient.get<{ recipe: RecipeType }>(
      `/recipe/${recipeId}`,
      { signal }
    );
    return data.recipe;
  }, "Failed to fetch recipe");

export const createRecipe = (payload: RecipeMutationInput) =>
  request(async () => {
    await apiClient.post("/recipe", toRecipePayload(payload));
  }, "Failed to create recipe");

export const updateRecipe = (recipeId: string, payload: RecipeMutationInput) =>
  request(async () => {
    await apiClient.put(`/recipe/${recipeId}`, toRecipePayload(payload));
  }, "Failed to update recipe");

export const deleteRecipe = (recipeId: string) =>
  request(async () => {
    await apiClient.delete(`/recipe/${recipeId}`);
  }, "Failed to delete recipe");

export const setBookmark = (recipeId: string, bookmarked: boolean) =>
  request(async () => {
    if (bookmarked) {
      await apiClient.post(`/bookmark/${recipeId}`);
    } else {
      await apiClient.delete(`/bookmark/${recipeId}`);
    }
  }, "Failed to update bookmark");

export const generateMealPlan = (payload: GenerateMealPlanInput) =>
  request(async () => {
    const { data } = await apiClient.post<{ mealPlan: WeeklyMealPlanType }>(
      "/meal-plan",
      payload
    );
    return data.mealPlan;
  }, "Failed to generate meal prep plan");

