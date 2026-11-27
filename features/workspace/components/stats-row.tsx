"use client";

import { motion } from "motion/react";

import { fadeUp, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

import type { Member } from "../types";
import { AnimatedNumber } from "./animated-number";

const statsFor = (
  members: Member[],
  taskSummary: { open: number; inProgress: number; dueSoon: number },
  documentCount: number,
) => [
  { label: "Open tasks", value: taskSummary.open, note: `${taskSummary.dueSoon} due soon`, tone: "accent" },
  { label: "In progress", value: taskSummary.inProgress, note: `of ${taskSummary.open} open`, tone: "brand" },
  { label: "Documents", value: documentCount, note: "In this workspace", tone: "neutral" },
  {
    label: "Members",
    value: members.length,
    note: `${members.filter((m) => m.role !== "member").length} with admin access`,
    tone: "brand",
  },
] as const;

const TONE = {
  accent: "chip-accent",
  brand: "chip-brand",
  neutral: "chip-neutral",
} as const;

export function StatsRow({
  members,
  taskSummary,
  documentCount,
}: {
  members: Member[];
  taskSummary: { open: number; inProgress: number; dueSoon: number };
  documentCount: number;
}) {
  const STATS = statsFor(members, taskSummary, documentCount);
  return (
    <motion.ul
      variants={staggerContainer}
      className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
    >
      {STATS.map((stat) => (
        <motion.li key={stat.label} variants={fadeUp} className="panel space-y-3 p-4">
          <p className="type-label-md uppercase text-ink-meta">{stat.label}</p>
          <p className="type-display-lg text-foreground tabular-nums">
            <AnimatedNumber value={stat.value} />
          </p>
          <span className={cn("chip", TONE[stat.tone])}>{stat.note}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}
