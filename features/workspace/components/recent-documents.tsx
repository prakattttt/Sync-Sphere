"use client";

import { FileText } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { Panel } from "@/components/ui/panel";
import { ROUTES } from "@/lib/constants";
import { fadeUp, staggerContainer } from "@/lib/motion";

import type { DocItem } from "../types";

export function RecentDocuments({
  documents,
  count,
}: {
  documents: DocItem[];
  count: number;
}) {
  return (
    <Panel
      title="Documents"
      meta={String(count)}
    >
      <motion.ul variants={staggerContainer} className="divide-y">
        {documents.length === 0 ? (
          <li className="px-4 py-6 text-center type-body-sm text-ink-meta">
            No documents yet.
          </li>
        ) : null}
        {documents.map((doc) => (
          <motion.li key={doc.id} variants={fadeUp}>
            <Link
              href={ROUTES.documents}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-background"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-md border bg-surface-nav text-brand-secondary">
                <FileText className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-4 text-foreground">
                  {doc.title}
                </p>
                <p className="type-label-sm text-ink-meta">{doc.updated}</p>
              </div>
              {doc.editor ? (
                <div title={`Last edited by ${doc.editor.name}`}>
                  <Avatar
                    initials={doc.editor.initials}
                    size="sm"
                    className="ring-2 ring-card"
                  />
                </div>
              ) : null}
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </Panel>
  );
}
