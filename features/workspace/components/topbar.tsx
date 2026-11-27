"use client";

import { Bell, Menu, Search } from "lucide-react";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

import { useShellStore } from "../store";
import type { Member } from "../types";

/** Breadcrumb label for the current screen. */
function pageTitle(pathname: string): string {
  if (pathname === ROUTES.tasks) return "Tasks";
  if (pathname === ROUTES.documents) return "Documents";
  if (pathname === ROUTES.activity) return "Activity";
  if (pathname.startsWith(`${ROUTES.workspace}/rooms/`)) {
    return `#${pathname.split("/").pop()}`;
  }
  return "Home";
}

export function Topbar({
  workspaceName,
  members,
  unreadNotifications,
}: {
  workspaceName: string;
  members: Member[];
  unreadNotifications: number;
}) {
  const pathname = usePathname();
  const openDrawer = useShellStore((state) => state.openDrawer);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open navigation"
        className="-ml-2 lg:hidden"
        onClick={openDrawer}
      >
        <Menu aria-hidden />
      </Button>

      <nav aria-label="Breadcrumb" className="type-label-md hidden min-w-0 items-center gap-2 sm:flex">
        <span className="truncate text-ink-meta">{workspaceName}</span>
        <span aria-hidden className="text-ink-meta">
          /
        </span>
        <span className="text-foreground">{pageTitle(pathname)}</span>
      </nav>

      <button
        type="button"
        className="ml-auto flex h-9 w-full max-w-[320px] items-center gap-2 rounded-md border bg-card px-3 text-left text-[13px] text-ink-meta transition-colors hover:border-border-strong sm:ml-6 sm:mr-auto"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="flex-1 truncate">Search rooms, tasks, docs</span>
        <kbd className="type-label-sm hidden rounded-sm border bg-surface-nav px-1.5 py-0.5 sm:inline">
          ⌘K
        </kbd>
      </button>

      <div className="hidden items-center md:flex" aria-label={`${members.length} members`}>
        <div className="flex -space-x-1 [--dot-ring:var(--background)]">
          {members.slice(0, 3).map((member) => (
            <Avatar
              key={member.id}
              initials={member.initials}
              size="sm"
              className="ring-2 ring-background"
            />
          ))}
        </div>
        <span className="type-label-sm ml-2 text-ink-meta">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={
            unreadNotifications > 0
              ? `Notifications, ${unreadNotifications} unread`
              : "Notifications"
          }
          className="relative"
        >
          <Bell aria-hidden />
          {unreadNotifications > 0 ? (
            <span
              aria-hidden
              className="absolute right-2 top-2 size-2 rounded-full border-2 border-background bg-tertiary"
            />
          ) : null}
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
