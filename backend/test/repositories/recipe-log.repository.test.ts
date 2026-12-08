import { query } from "../../src/common/config/database.config";
import * as RecipeLogRepo from "../../src/repositories/recipe-log.repository";
import { buildRecipeLog, LOG_ID, RECIPE_ID, USER_ID } from "../helpers/fixtures";
import { getQueryCall } from "../helpers/sql";

vi.mock("../../src/common/config/database.config", () => ({ query: vi.fn() }));

const mockedQuery = vi.mocked(query);
const COLUMNS = "id, user_id, recipe_id, note, cooking_result, created_at";

describe("Recipe Log Repository", () => {
  describe("create", () => {
    it("inserts the log for the user and recipe", async () => {
      const log = buildRecipeLog();
      mockedQuery.mockResolvedValue([log]);

      await expect(
        RecipeLogRepo.create(USER_ID, RECIPE_ID, { note: "Great", cooking_result: "success" })
      ).resolves.toBe(log);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: `INSERT INTO recipe_logs (user_id, recipe_id, note, cooking_result) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNS}`,
        params: [USER_ID, RECIPE_ID, "Great", "success"],
      });
    });

    it("stores a missing note as null", async () => {
      mockedQuery.mockResolvedValue([buildRecipeLog({ note: null })]);
      await RecipeLogRepo.create(USER_ID, RECIPE_ID, { cooking_result: "burnt" } as never);
      expect(getQueryCall(mockedQuery).params).toEqual([USER_ID, RECIPE_ID, null, "burnt"]);
    });
  });

  describe("findByUserAndRecipeId", () => {
    it("returns the user's logs newest first", async () => {
      const logs = [buildRecipeLog()];
      mockedQuery.mockResolvedValue(logs);

      await expect(RecipeLogRepo.findByUserAndRecipeId(USER_ID, RECIPE_ID)).resolves.toBe(logs);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: `SELECT ${COLUMNS} FROM recipe_logs WHERE user_id = $1 AND recipe_id = $2 ORDER BY created_at DESC, id DESC`,
        params: [USER_ID, RECIPE_ID],
      });
    });
  });

  describe("findByIdAndUserId", () => {
    it("returns the log when owned by the user", async () => {
      const log = buildRecipeLog();
      mockedQuery.mockResolvedValue([log]);

      await expect(RecipeLogRepo.findByIdAndUserId(LOG_ID, USER_ID)).resolves.toBe(log);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: `SELECT ${COLUMNS} FROM recipe_logs WHERE id = $1 AND user_id = $2`,
        params: [LOG_ID, USER_ID],
      });
    });

    it("returns null otherwise", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(RecipeLogRepo.findByIdAndUserId(LOG_ID, USER_ID)).resolves.toBeNull();
    });
  });

  describe("updateByIdAndUserId", () => {
    it("updates both fields scoped to the user", async () => {
      const log = buildRecipeLog({ note: "Better", cookingResult: "perfect" });
      mockedQuery.mockResolvedValue([log]);

      await expect(
        RecipeLogRepo.updateByIdAndUserId(LOG_ID, USER_ID, { note: "Better", cooking_result: "perfect" })
      ).resolves.toBe(log);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: `UPDATE recipe_logs SET note = $1, cooking_result = $2 WHERE id = $3 AND user_id = $4 RETURNING ${COLUMNS}`,
        params: ["Better", "perfect", LOG_ID, USER_ID],
      });
    });

    it("only updates the fields provided", async () => {
      mockedQuery.mockResolvedValue([buildRecipeLog()]);

      await RecipeLogRepo.updateByIdAndUserId(LOG_ID, USER_ID, { cooking_result: "bland" });

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: `UPDATE recipe_logs SET cooking_result = $1 WHERE id = $2 AND user_id = $3 RETURNING ${COLUMNS}`,
        params: ["bland", LOG_ID, USER_ID],
      });
    });

    it("can clear the note with null", async () => {
      mockedQuery.mockResolvedValue([buildRecipeLog({ note: null })]);
      await RecipeLogRepo.updateByIdAndUserId(LOG_ID, USER_ID, { note: null });
      expect(getQueryCall(mockedQuery).params).toEqual([null, LOG_ID, USER_ID]);
    });

    it("reads the current log when there is nothing to update", async () => {
      const log = buildRecipeLog();
      mockedQuery.mockResolvedValue([log]);

      await expect(RecipeLogRepo.updateByIdAndUserId(LOG_ID, USER_ID, {})).resolves.toBe(log);
      expect(getQueryCall(mockedQuery).sql).toMatch(/^SELECT /);
    });

    it("returns null when no log matches", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(
        RecipeLogRepo.updateByIdAndUserId(LOG_ID, USER_ID, { note: "x" })
      ).resolves.toBeNull();
    });
  });

  describe("deleteByIdAndUserId", () => {
    it.each([
      [[{ id: LOG_ID }], true],
      [[], false],
    ])("returns whether a row was deleted (%j -> %s)", async (rows, expected) => {
      mockedQuery.mockResolvedValue(rows);

      await expect(RecipeLogRepo.deleteByIdAndUserId(LOG_ID, USER_ID)).resolves.toBe(expected);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "DELETE FROM recipe_logs WHERE id = $1 AND user_id = $2 RETURNING id",
        params: [LOG_ID, USER_ID],
      });
    });
  });
});
