import { z } from "zod";

export const COOKING_RESULTS = [
  "perfect",
  "success",
  "undercooked",
  "overcooked",
  "burnt",
  "too_dry",
  "too_salty",
  "too_spicy",
  "bland",
  "wrong_texture",
  "failed",
] as const;

export type CookingResult = (typeof COOKING_RESULTS)[number];

export const COOKING_RESULT_LABELS: Record<CookingResult, string> = {
  perfect: "Perfect",
  success: "Success",
  undercooked: "Undercooked",
  overcooked: "Overcooked",
  burnt: "Burnt",
  too_dry: "Too dry",
  too_salty: "Too salty",
  too_spicy: "Too spicy",
  bland: "Bland",
  wrong_texture: "Wrong texture",
  failed: "Failed",
};

export const cookingResultSchema = z.enum(COOKING_RESULTS);

export const logEntryFormSchema = z.object({
  note: z
    .string()
    .max(2000, "Notes must be 2000 characters or fewer"),
  cooking_result: cookingResultSchema,
});

export type LogEntryFormValues = z.infer<typeof logEntryFormSchema>;

export const defaultLogEntryFormValues: LogEntryFormValues = {
  note: "",
  cooking_result: "success",
};
