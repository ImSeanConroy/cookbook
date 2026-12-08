import { useMutation } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import { queryClient, recipeKeys, recipeLogKeys } from "@/lib/query-client";
import { createQueryWrapper } from "@/test/utils";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const runMutation = async (
  mutationFn: () => Promise<unknown>,
  meta?: { successMessage?: string; errorMessage?: string | false }
) => {
  const { result } = renderHook(() => useMutation({ mutationFn, meta }), {
    wrapper: createQueryWrapper(queryClient),
  });
  await act(async () => {
    await result.current.mutateAsync().catch(() => {});
  });
};

describe("queryClient mutation toasts", () => {
  it("shows the success message from meta", async () => {
    await runMutation(async () => "ok", { successMessage: "Recipe created" });
    expect(toast.success).toHaveBeenCalledWith("Recipe created");
  });

  it("shows no success toast without a message", async () => {
    await runMutation(async () => "ok");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("shows the error's message by default", async () => {
    await runMutation(async () => {
      throw new Error("Failed to create recipe");
    });
    expect(toast.error).toHaveBeenCalledWith("Failed to create recipe");
  });

  it("prefers meta.errorMessage over the error", async () => {
    await runMutation(
      async () => {
        throw new Error("raw");
      },
      { errorMessage: "Friendly message" }
    );
    expect(toast.error).toHaveBeenCalledWith("Friendly message");
  });

  it("suppresses the toast when errorMessage is false", async () => {
    await runMutation(
      async () => {
        throw new Error("raw");
      },
      { errorMessage: false }
    );
    expect(toast.error).not.toHaveBeenCalled();
  });
});

describe("query keys", () => {
  it("nests recipe keys under a common prefix so invalidation cascades", () => {
    expect(recipeKeys.lists()).toEqual(["recipes", "list"]);
    expect(recipeKeys.list({ page: 1 })).toEqual(["recipes", "list", { page: 1 }]);
    expect(recipeKeys.detail("r1")).toEqual(["recipes", "detail", "r1"]);
    expect(recipeKeys.list({}).slice(0, 1)).toEqual(recipeKeys.all);
  });

  it("scopes recipe log keys by recipe", () => {
    expect(recipeLogKeys.byRecipe("r1")).toEqual(["recipe-logs", "r1"]);
  });
});
