"use client";

import { motion } from "motion/react";

import { fadeUp, staggerContainer } from "@/lib/motion";

import type {
  CurrentUser,
  Member,
  Room,
  Workspace,
  WorkspaceDashboard,
} from "../types";
import { ActivityFeed } from "./activity-feed";
import { MyTasks } from "./my-tasks";
import { OnlineMembers } from "./online-members";
import { RecentDocuments } from "./recent-documents";
import { RoomCards } from "./room-cards";
import { StatsRow } from "./stats-row";
import { WorkspaceHeader } from "./workspace-header";

/**
 * Workspace home. Desktop: fluid main column + 340px right inspector
 * (DESIGN.md layout). Below xl the inspector stacks under the main column.
 */
export function WorkspaceHome({
  user,
  workspace,
  rooms,
  members,
  dashboard,
}: {
  user: CurrentUser;
  workspace: Workspace;
  rooms: Room[];
  members: Member[];
  dashboard: WorkspaceDashboard;
}) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 md:px-6 lg:py-8"
    >
      <motion.div variants={fadeUp}>
        <WorkspaceHeader
          user={user}
          workspace={workspace}
          rooms={rooms}
          myDueSoon={dashboard.myDueSoon}
        />
      </motion.div>

      <StatsRow
        members={members}
        taskSummary={dashboard.taskSummary}
        documentCount={dashboard.documentCount}
      />

      <motion.div variants={fadeUp}>
        <RoomCards rooms={rooms} />
      </motion.div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_var(--inspector-width)]">
        <motion.div variants={fadeUp} className="min-w-0 space-y-6">
          <MyTasks tasks={dashboard.myTasks} />
          <ActivityFeed activity={dashboard.activity} />
        </motion.div>

        <motion.div variants={fadeUp} className="min-w-0 space-y-6">
          <OnlineMembers members={members} />
          <RecentDocuments
            documents={dashboard.documents}
            count={dashboard.documentCount}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
