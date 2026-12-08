import { query } from "../../src/common/config/database.config";
import * as BookmarkRepo from "../../src/repositories/bookmark.repository";
import { buildBookmark, RECIPE_ID, USER_ID } from "../helpers/fixtures";
import { getQueryCall } from "../helpers/sql";

vi.mock("../../src/common/config/database.config", () => ({ query: vi.fn() }));

const mockedQuery = vi.mocked(query);

describe("Bookmark Repository", () => {
  describe("create", () => {
    it("upserts the bookmark for the user and returns it", async () => {
      const bookmark = buildBookmark();
      mockedQuery.mockResolvedValue([bookmark]);

      await expect(BookmarkRepo.create(USER_ID, RECIPE_ID)).resolves.toBe(bookmark);

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("INSERT INTO bookmarks (user_id, recipe_id) VALUES ($1, $2)");
      expect(sql).toContain("ON CONFLICT (user_id, recipe_id) DO UPDATE");
      expect(params).toEqual([USER_ID, RECIPE_ID]);
    });
  });

  describe("findByUserAndRecipeId", () => {
    it("scopes the lookup to the user", async () => {
      const bookmark = buildBookmark();
      mockedQuery.mockResolvedValue([bookmark]);

      await expect(BookmarkRepo.findByUserAndRecipeId(USER_ID, RECIPE_ID)).resolves.toBe(bookmark);

      const { sql, params } = getQueryCall(mockedQuery);
      expect(sql).toContain("WHERE user_id = $1 AND recipe_id = $2");
      expect(params).toEqual([USER_ID, RECIPE_ID]);
    });

    it("returns null when not bookmarked", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(BookmarkRepo.findByUserAndRecipeId(USER_ID, RECIPE_ID)).resolves.toBeNull();
    });
  });

  describe("deleteByUserAndRecipeId", () => {
    it("deletes only the user's bookmark", async () => {
      mockedQuery.mockResolvedValue([{ id: "bookmark-1" }]);

      await expect(BookmarkRepo.deleteByUserAndRecipeId(USER_ID, RECIPE_ID)).resolves.toBeUndefined();

      expect(getQueryCall(mockedQuery)).toEqual({
        sql: "DELETE FROM bookmarks WHERE user_id = $1 AND recipe_id = $2 RETURNING id",
        params: [USER_ID, RECIPE_ID],
      });
    });

    it("does not throw when nothing was deleted", async () => {
      mockedQuery.mockResolvedValue([]);
      await expect(BookmarkRepo.deleteByUserAndRecipeId(USER_ID, RECIPE_ID)).resolves.toBeUndefined();
    });
  });
});
