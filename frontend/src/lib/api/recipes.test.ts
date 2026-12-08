import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import {
  createRecipe,
  deleteRecipe,
  fetchRecipe,
  fetchRecipes,
  generateMealPlan,
  setBookmark,
  updateRecipe,
} from "@/lib/api/recipes";
import { buildRecipeFormValues, RECIPE_ID } from "@/test/fixtures";

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const api = vi.mocked(apiClient, true);

describe("recipes API", () => {
  beforeEach(() => {
    api.post.mockResolvedValue({ data: {} });
    api.put.mockResolvedValue({ data: {} });
    api.delete.mockResolvedValue({ data: {} });
  });

  describe("fetchRecipes", () => {
    it("serialises filters, joining arrays and dropping empty values", async () => {
      api.get.mockResolvedValue({ data: { recipes: [], meta: { totalPages: 1, totalItems: 0 } } });
      const signal = new AbortController().signal;

      await fetchRecipes(
        {
          page: 2,
          limit: 12,
          query: "",
          cuisine: ["Italian", "French"],
          difficulty: [],
          cookTime: ["UNDER_15"],
          isBookmarked: false,
        },
        signal
      );

      const [url, options] = api.get.mock.calls[0];
      expect(url).toBe("/recipe");
      expect(options?.signal).toBe(signal);
      expect((options?.params as URLSearchParams).toString()).toBe(
        "page=2&limit=12&cuisine=Italian%2CFrench&cookTime=UNDER_15"
      );
    });

    it("sends isBookmarked only when true", async () => {
      api.get.mockResolvedValue({ data: {} });
      await fetchRecipes({ page: 1, limit: 12, isBookmarked: true });
      expect((api.get.mock.calls[0][1]?.params as URLSearchParams).get("isBookmarked")).toBe("true");
    });

    it("maps the response and its pagination meta", async () => {
      const recipes = [{ id: "1" }];
      api.get.mockResolvedValue({ data: { recipes, meta: { totalPages: 4, totalItems: 40 } } });

      await expect(fetchRecipes({ page: 1, limit: 12 })).resolves.toEqual({ recipes, totalPages: 4, totalCount: 40 });
    });

    it("defaults missing fields", async () => {
      api.get.mockResolvedValue({ data: {} });
      await expect(fetchRecipes({ page: 1, limit: 12 })).resolves.toEqual({ recipes: [], totalPages: 1, totalCount: 0 });
    });

    it("rejects with a fallback message", async () => {
      api.get.mockRejectedValue("network down");
      await expect(fetchRecipes({ page: 1, limit: 12 })).rejects.toThrow("Failed to fetch recipes");
    });
  });

  it("fetchRecipe returns the recipe", async () => {
    api.get.mockResolvedValue({ data: { recipe: { id: RECIPE_ID } } });

    await expect(fetchRecipe(RECIPE_ID)).resolves.toEqual({ id: RECIPE_ID });
    expect(api.get).toHaveBeenCalledWith(`/recipe/${RECIPE_ID}`, { signal: undefined });
  });

  describe("createRecipe / updateRecipe", () => {
    const expectedPayload = {
      title: "Pasta",
      subtitle: "Weeknight pasta",
      description: "A quick and easy pasta dish",
      meta: {
        cookTime: 20,
        servings: 2,
        difficulty: "beginner",
        includeInMealPlan: true,
        mealTypes: ["dinner"],
        dietaryPreferences: ["vegetarian"],
        cuisine: "Italian",
      },
      media: { imageUrl: "https://img.test/pasta.png" },
      nutrition: { calories: 500, protein: 20, carbs: 60, fat: 15, fiber: 5, sugars: 6, saturatedFat: 3, sodium: 400 },
      ingredients: [{ name: "Pasta", quantity: 200, unit: "g" }],
      steps: ["Boil the pasta", "Add the sauce"],
    };

    it("createRecipe converts flat form values into the nested API payload", async () => {
      await createRecipe(buildRecipeFormValues());
      expect(api.post).toHaveBeenCalledWith("/recipe", expectedPayload);
    });

    it("updateRecipe PUTs the same payload to the recipe", async () => {
      await updateRecipe(RECIPE_ID, buildRecipeFormValues());
      expect(api.put).toHaveBeenCalledWith(`/recipe/${RECIPE_ID}`, expectedPayload);
    });

    it("surfaces the API's validation message", async () => {
      api.post.mockRejectedValue(new Error("Validation failed"));
      await expect(createRecipe(buildRecipeFormValues())).rejects.toThrow("Validation failed");
    });
  });

  it("deleteRecipe DELETEs the recipe", async () => {
    await deleteRecipe(RECIPE_ID);
    expect(api.delete).toHaveBeenCalledWith(`/recipe/${RECIPE_ID}`);
  });

  describe("setBookmark", () => {
    it("POSTs to add a bookmark", async () => {
      await setBookmark(RECIPE_ID, true);
      expect(api.post).toHaveBeenCalledWith(`/bookmark/${RECIPE_ID}`);
      expect(api.delete).not.toHaveBeenCalled();
    });

    it("DELETEs to remove a bookmark", async () => {
      await setBookmark(RECIPE_ID, false);
      expect(api.delete).toHaveBeenCalledWith(`/bookmark/${RECIPE_ID}`);
      expect(api.post).not.toHaveBeenCalled();
    });
  });

  it("generateMealPlan returns the plan", async () => {
    const mealPlan = { meals: [], metadata: {} };
    api.post.mockResolvedValue({ data: { mealPlan } });

    await expect(generateMealPlan({ portionPreset: "4x2" })).resolves.toBe(mealPlan);
    expect(api.post).toHaveBeenCalledWith("/meal-plan", { portionPreset: "4x2" });
  });
});
