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
import { useDeleteRecipeLog } from "@/hooks/queries/use-recipe-log-queries";

const DeleteLogEntryModal = () => {
  const { isOpen, onClose, type, data } = useModal();
  const deleteLog = useDeleteRecipeLog();
  const isDeleting = deleteLog.isPending;

  const isModalOpen = isOpen && type === "deleteLogEntry";
  const logEntry = data?.logEntry;
  const logId = logEntry?.id;

  const handleOpenChange = (open: boolean) => {
    if (open || isDeleting) return;
    deleteLog.reset();
    onClose();
  };

  const handleDelete = async () => {
    if (!logEntry) return;

    try {
      await deleteLog.mutateAsync(logEntry);
      onClose();
    } catch {
      // Error toast is shown by the mutation; keep the modal open to retry.
    }
  };

  return (
    <Dialog open={isModalOpen && !!logId} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[450px] max-h-[90%] overflow-scroll">
        <DialogHeader>
          <DialogTitle>Delete Log Entry</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this log entry? This action
            cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="outline"
              disabled={isDeleting}
              className="cursor-pointer"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handleDelete}
            variant="destructive"
            disabled={isDeleting}
            className="cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Spinner className="mr-2 h-4 w-4" />
                Deleting...
              </>
            ) : (
              "Delete Log Entry"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLogEntryModal;
