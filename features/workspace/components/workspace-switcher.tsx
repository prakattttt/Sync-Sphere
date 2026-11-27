"use client";

import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

import { switchWorkspaceAction } from "../actions";
import { useShellStore } from "../store";
import type { Workspace } from "../types";

/** Workspace picker with an animated popover. Picking one saves it as the active workspace. */
export function WorkspaceSwitcher({
  workspaces,
  active,
}: {
  workspaces: Workspace[];
  active: Workspace;
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const switchingRef = useRef(false);
  const requestedWorkspaceId = useRef<string | null>(null);
  const openCreateWorkspace = useShellStore((state) => state.setCreateWorkspaceOpen);
  const closeDrawer = useShellStore((state) => state.closeDrawer);

  const choose = async (workspace: Workspace) => {
    if (switchingRef.current) return;
    setOpen(false);
    if (workspace.id === active.id) return;

    switchingRef.current = true;
    setPending(true);
    setSwitchError(null);
    try {
      const result = await switchWorkspaceAction({ slug: workspace.slug });
      if (!result.ok) {
        setSwitchError(result.message);
        switchingRef.current = false;
        setPending(false);
        return;
      }

      requestedWorkspaceId.current = workspace.id;
      closeDrawer();
      router.push(ROUTES.workspace);
      router.refresh();
    } catch (error) {
      console.error("[workspace switch]", error);
      setSwitchError("Couldn't switch workspaces. Try again.");
      switchingRef.current = false;
      setPending(false);
    }
  };

  // Transient popover: always closed when the screen is hidden/re-shown.
  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (requestedWorkspaceId.current !== active.id) return;
    requestedWorkspaceId.current = null;
    switchingRef.current = false;
    setPending(false);
  }, [active.id]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={pending}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-busy={pending || undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-md border bg-card px-2.5 py-2 text-left transition-colors hover:bg-background",
          pending && "opacity-60",
        )}
      >
        <span className="type-label-md grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
          {active.initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold leading-4 text-foreground">
            {active.name}
          </span>
          <span className="type-label-sm block uppercase text-ink-meta">
            {active.role} · {active.members} {active.members === 1 ? "member" : "members"}
          </span>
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
            {workspaces.map((workspace) => {
              const selected = workspace.id === active.id;
              return (
                <button
                  key={workspace.id}
                  type="button"
                  role="option"
                  disabled={pending}
                  aria-selected={selected}
                  onClick={() => choose(workspace)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left transition-colors hover:bg-surface-nav",
                    selected && "bg-surface-nav",
                  )}
                >
                  <span className="type-label-sm grid size-6 shrink-0 place-items-center rounded-sm border bg-card text-ink-body">
                    {workspace.initials}
                  </span>
                  <span className="flex-1 truncate text-[13px] text-foreground">
                    {workspace.name}
                  </span>
                  {selected ? (
                    <Check className="size-4 text-primary" aria-hidden />
                  ) : null}
                </button>
              );
            })}
            <div className="my-1 border-t" />
            <button
              type="button"
              disabled={pending}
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
      {switchError ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {switchError}
        </p>
      ) : null}
    </div>
  );
}
