"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Form } from "@/components/ui/form";
import { useModal } from "@/context/modal-context";
import { useRecipeModal } from "@/context/recipe-modal-context";
import {
  useCreateRecipeLog,
  useUpdateRecipeLog,
} from "@/hooks/queries/use-recipe-log-queries";

import {
  COOKING_RESULT_LABELS,
  COOKING_RESULTS,
  defaultLogEntryFormValues,
  logEntryFormSchema,
  type LogEntryFormValues,
} from "@/components/forms/log-entry-form.schema";

type LogEntryFormProps =
  | { mode?: "create"; logId?: never; initialValues?: never }
  | { mode: "update"; logId: string; initialValues: LogEntryFormValues };

/**
 * Create/edit form for a cooking history entry.
 * The modals unmount it on close, so default values are only read on mount.
 */
const LogEntryForm = ({
  mode = "create",
  logId,
  initialValues,
}: LogEntryFormProps) => {
  const { onClose } = useModal();
  const createLog = useCreateRecipeLog();
  const updateLog = useUpdateRecipeLog();

  const { data } = useRecipeModal();
  const recipeId = data?.recipeId;

  const form = useForm<LogEntryFormValues>({
    resolver: zodResolver(logEntryFormSchema),
    defaultValues: initialValues ?? defaultLogEntryFormValues,
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: LogEntryFormValues) {
    const note = values.note.trim();
    const payload = {
      note: note === "" ? null : note,
      cooking_result: values.cooking_result,
    };

    const id = mode === "update" ? logId : recipeId;
    if (!id) {
      toast.error(
        mode === "update"
          ? "This log entry could not be found."
          : "No recipe selected."
      );
      return;
    }

    try {
      if (mode === "update") {
        await updateLog.mutateAsync({ logId: id, payload });
      } else {
        await createLog.mutateAsync({ recipeId: id, payload });
      }

      onClose();
    } catch {
      // Error toast is shown by the mutation; keep the form open to retry.
    }
  }

  return (
    <Form {...form}>
      <form
        id="form-recipe-log"
        className="h-full min-h-0 space-y-6 flex flex-col"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FieldGroup className="gap-5">
          {/* Cooking result */}
          <Controller
            name="cooking_result"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-2">
                <FieldLabel htmlFor="form-recipe-log-result">
                  Cooking result
                </FieldLabel>

                <FieldContent className="gap-2">
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="form-recipe-log-result"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select cooking result" />
                    </SelectTrigger>

                    <SelectContent>
                      {COOKING_RESULTS.map((result) => (
                        <SelectItem key={result} value={result}>
                          {COOKING_RESULT_LABELS[result]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
              </Field>
            )}
          />

          {/* Notes */}
          <Controller
            name="note"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-2">
                <FieldLabel htmlFor="form-recipe-log-note">
                  Notes
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    (optional)
                  </span>
                </FieldLabel>

                <FieldContent className="gap-2">
                  <Textarea
                    {...field}
                    id="form-recipe-log-note"
                    placeholder="How did it go? What would you change next time?"
                    rows={4}
                    maxLength={2000}
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </FieldContent>
              </Field>
            )}
          />
        </FieldGroup>

        <div className="flex justify-end gap-4 mt-auto shrink-0 pt-2">
          <Button
            type="button"
            disabled={isSubmitting}
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            {mode === "update" ? "Update Log Entry" : "Create Log Entry"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default LogEntryForm;