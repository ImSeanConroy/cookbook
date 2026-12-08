import * as BookmarkRepo from "../../src/repositories/bookmark.repository";
import { createBookmarkService, deleteBookmarkService } from "../../src/services/bookmark.service";
import { NotFoundException } from "../../src/utils/app-error";
import { buildBookmark, RECIPE_ID, USER_ID } from "../helpers/fixtures";

vi.mock("../../src/repositories/bookmark.repository", () => ({
  create: vi.fn(),
  findByUserAndRecipeId: vi.fn(),
  deleteByUserAndRecipeId: vi.fn(),
}));

const bookmarkRepo = vi.mocked(BookmarkRepo);

describe("Bookmark Service", () => {
  describe("createBookmarkService", () => {
    it("creates and returns the bookmark", async () => {
      const bookmark = buildBookmark();
      bookmarkRepo.create.mockResolvedValue(bookmark);

      await expect(createBookmarkService(USER_ID, RECIPE_ID)).resolves.toBe(bookmark);
      expect(bookmarkRepo.create).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    });
  });

  describe("deleteBookmarkService", () => {
    it("deletes an existing bookmark", async () => {
      bookmarkRepo.findByUserAndRecipeId.mockResolvedValue(buildBookmark());

      await deleteBookmarkService(USER_ID, RECIPE_ID);

      expect(bookmarkRepo.deleteByUserAndRecipeId).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
    });

    it("throws NotFoundException when the user has no such bookmark", async () => {
      bookmarkRepo.findByUserAndRecipeId.mockResolvedValue(null);

      await expect(deleteBookmarkService(USER_ID, RECIPE_ID)).rejects.toThrow(NotFoundException);
      expect(bookmarkRepo.deleteByUserAndRecipeId).not.toHaveBeenCalled();
    });
  });
});
