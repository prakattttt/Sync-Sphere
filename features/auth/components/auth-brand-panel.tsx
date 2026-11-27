"use client";

import { motion, type Variants } from "motion/react";

import { Logo } from "@/components/shared/logo";
import { easeOut } from "@/lib/motion";

const FEATURES = [
  { index: "01", title: "Rooms", body: "Organize conversations by topic." },
  { index: "02", title: "Tasks", body: "Track shared work and ownership." },
  { index: "03", title: "Docs", body: "Keep team notes together." },
];

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.55 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: easeOut } },
};

/**
 * Left-hand brand column (desktop only). Describes the product without
 * presenting sample workspace or user data as if it were real.
 */
export function AuthBrandPanel() {
  return (
    <aside className="relative hidden flex-col justify-between gap-12 overflow-hidden border-r bg-surface-nav p-10 lg:flex xl:p-14">
      {/* Blueprint grid, faded toward the edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-size-[32px_32px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_78%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: easeOut }}
        className="relative"
      >
        <Logo />
      </motion.div>

      <div className="relative space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easeOut, delay: 0.1 }}
          className="max-w-xl space-y-4"
        >
          <p className="type-display-lg text-foreground">
            Chat, tasks and docs in one workspace.
          </p>
          <p className="type-body-lg text-ink-body">
            Rooms for focused conversations, a shared board for work, and
            documents your team can keep together.
          </p>
        </motion.div>

      </div>

      <motion.ul
        variants={list}
        initial="hidden"
        animate="show"
        className="relative grid grid-cols-3 gap-6 border-t pt-6"
      >
        {FEATURES.map((feature) => (
          <motion.li key={feature.index} variants={rise} className="space-y-1">
            <p className="type-label-sm text-ink-meta">{feature.index}</p>
            <p className="type-body-md font-semibold text-foreground">
              {feature.title}
            </p>
            <p className="type-body-sm text-ink-body">{feature.body}</p>
          </motion.li>
        ))}
      </motion.ul>
    </aside>
  );
}
