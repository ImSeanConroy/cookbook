import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useModal } from "@/context/modal-context";
import LogEntryForm from "../forms/log-entry-form";

const EditLogEntryModal = () => {
  const { isOpen, onClose, type, data } = useModal();
  const isModalOpen = isOpen && type === "editLogEntry";
  const logEntry = data?.logEntry;

  return (
    <Dialog open={isModalOpen && !!logEntry} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-140 h-[90vh] flex flex-col overflow-hidden">
        <div className="h-full min-h-0 space-y-5 flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Log Entry</DialogTitle>
            <DialogDescription>
              Update details for your log entry below. Click update when you're
              done.
            </DialogDescription>
          </DialogHeader>
          {logEntry && (
            <LogEntryForm
              key={logEntry.id}
              mode="update"
              logId={logEntry.id}
              initialValues={{
                note: logEntry.note ?? "",
                cooking_result: logEntry.cookingResult,
              }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditLogEntryModal;
