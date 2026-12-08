import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BookmarkButton from "@/components/recipe/bookmark-button";
import * as RecipeApi from "@/lib/api/recipes";
import { RECIPE_ID } from "@/test/fixtures";
import { renderWithQueryClient } from "@/test/utils";

vi.mock("@/lib/api/recipes", () => ({ setBookmark: vi.fn() }));

const setBookmark = vi.mocked(RecipeApi.setBookmark);

describe("BookmarkButton", () => {
  it("reflects the initial state", () => {
    renderWithQueryClient(<BookmarkButton id={RECIPE_ID} bookmarked />);
    expect(screen.getByRole("button", { name: "Remove from favourites" })).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles optimistically and saves the bookmark", async () => {
    let resolve!: () => void;
    setBookmark.mockReturnValue(new Promise<void>((r) => (resolve = r)));
    renderWithQueryClient(<BookmarkButton id={RECIPE_ID} bookmarked={false} />);

    await userEvent.click(screen.getByRole("button", { name: "Add to favourites" }));

    const button = screen.getByRole("button", { name: "Remove from favourites" });
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toBeDisabled();
    expect(setBookmark).toHaveBeenCalledWith(RECIPE_ID, true);

    resolve();
    await waitFor(() => expect(button).toBeEnabled());
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("rolls back when saving fails", async () => {
    setBookmark.mockRejectedValue(new Error("Failed to update bookmark"));
    renderWithQueryClient(<BookmarkButton id={RECIPE_ID} bookmarked />);

    await userEvent.click(screen.getByRole("button", { name: "Remove from favourites" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Remove from favourites" })).toHaveAttribute("aria-pressed", "true")
    );
    expect(setBookmark).toHaveBeenCalledWith(RECIPE_ID, false);
  });

  it("does not trigger the parent card's click handler", async () => {
    setBookmark.mockResolvedValue(undefined);
    const onCardClick = vi.fn();
    renderWithQueryClient(
      <div onClick={onCardClick}>
        <BookmarkButton id={RECIPE_ID} bookmarked={false} />
      </div>
    );

    await userEvent.click(screen.getByRole("button"));

    expect(onCardClick).not.toHaveBeenCalled();
  });

  it("syncs when the bookmarked prop changes", () => {
    const { rerender } = renderWithQueryClient(<BookmarkButton id={RECIPE_ID} bookmarked={false} />);
    rerender(<BookmarkButton id={RECIPE_ID} bookmarked />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });
});
