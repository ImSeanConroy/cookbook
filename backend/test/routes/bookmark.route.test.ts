import request from "supertest";
import router from "../../src/routes/bookmark.route";
import * as BookmarkService from "../../src/services/bookmark.service";
import { NotFoundException } from "../../src/utils/app-error";
import { createTestApp } from "../helpers/app";
import { buildBookmark, RECIPE_ID, USER_ID } from "../helpers/fixtures";
import { rejectNextRequest } from "../helpers/mock-auth";

vi.mock("../../src/middleware/auth.middleware", () => import("../helpers/mock-auth"));
vi.mock("../../src/services/bookmark.service", () => ({
  createBookmarkService: vi.fn(),
  deleteBookmarkService: vi.fn(),
}));

const service = vi.mocked(BookmarkService);
const app = createTestApp("/api/bookmark", router);

describe("Bookmark Routes", () => {
  it("POST /:id bookmarks the recipe for the session user", async () => {
    service.createBookmarkService.mockResolvedValue(buildBookmark());

    const res = await request(app).post(`/api/bookmark/${RECIPE_ID}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Bookmark created successfully");
    expect(res.body.bookmark).toMatchObject({ user_id: USER_ID, recipe_id: RECIPE_ID });
    expect(service.createBookmarkService).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
  });

  it("DELETE /:id removes the bookmark", async () => {
    service.deleteBookmarkService.mockResolvedValue(undefined);

    const res = await request(app).delete(`/api/bookmark/${RECIPE_ID}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: "Bookmark deleted successfully" });
    expect(service.deleteBookmarkService).toHaveBeenCalledWith(USER_ID, RECIPE_ID);
  });

  it("DELETE /:id returns 404 when there is no bookmark", async () => {
    service.deleteBookmarkService.mockRejectedValue(new NotFoundException("Bookmark not found"));

    const res = await request(app).delete(`/api/bookmark/${RECIPE_ID}`);

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Bookmark not found");
  });

  it.each(["post", "delete"] as const)("%s returns 401 without a session", async (method) => {
    rejectNextRequest();

    await request(app)[method](`/api/bookmark/${RECIPE_ID}`).expect(401);

    expect(service.createBookmarkService).not.toHaveBeenCalled();
    expect(service.deleteBookmarkService).not.toHaveBeenCalled();
  });
});
