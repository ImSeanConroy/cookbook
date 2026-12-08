import request from "supertest";
import router from "../../src/routes/meal-plan.route";
import * as MealPlanService from "../../src/services/meal-plan.service";
import type { WeeklyMealPlan } from "../../src/common/schema/meal-plan.schema";
import { BadRequestException } from "../../src/utils/app-error";
import { createTestApp } from "../helpers/app";
import { TIMESTAMP } from "../helpers/fixtures";
import { rejectNextRequest } from "../helpers/mock-auth";

vi.mock("../../src/middleware/auth.middleware", () => import("../helpers/mock-auth"));
vi.mock("../../src/services/meal-plan.service", () => ({ generateMealPlanService: vi.fn() }));

const service = vi.mocked(MealPlanService);
const app = createTestApp("/api/meal-plan", router);

const mealPlan: WeeklyMealPlan = {
  meals: [],
  metadata: { portionPreset: "2x2", totalMeals: 5, totalPortions: 10, generatedAt: TIMESTAMP },
};

describe("Meal Plan Routes", () => {
  it("POST / generates a plan with schema defaults applied", async () => {
    service.generateMealPlanService.mockResolvedValue(mealPlan);

    const res = await request(app).post("/api/meal-plan").send({});

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Meal plan generated successfully", mealPlan });
    expect(service.generateMealPlanService).toHaveBeenCalledWith({
      mealTypes: [],
      cuisine: [],
      difficulty: [],
      cookTime: [],
      portionPreset: "2x2",
    });
  });

  it("forwards valid filters", async () => {
    service.generateMealPlanService.mockResolvedValue(mealPlan);
    const body = { mealTypes: ["dinner"], cuisine: ["Asian"], difficulty: ["advanced"], cookTime: ["OVER_60"], portionPreset: "4x3" };

    await request(app).post("/api/meal-plan").send(body).expect(200);

    expect(service.generateMealPlanService).toHaveBeenCalledWith(body);
  });

  it.each([
    ["unknown preset", { portionPreset: "9x9" }],
    ["unknown cuisine", { cuisine: ["Martian"] }],
    ["non-array filter", { difficulty: "beginner" }],
  ])("returns 400 for %s", async (_label, body) => {
    const res = await request(app).post("/api/meal-plan").send(body);
    expect(res.status).toBe(400);
    expect(service.generateMealPlanService).not.toHaveBeenCalled();
  });

  it("surfaces service BadRequestExceptions as 400", async () => {
    service.generateMealPlanService.mockRejectedValue(new BadRequestException("No recipes found for the selected filters."));

    const res = await request(app).post("/api/meal-plan").send({});

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("No recipes found for the selected filters.");
  });

  it("returns 401 without a session", async () => {
    rejectNextRequest();
    await request(app).post("/api/meal-plan").send({}).expect(401);
  });
});
