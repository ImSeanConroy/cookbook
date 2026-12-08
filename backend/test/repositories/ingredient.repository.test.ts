import { query } from "../../src/common/config/database.config";
import * as IngredientRepo from "../../src/repositories/ingredient.repository";
import { RECIPE_ID } from "../helpers/fixtures";
import { getQueryCall } from "../helpers/sql";

vi.mock("../../src/common/config/database.config", () => ({ query: vi.fn() }));

const mockedQuery = vi.mocked(query);
const salt = { name: "salt", quantity: 1, unit: "tsp", optional: false };

describe("Ingredient Repository", () => {
  describe("create", () => {
    it("inserts the ingredient and returns it", async () => {
      mockedQuery.mockResolvedValue([salt]);

      await expect(IngredientRepo.create(RECIPE_ID, salt)).resolves.toEqual(salt);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "INSERT INTO ingredients (recipe_id, name, quantity, unit, optional) VALUES ($1, $2, $3, $4, $5) RETURNING name, quantity, unit, optional",
        params: [RECIPE_ID, "salt", 1, "tsp", false],
      });
    });

    it("defaults optional to false when missing", async () => {
      mockedQuery.mockResolvedValue([salt]);
      await IngredientRepo.create(RECIPE_ID, { name: "salt", quantity: 1, unit: "tsp" } as never);
      expect(getQueryCall(mockedQuery).params[4]).toBe(false);
    });

    it("propagates database errors", async () => {
      mockedQuery.mockRejectedValue(new Error("DB failure"));
      await expect(IngredientRepo.create(RECIPE_ID, salt)).rejects.toThrow("DB failure");
    });
  });

  describe("findByRecipeId", () => {
    it("returns ingredients ordered by name", async () => {
      const rows = [salt, { name: "pepper", quantity: 2, unit: "tsp", optional: true }];
      mockedQuery.mockResolvedValue(rows);

      await expect(IngredientRepo.findByRecipeId(RECIPE_ID)).resolves.toEqual(rows);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "SELECT name, quantity, unit, optional FROM ingredients WHERE recipe_id = $1 ORDER BY name ASC",
        params: [RECIPE_ID],
      });
    });

    it("returns an empty array when there are none", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(IngredientRepo.findByRecipeId(RECIPE_ID)).resolves.toEqual([]);
    });
  });

  describe("deleteByRecipeId", () => {
    it("deletes all ingredients for the recipe", async () => {
      mockedQuery.mockResolvedValue([]);

      await IngredientRepo.deleteByRecipeId(RECIPE_ID);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "DELETE FROM ingredients WHERE recipe_id = $1",
        params: [RECIPE_ID],
      });
    });

    it("propagates database errors", async () => {
      mockedQuery.mockRejectedValue(new Error("DB failure"));
      await expect(IngredientRepo.deleteByRecipeId(RECIPE_ID)).rejects.toThrow("DB failure");
    });
  });
});
