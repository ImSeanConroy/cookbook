import {
  Ingredient,
  RecipeInput,
  RecipeResponse,
  Step,
  UpdateRecipeInput,
} from "../common/interface/recipe.interface";
import { BadRequestException, NotFoundException } from "../utils/app-error";
import * as RecipeRepo from "../repositories/recipe.repository";
import * as IngredientRepo from "../repositories/ingredient.repository";
import * as StepRepo from "../repositories/step.repository";
import * as BookmarkRepo from "../repositories/bookmark.repository";
import { toRecipeResponse } from "../utils/to-recipe-response";
import { toRecipeEntity } from "../utils/to-recipe-entity";
import { logger } from "../common/config/logger.config";

/**
 * Creates a new recipe along with its ingredients and steps.
 *
 * @param body - Recipe input data
 * @returns The newly created recipe including ingredients and steps
 * @throws BadRequestException if creation fails
 */
export const createRecipeService = async (
  userId: string,
  body: RecipeInput
): Promise<RecipeResponse> => {
  const startTime = Date.now();

  const { ingredients, steps } = body;

  const entityData = toRecipeEntity(body);

  const newRecipe = await RecipeRepo.create(entityData);
  if (!newRecipe) {
    logger.error("Failed to create recipe in database", {
      context: "RecipeService",
      title: body.title,
    });
    throw new BadRequestException("Failed to create recipe");
  }

  const newIngredients = await Promise.all(
    ingredients.map(async (ingredient: Ingredient) => {
      const created = await IngredientRepo.create(newRecipe.id, ingredient);
      if (!created) {
        logger.error("Failed to create recipe ingredient", {
          context: "RecipeService",
          recipeId: newRecipe.id,
          ingredientName: ingredient.name,
        });
        throw new BadRequestException("Failed to create recipe ingredient");
      }
      return created;
    })
  );

  const stepsWithNumbers: Step[] = steps.map((instruction, index) => ({
    step_number: index + 1,
    instruction,
  }));

  const newSteps = await Promise.all(
    stepsWithNumbers.map(async (step) => {
      const created = await StepRepo.create(newRecipe.id, step);
      if (!created) {
        logger.error("Failed to create recipe step", {
          context: "RecipeService",
          recipeId: newRecipe.id,
          stepNumber: step.step_number,
        });
        throw new BadRequestException("Failed to create recipe step");
      }
      return created;
    })
  );

  const result = toRecipeResponse({
    ...newRecipe,
    ingredients: newIngredients,
    steps: newSteps.map((s) => s.instruction),
    bookmarked: false,
  });

  const duration = Date.now() - startTime;
  logger.info("Recipe created successfully", {
    context: "RecipeService",
    recipeId: result.id,
    title: result.title,
    durationMs: duration,
  });

  return result;
};

/**
 * Retrieves a recipe by its ID including ingredients and steps.
 *
 * @param recipeId - Recipe ID
 * @returns The recipe with ingredients and steps
 * @throws NotFoundException if the recipe or related data is not found
 */
export const getRecipeByIdService = async (
  userId: string,
  recipeId: string,
): Promise<RecipeResponse> => {
  const recipe = await RecipeRepo.findById(recipeId);
  if (!recipe) {
    logger.warn("Recipe not found", {
      context: "RecipeService",
      recipeId,
    });
    throw new NotFoundException("Recipe not found");
  }

  const ingredients = await IngredientRepo.findByRecipeId(recipeId);
  const steps = await StepRepo.findByRecipeId(recipeId);

  if (!ingredients || !steps) {
    logger.warn("Recipe ingredients or steps not found", {
      context: "RecipeService",
      recipeId,
      hasIngredients: !!ingredients,
      hasSteps: !!steps,
    });
    throw new NotFoundException("Ingredients or steps not found");
  }

  let bookmarked = false;
  if (userId) {
    const bookmark = await BookmarkRepo.findByUserAndRecipeId(userId, recipeId);
    bookmarked = !!bookmark;
  }

  return toRecipeResponse({
    ...recipe,
    bookmarked,
    ingredients,
    steps: steps.map((s) => s.instruction),
  });
};

/**
 * Retrieves all recipes with optional filters, sorting, and pagination.
 *
 * @param page - Page number (default 1)
 * @param limit - Number of results per page (default 12)
 * @param query - Optional search text
 * @param filters - Optional filters: difficulty, cuisine, cookTime, sortBy, isBookmarked
 * @returns Paginated recipes with metadata
 */
export const getAllRecipesService = async (
  page = 1,
  limit = 12,
  query?: string,
  filters?: {
    difficulty?: string[];
    cuisine?: string[];
    mealTypes?: string[];
    dietaryPreferences?: string[];
    cookTime?: string[];
    sortBy?: string;
    isBookmarked?: boolean;
  },
  userId?: string
) => {
  const offset = (page - 1) * limit;

  console.log("USER ID IN SERVICE:", userId, "IS BOOKMARKED:", filters?.isBookmarked);

  const [recipes, totalItems] = await Promise.all([
    RecipeRepo.getAll({
      offset,
      limit,
      queryText: query,
      difficulty: filters?.difficulty,
      cuisine: filters?.cuisine,
      cookTime: filters?.cookTime,
      sortBy: filters?.sortBy,
      mealTypes: filters?.mealTypes,
      dietaryPreferences: filters?.dietaryPreferences,
      userId: userId,
      isBookmarked: filters?.isBookmarked,
    }),
    RecipeRepo.getCount({
      queryText: query,
      difficulty: filters?.difficulty,
      cuisine: filters?.cuisine,
      cookTime: filters?.cookTime,
      mealTypes: filters?.mealTypes,
      dietaryPreferences: filters?.dietaryPreferences,
      userId: userId,
      isBookmarked: filters?.isBookmarked,
    }),
  ]);

  const result = {
    data: recipes,
    currentPage: page,
    totalPages: Math.ceil(totalItems / limit),
    totalItems,
  };

  return result;
};

