import { query } from "../../src/common/config/database.config";
import * as RecipeRepo from "../../src/repositories/recipe.repository";
import { buildRecipeEntity, RECIPE_ID, TIMESTAMP, USER_ID } from "../helpers/fixtures";
import { getQueryCall } from "../helpers/sql";

vi.mock("../../src/common/config/database.config", () => ({ query: vi.fn() }));

const mockedQuery = vi.mocked(query);

const buildRow = (overrides: Record<string, unknown> = {}) => {
  const { bookmarked: _bookmarked, ...entity } = buildRecipeEntity();
  return { ...entity, createdAt: new Date(TIMESTAMP), updatedAt: new Date(TIMESTAMP), ...overrides };
};

const { id: _id, bookmarked: _b, createdAt: _c, updatedAt: _u, ...createData } = buildRecipeEntity();

describe("Recipe Repository", () => {
  describe("create", () => {
    it("inserts every column in order and maps the returned row", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      const result = await RecipeRepo.create(createData);

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toMatch(/^INSERT INTO recipes \(title, subtitle, description, cook_time/);
      expect(sql).toContain("RETURNING *");
      expect(params).toEqual([
        "Pasta", "Yummy pasta", "Delicious weeknight pasta", 15, 2, "beginner",
        "Italian", "https://img.test/pasta.png", true, ["lunch"], [],
        200, 10, 30, 5, 2, 3, 1, 100,
      ]);
      expect(result).toEqual(buildRecipeEntity());
    });

    it("returns null when no row is returned", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeRepo.create(createData)).resolves.toBeNull();
    });

    it("propagates database errors", async () => {
      mockedQuery.mockRejectedValue(new Error("DB failure"));
      await expect(RecipeRepo.create(createData)).rejects.toThrow("DB failure");
    });
  });

  describe("findById", () => {
    it("maps the row, serialising dates and defaulting bookmarked to false", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      const result = await RecipeRepo.findById(RECIPE_ID);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "SELECT * FROM recipes WHERE id = $1",
        params: [RECIPE_ID],
      });
      expect(result).toEqual(buildRecipeEntity());
      expect(result?.createdAt).toBe(TIMESTAMP);
    });

    it("passes string timestamps through unchanged", async () => {
      mockedQuery.mockResolvedValue([buildRow({ createdAt: "2020-01-01", updatedAt: "2020-01-02" })]);

      const result = await RecipeRepo.findById(RECIPE_ID);

      expect(result?.createdAt).toBe("2020-01-01");
      expect(result?.updatedAt).toBe("2020-01-02");
    });

    it("returns null when not found", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeRepo.findById("missing")).resolves.toBeNull();
    });
  });

  describe("existsById", () => {
    it.each([
      [[{ "?column?": 1 }], true],
      [[], false],
    ])("returns %s rows -> %s", async (rows, expected) => {
      mockedQuery.mockResolvedValue(rows);
      await expect(RecipeRepo.existsById(RECIPE_ID)).resolves.toBe(expected);
      expect(getQueryCall(mockedQuery).params).toEqual([RECIPE_ID]);
    });
  });

  describe("getAll", () => {
    it("selects summaries with default pagination and newest-first ordering", async () => {
      mockedQuery.mockResolvedValue([
        { id: "1", title: "A", subtitle: "a", cookTime: 5, difficulty: "beginner", cuisine: "Asian", calories: null, imageUrl: "https://x/a.png", createdAt: new Date(TIMESTAMP) },
      ]);

      const result = await RecipeRepo.getAll({});

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("false AS bookmarked");
      expect(sql).not.toContain("WHERE");
      expect(sql).toContain("ORDER BY recipes.created_at DESC LIMIT $1 OFFSET $2");
      expect(params).toEqual([12, 0]);
      expect(result).toEqual([
        { id: "1", title: "A", subtitle: "a", cookTime: 5, difficulty: "beginner", cuisine: "Asian", calories: null, imageUrl: "https://x/a.png", bookmarked: false, createdAt: TIMESTAMP },
      ]);
    });

    it("computes the bookmarked flag for the user as $1", async () => {
      mockedQuery.mockResolvedValue([]);

      await RecipeRepo.getAll({ userId: USER_ID, limit: 5, offset: 10 });

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("EXISTS (SELECT 1 FROM bookmarks b WHERE b.recipe_id = recipes.id AND b.user_id = $1) AS bookmarked");
      expect(params).toEqual([USER_ID, 5, 10]);
    });

    it("only filters to bookmarks when isBookmarked and a user are given", async () => {
      mockedQuery.mockResolvedValue([]);

      await RecipeRepo.getAll({ userId: USER_ID, isBookmarked: true });
      expect(getQueryCall(mockedQuery).sql).toMatch(/WHERE EXISTS \(SELECT 1 FROM bookmarks b/);

      await RecipeRepo.getAll({ isBookmarked: true });
      expect(getQueryCall(mockedQuery, 1).sql).not.toContain("WHERE");
    });

    it("numbers placeholders correctly when every filter is combined", async () => {
      mockedQuery.mockResolvedValue([]);

      await RecipeRepo.getAll({
        userId: USER_ID,
        queryText: "veg",
        difficulty: ["beginner"],
        cuisine: ["Italian"],
        mealTypes: ["lunch"],
        dietaryPreferences: ["vegan"],
        cookTime: ["UNDER_15", "OVER_60"],
      });

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("(recipes.title ILIKE $2 OR recipes.subtitle ILIKE $2)");
      expect(sql).toContain("recipes.difficulty = ANY($3)");
      expect(sql).toContain("recipes.cuisine = ANY($4)");
      expect(sql).toContain("recipes.meal_types && $5");
      expect(sql).toContain("recipes.dietary_preferences && $6");
      expect(sql).toContain("(recipes.cook_time < 15 OR recipes.cook_time > 60)");
      expect(sql).toContain("LIMIT $7 OFFSET $8");
      expect(params).toEqual([USER_ID, "%veg%", ["beginner"], ["Italian"], ["lunch"], ["vegan"], 12, 0]);
    });

    it.each([
      ["UNDER_15", "recipes.cook_time < 15"],
      ["BETWEEN_15_AND_30", "recipes.cook_time BETWEEN 15 AND 30"],
      ["BETWEEN_30_AND_60", "recipes.cook_time BETWEEN 30 AND 60"],
      ["OVER_60", "recipes.cook_time > 60"],
    ])("maps cook time bucket %s to SQL", async (bucket, expected) => {
      mockedQuery.mockResolvedValue([]);
      await RecipeRepo.getAll({ cookTime: [bucket] });
      expect(getQueryCall(mockedQuery).sql).toContain(`WHERE (${expected})`);
    });

    it("ignores unknown cook time buckets", async () => {
      mockedQuery.mockResolvedValue([]);
      await RecipeRepo.getAll({ cookTime: ["NEVER"] });
      expect(getQueryCall(mockedQuery).sql).not.toContain("WHERE");
    });

    it.each([
      ["newest", "ORDER BY recipes.created_at DESC"],
      ["oldest", "ORDER BY recipes.created_at ASC"],
      ["az", "ORDER BY recipes.title ASC"],
      ["za", "ORDER BY recipes.title DESC"],
      ["unknown", "ORDER BY recipes.created_at DESC"],
    ])("sorts by %s", async (sortBy, expected) => {
      mockedQuery.mockResolvedValue([]);
      await RecipeRepo.getAll({ sortBy });
      expect(getQueryCall(mockedQuery).sql).toContain(expected);
    });

    it("never interpolates search text into the SQL", async () => {
      mockedQuery.mockResolvedValue([]);
      await RecipeRepo.getAll({ queryText: "'; DROP TABLE recipes; --" });
      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).not.toContain("DROP TABLE");
      expect(params[0]).toBe("%'; DROP TABLE recipes; --%");
    });
  });

  describe("getCount", () => {
    it("counts all recipes when unfiltered", async () => {
      mockedQuery.mockResolvedValue([{ count: "42" }]);

      await expect(RecipeRepo.getCount({})).resolves.toBe(42);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "SELECT COUNT(DISTINCT recipes.id) FROM recipes",
        params: [],
      });
    });

    it("joins bookmarks for the user and numbers later filters after it", async () => {
      mockedQuery.mockResolvedValue([{ count: "3" }]);

      await RecipeRepo.getCount({ userId: USER_ID, isBookmarked: true, queryText: "soup", difficulty: ["advanced"], cookTime: ["BETWEEN_15_AND_30"] });

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("INNER JOIN bookmarks ON recipes.id = bookmarks.recipe_id AND bookmarks.user_id = $1");
      expect(sql).toContain("WHERE (recipes.title ILIKE $2 OR recipes.subtitle ILIKE $2) AND recipes.difficulty = ANY($3) AND (recipes.cook_time BETWEEN 15 AND 30)");
      expect(params).toEqual([USER_ID, "%soup%", ["advanced"]]);
    });

    it("does not join bookmarks without a user", async () => {
      mockedQuery.mockResolvedValue([{ count: "0" }]);
      await RecipeRepo.getCount({ isBookmarked: true, cuisine: ["Asian"], mealTypes: ["dinner"], dietaryPreferences: ["keto"] });
      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).not.toContain("JOIN");
      expect(sql).toContain("recipes.cuisine = ANY($1) AND recipes.meal_types && $2 AND recipes.dietary_preferences && $3");
      expect(params).toEqual([["Asian"], ["dinner"], ["keto"]]);
    });

    it("returns 0 when no row is returned", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeRepo.getCount({})).resolves.toBe(0);
    });
  });

  describe("getMealPlan", () => {
    it("only selects recipes included in meal plans", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      const result = await RecipeRepo.getMealPlan({});

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "SELECT * FROM recipes WHERE include_in_meal_plan = $1",
        params: [true],
      });
      expect(result).toEqual([buildRecipeEntity()]);
    });

    it("appends filters with unprefixed columns", async () => {
      mockedQuery.mockResolvedValue([]);

      await RecipeRepo.getMealPlan({ mealTypes: ["dinner"], cuisine: ["French"], difficulty: ["advanced"], cookTime: ["OVER_60"] });

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("WHERE include_in_meal_plan = $1 AND meal_types && $2 AND cuisine = ANY($3) AND difficulty = ANY($4) AND (cook_time > 60)");
      expect(params).toEqual([true, ["dinner"], ["French"], ["advanced"]]);
    });
  });

  describe("update", () => {
    it("maps camelCase fields to columns and bumps updated_at", async () => {
      mockedQuery.mockResolvedValue([buildRow({ title: "New" })]);

      const result = await RecipeRepo.update(RECIPE_ID, { title: "New", cookTime: 20, saturatedFat: 2 });

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "UPDATE recipes SET title = $1, cook_time = $2, saturated_fat = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *;",
        params: ["New", 20, 2, RECIPE_ID],
      });
      expect(result?.title).toBe("New");
    });

    it("skips undefined values and unknown keys", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      await RecipeRepo.update(RECIPE_ID, { title: undefined, servings: 4, bogus: "x" } as never);

      expect(getQueryCall(mockedQuery).params).toEqual([4, RECIPE_ID]);
    });

    it("writes explicit nulls so nutrition can be cleared", async () => {
      mockedQuery.mockResolvedValue([buildRow({ calories: null })]);
      await RecipeRepo.update(RECIPE_ID, { calories: null });
      expect(getQueryCall(mockedQuery).params).toEqual([null, RECIPE_ID]);
    });

    it("falls back to findById when there is nothing to update", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      const result = await RecipeRepo.update(RECIPE_ID, {});

      expect(getQueryCall(mockedQuery).sql).toBe("SELECT * FROM recipes WHERE id = $1");
      expect(result).toEqual(buildRecipeEntity());
    });

    it("returns null when the recipe does not exist", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeRepo.update("missing", { title: "x" })).resolves.toBeNull();
    });
  });

  describe("deleteById", () => {
    it("deletes and returns the mapped recipe", async () => {
      mockedQuery.mockResolvedValue([buildRow()]);

      await expect(RecipeRepo.deleteById(RECIPE_ID)).resolves.toEqual(buildRecipeEntity());
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "DELETE FROM recipes WHERE id = $1 RETURNING *",
        params: [RECIPE_ID],
      });
    });

    it("returns null when not found", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeRepo.deleteById("missing")).resolves.toBeNull();
    });
  });
});
