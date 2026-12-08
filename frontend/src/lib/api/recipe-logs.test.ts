import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api-client";
import { createRecipeLog, deleteRecipeLog, fetchRecipeLogs, updateRecipeLog } from "@/lib/api/recipe-logs";
import { buildRecipeLog, RECIPE_ID } from "@/test/fixtures";

vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  apiClient: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const api = vi.mocked(apiClient, true);

const httpError = (status: number) =>
  new AxiosError(`Request failed with status code ${status}`, "ERR", undefined, undefined, {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: {},
  });

describe("recipe logs API", () => {
  it("fetchRecipeLogs returns the logs for a recipe", async () => {
    const logs = [buildRecipeLog()];
    api.get.mockResolvedValue({ data: { recipeLogs: logs } });

    await expect(fetchRecipeLogs(RECIPE_ID)).resolves.toBe(logs);
    expect(api.get).toHaveBeenCalledWith(`/cooking-history/recipe/${RECIPE_ID}`, { signal: undefined });
  });

  it("fetchRecipeLogs defaults to an empty list", async () => {
    api.get.mockResolvedValue({ data: {} });
    await expect(fetchRecipeLogs(RECIPE_ID)).resolves.toEqual([]);
  });

  it("fetchRecipeLogs rejects with a friendly message", async () => {
    api.get.mockRejectedValue("offline");
    await expect(fetchRecipeLogs(RECIPE_ID)).rejects.toThrow("Couldn't load cooking history. Please try again.");
  });

  it("createRecipeLog POSTs the payload and returns the created log", async () => {
    const log = buildRecipeLog();
    api.post.mockResolvedValue({ data: { recipeLog: log } });

    await expect(createRecipeLog(RECIPE_ID, { note: null, cooking_result: "perfect" })).resolves.toBe(log);
    expect(api.post).toHaveBeenCalledWith(`/cooking-history/recipe/${RECIPE_ID}`, { note: null, cooking_result: "perfect" });
  });

  it("updateRecipeLog PATCHes the log", async () => {
    const log = buildRecipeLog({ cookingResult: "burnt" });
    api.patch.mockResolvedValue({ data: { recipeLog: log } });

    await expect(updateRecipeLog("log-1", { cooking_result: "burnt" })).resolves.toBe(log);
    expect(api.patch).toHaveBeenCalledWith("/cooking-history/log-1", { cooking_result: "burnt" });
  });

  describe("deleteRecipeLog", () => {
    it("DELETEs the log", async () => {
      api.delete.mockResolvedValue({});
      await deleteRecipeLog("log-1");
      expect(api.delete).toHaveBeenCalledWith("/cooking-history/log-1");
    });

    it("treats 404 as already deleted", async () => {
      api.delete.mockRejectedValue(httpError(404));
      await expect(deleteRecipeLog("log-1")).resolves.toBeUndefined();
    });

    it("rejects on other errors", async () => {
      api.delete.mockRejectedValue(httpError(500));
      await expect(deleteRecipeLog("log-1")).rejects.toThrow("Request failed with status code 500");
    });
  });
});
