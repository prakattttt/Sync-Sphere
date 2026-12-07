"use client";

import { createContext, useContext } from "react";

import type { WorkspaceSummary } from "../types";

type WorkspaceContextValue = {
  workspaces: WorkspaceSummary[];
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({
  workspaces,
  children,
}: {
  workspaces: WorkspaceSummary[];
  children: React.ReactNode;
}) {
  return (
    <WorkspaceContext.Provider value={{ workspaces }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaces() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspaces must be used within WorkspaceProvider");
  }

  return context;
}