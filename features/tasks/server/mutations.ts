import { randomUUID } from "node:crypto";

import { and, eq, isNull, sql } from "drizzle-orm";

import { activity, room, roomMember, task, workspaceMember } from "@/lib/db/schemas";

import { atomic, type Db } from "@/features/workspace/server/db";
import { ServiceError } from "@/features/workspace/server/errors";
import { getMembership } from "@/features/workspace/server/queries";
import type { TaskStatus } from "../types";

type TaskValues = {
  workspaceId: string;
  title: string;
  description: string;
  status: TaskStatus;
  assigneeId: string | null;
  roomSlug: string | null;
  dueDate: string | null;
};

async function validateReferences(
  db: Db,
  userId: string,
  workspaceId: string,
  assigneeId: string | null,
  roomSlug: string | null,
) {
  if (assigneeId) {
    const [member] = await db
      .select({ userId: workspaceMember.userId })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.workspaceId, workspaceId),
          eq(workspaceMember.userId, assigneeId),
        ),
      )
      .limit(1);
    if (!member) {
      throw new ServiceError("invalid", "Choose a member of this workspace.", "assigneeId");
    }
  }

  if (!roomSlug) return null;
  const [selectedRoom] = await db
    .select({
      id: room.id,
      isPrivate: room.isPrivate,
      isRoomMember: sql<boolean>`${roomMember.userId} is not null`,
    })
    .from(room)
    .leftJoin(
      roomMember,
      and(eq(roomMember.roomId, room.id), eq(roomMember.userId, userId)),
    )
    .where(
      and(
        eq(room.workspaceId, workspaceId),
        eq(room.slug, roomSlug),
        isNull(room.archivedAt),
      ),
    )
    .limit(1);
  if (!selectedRoom || (selectedRoom.isPrivate && !selectedRoom.isRoomMember)) {
    throw new ServiceError("invalid", "Choose a room you can access.", "roomSlug");
  }
  return selectedRoom.id;
}

async function requireTaskAccess(db: Db, workspaceId: string, userId: string, taskId: string) {
  const membership = await getMembership(db, workspaceId, userId);
  if (!membership) throw new ServiceError("not_found", "Task not found.");

  const [existing] = await db
    .select({
      id: task.id,
      title: task.title,
      status: task.status,
      assigneeId: task.assigneeId,
    })
    .from(task)
    .where(and(eq(task.id, taskId), eq(task.workspaceId, workspaceId)))
    .limit(1);
  if (!existing) throw new ServiceError("not_found", "Task not found.");
  return existing;
}

export async function createTask(db: Db, userId: string, values: TaskValues) {
  const membership = await getMembership(db, values.workspaceId, userId);
  if (!membership) throw new ServiceError("not_found", "Workspace not found.");

  const roomId = await validateReferences(
    db,
    userId,
    values.workspaceId,
    values.assigneeId,
    values.roomSlug,
  );
  const id = randomUUID();

  await atomic(db, [
    db.insert(task).values({
      id,
      workspaceId: values.workspaceId,
      roomId,
      title: values.title,
      description: values.description,
      status: values.status,
      assigneeId: values.assigneeId,
      createdById: userId,
      dueDate: values.dueDate,
    }),
    db.insert(activity).values({
      id: randomUUID(),
      workspaceId: values.workspaceId,
      actorId: userId,
      action: "task.created",
      targetType: "task",
      targetId: id,
      targetLabel: values.title,
    }),
  ]);
}

export async function updateTask(
  db: Db,
  userId: string,
  taskId: string,
  values: TaskValues,
) {
  const existing = await requireTaskAccess(db, values.workspaceId, userId, taskId);
  const roomId = await validateReferences(
    db,
    userId,
    values.workspaceId,
    values.assigneeId,
    values.roomSlug,
  );

  const events: (typeof activity.$inferInsert)[] = [];
  if (existing.status !== values.status) {
    events.push({
      id: randomUUID(),
      workspaceId: values.workspaceId,
      actorId: userId,
      action: values.status === "done" ? "task.completed" : "task.status_changed",
      targetType: "task",
      targetId: taskId,
      targetLabel: values.title,
      metadata: { from: existing.status, to: values.status },
    });
  }
  if (existing.assigneeId !== values.assigneeId && values.assigneeId) {
    events.push({
      id: randomUUID(),
      workspaceId: values.workspaceId,
      actorId: userId,
      action: "task.assigned",
      targetType: "task",
      targetId: taskId,
      targetLabel: values.title,
      metadata: { assigneeId: values.assigneeId },
    });
  }

  await atomic(db, [
    db
      .update(task)
      .set({
        roomId,
        title: values.title,
        description: values.description,
        status: values.status,
        assigneeId: values.assigneeId,
        dueDate: values.dueDate,
      })
      .where(and(eq(task.id, taskId), eq(task.workspaceId, values.workspaceId))),
    ...events.map((event) => db.insert(activity).values(event)),
  ]);
}

export async function setTaskStatus(
  db: Db,
  userId: string,
  workspaceId: string,
  taskId: string,
  status: TaskStatus,
) {
  const existing = await requireTaskAccess(db, workspaceId, userId, taskId);
  if (existing.status === status) return;

  await atomic(db, [
    db
      .update(task)
      .set({ status })
      .where(and(eq(task.id, taskId), eq(task.workspaceId, workspaceId))),
    db.insert(activity).values({
      id: randomUUID(),
      workspaceId,
      actorId: userId,
      action: status === "done" ? "task.completed" : "task.status_changed",
      targetType: "task",
      targetId: taskId,
      targetLabel: existing.title,
      metadata: { from: existing.status, to: status },
    }),
  ]);
}

export async function deleteTask(
  db: Db,
  userId: string,
  workspaceId: string,
  taskId: string,
) {
  const existing = await requireTaskAccess(db, workspaceId, userId, taskId);
  await atomic(db, [
    db.insert(activity).values({
      id: randomUUID(),
      workspaceId,
      actorId: userId,
      action: "task.deleted",
      targetType: "task",
      targetId: taskId,
      targetLabel: existing.title,
    }),
    db
      .delete(task)
      .where(and(eq(task.id, taskId), eq(task.workspaceId, workspaceId))),
  ]);
}
