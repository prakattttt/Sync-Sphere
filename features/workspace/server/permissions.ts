import type { Role } from "../types";

/** Rename a workspace. */
export const canRenameWorkspace = (role: Role) => role === "owner" || role === "admin";

/**
 * Rename or archive a room: owners and admins always; a regular member only
 * for a room they created (PROJECT.md: "Members can create and join rooms").
 */
export const canManageRoom = (role: Role, isCreator: boolean) =>
  role === "owner" || role === "admin" || isCreator;
