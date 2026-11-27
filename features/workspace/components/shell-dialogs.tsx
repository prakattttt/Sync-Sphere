"use client";

import { Dialog } from "@/components/ui/dialog";

import { useShellStore } from "../store";
import { CreateWorkspaceForm } from "./create-workspace-form";
import { RoomForm } from "./room-form";

/** Dialogs opened from the sidebar and workspace switcher. Mounted once in the shell. */
export function ShellDialogs({ workspaceId }: { workspaceId: string }) {
  const workspaceOpen = useShellStore((s) => s.createWorkspaceOpen);
  const setWorkspaceOpen = useShellStore((s) => s.setCreateWorkspaceOpen);
  const roomOpen = useShellStore((s) => s.createRoomOpen);
  const setRoomOpen = useShellStore((s) => s.setCreateRoomOpen);

  return (
    <>
      <Dialog
        open={workspaceOpen}
        onClose={() => setWorkspaceOpen(false)}
        title="Create a workspace"
        description="A workspace holds your team's rooms, tasks and documents."
        className="sm:max-w-[440px]"
      >
        <CreateWorkspaceForm
          onDone={() => setWorkspaceOpen(false)}
          onCancel={() => setWorkspaceOpen(false)}
        />
      </Dialog>

      <Dialog
        open={roomOpen}
        onClose={() => setRoomOpen(false)}
        title="Create a room"
        description="Rooms are focused spaces for one topic."
        className="sm:max-w-[440px]"
      >
        <RoomForm mode="create" workspaceId={workspaceId} onDone={() => setRoomOpen(false)} />
      </Dialog>
    </>
  );
}
