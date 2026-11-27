import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import { db } from "@/lib/db";
import { formatRelative, initialsOf } from "@/lib/format";
import { requireUser } from "@/lib/session";

import { ACTIVE_WORKSPACE_COOKIE } from "../constants";
import type { CurrentUser, Member, Room, Role, Workspace } from "../types";
import {
  countUnreadNotifications,
  listMembers,
  listRooms,
  listUserWorkspaces,
  pickActiveWorkspace,
} from "./queries";

export type ShellData = {
  user: CurrentUser;
  workspaces: Workspace[];
  /** Null when the user has no workspace yet (show onboarding). */
  active: (Workspace & { role: Role }) | null;
  rooms: Room[];
  members: Member[];
  unreadNotifications: number;
};

/**
 * Everything the app shell and the pages need, loaded once per request
 * (React `cache` de-duplicates the layout's and the page's calls).
 * Redirects to /login when there is no session.
 */
export const getShellData = cache(async (): Promise<ShellData> => {
  const sessionUser = await requireUser();
  const user: CurrentUser = {
    ...sessionUser,
    initials: initialsOf(sessionUser.name),
  };

  const [mine, unreadNotifications] = await Promise.all([
    listUserWorkspaces(db, sessionUser.id),
    countUnreadNotifications(db, sessionUser.id),
  ]);
  const preferred = (await cookies()).get(ACTIVE_WORKSPACE_COOKIE)?.value;
  const activeRow = pickActiveWorkspace(mine, preferred);

  const workspaces: Workspace[] = mine.map(({ joinedAt, ...workspace }) => {
    void joinedAt;
    return workspace;
  });

  if (!activeRow) {
    return {
      user,
      workspaces,
      active: null,
      rooms: [],
      members: [],
      unreadNotifications,
    };
  }

  const [roomRows, members] = await Promise.all([
    listRooms(db, {
      workspaceId: activeRow.id,
      userId: sessionUser.id,
      memberJoinedAt: activeRow.joinedAt,
      workspaceMembers: activeRow.members,
    }),
    listMembers(db, activeRow.id),
  ]);

  const now = new Date();
  const rooms: Room[] = roomRows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    topic: r.topic,
    isPrivate: r.isPrivate,
    unread: r.unread,
    memberCount: r.memberCount,
    lastAuthor: r.lastAuthor,
    lastMessage: r.lastMessage,
    lastAt: r.lastAt ? formatRelative(r.lastAt, now) : null,
  }));

  const { joinedAt, ...active } = activeRow;
  void joinedAt;
  return { user, workspaces, active, rooms, members, unreadNotifications };
});
