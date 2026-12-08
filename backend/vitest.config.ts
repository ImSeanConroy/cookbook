import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["test/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
    mockReset: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: [
        "src/index.ts",
        "src/data/**",
        "src/seeders/**",
        "src/scripts/**",
        "src/common/config/morgan.config.ts",
        "src/common/config/swagger.config.ts",
      ],
      reporter: ["text", "html", "lcov"],
    },
  },
});
