
"use client";

import { useState } from "react";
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

import { useRecipeModal } from "@/context/recipe-modal-context";
import InfoState from "@/components/other/info-state";

import RecipeMetaRow from "../recipe/recipe-meta-row";
import { Checkbox } from "../ui/checkbox";
import { Separator } from "../ui/separator";
import CookingHistory from "../recipe/cooking-history";

import { useRecipe } from "@/hooks/queries/use-recipe-queries";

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
  const { isOpen, onClose, data } = useRecipeModal();
  const recipeId = isOpen ? data?.recipeId : undefined;

  const { data: recipeData, isPending, error } = useRecipe(recipeId);

  const baseServings =
    recipeData?.meta?.servings && recipeData.meta.servings > 0
      ? recipeData.meta.servings
      : 1;

  const servingsKey = `${recipeId}:${baseServings}`;
  const [scaledServings, setScaledServings] = useState<{
    key: string;
    value: number;
  } | null>(null);

  const servings =
    scaledServings?.key === servingsKey ? scaledServings.value : baseServings;

  const setServings = (update: (prev: number) => number) =>
    setScaledServings({ key: servingsKey, value: update(servings) });

  const scale = servings / baseServings;
  const maxServings = Math.max(MAX_SERVINGS, baseServings);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="min-w-[70vw] max-h-[95vh] overflow-y-auto">
        {recipeId && isPending && (
          <InfoState
            title="Loading recipe..."
            description="Please wait while we fetch the recipe."
            Icon={Loader2}
            spinner={true}
          />
        )}

        {error && !recipeData && (
          <InfoState
            title="Failed to load recipe"
            description={error.message}
            Icon={AlertCircle}
          />
        )}

        {recipeData && (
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

            <div className="flex flex-col xl:grid xl:grid-cols-3 gap-4 sm:gap-6 sm:mx-4 sm:mb-4">
              <Card className="shadow-2xs rounded-lg">
                <CardContent>
                  <h3 className="text-xl font-semibold mb-4">
                    Ingredients
                  </h3>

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
                        onClick={() =>
                          setServings((prev) => prev / 2)
                        }
                        disabled={servings / 2 < MIN_SERVINGS}
                      >
                        <span className="sr-only">
                          Halve servings
                        </span>
                        <ChevronLeft />
                      </Button>

                      <Button
                        variant="outline"
                        size="icon"
                        className="size-8 cursor-pointer"
                        onClick={() =>
                          setServings((prev) => prev * 2)
                        }
                        disabled={servings * 2 > maxServings}
                      >
                        <span className="sr-only">
                          Double servings
                        </span>
                        <ChevronRight />
                      </Button>
                    </div>
                  </div>

                  <ul className="mt-4">
                    {recipeData.ingredients.map(
                      (ingredient, index) => (
                        <li key={index}>
                          <div className="flex items-center justify-between gap-4 py-2">
                            <label className="flex min-w-0 items-center gap-2 cursor-pointer">
                              <Checkbox />

                              <span className="min-w-0 break-words transition-all">
                                {ingredient.name}
                              </span>
                            </label>

                            <span className="shrink-0 text-muted-foreground">
                              {formatIngredientAmount(
                                ingredient.quantity,
                                ingredient.unit,
                                scale
                              )}
                            </span>
                          </div>

                          {index !==
                            recipeData.ingredients.length - 1 && (
                            <Separator className="opacity-50" />
                          )}
                        </li>
                      )
                    )}
                  </ul>
                </CardContent>
              </Card>

              <Card className="shadow-2xs rounded-lg xl:col-span-2">
                <CardContent>
                  <h3 className="text-xl font-semibold mb-4">
                    Instructions
                  </h3>

                  <ol className="space-y-3">
                    {recipeData.steps.map((step, index) => (
                      <li key={index} className="flex gap-4">
                        <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-sm font-semibold">
                          {index + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="leading-relaxed">{step}</p>

                          {index !== recipeData.steps.length - 1 && (
                            <Separator className="mt-4" />
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <CookingHistory />

              <Card className="shadow-2xs rounded-lg">
                <CardContent>
                  <h3 className="text-xl font-semibold mb-4">
                    Nutritional Information
                  </h3>

                  <ul className="mt-4">
                    {[
                      ["calories", recipeData.nutrition.calories, ""],
                      ["carbs", recipeData.nutrition.carbs, "g"],
                      ["fat", recipeData.nutrition.fat, "g"],
                      ["fiber", recipeData.nutrition.fiber, "g"],
                      ["protein", recipeData.nutrition.protein, "g"],
                      [
                        "saturated fat",
                        recipeData.nutrition.saturatedFat,
                        "g",
                      ],
                      ["sodium", recipeData.nutrition.sodium, "mg"],
                      ["sugar", recipeData.nutrition.sugars, "g"],
                    ].map(([label, value, unit], index, items) => (
                      <li key={label} className="flex flex-col">
                        <div className="flex justify-between items-center gap-4 py-2">
                          <span className="min-w-0 break-words text-muted-foreground capitalize">
                            {label}
                          </span>

                          <span className="shrink-0 font-medium">
                            {formatIngredientAmount(
                              Number(value),
                              unit as string,
                              scale
                            )}
                          </span>
                        </div>

                        {index !== items.length - 1 && (
                          <Separator className="opacity-50" />
                        )}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RecipeModel;
