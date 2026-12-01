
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

import { useModal } from "@/context/modal-context";

interface RecipeOptionsProps {
    recipeId: string;
    recipeTitle: string;
    borderHidden?: boolean
}

const RecipeOptions = ({ recipeId, recipeTitle, borderHidden }: RecipeOptionsProps) => {
    const { onOpen } = useModal();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant={borderHidden ? "ghost" : "outline"}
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

                <DropdownMenuItem className="cursor-pointer">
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
