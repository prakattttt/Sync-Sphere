import { z } from "zod";
import { createSelectSchema } from "drizzle-zod";

import { workspace, workspaceMember } from "@/lib/db/schemas/workspaces";
import { room, roomMember } from "@/lib/db/schemas/rooms";

export const workspaceSelectSchema = createSelectSchema(workspace);

export const workspaceMemberSelectSchema = createSelectSchema(workspaceMember);

export const workspaceInsertSchema = z.object({
  name: z.string().trim().min(3).max(100),
  slug: z.string().trim().min(3).max(100),
  description: z.string().max(500).nullable().optional(),
});

export const workspaceMemberInsertSchema = z.object({
  workspaceId: z.uuid(),
  userId: z.string().min(1),
  role: z.enum(["owner", "admin", "member"]).default("member"),
});

export const workspaceUpdateSchema = z.object({
  name: z.string().trim().min(3).max(100).optional(),
  slug: z.string().trim().min(3).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
});

export const workspaceMemberUpdateSchema = z.object({
  role: z.enum(["admin", "member"]),
});

export const roomSelectSchema = createSelectSchema(room);

export const roomMemberSelectSchema = createSelectSchema(roomMember);

export const roomInsertSchema = z.object({
  workspaceId: z.uuid(),
  name: z.string().trim().min(3).max(100),
  slug: z.string().trim().min(3).max(100),
  topic: z.string().trim().max(100).nullable().optional(),
  isPrivate: z.boolean().default(false),
});

export const roomUpdateSchema = roomInsertSchema
  .omit({
    workspaceId: true,
  })
  .partial()
  .extend({
    archivedAt: z.iso.datetime().nullable().optional(),
  });

export const roomMemberInsertSchema = z.object({
  roomId: z.uuid(),
  userId: z.string().min(1),
});
