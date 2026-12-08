import * as RecipeRepo from "../../src/repositories/recipe.repository";
import { generateMealPlanService } from "../../src/services/meal-plan.service";
import { BadRequestException } from "../../src/utils/app-error";
import { buildRecipeEntity } from "../helpers/fixtures";

vi.mock("../../src/repositories/recipe.repository", () => ({ getMealPlan: vi.fn() }));

const recipeRepo = vi.mocked(RecipeRepo);

const recipes = Array.from({ length: 6 }, (_, i) =>
  buildRecipeEntity({ id: `recipe-${i + 1}`, title: `Recipe ${i + 1}` })
);

const baseInput = { mealTypes: [], cuisine: [], difficulty: [], cookTime: [] };

describe("Meal Plan Service", () => {
  it("forwards filters to the repository", async () => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes);

    await generateMealPlanService({
      mealTypes: ["dinner"],
      cuisine: ["Italian"],
      difficulty: ["beginner"],
      cookTime: ["UNDER_15"],
      portionPreset: "2x2",
    });

    expect(recipeRepo.getMealPlan).toHaveBeenCalledWith({
      mealTypes: ["dinner"],
      cuisine: ["Italian"],
      difficulty: ["beginner"],
      cookTime: ["UNDER_15"],
    });
  });

  it.each([
    ["2x2", [2, 2, 2, 2, 2], 10],
    ["3x2", [3, 3, 2, 2, 2], 12],
    ["4x2", [4, 4, 2, 2, 2], 14],
    ["4x3", [4, 4, 4, 3, 3], 18],
  ] as const)("builds a 5-meal plan for the %s preset", async (preset, portions, total) => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes);

    const result = await generateMealPlanService({ ...baseInput, portionPreset: preset });

    expect(result.meals.map((meal) => meal.portions)).toEqual(portions);
    expect(result.meals.every((meal) => meal.recipe.portions === meal.portions)).toBe(true);
    expect(result.metadata).toMatchObject({ portionPreset: preset, totalMeals: 5, totalPortions: total });
    expect(new Date(result.metadata.generatedAt).toString()).not.toBe("Invalid Date");
  });

  it("defaults to the 2x2 preset", async () => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes);
    const result = await generateMealPlanService(baseInput as never);
    expect(result.metadata.portionPreset).toBe("2x2");
  });

  it("picks distinct recipes and maps them to the meal plan shape", async () => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes);

    const result = await generateMealPlanService({ ...baseInput, portionPreset: "2x2" });

    const ids = result.meals.map((meal) => meal.recipe.id);
    expect(new Set(ids).size).toBe(5);
    expect(Object.keys(result.meals[0].recipe).sort()).toEqual(
      ["calories", "cookTime", "createdAt", "cuisine", "difficulty", "id", "imageUrl", "portions", "subtitle", "title"]
    );
  });

  it("shuffles the recipes it picks", async () => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes);
    // Math.random() = 0 always swaps with index 0, giving a deterministic order.
    const random = vi.spyOn(Math, "random").mockReturnValue(0);

    const result = await generateMealPlanService({ ...baseInput, portionPreset: "2x2" });

    expect(result.meals.map((meal) => meal.recipe.id)).toEqual([
      "recipe-2", "recipe-3", "recipe-4", "recipe-5", "recipe-6",
    ]);
    random.mockRestore();
  });

  it("throws when no recipes match", async () => {
    recipeRepo.getMealPlan.mockResolvedValue([]);
    await expect(generateMealPlanService({ ...baseInput, portionPreset: "2x2" })).rejects.toThrow(
      new BadRequestException("No recipes found for the selected filters.")
    );
  });

  it("throws when fewer than five recipes match", async () => {
    recipeRepo.getMealPlan.mockResolvedValue(recipes.slice(0, 4));
    await expect(generateMealPlanService({ ...baseInput, portionPreset: "4x2" })).rejects.toThrow(
      "At least 5 matching recipes are required to build this week's plan."
    );
  });
});
