import { randomUUID } from "node:crypto";

import { and, eq, like, sql } from "drizzle-orm";

import {
  activity,
  room,
  roomMember,
  workspace,
  workspaceMember,
} from "@/lib/db/schemas";

import { atomic, type Db } from "./db";
import { isUniqueViolation, ServiceError } from "./errors";
import { canManageRoom, canRenameWorkspace } from "./permissions";
import { getMembership } from "./queries";
import { slugify, uniqueSlug } from "./slug";

/**
 * Writes. Each one re-checks authorization from the database; the caller
 * passes the user id from the session, never from the browser.
 */

const NOT_A_MEMBER = "You're not a member of this workspace.";

// ---------- workspaces ----------

export async function createWorkspace(
  db: Db,
  userId: string,
  input: { name: string },
): Promise<{ id: string; slug: string }> {
  const name = input.name.trim();
  const base = slugify(name) || "workspace";

  // A few attempts: two people can pick the same name at the same moment.
  for (let attempt = 0; attempt < 4; attempt++) {
    const taken = await db
      .select({ slug: workspace.slug })
      .from(workspace)
      .where(like(workspace.slug, `${base}%`));
    const takenSet = new Set(taken.map((row) => row.slug));
    const slug =
      attempt < 2
        ? uniqueSlug(base, takenSet)
        : `${base}-${Math.random().toString(36).slice(2, 7)}`;

    const workspaceId = randomUUID();
    const generalId = randomUUID();

    try {
      // One atomic unit: a workspace never exists without its owner and #general.
      await atomic(db, [
        db.insert(workspace).values({ id: workspaceId, name, slug, ownerId: userId }),
        db
          .insert(workspaceMember)
          .values({ workspaceId, userId, role: "owner" }),
        db.insert(room).values({
          id: generalId,
          workspaceId,
          name: "general",
          slug: "general",
          topic: "Announcements and anything that doesn't fit elsewhere.",
          createdById: userId,
        }),
        db.insert(roomMember).values({ roomId: generalId, userId }),
        db.insert(activity).values({
          workspaceId,
          actorId: userId,
          action: "workspace.created",
          targetType: "workspace",
          targetId: workspaceId,
          targetLabel: name,
        }),
      ]);
      return { id: workspaceId, slug };
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new ServiceError("conflict", "Couldn't pick a free URL for this workspace. Try another name.", "name");
}

export async function renameWorkspace(
  db: Db,
  userId: string,
  input: { workspaceId: string; name: string },
): Promise<void> {
  const membership = await getMembership(db, input.workspaceId, userId);
  if (!membership) throw new ServiceError("not_found", "Workspace not found.");
  if (!canRenameWorkspace(membership.role)) {
    throw new ServiceError("forbidden", "Only owners and admins can rename a workspace.");
  }
  await db
    .update(workspace)
    .set({ name: input.name.trim() })
    .where(eq(workspace.id, input.workspaceId));
}

// ---------- rooms ----------

export async function createRoom(
  db: Db,
  userId: string,
  input: { workspaceId: string; name: string; topic?: string | null; isPrivate?: boolean },
): Promise<{ id: string; slug: string }> {
  const membership = await getMembership(db, input.workspaceId, userId);
  if (!membership) throw new ServiceError("forbidden", NOT_A_MEMBER);

  // Room names are slug-shaped ("backend-development"), so name === slug.
  const slug = slugify(input.name);
  if (!slug) throw new ServiceError("invalid", "Use letters or numbers in the room name.", "name");

  const roomId = randomUUID();
  try {
    await atomic(db, [
      db.insert(room).values({
        id: roomId,
        workspaceId: input.workspaceId,
        name: slug,
        slug,
        topic: input.topic?.trim() || null,
        isPrivate: input.isPrivate ?? false,
        createdById: userId,
      }),
      db.insert(roomMember).values({ roomId, userId }),
      db.insert(activity).values({
        workspaceId: input.workspaceId,
        actorId: userId,
        action: "room.created",
        targetType: "room",
        targetId: roomId,
        targetLabel: `#${slug}`,
      }),
    ]);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ServiceError("conflict", `A room named #${slug} already exists.`, "name");
    }
    throw error;
  }
  return { id: roomId, slug };
}

/** Loads a live room plus the caller's role, or throws not_found. */
async function loadVisibleRoom(db: Db, userId: string, roomId: string) {
  const [row] = await db
    .select({
      id: room.id,
      workspaceId: room.workspaceId,
      slug: room.slug,
      createdById: room.createdById,
      isPrivate: room.isPrivate,
      role: workspaceMember.role,
      isRoomMember: sql<boolean>`${roomMember.userId} is not null`,
    })
    .from(room)
    .innerJoin(
      workspaceMember,
      and(eq(workspaceMember.workspaceId, room.workspaceId), eq(workspaceMember.userId, userId)),
    )
    .leftJoin(roomMember, and(eq(roomMember.roomId, room.id), eq(roomMember.userId, userId)))
    .where(and(eq(room.id, roomId), sql`${room.archivedAt} is null`))
    .limit(1);

  // Not a member, or a private room you're not in: look the same as "missing".
  if (!row || (row.isPrivate && !row.isRoomMember)) {
    throw new ServiceError("not_found", "Room not found.");
  }
  return row;
}

export async function updateRoom(
  db: Db,
  userId: string,
  input: { roomId: string; name: string; topic?: string | null },
): Promise<{ slug: string }> {
  const current = await loadVisibleRoom(db, userId, input.roomId);
  if (!canManageRoom(current.role, current.createdById === userId)) {
    throw new ServiceError("forbidden", "Only the room's creator, admins and owners can edit it.");
  }

  const slug = slugify(input.name);
  if (!slug) throw new ServiceError("invalid", "Use letters or numbers in the room name.", "name");

  try {
    await db
      .update(room)
      .set({ name: slug, slug, topic: input.topic?.trim() || null })
      .where(eq(room.id, input.roomId));
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ServiceError("conflict", `A room named #${slug} already exists.`, "name");
    }
    throw error;
  }
  return { slug };
}

export async function archiveRoom(db: Db, userId: string, input: { roomId: string }): Promise<void> {
  const current = await loadVisibleRoom(db, userId, input.roomId);
  if (!canManageRoom(current.role, current.createdById === userId)) {
    throw new ServiceError("forbidden", "Only the room's creator, admins and owners can archive it.");
  }

  const [target] = await db
    .select({ name: room.name })
    .from(room)
    .where(eq(room.id, input.roomId))
    .limit(1);

  await atomic(db, [
    db.update(room).set({ archivedAt: new Date() }).where(eq(room.id, input.roomId)),
    db.insert(activity).values({
      workspaceId: current.workspaceId,
      actorId: userId,
      action: "room.archived",
      targetType: "room",
      targetId: input.roomId,
      targetLabel: `#${target?.name ?? current.slug}`,
    }),
  ]);
}

/**
 * Marks a room as read up to now. Also "joins" a public room the first time
 * (creates the `room_member` row). Idempotent.
 */
export async function markRoomRead(db: Db, userId: string, input: { roomId: string }): Promise<void> {
  await loadVisibleRoom(db, userId, input.roomId); // access check only
  await db
    .insert(roomMember)
    .values({ roomId: input.roomId, userId })
    .onConflictDoUpdate({
      target: [roomMember.roomId, roomMember.userId],
      set: { lastReadAt: sql`now()` },
    });
}
