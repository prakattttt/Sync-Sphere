"use server";

import { and, eq, isNotNull, isNull, or, sql } from "drizzle-orm";

import { getSession } from "@/features/auth/auth-session";
import { db } from "@/lib/db";
import { room, roomMember } from "@/lib/db/schemas/rooms";
import { workspaceMember } from "@/lib/db/schemas/workspaces";

import { roomInsertSchema } from "../schema";
import type { RoomInsert } from "../types";

export async function getMyRooms() {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const data = await db
      .select({
        id: room.id,
        workspaceId: room.workspaceId,
        name: room.name,
        slug: room.slug,
        topic: room.topic,
        isPrivate: room.isPrivate,
        archivedAt: room.archivedAt,
        memberCount: sql<number>`(
          SELECT COUNT(*)
          FROM ${roomMember} rm
          WHERE rm.room_id = ${room.id}
        )`.mapWith(Number),
      })
      .from(room)
      .innerJoin(
        workspaceMember,
        and(
          eq(workspaceMember.workspaceId, room.workspaceId),
          eq(workspaceMember.userId, session.user.id),
        ),
      )
      .leftJoin(
        roomMember,
        and(
          eq(roomMember.roomId, room.id),
          eq(roomMember.userId, session.user.id),
        ),
      )
      .where(
        and(
          isNull(room.archivedAt),
          or(eq(room.isPrivate, false), isNotNull(roomMember.userId)),
        ),
      );

    return { ok: true as const, data };
  } catch (error) {
    console.error("getMyRooms:", error);

    return {
      ok: false as const,
      message: "Unable to fetch rooms.",
    };
  }
}

// Create Room
export async function createRoom(input: RoomInsert) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const parsed = roomInsertSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false as const,
        message: "Invalid room data.",
      };
    }

    // Both inserts must succeed or fail together.
    const created = await db.transaction(async (tx) => {
      const [newRoom] = await tx
        .insert(room)
        .values({
          ...parsed.data,
          createdBy: session.user.id,
        })
        .returning({
          id: room.id,
          name: room.name,
          slug: room.slug,
        });

      await tx.insert(roomMember).values({
        roomId: newRoom.id,
        userId: session.user.id,
      });

      return newRoom;
    });

    return { ok: true as const, data: created };
  } catch (error) {
    console.error("createRoom:", error);

    return {
      ok: false as const,
      message: "Unable to create room.",
    };
  }
}
