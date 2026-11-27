import { Suspense } from "react";

import { AppShell } from "@/features/workspace/components/app-shell";
import { getShellData } from "@/features/workspace/server/context";

/**
 * Authenticated area. Loads the user, workspaces and rooms on the server.
 * Signed-out visitors are redirected to /login by `getShellData`.
 * The data is per-request, so it sits behind a Suspense boundary (Cache Components).
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" aria-hidden />}>
      <AuthedShell>{children}</AuthedShell>
    </Suspense>
  );
}

async function AuthedShell({ children }: { children: React.ReactNode }) {
  const { user, workspaces, active, rooms, members, unreadNotifications } = await getShellData();

  if (!active) return children;

  return (
    <AppShell
      shell={{ user, workspaces, active, rooms, members, unreadNotifications }}
    >
      {children}
    </AppShell>
  );
}
