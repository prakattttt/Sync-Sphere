import { create } from "zustand";

import type { TaskDialogState, TaskFilters, TaskStatus } from "./types";

export const DEFAULT_FILTERS: TaskFilters = {
  query: "",
  assignee: "all",
  room: "all",
};

type TasksState = {
  filters: TaskFilters;
  dialog: TaskDialogState;
  /** Id of the card being dragged (drives the column drop highlight). */
  draggingId: string | null;

  setFilters: (patch: Partial<TaskFilters>) => void;
  clearFilters: () => void;

  openCreate: (status?: TaskStatus) => void;
  openEdit: (taskId: string) => void;
  closeDialog: () => void;
  setDragging: (id: string | null) => void;
  /** Clears transient view state (filters, dialog, drag). Keeps the tasks. */
  resetView: () => void;
};

/**
 * Client-only task board view state. Task records are always loaded from the
 * database and changed through Server Actions.
 */
export const useTasksStore = create<TasksState>()((set) => ({
  filters: DEFAULT_FILTERS,
  dialog: { mode: "closed" },
  draggingId: null,

  setFilters: (patch) => set((state) => ({ filters: { ...state.filters, ...patch } })),
  clearFilters: () => set({ filters: DEFAULT_FILTERS }),

  openCreate: (status = "todo") => set({ dialog: { mode: "create", status } }),
  openEdit: (taskId) => set({ dialog: { mode: "edit", taskId } }),
  closeDialog: () => set({ dialog: { mode: "closed" } }),
  setDragging: (id) => set({ draggingId: id }),
  resetView: () =>
    set({ filters: DEFAULT_FILTERS, dialog: { mode: "closed" }, draggingId: null }),
}));
