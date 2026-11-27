import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";

import { initialsOf } from "@/lib/format";
import {
  notification,
  message,
  room,
  roomMember,
  user,
  workspace,
  workspaceMember,
} from "@/lib/db/schemas";

import type { Member, Role, Workspace } from "../types";
import type { Db } from "./db";

/** Reads only. Every function takes the user id explicitly; none trusts the client. */

export type MyWorkspace = Workspace & { joinedAt: Date };

/** Workspaces the user belongs to (not archived), oldest membership first. */
export async function listUserWorkspaces(db: Db, userId: string): Promise<MyWorkspace[]> {
  const rows = await db
    .select({
      id: workspace.id,
      slug: workspace.slug,
      name: workspace.name,
      role: workspaceMember.role,
      joinedAt: workspaceMember.joinedAt,
      members: sql<number>`(select count(*)::int from ${workspaceMember} wm2 where wm2.workspace_id = ${workspace.id})`,
    })
    .from(workspaceMember)
    .innerJoin(workspace, eq(workspace.id, workspaceMember.workspaceId))
    .where(and(eq(workspaceMember.userId, userId), isNull(workspace.archivedAt)))
    .orderBy(asc(workspaceMember.joinedAt), asc(workspace.name));

  return rows.map((row) => ({ ...row, initials: initialsOf(row.name) }));
}

/** Picks the workspace from the saved preference, falling back to the first one. */
export function pickActiveWorkspace<T extends { slug: string }>(
  workspaces: T[],
  preferredSlug: string | undefined,
): T | null {
  return workspaces.find((w) => w.slug === preferredSlug) ?? workspaces[0] ?? null;
}

export async function listMembers(db: Db, workspaceId: string): Promise<Member[]> {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: workspaceMember.role,
    })
    .from(workspaceMember)
    .innerJoin(user, eq(user.id, workspaceMember.userId))
    .where(eq(workspaceMember.workspaceId, workspaceId))
    .orderBy(asc(workspaceMember.joinedAt));

  return rows.map((row) => ({ ...row, initials: initialsOf(row.name) }));
}

export async function countUnreadNotifications(db: Db, userId: string): Promise<number> {
  const [row] = await db
    .select({ unread: count() })
    .from(notification)
    .where(and(eq(notification.recipientId, userId), isNull(notification.readAt)));
  return Number(row?.unread ?? 0);
}

export async function getMembership(
  db: Db,
  workspaceId: string,
  userId: string,
): Promise<{ role: Role; joinedAt: Date } | null> {
  const [row] = await db
    .select({ role: workspaceMember.role, joinedAt: workspaceMember.joinedAt })
    .from(workspaceMember)
    .where(
      and(eq(workspaceMember.workspaceId, workspaceId), eq(workspaceMember.userId, userId)),
    )
    .limit(1);
  return row ?? null;
}

export type RoomSummary = {
  id: string;
  slug: string;
  name: string;
  topic: string | null;
  isPrivate: boolean;
  unread: number;
  memberCount: number;
  lastAuthor: string | null;
  lastMessage: string | null;
  lastAt: Date | null;
};

/**
 * Rooms the user can see in a workspace, with unread counts and the latest
 * message. Public rooms are visible to every member; private rooms only to
 * users with a `room_member` row. Archived rooms are hidden.
 *
 * Unread = messages from other people newer than the user's `lastReadAt`
 * (or newer than when they joined the workspace, if they never opened it).
 */
export async function listRooms(
  db: Db,
  args: { workspaceId: string; userId: string; memberJoinedAt: Date; workspaceMembers: number },
): Promise<RoomSummary[]> {
  const { workspaceId, userId, memberJoinedAt, workspaceMembers } = args;

  const rooms = await db
    .select({
      id: room.id,
      slug: room.slug,
      name: room.name,
      topic: room.topic,
      isPrivate: room.isPrivate,
      unread: sql<number>`(
        select count(*)::int from ${message}
        where ${message.roomId} = ${room.id}
          and ${message.deletedAt} is null
          and ${message.senderId} is distinct from ${userId}
          and ${message.createdAt} > coalesce(${roomMember.lastReadAt}, ${memberJoinedAt.toISOString()}::timestamptz)
      )`,
    })
    .from(room)
    .leftJoin(roomMember, and(eq(roomMember.roomId, room.id), eq(roomMember.userId, userId)))
    .where(
      and(
        eq(room.workspaceId, workspaceId),
        isNull(room.archivedAt),
        sql`(${room.isPrivate} = false or ${roomMember.userId} is not null)`,
      ),
    )
    .orderBy(asc(room.createdAt), asc(room.name));

  if (rooms.length === 0) return [];
  const ids = rooms.map((r) => r.id);

  const [latest, privateCounts] = await Promise.all([
    db
      .selectDistinctOn([message.roomId], {
        roomId: message.roomId,
        content: message.content,
        createdAt: message.createdAt,
        senderName: user.name,
      })
      .from(message)
      .leftJoin(user, eq(user.id, message.senderId))
      .where(and(inArray(message.roomId, ids), isNull(message.deletedAt)))
      .orderBy(message.roomId, desc(message.createdAt), desc(message.id)),
    db
      .select({ roomId: roomMember.roomId, n: count() })
      .from(roomMember)
      .where(inArray(roomMember.roomId, ids))
      .groupBy(roomMember.roomId),
  ]);

  const latestByRoom = new Map(latest.map((m) => [m.roomId, m]));
  const joinedByRoom = new Map(privateCounts.map((c) => [c.roomId, Number(c.n)]));

  return rooms.map((r) => {
    const last = latestByRoom.get(r.id);
    return {
      ...r,
      unread: Number(r.unread),
      memberCount: r.isPrivate ? (joinedByRoom.get(r.id) ?? 0) : workspaceMembers,
      lastAuthor: last ? (last.senderName?.split(/\s+/)[0] ?? "Deleted user") : null,
      lastMessage: last?.content ?? null,
      lastAt: last?.createdAt ?? null,
    };
  });
}

export type RoomDetail = {
  id: string;
  workspaceId: string;
  slug: string;
  name: string;
  topic: string | null;
  isPrivate: boolean;
  createdById: string | null;
};

/** A room by slug, only if the user is allowed to see it. */
export async function getRoomBySlug(
  db: Db,
  args: { workspaceId: string; userId: string; slug: string },
): Promise<RoomDetail | null> {
  const [row] = await db
    .select({
      id: room.id,
      workspaceId: room.workspaceId,
      slug: room.slug,
      name: room.name,
      topic: room.topic,
      isPrivate: room.isPrivate,
      createdById: room.createdById,
      isRoomMember: sql<boolean>`${roomMember.userId} is not null`,
    })
    .from(room)
    .innerJoin(
      workspaceMember,
      and(
        eq(workspaceMember.workspaceId, room.workspaceId),
        eq(workspaceMember.userId, args.userId),
      ),
    )
    .leftJoin(roomMember, and(eq(roomMember.roomId, room.id), eq(roomMember.userId, args.userId)))
    .where(
      and(eq(room.workspaceId, args.workspaceId), eq(room.slug, args.slug), isNull(room.archivedAt)),
    )
    .limit(1);

  if (!row || (row.isPrivate && !row.isRoomMember)) return null;
  const { isRoomMember, ...detail } = row;
  void isRoomMember;
  return detail;
}
