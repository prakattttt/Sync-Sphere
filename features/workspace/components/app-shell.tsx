"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { easeOut } from "@/lib/motion";
import { useDismiss } from "@/lib/hooks/use-dismiss";

import { useShellStore } from "../store";
import type { RoomSummary, WorkspaceSummary } from "../types";
import { CreateWorkspaceForm } from "./create-workspace";
import { SidebarContent } from "./sidebar-content";
import { Topbar } from "./topbar";

export function AppShell({
  children,
  workspaces,
  rooms,
}: {
  children: React.ReactNode;
  workspaces: WorkspaceSummary[];
  rooms: RoomSummary[];
}) {
  const drawerOpen = useShellStore((state) => state.drawerOpen);
  const closeDrawer = useShellStore((state) => state.closeDrawer);
  const createWorkspaceOpen = useShellStore(
    (state) => state.createWorkspaceOpen,
  );
  const setCreateWorkspaceOpen = useShellStore(
    (state) => state.setCreateWorkspaceOpen,
  );
  const closeCreateWorkspace = useCallback(
    () => setCreateWorkspaceOpen(false),
    [setCreateWorkspaceOpen],
  );

  const drawerRef = useRef<HTMLElement>(null);

  useDismiss(drawerOpen, drawerRef, closeDrawer);

  // Close the drawer when the component unmounts.
  useLayoutEffect(() => {
    return () => useShellStore.getState().closeDrawer();
  }, []);

  useEffect(() => {
    const restoreSelectedWorkspace = async () => {
      await useShellStore.persist.rehydrate();

      const { selectedWorkspaceId, setSelectedWorkspaceId } =
        useShellStore.getState();
      if (!workspaces.some((workspace) => workspace.id === selectedWorkspaceId)) {
        setSelectedWorkspaceId(workspaces[0]?.id ?? null);
      }
    };

    void restoreSelectedWorkspace();
  }, [workspaces]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <aside
        aria-label="Sidebar"
        className="sticky top-0 hidden h-dvh border-r bg-sidebar lg:block"
      >
        <SidebarContent workspaces={workspaces} rooms={rooms} />
      </aside>

      <AnimatePresence>
        {drawerOpen ? (
          <div className="lg:hidden">
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              aria-hidden
              className="fixed inset-0 z-40 bg-foreground/40"
            />

            <motion.aside
              ref={drawerRef}
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: easeOut }}
              className="fixed inset-y-0 left-0 z-50 w-[min(300px,85vw)] border-r bg-sidebar shadow-popover"
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation"
                onClick={closeDrawer}
                className="absolute right-2 top-2.5 z-10"
              >
                <X aria-hidden />
              </Button>

              <SidebarContent workspaces={workspaces} rooms={rooms} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="flex min-w-0 flex-col">
        <Topbar />
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>

      <Dialog
        open={createWorkspaceOpen}
        onClose={closeCreateWorkspace}
        title="Create a workspace"
        description="Set up a workspace for your team."
      >
        <CreateWorkspaceForm
          onDone={closeCreateWorkspace}
          onCancel={closeCreateWorkspace}
        />
      </Dialog>
    </div>
  );
}
