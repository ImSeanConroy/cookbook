import { Router } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import { recipeIdSchema } from "../common/schema/recipe.schema";
import {
  createRecipeLogSchema,
  cookingResultSchema,
  type CookingResult,
} from "../common/schema/recipe-log.schema";
import { deleteResponseSchema } from "../common/schema/recipe.schema";
import {
  createRecipeLogController,
  deleteRecipeLogController,
  getRecipeLogController,
} from "../controllers/recipe-log.controller";
import { requireAuth } from "../middleware/auth.middleware";

/**
 * Router for bookmark-related endpoints.
 */
const recipeLogRoutes = Router();

const recipeLogResponseSchema = registry.register(
  "Cooking History",
  z.object({
    id: z.string(),
    user_id: z.string(),
    recipe_id: z.string(),
    note: z.string().nullable(),
    cooking_result: cookingResultSchema,
    rating: z.number().int().min(1).max(5).nullable(),
    created_at: z.string(),
  })
);

registry.registerPath({
  method: "post",
  path: "/cooking-history/{id}",
  summary: "Create a new recipe log",
  tags: ["Cooking History"],
  request: {
    params: z.object({ id: recipeIdSchema }),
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
    200: {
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
  },
});
recipeLogRoutes.post("/:id", requireAuth, createRecipeLogController);

registry.registerPath({
  method: "get",
  path: "/cooking-history/{id}",
  summary: "Get a recipe log by recipe ID for the authenticated user",
  tags: ["Cooking History"],
  request: {
    params: z.object({ id: recipeIdSchema }),
  },
  responses: {
    200: {
      description: "Recipe log fetched successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            recipeLog: recipeLogResponseSchema.nullable(),
          }),
        },
      },
    },
  },
});
recipeLogRoutes.get("/:id", requireAuth, getRecipeLogController);

registry.registerPath({
  method: "delete",
  path: "/cooking-history/{id}",
  summary: "Delete a recipe log by ID",
  tags: ["Cooking History"],
  request: {
    params: z.object({ id: recipeIdSchema }),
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
  },
});
recipeLogRoutes.delete("/:id", requireAuth, deleteRecipeLogController);

export default recipeLogRoutes;