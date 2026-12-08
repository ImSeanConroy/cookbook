import { query } from "../../src/common/config/database.config";
import * as StepRepo from "../../src/repositories/step.repository";
import { RECIPE_ID } from "../helpers/fixtures";
import { getQueryCall } from "../helpers/sql";

vi.mock("../../src/common/config/database.config", () => ({ query: vi.fn() }));

const mockedQuery = vi.mocked(query);
const step = { step_number: 1, instruction: "Boil water" };

describe("Step Repository", () => {
  describe("create", () => {
    it("inserts the step and returns it", async () => {
      mockedQuery.mockResolvedValue([step]);

      await expect(StepRepo.create(RECIPE_ID, step)).resolves.toEqual(step);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "INSERT INTO steps (recipe_id, step_number, instruction) VALUES ($1, $2, $3) RETURNING step_number, instruction",
        params: [RECIPE_ID, 1, "Boil water"],
      });
    });

    it("propagates database errors", async () => {
      mockedQuery.mockRejectedValue(new Error("DB failure"));
      await expect(StepRepo.create(RECIPE_ID, step)).rejects.toThrow("DB failure");
    });
  });

  describe("findByRecipeId", () => {
    it("returns steps ordered by step number", async () => {
      const rows = [step, { step_number: 2, instruction: "Add pasta" }];
      mockedQuery.mockResolvedValue(rows);

      await expect(StepRepo.findByRecipeId(RECIPE_ID)).resolves.toEqual(rows);
      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "SELECT step_number, instruction FROM steps WHERE recipe_id = $1 ORDER BY step_number ASC",
        params: [RECIPE_ID],
      });
    });

    it("returns an empty array when there are none", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(StepRepo.findByRecipeId(RECIPE_ID)).resolves.toEqual([]);
    });
  });

  describe("deleteByRecipeId", () => {
    it("deletes all steps for the recipe", async () => {
      mockedQuery.mockResolvedValue([]);

      await StepRepo.deleteByRecipeId(RECIPE_ID);

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "DELETE FROM steps WHERE recipe_id = $1",
        params: [RECIPE_ID],
      });
    });

    it("propagates database errors", async () => {
      mockedQuery.mockRejectedValue(new Error("DB failure"));
      await expect(StepRepo.deleteByRecipeId(RECIPE_ID)).rejects.toThrow("DB failure");
    });
  });
});
