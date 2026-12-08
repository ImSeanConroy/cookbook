import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createRecipeLog,
  deleteRecipeLog,
  fetchRecipeLogs,
  updateRecipeLog,
} from "@/lib/api/recipe-logs";
import { recipeLogKeys } from "@/lib/query-client";
import type { RecipeLogInput, RecipeLogType } from "@/types/recipe-log";

const byNewest = (a: RecipeLogType, b: RecipeLogType) => 
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const useRecipeLogs = (recipeId: string | undefined) => {
  return useQuery({
    queryKey: recipeLogKeys.byRecipe(recipeId ?? ""),
    queryFn: ({ signal }) => fetchRecipeLogs(recipeId!, signal),
    enabled: !!recipeId,
  });
}
  
export const useCreateRecipeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ recipeId, payload }: { recipeId: string; payload: RecipeLogInput }) =>
      createRecipeLog(recipeId, payload),
    meta: { successMessage: "Log entry added" },
    onSuccess: (created) => {
      queryClient.setQueryData<RecipeLogType[]>(
        recipeLogKeys.byRecipe(created.recipeId),
        (prev = []) => [created, ...prev].sort(byNewest)
      );
    },
  });
};

export const useUpdateRecipeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ logId, payload }: { logId: string; payload: RecipeLogInput }) =>
      updateRecipeLog(logId, payload),
    meta: { successMessage: "Log entry updated" },
    onSuccess: (updated) => {
      queryClient.setQueryData<RecipeLogType[]>(
        recipeLogKeys.byRecipe(updated.recipeId),
        (prev) => prev?.map((log) => (log.id === updated.id ? updated : log))
      );
    },
  });
};

export const useDeleteRecipeLog = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (log: RecipeLogType) => deleteRecipeLog(log.id),
    meta: { successMessage: "Log entry deleted" },
    onSuccess: (_, log) => {
      queryClient.setQueryData<RecipeLogType[]>(
        recipeLogKeys.byRecipe(log.recipeId),
        (prev) => prev?.filter((entry) => entry.id !== log.id)
      );
    },
  });
};
