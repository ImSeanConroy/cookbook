import { Router } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import {
  createRecipeSchema,
  deleteResponseSchema,
  getAllRecipesQuerySchema,
  recipeIdSchema,
  recipeResponseSchema,
  recipeSummarySchema,
  updateRecipeSchema,
} from "../common/schema/recipe.schema";
import {
  createRecipeController,
  deleteRecipeController,
  getAllRecipesController,
  getRecipeByIdController,
  updateRecipeController,
} from "../controllers/recipe.controller";
import { requireAuth } from "../middleware/auth.middleware";

/**
 * Router for recipe-related endpoints.
 */
const recipeRoutes = Router();

const recipeMutationResponseSchema = z.object({
  message: z.string(),
  recipe: recipeResponseSchema,
});

const recipeListMetaSchema = registry.register(
  "RecipeListMeta",
  z.object({
    totalItems: z.number().int(),
    currentPage: z.number().int(),
    totalPages: z.number().int(),
    pageSize: z.number().int(),
  })
);

registry.registerPath({
  method: "post",
  path: "/recipe",
  summary: "Create a new recipe",
  tags: ["Recipes"],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: createRecipeSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Recipe created successfully",
      content: {
        "application/json": {
          schema: recipeMutationResponseSchema,
        },
      },
    },
  },
});
recipeRoutes.post("/", requireAuth, createRecipeController);

registry.registerPath({
  method: "get",
  path: "/recipe",
  summary: "Get all recipes",
  tags: ["Recipes"],
  request: {
    query: getAllRecipesQuerySchema,
  },
  responses: {
    200: {
      description: "Recipes fetched successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            recipes: z.array(recipeSummarySchema),
            meta: recipeListMetaSchema,
            filters: z.object({
              difficulty: z.array(z.string()).optional(),
              cuisine: z.array(z.string()).optional(),
              mealTypes: z.array(z.string()).optional(),
              dietaryPreferences: z.array(z.string()).optional(),
              cookTime: z.array(z.string()).optional(),
              sortBy: z.string().optional(),
              isBookmarked: z.boolean().optional(),
            }),
          }),
        },
      },
    },
  },
});
recipeRoutes.get("/", requireAuth, getAllRecipesController);

registry.registerPath({
  method: "get",
  path: "/recipe/{id}",
  summary: "Get a recipe by ID",
  tags: ["Recipes"],
  request: {
    params: z.object({ id: recipeIdSchema }),
  },
  responses: {
    200: {
      description: "Recipe fetched successfully",
      content: {
        "application/json": {
          schema: recipeMutationResponseSchema,
        },
      },
    },
  },
});
recipeRoutes.get("/:id", requireAuth, getRecipeByIdController);

registry.registerPath({
  method: "put",
  path: "/recipe/{id}",
  summary: "Update a recipe by ID",
  tags: ["Recipes"],
  request: {
    params: z.object({ id: recipeIdSchema }),
    body: {
      required: true,
      content: {
        "application/json": {
          schema: updateRecipeSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Recipe updated successfully",
      content: {
        "application/json": {
          schema: recipeMutationResponseSchema,
        },
      },
    },
  },
});
recipeRoutes.put("/:id", requireAuth, updateRecipeController);

registry.registerPath({
  method: "delete",
  path: "/recipe/{id}",
  summary: "Delete a recipe by ID",
  tags: ["Recipes"],
  request: {
    params: z.object({ id: recipeIdSchema }),
  },
  responses: {
    200: {
      description: "Recipe deleted successfully",
      content: {
        "application/json": {
          schema: deleteResponseSchema,
        },
      },
    },
  },
});
recipeRoutes.delete("/:id", requireAuth, deleteRecipeController);

export default recipeRoutes;