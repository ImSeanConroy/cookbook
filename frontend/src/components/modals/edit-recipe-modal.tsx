import { useMemo } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useModal } from "@/context/modal-context";
import { useRecipe } from "@/hooks/queries/use-recipe-queries";
import type { RecipeType } from "@/types/recipe";
import InfoState from "@/components/other/info-state";
import type { RecipeFormValues } from "@/components/forms/recipe-form.schema";
import RecipeForm from "../forms/recipe-form";

const toDifficultyValue = (
  difficulty: RecipeType["meta"]["difficulty"]
): RecipeFormValues["difficulty"] => {
  if (difficulty === "advanced") return "advanced";
  if (difficulty === "beginner") return "beginner";
  return "intermediate";
};

const toFormValues = (recipe: RecipeType): RecipeFormValues => ({
  title: recipe.title,
  subtitle: recipe.subtitle,
  description: recipe.description,
  cook_time: Math.max(1, recipe.meta.cookTime ?? 1),
  servings: Math.max(1, recipe.meta.servings ?? 1),
  difficulty: toDifficultyValue(recipe.meta.difficulty),
  includeInMealPlan: recipe.meta.includeInMealPlan ?? true,
  mealTypes: recipe.meta.mealTypes ?? [],
  dietaryPreferences: recipe.meta.dietaryPreferences ?? [],
  cuisine: recipe.meta.cuisine,
  image_url: recipe.media.imageUrl,
  calories: Math.max(1, recipe.nutrition.calories ?? 1),
  protein: Math.max(0, recipe.nutrition.protein ?? 0),
  carbs: Math.max(0, recipe.nutrition.carbs ?? 0),
  fat: Math.max(0, recipe.nutrition.fat ?? 0),
  fiber: Math.max(0, recipe.nutrition.fiber ?? 0),
  sugars: Math.max(0, recipe.nutrition.sugars ?? 0),
  saturated_fat: Math.max(0, recipe.nutrition.saturatedFat ?? 0),
  sodium: Math.max(0, recipe.nutrition.sodium ?? 0),
  ingredients: recipe.ingredients.map((ingredient) => ({
    name: ingredient.name,
    quantity: Math.max(0, ingredient.quantity ?? 0),
    unit: ingredient.unit,
  })),
  steps: recipe.steps,
});

const EditRecipeModal = () => {
  const { isOpen, onClose, type, data } = useModal();
  const isModelOpen = isOpen && type === "editRecipe";
  const recipeId = data?.recipeId;

  const { data: recipe, isPending, error } = useRecipe(
    isModelOpen ? recipeId : undefined
  );

  // Memoised so the form isn't reset on every render.
  const initialValues = useMemo(
    () => (recipe ? toFormValues(recipe) : null),
    [recipe]
  );

  return (
    <Dialog open={isModelOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-140 h-[90vh] flex flex-col overflow-hidden">
        <div className="h-full min-h-0 space-y-5 flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Recipe</DialogTitle>
            <DialogDescription>
              Update the details of your recipe below and click "Update" when
              finished.
            </DialogDescription>
          </DialogHeader>

          {isPending && (
            <InfoState
              title="Loading recipe..."
              description="Please wait while we load the recipe for editing."
              Icon={Loader2}
            />
          )}

          {error && (
            <InfoState
              title="Failed to load recipe"
              description={error.message}
              Icon={AlertCircle}
            />
          )}

          {initialValues && (
            <RecipeForm
              key={recipeId}
              mode="update"
              initialValues={initialValues}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditRecipeModal;