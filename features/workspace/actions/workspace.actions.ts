"use server";

import { sql } from "drizzle-orm";
import { and, eq } from "drizzle-orm";

import { getSession } from "@/features/auth/auth-session";
import { db } from "@/lib/db";
import { workspace, workspaceMember } from "@/lib/db/schemas/workspaces";

import { workspaceInsertSchema, workspaceUpdateSchema } from "../schema";

import type { WorkspaceInsert, WorkspaceUpdate } from "../types";

// Create workspace
export async function createWorkspace(input: WorkspaceInsert) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const parsed = workspaceInsertSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false as const,
        message: "Invalid workspace data.",
      };
    }

    // Both inserts must succeed or fail together.
    const created = await db.transaction(async (tx) => {
      const [newWorkspace] = await tx
        .insert(workspace)
        .values({
          ...parsed.data,
          ownerId: session.user.id,
        })
        .returning({
          id: workspace.id,
          name: workspace.name,
          slug: workspace.slug,
        });

      await tx.insert(workspaceMember).values({
        workspaceId: newWorkspace.id,
        userId: session.user.id,
        role: "owner",
      });

      return newWorkspace;
    });

    return { ok: true as const, data: created };
  } catch (error) {
    console.error("createWorkspace:", error);

    return {
      ok: false as const,
      message: "Unable to create workspace.",
    };
  }
}

// Get all workspaces belonging to the current user
export async function getMyWorkspaces() {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const data = await db
      .select({
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        description: workspace.description,
        role: workspaceMember.role,
        memberCount: sql<number>`(
          SELECT COUNT(*)
          FROM ${workspaceMember} wm
          WHERE wm.workspace_id = ${workspace.id}
        )`.mapWith(Number),
      })
      .from(workspaceMember)
      .innerJoin(workspace, eq(workspaceMember.workspaceId, workspace.id))
      .where(eq(workspaceMember.userId, session.user.id));

    return { ok: true as const, data };
  } catch (error) {
    console.error("getMyWorkspaces:", error);

    return {
      ok: false as const,
      message: "Unable to fetch workspaces.",
    };
  }
}

// Get a specific workspace
export async function getWorkspaceById(workspaceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const [data] = await db
      .select({
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        description: workspace.description,
        ownerId: workspace.ownerId,
        role: workspaceMember.role,
        createdAt: workspace.createdAt,
      })
      .from(workspaceMember)
      .innerJoin(workspace, eq(workspaceMember.workspaceId, workspace.id))
      .where(
        and(
          eq(workspace.id, workspaceId),
          eq(workspaceMember.userId, session.user.id),
        ),
      )
      .limit(1);

    if (!data) {
      return {
        ok: false as const,
        message: "Workspace not found or access denied.",
      };
    }

    return { ok: true as const, data };
  } catch (error) {
    console.error("getWorkspaceById:", error);

    return {
      ok: false as const,
      message: "Unable to fetch workspace.",
    };
  }
}

// Update workspace details
export async function updateWorkspace(
  workspaceId: string,
  input: WorkspaceUpdate,
) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const parsed = workspaceUpdateSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false as const,
        message: "Invalid workspace data.",
      };
    }

    // Only owners and admins can update workspace details.
    const [membership] = await db
      .select({ role: workspaceMember.role })
      .from(workspaceMember)
      .where(
        and(
          eq(workspaceMember.workspaceId, workspaceId),
          eq(workspaceMember.userId, session.user.id),
        ),
      )
      .limit(1);

    if (!membership || !["owner", "admin"].includes(membership.role)) {
      return {
        ok: false as const,
        message: "You are not authorized to update this workspace.",
      };
    }

    const [updated] = await db
      .update(workspace)
      .set(parsed.data)
      .where(eq(workspace.id, workspaceId))
      .returning();

    if (!updated) {
      return {
        ok: false as const,
        message: "Workspace not found.",
      };
    }

    return { ok: true as const, data: updated };
  } catch (error) {
    console.error("updateWorkspace:", error);

    return {
      ok: false as const,
      message: "Unable to update workspace.",
    };
  }
}

// Delete workspace (owner only)
export async function deleteWorkspace(workspaceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return { ok: false as const, message: "Authentication required." };
    }

    const [deleted] = await db
      .delete(workspace)
      .where(
        and(
          eq(workspace.id, workspaceId),
          eq(workspace.ownerId, session.user.id),
        ),
      )
      .returning({ id: workspace.id });

    if (!deleted) {
      return {
        ok: false as const,
        message: "Workspace not found or unauthorized.",
      };
    }

    return { ok: true as const, data: deleted };
  } catch (error) {
    console.error("deleteWorkspace:", error);

    return {
      ok: false as const,
      message: "Unable to delete workspace.",
    };
  }
}
