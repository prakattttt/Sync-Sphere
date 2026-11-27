"use client";

import { Lock, MessageSquareText, Pencil, Archive } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ROUTES } from "@/lib/constants";
import { fadeUp, staggerContainer } from "@/lib/motion";

import { archiveRoomAction, markRoomReadAction } from "../actions";
import { RoomForm } from "./room-form";

type Props = {
  room: {
    id: string;
    name: string;
    topic: string | null;
    isPrivate: boolean;
    memberCount: number;
  };
  unread: number;
  canManage: boolean;
};

/**
 * Room page. Messages come with the real-time step; this already handles
 * what belongs to the room itself: details, rename/archive, and read state.
 */
export function RoomView({ room, unread, canManage }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [archiving, startArchive] = useTransition();

  // Transient UI: reset when the screen is hidden/re-shown.
  useLayoutEffect(() => {
    return () => {
      setEditing(false);
      setConfirming(false);
      setError(null);
    };
  }, []);

  // Opening a room marks it read. Only runs when there is something unread.
  useEffect(() => {
    if (unread > 0) void markRoomReadAction({ roomId: room.id });
  }, [room.id, unread]);

  const archive = () =>
    startArchive(async () => {
      const result = await archiveRoomAction({ roomId: room.id });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.push(ROUTES.workspace);
      router.refresh();
    });

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="mx-auto w-full max-w-[1280px] space-y-6 px-4 py-6 md:px-6 lg:py-8"
    >
      <motion.div
        variants={fadeUp}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <p className="type-label-sm uppercase text-ink-meta">Room</p>
            {room.isPrivate ? (
              <span className="chip chip-neutral inline-flex items-center gap-1">
                <Lock className="size-3" aria-hidden /> private
              </span>
            ) : null}
            <span className="chip chip-neutral">
              {room.memberCount} {room.memberCount === 1 ? "member" : "members"}
            </span>
          </div>
          <h1 className="type-headline-lg truncate text-foreground">
            <span className="text-ink-meta">#</span>
            {room.name}
          </h1>
          <p className="type-body-md max-w-xl text-ink-body">
            {room.topic ?? "No topic set."}
          </p>
        </div>

        {canManage ? (
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" size="compact" onClick={() => setEditing(true)}>
              <Pencil aria-hidden />
              Edit
            </Button>
            <Button variant="secondary" size="compact" onClick={() => setConfirming(true)}>
              <Archive aria-hidden />
              Archive
            </Button>
          </div>
        ) : null}
      </motion.div>

      <motion.section
        variants={fadeUp}
        aria-label="Messages"
        className="panel grid min-h-72 place-items-center p-8 text-center"
      >
        <div className="max-w-sm space-y-2">
          <MessageSquareText className="mx-auto size-6 text-ink-meta" aria-hidden />
          <h2 className="type-headline-sm text-foreground">Messages are coming next</h2>
          <p className="type-body-sm text-ink-body">
            This room is saved and ready. Live messaging connects here with the real-time step.
          </p>
        </div>
      </motion.section>

      <Dialog
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit room"
        className="sm:max-w-[440px]"
      >
        <RoomForm
          mode="edit"
          roomId={room.id}
          initial={{ name: room.name, topic: room.topic ?? "" }}
          onDone={() => setEditing(false)}
        />
      </Dialog>

      <Dialog
        open={confirming}
        onClose={() => {
          setConfirming(false);
          setError(null);
        }}
        title={`Archive #${room.name}?`}
        description="The room disappears from the sidebar for everyone. Its messages are kept."
        className="sm:max-w-[440px]"
      >
        {error ? (
          <p role="alert" className="mb-3 text-[13px] text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirming(false)} disabled={archiving}>
            Cancel
          </Button>
          <Button onClick={archive} loading={archiving} loadingText="Archiving…">
            Archive room
          </Button>
        </div>
      </Dialog>
    </motion.div>
  );
}
