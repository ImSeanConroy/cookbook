import request from "supertest";
import router from "../../src/routes/system.route";
import { createTestApp } from "../helpers/app";

describe("System Routes", () => {
  it("GET /status reports ok without authentication", async () => {
    const res = await request(createTestApp("/api/status", router)).get("/api/status");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
