import { Logo } from "@/components/shared/logo";

import { CreateWorkspaceForm } from "./create-workspace-form";

/** Shown to a signed-in user who isn't in any workspace yet. */
export function Onboarding({ name }: { name: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-110 space-y-6">
        <Logo />
        <div className="space-y-1.5">
          <h1 className="type-headline-lg text-foreground">
            Welcome, {name.split(" ")[0]}
          </h1>
          <p className="type-body-md text-ink-body">
            Create your first workspace to start adding rooms, tasks and documents.
          </p>
        </div>
        <div className="panel p-5">
          <CreateWorkspaceForm />
        </div>
      </div>
    </main>
  );
}
