"use client";

import { motion } from "motion/react";
import { useLayoutEffect } from "react";

import { fadeUp, staggerContainer } from "@/lib/motion";

import type { Member, Room } from "@/features/workspace/types";

import { useTasksStore } from "../store";
import type { TaskItem } from "../types";
import { TaskBoard } from "./task-board";
import { TaskDialog } from "./task-dialog";
import { TasksHeader } from "./tasks-header";
import { TasksToolbar } from "./tasks-toolbar";

type TasksPageProps = {
  workspaceId: string;
  workspaceName: string;
  currentUserId: string;
  tasks: TaskItem[];
  members: Member[];
  rooms: Room[];
  today: string;
};

/** Tasks screen: server-loaded tasks with client-only board controls. */
export function TasksPage({
  workspaceId,
  workspaceName,
  currentUserId,
  tasks,
  members,
  rooms,
  today,
}: TasksPageProps) {
  // Cache Components keeps hidden routes mounted. Reset the transient view
  // state (filters, open dialog, drag) whenever this screen is hidden.
  useLayoutEffect(() => {
    return () => useTasksStore.getState().resetView();
  }, []);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6 lg:py-8"
    >
      <motion.div variants={fadeUp}>
        <TasksHeader tasks={tasks} workspaceName={workspaceName} />
      </motion.div>

      <motion.div variants={fadeUp}>
        <TasksToolbar
          tasks={tasks}
          members={members}
          rooms={rooms}
          currentUserId={currentUserId}
        />
      </motion.div>

      <motion.div variants={fadeUp}>
        <TaskBoard
          tasks={tasks}
          members={members}
          workspaceId={workspaceId}
          today={today}
        />
      </motion.div>

      <TaskDialog
        tasks={tasks}
        workspaceId={workspaceId}
        members={members}
        rooms={rooms}
      />
    </motion.div>
  );
}
