import { describe, expect, it } from "vitest";
import { formatFieldLabel } from "@/components/forms/recipe-form.constants";
import { recipeFormSchema } from "@/components/forms/recipe-form.schema";
import {
  COOKING_RESULT_LABELS,
  COOKING_RESULTS,
  defaultLogEntryFormValues,
  logEntryFormSchema,
} from "@/components/forms/log-entry-form.schema";
import { buildRecipeFormValues } from "@/test/fixtures";

const issuesFor = (values: unknown) => {
  const result = recipeFormSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
};

describe("recipeFormSchema", () => {
  it("accepts valid values", () => {
    expect(issuesFor(buildRecipeFormValues())).toEqual([]);
  });

  it.each([
    ["title", { title: "ab" }, "Title must be at least 3 characters"],
    ["description", { description: "too short" }, "Description must be at least 10 characters"],
    ["cook_time", { cook_time: 0 }, "Cook time required"],
    ["calories", { calories: 0 }, "Calories required"],
    ["protein", { protein: -1 }, "Protein required"],
    ["image_url", { image_url: "not-a-url" }, "Must be a valid URL"],
    ["image_url", { image_url: "  " }, "Image URL is required"],
    ["mealTypes", { mealTypes: [] }, "At least one meal type is required"],
    ["ingredients", { ingredients: [] }, "At least one ingredient is required"],
    ["steps", { steps: [] }, "At least one step is required"],
    ["steps.0", { steps: ["Mix"] }, "Each step must be at least 5 characters"],
    ["ingredients.0.name", { ingredients: [{ name: " ", quantity: 1, unit: "g" }] }, "Ingredient name is required"],
  ])("reports %s errors with a user-facing message", (path, overrides, message) => {
    expect(issuesFor(buildRecipeFormValues(overrides))).toContainEqual({ path, message });
  });

  it("requires a known difficulty", () => {
    expect(issuesFor(buildRecipeFormValues({ difficulty: "expert" as never }))).toContainEqual({
      path: "difficulty",
      message: "Difficulty is required",
    });
  });

  it("trims text fields", () => {
    const parsed = recipeFormSchema.parse(buildRecipeFormValues({ title: "  Pasta  " }));
    expect(parsed.title).toBe("Pasta");
  });
});

describe("logEntryFormSchema", () => {
  it("accepts the defaults", () => {
    expect(logEntryFormSchema.parse(defaultLogEntryFormValues)).toEqual({ note: "", cooking_result: "success" });
  });

  it("limits notes to 2000 characters", () => {
    const result = logEntryFormSchema.safeParse({ note: "x".repeat(2001), cooking_result: "success" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe("Notes must be 2000 characters or fewer");
  });

  it("has a label for every cooking result", () => {
    expect(Object.keys(COOKING_RESULT_LABELS).sort()).toEqual([...COOKING_RESULTS].sort());
  });
});

describe("formatFieldLabel", () => {
  it.each([
    ["saturated_fat", "Saturated fat"],
    ["calories", "Calories"],
    ["", ""],
  ])("formats %j as %j", (input, expected) => {
    expect(formatFieldLabel(input)).toBe(expected);
  });
});
