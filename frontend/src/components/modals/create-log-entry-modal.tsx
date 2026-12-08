import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useModal } from "@/context/modal-context";
import LogEntryForm from "../forms/log-entry-form";

const CreateLogEntryModal = () => {
  const { isOpen, onClose, type } = useModal();
  const isModalOpen = isOpen && type === "createLogEntry";

  return (
    <Dialog open={isModalOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-140 h-[90vh] flex flex-col overflow-hidden">
        <div className="h-full min-h-0 space-y-5 flex flex-col">
          <DialogHeader>
            <DialogTitle>Create Log Entry</DialogTitle>
            <DialogDescription>
              Add details for your new log entry below. Click create when you're
              done.
            </DialogDescription>
          </DialogHeader>
          <LogEntryForm />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLogEntryModal;
