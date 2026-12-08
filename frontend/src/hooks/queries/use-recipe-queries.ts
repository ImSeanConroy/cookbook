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
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  });
};

export const useUpdateRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecipeMutationInput }) =>
      updateRecipe(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recipeKeys.all }),
  });
};

export const useDeleteRecipe = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recipeId: string) => deleteRecipe(recipeId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() }),
  });
};

export const useSetBookmark = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, bookmarked }: { id: string; bookmarked: boolean }) =>
      setBookmark(id, bookmarked),
    onSettled: () => queryClient.invalidateQueries({ queryKey: recipeKeys.all }),
  });
};

export const useGenerateMealPlan = () => useMutation({ mutationFn: generateMealPlan });
