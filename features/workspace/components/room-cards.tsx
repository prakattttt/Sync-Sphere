"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

import { ROUTES } from "@/lib/constants";
import { fadeUp, staggerContainer } from "@/lib/motion";

import type { Room } from "../types";

export function RoomCards({ rooms }: { rooms: Room[] }) {
  return (
    <section aria-labelledby="rooms-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 id="rooms-heading" className="type-headline-sm text-foreground">
          Jump back in
        </h2>
        <span className="type-label-sm uppercase text-ink-meta">
          {rooms.length} {rooms.length === 1 ? "room" : "rooms"}
        </span>
      </div>

      {rooms.length === 0 ? (
        <p className="panel type-body-md p-4 text-ink-body">
          No rooms yet. Use the + next to Rooms in the sidebar to create one.
        </p>
      ) : null}

      <motion.ul
        variants={staggerContainer}
        className="grid gap-3 md:grid-cols-3 lg:gap-4"
      >
        {rooms.map((room) => (
          <motion.li key={room.id} variants={fadeUp}>
            <Link
              href={ROUTES.room(room.slug)}
              className="panel group flex h-full flex-col gap-3 p-4 transition-colors hover:border-border-strong"
            >
              <div className="flex items-center gap-2">
                <span className="row-prefix">#</span>
                <span className="truncate text-sm font-semibold text-foreground">
                  {room.name}
                </span>
                {room.unread > 0 ? (
                  <span className="type-label-sm grid h-4 min-w-4 place-items-center rounded-full bg-tertiary px-1 text-tertiary-foreground">
                    <span className="sr-only">{room.unread} unread</span>
                    <span aria-hidden>{room.unread}</span>
                  </span>
                ) : null}
                <ArrowUpRight
                  className="ml-auto size-4 text-ink-meta transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden
                />
              </div>

              <p className="type-body-sm line-clamp-2 flex-1 text-ink-body">
                {room.lastMessage ? (
                  <>
                    <span className="font-semibold text-foreground">{room.lastAuthor}:</span>{" "}
                    {room.lastMessage}
                  </>
                ) : (
                  (room.topic ?? "No messages yet.")
                )}
              </p>

              <div className="type-label-sm flex items-center justify-between text-ink-meta">
                <span>
                  {room.memberCount} {room.memberCount === 1 ? "member" : "members"}
                </span>
                <span>{room.lastAt}</span>
              </div>
            </Link>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
