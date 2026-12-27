import {
  index,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { pk, createdAt, updatedAt, tstz } from "./helpers";
import { workspaceRole } from "./enums";

export const workspace = pgTable(
  "workspace",
  {
    id: pk(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("workspace_slug_unique").on(t.slug),
    index("workspace_owner_id_idx").on(t.ownerId),
    index("workspace_created_at_idx").on(t.createdAt),
  ],
);

export const workspaceMember = pgTable(
  "workspace_member",
  {
    id: pk(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: workspaceRole("role").notNull().default("member"),
    joinedAt: tstz("joined_at").notNull().defaultNow(),
  },
  (t) => [
    // A user can only be a member of a workspace once.
    uniqueIndex("workspace_member_unique").on(t.workspaceId, t.userId),
    index("workspace_member_user_idx").on(t.userId),
  ],
);
