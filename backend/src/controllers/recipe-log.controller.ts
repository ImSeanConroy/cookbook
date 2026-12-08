import { Request, Response } from "express";
import { asyncHandler } from "../middleware/async-handler.middleware";
import {
  createRecipeLogSchema,
  recipeLogIdSchema,
  recipeLogRecipeIdSchema,
  updateRecipeLogSchema,
} from "../common/schema/recipe-log.schema";
import {
  createRecipeLogService,
  deleteRecipeLogService,
  getRecipeLogsByRecipeIdService,
  updateRecipeLogService,
} from "../services/recipe-log.service";
import { HTTPSTATUS } from "../common/config/http.config";

/**
 * Controller to create a new recipe log for a recipe.
 */
export const createRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeLogRecipeIdSchema.parse(req.params.recipeId);
    const body = createRecipeLogSchema.parse(req.body ?? {});

    const recipeLog = await createRecipeLogService(userId, recipeId, body);

    return res.status(HTTPSTATUS.CREATED).json({
      message: "Recipe log created successfully",
      recipeLog,
    });
  }
);

/**
 * Controller to get all of the user's recipe logs for a recipe.
 */
export const getRecipeLogsController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const recipeId = recipeLogRecipeIdSchema.parse(req.params.recipeId);

    const recipeLogs = await getRecipeLogsByRecipeIdService(userId, recipeId);

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe logs fetched successfully",
      recipeLogs,
    });
  }
);

/**
 * Controller to update an existing recipe log.
 */
export const updateRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const logId = recipeLogIdSchema.parse(req.params.logId);
    const body = updateRecipeLogSchema.parse(req.body ?? {});

    const recipeLog = await updateRecipeLogService(userId, logId, body);

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe log updated successfully",
      recipeLog,
    });
  }
);

/**
 * Controller to delete a recipe log by its ID.
 */
export const deleteRecipeLogController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.session.user.id;
    const logId = recipeLogIdSchema.parse(req.params.logId);

    await deleteRecipeLogService(userId, logId);

    return res.status(HTTPSTATUS.OK).json({
      message: "Recipe log deleted successfully",
    });
  }
);
