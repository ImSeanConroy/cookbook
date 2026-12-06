import "dotenv/config"
process.env.SECRET ??= "openapi-gen-secret";
process.env.POSTGRES_USER ??= "postgres";
process.env.POSTGRES_PASSWORD ??= "postgres";
process.env.POSTGRES_DB ??= "postgres";
process.env.POSTGRES_HOST ??= "localhost";
process.env.POSTGRES_PORT ??= "5432";

import fs from "node:fs";
import { OpenApiGeneratorV31 } from "@asteasolutions/zod-to-openapi";
import { registry } from "../lib/openapi";

// Schemas
import "../common/schema/recipe.schema";
import "../common/schema/meal-plan.schema";
import "../common/schema/recipe-log.schema";

//  Routes
import "../routes/bookmark.route";
import "../routes/meal-plan.route";
import "../routes/recipe-log.route";
import "../routes/recipe.route";
import "../routes/system.route";
import { config } from "../common/config/app.config";

const generator = new OpenApiGeneratorV31(registry.definitions);

const doc = generator.generateDocument({
  openapi: "3.1.0",
  info: {
    title: "Cookbook API",
    version: "1.0.0",
    description: "API documentation for the Cookbook application",
    contact: {
        name: "Sean Conroy",
    },
    license: {
        name: "MIT",
    },
  },
  servers: [
    {
      url: config.BASE_PATH || "/",
      description: `${config.NODE_ENV} server`,
    }
  ],
  tags: [
    {
      name: "Recipes",
      description: "Create, read, update, and delete recipes.",
    },
    {
      name: "Meal Plan",
      description: "Generate weekly meal plans from eligible recipes.",
    },
    {
      name: "System",
      description: "Health and operational endpoints.",
    },
    {
      name: "Bookmarks",
      description: "Create and delete recipe bookmarks.",
    },
    {
      name: "Cooking History",
      description: "Create, read and delete recipe logs.",
    },
  ]
});

fs.writeFileSync("./openapi.json", JSON.stringify(doc, null, 2));
console.log("Generated openapi.json");