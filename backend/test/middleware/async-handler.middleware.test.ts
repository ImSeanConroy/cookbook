import type { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../../src/middleware/async-handler.middleware";

describe("asyncHandler Middleware", () => {
  const req = {} as Request;
  const res = {} as Response;

  it("calls the controller with req, res and next", async () => {
    const next = vi.fn() as NextFunction;
    const controller = vi.fn().mockResolvedValue("ok");

    await asyncHandler(controller)(req, res, next);

    expect(controller).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  it("forwards rejected promises to next", async () => {
    const next = vi.fn() as NextFunction;
    const error = new Error("fail");

    await asyncHandler(vi.fn().mockRejectedValue(error))(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  it("forwards synchronous throws to next", async () => {
    const next = vi.fn() as NextFunction;
    const error = new Error("sync fail");

    await asyncHandler(async () => {
      throw error;
    })(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
