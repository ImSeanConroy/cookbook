
import {
    MoreHorizontal,
    Share2,
    Copy,
    Pencil,
    Printer,
    Trash2,
    Download
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "@/components/ui/button";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useModal } from "@/context/modal-context";
import { fetchRecipe } from "@/lib/api/recipes";
import { recipeKeys } from "@/lib/query-client";
import type { RecipeType } from "@/types/recipe";

const EXCLUDED_KEYS = new Set(["bookmarked", "logs", "recipeLogs"]);

/**
 * Strips user-specific state (bookmark flag, any cooking history) so the
 * copied JSON describes only the recipe itself.
 */
const toShareableRecipe = (recipe: RecipeType) =>
    Object.fromEntries(
        Object.entries(recipe).filter(([key]) => !EXCLUDED_KEYS.has(key))
    );

interface RecipeOptionsProps {
    recipeId: string;
    recipeTitle: string;
    borderHidden?: boolean
}

const RecipeOptions = ({ recipeId, recipeTitle, borderHidden }: RecipeOptionsProps) => {
    const { onOpen } = useModal();
    const queryClient = useQueryClient();

    const handleCopy = async () => {
        try {
            const recipe = await queryClient.query({
                queryKey: recipeKeys.detail(recipeId),
                queryFn: ({ signal }) => fetchRecipe(recipeId, signal),
            });
            const json = JSON.stringify(toShareableRecipe(recipe), null, 2);
            await navigator.clipboard.writeText(json);
            toast.success("Recipe copied to clipboard");
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Couldn't copy the recipe"
            );
        }
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant={borderHidden ? "ghost" : "default"}
                    size="sm"
                    className="data-[state=open]:bg-muted size-8 cursor-pointer"
                >
                    <MoreHorizontal className="size-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem className="cursor-pointer">
                    <Share2 className="size-4" />
                    Share
                </DropdownMenuItem>

                <DropdownMenuItem className="cursor-pointer">
                    <Download className="size-4" />
                    Download
                </DropdownMenuItem>

                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy();
                    }}
                >
                    <Copy className="size-4" />
                    Copy
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        onOpen("editRecipe", {
                            recipeId: recipeId,
                        });
                    }}
                >
                    <Pencil className="size-4" />
                    Edit
                </DropdownMenuItem>

                <DropdownMenuItem className="cursor-pointer">
                    <Printer className="size-4" />
                    Print
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    variant="destructive"
                    className="cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        onOpen("deleteRecipe", {
                            recipeId: recipeId,
                            recipeTitle: recipeTitle,
                        });
                    }}
                >
                    <Trash2 className="size-4" />
                    Delete
                    <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default RecipeOptions;
