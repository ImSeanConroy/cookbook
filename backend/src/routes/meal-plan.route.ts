import { Router } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import {
  generateMealPlanSchema,
  weeklyMealPlanSchema,
} from "../common/schema/meal-plan.schema";
import { generateMealPlanController } from "../controllers/meal-plan.controller";
import { requireAuth } from "../middleware/auth.middleware";

/**
 * Router for bookmark-related endpoints.
 */
const mealPlanRoutes = Router();

registry.registerPath({
  method: "post",
  path: "/meal-plan",
  summary: "Generate a weekly meal plan",
  tags: ["Meal Plan"],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: generateMealPlanSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Meal plan generated successfully",
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
            mealPlan: weeklyMealPlanSchema,
          }),
        },
      },
    },
  },
});
mealPlanRoutes.post("/", requireAuth, generateMealPlanController);

export default mealPlanRoutes;