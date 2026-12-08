import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";
import { apiClient, getErrorMessage, request } from "@/lib/api-client";

const axiosError = (data?: unknown, message = "Request failed with status code 400") =>
  new AxiosError(message, "ERR_BAD_REQUEST", undefined, undefined, {
    status: 400,
    statusText: "Bad Request",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data,
  });

describe("apiClient", () => {
  it("targets the configured API base URL and sends credentials", () => {
    expect(apiClient.defaults.baseURL).toBe("http://localhost:9001/api");
    expect(apiClient.defaults.withCredentials).toBe(true);
  });
});

describe("getErrorMessage", () => {
  it("prefers the API's message field", () => {
    expect(getErrorMessage(axiosError({ message: "Recipe not found" }), "fallback")).toBe("Recipe not found");
  });

  it("falls back to the axios error message when the body has none", () => {
    expect(getErrorMessage(axiosError({}), "fallback")).toBe("Request failed with status code 400");
  });

  it("uses the fallback when the axios error has no message at all", () => {
    expect(getErrorMessage(axiosError(undefined, ""), "fallback")).toBe("fallback");
  });

  it("uses a plain Error's message", () => {
    expect(getErrorMessage(new Error("boom"), "fallback")).toBe("boom");
    expect(getErrorMessage(new Error(""), "fallback")).toBe("fallback");
  });

  it.each([null, undefined, "string", 42, { message: "not an Error" }])("uses the fallback for %j", (value) => {
    expect(getErrorMessage(value, "fallback")).toBe("fallback");
  });
});

describe("request", () => {
  it("resolves with the function's result", async () => {
    await expect(request(async () => 5, "fallback")).resolves.toBe(5);
  });

  it("rethrows failures as an Error with a user-facing message", async () => {
    const promise = request(async () => {
      throw axiosError({ message: "Validation failed" });
    }, "fallback");

    await expect(promise).rejects.toThrow(new Error("Validation failed"));
  });
});
