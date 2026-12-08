const { poolQuery, poolOptions } = vi.hoisted(() => ({
  poolQuery: vi.fn(),
  poolOptions: [] as unknown[],
}));

vi.mock("pg", () => ({
  default: {
    // Plain class (not vi.fn) so mockReset can't wipe the construction record.
    Pool: class {
      query = poolQuery;
      constructor(options: unknown) {
        poolOptions.push(options);
      }
    },
  },
}));

import { query } from "../../src/common/config/database.config";

describe("database config", () => {
  it("creates the pool from POSTGRES_* env vars", () => {
    expect(poolOptions).toEqual([{
      user: "testuser",
      host: "localhost",
      database: "testdb",
      password: "testpass",
      port: 5432,
    }]);
  });

  it("query() passes SQL and params through and camelCases the rows", async () => {
    poolQuery.mockResolvedValue({ rows: [{ recipe_id: "r1", cooking_result: "success" }] });

    const rows = await query("SELECT * FROM recipe_logs WHERE id = $1", ["x"]);

    expect(poolQuery).toHaveBeenCalledWith("SELECT * FROM recipe_logs WHERE id = $1", ["x"]);
    expect(rows).toEqual([{ recipeId: "r1", cookingResult: "success" }]);
  });

  it("query() propagates database errors", async () => {
    poolQuery.mockRejectedValue(new Error("connection refused"));
    await expect(query("SELECT 1")).rejects.toThrow("connection refused");
  });
});
