import type { Metadata } from "next";

import { Avatar } from "@/components/ui/avatar";
import { db } from "@/lib/db";
import { Onboarding } from "@/features/workspace/components/onboarding";
import { getShellData } from "@/features/workspace/server/context";
import { listWorkspaceDocuments } from "@/features/workspace/server/dashboard";

export const metadata: Metadata = {
  title: "Documents",
  description: "Documents in your active workspace.",
};

export default async function DocumentsPage() {
  const { user, active } = await getShellData();
  if (!active) return <Onboarding name={user.name} />;

  const documents = await listWorkspaceDocuments(db, active.id);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6 lg:py-8">
      <header className="space-y-2">
        <p className="type-label-sm uppercase text-ink-meta">{active.name}</p>
        <h1 className="type-headline-lg text-foreground">Documents</h1>
        <p className="type-body-md text-ink-body">
          Documents saved in this workspace.
        </p>
      </header>

      {documents.length === 0 ? (
        <p className="panel type-body-md p-6 text-center text-ink-meta">
          No documents in this workspace yet.
        </p>
      ) : (
        <ul className="panel divide-y">
          {documents.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 px-4 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground">
                  {item.title}
                </span>
                <span className="type-label-sm text-ink-meta">{item.updated}</span>
              </span>
              {item.editor ? (
                <span
                  className="flex shrink-0 items-center gap-2"
                  title={`Last edited by ${item.editor.name}`}
                >
                  <Avatar initials={item.editor.initials} size="sm" />
                  <span className="type-label-sm hidden text-ink-meta sm:inline">
                    {item.editor.name}
                  </span>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
