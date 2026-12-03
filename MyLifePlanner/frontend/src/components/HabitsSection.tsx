"use client";

import { useMemo, useState } from "react";
import { Activity, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { PlannerHabit } from "../lib/types";

type Props = {
  habits: PlannerHabit[];
  onAdd: (habit: Omit<PlannerHabit, "id">) => void;
  onUpdate: (id: number, changes: Partial<PlannerHabit>) => void;
  onDelete: (id: number) => void;
  onToggleDate: (id: number, date: string) => void;
};

const todayKey = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const weekStartKey = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayNumber = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayNumber}`;
};

const colors = [
  "from-violet-400 to-purple-400",
  "from-teal-400 to-emerald-400",
  "from-blue-400 to-sky-400",
  "from-amber-400 to-orange-400",
  "from-pink-400 to-rose-400",
];

export default function HabitsSection({
  habits,
  onAdd,
  onUpdate,
  onDelete,
  onToggleDate,
}: Props) {
  const today = todayKey();
  const weekStart = weekStartKey();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState<"Daily" | "Weekly">("Daily");
  const [target, setTarget] = useState("7");
  const [error, setError] = useState("");

  const summaries = useMemo(() => {
    const completedToday = habits.filter((habit) =>
      habit.completedDates.includes(today)
    ).length;

    const completedThisWeek = habits.reduce(
      (total, habit) =>
        total +
        habit.completedDates.filter((date) => date >= weekStart && date <= today).length,
      0
    );

    return { completedToday, completedThisWeek };
  }, [habits, today, weekStart]);

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setFrequency("Daily");
    setTarget("7");
    setError("");
  }

  function openAddForm() {
    resetForm();
    setShowForm(true);
  }

  function openEditForm(habit: PlannerHabit) {
    setEditingId(habit.id);
    setName(habit.name);
    setFrequency(habit.frequency);
    setTarget(String(habit.target));
    setError("");
    setShowForm(true);
  }

  function saveHabit() {
    const cleanName = name.trim();
    const numericTarget = Number(target);

    if (!cleanName) {
      setError("Please enter a habit name.");
      return;
    }

    if (!Number.isInteger(numericTarget) || numericTarget < 1 || numericTarget > 7) {
      setError("Choose a weekly target between 1 and 7.");
      return;
    }

    if (editingId !== null) {
      onUpdate(editingId, {
        name: cleanName,
        frequency,
        target: numericTarget,
      });
    } else {
      onAdd({
        name: cleanName,
        frequency,
        target: numericTarget,
        completedDates: [],
      });
    }

    resetForm();
  }

  function getWeeklyCount(habit: PlannerHabit) {
    return habit.completedDates.filter(
      (date) => date >= weekStart && date <= today
    ).length;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-violet-600">SMALL STEPS, CONSISTENTLY</p>
          <h1 className="mt-1 text-[23px] font-extrabold tracking-tight text-slate-800">
            Habit Tracker
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Build routines that support the life you want.
          </p>
        </div>
        <button
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
        >
          <Plus size={15} /> Add habit
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="dashboard-card">
          <p className="text-xs text-slate-400">Your habits</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">{habits.length}</p>
          <p className="mt-1 text-[10px] text-slate-400">Routines you're building</p>
        </div>
        <div className="dashboard-card">
          <p className="text-xs text-slate-400">Completed today</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">
            {summaries.completedToday}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">Habits checked off today</p>
        </div>
        <div className="dashboard-card">
          <p className="text-xs text-slate-400">This week's check-ins</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">
            {summaries.completedThisWeek}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">Recorded completions</p>
        </div>
      </div>

      {showForm && (
        <section className="dashboard-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              {editingId === null ? "Create a habit" : "Edit habit"}
            </h2>
            <button
              onClick={resetForm}
              aria-label="Close habit form"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <X size={17} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-slate-600">
              Habit name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Read, walk, practise Hindi"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-violet-400"
              />
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-slate-600">
              Frequency
              <select
                value={frequency}
                onChange={(event) => setFrequency(event.target.value as "Daily" | "Weekly")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-violet-400"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-semibold text-slate-600 sm:col-span-2">
              Weekly target (1–7 completions)
              <input
                type="number"
                min="1"
                max="7"
                step="1"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-violet-400 sm:max-w-xs"
              />
              <span className="block font-normal text-slate-400">
                {frequency === "Daily"
                  ? "For a daily routine, choose how many days each week you want to complete it."
                  : "Choose how many times each week you want to complete this habit."}
              </span>
            </label>
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={saveHabit}
              className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700"
            >
              {editingId === null ? "Save habit" : "Save changes"}
            </button>
            <button
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      {habits.length === 0 ? (
        <div className="dashboard-card flex flex-col items-center py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
            <Activity size={25} />
          </div>
          <h2 className="mt-4 text-sm font-bold text-slate-800">Start with one small habit</h2>
          <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
            Add a routine you would like to build. Your progress will appear here as you record completions.
          </p>
          <button
            onClick={openAddForm}
            className="mt-4 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-700"
          >
            Create your first habit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {habits.map((habit, index) => {
            const weeklyCount = getWeeklyCount(habit);
            const progress = Math.min(100, Math.round((weeklyCount / habit.target) * 100));
            const completedToday = habit.completedDates.includes(today);
            const color = colors[index % colors.length];

            return (
              <article key={habit.id} className="dashboard-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">{habit.name}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {habit.frequency} · {habit.target} {habit.target === 1 ? "time" : "times"} per week
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEditForm(habit)}
                      aria-label={`Edit ${habit.name}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(habit.id)}
                      aria-label={`Delete ${habit.name}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(#a78bfa ${progress * 3.6}deg, #f1f2f7 0deg)`,
                    }}
                  >
                    <div className="flex h-[61px] w-[61px] items-center justify-center rounded-full bg-white text-sm font-bold text-slate-700">
                      {progress}%
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="font-semibold text-slate-600">Weekly progress</span>
                      <span className="text-slate-400">{weeklyCount}/{habit.target}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${color}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[10px] text-slate-400">
                      {weeklyCount >= habit.target ? "Weekly target reached" : `${habit.target - weeklyCount} more to reach your target`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onToggleDate(habit.id, today)}
                  className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    completedToday
                      ? "border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100"
                      : "bg-violet-50 text-violet-700 hover:bg-violet-100"
                  }`}
                >
                  <Check size={15} />
                  {completedToday ? "Completed today · Undo" : "Mark completed today"}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
