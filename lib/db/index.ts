import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schemas/auth";

export const db = drizzle(process.env.DATABASE_URL!, {
    schema
});
