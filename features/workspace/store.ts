import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type ShellState = {
  /** Mobile/tablet navigation drawer. Desktop sidebar is always visible. */
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;

  createWorkspaceOpen: boolean;
  setCreateWorkspaceOpen: (open: boolean) => void;
  createRoomOpen: boolean;
  setCreateRoomOpen: (open: boolean) => void;
  selectedWorkspaceId: string | null;
  setSelectedWorkspaceId: (workspaceId: string | null) => void;
};

/**
 * Shared shell state where the topbar's menu button opens a drawer that lives in
 * a different component, nav links inside it must close it, and the "create"
 * buttons in the sidebar and workspace switcher open dialogs mounted once in
 * the shell.
 */

export const useShellStore = create<ShellState>()(
  persist(
    (set) => ({
      drawerOpen: false,
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),

      createWorkspaceOpen: false,
      setCreateWorkspaceOpen: (createWorkspaceOpen) =>
        set({ createWorkspaceOpen }),
      createRoomOpen: false,
      setCreateRoomOpen: (createRoomOpen) => set({ createRoomOpen }),
      selectedWorkspaceId: null,
      setSelectedWorkspaceId: (selectedWorkspaceId) =>
        set({ selectedWorkspaceId }),
    }),
    {
      name: "sync-sphere-workspace",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedWorkspaceId: state.selectedWorkspaceId,
      }),
      skipHydration: true,
    },
  ),
);
