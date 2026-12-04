"use client";

import { useMemo, useState } from "react";
import { Check, Circle, Clock3, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { PlannerTask } from "../lib/types";

type Props = {
  tasks: PlannerTask[];
  onAdd: (title: string, dueDate: string, priority: PlannerTask["priority"]) => void;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onUpdate: (id: number, changes: Partial<PlannerTask>) => void;
};

export default function TasksSection({
  tasks, onAdd, onToggle, onDelete, onUpdate,
}: Props) {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<PlannerTask["priority"]>("Medium");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "All" ||
      (filter === "Completed" && task.done) ||
      (filter === "Pending" && !task.done) ||
      (filter === "High priority" && task.priority === "High");
    return matchesSearch && matchesFilter;
  }), [tasks, search, filter]);

  function submitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), dueDate, priority);
    setTitle("");
    setDueDate("");
    setPriority("Medium");
  }

  function saveEdit(id: number) {
    if (editTitle.trim()) onUpdate(id, { title: editTitle.trim() });
    setEditing(null);
  }

  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold theme-accent">YOUR PERSONAL WORKSPACE</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">My Tasks</h1>
        <p className="mt-1 text-sm theme-muted">Plan your priorities and make progress one step at a time.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "All tasks", value: tasks.length },
          { label: "To do", value: pending },
          { label: "Completed", value: completed },
        ].map((item) => (
          <div key={item.label} className="dashboard-card rounded-2xl border p-5">
            <p className="text-xs theme-muted">{item.label}</p>
            <p className="mt-2 text-2xl font-extrabold">{item.value}</p>
          </div>
        ))}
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
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter tasks"
            className="rounded-xl border bg-transparent px-3 py-3 text-sm"
          >
            <option>All</option>
            <option>Pending</option>
            <option>Completed</option>
            <option>High priority</option>
          </select>
        </div>

        <div className="mt-5 space-y-3">
          {filteredTasks.length === 0 && (
            <p className="py-8 text-center text-sm theme-muted">No tasks found. Add a task to get started.</p>
          )}

          {filteredTasks.map((task) => (
            <div key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
              <button onClick={() => onToggle(task.id)} aria-label={task.done ? "Reopen task" : "Complete task"} className="shrink-0">
                {task.done
                  ? <Check size={21} className="theme-accent" />
                  : <Circle size={21} className="theme-muted" />}
              </button>

              <div className="min-w-0 flex-1">
                {editing === task.id ? (
                  <div className="flex gap-2">
                    <input
                      autoFocus
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") saveEdit(task.id);
                        if (event.key === "Escape") setEditing(null);
                      }}
                      className="min-w-0 flex-1 rounded-lg border bg-transparent px-2 py-1 text-sm"
                    />
                    <button onClick={() => saveEdit(task.id)} aria-label="Save edit"><Check size={18} /></button>
                    <button onClick={() => setEditing(null)} aria-label="Cancel edit"><X size={18} /></button>
                  </div>
                ) : (
                  <p className={`break-words text-sm font-semibold ${task.done ? "text-slate-400 line-through" : ""}`}>
                    {task.title}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] theme-muted">
                  {task.dueDate && <span className="flex items-center gap-1"><Clock3 size={12} /> {task.dueDate}</span>}
                  <span>{task.priority || "Medium"} priority</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditing(task.id);
                    setEditTitle(task.title);
                  }}
                  aria-label="Edit task"
                  className="rounded-lg p-2 theme-muted hover:bg-black/5"
                ><Pencil size={15} /></button>
                <button
                  onClick={() => {
                    if (window.confirm("Delete this task?")) onDelete(task.id);
                  }}
                  aria-label="Delete task"
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                ><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
