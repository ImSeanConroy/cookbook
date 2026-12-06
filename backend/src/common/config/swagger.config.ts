import fs from "node:fs";
import path from "node:path";
import type { Express, Request, Response } from "express";
import swaggerUi from "swagger-ui-express";
import { config } from "./app.config";

export const SWAGGER_DOCS_PATH = `${config.BASE_PATH}/docs`;
export const SWAGGER_JSON_PATH = `${SWAGGER_DOCS_PATH}.json`;

const openApiPath = path.resolve(process.cwd(), "openapi.json");
const openApiSpec = JSON.parse(fs.readFileSync(openApiPath, "utf-8"));

export const registerSwagger = (app: Express): void => {
  if (config.NODE_ENV === "production") {
    return;
  }

  app.get(SWAGGER_JSON_PATH, (_req: Request, res: Response) => {
    res.status(200).json(openApiSpec);
  });

  app.use(
    SWAGGER_DOCS_PATH,
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      explorer: true,
      swaggerOptions: {
        url: SWAGGER_JSON_PATH,
      },
    })
  );
};