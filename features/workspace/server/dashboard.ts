import "server-only";

import { count, desc, eq } from "drizzle-orm";

import { activity, document, user, type ActivityAction } from "@/lib/db/schemas";
import { formatRelative, initialsOf } from "@/lib/format";
import { getDue, isDueSoon } from "@/features/tasks/lib/dates";
import { listWorkspaceTasks } from "@/features/tasks/server/queries";

import type { ActivityKind, WorkspaceDashboard } from "../types";
import type { Db } from "./db";

const ACTIVITY_COPY: Record<ActivityAction, { kind: ActivityKind; verb: string }> = {
  "workspace.created": { kind: "workspace", verb: "created workspace" },
  "member.joined": { kind: "member", verb: "joined the workspace" },
  "member.removed": { kind: "member", verb: "removed a member" },
  "room.created": { kind: "room", verb: "created room" },
  "room.archived": { kind: "room", verb: "archived room" },
  "task.created": { kind: "task", verb: "created task" },
  "task.assigned": { kind: "task", verb: "assigned task" },
  "task.status_changed": { kind: "task", verb: "moved task" },
  "task.completed": { kind: "task", verb: "completed task" },
  "task.deleted": { kind: "task", verb: "deleted task" },
  "document.created": { kind: "doc", verb: "created document" },
  "comment.created": { kind: "comment", verb: "commented on" },
};

export async function listWorkspaceDocuments(
  db: Db,
  workspaceId: string,
  limit?: number,
) {
  const query = db
    .select({
      id: document.id,
      title: document.title,
      updatedAt: document.updatedAt,
      editorId: user.id,
      editorName: user.name,
    })
    .from(document)
    .leftJoin(user, eq(user.id, document.updatedById))
    .where(eq(document.workspaceId, workspaceId))
    .orderBy(desc(document.updatedAt));
  const rows = limit === undefined ? await query : await query.limit(limit);
  const now = new Date();
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    updated: `Edited ${formatRelative(row.updatedAt, now)}`,
    editor:
      row.editorId && row.editorName
        ? {
            id: row.editorId,
            name: row.editorName,
            initials: initialsOf(row.editorName),
          }
        : null,
  }));
}

export async function listWorkspaceActivity(
  db: Db,
  workspaceId: string,
  limit?: number,
) {
  const query = db
    .select({
      id: activity.id,
      action: activity.action,
      targetLabel: activity.targetLabel,
      createdAt: activity.createdAt,
      actorName: user.name,
    })
    .from(activity)
    .leftJoin(user, eq(user.id, activity.actorId))
    .where(eq(activity.workspaceId, workspaceId))
    .orderBy(desc(activity.createdAt));
  const rows = limit === undefined ? await query : await query.limit(limit);
  const now = new Date();
  return rows.map((row) => {
    const presentation = ACTIVITY_COPY[row.action];
    const actor = row.actorName ?? "Former member";
    return {
      id: row.id,
      kind: presentation.kind,
      actor,
      actorInitials: initialsOf(actor),
      verb: presentation.verb,
      target: row.targetLabel,
      time: formatRelative(row.createdAt, now),
    };
  });
}

export async function getWorkspaceDashboard(
  db: Db,
  userId: string,
  workspaceId: string,
): Promise<WorkspaceDashboard> {
  const [tasks, [documentCountRow], documentRows, activityRows] = await Promise.all([
    listWorkspaceTasks(db, workspaceId),
    db
      .select({ total: count() })
      .from(document)
      .where(eq(document.workspaceId, workspaceId)),
    listWorkspaceDocuments(db, workspaceId, 4),
    listWorkspaceActivity(db, workspaceId, 6),
  ]);

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const openTasks = tasks.filter((task) => task.status !== "done");
  const assignedTasks = tasks.filter((task) => task.assigneeId === userId);

  return {
    myTasks: assignedTasks.map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status,
      room: task.roomSlug,
      due: getDue(task.dueDate, task.status, today)?.label ?? "No date",
      dueSoon: isDueSoon(task.dueDate, task.status, today),
    })),
    myDueSoon: assignedTasks.filter((task) =>
      isDueSoon(task.dueDate, task.status, today),
    ).length,
    taskSummary: {
      open: openTasks.length,
      inProgress: tasks.filter((task) => task.status === "in_progress").length,
      dueSoon: openTasks.filter((task) =>
        isDueSoon(task.dueDate, task.status, today),
      ).length,
    },
    documentCount: Number(documentCountRow?.total ?? 0),
    documents: documentRows,
    activity: activityRows,
  };
}
