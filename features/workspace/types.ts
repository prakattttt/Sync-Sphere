import { z } from "zod";
import {
  workspaceInsertSchema,
  workspaceSelectSchema,
  workspaceUpdateSchema,
  workspaceMemberInsertSchema,
  workspaceMemberSelectSchema,
  workspaceMemberUpdateSchema,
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

