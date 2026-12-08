import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createRecipe,
  deleteRecipe,
  fetchRecipe,
  fetchRecipes,
  generateMealPlan,
  setBookmark,
  updateRecipe,
  type RecipeFilters,
  type RecipeMutationInput,
} from "@/lib/api/recipes";
import { recipeKeys } from "@/lib/query-client";

export const useRecipeList = (filters: RecipeFilters) => {
  return useQuery({
    queryKey: recipeKeys.list(filters),
    queryFn: ({ signal }) => fetchRecipes(filters, signal),
    placeholderData: keepPreviousData,
  });
}


export const useRecipe = (recipeId: string | undefined) => {
  return useQuery({
    queryKey: recipeKeys.detail(recipeId ?? ""),
    queryFn: ({ signal }) => fetchRecipe(recipeId!, signal),
    enabled: !!recipeId,
  });
}

export const useCreateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecipeMutationInput) => createRecipe(payload),
    meta: { successMessage: "Recipe created" },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  });
};

export const useUpdateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecipeMutationInput }) =>
      updateRecipe(id, payload),
    meta: { successMessage: "Recipe updated" },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recipeKeys.all }),
  });
};

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipeId: string) => deleteRecipe(recipeId),
    meta: { successMessage: "Recipe deleted" },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  });
};

export const useSetBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, bookmarked }: { id: string; bookmarked: boolean }) =>
      setBookmark(id, bookmarked),
    // No success toast: the button state already confirms the change.
    onSettled: () => queryClient.invalidateQueries({ queryKey: recipeKeys.all }),
  });
};

export const useGenerateMealPlan = () =>
  useMutation({
    mutationFn: generateMealPlan,
    meta: { errorMessage: false },
  });
