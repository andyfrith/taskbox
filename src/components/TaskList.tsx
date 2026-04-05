import { useMemo } from "react";

import { useTaskboxStore } from "../lib/store";

import type { TaskData } from "../types";

import Task from "./Task";

type TaskListProps = {
  /** Checks if it's in loading state */
  loading?: boolean;
  /** The list of tasks */
  tasks: TaskData[];
  /** Event to change the task to pinned */
  onPinTask: (id: string) => void;
  /** Event to change the task to archived */
  onArchiveTask: (id: string) => void;
};

function useVisibleTasks(tasks: TaskData[]) {
  return useMemo(() => {
    const tasksInOrder = [
      ...tasks.filter((t) => t.state === "TASK_PINNED"),
      ...tasks.filter((t) => t.state !== "TASK_PINNED"),
    ];
    return tasksInOrder.filter(
      (t) => t.state === "TASK_INBOX" || t.state === "TASK_PINNED",
    );
  }, [tasks]);
}

export default function TaskList(_props: TaskListProps) {
  const rawTasks = useTaskboxStore((s) => s.tasks);
  const status = useTaskboxStore((s) => s.status);
  const updateTaskState = useTaskboxStore((s) => s.updateTaskState);
  const tasks = useVisibleTasks(rawTasks);

  const pinTask = (value: string) => {
    updateTaskState({ id: value, newTaskState: "TASK_PINNED" });
  };
  const archiveTask = (value: string) => {
    updateTaskState({ id: value, newTaskState: "TASK_ARCHIVED" });
  };
  const LoadingRow = (
    <div className="loading-item">
      <span className="glow-checkbox" />
      <span className="glow-text">
        <span>Loading</span> <span>cool</span> <span>state</span>
      </span>
    </div>
  );
  if (status === "loading") {
    return (
      <div className="list-items" data-testid="loading" key={"loading"}>
        {LoadingRow}
        {LoadingRow}
        {LoadingRow}
        {LoadingRow}
        {LoadingRow}
        {LoadingRow}
      </div>
    );
  }
  if (tasks.length === 0) {
    return (
      <div className="list-items" key={"empty"} data-testid="empty">
        <div className="wrapper-message">
          <span className="icon-check" />
          <p className="title-message">You have no tasks</p>
          <p className="subtitle-message">Sit back and relax</p>
        </div>
      </div>
    );
  }

  const tasksInOrder = [
    ...tasks.filter((t) => t.state === "TASK_PINNED"),
    ...tasks.filter((t) => t.state !== "TASK_PINNED"),
  ];
  return (
    <div className="list-items">
      {tasksInOrder.map((task) => (
        <Task
          key={task.id}
          task={task}
          onPinTask={pinTask}
          onArchiveTask={archiveTask}
        />
      ))}
    </div>
  );
}
