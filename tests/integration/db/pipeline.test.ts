import { it } from "vitest";
import { measurePipeline } from "./pipeline.postgres.mjs";

it.each([25, 1000])(
  "paginates %i enquiries within the PostgreSQL query and response budgets",
  async (count) => {
    await measurePipeline(count);
  },
  240000,
);
