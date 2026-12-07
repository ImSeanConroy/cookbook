import { z } from "zod";
import { registry } from "../lib/openapi";
import {
  authSessionSchema,
  authUserSchema,
  sessionResponseSchema,
  signInEmailInputSchema,
  signOutResponseSchema,
  signUpEmailInputSchema,
} from "../common/schema/auth.schema";

const AUTH_BASE_PATH = "/api/auth";

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-up/email`,
  summary: "Register a new user with email and password",
  tags: ["Authentication"],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: signUpEmailInputSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "User registered successfully",
      content: {
        "application/json": {
          schema: z.object({
            user: authUserSchema,
            token: z.string().nullable().optional(),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-in/email`,
  summary: "Sign in with email and password",
  tags: ["Authentication"],
  request: {
    body: {
      required: true,
      content: {
        "application/json": {
          schema: signInEmailInputSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: "Signed in successfully",
      content: {
        "application/json": {
          schema: z.object({
            redirect: z.boolean().optional(),
            url: z.string().nullable().optional(),
            token: z.string(),
            user: authUserSchema,
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: "post",
  path: `${AUTH_BASE_PATH}/sign-out`,
  summary: "Sign out the current session",
  tags: ["Authentication"],
  responses: {
    200: {
      description: "Signed out successfully",
      content: {
        "application/json": {
          schema: signOutResponseSchema,
        },
      },
    },
  },
});

registry.registerPath({
  method: "get",
  path: `${AUTH_BASE_PATH}/get-session`,
  summary: "Get the current active session and user",
  tags: ["Authentication"],
  responses: {
    200: {
      description: "Current session (or null if unauthenticated)",
      content: {
        "application/json": {
          schema: sessionResponseSchema,
        },
      },
    },
  },
});