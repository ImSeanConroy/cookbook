import request from "supertest";
import router from "../../src/routes/recipe-log.route";
import * as RecipeLogService from "../../src/services/recipe-log.service";
import { NotFoundException } from "../../src/utils/app-error";
import { createTestApp } from "../helpers/app";
import { buildRecipeLog, LOG_ID, RECIPE_ID, TIMESTAMP, USER_ID } from "../helpers/fixtures";
import { rejectNextRequest } from "../helpers/mock-auth";

vi.mock("../../src/middleware/auth.middleware", () => import("../helpers/mock-auth"));
vi.mock("../../src/services/recipe-log.service", () => ({
  createRecipeLogService: vi.fn(),
  getRecipeLogsByRecipeIdService: vi.fn(),
  updateRecipeLogService: vi.fn(),
  deleteRecipeLogService: vi.fn(),
}));

const service = vi.mocked(RecipeLogService);
const app = createTestApp("/api/cooking-history", router);
const log = buildRecipeLog();
const serializedLog = { ...log, createdAt: TIMESTAMP };

describe("Recipe Log (Cooking History) Routes", () => {
  describe("GET /recipe/:recipeId", () => {
    it("returns the user's logs for the recipe", async () => {
      service.getRecipeLogsByRecipeIdService.mockResolvedValue([log]);

      const res = await request(app).get(`/api/cooking-history/recipe/${RECIPE_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe logs fetched successfully", recipeLogs: [serializedLog] });
      expect(service.getRecipeLogsByRecipeIdService).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    });

    it("returns 400 for a non-UUID recipe id", async () => {
      const res = await request(app).get("/api/cooking-history/recipe/not-a-uuid");
      expect(res.status).toBe(400);
      expect(service.getRecipeLogsByRecipeIdService).not.toHaveBeenCalled();
    });

    it("returns 404 when the recipe does not exist", async () => {
      service.getRecipeLogsByRecipeIdService.mockRejectedValue(new NotFoundException("Recipe not found"));
      await request(app).get(`/api/cooking-history/recipe/${RECIPE_ID}`).expect(404);
    });
  });

  describe("POST /recipe/:recipeId", () => {
    it("creates a log with 201", async () => {
      service.createRecipeLogService.mockResolvedValue(log);

      const res = await request(app)
        .post(`/api/cooking-history/recipe/${RECIPE_ID}`)
        .send({ note: "  Great  ", cooking_result: "perfect" });

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ message: "Recipe log created successfully", recipeLog: serializedLog });
      expect(service.createRecipeLogService).toHaveBeenCalledWith(USER_ID, RECIPE_ID, { note: "Great", cooking_result: "perfect" });
    });

    it("defaults to a null note and a success result", async () => {
      service.createRecipeLogService.mockResolvedValue(log);

      await request(app).post(`/api/cooking-history/recipe/${RECIPE_ID}`).expect(201);

      expect(service.createRecipeLogService).toHaveBeenCalledWith(USER_ID, RECIPE_ID, { note: null, cooking_result: "success" });
    });

    it.each([
      ["unknown result", { cooking_result: "delicious" }],
      ["note too long", { note: "x".repeat(2001) }],
      ["non-string note", { note: 5 }],
    ])("returns 400 for %s", async (_label, body) => {
      const res = await request(app).post(`/api/cooking-history/recipe/${RECIPE_ID}`).send(body);
      expect(res.status).toBe(400);
      expect(service.createRecipeLogService).not.toHaveBeenCalled();
    });
  });

  describe("PATCH /:logId", () => {
    it("updates the log", async () => {
      service.updateRecipeLogService.mockResolvedValue(log);

      const res = await request(app).patch(`/api/cooking-history/${LOG_ID}`).send({ cooking_result: "burnt" });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe("Recipe log updated successfully");
      expect(service.updateRecipeLogService).toHaveBeenCalledWith(USER_ID, LOG_ID, { cooking_result: "burnt" });
    });

    it("returns 404 when the log belongs to someone else", async () => {
      service.updateRecipeLogService.mockRejectedValue(new NotFoundException("Recipe log not found"));
      const res = await request(app).patch(`/api/cooking-history/${LOG_ID}`).send({ note: "x" });
      expect(res.status).toBe(404);
    });

    it("returns 400 for a non-UUID log id", async () => {
      await request(app).patch("/api/cooking-history/123").send({}).expect(400);
    });
  });

  describe("DELETE /:logId", () => {
    it("deletes the log", async () => {
      service.deleteRecipeLogService.mockResolvedValue(undefined);

      const res = await request(app).delete(`/api/cooking-history/${LOG_ID}`);

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ message: "Recipe log deleted successfully" });
      expect(service.deleteRecipeLogService).toHaveBeenCalledWith(USER_ID, LOG_ID);
    });
  });

  it.each([
    ["get", `/api/cooking-history/recipe/${RECIPE_ID}`],
    ["post", `/api/cooking-history/recipe/${RECIPE_ID}`],
    ["patch", `/api/cooking-history/${LOG_ID}`],
    ["delete", `/api/cooking-history/${LOG_ID}`],
  ] as const)("%s %s returns 401 without a session", async (method, path) => {
    rejectNextRequest();
    await request(app)[method](path).expect(401);
  });
});
