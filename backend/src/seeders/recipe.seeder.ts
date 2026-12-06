import dotenv from "dotenv";
dotenv.config();

import connectDatabase, { query } from "../common/config/database.config";
import { logger } from "../common/config/logger.config";
import { createRecipeSchema } from "../common/schema/recipe.schema";
import { recipes } from "../data/recipe.local.data";
import { createRecipeService } from "../services/recipe.service";

/**
 * Seeds the database with initial recipe data.
 *
 * Connects to the database, iterates through the `recipes` array,
 * creates each recipe using `createRecipeService`, and logs the result.
 *
 * Exits the process with code 0 on success, or 1 on failure.
 */
async function seedRecipes(): Promise<void> {
  try {
    logger.info("Starting recipe seeding process", {
      context: "RecipeSeeder",
      totalRecipes: recipes.length,
    });

    // Connect to the database
    await connectDatabase();

    const users = await query<{ id: string }>(`SELECT id FROM "user" LIMIT 1`);
    if (users.length === 0) {
      throw new Error(
        "No users found in the database. Seed users first before seeding recipes."
      );
    }
    const seedUserId = users[0].id;

    let seededCount = 0;

    // Iterate and create recipes
    for (const rawRecipe of recipes) {
      const existing = await query<{ id: string }>(
        `SELECT id FROM recipes WHERE title = $1 LIMIT 1`,
        [rawRecipe.title]
      );

      if (existing.length > 0) {
        logger.info(`Skipping existing recipe: ${rawRecipe.title}`, {
          context: "RecipeLocalSeeder",
          recipeId: existing[0].id,
        });
        continue;
      }

      const parsedRecipe = createRecipeSchema.parse(rawRecipe);
      const result = await createRecipeService(seedUserId, parsedRecipe);
      seededCount += 1;

      logger.info(`Seeded recipe: ${result.title}`, {
        context: "RecipeSeeder",
        recipeId: result.id,
      });
    }

    logger.info("Recipe seeding completed successfully", {
      context: "RecipeSeeder",
      totalSeeded: seededCount,
    });
    process.exit(0);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    logger.error("Error seeding recipes", {
      context: "RecipeSeeder",
      error: message,
      stack,
    });
    process.exit(1);
  }
}

// Execute the seeding function
seedRecipes();
