import type { NextFunction, Request, Response } from "express";
import { vi } from "vitest";
import { UnauthorizedException } from "../../src/utils/app-error";
import { USER_ID } from "./fixtures";

export const requireAuth = vi.fn(
  (_req: Request, res: Response, next: NextFunction) => {
    res.locals.session = {
      user: { id: USER_ID },
      session: { id: "session-1", userId: USER_ID },
    };
    next();
  }
);

export const rejectNextRequest = () =>
  requireAuth.mockImplementationOnce((_req, _res, next) =>
    next(new UnauthorizedException("Authentication required"))
  );
