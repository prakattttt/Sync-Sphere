import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("rounded-md bg-muted motion-safe:animate-pulse", className)}
    />
  );
}

export function AppShellSkeleton() {
  return (
    <div
      aria-busy
      aria-label="Loading workspace"
      className="min-h-dvh lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]"
    >
      <aside
        aria-hidden
        className="hidden h-dvh space-y-5 border-r bg-sidebar p-4 lg:block"
      >
        <Bone className="h-7 w-32" />
        <Bone className="h-12 w-full" />
        <div className="space-y-2 pt-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Bone key={i} className="h-8 w-full" />
          ))}
        </div>
        <div className="space-y-2 pt-4">
          <Bone className="h-3 w-16" />
          {Array.from({ length: 3 }, (_, i) => (
            <Bone key={i} className="h-7 w-5/6" />
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-14 items-center gap-3 border-b px-4 md:px-6">
          <Bone className="h-5 w-40" />
        </header>
        <main className="flex-1 space-y-4 px-4 py-6 md:px-6">
          <Bone className="h-8 w-64" />
          <Bone className="h-24 w-full" />
        </main>
      </div>
    </div>
  );
}
