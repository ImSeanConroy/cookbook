import type { CookingResult } from "../schema/recipe-log.schema";
import type {
  Cuisine,
  DietaryPreference,
  DifficultyLevel,
  MealType,
} from "../schema/recipe.schema";

export interface Bookmark {
  id: string;
  user_id: string;
  recipe_id: string;
  created_at: Date;
}

export interface RecipeLog {
  id: string;
  userId: string;
  recipeId: string;
  note: string | null;
  cookingResult: CookingResult;
  createdAt: Date;
}

export interface Step {
  step_number: number;
  instruction: string;
}

export interface RecipeEntity {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  cookTime: number;
  servings: number;
  difficulty: DifficultyLevel;
  includeInMealPlan: boolean;
  mealTypes: MealType[];
  dietaryPreferences: DietaryPreference[];
  cuisine: Cuisine;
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
  createdAt: string;
  updatedAt: string;
}