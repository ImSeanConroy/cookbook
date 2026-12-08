import * as RecipeLogRepo from "../../src/repositories/recipe-log.repository";
import * as RecipeRepo from "../../src/repositories/recipe.repository";
import {
  createRecipeLogService,
  deleteRecipeLogService,
  getRecipeLogsByRecipeIdService,
  updateRecipeLogService,
} from "../../src/services/recipe-log.service";
import { NotFoundException } from "../../src/utils/app-error";
import { buildRecipeLog, LOG_ID, OTHER_USER_ID, RECIPE_ID, USER_ID } from "../helpers/fixtures";

vi.mock("../../src/repositories/recipe-log.repository", () => ({
  create: vi.fn(),
  findByUserAndRecipeId: vi.fn(),
  updateByIdAndUserId: vi.fn(),
  deleteByIdAndUserId: vi.fn(),
}));
vi.mock("../../src/repositories/recipe.repository", () => ({ existsById: vi.fn() }));

const logRepo = vi.mocked(RecipeLogRepo);
const recipeRepo = vi.mocked(RecipeRepo);
const log = buildRecipeLog();

describe("Recipe Log Service", () => {
  describe("createRecipeLogService", () => {
    beforeEach(() => {
      recipeRepo.existsById.mockResolvedValue(true);
      logRepo.create.mockResolvedValue(log);
    });

    it("creates a log when the recipe exists", async () => {
      const result = await createRecipeLogService(USER_ID, RECIPE_ID, { note: "Great", cooking_result: "success" });

      expect(result).toBe(log);
      expect(recipeRepo.existsById).toHaveBeenCalledWith(RECIPE_ID);
      expect(logRepo.create).toHaveBeenCalledWith(USER_ID, RECIPE_ID, { note: "Great", cooking_result: "success" });
    });

    it.each([[""], ["   "], [null]])("stores a blank note (%j) as null", async (note) => {
      await createRecipeLogService(USER_ID, RECIPE_ID, { note, cooking_result: "success" });

      expect(logRepo.create).toHaveBeenCalledWith(USER_ID, RECIPE_ID, expect.objectContaining({ note: null }));
    });

    it("trims surrounding whitespace from the note", async () => {
      await createRecipeLogService(USER_ID, RECIPE_ID, { note: "  tasty  ", cooking_result: "success" });
      expect(logRepo.create).toHaveBeenCalledWith(USER_ID, RECIPE_ID, expect.objectContaining({ note: "tasty" }));
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      recipeRepo.existsById.mockResolvedValue(false);

      await expect(
        createRecipeLogService(USER_ID, "missing", { note: null, cooking_result: "success" })
      ).rejects.toThrow(NotFoundException);
      expect(logRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getRecipeLogsByRecipeIdService", () => {
    it("returns the user's logs for the recipe", async () => {
      recipeRepo.existsById.mockResolvedValue(true);
      logRepo.findByUserAndRecipeId.mockResolvedValue([log]);

      await expect(getRecipeLogsByRecipeIdService(USER_ID, RECIPE_ID)).resolves.toEqual([log]);
      expect(logRepo.findByUserAndRecipeId).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      recipeRepo.existsById.mockResolvedValue(false);

      await expect(getRecipeLogsByRecipeIdService(USER_ID, "missing")).rejects.toThrow(NotFoundException);
      expect(logRepo.findByUserAndRecipeId).not.toHaveBeenCalled();
    });
  });

  describe("updateRecipeLogService", () => {
    it("updates and returns the log, leaving an omitted note untouched", async () => {
      const updated = buildRecipeLog({ cookingResult: "burnt" });
      logRepo.updateByIdAndUserId.mockResolvedValue(updated);

      await expect(updateRecipeLogService(USER_ID, LOG_ID, { cooking_result: "burnt" })).resolves.toBe(updated);
      expect(logRepo.updateByIdAndUserId).toHaveBeenCalledWith(LOG_ID, USER_ID, {
        cooking_result: "burnt",
        note: undefined,
      });
    });

    it.each([[""], ["   "]])("clears a note set to %j", async (note) => {
      logRepo.updateByIdAndUserId.mockResolvedValue(log);

      await updateRecipeLogService(USER_ID, LOG_ID, { note });

      expect(logRepo.updateByIdAndUserId).toHaveBeenCalledWith(LOG_ID, USER_ID, expect.objectContaining({ note: null }));
    });

    it("throws NotFoundException when the log is missing or owned by another user", async () => {
      logRepo.updateByIdAndUserId.mockResolvedValue(null);

      await expect(updateRecipeLogService(OTHER_USER_ID, LOG_ID, { note: "x" })).rejects.toThrow(NotFoundException);
      expect(logRepo.updateByIdAndUserId).toHaveBeenCalledWith(LOG_ID, OTHER_USER_ID, expect.anything());
    });
  });

  describe("deleteRecipeLogService", () => {
    it("deletes the log scoped to the user", async () => {
      logRepo.deleteByIdAndUserId.mockResolvedValue(true);

      await deleteRecipeLogService(USER_ID, LOG_ID);

      expect(logRepo.deleteByIdAndUserId).toHaveBeenCalledWith(LOG_ID, USER_ID);
    });

    it("throws NotFoundException when nothing was deleted", async () => {
      logRepo.deleteByIdAndUserId.mockResolvedValue(false);
      await expect(deleteRecipeLogService(OTHER_USER_ID, LOG_ID)).rejects.toThrow(NotFoundException);
    });
  });
});
