import {
  createRecipeLogSchema,
  recipeLogIdSchema,
  updateRecipeLogSchema,
} from "../../src/common/schema/recipe-log.schema";
import { LOG_ID } from "../helpers/fixtures";

describe("recipe log schemas", () => {
  it("createRecipeLogSchema defaults note to null and result to success", () => {
    expect(createRecipeLogSchema.parse({})).toEqual({ note: null, cooking_result: "success" });
  });

  it("trims notes", () => {
    expect(createRecipeLogSchema.parse({ note: "  nice  " }).note).toBe("nice");
  });

  it("rejects notes over 2000 characters", () => {
    expect(createRecipeLogSchema.safeParse({ note: "x".repeat(2001) }).success).toBe(false);
    expect(createRecipeLogSchema.safeParse({ note: "x".repeat(2000) }).success).toBe(true);
  });

  it("rejects unknown cooking results", () => {
    expect(createRecipeLogSchema.safeParse({ cooking_result: "tasty" }).success).toBe(false);
  });

  it("updateRecipeLogSchema leaves omitted fields undefined", () => {
    expect(updateRecipeLogSchema.parse({})).toEqual({});
    expect(updateRecipeLogSchema.parse({ note: null })).toEqual({ note: null });
  });

  it("recipeLogIdSchema requires a UUID", () => {
    expect(recipeLogIdSchema.safeParse(LOG_ID).success).toBe(true);
    expect(recipeLogIdSchema.safeParse("123").success).toBe(false);
  });
});
