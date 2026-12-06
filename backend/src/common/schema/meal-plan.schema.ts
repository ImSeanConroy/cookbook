import { z } from "zod";
import { registry } from "../../lib/openapi";
import {
  COOK_TIME_BUCKETS,
  CUISINES,
  DIFFICULTIES,
  MEAL_TYPES,
  PORTION_PRESETS,
} from "../constants/recipe.constants";

export const generateMealPlanSchema = registry.register(
  "MealPlanGenerateInput",
  z.object({
    mealTypes: z.array(z.enum(MEAL_TYPES)).default([]),
    cuisine: z.array(z.enum(CUISINES)).default([]),
    difficulty: z.array(z.enum(DIFFICULTIES)).default([]),
    cookTime: z.array(z.enum(COOK_TIME_BUCKETS)).default([]),
    portionPreset: z.enum(PORTION_PRESETS).default("2x2"),
  })
);

export const mealPlanRecipeSchema = registry.register(
  "MealPlanRecipe",
  z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    portions: z.number().int(),
    cookTime: z.number().int(),
    difficulty: z.enum(DIFFICULTIES),
    cuisine: z.string(),
    calories: z.number().int().nullable(),
    imageUrl: z.url(),
    createdAt: z.iso.datetime(),
  })
);

export const weeklyMealSchema = registry.register(
  "WeeklyMeal",
  z.object({
    portions: z.number().int(),
    recipe: mealPlanRecipeSchema,
  })
);

export const weeklyMealPlanSchema = registry.register(
  "WeeklyMealPlan",
  z.object({
    meals: z.array(weeklyMealSchema),
    metadata: z.object({
      portionPreset: z.enum(PORTION_PRESETS),
      totalMeals: z.number().int(),
      totalPortions: z.number().int(),
      generatedAt: z.iso.datetime(),
    }),
  })
);

export type PortionPreset = (typeof PORTION_PRESETS)[number];

export type GenerateMealPlanInput = z.infer<typeof generateMealPlanSchema>;

export type MealPlanRecipe = z.infer<typeof mealPlanRecipeSchema>;
export type WeeklyMeal = z.infer<typeof weeklyMealSchema>;
export type WeeklyMealPlan = z.infer<typeof weeklyMealPlanSchema>;