import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getSession } from "@/features/auth/auth-session";
import { getMyWorkspaces } from "@/features/workspace/actions/workspace.actions";
import { AppShell } from "@/features/workspace/components/app-shell";
import { AppShellSkeleton } from "@/features/workspace/components/app-shell-skeleton";
import { WorkspaceProvider } from "@/features/workspace/contexts/workspace.contexts";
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

  const result = await getMyWorkspaces();

  if (!result.ok) throw new Error(result.message);

  return (
    <WorkspaceProvider workspaces={result.data}>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}
