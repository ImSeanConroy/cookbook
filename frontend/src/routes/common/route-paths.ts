export const AUTH_ROUTES = {
  LANDING: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/recipes",
  NOT_IMPLEMENTED: "/not-implemented",
} as const;

export const getContactDetailPath = (contactId: string) => `/contacts/${contactId}`