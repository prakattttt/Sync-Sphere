import { date, index, pgTable, text, uuid } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { taskStatus } from "./enums";
import { createdAt, pk, updatedAt } from "./helpers";
import { room } from "./rooms";
import { workspace } from "./workspaces";

export const task = pgTable(
  "task",
  {
    id: pk(),
    workspaceId: uuid("workspace_id")
      .notNull()
      .references(() => workspace.id, { onDelete: "cascade" }),
    roomId: uuid("room_id").references(() => room.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    status: taskStatus("status").notNull().default("todo"),
    assigneeId: text("assignee_id").references(() => user.id, {
      onDelete: "set null",
    }),
    createdById: text("created_by_id").references(() => user.id, {
      onDelete: "set null",
    }),
    dueDate: date("due_date", { mode: "string" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    index("task_workspace_status_idx").on(t.workspaceId, t.status),
    index("task_assignee_idx").on(t.assigneeId),
    index("task_room_idx").on(t.roomId),
  ],
);
