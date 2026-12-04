"use client";

import { useEffect, useState } from "react";
import AppearanceSettings from "./AppearanceSettings";
import TasksSection from "./TasksSection";
import PlannerSection, { useDueReminders } from "./PlannerTabs";
import GoalsSection from "./GoalsSection";
import HabitsSection from "./HabitsSection";
import FinanceSection from "./FinanceSection";
import WellnessSection from "./WellnessSection";
import DocumentsSection from "./DocumentsSection";
import { usePlannerData } from "../lib/usePlannerData";
import { readStored, writeStored } from "../lib/storage";
import type { PlannerTask, PlannerEvent, PlannerGoal, PlannerHabit, ScheduleBlock, FinanceEntry, FinanceBudget, WellnessEntry, JournalEntry } from "../lib/types";
type Theme = "blush" | "lavender" | "champagne" | "sage";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  Coffee,
  Command,
  FileText,
  Flag,
  Heart,
  Home,
  Lightbulb,
  ListTodo,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  Wallet,
  X,
  Zap,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: Home },
  { label: "Planner", icon: CalendarDays },
  { label: "Tasks", icon: ListTodo },
  { label: "Goals", icon: Flag },
  { label: "Habits", icon: Activity },
  { label: "Finance", icon: Wallet },
  { label: "Wellness", icon: Heart },
  { label: "Documents", icon: FileText },
];

const initialTasks: PlannerTask[] = [
  { id: 1, title: "Review project requirements", time: "09:00 AM", done: true },
  { id: 2, title: "Complete database exercises", time: "11:30 AM", done: false },
  { id: 3, title: "Work on MyLifePlanner", time: "02:00 PM", done: false },
  { id: 4, title: "Read for 30 minutes", time: "07:00 PM", done: false },
];





const week = [
  { day: "Mon", value: 55 },
  { day: "Tue", value: 78 },
  { day: "Wed", value: 90 },
  { day: "Thu", value: 62 },
  { day: "Fri", value: 72 },
  { day: "Sat", value: 42 },
  { day: "Sun", value: 30 },
];

function SectionHeading({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-bold tracking-tight text-slate-800">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {action && (
        <button onClick={onAction} className="text-xs font-semibold text-violet-600 transition hover:text-violet-800">
          {action}
        </button>
      )}
    </div>
  );
}

function Sidebar({
  active,
  setActive,
  open,
  close,
}: {
  active: string;
  setActive: (value: string) => void;
  open: boolean;
  close: () => void;
}) {
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={close}
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-slate-100 bg-white px-5 py-7 transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-200">
            <Command size={21} strokeWidth={2.4} />
          </div>
          <div>
            <p className="text-[17px] font-extrabold tracking-tight text-slate-800">
              MyLife<span className="text-violet-600">Planner</span>
            </p>
            <p className="text-[10px] font-medium tracking-[0.15em] text-slate-400">
              YOUR PERSONAL SPACE
            </p>
          </div>
          <button onClick={close} className="ml-auto text-slate-400 lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Workspace
        </p>
        <nav className="space-y-1">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => {
                setActive(label);
                close();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[13px] font-semibold transition ${
                active === label
                  ? "bg-violet-50 text-violet-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Icon size={18} strokeWidth={1.9} />
              {label}
              {label === "Tasks" && (
                <span className="ml-auto rounded-full bg-violet-100 px-2 py-0.5 text-[10px] text-violet-700">
                  4
                </span>
              )}
            </button>
          ))}
        </nav>

        <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Personal
        </p>
        <nav className="space-y-1">
          <button
            onClick={() => setActive("AI Assistant")}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[13px] font-semibold transition ${
              active === "AI Assistant" ? "bg-violet-50 text-violet-700" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Sparkles size={18} />
            AI Assistant
            <span className="ml-auto rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">NEW</span>
          </button>
          <button
            onClick={() => setActive("Settings")}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[13px] font-semibold transition ${
              active === "Settings" ? "bg-violet-50 text-violet-700" : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>
        </nav>

        <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
            <Lightbulb size={18} />
          </div>
          <p className="text-sm font-bold text-slate-800">Small steps matter.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Every productive day brings you closer to your goals.
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white">
            <div className="h-full w-[72%] rounded-full bg-violet-400" />
          </div>
          <p className="mt-2 text-[10px] font-semibold text-violet-600">Keep your momentum going</p>
        </div>

        <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 to-indigo-200 text-sm font-bold text-violet-800">
            J
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-800">My Profile</p>
            <p className="text-[10px] text-slate-400">Personal workspace</p>
          </div>
          <MoreHorizontal size={18} className="text-slate-400" />
        </div>
      </aside>
    </>
  );
}

