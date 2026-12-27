import {
  boolean,
  index,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { createdAt, pk, tstz, updatedAt } from "./helpers";
import { workspace } from "./workspaces";

export const room = pgTable(
  "room",
  {
    id: pk(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    topic: text("topic"),
    isPrivate: boolean("is_private").notNull().default(false),
    createdBy: text("created_by_id").references(() => user.id, {
      onDelete: "set null",
    }),
    archivedAt: tstz("archived_at"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex("room_workspace_slug_unique").on(t.workspaceId, t.slug),
    index("room_workspace_idx").on(t.workspaceId),
  ],
);

export const roomMember = pgTable(
  "room_member",
  {
    roomId: uuid("room_id")
      .notNull()
      .references(() => room.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinedAt: tstz("joined_at").notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.roomId, t.userId] }),
    index("room_member_user_idx").on(t.userId),
  ],
);
