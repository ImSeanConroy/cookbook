import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { authClient } from "@/lib/auth/auth-client";
import AuthRoute from "@/routes/auth-route";
import ProtectedRoute from "@/routes/protected-route";
import { AUTH_ROUTES, PROTECTED_ROUTES } from "@/routes/common/route-paths";

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: { useSession: vi.fn() },
}));

const useSession = vi.mocked(authClient.useSession);

const mockSession = (state: { data: unknown; isPending: boolean }) =>
  useSession.mockReturnValue(state as ReturnType<typeof authClient.useSession>);

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AuthRoute />}>
          <Route path={AUTH_ROUTES.LANDING} element={<p>Landing page</p>} />
          <Route path={AUTH_ROUTES.LOGIN} element={<p>Login page</p>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path={PROTECTED_ROUTES.DASHBOARD} element={<p>Recipes page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

const signedIn = { data: { user: { id: "user-1" }, session: { id: "s-1" } }, isPending: false };
const signedOut = { data: null, isPending: false };

describe("ProtectedRoute", () => {
  it("renders the page for a signed-in user", () => {
    mockSession(signedIn);
    renderAt(PROTECTED_ROUTES.DASHBOARD);
    expect(screen.getByText("Recipes page")).toBeInTheDocument();
  });

  it("redirects signed-out users to the landing page", () => {
    mockSession(signedOut);
    renderAt(PROTECTED_ROUTES.DASHBOARD);
    expect(screen.getByText("Landing page")).toBeInTheDocument();
    expect(screen.queryByText("Recipes page")).not.toBeInTheDocument();
  });

  it("shows a spinner while the session loads", () => {
    mockSession({ data: null, isPending: true });
    renderAt(PROTECTED_ROUTES.DASHBOARD);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("Landing page")).not.toBeInTheDocument();
  });
});

describe("AuthRoute", () => {
  it("renders auth pages for signed-out users", () => {
    mockSession(signedOut);
    renderAt(AUTH_ROUTES.LOGIN);
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("sends signed-in users to their recipes", () => {
    mockSession(signedIn);
    renderAt(AUTH_ROUTES.LOGIN);
    expect(screen.getByText("Recipes page")).toBeInTheDocument();
  });
});
