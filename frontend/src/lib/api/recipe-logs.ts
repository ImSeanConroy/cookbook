import axios from "axios";
import { apiClient, request } from "@/lib/api-client";
import type { RecipeLogInput, RecipeLogType } from "@/types/recipe-log";

export const fetchRecipeLogs = (recipeId: string, signal?: AbortSignal) =>
  request(async () => {
    const { data } = await apiClient.get<{ recipeLogs: RecipeLogType[] }>(
      `/cooking-history/recipe/${recipeId}`,
      { signal }
    );
    return data.recipeLogs ?? [];
  }, "Couldn't load cooking history. Please try again.");

export const createRecipeLog = (recipeId: string, payload: RecipeLogInput) =>
  request(async () => {
    const { data } = await apiClient.post<{ recipeLog: RecipeLogType }>(
      `/cooking-history/recipe/${recipeId}`,
      payload
    );
    return data.recipeLog;
  }, "Couldn't create the log entry. Please try again.");

export const updateRecipeLog = (logId: string, payload: RecipeLogInput) =>
  request(async () => {
    const { data } = await apiClient.patch<{ recipeLog: RecipeLogType }>(
      `/cooking-history/${logId}`,
      payload
    );
    return data.recipeLog;
  }, "Couldn't update the log entry. Please try again.");

export const deleteRecipeLog = (logId: string) =>
  request(async () => {
    try {
      await apiClient.delete(`/cooking-history/${logId}`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) return;
      throw err;
    }
  }, "Couldn't delete the log entry. Please try again.");
