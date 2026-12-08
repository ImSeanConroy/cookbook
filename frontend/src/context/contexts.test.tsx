import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { ModalProvider, useModal } from "@/context/modal-context";
import { RecipesProvider, useRecipes } from "@/context/recipe-context";
import * as RecipeApi from "@/lib/api/recipes";
import { createQueryWrapper } from "@/test/utils";

vi.mock("@/lib/api/recipes", () => ({ fetchRecipes: vi.fn() }));

const fetchRecipes = vi.mocked(RecipeApi.fetchRecipes);

describe("ModalProvider", () => {
  it("opens with a type and data, and resets on close", () => {
    const { result } = renderHook(() => useModal(), { wrapper: ModalProvider });

    act(() => result.current.onOpen("deleteRecipe", { recipeId: "r1", recipeTitle: "Soup" }));
    expect(result.current).toMatchObject({ isOpen: true, type: "deleteRecipe", data: { recipeId: "r1", recipeTitle: "Soup" } });

    act(() => result.current.onClose());
    expect(result.current).toMatchObject({ isOpen: false, type: null, data: {} });
  });

  it("throws outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useModal())).toThrow("useModal must be used within an ModalProvider");
  });
});

describe("RecipesProvider", () => {
  const QueryWrapper = createQueryWrapper();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryWrapper>
      <RecipesProvider>{children}</RecipesProvider>
    </QueryWrapper>
  );

  it("loads the first page with default filters", async () => {
    fetchRecipes.mockResolvedValue({ recipes: [{ id: "1" } as never], totalPages: 3, totalCount: 30 });

    const { result } = renderHook(() => useRecipes(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toMatchObject({ recipes: [{ id: "1" }], totalPages: 3, totalCount: 30, error: null });
    expect(fetchRecipes).toHaveBeenCalledWith({ page: 1, limit: 12 }, expect.any(AbortSignal));
  });

  it("refetches when filters change", async () => {
    fetchRecipes.mockResolvedValue({ recipes: [], totalPages: 1, totalCount: 0 });
    const { result } = renderHook(() => useRecipes(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => result.current.setFilters((prev) => ({ ...prev, page: 2, cuisine: ["Asian"] })));

    await waitFor(() =>
      expect(fetchRecipes).toHaveBeenLastCalledWith({ page: 2, limit: 12, cuisine: ["Asian"] }, expect.any(AbortSignal))
    );
  });

  it("exposes the error message", async () => {
    fetchRecipes.mockRejectedValue(new Error("Failed to fetch recipes"));
    const { result } = renderHook(() => useRecipes(), { wrapper: ({ children }) => {
      const Fresh = createQueryWrapper();
      return <Fresh><RecipesProvider>{children}</RecipesProvider></Fresh>;
    } });

    await waitFor(() => expect(result.current.error).toBe("Failed to fetch recipes"));
    expect(result.current.recipes).toEqual([]);
  });
});
