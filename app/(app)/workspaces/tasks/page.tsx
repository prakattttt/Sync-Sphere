import type { Metadata } from "next";

import { db } from "@/lib/db";
import { TasksPage } from "@/features/tasks/components/tasks-page";
import { listWorkspaceTasks } from "@/features/tasks/server/queries";
import { Onboarding } from "@/features/workspace/components/onboarding";
import { getShellData } from "@/features/workspace/server/context";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Plan, assign and track your team's work on a shared board.",
};

export default async function TasksRoute() {
  const { user, active, rooms, members } = await getShellData();
  if (!active) return <Onboarding name={user.name} />;

  const tasks = await listWorkspaceTasks(db, active.id);
  return (
    <TasksPage
      workspaceId={active.id}
      workspaceName={active.name}
      currentUserId={user.id}
      tasks={tasks}
      members={members}
      rooms={rooms}
      today={new Date().toISOString().slice(0, 10)}
    />
  );
}
