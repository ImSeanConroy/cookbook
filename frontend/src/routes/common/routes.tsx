import LandingPage from "@/pages/auth/landing-page";
import LoginPage from "@/pages/auth/login-page";
import RegisterPage from "@/pages/auth/register-page";
import ForgotPasswordPage from "@/pages/auth/forgot-password-page";

import RecipePage from "@/pages/app/recipe-page";

import { AUTH_ROUTES, PROTECTED_ROUTES } from "./route-paths";

export const authenticationRoutePaths = [
  { path: AUTH_ROUTES.LANDING, element: <LandingPage /> },
  { path: AUTH_ROUTES.LOGIN, element: <LoginPage /> },
  { path: AUTH_ROUTES.REGISTER, element: <RegisterPage /> },
  { path: AUTH_ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
];

export const protectedRoutePaths = [
  { path: PROTECTED_ROUTES.DASHBOARD, element: <RecipePage /> },
];
