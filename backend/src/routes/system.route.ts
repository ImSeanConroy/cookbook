import { Router, Request, Response } from "express";
import { z } from "zod";
import { registry } from "../lib/openapi";
import { logger } from "../common/config/logger.config";
import { asyncHandler } from "../middleware/async-handler.middleware";
import { HTTPSTATUS } from "../common/config/http.config";

const systemRoutes = Router();

const statusResponseSchema = registry.register(
  "StatusResponse",
  z.object({
    status: z.string(),
  })
);

registry.registerPath({
  method: "get",
  path: "/status",
  summary: "Health check",
  tags: ["System"],
  responses: {
    200: {
      description: "Service is healthy",
      content: {
        "application/json": {
          schema: statusResponseSchema,
        },
      },
    },
  },
});
systemRoutes.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    logger.debug("Health check endpoint called", {
      context: "Application",
    });
    return res.status(HTTPSTATUS.OK).json({ status: "ok" });
  })
);

export default systemRoutes;