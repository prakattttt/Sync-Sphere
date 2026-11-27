import "server-only";

import { desc, eq } from "drizzle-orm";

import { room, task } from "@/lib/db/schemas";

import type { TaskItem } from "../types";
import type { Db } from "@/features/workspace/server/db";

export async function listWorkspaceTasks(
  db: Db,
  workspaceId: string,
): Promise<TaskItem[]> {
  const rows = await db
    .select({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      assigneeId: task.assigneeId,
      roomSlug: room.slug,
      dueDate: task.dueDate,
    })
    .from(task)
    .leftJoin(room, eq(room.id, task.roomId))
    .where(eq(task.workspaceId, workspaceId))
    .orderBy(desc(task.updatedAt), desc(task.createdAt));

  return rows.map((row) => ({ ...row, roomSlug: row.roomSlug ?? null }));
}
