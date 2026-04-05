import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLayoutEffect } from "react";

import type { TaskBoxSliceState } from "../lib/store";
import { resetTaskboxStore, useTaskboxStore } from "../lib/store";
import type { TaskData } from "../types";
import TaskList from "./TaskList";
import * as TaskStories from "./Task.stories";

export const MockedState: TaskBoxSliceState = {
  tasks: [
    { ...TaskStories.Default.args.task, id: "1", title: "Task 1" },
    { ...TaskStories.Default.args.task, id: "2", title: "Task 2" },
    { ...TaskStories.Default.args.task, id: "3", title: "Task 3" },
    { ...TaskStories.Default.args.task, id: "4", title: "Task 4" },
    { ...TaskStories.Default.args.task, id: "5", title: "Task 5" },
    { ...TaskStories.Default.args.task, id: "6", title: "Task 6" },
  ],
  status: "idle",
  error: null,
};

/** Props are unused at runtime; TaskList reads from the Zustand store. */
const taskListStoryArgs = {
  loading: false,
  tasks: [] as TaskData[],
  onPinTask: () => {},
  onArchiveTask: () => {},
};

function TaskboxStoryShell({
  taskboxState,
  children,
}: {
  taskboxState: typeof MockedState;
  children: React.ReactNode;
}) {
  useLayoutEffect(() => {
    useTaskboxStore.setState(taskboxState);
    return () => {
      resetTaskboxStore();
    };
    // Intentionally run once per story mount so a new object identity for `taskboxState` does not re-seed during the story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>{children}</>;
}

const meta = {
  component: TaskList,
  title: "TaskList",
  decorators: [(story) => <div style={{ margin: "3rem" }}>{story()}</div>],
  tags: ["autodocs"],
  excludeStories: /.*MockedState$/,
} satisfies Meta<typeof TaskList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: taskListStoryArgs,
  decorators: [
    (story) => (
      <TaskboxStoryShell taskboxState={MockedState}>{story()}</TaskboxStoryShell>
    ),
  ],
};

export const WithPinnedTasks: Story = {
  args: taskListStoryArgs,
  decorators: [
    (story) => {
      const pinnedtasks: TaskData[] = [
        ...MockedState.tasks.slice(0, 5),
        { id: "6", title: "Task 6 (pinned)", state: "TASK_PINNED" },
      ];

      return (
        <TaskboxStoryShell
          taskboxState={{
            ...MockedState,
            tasks: pinnedtasks,
          }}
        >
          {story()}
        </TaskboxStoryShell>
      );
    },
  ],
};

export const Loading: Story = {
  args: taskListStoryArgs,
  decorators: [
    (story) => (
      <TaskboxStoryShell
        taskboxState={{
          ...MockedState,
          status: "loading",
        }}
      >
        {story()}
      </TaskboxStoryShell>
    ),
  ],
};

export const Empty: Story = {
  args: taskListStoryArgs,
  decorators: [
    (story) => (
      <TaskboxStoryShell
        taskboxState={{
          ...MockedState,
          tasks: [],
        }}
      >
        {story()}
      </TaskboxStoryShell>
    ),
  ],
};
