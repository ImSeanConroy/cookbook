
import {
    ChefHat,
    Users,
    Clock,
    Gauge,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { RecipeType } from "@/types/recipe";
import BookmarkButton from "../recipe/bookmark-button";
import RecipeOptions from "./recipe-options";

interface RecipeMetaRowProps {
    recipeData: RecipeType;
}

const RecipeMetaRow = ({ recipeData }: RecipeMetaRowProps) => {
    return (
        <>
            <Button variant="outline" size="sm">
                <ChefHat className="size-4" />
                {recipeData.meta.cuisine}
            </Button>

            <Button variant="outline" size="sm">
                <Users className="size-4" />
                {recipeData.meta.servings} servings
            </Button>

            <Button variant="outline" size="sm">
                <Clock className="size-4" />
                {recipeData.meta.cookTime} minutes
            </Button>

            <Button variant="outline" size="sm">
                <Gauge className="size-4" />
                {recipeData.meta.difficulty.charAt(0).toUpperCase() +
                    recipeData.meta.difficulty.slice(1)}
            </Button>

            <BookmarkButton
                id={recipeData.id}
                bookmarked={recipeData.bookmarked}
                size="sm"
            />

            <RecipeOptions recipeId={recipeData.id} recipeTitle={recipeData.title} />
        </>
    );
};

export default RecipeMetaRow;