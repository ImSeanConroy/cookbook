import { useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  User,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { config } from "@/config";
import type { RecipeType } from "@/types/recipe";
import { useRecipeModal } from "@/context/recipe-modal-context";
import InfoState from "@/components/other/info-state";

import RecipeMetaRow from "../recipe/recipe-meta-row";

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 24;

const formatIngredientAmount = (
  quantity: number,
  unit: string,
  scale: number
) => {
  const normalizedUnit = unit.trim();

  if (quantity <= 0) {
    return normalizedUnit;
  }

  const scaled = Number((quantity * scale).toFixed(2));

  return normalizedUnit ? `${scaled} ${normalizedUnit}` : `${scaled}`;
};

const RecipeModel = () => {
  const [recipeData, setRecipeData] = useState<RecipeType | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState<number>(1);

  const { isOpen, onClose, data } = useRecipeModal();
  const isModalOpen = isOpen;

  const recipe = data?.recipeId;

  const baseServings = recipeData?.meta?.servings && recipeData.meta.servings > 0 ? recipeData.meta.servings : 1;
  const scale = servings / baseServings;
  const maxServings = Math.max(MAX_SERVINGS, baseServings);

  useEffect(() => {
    if (!recipe) return;

    const fetchRecipe = async () => {
      setIsLoading(true);
      setError(null);
      fetch(`${config.BASE_URL}/api/recipe/${recipe}`, { credentials: "include" })
        .then((res) => {
          if (!res.ok)
            throw new Error("We couldn’t load this recipe. Please try again.");
          return res.json();
        })
        .then((json) => {
          setRecipeData(json.recipe);
          setServings(json.recipe?.meta?.servings > 0 ? json.recipe.meta.servings : 1);
          setError(null);
        })
        .catch((err) => {
          setError(err.message || "Something went wrong. Please try again.");
          setRecipeData(null);
        })
        .finally(() => setIsLoading(false));
    };

    fetchRecipe();
  }, [recipe]);

  return (
    <Dialog open={isModalOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-[70vw] max-h-[95vh] overflow-y-auto">
        {isLoading && (
          <InfoState
            title="Loading recipe..."
            description="Please wait while we fetch the recipe."
            Icon={Loader2}
            spinner={true}
          />
        )}

        {error && !isLoading && (
          <InfoState
            title="Failed to load recipe"
            description="Something went wrong while fetching the recipe."
            Icon={AlertCircle}
          />
        )}

        {!isLoading && !error && recipeData && (
          <>
            <div className="-mx-6 -mt-6 mb-4">
              <img
                src={recipeData.media.imageUrl}
                alt={recipeData.title}
                className="w-full h-[375px] object-cover rounded-t-lg"
              />
            </div>

            <DialogHeader className="sm:mb-6 sm:mx-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:justify-between xl:items-start">
                <div className="min-w-0 flex-1">
                  <DialogTitle className="text-3xl font-bold break-words mb-1">
                    {recipeData.title}
                  </DialogTitle>
                  <p className="text-xl text-muted-foreground break-words">
                    {recipeData.subtitle}
                  </p>
                </div>

                <div className="hidden xl:flex flex-wrap items-center gap-3 text-md text-muted-foreground">
                  <RecipeMetaRow recipeData={recipeData} />
                </div>
              </div>

              <DialogDescription className="mt-4 text-base">
                {recipeData.description}
              </DialogDescription>

              <div className="mt-4 xl:hidden flex flex-wrap items-center gap-2 text-md text-muted-foreground">
                <RecipeMetaRow recipeData={recipeData} />
              </div>
            </DialogHeader>

            <div className="flex flex-col xl:grid xl:grid-cols-3 gap-6 sm:gap-8 sm:mx-4 sm:mb-4">
              <Card className="shadow-2xs rounded-lg">
                <CardContent>
                  <h3 className="text-xl font-semibold mb-4">Ingredients</h3>

                  <div className="flex items-center justify-between gap-4">
                    <Button variant="outline" size="sm">
                      <User className="size-4" />
                      {Number(servings.toFixed(2))} servings
                    </Button>

                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8 cursor-pointer"
                        onClick={() => setServings((prev) => prev / 2)}
                        disabled={servings / 2 < MIN_SERVINGS}
                      >
                        <span className="sr-only">Halve servings</span>
                        <ChevronLeft />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8 cursor-pointer"
                        onClick={() => setServings((prev) => prev * 2)}
                        disabled={servings * 2 > maxServings}
                      >
                        <span className="sr-only">Double servings</span>
                        <ChevronRight />
                      </Button>
                    </div>
                  </div>

                  <ul className="space-y-2 mt-4">
                    {recipeData.ingredients.map((ingredient, index) => (
                      <li key={index} className="flex justify-between gap-4">
                        <span className="min-w-0 break-words text-muted-foreground">
                          {ingredient.name}
                        </span>
                        <span className="shrink-0">
                          {formatIngredientAmount(
                            ingredient.quantity,
                            ingredient.unit,
                            scale
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="shadow-2xs rounded-lg xl:col-span-2">
                <CardContent>
                  <h3 className="text-xl font-semibold mb-4">Instructions</h3>
                  <ol className="space-y-6">
                    {recipeData.steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <div className="xl:col-span-3 flex flex-wrap items-center gap-3 text-md text-muted-foreground">
                {[
                  ["calories", recipeData.nutrition.calories, ""],
                  ["carbs", recipeData.nutrition.carbs, "g"],
                  ["fat", recipeData.nutrition.fat, "g"],
                  ["fiber", recipeData.nutrition.fiber, "g"],
                  ["protein", recipeData.nutrition.protein, "g"],
                  ["saturated fat", recipeData.nutrition.saturatedFat, "g"],
                  ["sodium", recipeData.nutrition.sodium, "mg"],
                  ["sugar", recipeData.nutrition.sugars, "g"],
                ].map(([label, value, unit]) => (
                  <Button
                    key={label}
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap"
                  >
                    {value}
                    {unit} {label}
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RecipeModel;
