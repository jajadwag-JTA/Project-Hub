"use client";

import { useMemo, useState } from "react";
import {
  Check, Circle, Clock3, Pencil, Plus, Search, Trash2, X,
  CalendarDays, AlertCircle, ListTodo, CheckCircle2,
} from "lucide-react";
import type { PlannerTask } from "../lib/types";

type Props = {
  tasks: PlannerTask[];
  onAdd: (title: string, dueDate: string, priority: PlannerTask["priority"]) => void;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onUpdate: (id: number, changes: Partial<PlannerTask>) => void;
};

type TaskFilter = "All" | "Pending" | "Completed" | "High priority" | "Today" | "Upcoming" | "Overdue";

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TasksSection({
  tasks, onAdd, onToggle, onDelete, onUpdate,
}: Props) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<PlannerTask["priority"]>("Medium");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("All");
  const [editing, setEditing] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editPriority, setEditPriority] = useState<PlannerTask["priority"]>("Medium");

  const today = localDateString();

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
        const taskDate = task.dueDate || "";
        const matchesFilter =
          filter === "All" ||
          (filter === "Completed" && task.done) ||
          (filter === "Pending" && !task.done) ||
          (filter === "High priority" && !task.done && task.priority === "High") ||
          (filter === "Today" && !task.done && taskDate === today) ||
          (filter === "Upcoming" && !task.done && !!taskDate && taskDate > today) ||
          (filter === "Overdue" && !task.done && !!taskDate && taskDate < today);
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        const aDate = a.dueDate || "9999-12-31";
        const bDate = b.dueDate || "9999-12-31";
        if (aDate !== bDate) return aDate.localeCompare(bDate);
        const priorityRank = { High: 0, Medium: 1, Low: 2 };
        return (priorityRank[a.priority || "Medium"] ?? 1) -
          (priorityRank[b.priority || "Medium"] ?? 1);
      });
  }, [tasks, search, filter, today]);

  function submitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), dueDate, priority);
    setTitle("");
    setDueDate("");
    setPriority("Medium");
  }

  function startEdit(task: PlannerTask) {
    setEditing(task.id);
    setEditTitle(task.title);
    setEditDueDate(task.dueDate || "");
    setEditPriority(task.priority || "Medium");
  }

  function saveEdit(id: number) {
    if (editTitle.trim()) {
      onUpdate(id, {
        title: editTitle.trim(),
        dueDate: editDueDate,
        priority: editPriority,
      });
    }
    setEditing(null);
  }

  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;
  const overdue = tasks.filter((task) => !task.done && !!task.dueDate && task.dueDate < today).length;
  const todayTasks = tasks.filter((task) => !task.done && task.dueDate === today).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold theme-accent">YOUR PERSONAL WORKSPACE</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">My Tasks</h1>
        <p className="mt-1 text-sm theme-muted">Plan your priorities and make progress one step at a time.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "All tasks", value: tasks.length, icon: ListTodo },
          { label: "To do", value: pending, icon: Circle },
          { label: "Completed", value: completed, icon: CheckCircle2 },
          { label: "Overdue", value: overdue, icon: AlertCircle },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="dashboard-card rounded-2xl border p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs theme-muted">{item.label}</p>
                <Icon size={17} className="theme-muted" />
              </div>
              <p className="mt-2 text-2xl font-extrabold">{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Task progress</h2>
            <p className="mt-1 text-xs theme-muted">{completed} of {tasks.length} tasks completed</p>
          </div>
          <span className="text-lg font-extrabold theme-accent">{progress}%</span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label="Task completion progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full theme-accent-bg transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-xs theme-muted">
          <span>{todayTasks} due today</span>
          <span>{overdue} overdue</span>
        </div>
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <h2 className="mb-4 text-sm font-bold">Add a new task</h2>
        <form onSubmit={submitTask} className="grid gap-3 md:grid-cols-2">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you need to do?"
            aria-label="Task title"
            className="min-w-0 rounded-xl border bg-transparent px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]"
            required
          />
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            aria-label="Due date"
            className="rounded-xl border bg-transparent px-4 py-3 text-sm outline-none"
          />
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value as PlannerTask["priority"])}
            aria-label="Task priority"
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
          >
            <option value="Low">Low priority</option>
            <option value="Medium">Medium priority</option>
            <option value="High">High priority</option>
          </select>
          <button type="submit" className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white theme-accent-bg">
            <Plus size={16} /> Add task
          </button>
        </form>
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border px-3">
            <Search size={16} className="theme-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your tasks..."
              aria-label="Search tasks"
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value as TaskFilter)}
            aria-label="Filter tasks"
            className="rounded-xl border bg-transparent px-3 py-3 text-sm"
          >
            <option value="All">All tasks</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="High priority">High priority</option>
            <option value="Today">Due today</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div className="mt-5 space-y-3">
          {filteredTasks.length === 0 && (
            <p className="py-8 text-center text-sm theme-muted">No tasks found. Add a task or change your filters.</p>
          )}

          {filteredTasks.map((task) => {
            const isOverdue = !task.done && !!task.dueDate && task.dueDate < today;
            const isDueToday = !task.done && task.dueDate === today;

            return (
              <div key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
                <button
                  type="button"
                  onClick={() => onToggle(task.id)}
                  aria-label={task.done ? "Reopen task" : "Complete task"}
                  className="shrink-0"
                >
                  {task.done
                    ? <Check size={21} className="theme-accent" />
                    : <Circle size={21} className="theme-muted" />}
                </button>

                <div className="min-w-0 flex-1">
                  {editing === task.id ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        autoFocus
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") saveEdit(task.id);
                          if (event.key === "Escape") setEditing(null);
                        }}
                        aria-label="Edit task title"
                        className="min-w-0 rounded-lg border bg-transparent px-2 py-2 text-sm sm:col-span-2"
                      />
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(event) => setEditDueDate(event.target.value)}
                        aria-label="Edit due date"
                        className="rounded-lg border bg-transparent px-2 py-2 text-sm"
                      />
                      <select
                        value={editPriority}
                        onChange={(event) => setEditPriority(event.target.value as PlannerTask["priority"])}
                        aria-label="Edit priority"
                        className="rounded-lg border bg-transparent px-2 py-2 text-sm"
                      >
                        <option value="Low">Low priority</option>
                        <option value="Medium">Medium priority</option>
                        <option value="High">High priority</option>
                      </select>
                      <div className="flex items-center gap-2 sm:col-span-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(task.id)}
                          className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white theme-accent-bg"
                        >
                          <Check size={15} /> Save changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold"
                        >
                          <X size={15} /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className={`break-words text-sm font-semibold ${task.done ? "text-slate-400 line-through" : ""}`}>
                        {task.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] theme-muted">
                        {task.dueDate && (
                          <span className={`flex items-center gap-1 ${isOverdue ? "font-semibold text-rose-500" : ""}`}>
                            <Clock3 size={12} />
                            {task.dueDate}
                            {isOverdue && " · Overdue"}
                            {isDueToday && " · Due today"}
                          </span>
                        )}
                        <span>{task.priority || "Medium"} priority</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(task)}
                    aria-label="Edit task"
                    className="rounded-lg p-2 theme-muted hover:bg-black/5"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Delete this task?")) onDelete(task.id);
                    }}
                    aria-label="Delete task"
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
