export const CUISINES = [
  "American",
  "African",
  "Asian",
  "British",
  "Caribbean",
  "European",
  "French",
  "Italian",
  "Latin American",
  "Middle Eastern",
] as const;

export const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;

export const MEAL_TYPES = [
  "breakfast",
  "brunch",
  "lunch",
  "dinner",
  "snack",
  "dessert",
  "appetizer",
] as const;

export const DIETARY_PREFERENCES = [
  "vegetarian",
  "vegan",
  "gluten-free",
  "keto",
  "pescatarian",
  "paleo",
  "low-carb",
  "dairy-free",
] as const;

export const COOK_TIME_BUCKETS = [
  "UNDER_15",
  "BETWEEN_15_AND_30",
  "BETWEEN_30_AND_60",
  "OVER_60",
] as const;

export const PORTION_PRESETS = ["2x2", "3x2", "4x2", "4x3"] as const;

export const COOKING_RESULTS = [
  "perfect",
  "success",
  "undercooked",
  "overcooked",
  "burnt",
  "too_dry",
  "too_salty",
  "too_spicy",
  "bland",
  "wrong_texture",
  "failed",
] as const;