/**
 * Updates a recipe by its ID, including ingredients and steps if provided.
 *
 * @param recipeId - Recipe ID
 * @param body - Partial recipe data to update
 * @returns The updated recipe including ingredients and steps
 * @throws NotFoundException if the recipe does not exist
 * @throws BadRequestException if update fails
 */
export const updateRecipeService = async (
  recipeId: string,
  body: UpdateRecipeInput,
  userId: string,
): Promise<RecipeResponse> => {
  const startTime = Date.now();

  const existingRecipe = await RecipeRepo.findById(recipeId);
  if (!existingRecipe) {
    logger.warn("Recipe not found for update", {
      context: "RecipeService",
      recipeId,
    });
    throw new NotFoundException("Recipe not found");
  }

  const {
    createdAt: _createdAt,
    updatedAt: _updatedAt,
    ...safeExistingRecipe
  } = existingRecipe;

  const mergedRecipe = {
    id: recipeId,
    title: body.title || safeExistingRecipe.title,
    subtitle: body.subtitle || safeExistingRecipe.subtitle,
    description: body.description || safeExistingRecipe.description,
    cook_time: body.meta?.cookTime || safeExistingRecipe.cookTime,
    servings: body.meta?.servings || safeExistingRecipe.servings,
    difficulty: body.meta?.difficulty || safeExistingRecipe.difficulty,
    cuisine: body.meta?.cuisine || safeExistingRecipe.cuisine,
    image_url: body.media?.imageUrl || safeExistingRecipe.imageUrl,
    include_in_meal_plan: body.meta?.includeInMealPlan ?? safeExistingRecipe.includeInMealPlan,
  };

  const updatedRecipe = await RecipeRepo.update(mergedRecipe);
  if (!updatedRecipe) {
    logger.error("Failed to update recipe", {
      context: "RecipeService",
      recipeId,
    });
    throw new BadRequestException("Update failed");
  }

  // Update ingredients
  const updatedIngredients: Ingredient[] = body.ingredients
    ? await (async () => {
        await IngredientRepo.deleteByRecipeId(recipeId);
        return Promise.all(
          body.ingredients!.map(async (ingredient) => {
            const created = await IngredientRepo.create(recipeId, ingredient);
            if (!created) {
              logger.error("Failed to update recipe ingredient", {
                context: "RecipeService",
                recipeId,
                ingredientName: ingredient.name,
              });
              throw new BadRequestException(
                "Failed to update recipe ingredient"
              );
            }
            return created;
          })
        );
      })()
    : await IngredientRepo.findByRecipeId(recipeId);

  // Update steps
  const updatedSteps: Step[] = body.steps
    ? await (async () => {
        await StepRepo.deleteByRecipeId(recipeId);
        const stepsWithNumbers: Step[] = body.steps!.map((instruction, index) => ({
          step_number: index + 1,
          instruction,
        }));
        return Promise.all(
          stepsWithNumbers.map(async (step) => {
            const created = await StepRepo.create(recipeId, step);
            if (!created) {
              logger.error("Failed to update recipe step", {
                context: "RecipeService",
                recipeId,
                stepNumber: step.step_number,
              });
              throw new BadRequestException("Failed to create recipe step");
            }
            return created;
          })
        );
      })()
    : await StepRepo.findByRecipeId(recipeId);

  let bookmarked = false;
  if (userId) {
    const bookmark = await BookmarkRepo.findByUserAndRecipeId(userId, recipeId);
    bookmarked = !!bookmark;
  }

  const result = toRecipeResponse({
    ...updatedRecipe,
    ingredients: updatedIngredients,
    steps: updatedSteps.map((s) => s.instruction),
    bookmarked,
  });

  const duration = Date.now() - startTime;
  logger.info("Recipe updated successfully", {
    context: "RecipeService",
    recipeId,
    title: result.title,
    durationMs: duration,
  });

  return result;
};

/**
 * Deletes a recipe by its ID.
 *
 * @param recipeId - Recipe ID
 * @throws NotFoundException if the recipe does not exist
 */
export const deleteRecipeService = async (recipeId: string): Promise<void> => {
  const deleted = await RecipeRepo.deleteById(recipeId);
  if (!deleted) {
    logger.warn("Recipe not found or already deleted", {
      context: "RecipeService",
      recipeId,
    });
    throw new NotFoundException("Recipe not found or already deleted");
  }

  logger.info("Recipe deleted successfully", {
    context: "RecipeService",
    recipeId,
  });
};
