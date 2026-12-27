import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getSession } from "@/features/auth/auth-session";
import { getMyRooms } from "@/features/workspace/actions/rooms.actions";
import { getMyWorkspaces } from "@/features/workspace/actions/workspace.actions";
import { AppShell } from "@/features/workspace/components/app-shell";
import { AppShellSkeleton } from "@/features/workspace/components/app-shell-skeleton";
import { ROUTES } from "@/lib/constants";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <AuthedShell>{children}</AuthedShell>
    </Suspense>
  );
}

async function AuthedShell({ children }: { children: React.ReactNode }) {
  // Signed-out visitors go to the login page
  const session = await getSession();
  if (!session?.user?.id) redirect(ROUTES.login);

  const [workspace, room] = await Promise.all([
    getMyWorkspaces(),
    getMyRooms(),
  ]);

  if (!workspace.ok) throw new Error(workspace.message);
  if (!room.ok) throw new Error(room.message);

  return (
    <AppShell workspaces={workspace.data} rooms={room.data}>
      {children}
    </AppShell>
  );
}
