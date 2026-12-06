import { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { recipeIdSchema } from "../common/schema/recipe.schema";
import { createRecipeLogSchema } from "../common/schema/recipe-log.schema";
import {
  createRecipeLogService,
  deleteRecipeLogService,
  getRecipeLogByIdService
} from "../services/recipe-log.service";
import { HTTPSTATUS } from "../common/config/http.config";

/**
 * Controller to create a new recipe log.
 */
export const createRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeIdSchema.parse(req.params.id);
    const body = createRecipeLogSchema.parse(req.body ?? {});

    const recipeLog = await createRecipeLogService(userId, recipeId, body);

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe log created successfully",
      recipeLog,
    });
  }
);

/**
 * Controller to get all recipe log for a recipe.
 */
export const getRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeIdSchema.parse(req.params.id);

    const recipeLog = await getRecipeLogByIdService(
      userId,
      recipeId
    );

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe log fetched successfully",
      recipeLog,
    });
  }
);

/**
 * Controller to delete a recipe log by recipe ID.
 */
export const deleteRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeIdSchema.parse(req.params.id);

    await deleteRecipeLogService(userId, recipeId);

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe log deleted successfully",
    });
  }
);