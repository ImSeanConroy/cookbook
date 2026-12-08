import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Serve cached data instantly, refetch in the background after 30s.
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Cache keys. Invalidating a prefix (e.g. recipeKeys.all) refetches
 * every query under it.
 */
export const recipeKeys = {
  all: ["recipes"] as const,
  lists: () => [...recipeKeys.all, "list"] as const,
  list: (filters: object) => [...recipeKeys.lists(), filters] as const,
  detail: (recipeId: string) => [...recipeKeys.all, "detail", recipeId] as const,
};

export const recipeLogKeys = {
  all: ["recipe-logs"] as const,
  byRecipe: (recipeId: string) => [...recipeLogKeys.all, recipeId] as const,
};
