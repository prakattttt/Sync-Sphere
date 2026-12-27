"use client";

import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { useShellStore } from "../store";
import type { WorkspaceSummary } from "../types";

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  }

  return words[0]?.slice(0, 2).toUpperCase() ?? "";
}

export function WorkspaceSwitcher({
  workspaces,
}: {
  workspaces: WorkspaceSummary[];
}) {
  const openCreateWorkspace = useShellStore(
    (state) => state.setCreateWorkspaceOpen,
  );
  const closeDrawer = useShellStore((state) => state.closeDrawer);
  const activeId = useShellStore((state) => state.selectedWorkspaceId);
  const setSelectedWorkspaceId = useShellStore(
    (state) => state.setSelectedWorkspaceId,
  );

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const active =
    workspaces.find((workspace) => workspace.id === activeId) ?? workspaces[0];

  const handleDismiss = useCallback(() => {
    setOpen(false);
  }, []);

  useDismiss(open, rootRef, handleDismiss);

  // Transient popover: always closed when the screen is hidden/re-shown.
  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-md border bg-card px-2.5 py-2 text-left transition-colors hover:bg-background"
      >
        <span className="type-label-md grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
          {active ? getInitials(active.name) : "WS"}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold leading-4 text-foreground">
            {active?.name ?? "No workspaces"}
          </span>
          {active ? (
            <span className="type-label-sm block uppercase text-ink-meta">
              {active.role} · {active.memberCount}{" "}
              {active.memberCount == 1 ? "member" : "members"}
            </span>
          ) : null}
        </span>

        <ChevronsUpDown className="size-4 shrink-0 text-ink-meta" aria-hidden />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="listbox"
            aria-label="Switch workspace"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute inset-x-0 top-[calc(100%+6px)] z-30 origin-top rounded-lg border border-border-strong bg-popover p-1 shadow-popover"
          >
            <p className="type-label-sm px-2.5 pb-1 pt-1.5 uppercase text-ink-meta">
              Workspaces
            </p>

            {workspaces.length > 0 ? (
              workspaces.map((workspace) => {
                const selected = workspace.id === active?.id;

                return (
                  <button
                    key={workspace.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setSelectedWorkspaceId(workspace.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-surface-nav",
                      selected && "bg-surface-nav",
                    )}
                  >
                    <span className="type-label-sm grid size-6 shrink-0 place-items-center rounded-sm border bg-card text-ink-body">
                      {getInitials(workspace.name)}
                    </span>

                    <span className="flex-1 truncate text-[13px] text-foreground">
                      {workspace.name}
                    </span>

                    {selected ? (
                      <Check className="size-4 text-primary" aria-hidden />
                    ) : null}
                  </button>
                );
              })
            ) : (
              <p className="px-2.5 py-2 text-[13px] text-ink-meta">
                No workspaces yet.
              </p>
            )}

            <div className="my-1 border-t" />

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                closeDrawer();
                openCreateWorkspace(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-[13px] text-ink-body transition-colors hover:bg-surface-nav"
            >
              <Plus className="size-4" aria-hidden />
              Create workspace
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
