"use client";

import { ErrorState } from "@/components/shared/error-state";
import { Logo } from "@/components/shared/logo";
import { ROUTES } from "@/lib/constants";

/**
 * Catches errors from any route below the root layout, including the
 */
export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="flex w-full max-w-120 flex-col gap-6">
        <Logo />
        <ErrorState
          error={error}
          onRetry={retry}
          homeHref={ROUTES.workspace}
          homeLabel="Go to workspace"
        />
      </div>
    </main>
  );
}
