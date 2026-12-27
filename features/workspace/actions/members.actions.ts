"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { getSession } from "@/features/auth/auth-session";
import { db } from "@/lib/db";
import { workspaceMember } from "@/lib/db/schemas/workspaces";
import { user } from "@/lib/db/schemas/auth";

// Shared authorization helper
async function getMembership(workspaceId: string, userId: string) {
  const [membership] = await db
    .select({
      id: workspaceMember.id,
      role: workspaceMember.role,
    })
    .from(workspaceMember)
    .where(
      and(
        eq(workspaceMember.workspaceId, workspaceId),
        eq(workspaceMember.userId, userId),
      ),
    )
    .limit(1);

  return membership;
}

// Get all members of a workspace
export async function getWorkspaceMembers(workspaceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const membership = await getMembership(workspaceId, session.user.id);

    if (!membership) {
      return {
        ok: false as const,
        message: "You do not have access to this workspace.",
      };
    }

    const data = await db
      .select({
        id: workspaceMember.id,
        userId: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: workspaceMember.role,
        joinedAt: workspaceMember.joinedAt,
      })
      .from(workspaceMember)
      .innerJoin(user, eq(workspaceMember.userId, user.id))
      .where(eq(workspaceMember.workspaceId, workspaceId));

    return { ok: true as const, data };
  } catch (error) {
    console.error("getWorkspaceMembers:", error);

    return {
      ok: false as const,
      message: "Unable to fetch workspace members.",
    };
  }
}

// Add an existing user to a workspace
export async function addWorkspaceMember(workspaceId: string, userId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const parsed = z.string().min(1).safeParse(userId);

    if (!parsed.success) {
      return { ok: false as const, message: "Invalid user ID." };
    }

    const requester = await getMembership(workspaceId, session.user.id);

    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return {
        ok: false as const,
        message: "You are not authorized to add members.",
      };
    }

    // Confirm that the target user exists.
    const [targetUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, parsed.data))
      .limit(1);

    if (!targetUser) {
      return {
        ok: false as const,
        message: "User not found.",
      };
    }

    const [existingMember] = await db
      .select({ id: workspaceMember.id })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.workspaceId, workspaceId),
          eq(workspaceMember.userId, parsed.data),
        ),
      )
      .limit(1);

    if (existingMember) {
      return {
        ok: false as const,
        message: "User is already a workspace member.",
      };
    }

    const [created] = await db
      .insert(workspaceMember)
      .values({
        workspaceId,
        userId: parsed.data,
        role: "member",
      })
      .returning();

    return { ok: true as const, data: created };
  } catch (error) {
    console.error("addWorkspaceMember:", error);

    return {
      ok: false as const,
      message: "Unable to add workspace member.",
    };
  }
}

// Update a member's role (owner only)
export async function updateMemberRole(
  workspaceId: string,
  memberId: string,
  role: "admin" | "member",
) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const parsed = z.enum(["admin", "member"]).safeParse(role);

    if (!parsed.success) {
      return { ok: false as const, message: "Invalid member role." };
    }

    const requester = await getMembership(workspaceId, session.user.id);

    if (requester?.role !== "owner") {
      return {
        ok: false as const,
        message: "Only the workspace owner can change member roles.",
      };
    }

    const [updated] = await db
      .update(workspaceMember)
      .set({ role: parsed.data })
      .where(
        and(
          eq(workspaceMember.id, memberId),
          eq(workspaceMember.workspaceId, workspaceId),
        ),
      )
      .returning();

    if (!updated) {
      return {
        ok: false as const,
        message: "Workspace member not found.",
      };
    }

    return { ok: true as const, data: updated };
  } catch (error) {
    console.error("updateMemberRole:", error);

    return {
      ok: false as const,
      message: "Unable to update member role.",
    };
  }
}

// Remove a member from a workspace
export async function removeWorkspaceMember(
  workspaceId: string,
  memberId: string,
) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const requester = await getMembership(workspaceId, session.user.id);

    if (!requester || !["owner", "admin"].includes(requester.role)) {
      return {
        ok: false as const,
        message: "You are not authorized to remove members.",
      };
    }

    // Find the target member.
    const [target] = await db
      .select({
        id: workspaceMember.id,
        role: workspaceMember.role,
      })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.id, memberId),
          eq(workspaceMember.workspaceId, workspaceId),
        ),
      )
      .limit(1);

    if (!target) {
      return {
        ok: false as const,
        message: "Workspace member not found.",
      };
    }

    // Only the owner can manage admins.
    if (target.role === "owner") {
      return {
        ok: false as const,
        message: "The workspace owner cannot be removed.",
      };
    }

    if (requester.role === "admin" && target.role === "admin") {
      return {
        ok: false as const,
        message: "Admins cannot remove other admins.",
      };
    }

    const [removed] = await db
      .delete(workspaceMember)
      .where(
        and(
          eq(workspaceMember.id, memberId),
          eq(workspaceMember.workspaceId, workspaceId),
        ),
      )
      .returning({ id: workspaceMember.id });

    return { ok: true as const, data: removed };
  } catch (error) {
    console.error("removeWorkspaceMember:", error);

    return {
      ok: false as const,
      message: "Unable to remove workspace member.",
    };
  }
}

// Leave a workspace
export async function leaveWorkspace(workspaceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const membership = await getMembership(workspaceId, session.user.id);

    if (!membership) {
      return {
        ok: false as const,
        message: "You are not a member of this workspace.",
      };
    }

    if (membership.role === "owner") {
      return {
        ok: false as const,
        message: "Transfer ownership before leaving this workspace.",
      };
    }

    const [removed] = await db
      .delete(workspaceMember)
      .where(
        and(
          eq(workspaceMember.id, membership.id),
          eq(workspaceMember.userId, session.user.id),
        ),
      )
      .returning({ id: workspaceMember.id });

    return { ok: true as const, data: removed };
  } catch (error) {
    console.error("leaveWorkspace:", error);

    return {
      ok: false as const,
      message: "Unable to leave workspace.",
    };
  }
}
