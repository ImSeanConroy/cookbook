import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  useCreateRecipe,
  useDeleteRecipe,
  useGenerateMealPlan,
  useRecipe,
  useRecipeList,
  useSetBookmark,
  useUpdateRecipe,
} from "@/hooks/queries/use-recipe-queries";
import * as RecipeApi from "@/lib/api/recipes";
import { queryClient, recipeKeys } from "@/lib/query-client";
import { toast } from "sonner";
import { buildRecipeFormValues, RECIPE_ID } from "@/test/fixtures";
import { createQueryWrapper, createTestQueryClient } from "@/test/utils";

vi.mock("@/lib/api/recipes", () => ({
  fetchRecipes: vi.fn(),
  fetchRecipe: vi.fn(),
  createRecipe: vi.fn(),
  updateRecipe: vi.fn(),
  deleteRecipe: vi.fn(),
  setBookmark: vi.fn(),
  generateMealPlan: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const api = vi.mocked(RecipeApi);

const setup = () => {
  const queryClient = createTestQueryClient();
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  return { queryClient, invalidate, wrapper: createQueryWrapper(queryClient) };
};

describe("useRecipeList", () => {
  it("fetches the page for the filters", async () => {
    const page = { recipes: [], totalPages: 1, totalCount: 0 };
    api.fetchRecipes.mockResolvedValue(page);
    const { wrapper } = setup();
    const filters = { page: 1, limit: 12 };

    const { result } = renderHook(() => useRecipeList(filters), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(page));
    expect(api.fetchRecipes).toHaveBeenCalledWith(filters, expect.any(AbortSignal));
  });

  it("keeps showing the previous page while the next one loads", async () => {
    const first = { recipes: [], totalPages: 2, totalCount: 13 };
    api.fetchRecipes.mockResolvedValueOnce(first).mockReturnValueOnce(new Promise(() => {}));
    const { wrapper } = setup();

    const { result, rerender } = renderHook(({ page }) => useRecipeList({ page, limit: 12 }), {
      wrapper,
      initialProps: { page: 1 },
    });
    await waitFor(() => expect(result.current.data).toBe(first));

    rerender({ page: 2 });

    expect(result.current.data).toBe(first);
    expect(result.current.isPlaceholderData).toBe(true);
  });
});

describe("useRecipe", () => {
  it("is disabled without an id", () => {
    const { wrapper } = setup();
    renderHook(() => useRecipe(undefined), { wrapper });
    expect(api.fetchRecipe).not.toHaveBeenCalled();
  });

  it("fetches the recipe by id", async () => {
    api.fetchRecipe.mockResolvedValue({ id: RECIPE_ID } as never);
    const { wrapper } = setup();

    const { result } = renderHook(() => useRecipe(RECIPE_ID), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual({ id: RECIPE_ID }));
  });
});

describe("recipe mutations", () => {
  it("useCreateRecipe invalidates recipe lists only", async () => {
    api.createRecipe.mockResolvedValue(undefined);
    const { wrapper, invalidate } = setup();

    const { result } = renderHook(() => useCreateRecipe(), { wrapper });
    await act(() => result.current.mutateAsync(buildRecipeFormValues()));

    expect(invalidate).toHaveBeenCalledWith({ queryKey: recipeKeys.lists() });
  });

  it("useUpdateRecipe invalidates lists and details", async () => {
    api.updateRecipe.mockResolvedValue(undefined);
    const { wrapper, invalidate } = setup();

    const { result } = renderHook(() => useUpdateRecipe(), { wrapper });
    await act(() => result.current.mutateAsync({ id: RECIPE_ID, payload: buildRecipeFormValues() }));

    expect(api.updateRecipe).toHaveBeenCalledWith(RECIPE_ID, buildRecipeFormValues());
    expect(invalidate).toHaveBeenCalledWith({ queryKey: recipeKeys.all });
  });

  it("useDeleteRecipe invalidates recipe lists", async () => {
    api.deleteRecipe.mockResolvedValue(undefined);
    const { wrapper, invalidate } = setup();

    const { result } = renderHook(() => useDeleteRecipe(), { wrapper });
    await act(() => result.current.mutateAsync(RECIPE_ID));

    expect(api.deleteRecipe).toHaveBeenCalledWith(RECIPE_ID);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: recipeKeys.lists() });
  });

  it("useSetBookmark refetches recipes even when the request fails", async () => {
    api.setBookmark.mockRejectedValue(new Error("nope"));
    const { wrapper, invalidate } = setup();

    const { result } = renderHook(() => useSetBookmark(), { wrapper });
    await act(() => result.current.mutateAsync({ id: RECIPE_ID, bookmarked: true }).catch(() => {}));

    expect(api.setBookmark).toHaveBeenCalledWith(RECIPE_ID, true);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: recipeKeys.all });
  });

  it("useGenerateMealPlan opts out of the global error toast (the modal shows it inline)", async () => {
    api.generateMealPlan.mockRejectedValue(new Error("No recipes found"));
    // The real client owns the MutationCache that raises toasts.
    const { result } = renderHook(() => useGenerateMealPlan(), { wrapper: createQueryWrapper(queryClient) });

    await act(() => result.current.mutateAsync({ portionPreset: "2x2" }).catch(() => {}));

    await waitFor(() => expect(result.current.error?.message).toBe("No recipes found"));
    expect(toast.error).not.toHaveBeenCalled();
  });
});
