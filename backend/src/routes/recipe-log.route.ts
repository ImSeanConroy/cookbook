import { Router } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import { deleteResponseSchema } from "../common/schema/recipe.schema";
import {
  createRecipeLogSchema,
  recipeLogIdSchema,
  recipeLogRecipeIdSchema,
  recipeLogResponseSchema,
  updateRecipeLogSchema,
} from "../common/schema/recipe-log.schema";
import {
  createRecipeLogController,
  deleteRecipeLogController,
  getRecipeLogsController,
  updateRecipeLogController,
} from "../controllers/recipe-log.controller";
import { requireAuth } from "../middleware/auth.middleware";

/**
 * Router for cooking history (recipe log) endpoints.
 */
const recipeLogRoutes = Router();

const errorResponses = {
  400: { description: "Validation failed" },
  401: { description: "Authentication required" },
};

registry.registerPath({
  method: "get",
  path: "/cooking-history/recipe/{recipeId}",
  summary: "List the authenticated user's logs for a recipe, newest first",
  tags: ["Cooking History"],
  request: {
    params: z.object({ recipeId: recipeLogRecipeIdSchema }),
  },
  responses: {
    200: {
      description: "Recipe logs fetched successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            recipeLogs: z.array(recipeLogResponseSchema),
          }),
        },
      },
    },
    ...errorResponses,
    404: { description: "Recipe not found" },
  },
});
recipeLogRoutes.get("/recipe/:recipeId", requireAuth, getRecipeLogsController);

registry.registerPath({
  method: "post",
  path: "/cooking-history/recipe/{recipeId}",
  summary: "Create a new log for a recipe",
  tags: ["Cooking History"],
  request: {
    params: z.object({ recipeId: recipeLogRecipeIdSchema }),
    body: {
      required: true,
      content: {
        "application/json": {
          schema: createRecipeLogSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: "Recipe log created successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            recipeLog: recipeLogResponseSchema,
          }),
        },
      },
    },
    ...errorResponses,
    404: { description: "Recipe not found" },
  },
});
recipeLogRoutes.post("/recipe/:recipeId", requireAuth, createRecipeLogController);

registry.registerPath({
  method: "patch",
  path: "/cooking-history/{logId}",
  summary: "Update one of the authenticated user's recipe logs",
  tags: ["Cooking History"],
  request: {
    params: z.object({ logId: recipeLogIdSchema }),
    body: {
      required: true,
      content: {
        "application/json": {
          schema: updateRecipeLogSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Recipe log updated successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            recipeLog: recipeLogResponseSchema,
          }),
        },
      },
    },
    ...errorResponses,
    404: { description: "Recipe log not found" },
  },
});
recipeLogRoutes.patch("/:logId", requireAuth, updateRecipeLogController);

registry.registerPath({
  method: "delete",
  path: "/cooking-history/{logId}",
  summary: "Delete one of the authenticated user's recipe logs",
  tags: ["Cooking History"],
  request: {
    params: z.object({ logId: recipeLogIdSchema }),
  },
  responses: {
    200: {
      description: "Recipe log deleted successfully",
      content: {
        "application/json": {
          schema: deleteResponseSchema,
        },
      },
    },
    ...errorResponses,
    404: { description: "Recipe log not found" },
  },
});
recipeLogRoutes.delete("/:logId", requireAuth, deleteRecipeLogController);

export default recipeLogRoutes;
