import { useEffect } from "react";

import { useTaskboxStore } from "../lib/store";

import TaskList from "./TaskList";

export default function InboxScreen() {
  const error = useTaskboxStore((s) => s.error);
  const fetchTasks = useTaskboxStore((s) => s.fetchTasks);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  if (error) {
    return (
      <div className="page lists-show">
        <div className="wrapper-message">
          <span className="icon-face-sad" />
          <p className="title-message">Oh no!</p>
          <p className="subtitle-message">Something went wrong</p>
        </div>
      </div>
    );
  }
  return (
    <div className="page lists-show">
      <nav>
        <h1 className="title-page">Taskbox</h1>
      </nav>
      <TaskList />
    </div>
  );
}
