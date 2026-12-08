"use client";

import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

import { useRecipeList } from "@/hooks/queries/use-recipe-queries";
import type { RecipeFilters } from "@/lib/api/recipes";
import type { RecipeSummaryType } from "@/types/recipe";

type RecipesContextType = {
  recipes: RecipeSummaryType[];
  isLoading: boolean;
  error: string | null;
  filters: RecipeFilters;
  setFilters: React.Dispatch<React.SetStateAction<RecipeFilters>>;
  totalPages: number;
  totalCount: number;
};

const RecipesContext = createContext<RecipesContextType | undefined>(undefined);

/**
 * Owns the recipe list filters and exposes the matching page of recipes.
 * The list refreshes automatically when recipe mutations invalidate it.
 */
export const RecipesProvider = ({ children }: { children: ReactNode }) => {
  const [filters, setFilters] = useState<RecipeFilters>({
    page: 1,
    limit: 12,
  });

  const { data, isPending, isPlaceholderData, error } = useRecipeList(filters);

  return (
    <RecipesContext.Provider
      value={{
        recipes: data?.recipes ?? [],
        isLoading: isPending || isPlaceholderData,
        error: error?.message ?? null,
        filters,
        setFilters,
        totalPages: data?.totalPages ?? 1,
        totalCount: data?.totalCount ?? 0,
      }}
    >
      {children}
    </RecipesContext.Provider>
  );
};

export const useRecipes = () => {
  const context = useContext(RecipesContext);
  if (!context) {
    throw new Error("useRecipes must be used inside RecipesProvider");
  }
  return context;
};
