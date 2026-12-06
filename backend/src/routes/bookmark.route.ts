import { Router } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import {
  deleteResponseSchema,
  recipeIdSchema,
} from "../common/schema/recipe.schema";
import {
  createBookmarkController,
  deleteBookmarkController,
} from "../controllers/bookmark.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { bookmarkSchema } from "../common/schema/bookmark.schema";

/**
 * Router for bookmark-related endpoints.
 */
const bookmarkRoutes = Router();

registry.registerPath({
  method: "post",
  path: "/bookmark/{id}",
  summary: "Create a new bookmark",
  tags: ["Bookmarks"],
  request: {
    params: z.object({ id: recipeIdSchema }),
  },
  responses: {
    200: {
      description: "Bookmark created successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            bookmark: bookmarkSchema,
          }),
        },
      },
    },
  },
});
bookmarkRoutes.post("/:id", requireAuth, createBookmarkController);

registry.registerPath({
  method: "delete",
  path: "/bookmark/{id}",
  summary: "Delete a bookmark by recipe ID",
  tags: ["Bookmarks"],
  request: {
    params: z.object({ id: recipeIdSchema }),
  },
  responses: {
    200: {
      description: "Bookmark deleted successfully",
      content: {
        "application/json": {
          schema: deleteResponseSchema,
        },
      },
    },
  },
});
bookmarkRoutes.delete("/:id", requireAuth, deleteBookmarkController);

export default bookmarkRoutes;
