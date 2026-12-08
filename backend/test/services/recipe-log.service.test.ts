import { vi, describe, it, expect, beforeEach } from "vitest";

// Factory mocks avoid loading the real DB config (which requires env vars).
vi.mock("../../src/repositories/recipe-log.repository", () => ({
  create: vi.fn(),
  findByUserAndRecipeId: vi.fn(),
  findByIdAndUserId: vi.fn(),
  updateByIdAndUserId: vi.fn(),
  deleteByIdAndUserId: vi.fn(),
}));
vi.mock("../../src/repositories/recipe.repository", () => ({
  existsById: vi.fn(),
}));

import * as RecipeLogRepo from "../../src/repositories/recipe-log.repository";
import * as RecipeRepo from "../../src/repositories/recipe.repository";
import {
  createRecipeLogService,
  deleteRecipeLogService,
  getRecipeLogsByRecipeIdService,
  updateRecipeLogService,
} from "../../src/services/recipe-log.service";
import { NotFoundException } from "../../src/utils/app-error";
import type { RecipeLog } from "../../src/common/interface/db.interface";

const mockedLogRepo = vi.mocked(RecipeLogRepo);
const mockedRecipeRepo = vi.mocked(RecipeRepo);

const log: RecipeLog = {
  id: "log-1",
  userId: "user-1",
  recipeId: "recipe-1",
  note: "Great",
  cookingResult: "success",
  createdAt: new Date(),
};

describe("Recipe Log Service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("createRecipeLogService", () => {
    it("creates a log when the recipe exists", async () => {
      mockedRecipeRepo.existsById.mockResolvedValue(true);
      mockedLogRepo.create.mockResolvedValue(log);

      const input = { note: "Great", cooking_result: "success" as const };
      const result = await createRecipeLogService("user-1", "recipe-1", input);

      expect(result).toBe(log);
      expect(mockedLogRepo.create).toHaveBeenCalledWith("user-1", "recipe-1", input);
    });

    it("stores a blank note as null", async () => {
      mockedRecipeRepo.existsById.mockResolvedValue(true);
      mockedLogRepo.create.mockResolvedValue(log);

      await createRecipeLogService("user-1", "recipe-1", {
        note: "",
        cooking_result: "success",
            });

      expect(mockedLogRepo.create).toHaveBeenCalledWith(
        "user-1",
        "recipe-1",
        expect.objectContaining({ note: null })
      );
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      mockedRecipeRepo.existsById.mockResolvedValue(false);

      await expect(
        createRecipeLogService("user-1", "missing", {
          note: null,
          cooking_result: "success",
                })
      ).rejects.toThrow(NotFoundException);
      expect(mockedLogRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getRecipeLogsByRecipeIdService", () => {
    it("returns the user's logs for the recipe", async () => {
      mockedRecipeRepo.existsById.mockResolvedValue(true);
      mockedLogRepo.findByUserAndRecipeId.mockResolvedValue([log]);

      const result = await getRecipeLogsByRecipeIdService("user-1", "recipe-1");

      expect(result).toEqual([log]);
      expect(mockedLogRepo.findByUserAndRecipeId).toHaveBeenCalledWith("user-1", "recipe-1");
    });

    it("throws NotFoundException when the recipe does not exist", async () => {
      mockedRecipeRepo.existsById.mockResolvedValue(false);

      await expect(
        getRecipeLogsByRecipeIdService("user-1", "missing")
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateRecipeLogService", () => {
    it("updates and returns the log", async () => {
      const updated = { ...log, cookingResult: "burnt" as const };
      mockedLogRepo.updateByIdAndUserId.mockResolvedValue(updated);

      const result = await updateRecipeLogService("user-1", "log-1", {
        cooking_result: "burnt",
      });

      expect(result).toBe(updated);
      expect(mockedLogRepo.updateByIdAndUserId).toHaveBeenCalledWith("log-1", "user-1", {
        cooking_result: "burnt",
        note: undefined,
      });
    });

    it("clears a note set to whitespace", async () => {
      mockedLogRepo.updateByIdAndUserId.mockResolvedValue(log);

      await updateRecipeLogService("user-1", "log-1", { note: "   " });

      expect(mockedLogRepo.updateByIdAndUserId).toHaveBeenCalledWith(
        "log-1",
        "user-1",
        expect.objectContaining({ note: null })
      );
    });

    it("throws NotFoundException when the log is missing or owned by another user", async () => {
      mockedLogRepo.updateByIdAndUserId.mockResolvedValue(null);

      await expect(
        updateRecipeLogService("user-2", "log-1", { note: "x" })
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("deleteRecipeLogService", () => {
    it("deletes the log scoped to the user", async () => {
      mockedLogRepo.deleteByIdAndUserId.mockResolvedValue(true);

      await deleteRecipeLogService("user-1", "log-1");

      expect(mockedLogRepo.deleteByIdAndUserId).toHaveBeenCalledWith("log-1", "user-1");
    });

    it("throws NotFoundException when nothing was deleted", async () => {
      mockedLogRepo.deleteByIdAndUserId.mockResolvedValue(false);

      await expect(deleteRecipeLogService("user-2", "log-1")).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
