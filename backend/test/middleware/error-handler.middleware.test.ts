import express from "express";
import request from "supertest";
import { z } from "zod";
import { HTTPSTATUS } from "../../src/common/config/http.config";
import { ErrorCodeEnum } from "../../src/common/enums/error-code.enum";
import { errorHandler } from "../../src/middleware/error-handler.middleware";
import { BadRequestException, NotFoundException, UnauthorizedException } from "../../src/utils/app-error";

const app = express();
app.use(express.json());
app.post("/zod", (req, _res, next) => {
  try {
    z.object({ name: z.string(), nested: z.object({ age: z.number() }) }).parse(req.body);
  } catch (err) {
    next(err);
  }
});
app.post("/json", (_req, res) => {
  res.send("unreachable");
});
app.get("/bad-request", (_req, _res, next) => next(new BadRequestException("Invalid input")));
app.get("/not-found", (_req, _res, next) => next(new NotFoundException()));
app.get("/unauthorized", (_req, _res, next) => next(new UnauthorizedException()));
app.get("/generic", (_req, _res, next) => next(new Error("Unexpected failure")));
app.get("/non-error", (_req, _res, next) => next("a string"));
app.use(errorHandler);

describe("errorHandler Middleware", () => {
  it("formats ZodErrors as 400 with dotted field paths", async () => {
    const res = await request(app).post("/zod").send({ nested: {} });

    expect(res.status).toBe(HTTPSTATUS.BAD_REQUEST);
    expect(res.body.message).toBe("Validation failed");
    expect(res.body.errorCode).toBe(ErrorCodeEnum.VALIDATION_ERROR);
    expect(res.body.errors.map((e: { field: string }) => e.field)).toEqual(["name", "nested.age"]);
  });

  it("returns 400 for malformed JSON bodies", async () => {
    const res = await request(app).post("/json").set("Content-Type", "application/json").send('{"invalid":');

    expect(res.status).toBe(HTTPSTATUS.BAD_REQUEST);
    expect(res.body).toEqual({
      message: "Invalid JSON format. Please check your request body.",
      errorCode: ErrorCodeEnum.VALIDATION_ERROR,
    });
  });

  it.each([
    ["/bad-request", 400, "Invalid input", ErrorCodeEnum.VALIDATION_ERROR],
    ["/not-found", 404, "Resource not found", ErrorCodeEnum.RESOURCE_NOT_FOUND],
    ["/unauthorized", 401, "Unauthorized Access", ErrorCodeEnum.ACCESS_UNAUTHORIZED],
  ])("maps AppError from %s to its status and code", async (path, status, message, errorCode) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(status);
    expect(res.body).toEqual({ message, errorCode });
  });

  it("returns 500 for unknown errors", async () => {
    const res = await request(app).get("/generic");

    expect(res.status).toBe(HTTPSTATUS.INTERNAL_SERVER_ERROR);
    expect(res.body).toEqual({ message: "Internal Server Error", error: "Unexpected failure" });
  });

  it("returns 500 with a fallback message for non-Error values", async () => {
    const res = await request(app).get("/non-error");

    expect(res.status).toBe(HTTPSTATUS.INTERNAL_SERVER_ERROR);
    expect(res.body.error).toBe("Unknown error occurred");
  });
});
