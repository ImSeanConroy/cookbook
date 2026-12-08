import * as BookmarkRepo from "../../src/repositories/bookmark.repository";
import * as IngredientRepo from "../../src/repositories/ingredient.repository";
import * as RecipeRepo from "../../src/repositories/recipe.repository";
import * as StepRepo from "../../src/repositories/step.repository";
import * as RecipeService from "../../src/services/recipe.service";
import { BadRequestException, NotFoundException } from "../../src/utils/app-error";
import {
  buildBookmark,
  buildRecipeEntity,
  buildRecipeInput,
  buildRecipeSummary,
  RECIPE_ID,
  USER_ID,
} from "../helpers/fixtures";

vi.mock("../../src/repositories/recipe.repository", () => ({
  create: vi.fn(),
  findById: vi.fn(),
  getAll: vi.fn(),
  getCount: vi.fn(),
  update: vi.fn(),
  deleteById: vi.fn(),
}));
vi.mock("../../src/repositories/ingredient.repository", () => ({
  create: vi.fn(),
  findByRecipeId: vi.fn(),
  deleteByRecipeId: vi.fn(),
}));
vi.mock("../../src/repositories/step.repository", () => ({
  create: vi.fn(),
  findByRecipeId: vi.fn(),
  deleteByRecipeId: vi.fn(),
}));
vi.mock("../../src/repositories/bookmark.repository", () => ({
  findByUserAndRecipeId: vi.fn(),
}));

const recipeRepo = vi.mocked(RecipeRepo);
const ingredientRepo = vi.mocked(IngredientRepo);
const stepRepo = vi.mocked(StepRepo);
const bookmarkRepo = vi.mocked(BookmarkRepo);

const input = buildRecipeInput();
const entity = buildRecipeEntity();
const steps = [
  { step_number: 1, instruction: "Boil water" },
  { step_number: 2, instruction: "Cook pasta" },
];

/** Echo repository create calls back, like the real INSERT ... RETURNING. */
const echoCreates = () => {
  ingredientRepo.create.mockImplementation(async (_id, ingredient) => ingredient);
  stepRepo.create.mockImplementation(async (_id, step) => step);
};

