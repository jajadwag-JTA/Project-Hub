"use client";

import { useEffect, useState } from "react";
import JournalNotesSection from "./JournalNotesSection";
import { BriefcaseBusiness, CalendarDays, CheckCircle2, Circle, Clock3, FolderKanban, ListTodo, Plus, Trash2, Users, Bell, Award, BarChart3, LayoutDashboard, NotebookPen } from "lucide-react";

type WorkRecord = {
  id: string;
  title: string;
  date: string;
  notes: string;
  status: "Not started" | "In progress" | "Completed";
};

type WorkData = {
  tasks: WorkRecord[];
  projects: WorkRecord[];
  schedule: WorkRecord[];
  reminders: WorkRecord[];
  meetings: WorkRecord[];
  achievements: WorkRecord[];
  dailyPlan: string;
};

const emptyData: WorkData = {
  tasks: [],
  projects: [],
  schedule: [],
  reminders: [],
  meetings: [],
  achievements: [],
  dailyPlan: "",
};

const sections = [
  { label: "Daily Journal", icon: NotebookPen },
  { label: "Notes & Documentation", icon: NotebookPen },
  { label: "Work Dashboard", icon: LayoutDashboard },
  { label: "Daily Plan", icon: CalendarDays },
  { label: "Schedule", icon: Clock3 },
  { label: "Tasks & Assignments", icon: ListTodo },
  { label: "Projects", icon: FolderKanban },
  { label: "Reminders", icon: Bell },
  { label: "Meetings & Follow-ups", icon: Users },
  { label: "Work Reports", icon: BarChart3 },
  { label: "Achievements", icon: Award },
];

const sectionData: Record<string, keyof Pick<WorkData, "tasks" | "projects" | "schedule" | "reminders" | "meetings" | "achievements">> = {
  "Tasks & Assignments": "tasks",
  Projects: "projects",
  Schedule: "schedule",
  Reminders: "reminders",
  "Meetings & Follow-ups": "meetings",
  Achievements: "achievements",
};

