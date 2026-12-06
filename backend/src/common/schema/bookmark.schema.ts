import { z } from "zod";
import { registry } from "../../lib/openapi";

export const bookmarkSchema = registry.register(
  "Bookmark",
  z.object({
    id: z.string(),
    user_id: z.string(),
    recipe_id: z.string(),
    created_at: z.iso.datetime(),
  })
);