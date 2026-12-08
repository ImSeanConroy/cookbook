import type { NextFunction, Request, Response } from "express";
import { auth } from "../../src/lib/auth/auth";
import { requireAuth } from "../../src/middleware/auth.middleware";
import { UnauthorizedException } from "../../src/utils/app-error";

vi.mock("../../src/lib/auth/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}));

const getSession = vi.mocked(auth.api.getSession);

const run = async (headers: Record<string, string> = {}) => {
  const req = { headers } as unknown as Request;
  const res = { locals: {} } as Response;
  const next = vi.fn() as unknown as NextFunction & ReturnType<typeof vi.fn>;
  await requireAuth(req, res, next);
  return { res, next };
};

describe("requireAuth Middleware", () => {
  it("stores the session on res.locals and continues", async () => {
    const session = { user: { id: "user-1" }, session: { id: "s-1" } };
    getSession.mockResolvedValue(session as never);

    const { res, next } = await run({ cookie: "better-auth.session_token=abc" });

    expect(res.locals.session).toBe(session);
    expect(next).toHaveBeenCalledWith();
  });

  it("forwards the request headers to Better Auth", async () => {
    getSession.mockResolvedValue({ user: { id: "user-1" } } as never);

    await run({ cookie: "better-auth.session_token=abc" });

    const { headers } = getSession.mock.calls[0][0] as { headers: Headers };
    expect(headers.get("cookie")).toBe("better-auth.session_token=abc");
  });

  it("calls next with UnauthorizedException when there is no session", async () => {
    getSession.mockResolvedValue(null as never);

    const { res, next } = await run();

    expect(res.locals.session).toBeUndefined();
    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedException));
  });

  it("forwards errors thrown by Better Auth", async () => {
    const error = new Error("auth db down");
    getSession.mockRejectedValue(error);

    const { next } = await run();

    expect(next).toHaveBeenCalledWith(error);
  });
});
