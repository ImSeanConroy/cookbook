import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { describe, expect, it, vi } from "vitest";
import LogEntryForm from "@/components/forms/log-entry-form";
import { useModal } from "@/context/modal-context";
import { useRecipeModal } from "@/context/recipe-modal-context";
import * as RecipeLogApi from "@/lib/api/recipe-logs";
import { buildRecipeLog, RECIPE_ID } from "@/test/fixtures";
import { renderWithQueryClient } from "@/test/utils";

vi.mock("@/lib/api/recipe-logs", () => ({ createRecipeLog: vi.fn(), updateRecipeLog: vi.fn() }));
vi.mock("@/context/modal-context", () => ({ useModal: vi.fn() }));
vi.mock("@/context/recipe-modal-context", () => ({ useRecipeModal: vi.fn() }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const api = vi.mocked(RecipeLogApi);
const onClose = vi.fn();

const setup = (
  props: Parameters<typeof LogEntryForm>[0] = {},
  { withRecipe = true } = {}
) => {
  vi.mocked(useModal).mockReturnValue({ onClose, onOpen: vi.fn(), type: null, isOpen: true, data: null });
  vi.mocked(useRecipeModal).mockReturnValue({ isOpen: true, data: { recipeId: withRecipe ? RECIPE_ID : undefined }, onOpen: vi.fn(), onClose: vi.fn() });
  return renderWithQueryClient(<LogEntryForm {...props} />);
};

describe("LogEntryForm", () => {
  it("creates a log with a trimmed note and closes", async () => {
    api.createRecipeLog.mockResolvedValue(buildRecipeLog());
    setup();

    await userEvent.type(screen.getByLabelText(/Notes/), "  Needed more garlic  ");
    await userEvent.click(screen.getByRole("button", { name: "Create Log Entry" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.createRecipeLog).toHaveBeenCalledWith(RECIPE_ID, { note: "Needed more garlic", cooking_result: "success" });
  });

  it("sends a blank note as null", async () => {
    api.createRecipeLog.mockResolvedValue(buildRecipeLog());
    setup();

    await userEvent.type(screen.getByLabelText(/Notes/), "   ");
    await userEvent.click(screen.getByRole("button", { name: "Create Log Entry" }));

    await waitFor(() => expect(api.createRecipeLog).toHaveBeenCalledWith(RECIPE_ID, { note: null, cooking_result: "success" }));
  });

  it("lets the user pick a cooking result", async () => {
    api.createRecipeLog.mockResolvedValue(buildRecipeLog());
    setup();

    await userEvent.click(screen.getByRole("combobox", { name: "Cooking result" }));
    await userEvent.click(await screen.findByRole("option", { name: "Burnt" }));
    await userEvent.click(screen.getByRole("button", { name: "Create Log Entry" }));

    await waitFor(() =>
      expect(api.createRecipeLog).toHaveBeenCalledWith(RECIPE_ID, expect.objectContaining({ cooking_result: "burnt" }))
    );
  });

  it("stays open so the user can retry when saving fails", async () => {
    api.createRecipeLog.mockRejectedValue(new Error("Couldn't create the log entry. Please try again."));
    setup();

    await userEvent.click(screen.getByRole("button", { name: "Create Log Entry" }));

    await waitFor(() => expect(api.createRecipeLog).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Create Log Entry" })).toBeEnabled();
  });

  it("refuses to submit without a recipe", async () => {
    setup({}, { withRecipe: false });

    await userEvent.click(screen.getByRole("button", { name: "Create Log Entry" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("No recipe selected."));
    expect(api.createRecipeLog).not.toHaveBeenCalled();
  });

  it("pre-fills and updates an existing log", async () => {
    api.updateRecipeLog.mockResolvedValue(buildRecipeLog());
    setup({ mode: "update", logId: "log-9", initialValues: { note: "Old note", cooking_result: "bland" } });

    const notes = screen.getByLabelText(/Notes/);
    expect(notes).toHaveValue("Old note");
    expect(screen.getByRole("combobox", { name: "Cooking result" })).toHaveTextContent("Bland");

    await userEvent.clear(notes);
    await userEvent.type(notes, "New note");
    await userEvent.click(screen.getByRole("button", { name: "Update Log Entry" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.updateRecipeLog).toHaveBeenCalledWith("log-9", { note: "New note", cooking_result: "bland" });
  });

  it("closes without saving", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
    expect(api.createRecipeLog).not.toHaveBeenCalled();
  });
});
