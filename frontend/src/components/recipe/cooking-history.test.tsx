import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CookingHistory from "@/components/recipe/cooking-history";
import { useModal } from "@/context/modal-context";
import { useRecipeModal } from "@/context/recipe-modal-context";
import * as RecipeLogApi from "@/lib/api/recipe-logs";
import { buildRecipeLog, RECIPE_ID } from "@/test/fixtures";
import { renderWithQueryClient } from "@/test/utils";

vi.mock("@/lib/api/recipe-logs", () => ({ fetchRecipeLogs: vi.fn() }));
vi.mock("@/context/modal-context", () => ({ useModal: vi.fn() }));
vi.mock("@/context/recipe-modal-context", () => ({ useRecipeModal: vi.fn() }));

const fetchRecipeLogs = vi.mocked(RecipeLogApi.fetchRecipeLogs);
const onOpen = vi.fn();

const setup = ({ isOpen = true } = {}) => {
  vi.mocked(useModal).mockReturnValue({ onOpen, onClose: vi.fn(), type: null, isOpen: false, data: null });
  vi.mocked(useRecipeModal).mockReturnValue({
    isOpen,
    data: { recipeId: RECIPE_ID },
    onOpen: vi.fn(),
    onClose: vi.fn(),
  });
  return renderWithQueryClient(<CookingHistory />);
};

describe("CookingHistory", () => {
  it("shows a loading state while fetching", () => {
    fetchRecipeLogs.mockReturnValue(new Promise(() => {}));
    setup();
    expect(screen.getByText("Loading cooking history...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add log entry" })).toBeDisabled();
  });

  it("shows an empty state when there are no logs", async () => {
    fetchRecipeLogs.mockResolvedValue([]);
    setup();
    expect(await screen.findByText("No cooking history")).toBeInTheDocument();
  });

  it("shows the error message when loading fails", async () => {
    fetchRecipeLogs.mockRejectedValue(new Error("Couldn't load cooking history. Please try again."));
    setup();
    expect(await screen.findByText("Failed to load cooking history")).toBeInTheDocument();
    expect(screen.getByText("Couldn't load cooking history. Please try again.")).toBeInTheDocument();
  });

  it("lists each log with its result label, note and date", async () => {
    fetchRecipeLogs.mockResolvedValue([
      buildRecipeLog({ id: "a", cookingResult: "too_salty", note: "Use less salt" }),
      buildRecipeLog({ id: "b", cookingResult: "perfect", note: null, createdAt: "2026-02-03T10:00:00Z" }),
    ]);
    setup();

    expect(await screen.findByText("Too salty")).toBeInTheDocument();
    expect(screen.getByText("Use less salt")).toBeInTheDocument();
    expect(screen.getByText("Perfect")).toBeInTheDocument();
    expect(screen.getByText("No notes added.")).toBeInTheDocument();
    expect(screen.getByText("3 Feb 2026")).toBeInTheDocument();
  });

  it("opens the create modal", async () => {
    fetchRecipeLogs.mockResolvedValue([]);
    setup();

    await userEvent.click(await screen.findByRole("button", { name: "Add log entry" }));

    expect(onOpen).toHaveBeenCalledWith("createLogEntry");
  });

  it.each([
    ["Edit", "editLogEntry"],
    ["Delete", "deleteLogEntry"],
  ])("opens the %s modal for a log from its menu", async (label, modal) => {
    const log = buildRecipeLog();
    fetchRecipeLogs.mockResolvedValue([log]);
    setup();

    await userEvent.click(await screen.findByRole("button", { name: "Open menu" }));
    await userEvent.click(within(await screen.findByRole("menu")).getByRole("menuitem", { name: label }));

    expect(onOpen).toHaveBeenCalledWith(modal, { logEntry: log });
  });

  it("does not fetch while the recipe modal is closed", () => {
    setup({ isOpen: false });
    expect(fetchRecipeLogs).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Add log entry" })).toBeDisabled();
  });
});
