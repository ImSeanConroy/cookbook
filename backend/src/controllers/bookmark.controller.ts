import { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { recipeIdSchema } from "../common/schema/recipe.schema";
import {
  createBookmarkService,
  deleteBookmarkService,
} from "../services/bookmark.service";
import { HTTPSTATUS } from "../common/config/http.config";

/**
 * Controller to create a new bookmark.
 */
export const createBookmarkController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeIdSchema.parse(req.params.id);

    const bookmark = await createBookmarkService(userId, recipeId);

    return res.status(HTTPSTATUS.OK).json({
      message: "Bookmark created successfully",
      bookmark,
    });
  }
);

/**
 * Controller to delete a bookmark by recipe ID.
 */
export const deleteBookmarkController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeIdSchema.parse(req.params.id);

    await deleteBookmarkService(userId, recipeId);

    return res.status(HTTPSTATUS.OK).json({
      message: "Bookmark deleted successfully",
    });
  }
);