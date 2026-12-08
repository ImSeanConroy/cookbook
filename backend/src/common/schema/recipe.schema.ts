import { z } from "zod";
import { registry } from "../../lib/openapi";
import {
  COOK_TIME_BUCKETS,
  CUISINES,
  DIETARY_PREFERENCES,
  DIFFICULTIES,
  MEAL_TYPES,
} from "../constants/recipe.constants";

const csvEnumArray = <T extends readonly [string, ...string[]]>(values: T) =>
  z
    .string()
    .optional()
    .transform((val) =>
      val ? val.split(",").map((s) => s.trim()).filter(Boolean) : undefined
    )
    .pipe(z.array(z.enum(values)).optional());

export const recipeIdSchema = z.string().trim().min(1);

export const ingredientSchema = registry.register(
  "Ingredient",
  z.object({
    name: z.string().trim().min(1),
    quantity: z.number(),
    unit: z.string().trim().min(1),
    optional: z.boolean().optional().default(false),
  })
);

export const recipeMetaSchema = registry.register(
  "RecipeMeta",
  z.object({
    cookTime: z.number().int().nonnegative(),
    servings: z.number().int().positive(),
    difficulty: z.enum(DIFFICULTIES),
    includeInMealPlan: z.boolean().default(false),
    mealTypes: z.array(z.enum(MEAL_TYPES)),
    dietaryPreferences: z.array(z.enum(DIETARY_PREFERENCES)),
    cuisine: z.enum(CUISINES),
  })
);

export const recipeNutritionSchema = registry.register(
  "RecipeNutrition",
  z.object({
    calories: z.number().int().nonnegative().nullable(),
    protein: z.number().nonnegative().nullable(),
    carbs: z.number().nonnegative().nullable(),
    fat: z.number().nonnegative().nullable(),
    sugars: z.number().nonnegative().nullable(),
    fiber: z.number().nonnegative().nullable(),
    saturatedFat: z.number().nonnegative().nullable(),
    sodium: z.number().int().nonnegative().nullable(),
  })
);

export const recipeMediaSchema = registry.register(
  "RecipeMedia",
  z.object({
    imageUrl: z.url(),
  })
);

export const createRecipeSchema = registry.register(
  "RecipeInput",
  z.object({
    title: z.string().trim().min(1).max(100),
    subtitle: z.string().trim().min(1).max(150),
    description: z.string().trim().min(1),
    meta: recipeMetaSchema,
    nutrition: recipeNutritionSchema,
    media: recipeMediaSchema,
    ingredients: z.array(ingredientSchema),
    steps: z.array(z.string().trim().min(1)),
  })
);

export const updateRecipeSchema = registry.register(
  "UpdateRecipe",
  z.object({
    title: z.string().trim().min(1).max(100).optional(),
    subtitle: z.string().trim().min(1).max(150).optional(),
    description: z.string().trim().min(1).optional(),
    meta: recipeMetaSchema
      .extend({ includeInMealPlan: z.boolean() })
      .partial()
      .optional(),
    nutrition: recipeNutritionSchema.partial().optional(),
    media: recipeMediaSchema.partial().optional(),
    ingredients: z.array(ingredientSchema).optional(),
    steps: z.array(z.string().trim().min(1)).optional(),
  })
);

export const recipeResponseSchema = registry.register(
  "RecipeResponse",
  createRecipeSchema.extend({
    id: z.string(),
    bookmarked: z.boolean(),
    timestamps: z.object({
      createdAt: z.iso.datetime(),
      updatedAt: z.iso.datetime(),
    }),
  })
);

export const deleteResponseSchema = registry.register(
  "DeleteResponse",
  z.object({
    message: z.string(),
  })
);

export const getAllRecipesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  query: z.string().trim().optional(),
  difficulty: csvEnumArray(DIFFICULTIES),
  cuisine: csvEnumArray(CUISINES),
  mealTypes: csvEnumArray(MEAL_TYPES),
  dietaryPreferences: csvEnumArray(DIETARY_PREFERENCES),
  cookTime: csvEnumArray(COOK_TIME_BUCKETS),
  sortBy: z.enum(["newest", "oldest", "az", "za"]).default("newest"),
  isBookmarked: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === "true")),
});

export const recipeSummarySchema = registry.register(
  "RecipeSummary",
  z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    cookTime: z.number().int().nonnegative(),
    difficulty: z.enum(DIFFICULTIES),
    cuisine: z.enum(CUISINES),
    calories: z.number().int().nullable(),
    imageUrl: z.url(),
    bookmarked: z.boolean(),
    createdAt: z.iso.datetime(),
  })
);

export type RecipeSummary = z.infer<typeof recipeSummarySchema>;

export type Cuisine = (typeof CUISINES)[number];
export type DifficultyLevel = (typeof DIFFICULTIES)[number];
export type MealType = (typeof MEAL_TYPES)[number];
export type DietaryPreference = (typeof DIETARY_PREFERENCES)[number];
export type CookTimeBucket = (typeof COOK_TIME_BUCKETS)[number];
export type Ingredient = z.infer<typeof ingredientSchema>;

export type RecipeInput = z.infer<typeof createRecipeSchema>;
export type CreateRecipeInput = z.input<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;

export type RecipeResponse = z.infer<typeof recipeResponseSchema>;
export type GetAllRecipesQuery = z.infer<typeof getAllRecipesQuerySchema>;