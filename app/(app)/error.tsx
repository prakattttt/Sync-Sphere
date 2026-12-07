"use client";

import { ErrorState } from "@/components/shared/error-state";
import { ROUTES } from "@/lib/constants";

/**
 * A page inside the signed-in app failed. Renders inside the app shell, so
 * the sidebar and topbar stay usable.
 */
export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="grid min-h-[60dvh] place-items-center px-4 py-10">
      <ErrorState
        error={error}
        onRetry={retry}
        homeHref={ROUTES.workspace}
        homeLabel="Back to workspace"
      />
    </div>
  );
}
