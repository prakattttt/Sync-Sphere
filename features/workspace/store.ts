import { create } from "zustand";

type ShellState = {
  /** Mobile/tablet navigation drawer. Desktop sidebar is always visible. */
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;

  /** Dialogs opened from different places (sidebar, switcher, empty states). */
  createWorkspaceOpen: boolean;
  setCreateWorkspaceOpen: (open: boolean) => void;
  createRoomOpen: boolean;
  setCreateRoomOpen: (open: boolean) => void;
};

/**
 * Shared shell state: the topbar's menu button opens a drawer that lives in
 * a different component, nav links inside it must close it, and the "create"
 * buttons in the sidebar and workspace switcher open dialogs mounted once in
 * the shell.
 */
export const useShellStore = create<ShellState>()((set) => ({
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),

  createWorkspaceOpen: false,
  setCreateWorkspaceOpen: (createWorkspaceOpen) => set({ createWorkspaceOpen }),
  createRoomOpen: false,
  setCreateRoomOpen: (createRoomOpen) => set({ createRoomOpen }),
}));
