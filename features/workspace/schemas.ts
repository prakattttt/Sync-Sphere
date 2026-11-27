import { z } from "zod";

/** Shared by the forms (client) and the Server Actions, so the rules can't drift. */

export const workspaceNameSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters")
  .max(80, "Keep the name under 80 characters");

export const roomNameSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters")
  .max(40, "Keep the name under 40 characters")
  .refine((value) => /[a-z0-9]/i.test(value), "Use letters or numbers");

const topicSchema = z.string().trim().max(120, "Keep the topic under 120 characters");

export const createWorkspaceSchema = z.object({ name: workspaceNameSchema });

export const createRoomSchema = z.object({
  workspaceId: z.uuid(),
  name: roomNameSchema,
  topic: topicSchema,
  isPrivate: z.boolean(),
});

export const updateRoomSchema = z.object({
  roomId: z.uuid(),
  name: roomNameSchema,
  topic: topicSchema,
});

export const roomIdSchema = z.object({ roomId: z.uuid() });

export const switchWorkspaceSchema = z.object({
  slug: z.string().min(1).max(80),
});

/** Form values (no ids; the form component adds those). */
export type CreateWorkspaceValues = z.infer<typeof createWorkspaceSchema>;
export const roomFormSchema = createRoomSchema.pick({ name: true, topic: true, isPrivate: true });
export type RoomFormValues = z.infer<typeof roomFormSchema>;
