import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import { Onboarding } from "@/features/workspace/components/onboarding";
import { RoomView } from "@/features/workspace/components/room-view";
import { getShellData } from "@/features/workspace/server/context";
import { getRoomBySlug } from "@/features/workspace/server/queries";

export const metadata: Metadata = { title: "Room" };

export default async function RoomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { user, active, rooms } = await getShellData();
  if (!active) return <Onboarding name={user.name} />;

  // Not found covers: no such room, archived, other workspace, private and not joined.
  const found = await getRoomBySlug(db, { workspaceId: active.id, userId: user.id, slug });
  if (!found) notFound();

  const summary = rooms.find((r) => r.id === found.id);
  const canManage =
    active.role !== "member" || found.createdById === user.id;

  return (
    <RoomView
      room={{
        id: found.id,
        name: found.name,
        topic: found.topic,
        isPrivate: found.isPrivate,
        memberCount: summary?.memberCount ?? 1,
      }}
      unread={summary?.unread ?? 0}
      canManage={canManage}
    />
  );
}
