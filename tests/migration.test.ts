import { readFile } from "node:fs/promises";
import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";

it("applies the simulation migration, enforces tenant keys and rejects duplicate receipts", async () => {
  const pg = new PGlite();
  try {
    await pg.exec(
      await readFile("packages/db/migrations/001_simulation.sql", "utf8"),
    );
    await expect(
      pg.exec(
        `insert into simulation_workspaces values ('a','{"company":{"id":"b"}}')`,
      ),
    ).rejects.toThrow();
    await pg.exec(
      `insert into simulation_workspaces values ('a','{"company":{"id":"a"}}')`,
    );
    const receipt =
      "insert into simulation_receipts values ('a','actor','key','request','{}',now())";
    await pg.exec(receipt);
    await expect(pg.exec(receipt)).rejects.toThrow();
    await expect(
      pg.exec(
        "insert into simulation_outbox(business_id,actor_id,request_key,kind) values ('b','actor','key','simulation.recorded')",
      ),
    ).rejects.toThrow();
  } finally {
    await pg.close();
  }
});
