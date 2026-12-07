import { z } from "zod";
import { registry } from "../../lib/openapi";

export const authUserSchema = registry.register(
  "AuthUser",
  z.object({
    id: z.string(),
    email: z.email(),
    name: z.string(),
    image: z.string().nullable().optional(),
    emailVerified: z.boolean(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    onboarded: z.boolean(),
  })
);

export const authSessionSchema = registry.register(
  "AuthSession",
  z.object({
    id: z.string(),
    userId: z.string(),
    expiresAt: z.iso.datetime(),
    token: z.string(),
    ipAddress: z.string().nullable().optional(),
    userAgent: z.string().nullable().optional(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
);

export const signUpEmailInputSchema = registry.register(
  "SignUpEmailInput",
  z.object({
    name: z.string().trim().min(1),
    email: z.email(),
    password: z.string().min(8),
    image: z.url().optional(),
    callbackURL: z.string().optional(),
  })
);

export const signInEmailInputSchema = registry.register(
  "SignInEmailInput",
  z.object({
    email: z.email(),
    password: z.string().min(1),
    rememberMe: z.boolean().optional(),
    callbackURL: z.string().optional(),
  })
);

export const sessionResponseSchema = registry.register(
  "SessionResponse",
  z
    .object({
      user: authUserSchema,
      session: authSessionSchema,
    })
    .nullable()
);

export const signOutResponseSchema = registry.register(
  "SignOutResponse",
  z.object({
    success: z.boolean(),
  })
);