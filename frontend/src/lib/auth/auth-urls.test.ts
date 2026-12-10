import { describe, expect, it } from "vitest";
import { toFrontendUrl } from "@/lib/auth/auth-urls";

describe("toFrontendUrl", () => {
  const origin = window.location.origin;

  it("resolves a path against the current frontend origin", () => {
    expect(toFrontendUrl("/reset-password")).toBe(`${origin}/reset-password`);
  });

  it("strips stray newlines and whitespace from the path", () => {
    expect(toFrontendUrl(" /login\n")).toBe(`${origin}/login`);
  });
});
