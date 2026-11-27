"use server";

import { revalidatePath } from "next/cache";
import type { ZodType } from "zod";
import { z } from "zod";

import { db } from "@/lib/db";
import { ROUTES } from "@/lib/constants";
import { getSessionUser } from "@/lib/session";
import { ServiceError } from "@/features/workspace/server/errors";
import type { ActionResult } from "@/features/workspace/types";

import { taskFormSchema } from "./schemas";
import * as mutations from "./server/mutations";

const taskValuesSchema = taskFormSchema.extend({ workspaceId: z.uuid() });
const saveTaskSchema = taskValuesSchema.extend({ taskId: z.uuid() });
const taskStatusSchema = z.object({
  workspaceId: z.uuid(),
  taskId: z.uuid(),
  status: z.enum(["todo", "in_progress", "done"]),
});
const taskIdSchema = z.object({ workspaceId: z.uuid(), taskId: z.uuid() });

async function run<S, T extends object>(
  schema: ZodType<S>,
  raw: unknown,
  work: (userId: string, input: S) => Promise<T>,
): Promise<ActionResult<T>> {
  const user = await getSessionUser();
  if (!user) return { ok: false, message: "Your session has expired. Sign in again." };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      message: issue?.message ?? "Check the form and try again.",
      field: typeof issue?.path[0] === "string" ? issue.path[0] : undefined,
    };
  }

  try {
    const result = await work(user.id, parsed.data);
    revalidatePath(ROUTES.workspace, "layout");
    return { ok: true, ...result };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { ok: false, message: error.message, field: error.field };
    }
    console.error("[task action]", error);
    return { ok: false, message: "Something went wrong on our side. Try again." };
  }
}

function normalizeTaskValues(
  input: z.infer<typeof taskValuesSchema>,
): Parameters<typeof mutations.createTask>[2] {
  return {
    workspaceId: input.workspaceId,
    title: input.title,
    description: input.description,
    status: input.status,
    assigneeId: input.assigneeId || null,
    roomSlug: input.roomSlug || null,
    dueDate: input.dueDate || null,
  };
}

export async function createTaskAction(raw: unknown) {
  return run(taskValuesSchema, raw, async (userId, input) => {
    await mutations.createTask(db, userId, normalizeTaskValues(input));
    return {};
  });
}

export async function updateTaskAction(raw: unknown) {
  return run(saveTaskSchema, raw, async (userId, input) => {
    const { taskId, ...values } = input;
    await mutations.updateTask(db, userId, taskId, normalizeTaskValues(values));
    return {};
  });
}

export async function moveTaskAction(raw: unknown) {
  return run(taskStatusSchema, raw, async (userId, input) => {
    await mutations.setTaskStatus(db, userId, input.workspaceId, input.taskId, input.status);
    return {};
  });
}

export async function deleteTaskAction(raw: unknown) {
  return run(taskIdSchema, raw, async (userId, input) => {
    await mutations.deleteTask(db, userId, input.workspaceId, input.taskId);
    return {};
  });
}
