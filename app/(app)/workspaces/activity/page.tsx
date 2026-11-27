import type { Metadata } from "next";

import { db } from "@/lib/db";
import { Onboarding } from "@/features/workspace/components/onboarding";
import { getShellData } from "@/features/workspace/server/context";
import { listWorkspaceActivity } from "@/features/workspace/server/dashboard";

export const metadata: Metadata = {
  title: "Activity",
  description: "Recent activity in your active workspace.",
};

export default async function ActivityPage() {
  const { user, active } = await getShellData();
  if (!active) return <Onboarding name={user.name} />;

  const activity = await listWorkspaceActivity(db, active.id);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6 lg:py-8">
      <header className="space-y-2">
        <p className="type-label-sm uppercase text-ink-meta">{active.name}</p>
        <h1 className="type-headline-lg text-foreground">Activity</h1>
        <p className="type-body-md text-ink-body">
          Recent changes recorded in this workspace.
        </p>
      </header>

      {activity.length === 0 ? (
        <p className="panel type-body-md p-6 text-center text-ink-meta">
          No activity in this workspace yet.
        </p>
      ) : (
        <ol className="panel divide-y">
          {activity.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 px-4 py-3"
            >
              <span className="text-sm font-semibold text-foreground">{item.actor}</span>
              <span className="type-body-sm text-ink-body">{item.verb}</span>
              <span className="text-sm font-medium text-foreground">{item.target}</span>
              <time className="type-label-sm ml-auto text-ink-meta">{item.time}</time>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
