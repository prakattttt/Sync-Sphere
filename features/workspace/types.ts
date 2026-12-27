import { z } from "zod";
import {
  workspaceInsertSchema,
  workspaceSelectSchema,
  workspaceUpdateSchema,
  workspaceMemberInsertSchema,
  workspaceMemberSelectSchema,
  workspaceMemberUpdateSchema,
  roomSelectSchema,
  roomInsertSchema,
  roomMemberInsertSchema,
  roomMemberSelectSchema,
  roomUpdateSchema,
} from "./schema";

export type Workspace = z.infer<typeof workspaceSelectSchema>;
export type WorkspaceInsert = z.infer<typeof workspaceInsertSchema>;
export type WorkspaceUpdate = z.infer<typeof workspaceUpdateSchema>;

export type WorkspaceMember = z.infer<typeof workspaceMemberSelectSchema>;
export type WorkspaceMemberInsert = z.infer<typeof workspaceMemberInsertSchema>;
export type WorkspaceMemberUpdate = z.infer<typeof workspaceMemberUpdateSchema>;

export type Role = WorkspaceMember["role"];

export type WorkspaceSummary = Pick<
  Workspace,
  "id" | "name" | "slug" | "description"
> & {
  role: Role;
  memberCount: number;
};

export type Room = z.infer<typeof roomSelectSchema>;
export type RoomInsert = z.infer<typeof roomInsertSchema>;
export type RoomUpdate = z.infer<typeof roomUpdateSchema>;

export type RoomMember = z.infer<typeof roomMemberSelectSchema>;
export type RoomMemberInsert = z.infer<typeof roomMemberInsertSchema>;

export type RoomSummary = Pick<
  Room,
  | "id"
  | "workspaceId"
  | "name"
  | "slug"
  | "topic"
  | "isPrivate"
  | "archivedAt"
> & {
  memberCount: number;
};