describe("Recipe Service", () => {
  describe("createRecipeService", () => {
    it("creates the recipe, numbered steps and ingredients, and returns the nested response", async () => {
      recipeRepo.create.mockResolvedValue(entity);
      echoCreates();

      const result = await RecipeService.createRecipeService(USER_ID, input);

      expect(recipeRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Pasta", cookTime: 15, imageUrl: "https://img.test/pasta.png" })
      );
      expect(ingredientRepo.create).toHaveBeenCalledWith(RECIPE_ID, input.ingredients[0]);
      expect(stepRepo.create).toHaveBeenNthCalledWith(1, RECIPE_ID, steps[0]);
      expect(stepRepo.create).toHaveBeenNthCalledWith(2, RECIPE_ID, steps[1]);
      expect(result).toMatchObject({
        id: RECIPE_ID,
        meta: { cookTime: 15, cuisine: "Italian" },
        ingredients: input.ingredients,
        steps: ["Boil water", "Cook pasta"],
        bookmarked: false,
      });
    });

    it("throws BadRequestException when the recipe insert returns nothing", async () => {
      recipeRepo.create.mockResolvedValue(null);

      await expect(RecipeService.createRecipeService(USER_ID, input)).rejects.toThrow(BadRequestException);
      expect(ingredientRepo.create).not.toHaveBeenCalled();
    });

    it("throws when an ingredient fails to insert", async () => {
      recipeRepo.create.mockResolvedValue(entity);
      ingredientRepo.create.mockResolvedValue(undefined as never);
      stepRepo.create.mockImplementation(async (_id, step) => step);

      await expect(RecipeService.createRecipeService(USER_ID, input)).rejects.toThrow(
        "Failed to create recipe ingredient"
      );
    });

    it("throws when a step fails to insert", async () => {
      recipeRepo.create.mockResolvedValue(entity);
      ingredientRepo.create.mockImplementation(async (_id, ingredient) => ingredient);
      stepRepo.create.mockResolvedValue(undefined as never);

      await expect(RecipeService.createRecipeService(USER_ID, input)).rejects.toThrow(
        "Failed to create recipe step"
      );
    });
  });

  describe("getRecipeByIdService", () => {
    beforeEach(() => {
      recipeRepo.findById.mockResolvedValue(entity);
      ingredientRepo.findByRecipeId.mockResolvedValue(input.ingredients);
      stepRepo.findByRecipeId.mockResolvedValue(steps);
    });

    it("returns the recipe with ingredients, step text and bookmark state", async () => {
      bookmarkRepo.findByUserAndRecipeId.mockResolvedValue(buildBookmark());

      const result = await RecipeService.getRecipeByIdService(USER_ID, RECIPE_ID);

      expect(bookmarkRepo.findByUserAndRecipeId).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
      expect(result).toMatchObject({
        id: RECIPE_ID,
        ingredients: input.ingredients,
        steps: ["Boil water", "Cook pasta"],
        bookmarked: true,
        timestamps: { createdAt: entity.createdAt, updatedAt: entity.updatedAt },
      });
    });

    it("reports bookmarked: false when the user has no bookmark", async () => {
      bookmarkRepo.findByUserAndRecipeId.mockResolvedValue(null);
      const result = await RecipeService.getRecipeByIdService(USER_ID, RECIPE_ID);
      expect(result.bookmarked).toBe(false);
    });

    it("skips the bookmark lookup without a user", async () => {
      const result = await RecipeService.getRecipeByIdService("", RECIPE_ID);
      expect(bookmarkRepo.findByUserAndRecipeId).not.toHaveBeenCalled();
      expect(result.bookmarked).toBe(false);
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      recipeRepo.findById.mockResolvedValue(null);
      await expect(RecipeService.getRecipeByIdService(USER_ID, "missing")).rejects.toThrow(NotFoundException);
    });
  });

  describe("getAllRecipesService", () => {
    it("converts page to offset and forwards filters to both list and count", async () => {
      const summaries = [buildRecipeSummary()];
      recipeRepo.getAll.mockResolvedValue(summaries);
      recipeRepo.getCount.mockResolvedValue(25);

      const filters = { difficulty: ["beginner"], cuisine: ["Italian"], cookTime: ["UNDER_15"], sortBy: "az", isBookmarked: true };
      const result = await RecipeService.getAllRecipesService(3, 10, "pasta", filters, USER_ID);

      expect(recipeRepo.getAll).toHaveBeenCalledWith(
        expect.objectContaining({ offset: 20, limit: 10, queryText: "pasta", userId: USER_ID, ...filters })
      );
      expect(recipeRepo.getCount).toHaveBeenCalledWith(
        expect.objectContaining({ queryText: "pasta", difficulty: ["beginner"], userId: USER_ID, isBookmarked: true })
      );
      expect(result).toEqual({ data: summaries, currentPage: 3, totalPages: 3, totalItems: 25 });
    });

    it("uses page 1 / limit 12 by default and reports 0 pages when empty", async () => {
      recipeRepo.getAll.mockResolvedValue([]);
      recipeRepo.getCount.mockResolvedValue(0);

      const result = await RecipeService.getAllRecipesService();

      expect(recipeRepo.getAll).toHaveBeenCalledWith(expect.objectContaining({ offset: 0, limit: 12 }));
      expect(result).toEqual({ data: [], currentPage: 1, totalPages: 0, totalItems: 0 });
    });
  });

  describe("updateRecipeService", () => {
    beforeEach(() => {
      recipeRepo.findById.mockResolvedValue(entity);
      recipeRepo.update.mockImplementation(async (_id, data) => ({ ...entity, ...data }));
      bookmarkRepo.findByUserAndRecipeId.mockResolvedValue(null);
    });

    it("merges partial nested input over the existing recipe", async () => {
      ingredientRepo.findByRecipeId.mockResolvedValue(input.ingredients);
      stepRepo.findByRecipeId.mockResolvedValue(steps);

      const result = await RecipeService.updateRecipeService(
        RECIPE_ID,
        { title: "New title", meta: { servings: 6 }, nutrition: { calories: null } },
        USER_ID
      );

      expect(recipeRepo.update).toHaveBeenCalledWith(
        RECIPE_ID,
        expect.objectContaining({
          title: "New title",
          subtitle: entity.subtitle,
          servings: 6,
          cookTime: entity.cookTime,
          calories: null,
          protein: entity.protein,
        })
      );
      expect(result.title).toBe("New title");
      expect(result.nutrition.calories).toBeNull();
    });

    it("keeps existing ingredients and steps when they are not in the body", async () => {
      ingredientRepo.findByRecipeId.mockResolvedValue(input.ingredients);
      stepRepo.findByRecipeId.mockResolvedValue(steps);

      const result = await RecipeService.updateRecipeService(RECIPE_ID, {}, USER_ID);

      expect(ingredientRepo.deleteByRecipeId).not.toHaveBeenCalled();
      expect(stepRepo.deleteByRecipeId).not.toHaveBeenCalled();
      expect(result.steps).toEqual(["Boil water", "Cook pasta"]);
    });

    it("replaces ingredients and renumbers steps when provided", async () => {
      echoCreates();
      const newIngredients = [{ name: "garlic", quantity: 2, unit: "piece", optional: true }];

      const result = await RecipeService.updateRecipeService(
        RECIPE_ID,
        { ingredients: newIngredients, steps: ["Chop", "Fry"] },
        USER_ID
      );

      expect(ingredientRepo.deleteByRecipeId).toHaveBeenCalledWith(RECIPE_ID);
      expect(stepRepo.deleteByRecipeId).toHaveBeenCalledWith(RECIPE_ID);
      expect(stepRepo.create).toHaveBeenCalledWith(RECIPE_ID, { step_number: 2, instruction: "Fry" });
      expect(result.ingredients).toEqual(newIngredients);
      expect(result.steps).toEqual(["Chop", "Fry"]);
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      recipeRepo.findById.mockResolvedValue(null);

      await expect(RecipeService.updateRecipeService("missing", {}, USER_ID)).rejects.toThrow(NotFoundException);
      expect(recipeRepo.update).not.toHaveBeenCalled();
    });

    it("throws BadRequestException when the update returns nothing", async () => {
      recipeRepo.update.mockResolvedValue(null);
      await expect(RecipeService.updateRecipeService(RECIPE_ID, {}, USER_ID)).rejects.toThrow(BadRequestException);
    });
  });

  describe("deleteRecipeService", () => {
    it("deletes the recipe", async () => {
      recipeRepo.deleteById.mockResolvedValue(entity);
      await expect(RecipeService.deleteRecipeService(RECIPE_ID)).resolves.toBeUndefined();
      expect(recipeRepo.deleteById).toHaveBeenCalledWith(RECIPE_ID);
    });

    it("throws NotFoundException when nothing was deleted", async () => {
      recipeRepo.deleteById.mockResolvedValue(null);
      await expect(RecipeService.deleteRecipeService("missing")).rejects.toThrow(NotFoundException);
    });
  });
});
