export const AUTH_ROUTES = {
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
} as const;

export const PROTECTED_ROUTES = {
  DASHBOARD: "/",
} as const;

export const getContactDetailPath = (contactId: string) => `/contacts/${contactId}`
