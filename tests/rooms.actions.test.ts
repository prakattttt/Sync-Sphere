import { beforeEach, describe, expect, it, vi } from "vitest";

import * as drizzle from "drizzle-orm";

import { getSession } from "@/features/auth/auth-session";
import { getMyRooms } from "@/features/workspace/actions/rooms.actions";
import { db } from "@/lib/db";
import { room, roomMember } from "@/lib/db/schemas/rooms";
import { workspaceMember } from "@/lib/db/schemas/workspaces";

vi.mock("@/features/auth/auth-session", () => ({
  getSession: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn(),
  },
}));

vi.mock("drizzle-orm", async (importOriginal) => {
  const actual = await importOriginal<typeof import("drizzle-orm")>();

  return {
    ...actual,
    and: vi.fn(actual.and),
    eq: vi.fn(actual.eq),
    isNotNull: vi.fn(actual.isNotNull),
    isNull: vi.fn(actual.isNull),
    or: vi.fn(actual.or),
  };
});

const query = {
  from: vi.fn(),
  innerJoin: vi.fn(),
  leftJoin: vi.fn(),
  where: vi.fn(),
};

describe("getMyRooms", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    query.from.mockReturnValue(query);
    query.innerJoin.mockReturnValue(query);
    query.leftJoin.mockReturnValue(query);
    query.where.mockResolvedValue([]);

    vi.mocked(db.select).mockReturnValue(query as never);
  });

  it("requires authentication before querying rooms", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    await expect(getMyRooms()).resolves.toEqual({
      ok: false,
      message: "Authentication required.",
    });
    expect(db.select).not.toHaveBeenCalled();
  });

  it("queries non-archived rooms available to the user's workspaces", async () => {
    vi.mocked(getSession).mockResolvedValue({
      user: { id: "user-1" },
    } as Awaited<ReturnType<typeof getSession>>);

    await expect(getMyRooms()).resolves.toEqual({ ok: true, data: [] });

    expect(query.from).toHaveBeenCalledWith(room);
    expect(query.innerJoin).toHaveBeenCalledWith(
      workspaceMember,
      expect.anything(),
    );
    expect(query.leftJoin).toHaveBeenCalledWith(roomMember, expect.anything());
    expect(query.where).toHaveBeenCalledOnce();
    expect(drizzle.isNull).toHaveBeenCalledWith(room.archivedAt);
    expect(drizzle.eq).toHaveBeenCalledWith(room.isPrivate, false);
    expect(drizzle.isNotNull).toHaveBeenCalledWith(roomMember.userId);
    expect(drizzle.eq).toHaveBeenCalledWith(
      workspaceMember.userId,
      "user-1",
    );
    expect(drizzle.eq).toHaveBeenCalledWith(roomMember.userId, "user-1");
  });
});
