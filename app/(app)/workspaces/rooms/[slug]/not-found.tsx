import Link from "next/link";

import { ROUTES } from "@/lib/constants";

export default function RoomNotFound() {
  return (
    <div className="mx-auto max-w-120 space-y-4 px-4 py-16 text-center">
      <p className="type-label-sm uppercase text-ink-meta">404</p>
      <h1 className="type-headline-lg text-foreground">Room not found</h1>
      <p className="type-body-md text-ink-body">
        It may have been archived, renamed, or you may not have access to it.
      </p>
      <Link href={ROUTES.workspace} className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
        Back to workspace
      </Link>
    </div>
  );
}
