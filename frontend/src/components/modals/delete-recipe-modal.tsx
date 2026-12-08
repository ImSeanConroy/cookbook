import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

import { useModal } from "@/context/modal-context";
import { useDeleteRecipe } from "@/hooks/queries/use-recipe-queries";
import { useRecipeModal } from "@/context/recipe-modal-context";

const DeleteRecipeModal = () => {
  const { isOpen, onClose, type, data } = useModal();
  const deleteRecipe = useDeleteRecipe();
  const isMutating = deleteRecipe.isPending;
  const recipeModal = useRecipeModal();
  const isModelOpen = isOpen && type === "deleteRecipe";

  const recipe = data?.recipeId;
  if (!recipe) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await deleteRecipe.mutateAsync(recipe);
      onClose();
      // Close the recipe view if it was showing the deleted recipe.
      if (recipeModal.isOpen && recipeModal.data?.recipeId === recipe) {
        recipeModal.onClose();
      }
    } catch {
      // Error toast is shown by the mutation; keep the modal open to retry.
    }
  };

  return (
    <Dialog open={isModelOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[450px] max-h-[90%] overflow-scroll">
        <DialogHeader>
          <DialogTitle>Delete Recipe</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{data?.recipeTitle}"? This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="outline"
              disabled={isMutating}
              className="cursor-pointer"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handleSubmit}
            variant="destructive"
            disabled={isMutating}
            className="cursor-pointer"
          >
            {isMutating ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Deleting...
              </>
            ) : (
              "Delete Recipe"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteRecipeModal;
