import { create } from "zustand";

import type { TaskData } from "../types";

/** Serializable slice state (no actions). */
export interface TaskBoxSliceState {
  tasks: TaskData[];
  status: "idle" | "loading" | "failed" | "succeeded";
  error: string | null;
}

export interface TaskBoxStore extends TaskBoxSliceState {
  updateTaskState: (payload: {
    id: string;
    newTaskState: TaskData["state"];
  }) => void;
  fetchTasks: () => Promise<void>;
}

export const taskboxInitialState: TaskBoxSliceState = {
  tasks: [],
  status: "idle",
  error: null,
};

/**
 * Global task list store: remote fetch, loading/error flags, and task updates.
 */
export const useTaskboxStore = create<TaskBoxStore>((set) => ({
  ...taskboxInitialState,

  updateTaskState: ({ id, newTaskState }) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, state: newTaskState } : task,
      ),
    }));
  },

  fetchTasks: async () => {
    set({ status: "loading", error: null, tasks: [] });
    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/todos?userId=1",
      );
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const data = await response.json();
      const result = data.map(
        (task: { id: number; title: string; completed: boolean }) => ({
          id: `${task.id}`,
          title: task.title,
          state: task.completed ? "TASK_ARCHIVED" : "TASK_INBOX",
        }),
      );
      set({ status: "succeeded", error: null, tasks: result });
    } catch {
      set({
        status: "failed",
        error: "Something went wrong",
        tasks: [],
      });
    }
  },
}));

/**
 * Resets taskbox slice fields to their initial values. Keeps store actions intact.
 * Use in Storybook or tests so stories do not leak state.
 */
export function resetTaskboxStore(): void {
  useTaskboxStore.setState(taskboxInitialState);
}
