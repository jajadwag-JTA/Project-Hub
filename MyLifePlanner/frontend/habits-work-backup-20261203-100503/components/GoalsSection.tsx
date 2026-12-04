"use client";

import { useState } from "react";
import { Flag, Plus, Pencil, Trash2, X, Target, CalendarDays, Trophy } from "lucide-react";
import type { PlannerGoal } from "../lib/types";

type Props = {
  goals: PlannerGoal[];
  onAdd: (goal: Omit<PlannerGoal, "id">) => void;
  onUpdate: (id: number, changes: Partial<PlannerGoal>) => void;
  onDelete: (id: number) => void;
};

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const categories = ["Personal", "Learning", "Career", "Health", "Finance", "Projects", "Other"];

export default function GoalsSection({ goals, onAdd, onUpdate, onDelete }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Personal");
  const [target, setTarget] = useState("100");
  const [progress, setProgress] = useState("0");
  const [dueDate, setDueDate] = useState(localDate(new Date()));
  const [filter, setFilter] = useState("All");

  const completed = goals.filter((goal) => goal.target > 0 && goal.progress >= goal.target).length;
  const active = goals.length - completed;
  const overall = goals.length
    ? Math.round(goals.reduce((sum, goal) => sum + Math.min(100, Math.max(0, goal.target > 0 ? goal.progress / goal.target * 100 : 0)), 0) / goals.length)
    : 0;

  const visibleGoals = goals.filter((goal) => {
    if (filter === "Completed") return goal.target > 0 && goal.progress >= goal.target;
    if (filter === "In progress") return goal.progress < goal.target;
    return true;
  });

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setTitle("");
    setCategory("Personal");
    setTarget("100");
    setProgress("0");
    setDueDate(localDate(new Date()));
  }

  function openEdit(goal: PlannerGoal) {
    setEditingId(goal.id);
    setTitle(goal.title);
    setCategory(goal.category);
    setTarget(String(goal.target));
    setProgress(String(goal.progress));
    setDueDate(goal.dueDate);
    setShowForm(true);
  }

  function saveGoal() {
    const cleanTitle = title.trim();
    const targetNumber = Number(target);
    const progressNumber = Number(progress);

    if (!cleanTitle || !dueDate || !Number.isFinite(targetNumber) ||
        !Number.isFinite(progressNumber) || targetNumber <= 0 ||
        progressNumber < 0 || progressNumber > targetNumber) return;

    const values = {
      title: cleanTitle,
      category,
      target: targetNumber,
      progress: progressNumber,
      dueDate,
    };

    if (editingId !== null) {
      onUpdate(editingId, values);
    } else {
      onAdd(values);
    }

    resetForm();
  }

  function updateProgress(goal: PlannerGoal, amount: number) {
    const next = Math.min(goal.target, Math.max(0, goal.progress + amount));
    onUpdate(goal.id, { progress: next });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-600">DREAM IT · PLAN IT · ACHIEVE IT</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-800">My Goals</h1>
          <p className="mt-1 text-sm text-slate-400">
            Keep your dreams in sight and celebrate every step forward.
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
        >
          <Plus size={16} /> Add a goal
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Total goals</p>
            <Target size={19} className="text-violet-500" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-800">{goals.length}</p>
          <p className="mt-1 text-xs text-slate-400">Goals you're working toward</p>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">In progress</p>
            <Flag size={19} className="text-rose-400" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-800">{active}</p>
          <p className="mt-1 text-xs text-slate-400">Keep moving forward</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500">Completed</p>
            <Trophy size={19} className="text-amber-500" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-800">{completed}</p>
          <p className="mt-1 text-xs text-slate-400">Achievements unlocked</p>
        </div>
      </div>

      <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-800">Overall progress</h2>
            <p className="mt-1 text-xs text-slate-400">Your progress across all goals</p>
          </div>
          <span className="text-xl font-extrabold text-violet-600">{overall}%</span>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-300 to-violet-500 transition-all"
            style={{ width: `${overall}%` }}
          />
        </div>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">
              {editingId !== null ? "Edit your goal" : "Create a new goal"}
            </h2>
            <button onClick={resetForm} aria-label="Close goal form">
              <X size={19} className="text-slate-400" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">
              Goal title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Complete my professional certification"
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal"
              >
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Target
              <input
                type="number"
                min="1"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Current progress
              <input
                type="number"
                min="0"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Target date
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
              />
            </label>
          </div>

          {Number(progress) > Number(target) && (
            <p className="mt-3 text-xs text-rose-600">Progress cannot exceed the target.</p>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button onClick={resetForm} className="rounded-xl px-4 py-2 text-sm text-slate-500">
              Cancel
            </button>
            <button
              onClick={saveGoal}
              disabled={!title.trim() || !dueDate || !Number.isFinite(Number(target)) ||
                !Number.isFinite(Number(progress)) || Number(target) <= 0 ||
                Number(progress) < 0 || Number(progress) > Number(target)}
              className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              Save goal
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-800">Your goals</h2>
          <p className="mt-1 text-xs text-slate-400">Every small step counts.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"
        >
          <option>All</option>
          <option>In progress</option>
          <option>Completed</option>
        </select>
      </div>

      {visibleGoals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-white p-10 text-center">
          <Flag size={30} className="mx-auto text-violet-300" />
          <h3 className="mt-3 font-bold text-slate-700">Your next chapter starts here</h3>
          <p className="mt-1 text-sm text-slate-400">
            Add your first goal and start tracking your progress.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibleGoals.map((goal) => {
            const percentage = goal.target > 0
              ? Math.min(100, Math.round(goal.progress / goal.target * 100))
              : 0;
            const isComplete = goal.target > 0 && goal.progress >= goal.target;

            return (
              <article key={goal.id} className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-semibold text-violet-600">
                      {goal.category}
                    </span>
                    <h3 className="mt-3 font-bold text-slate-800">{goal.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <CalendarDays size={13} /> Due {goal.dueDate}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => openEdit(goal)} aria-label="Edit goal">
                      <Pencil size={15} className="text-slate-400" />
                    </button>
                    <button onClick={() => onDelete(goal.id)} aria-label="Delete goal">
                      <Trash2 size={15} className="text-rose-400" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">Progress</span>
                  <span className="font-bold text-violet-600">
                    {goal.progress} / {goal.target} · {percentage}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-300 to-violet-500 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  {isComplete ? (
                    <span className="text-xs font-semibold text-emerald-600">Goal completed!</span>
                  ) : (
                    <span className="text-xs text-slate-400">Keep going, you've got this.</span>
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateProgress(goal, -1)}
                      disabled={goal.progress <= 0}
                      className="size-8 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30"
                      aria-label="Decrease progress"
                    >
                      −
                    </button>
                    <button
                      onClick={() => updateProgress(goal, 1)}
                      disabled={goal.progress >= goal.target}
                      className="size-8 rounded-lg bg-violet-600 text-white disabled:opacity-30"
                      aria-label="Increase progress"
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
