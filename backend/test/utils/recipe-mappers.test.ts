import { toRecipeEntity } from "../../src/utils/to-recipe-entity";
import { toRecipeResponse } from "../../src/utils/to-recipe-response";
import { buildRecipeEntity, buildRecipeInput, buildRecipeResponse } from "../helpers/fixtures";

describe("Recipe mappers", () => {
  it("toRecipeEntity flattens nested input and drops ingredients/steps", () => {
    const { id: _id, bookmarked: _b, createdAt: _c, updatedAt: _u, ...expected } = buildRecipeEntity();

    expect(toRecipeEntity(buildRecipeInput())).toEqual(expected);
  });

  it("toRecipeResponse nests a flat entity into the API shape", () => {
    const input = buildRecipeInput();
    const response = toRecipeResponse({
      ...buildRecipeEntity(),
      ingredients: input.ingredients,
      steps: input.steps,
      bookmarked: false,
    });

    expect(response).toEqual(buildRecipeResponse());
  });

  it("round-trips input -> entity -> response without losing fields", () => {
    const input = buildRecipeInput({ nutrition: { ...buildRecipeInput().nutrition, calories: null } });
    const entity = { ...toRecipeEntity(input), id: "x", createdAt: "c", updatedAt: "u" };

    const response = toRecipeResponse({ ...entity, ingredients: input.ingredients, steps: input.steps, bookmarked: true });

    expect(response).toMatchObject({ ...input, id: "x", bookmarked: true });
    expect(response.nutrition.calories).toBeNull();
  });
});
