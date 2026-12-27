import type { Metadata } from "next";

import { WorkspaceHome } from "@/features/workspace/components/workspace-home";

export const metadata: Metadata = {
  title: "Workspace",
  description:
    "Your workspace at a glance: rooms, tasks, documents and activity.",
};

export default async function WorkspacePage() {

  return <WorkspaceHome />;
}
