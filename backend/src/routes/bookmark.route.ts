import { Router } from "express";
import {
  createBookmarkController,
  deleteBookmarkController,
} from "../controllers/bookmark.controller";
import { requireAuth } from "../middleware/auth.middleware";

/**
 * Router for bookmark-related endpoints.
 */
const bookmarkRoutes = Router();

/**
 * @openapi
 * /bookmark:
 *   post:
 *     summary: Create a new bookmark
 *     tags:
 *       - Recipes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RecipeInput'
 *     responses:
 *       200:
 *         description: Bookmark created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RecipeMutationResponse'
 */
bookmarkRoutes.post("/:id", requireAuth, createBookmarkController);

/**
 * @openapi
 * /recipe/{id}:
 *   delete:
 *     summary: Delete a bookmark by ID
 *     tags:
 *       - Recipes
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recipe deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/DeleteResponse'
 */
bookmarkRoutes.delete("/:id", requireAuth, deleteBookmarkController);

export default bookmarkRoutes;
