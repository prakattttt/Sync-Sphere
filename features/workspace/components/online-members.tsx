"use client";

import { motion } from "motion/react";

import { Avatar } from "@/components/ui/avatar";
import { Panel } from "@/components/ui/panel";
import { fadeUp, staggerContainer } from "@/lib/motion";

import type { Member } from "../types";

/** Lists the actual workspace members; online presence is shown only when available. */
export function OnlineMembers({ members }: { members: Member[] }) {
  const sorted = [...members].sort(
    (a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name),
  );

  return (
    <Panel title="Members" meta={`${members.length}`}>
      <motion.ul variants={staggerContainer} className="divide-y">
        {sorted.length === 0 ? (
          <li className="px-4 py-6 text-center type-body-sm text-ink-meta">
            No members found.
          </li>
        ) : null}
        {sorted.map((member) => (
          <motion.li
            key={member.id}
            variants={fadeUp}
            className="flex items-center gap-3 px-4 py-2.5"
          >
            <Avatar
              initials={member.initials}
              online={member.online}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-4 text-foreground">
                {member.name}
              </p>
              <p className="type-label-sm truncate text-ink-meta">
                {member.location ?? member.email ?? "Workspace member"}
              </p>
            </div>
            <span className="chip chip-neutral">{member.role}</span>
          </motion.li>
        ))}
      </motion.ul>
    </Panel>
  );
}
