"use client";

import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";

import { StatusChip } from "@/components/ui/status-chip";
import { cn } from "@/lib/utils";
import type { Member } from "@/features/workspace/types";

import { moveTaskAction } from "../actions";
import { STATUS_HINT, STATUS_LABEL } from "../constants";
import { useTasksStore } from "../store";
import type { TaskItem, TaskStatus } from "../types";
import { TaskCard } from "./task-card";

type TaskColumnProps = {
  status: TaskStatus;
  tasks: TaskItem[];
  allTasks: TaskItem[];
  members: Member[];
  workspaceId: string;
  today: string;
  /** On phones only the active column is shown; desktop shows all three. */
  active: boolean;
};

/** One status column. Also a drop target for dragged cards. */
export function TaskColumn({
  status,
  tasks,
  allTasks,
  members,
  workspaceId,
  today,
  active,
}: TaskColumnProps) {
  const headingId = useId();
  const [over, setOver] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);
  const router = useRouter();

  const openCreate = useTasksStore((state) => state.openCreate);
  const setDragging = useTasksStore((state) => state.setDragging);
  const draggingId = useTasksStore((state) => state.draggingId);
  const dragged = allTasks.find((task) => task.id === draggingId);
  const canDrop = dragged !== undefined && dragged.status !== status;

  const highlight = over && canDrop;
  const moveTask = async (taskId: string, nextStatus: TaskStatus) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await moveTaskAction({ workspaceId, taskId, status: nextStatus });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } catch (reason) {
      console.error("[task move]", reason);
      setError("Couldn't move the task. Try again.");
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      onDragOver={(event) => {
        if (draggingId) event.preventDefault();
      }}
      onDragEnter={() => setOver(true)}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOver(false);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        const id = event.dataTransfer.getData("text/plain") || draggingId;
        if (id) void moveTask(id, status);
        setOver(false);
        setDragging(null);
      }}
      className={cn(
        "flex min-w-0 flex-col rounded-lg border bg-surface-nav transition-colors",
        highlight && "border-primary bg-chip-brand-bg",
        !active && "max-md:hidden",
      )}
    >
      <header className="flex items-center gap-2 px-3 py-2.5">
        <h2 id={headingId} className="sr-only">
          {STATUS_LABEL[status]}
        </h2>
        <StatusChip status={status} />
        <span
          className="type-label-md text-ink-meta"
          aria-label={`${tasks.length} tasks`}
        >
          {tasks.length}
        </span>
        <span className="type-body-sm hidden truncate text-ink-meta xl:inline">
          {STATUS_HINT[status]}
        </span>
        <button
          type="button"
          onClick={() => openCreate(status)}
          aria-label={`Add task to ${STATUS_LABEL[status]}`}
          className="-mr-1 ml-auto grid size-7 place-items-center rounded-md text-ink-meta transition-colors hover:bg-background hover:text-foreground"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </header>

      <div className="flex-1 px-2.5 pb-2.5">
        {error ? (
          <p role="alert" className="mb-2 px-1 text-xs text-destructive">
            {error}
          </p>
        ) : null}
        {tasks.length > 0 ? (
          <ul className="flex flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  members={members}
                  workspaceId={workspaceId}
                  today={today}
                  disabled={pending}
                />
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <button
            type="button"
            onClick={() => openCreate(status)}
            className="type-body-sm flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-md border border-dashed border-control-border text-ink-meta transition-colors hover:bg-background hover:text-foreground"
          >
            <span>No tasks here</span>
            <span className="type-label-sm uppercase">Drop a card or add one</span>
          </button>
        )}
      </div>
    </section>
  );
}
