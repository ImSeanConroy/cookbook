import {
  createRecipeSchema,
  getAllRecipesQuerySchema,
  ingredientSchema,
  updateRecipeSchema,
} from "../../src/common/schema/recipe.schema";
import { buildRecipeInput } from "../helpers/fixtures";

describe("recipe schemas", () => {
  describe("createRecipeSchema", () => {
    it("accepts a valid recipe", () => {
      expect(createRecipeSchema.parse(buildRecipeInput())).toEqual(buildRecipeInput());
    });

    it.each([
      ["empty title", { title: "  " }],
      ["title over 100 chars", { title: "x".repeat(101) }],
      ["invalid image URL", { media: { imageUrl: "not a url" } }],
      ["blank step", { steps: ["ok", " "] }],
    ])("rejects %s", (_label, overrides) => {
      expect(createRecipeSchema.safeParse({ ...buildRecipeInput(), ...overrides }).success).toBe(false);
    });

    it.each([
      ["negative cook time", { cookTime: -1 }],
      ["zero servings", { servings: 0 }],
      ["unknown cuisine", { cuisine: "Martian" }],
      ["unknown meal type", { mealTypes: ["midnight"] }],
    ])("rejects meta with %s", (_label, meta) => {
      const input = buildRecipeInput();
      expect(createRecipeSchema.safeParse({ ...input, meta: { ...input.meta, ...meta } }).success).toBe(false);
    });

    it("defaults includeInMealPlan to false", () => {
      const input = buildRecipeInput();
      const { includeInMealPlan: _omit, ...meta } = input.meta;
      expect(createRecipeSchema.parse({ ...input, meta }).meta.includeInMealPlan).toBe(false);
    });

    it("allows null nutrition values", () => {
      const input = buildRecipeInput();
      const nutrition = Object.fromEntries(Object.keys(input.nutrition).map((k) => [k, null]));
      expect(createRecipeSchema.safeParse({ ...input, nutrition }).success).toBe(true);
    });
  });

  describe("ingredientSchema", () => {
    it("defaults optional to false and trims text", () => {
      expect(ingredientSchema.parse({ name: " salt ", quantity: 1, unit: " tsp " })).toEqual({
        name: "salt",
        quantity: 1,
        unit: "tsp",
        optional: false,
      });
    });
  });

  describe("updateRecipeSchema", () => {
    it("accepts an empty body", () => {
      expect(updateRecipeSchema.parse({})).toEqual({});
    });

    it("does not inject defaults into partial meta (regression)", () => {
      expect(updateRecipeSchema.parse({ meta: { servings: 4 } })).toEqual({ meta: { servings: 4 } });
    });

    it("still validates fields that are present", () => {
      expect(updateRecipeSchema.safeParse({ meta: { difficulty: "expert" } }).success).toBe(false);
    });
  });

  describe("getAllRecipesQuerySchema", () => {
    it("applies defaults", () => {
      expect(getAllRecipesQuerySchema.parse({})).toEqual({ page: 1, limit: 12, sortBy: "newest", isBookmarked: undefined });
    });

    it("coerces numbers and splits comma-separated enums", () => {
      expect(
        getAllRecipesQuerySchema.parse({ page: "3", limit: "50", difficulty: "beginner, advanced,", mealTypes: "lunch" })
      ).toMatchObject({ page: 3, limit: 50, difficulty: ["beginner", "advanced"], mealTypes: ["lunch"] });
    });

    it("treats an empty list as no filter", () => {
      expect(getAllRecipesQuerySchema.parse({ cuisine: "" }).cuisine).toBeUndefined();
    });

    it.each([
      ["true", true],
      ["false", false],
    ])("parses isBookmarked=%s", (value, expected) => {
      expect(getAllRecipesQuerySchema.parse({ isBookmarked: value }).isBookmarked).toBe(expected);
    });

    it.each([
      { page: "0" },
      { limit: "101" },
      { page: "1.5" },
      { cookTime: "UNDER_15,SOMETIME" },
      { isBookmarked: "1" },
    ])("rejects %j", (query) => {
      expect(getAllRecipesQuerySchema.safeParse(query).success).toBe(false);
    });
  });
});
