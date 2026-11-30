import * as BookmarkRepo from "../repositories/bookmark.repository";
import { NotFoundException } from "../utils/app-error";
import { Bookmark } from "../common/interface/bookmark.interface";

/**
 * Creates a new bookmark for an authenticated user and recipe.
 *
 * @param userId - The ID of the user creating the bookmark
 * @param recipeId - The ID of the recipe being bookmarked
 * @returns The created bookmark object
 */
export const createBookmarkService = async (
  userId: string,
  recipeId: string
): Promise<Bookmark> => {
  return await BookmarkRepo.create(userId, recipeId);
};

/**
 * Deletes an existing bookmark by user ID and recipe ID.
 *
 * @param userId - The ID of the user removing the bookmark
 * @param recipeId - The ID of the recipe
 * @throws NotFoundException if the bookmark does not exist
 */
export const deleteBookmarkService = async (
  userId: string,
  recipeId: string
): Promise<void> => {
  const existing = await BookmarkRepo.findByUserAndRecipeId(userId, recipeId);
  if (!existing) {
    throw new NotFoundException("Bookmark not found");
  }
  await BookmarkRepo.deleteByUserAndRecipeId(userId, recipeId);
};