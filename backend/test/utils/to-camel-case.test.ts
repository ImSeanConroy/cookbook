import { toCamelCase } from "../../src/utils/case-converter";

describe("toCamelCase Util", () => {
  it("converts snake_case and kebab-case keys", () => {
    expect(toCamelCase([{ some_key: "value", another_key: 42, "kebab-key": true }])).toEqual([
      { someKey: "value", anotherKey: 42, kebabKey: true },
    ]);
  });

  it("converts nested objects and arrays of objects", () => {
    expect(toCamelCase({ outer_key: { inner_key: [{ deep_key: 1 }] } })).toEqual({
      outerKey: { innerKey: [{ deepKey: 1 }] },
    });
  });

  it("leaves camelCase keys unchanged", () => {
    expect(toCamelCase({ someKey: "value" })).toEqual({ someKey: "value" });
  });

  it("keeps Date instances intact", () => {
    const createdAt = new Date("2026-01-01T00:00:00Z");
    const [row] = toCamelCase([{ created_at: createdAt }]) as unknown as [{ createdAt: Date }];
    expect(row.createdAt).toBe(createdAt);
  });

  it("does not touch values, including primitive arrays and nulls", () => {
    expect(toCamelCase({ meal_types: ["low_carb"], note_text: null, title: "snake_case_title" })).toEqual({
      mealTypes: ["low_carb"],
      noteText: null,
      title: "snake_case_title",
    });
  });

  it.each([null, undefined, 5, "a_b"])("returns primitive %j as-is", (value) => {
    expect(toCamelCase(value)).toBe(value);
  });
});
