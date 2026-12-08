import { MutationCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

type MutationToastMeta = {
  successMessage?: string;
  errorMessage?: string | false;
};

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: MutationToastMeta;
  }
}

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_data, _variables, _context, mutation) => {
      const message = mutation.meta?.successMessage;
      if (message) toast.success(message);
    },
    onError: (error, _variables, _context, mutation) => {
      const message = mutation.meta?.errorMessage;
      if (message === false) return;
      toast.error(message ?? error.message ?? "Something went wrong.");
    },
  }),
  defaultOptions: {
    queries: {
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
