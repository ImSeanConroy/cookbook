import request from "supertest";
import router from "../../src/routes/recipe.route";
import * as RecipeService from "../../src/services/recipe.service";
import { createTestApp } from "../helpers/app";
import { buildRecipeInput, buildRecipeResponse, buildRecipeSummary, RECIPE_ID, USER_ID } from "../helpers/fixtures";
import { rejectNextRequest } from "../helpers/mock-auth";
import { NotFoundException } from "../../src/utils/app-error";

vi.mock("../../src/middleware/auth.middleware", () => import("../helpers/mock-auth"));
vi.mock("../../src/services/recipe.service", () => ({
  createRecipeService: vi.fn(),
  getAllRecipesService: vi.fn(),
  getRecipeByIdService: vi.fn(),
  updateRecipeService: vi.fn(),
  deleteRecipeService: vi.fn(),
}));

const service = vi.mocked(RecipeService);
const app = createTestApp("/api/recipe", router);

describe("Recipe Routes", () => {
  describe("POST /api/recipe", () => {
    it("creates a recipe for the session user", async () => {
      const recipe = buildRecipeResponse();
      service.createRecipeService.mockResolvedValue(recipe);

      const res = await request(app).post("/api/recipe").send(buildRecipeInput());

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe created successfully", recipe });
      expect(service.createRecipeService).toHaveBeenCalledWith(USER_ID, buildRecipeInput());
    });

    it("applies schema defaults and trims strings", async () => {
      service.createRecipeService.mockResolvedValue(buildRecipeResponse());
      const body = buildRecipeInput({ title: "  Pasta  " });
      const { includeInMealPlan: _omit, ...meta } = body.meta;

      await request(app).post("/api/recipe").send({ ...body, meta }).expect(200);

      const parsed = service.createRecipeService.mock.calls[0][1];
      expect(parsed.title).toBe("Pasta");
      expect(parsed.meta.includeInMealPlan).toBe(false);
    });

    it("returns 400 with field errors for an invalid body", async () => {
      const res = await request(app)
        .post("/api/recipe")
        .send({ ...buildRecipeInput(), title: "", meta: { ...buildRecipeInput().meta, difficulty: "expert" } });

      expect(res.status).toBe(400);
      expect(res.body.errorCode).toBe("VALIDATION_ERROR");
      expect(res.body.errors.map((e: { field: string }) => e.field)).toEqual(
        expect.arrayContaining(["title", "meta.difficulty"])
      );
      expect(service.createRecipeService).not.toHaveBeenCalled();
    });

    it("returns 401 without a session", async () => {
      rejectNextRequest();

      const res = await request(app).post("/api/recipe").send(buildRecipeInput());

      expect(res.status).toBe(401);
      expect(res.body.errorCode).toBe("ACCESS_UNAUTHORIZED");
      expect(service.createRecipeService).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/recipe", () => {
    it("parses query filters and returns recipes with pagination meta", async () => {
      const recipes = [buildRecipeSummary()];
      service.getAllRecipesService.mockResolvedValue({ data: recipes, currentPage: 2, totalPages: 4, totalItems: 40 });

      const res = await request(app).get("/api/recipe").query({
        page: "2",
        limit: "10",
        query: " pasta ",
        difficulty: "beginner, advanced",
        cuisine: "Italian",
        cookTime: "UNDER_15",
        sortBy: "az",
        isBookmarked: "true",
      });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        recipes,
        meta: { totalItems: 40, currentPage: 2, totalPages: 4, pageSize: 10 },
        filters: { difficulty: ["beginner", "advanced"], cuisine: ["Italian"], cookTime: ["UNDER_15"], sortBy: "az", isBookmarked: true },
      });
      expect(service.getAllRecipesService).toHaveBeenCalledWith(
        2,
        10,
        "pasta",
        expect.objectContaining({ difficulty: ["beginner", "advanced"], isBookmarked: true }),
        USER_ID
      );
    });

    it("uses defaults when no query is given", async () => {
      service.getAllRecipesService.mockResolvedValue({ data: [], currentPage: 1, totalPages: 0, totalItems: 0 });

      await request(app).get("/api/recipe").expect(200);

      expect(service.getAllRecipesService).toHaveBeenCalledWith(
        1,
        12,
        undefined,
        expect.objectContaining({ sortBy: "newest", isBookmarked: undefined }),
        USER_ID
      );
    });

    it.each([
      ["limit above 100", { limit: "101" }],
      ["page below 1", { page: "0" }],
      ["unknown cuisine", { cuisine: "Martian" }],
      ["unknown sort", { sortBy: "random" }],
      ["non-boolean isBookmarked", { isBookmarked: "yes" }],
    ])("returns 400 for %s", async (_label, query) => {
      const res = await request(app).get("/api/recipe").query(query);
      expect(res.status).toBe(400);
      expect(service.getAllRecipesService).not.toHaveBeenCalled();
    });
  });

  describe("GET /api/recipe/:id", () => {
    it("returns the recipe", async () => {
      const recipe = buildRecipeResponse({ bookmarked: true });
      service.getRecipeByIdService.mockResolvedValue(recipe);

      const res = await request(app).get(`/api/recipe/${RECIPE_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe fetched successfully", recipe });
      expect(service.getRecipeByIdService).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    });

    it("maps NotFoundException to 404", async () => {
      service.getRecipeByIdService.mockRejectedValue(new NotFoundException("Recipe not found"));

      const res = await request(app).get("/api/recipe/missing");

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: "Recipe not found", errorCode: "RESOURCE_NOT_FOUND" });
    });

    it("maps unexpected errors to 500", async () => {
      service.getRecipeByIdService.mockRejectedValue(new Error("connection lost"));

      const res = await request(app).get(`/api/recipe/${RECIPE_ID}`);

      expect(res.status).toBe(500);
      expect(res.body.message).toBe("Internal Server Error");
    });
  });

  describe("PUT /api/recipe/:id", () => {
    it("accepts a partial update", async () => {
      const recipe = buildRecipeResponse({ title: "Renamed" });
      service.updateRecipeService.mockResolvedValue(recipe);

      const res = await request(app).put(`/api/recipe/${RECIPE_ID}`).send({ title: "Renamed", meta: { servings: 4 } });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe updated successfully", recipe });
      expect(service.updateRecipeService).toHaveBeenCalledWith(RECIPE_ID, { title: "Renamed", meta: { servings: 4 } }, USER_ID);
    });

    it("returns 400 for invalid values", async () => {
      const res = await request(app).put(`/api/recipe/${RECIPE_ID}`).send({ meta: { servings: 0 } });
      expect(res.status).toBe(400);
      expect(service.updateRecipeService).not.toHaveBeenCalled();
    });
  });

  describe("DELETE /api/recipe/:id", () => {
    it("deletes the recipe", async () => {
      service.deleteRecipeService.mockResolvedValue(undefined);

      const res = await request(app).delete(`/api/recipe/${RECIPE_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe deleted successfully" });
      expect(service.deleteRecipeService).toHaveBeenCalledWith(RECIPE_ID);
    });

    it("returns 401 without a session", async () => {
      rejectNextRequest();
      await request(app).delete(`/api/recipe/${RECIPE_ID}`).expect(401);
      expect(service.deleteRecipeService).not.toHaveBeenCalled();
    });
  });
});
