import type { Metadata } from "next";

import { db } from "@/lib/db";
import { Onboarding } from "@/features/workspace/components/onboarding";
import { WorkspaceHome } from "@/features/workspace/components/workspace-home";
import { getShellData } from "@/features/workspace/server/context";
import { getWorkspaceDashboard } from "@/features/workspace/server/dashboard";

export const metadata: Metadata = {
  title: "Workspace",
  description: "Your workspace at a glance: rooms, tasks, documents and activity.",
};

export default async function WorkspacePage() {
  const { user, active, rooms, members } = await getShellData();
  if (!active) return <Onboarding name={user.name} />;

  const dashboard = await getWorkspaceDashboard(db, user.id, active.id);
  return (
    <WorkspaceHome
      user={user}
      workspace={active}
      rooms={rooms}
      members={members}
      dashboard={dashboard}
    />
  );
}
