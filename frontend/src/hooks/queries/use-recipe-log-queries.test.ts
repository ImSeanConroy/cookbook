import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  useCreateRecipeLog,
  useDeleteRecipeLog,
  useRecipeLogs,
  useUpdateRecipeLog,
} from "@/hooks/queries/use-recipe-log-queries";
import * as RecipeLogApi from "@/lib/api/recipe-logs";
import { recipeLogKeys } from "@/lib/query-client";
import { buildRecipeLog, RECIPE_ID } from "@/test/fixtures";
import { createQueryWrapper, createTestQueryClient } from "@/test/utils";
import type { RecipeLogType } from "@/types/recipe-log";

vi.mock("@/lib/api/recipe-logs", () => ({
  fetchRecipeLogs: vi.fn(),
  createRecipeLog: vi.fn(),
  updateRecipeLog: vi.fn(),
  deleteRecipeLog: vi.fn(),
}));

const api = vi.mocked(RecipeLogApi);

const older = buildRecipeLog({ id: "old", createdAt: "2026-01-01T00:00:00Z" });
const newer = buildRecipeLog({ id: "new", createdAt: "2026-03-01T00:00:00Z" });

const setup = (seed?: RecipeLogType[]) => {
  const queryClient = createTestQueryClient();
  if (seed) queryClient.setQueryData(recipeLogKeys.byRecipe(RECIPE_ID), seed);
  const wrapper = createQueryWrapper(queryClient);
  const cached = () => queryClient.getQueryData<RecipeLogType[]>(recipeLogKeys.byRecipe(RECIPE_ID));
  return { queryClient, wrapper, cached };
};

describe("useRecipeLogs", () => {
  it("fetches logs for the recipe", async () => {
    api.fetchRecipeLogs.mockResolvedValue([newer]);
    const { wrapper } = setup();

    const { result } = renderHook(() => useRecipeLogs(RECIPE_ID), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([newer]);
    expect(api.fetchRecipeLogs).toHaveBeenCalledWith(RECIPE_ID, expect.any(AbortSignal));
  });

  it("does not fetch without a recipe id", () => {
    const { wrapper } = setup();

    const { result } = renderHook(() => useRecipeLogs(undefined), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(api.fetchRecipeLogs).not.toHaveBeenCalled();
  });
});

describe("useCreateRecipeLog", () => {
  it("inserts the created log into the cache, newest first", async () => {
    const created = buildRecipeLog({ id: "middle", createdAt: "2026-02-01T00:00:00Z" });
    api.createRecipeLog.mockResolvedValue(created);
    const { wrapper, cached } = setup([newer, older]);

    const { result } = renderHook(() => useCreateRecipeLog(), { wrapper });
    await act(() => result.current.mutateAsync({ recipeId: RECIPE_ID, payload: { note: null } }));

    expect(api.createRecipeLog).toHaveBeenCalledWith(RECIPE_ID, { note: null });
    expect(cached()?.map((log) => log.id)).toEqual(["new", "middle", "old"]);
  });

  it("seeds the cache when it was empty", async () => {
    api.createRecipeLog.mockResolvedValue(newer);
    const { wrapper, cached } = setup();

    const { result } = renderHook(() => useCreateRecipeLog(), { wrapper });
    await act(() => result.current.mutateAsync({ recipeId: RECIPE_ID, payload: {} }));

    expect(cached()).toEqual([newer]);
  });

  it("leaves the cache untouched on failure", async () => {
    api.createRecipeLog.mockRejectedValue(new Error("nope"));
    const { wrapper, cached } = setup([older]);

    const { result } = renderHook(() => useCreateRecipeLog(), { wrapper });
    await act(() => result.current.mutateAsync({ recipeId: RECIPE_ID, payload: {} }).catch(() => {}));

    expect(cached()).toEqual([older]);
  });
});

describe("useUpdateRecipeLog", () => {
  it("replaces the matching log in place", async () => {
    const updated = { ...older, note: "Edited" };
    api.updateRecipeLog.mockResolvedValue(updated);
    const { wrapper, cached } = setup([newer, older]);

    const { result } = renderHook(() => useUpdateRecipeLog(), { wrapper });
    await act(() => result.current.mutateAsync({ logId: "old", payload: { note: "Edited" } }));

    expect(api.updateRecipeLog).toHaveBeenCalledWith("old", { note: "Edited" });
    expect(cached()).toEqual([newer, updated]);
  });
});

describe("useDeleteRecipeLog", () => {
  it("removes the log from the cache", async () => {
    api.deleteRecipeLog.mockResolvedValue(undefined);
    const { wrapper, cached } = setup([newer, older]);

    const { result } = renderHook(() => useDeleteRecipeLog(), { wrapper });
    await act(() => result.current.mutateAsync(older));

    expect(api.deleteRecipeLog).toHaveBeenCalledWith("old");
    expect(cached()).toEqual([newer]);
  });
});