export default function WorkSection() {
  const [data, setData] = useState<WorkData>(emptyData);
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState("Work Dashboard");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<WorkRecord["status"]>("Not started");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mylifeplanner_work_v1");
      if (saved) setData({ ...emptyData, ...JSON.parse(saved) });
    } catch {
      console.error("Could not load Work workspace data.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem("mylifeplanner_work_v1", JSON.stringify(data));
      } catch {
        console.error("Could not save Work workspace data.");
      }
    }
  }, [data, ready]);

  const today = new Date().toISOString().slice(0, 10);
  const allTasks = data.tasks;
  const completed = allTasks.filter((item) => item.status === "Completed").length;
  const inProgress = allTasks.filter((item) => item.status === "In progress").length;
  const dueToday = allTasks.filter((item) => item.date === today && item.status !== "Completed").length;

  function addRecord() {
    if (!title.trim()) return;
    const key = sectionData[section];
    if (!key) return;
    const record: WorkRecord = {
      id: crypto.randomUUID(),
      title: title.trim(),
      date,
      notes: notes.trim(),
      status,
    };
    setData((current) => ({ ...current, [key]: [...current[key], record] }));
    setTitle("");
    setNotes("");
    setStatus("Not started");
  }

  function deleteRecord(key: keyof WorkData, id: string) {
    const records = data[key];
    if (!Array.isArray(records)) return;
    setData((current) => ({
      ...current,
      [key]: (current[key] as WorkRecord[]).filter((item) => item.id !== id),
    }));
  }

  function updateTaskStatus(id: string, next: WorkRecord["status"]) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((item) => item.id === id ? { ...item, status: next } : item),
    }));
  }

  const activeKey = sectionData[section];
  const records = activeKey ? data[activeKey] : [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 text-white md:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-indigo-200">
          <BriefcaseBusiness size={17} /> PROFESSIONAL WORKSPACE
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">
          {section === "Work Dashboard" ? "Work Dashboard" : section}
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          {new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Plan your work, manage responsibilities, track projects and keep a clear record of your professional progress.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {sections.map(({ label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => setSection(label)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              section === label ? "bg-violet-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {section === "Work Dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              { label: "Total tasks", value: allTasks.length, icon: ListTodo },
              { label: "In progress", value: inProgress, icon: Clock3 },
              { label: "Due today", value: dueToday, icon: Bell },
              { label: "Completed", value: completed, icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold">{label}</span>
                  <Icon size={18} />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-slate-800">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-5">
              <h2 className="font-bold text-slate-800">Today's work plan</h2>
              <p className="mt-1 text-xs text-slate-400">Your professional priorities for the day</p>
              <textarea
                value={data.dailyPlan}
                onChange={(event) => setData((current) => ({ ...current, dailyPlan: event.target.value }))}
                placeholder="Write your priorities, key activities and expected outcomes..."
                className="mt-4 min-h-36 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 outline-none focus:border-violet-400"
              />
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5">
              <h2 className="font-bold text-slate-800">Upcoming work</h2>
              <p className="mt-1 text-xs text-slate-400">Tasks with upcoming due dates</p>
              <div className="mt-4 space-y-3">
                {allTasks.filter((item) => item.status !== "Completed").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.date || "No due date"}</p>
                    </div>
                    <span className="shrink-0 text-xs text-violet-600">{item.status}</span>
                  </div>
                ))}
                {allTasks.filter((item) => item.status !== "Completed").length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-400">No outstanding work tasks yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {section === "Daily Plan" && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <h2 className="font-bold text-slate-800">Daily work plan</h2>
          <p className="mt-1 text-xs text-slate-400">Capture priorities, planned activities and expected outcomes.</p>
          <textarea
            value={data.dailyPlan}
            onChange={(event) => setData((current) => ({ ...current, dailyPlan: event.target.value }))}
            placeholder="What do you need to accomplish today?"
            className="mt-4 min-h-64 w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-violet-400"
          />
        </div>
      )}

      {section === "Work Reports" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ["Tasks completed", completed],
            ["Tasks in progress", inProgress],
            ["Outstanding tasks", allTasks.length - completed],
            ["Projects recorded", data.projects.length],
            ["Meetings recorded", data.meetings.length],
            ["Achievements recorded", data.achievements.length],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-100 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500">{label}</p>
              <p className="mt-2 text-3xl font-extrabold text-slate-800">{value}</p>
            </div>
          ))}
        </div>
      )}

      {activeKey && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="mb-5">
            <h2 className="font-bold text-slate-800">{section}</h2>
            <p className="mt-1 text-xs text-slate-400">Create and manage records in your independent Work workspace.</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title or description" className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400" />
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400" />
            <input value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Notes, details or expected outcome" className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400 md:col-span-2" />
            <select value={status} onChange={(event) => setStatus(event.target.value as WorkRecord["status"])} className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400">
              <option>Not started</option>
              <option>In progress</option>
              <option>Completed</option>
            </select>
            <button onClick={addRecord} disabled={!title.trim()} className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-40">
              <Plus size={16} /> Add record
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {records.map((item) => (
              <div key={item.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {section === "Tasks & Assignments" && (
                    <button onClick={() => updateTaskStatus(item.id, item.status === "Completed" ? "Not started" : "Completed")} aria-label="Toggle task completion" className="mt-0.5 text-violet-600">
                      {item.status === "Completed" ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                    </button>
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold text-slate-800 ${item.status === "Completed" ? "line-through opacity-60" : ""}`}>{item.title}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.date || "No date"} · {item.status}</p>
                    {item.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.notes}</p>}
                  </div>
                </div>
                <button onClick={() => deleteRecord(activeKey, item.id)} aria-label="Delete record" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {records.length === 0 && <p className="py-8 text-center text-sm text-slate-400">No records here yet. Add your first one above.</p>}
          </div>
        </div>
      )}
      {section === "Daily Journal" && (
        <JournalNotesSection workspace="Work" mode="journal" />
      )}

      {section === "Notes & Documentation" && (
        <JournalNotesSection workspace="Work" mode="notes" />
      )}
    </div>
  );
}


