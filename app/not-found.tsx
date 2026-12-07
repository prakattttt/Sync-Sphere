import { FileQuestion } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = { title: "Page not found" };

const linkBase =
  "inline-flex h-9 items-center rounded-md px-3 text-[13px] font-medium transition-colors";

/** Rendered for unknown URLs and whenever a page calls `notFound()`. */
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="flex w-full max-w-[480px] flex-col gap-6">
        <Logo />
        <div className="panel space-y-5 p-6 sm:p-8">
          <span className="grid size-10 place-items-center rounded-md bg-surface-nav text-ink-body">
            <FileQuestion className="size-5" aria-hidden />
          </span>

          <div className="space-y-1.5">
            <p className="type-label-sm uppercase text-ink-meta">Error 404</p>
            <h1 className="type-headline-lg text-foreground">Page not found</h1>
            <p className="type-body-md text-ink-body">
              The page may have moved, been archived, or never existed. Check the
              address, or head back to your workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={ROUTES.workspace}
              className={`${linkBase} bg-primary text-primary-foreground hover:bg-primary-hover`}
            >
              Go to workspace
            </Link>
            <Link
              href={ROUTES.login}
              className={`${linkBase} border border-border-strong text-foreground hover:bg-surface-nav`}
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
