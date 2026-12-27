"use client";

import { RotateCw, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";

import { buttonVariants, Button } from "@/components/ui/button";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

type ErrorStateProps = {
  error: unknown;
  onRetry: () => void;
  homeHref: string;
  homeLabel: string;
  title?: string;
  description?: string;
  className?: string;
};

/** Server errors carry a `digest` that matches the server log line. */
function getDigest(error: unknown): string | null {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    return typeof digest === "string" ? digest : null;
  }
  return null;
}

export function ErrorState({
  error,
  onRetry,
  homeHref,
  homeLabel,
  title = "Something went wrong",
  description = "We couldn't load this page. It's usually temporary, so trying again often fixes it.",
  className,
}: ErrorStateProps) {
  const digest = getDigest(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      role="alert"
      className={cn("panel w-full max-w-120 space-y-5 p-6 sm:p-8", className)}
    >
      <motion.span
        variants={fadeUp}
        className="grid size-10 place-items-center rounded-md bg-destructive-container text-on-destructive-container"
      >
        <TriangleAlert className="size-5" aria-hidden />
      </motion.span>

      <motion.div variants={fadeUp} className="space-y-1.5">
        <h1 className="type-headline-lg text-foreground">{title}</h1>
        <p className="type-body-md text-ink-body">{description}</p>
      </motion.div>

      {digest ? (
        <motion.p variants={fadeUp} className="type-label-sm text-ink-meta">
          Reference{" "}
          <code className="type-code-sm rounded-sm bg-surface-nav px-1.5 py-0.5 text-foreground">
            {digest}
          </code>
        </motion.p>
      ) : null}

      <motion.div variants={fadeUp} className="flex flex-wrap gap-2 pt-1">
        <Button onClick={onRetry}>
          <RotateCw aria-hidden />
          Try again
        </Button>
        {/* Plain anchor on purpose: a full load recovers from broken client state. */}
        <a href={homeHref} className={buttonVariants({ variant: "secondary" })}>
          {homeLabel}
        </a>
      </motion.div>
    </motion.div>
  );
}
