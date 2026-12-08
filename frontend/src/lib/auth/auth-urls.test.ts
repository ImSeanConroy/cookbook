import { describe, expect, it } from "vitest";
import { toFrontendUrl } from "@/lib/auth/auth-urls";

describe("toFrontendUrl", () => {
  it("resolves a path against the frontend URL", () => {
    expect(toFrontendUrl("/reset-password")).toBe("http://localhost:5173/reset-password");
  });

  it("strips stray newlines and whitespace from the path", () => {
    expect(toFrontendUrl(" /login\n")).toBe("http://localhost:5173/login");
  });
});
