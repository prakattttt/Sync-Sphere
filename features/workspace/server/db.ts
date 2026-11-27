import type { BatchItem } from "drizzle-orm/batch";
import type { PgDatabase } from "drizzle-orm/pg-core";

import type * as schema from "@/lib/db/schemas";

/** Any Drizzle Postgres database (neon-http in the app, PGlite in tests). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<any, typeof schema>;

/**
 * Runs several writes as one atomic unit.
 *
 * `neon-http` has no interactive transactions, but `db.batch()` sends all the
 * statements in a single request and runs them in one transaction. Drivers
 * without `batch` (the PGlite test database) just run them in order.
 */
export async function atomic(db: Db, queries: BatchItem<"pg">[]): Promise<void> {
  const withBatch = db as unknown as {
    batch?: (queries: BatchItem<"pg">[]) => Promise<unknown>;
  };
  if (typeof withBatch.batch === "function") {
    await withBatch.batch(queries);
    return;
  }
  for (const query of queries) await query;
}
