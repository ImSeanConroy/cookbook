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
import "../common/schema/auth.schema";

//  Routes
import "../routes/bookmark.route";
import "../routes/meal-plan.route";
import "../routes/recipe-log.route";
import "../routes/recipe.route";
import "../routes/system.route";
import "../routes/auth.route"


import { config } from "../common/config/app.config";

const generator = new OpenApiGeneratorV31(registry.definitions);

const doc = generator.generateDocument({
  openapi: "3.1.0",
  info: {
    title: "Cookbook API",
    version: "1.0.0",
    description: "API documentation for the Cookbook application, covering recipes, weekly meal planning, bookmarks, cooking history logs, health checks, and Better Auth authentication.",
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
      description: "Create, list, retrieve, update, and delete recipes with filtering and pagination.",
    },
    {
      name: "Meal Plan",
      description: "Generate weekly meal plans from eligible recipes using dietary, cuisine, cook time, and portion filters.",
    },
    {
      name: "System",
      description: "Service health and operational status endpoints.",
    },
    {
      name: "Bookmarks",
      description: "Create and delete recipe bookmarks for the authenticated user.",
    },
    {
      name: "Cooking History",
      description: "Create, retrieve, and delete cooking history logs, ratings, and notes.",
    },
    {
      name: "Authentication",
      description: "Better Auth routes for email registration, email login, session retrieval, and logout.",
    },
  ]
});

fs.writeFileSync("./openapi.json", JSON.stringify(doc, null, 2));
console.log("Generated openapi.json");