function Topbar({
  onMenu,
  onNewTask,
  search,
  setSearch,
  tasks,
  events,
}: {
  onNewTask: () => void;
  onMenu: () => void;
  search: string;
  setSearch: (value: string) => void;
  tasks: PlannerTask[];
  events: PlannerEvent[];
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dueReminders = useDueReminders();
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const notifications = [
    ...dueReminders,
    ...tasks
      .filter((task) => !task.done && task.dueDate && task.dueDate <= today)
      .map((task) => ({
        id: `task-${task.id}`,
        title: task.title,
        detail: task.dueDate === today ? "Task is due today" : "Task is overdue",
        kind: "task",
      })),
    ...events
      .filter((event) => event.date === today)
      .map((event) => ({
        id: `event-${event.id}`,
        title: event.title,
        detail: `Today's event - ${event.startTime}`,
        kind: "event",
      })),
  ];

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button onClick={onMenu} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open navigation">
          <Menu size={21} />
        </button>
        <div className="relative hidden w-full max-w-[340px] sm:block">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search anything..."
            className="h-10 w-full rounded-xl border border-slate-100 bg-slate-50 pl-10 pr-4 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-violet-200 focus:bg-white"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] text-slate-400">Ctrl K</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden text-xs font-medium text-slate-400 md:block">
          {now.toLocaleDateString("en-KE", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 text-slate-500 transition hover:bg-slate-50"
          >
            <Bell size={18} />
            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[9px] font-bold text-white">
                {notifications.length > 9 ? "9+" : notifications.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Notifications</h2>
                  <p className="mt-0.5 text-[10px] text-slate-400">Reminders from your planner</p>
                </div>
                <span className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold text-violet-600">
                  {notifications.length} {notifications.length === 1 ? "reminder" : "reminders"}
                </span>
              </div>

              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="rounded-xl bg-slate-50 px-3 py-5 text-center">
                    <Bell size={20} className="mx-auto text-slate-300" />
                    <p className="mt-2 text-xs font-semibold text-slate-600">You're all caught up</p>
                    <p className="mt-1 text-[10px] text-slate-400">No overdue tasks or events scheduled for today.</p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        item.kind === "task" ? "bg-rose-50 text-rose-500" : "bg-violet-50 text-violet-500"
                      }`}>
                        {item.kind === "task" ? <ListTodo size={15} /> : <CalendarDays size={15} />}
                      </span>
                      <div className="min-w-0">
                        <p className="break-words text-xs font-semibold text-slate-700">{item.title}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{item.detail}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="mt-3 w-full rounded-xl border border-slate-100 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          )}
        </div>

        <button type="button" onClick={onNewTask} className="flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white shadow-md shadow-violet-200 transition hover:bg-violet-700">
          <Plus size={16} />
          <span className="hidden sm:inline">New task</span>
        </button>
      </div>
    </header>
  );
}
function WelcomeBanner({ onViewPlanner }: { onViewPlanner: () => void }) {
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-r from-[#7768d9] via-[#8a7de0] to-[#a39be9] px-6 py-7 text-white shadow-sm md:px-9 md:py-8">
      <div className="absolute -right-10 -top-24 -z-10 h-72 w-72 rounded-full border-[35px] border-white/10" />
      <div className="absolute right-36 top-16 -z-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-20 right-20 -z-10 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="max-w-xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white/90">
          <Sparkles size={12} /> YOUR DAY, YOUR WAY
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight md:text-[30px]">
          Good afternoon!
        </h1>
        <p className="mt-2 max-w-md text-xs leading-6 text-white/80 md:text-sm">
          Make today count. A little progress each day adds up to remarkable results.
          Let&apos;s make your plans happen.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onViewPlanner} className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-violet-700 shadow-sm transition hover:bg-violet-50">
            View my planner
          </button>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/80">
            <Zap size={14} /> You&apos;re building great momentum
          </span>
        </div>
      </div>
      <div className="absolute bottom-0 right-5 hidden h-full w-[34%] items-end justify-center md:flex">
        <div className="relative mb-[-25px] flex h-44 w-44 items-center justify-center rounded-t-full bg-white/10">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/25 bg-white/10">
            <Target size={54} strokeWidth={1.1} className="text-white/90" />
          </div>
        </div>
      </div>
    </section>
  );
}

function FocusCard({
  tasks,
  toggleTask,
}: {
  tasks: typeof initialTasks;
  toggleTask: (id: number) => void;
}) {
  const completed = tasks.filter((task) => task.done).length;

  return (
    <section className="dashboard-card">
      <SectionHeading title="Today's Focus" subtitle={`${completed} of ${tasks.length} tasks completed`} action="View all" />
      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-violet-500 transition-all duration-300"
          style={{ width: `${(completed / tasks.length) * 100}%` }}
        />
      </div>
      <div className="space-y-2">
        {tasks.map((task) => (
          <button
            key={task.id}
            onClick={() => toggleTask(task.id)}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-slate-50"
          >
            <span className={`flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-md border transition ${
              task.done ? "border-violet-500 bg-violet-500 text-white" : "border-slate-300 bg-white text-transparent"
            }`}>
              <Check size={12} strokeWidth={3} />
            </span>
            <span className={`min-w-0 flex-1 text-xs font-medium ${
              task.done ? "text-slate-400 line-through" : "text-slate-700"
            }`}>{task.title}</span>
            <span className="flex shrink-0 items-center gap-1 text-[10px] text-slate-400">
              <Clock3 size={12} /> {task.time}
            </span>
          </button>
        ))}
      </div>
      <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 py-3 text-xs font-semibold text-violet-600 transition hover:border-violet-200 hover:bg-violet-50">
        <Plus size={15} /> Add a task
      </button>
    </section>
  );
}

function HabitCard({
  habits,
  onViewAll,
}: {
  habits: PlannerHabit[];
  onViewAll: () => void;
}) {
  const today = new Date();
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weekStartKey = [
    monday.getFullYear(),
    String(monday.getMonth() + 1).padStart(2, "0"),
    String(monday.getDate()).padStart(2, "0"),
  ].join("-");

  const colors = ["#a78bfa", "#2dd4bf", "#60a5fa", "#fbbf24"];

  return (
    <section className="dashboard-card">
      <SectionHeading
        title="Habit Tracker"
        subtitle="Your daily routines"
        action="See all"
        onAction={onViewAll}
      />

      {habits.length === 0 ? (
        <div className="py-7 text-center">
          <p className="text-sm font-semibold text-slate-600">
            Your habit journey starts here
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Add your first habit to track your progress.
          </p>
          <button
            type="button"
            onClick={onViewAll}
            className="mt-4 rounded-xl bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-600 transition hover:bg-violet-100"
          >
            Create a habit
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6">
          {habits.slice(0, 4).map((habit, index) => {
            const completedThisWeek = habit.completedDates.filter(
              (date) => date >= weekStartKey && date <= todayKey
            ).length;

            const progress = Math.min(
              100,
              Math.round((completedThisWeek / habit.target) * 100)
            );

            return (
              <div key={habit.id} className="flex flex-col items-center">
                <div
                  className="relative flex h-[82px] w-[82px] items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(${colors[index % colors.length]} ${progress * 3.6}deg, #f1f2f7 0deg)`,
                  }}
                >
                  <div className="flex h-[66px] w-[66px] items-center justify-center rounded-full bg-white text-sm font-bold text-slate-700">
                    {progress}%
                  </div>
                </div>
                <p className="mt-2 text-xs font-bold text-slate-700">
                  {habit.name}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  {completedThisWeek}/{habit.target}{" "}
                  {habit.frequency === "Daily" ? "days" : "sessions"} this week
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
function FinanceCard({
  entries,
  budgets,
  onViewAll,
}: {
  entries: FinanceEntry[];
  budgets: FinanceBudget[];
  onViewAll: () => void;
}) {
  const today = new Date();
  const year = today.getFullYear();
  const monthIndex = today.getMonth();
  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  const monthLabel = today.toLocaleDateString("en-KE", {
    month: "long",
    year: "numeric",
  });

  const monthEntries = entries.filter((entry) =>
    entry.date.startsWith(monthKey)
  );
  const monthBudgets = budgets.filter(
    (budget) => budget.month === monthKey
  );

  const income = monthEntries
    .filter((entry) => entry.type === "Income")
    .reduce((total, entry) => total + entry.amount, 0);

  const expenses = monthEntries
    .filter((entry) => entry.type === "Expense")
    .reduce((total, entry) => total + entry.amount, 0);

  const totalBudget = monthBudgets.reduce(
    (total, budget) => total + budget.limit,
    0
  );

  const remaining = totalBudget - expenses;
  const percent = totalBudget > 0
    ? Math.min(100, Math.round((expenses / totalBudget) * 100))
    : 0;

  const formatMoney = (amount: number) =>
    `KSh ${Math.round(amount).toLocaleString("en-KE")}`;

  const categoryColors = [
    "bg-violet-400",
    "bg-teal-400",
    "bg-amber-400",
    "bg-blue-400",
    "bg-pink-400",
  ];

  return (
    <section className="dashboard-card">
      <SectionHeading
        title="Monthly Budget"
        subtitle={`${monthLabel} overview`}
        action="Details"
        onAction={onViewAll}
      />

      <div className="rounded-2xl bg-gradient-to-br from-[#eef0ff] to-[#f5f1ff] p-4">
        <p className="text-[10px] font-semibold text-slate-500">
          Total monthly budget
        </p>
        <p className="mt-1 text-[26px] font-extrabold tracking-tight text-slate-800">
          {formatMoney(totalBudget)}
        </p>

        <div className="mt-4 flex items-center justify-between text-[10px]">
          <span className="font-semibold text-slate-600">
            {formatMoney(expenses)} spent
          </span>
          <span className="font-bold text-violet-700">{percent}%</span>
        </div>

        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
          <div
            className="h-full rounded-full bg-violet-500 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className={`mt-2 text-[10px] ${remaining < 0 ? "font-semibold text-rose-600" : "text-slate-500"}`}>
          {remaining < 0
            ? `${formatMoney(Math.abs(remaining))} over budget`
            : `${formatMoney(remaining)} remaining`}
        </p>

        <div className="mt-3 flex justify-between border-t border-violet-100 pt-3 text-[10px]">
          <span className="text-slate-500">
            Income: <strong className="text-emerald-700">{formatMoney(income)}</strong>
          </span>
          <span className="text-slate-500">
            Expenses: <strong className="text-slate-700">{formatMoney(expenses)}</strong>
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {monthBudgets.length > 0 ? (
          monthBudgets.map((budget, index) => {
            const categorySpent = monthEntries
              .filter(
                (entry) =>
                  entry.type === "Expense" &&
                  entry.category === budget.category
              )
              .reduce((total, entry) => total + entry.amount, 0);

            const categoryPercent = budget.limit > 0
              ? Math.min(100, Math.round((categorySpent / budget.limit) * 100))
              : 0;

            return (
              <div key={budget.id}>
                <div className="mb-1.5 flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-600">
                    {budget.category}
                  </span>
                  <span className="text-slate-400">
                    {formatMoney(categorySpent)} / {formatMoney(budget.limit)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${categoryColors[index % categoryColors.length]}`}
                    style={{ width: `${categoryPercent}%` }}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <p className="py-2 text-center text-[11px] text-slate-400">
            No budgets added for this month yet.
          </p>
        )}
      </div>
    </section>
  );
}
function GoalsCard({
  goals,
  onViewAll,
}: {
  goals: PlannerGoal[];
  onViewAll: () => void;
}) {
  const goalColors = ["bg-violet-400", "bg-teal-400", "bg-blue-400"];

  return (
    <section className="dashboard-card">
      <SectionHeading
        title="Upcoming Goals"
        subtitle="Keep moving forward"
        action="All goals"
        onAction={onViewAll}
      />
      <div className="space-y-5">
        {goals.length === 0 ? (
          <p className="py-4 text-center text-xs text-slate-400">
            Your goals will appear here when you add them.
          </p>
        ) : (
          goals.slice(0, 3).map((goal, index) => {
            const percentage = goal.target > 0
              ? Math.min(100, Math.round((goal.progress / goal.target) * 100))
              : 0;

            return (
              <div key={goal.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-700">{goal.title}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {goal.category} ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Due {goal.dueDate}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-600">{percentage}%</span>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${goalColors[index % goalColors.length]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function RecommendationsCard() {
  return (
    <section className="dashboard-card">
      <SectionHeading title="AI Recommendations" subtitle="A little guidance for your day" />
      <div className="space-y-3">
        <div className="rounded-xl bg-violet-50 p-3.5">
          <div className="flex items-center gap-2 text-violet-700">
            <Zap size={15} />
            <span className="text-[11px] font-bold">Focus suggestion</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Try a 25-minute focus session for your database exercises.
          </p>
        </div>
        <div className="rounded-xl bg-teal-50 p-3.5">
          <div className="flex items-center gap-2 text-teal-700">
            <Coffee size={15} />
            <span className="text-[11px] font-bold">Wellness reminder</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            Take a short break and remember to stay hydrated.
          </p>
        </div>
      </div>
      <button className="mt-4 flex items-center gap-2 text-xs font-semibold text-violet-600 hover:text-violet-800">
        Explore recommendations <ArrowRight size={14} />
      </button>
    </section>
  );
}

function DocumentsCard() {
  return (
    <section className="dashboard-card">
      <SectionHeading title="Recent Documents" subtitle="Your recently accessed files" action="View all" />
      <div className="space-y-3">
        {[
          { title: "Weekly study plan", type: "PDF document", color: "bg-rose-50 text-rose-500" },
          { title: "Project notes", type: "Text document", color: "bg-blue-50 text-blue-500" },
          { title: "December goals", type: "PDF document", color: "bg-violet-50 text-violet-500" },
        ].map((doc) => (
          <div key={doc.title} className="flex items-center gap-3">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${doc.color}`}>
              <FileText size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-slate-700">{doc.title}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">{doc.type}</p>
            </div>
            <MoreHorizontal size={17} className="text-slate-400" />
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductivityCard() {
  return (
    <section className="dashboard-card">
      <SectionHeading title="This Week" subtitle="Your productivity overview" action="This month" />
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-[27px] font-extrabold tracking-tight text-slate-800">76%</p>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
            <ArrowUpRight size={13} /> 12% from last week
          </p>
        </div>
        <span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-[10px] font-semibold text-violet-600">Weekly average</span>
      </div>
      <div className="flex h-[132px] items-end justify-between gap-3">
        {week.map((item) => (
          <div key={item.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <div className="flex h-full w-full items-end overflow-hidden rounded-t-lg bg-slate-50">
              <div
                className={`w-full rounded-t-lg transition-all ${item.day === "Wed" ? "bg-violet-500" : "bg-violet-200"}`}
                style={{ height: `${item.value}%` }}
              />
            </div>
            <span className={`text-[10px] ${item.day === "Wed" ? "font-bold text-violet-700" : "text-slate-400"}`}>{item.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function WellnessCard({ onViewDetails }: { onViewDetails: () => void }) {
  return (
    <section className="dashboard-card">
      <SectionHeading title="Wellness" subtitle="Your overall wellbeing" action="View details" onAction={onViewDetails} />
      <div className="flex items-center gap-5">
        <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center rounded-full" style={{ background: "conic-gradient(#2dd4bf 82%, #edf5f4 0)" }}>
          <div className="flex h-[84px] w-[84px] flex-col items-center justify-center rounded-full bg-white">
            <span className="text-[25px] font-extrabold text-slate-800">82</span>
            <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Great</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-[10px]">
              <span className="font-semibold text-slate-600">Sleep</span>
              <span className="text-slate-400">7.5 hrs</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full w-[78%] rounded-full bg-violet-400" /></div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[10px]">
              <span className="font-semibold text-slate-600">Activity</span>
              <span className="text-slate-400">65%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full w-[65%] rounded-full bg-teal-400" /></div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[10px]">
              <span className="font-semibold text-slate-600">Mindfulness</span>
              <span className="text-slate-400">90%</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100"><div className="h-full w-[90%] rounded-full bg-blue-400" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [active, setActive] = useState("Overview");
  const [theme, setTheme] = useState<Theme>("blush");
  const [themeReady, setThemeReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data, update: updateData } = usePlannerData(initialTasks);
  const tasks = data.tasks;

  useEffect(() => {
    const saved = window.localStorage.getItem("mylifeplanner-theme");
    if (saved === "blush" || saved === "lavender" || saved === "champagne" || saved === "sage") {
      setTheme(saved);
    }
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    window.localStorage.setItem("mylifeplanner-theme", theme);
    document.documentElement.dataset.theme = theme;
  }, [theme, themeReady]);

  function addTask(title: string, dueDate: string, priority: PlannerTask["priority"]) {
    updateData("tasks", (current) => [
      ...current,
      { id: Date.now(), title, time: "Anytime", done: false, dueDate, priority },
    ]);
  }

  function updateTask(id: number, changes: Partial<PlannerTask>) {
    updateData("tasks", (current) =>
      current.map((task) => task.id === id ? { ...task, ...changes } : task)
    );
  }

  function deleteTask(id: number) {
    updateData("tasks", (current) => current.filter((task) => task.id !== id));
  }

  function toggleTask(id: number) {
    updateData("tasks", (current) =>
      current.map((task) => task.id === id ? { ...task, done: !task.done } : task)
    );
  }

  function addEvent(event: Omit<PlannerEvent, "id">) {
    updateData("events", (current) => [
      ...current,
      { id: Date.now(), ...event },
    ]);
  }

  function updateEvent(id: number, changes: Partial<PlannerEvent>) {
    updateData("events", (current) =>
      current.map((event) => event.id === id ? { ...event, ...changes } : event)
    );
  }

  function deleteEvent(id: number) {
    updateData("events", (current) =>
      current.filter((event) => event.id !== id)
    );
  }

  function addScheduleBlock(block: Omit<ScheduleBlock, "id">) {
    updateData("scheduleBlocks", (current) => [
      ...current,
      { id: Date.now(), ...block },
    ]);
  }

  function deleteScheduleBlock(id: number) {
    updateData("scheduleBlocks", (current) =>
      current.filter((block) => block.id !== id)
    );
  }

  function addGoal(goal: Omit<PlannerGoal, "id">) {
    updateData("goals", (current) => [
      ...current,
      { id: Date.now(), ...goal },
    ]);
  }

  function updateGoal(id: number, changes: Partial<PlannerGoal>) {
    updateData("goals", (current) =>
      current.map((goal) => goal.id === id ? { ...goal, ...changes } : goal)
    );
  }

  function deleteGoal(id: number) {
    updateData("goals", (current) =>
      current.filter((goal) => goal.id !== id)
    );
  }
  function addHabit(habit: Omit<PlannerHabit, "id">) {
    updateData("habits", (current) => [
      ...current,
      { id: Date.now(), ...habit },
    ]);
  }

  function updateHabit(id: number, changes: Partial<PlannerHabit>) {
    updateData("habits", (current) =>
      current.map((habit) =>
        habit.id === id ? { ...habit, ...changes } : habit
      )
    );
  }

  function deleteHabit(id: number) {
    updateData("habits", (current) =>
      current.filter((habit) => habit.id !== id)
    );
  }

  function toggleHabitDate(id: number, date: string) {
    updateData("habits", (current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;

        const completed = habit.completedDates.includes(date);

        return {
          ...habit,
          completedDates: completed
            ? habit.completedDates.filter((item) => item !== date)
            : [...habit.completedDates, date],
        };
      })
    );
  }

  function addFinanceEntry(entry: Omit<FinanceEntry, "id">) {
    updateData("financeEntries", (current) => [
      ...current,
      { id: Date.now(), ...entry },
    ]);
  }

  function updateFinanceEntry(id: number, changes: Partial<FinanceEntry>) {
    updateData("financeEntries", (current) =>
      current.map((entry) =>
        entry.id === id ? { ...entry, ...changes } : entry
      )
    );
  }

  function deleteFinanceEntry(id: number) {
    updateData("financeEntries", (current) =>
      current.filter((entry) => entry.id !== id)
    );
  }

  function addBudget(budget: Omit<FinanceBudget, "id">) {
    updateData("budgets", (current) => [
      ...current,
      { id: Date.now(), ...budget },
    ]);
  }

  function updateBudget(id: number, changes: Partial<FinanceBudget>) {
    updateData("budgets", (current) =>
      current.map((budget) =>
        budget.id === id ? { ...budget, ...changes } : budget
      )
    );
  }

  function deleteBudget(id: number) {
    updateData("budgets", (current) =>
      current.filter((budget) => budget.id !== id)
    );
  }
  function addWellnessEntry(entry: Omit<WellnessEntry, "id">) {
    updateData("wellnessEntries", (current) => [
      ...current,
      { id: Date.now(), ...entry },
    ]);
  }

  function updateWellnessEntry(id: number, changes: Partial<WellnessEntry>) {
    updateData("wellnessEntries", (current) =>
      current.map((entry) => entry.id === id ? { ...entry, ...changes } : entry)
    );
  }

  function deleteWellnessEntry(id: number) {
    updateData("wellnessEntries", (current) =>
      current.filter((entry) => entry.id !== id)
    );
  }

  function addJournalEntry(entry: Omit<JournalEntry, "id">) {
    updateData("journalEntries", (current) => [
      ...current,
      { id: Date.now(), ...entry },
    ]);
  }

  function deleteJournalEntry(id: number) {
    updateData("journalEntries", (current) =>
      current.filter((entry) => entry.id !== id)
    );
  }
  return (
    <div data-theme={theme} className="planner-shell">
      <div className="flex min-h-screen">
        <Sidebar
          active={active}
          setActive={setActive}
          open={menuOpen}
          close={() => setMenuOpen(false)}
        />

        <div className="min-w-0 flex-1">
          <Topbar
            onMenu={() => setMenuOpen(true)}
            onNewTask={() => { setActive("Tasks"); setMenuOpen(false); }}
            search={search}
            setSearch={setSearch}
            tasks={tasks}
            events={data.events}
          />

          <main className="mx-auto max-w-[1600px] px-5 py-7 md:px-8 md:py-9">
            {active === "Settings" ? (
              <AppearanceSettings theme={theme} setTheme={setTheme} />
            ) : active === "Wellness" ? (
              <WellnessSection
                entries={data.wellnessEntries}
                journalEntries={data.journalEntries}
                onAddEntry={addWellnessEntry}
                onUpdateEntry={updateWellnessEntry}
                onDeleteEntry={deleteWellnessEntry}
                onAddJournal={addJournalEntry}
                onDeleteJournal={deleteJournalEntry}
              />            ) : active === "Goals" ? (
              <GoalsSection
                goals={data.goals}
                onAdd={addGoal}
                onUpdate={updateGoal}
                onDelete={deleteGoal}
              />
            ) : active === "Habits" ? (
              <HabitsSection
                habits={data.habits}
                onAdd={addHabit}
                onUpdate={updateHabit}
                onDelete={deleteHabit}
                onToggleDate={toggleHabitDate}
              />            ) : active === "Finance" ? (
              <FinanceSection
                entries={data.financeEntries}
                budgets={data.budgets}
                onAddEntry={addFinanceEntry}
                onUpdateEntry={updateFinanceEntry}
                onDeleteEntry={deleteFinanceEntry}
                onAddBudget={addBudget}
                onUpdateBudget={updateBudget}
                onDeleteBudget={deleteBudget}
              />
) : active === "Planner" ? (
              <PlannerSection
                events={data.events}
                scheduleBlocks={data.scheduleBlocks}
                onAddEvent={addEvent}
                onUpdateEvent={updateEvent}
                onDeleteEvent={deleteEvent}
                onAddBlock={addScheduleBlock}
                onDeleteBlock={deleteScheduleBlock}
              />
            ) : active === "Documents" ? (
              <DocumentsSection documents={data.documents} onUpdate={(change) => updateData("documents", change)} />
            ) : active === "Tasks" ? (
              <TasksSection
                tasks={tasks}
                onAdd={addTask}
                onToggle={toggleTask}
                onDelete={deleteTask}
                onUpdate={updateTask}
              />
            ) : (
            <>
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-violet-600">YOUR PERSONAL DASHBOARD</p>
                <h1 className="mt-1 text-[23px] font-extrabold tracking-tight text-slate-800">Overview</h1>
                <p className="mt-1 text-xs text-slate-400">Here&apos;s what&apos;s happening in your world today.</p>
              </div>
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 shadow-sm">
                <CalendarDays size={15} /> Today <ChevronDown size={14} />
              </button>
            </div>

            <WelcomeBanner onViewPlanner={() => setActive("Planner")} />

            <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
              <div className="space-y-5 xl:col-span-8">
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <FocusCard tasks={tasks} toggleTask={toggleTask} />
                  <HabitCard habits={data.habits} onViewAll={() => setActive("Habits")} />
                </div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <GoalsCard goals={data.goals} onViewAll={() => setActive("Goals")} />
                  <FinanceCard entries={data.financeEntries} budgets={data.budgets} onViewAll={() => setActive("Finance")} />
                </div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  <ProductivityCard />
                  <WellnessCard onViewDetails={() => setActive("Wellness")} />
                </div>
              </div>

              <div className="space-y-5 xl:col-span-4">
                <RecommendationsCard />
                <DocumentsCard />
                <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-[#f1efff] to-[#f8f7ff] p-5">
                  <div className="flex items-center gap-2 text-violet-700">
                    <Target size={17} />
                    <p className="text-xs font-bold">A little reminder</p>
                  </div>
                  <p className="mt-3 text-sm font-semibold leading-6 text-slate-700">
                    Progress is better than perfection.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Focus on what you can do today. Your future self will thank you.
                  </p>
                </div>
              </div>
            </div>

            <footer className="mt-9 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 py-5 text-[10px] text-slate-400">
              <span>MyLifePlanner ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â· Your life, thoughtfully organized.</span>
              <span className="flex items-center gap-1"><CircleHelp size={12} /> Made for your everyday progress</span>
            </footer>
            </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}









