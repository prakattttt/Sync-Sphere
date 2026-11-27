"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { ZodType } from "zod";

import { db } from "@/lib/db";
import { ROUTES } from "@/lib/constants";
import { getSessionUser } from "@/lib/session";

import { ACTIVE_WORKSPACE_COOKIE } from "./constants";
import {
  createRoomSchema,
  createWorkspaceSchema,
  roomIdSchema,
  switchWorkspaceSchema,
  updateRoomSchema,
} from "./schemas";
import { ServiceError } from "./server/errors";
import * as mutations from "./server/mutations";
import { listUserWorkspaces } from "./server/queries";
import type { ActionResult } from "./types";

/**
 * Server Actions for workspaces and rooms.
 *
 * Every action: 1) takes the user from the session (never from the input),
 * 2) validates the input with zod, 3) calls a service that re-checks
 * permissions in the database, 4) returns a result instead of throwing for
 * expected problems, so the form can show the message.
 */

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
    return { ok: true, ...(await work(user.id, parsed.data)) };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { ok: false, message: error.message, field: error.field };
    }
    console.error("[workspace action]", error);
    return { ok: false, message: "Something went wrong on our side. Try again." };
  }
}

async function rememberWorkspace(slug: string) {
  (await cookies()).set(ACTIVE_WORKSPACE_COOKIE, slug, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
}

const refreshShell = () => revalidatePath(ROUTES.workspace, "layout");

export async function createWorkspaceAction(raw: unknown) {
  return run(createWorkspaceSchema, raw, async (userId, input) => {
    const created = await mutations.createWorkspace(db, userId, input);
    await rememberWorkspace(created.slug);
    refreshShell();
    return { slug: created.slug };
  });
}

/** Makes another of the user's workspaces the active one. */
export async function switchWorkspaceAction(raw: unknown) {
  return run(switchWorkspaceSchema, raw, async (userId, input) => {
    const mine = await listUserWorkspaces(db, userId);
    if (!mine.some((w) => w.slug === input.slug)) {
      throw new ServiceError("not_found", "Workspace not found.");
    }
    await rememberWorkspace(input.slug);
    refreshShell();
    return {};
  });
}

export async function createRoomAction(raw: unknown) {
  return run(createRoomSchema, raw, async (userId, input) => {
    const created = await mutations.createRoom(db, userId, input);
    refreshShell();
    return { slug: created.slug };
  });
}

export async function updateRoomAction(raw: unknown) {
  return run(updateRoomSchema, raw, async (userId, input) => {
    const updated = await mutations.updateRoom(db, userId, input);
    refreshShell();
    return { slug: updated.slug };
  });
}

export async function archiveRoomAction(raw: unknown) {
  return run(roomIdSchema, raw, async (userId, input) => {
    await mutations.archiveRoom(db, userId, input);
    refreshShell();
    return {};
  });
}

export async function markRoomReadAction(raw: unknown) {
  return run(roomIdSchema, raw, async (userId, input) => {
    await mutations.markRoomRead(db, userId, input);
    refreshShell();
    return {};
  });
}
