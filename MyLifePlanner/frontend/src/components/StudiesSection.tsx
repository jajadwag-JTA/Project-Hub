"use client";

import { useEffect, useState } from "react";
import JournalNotesSection from "./JournalNotesSection";
import {
  GraduationCap, LayoutDashboard, BookOpen, CalendarDays, Clock3,
  ClipboardList, FileCheck, NotebookPen, Target, BarChart3,
  Plus, Trash2, CheckCircle2, Circle, Bell,
} from "lucide-react";

type StudyRecord = {
  id: string;
  title: string;
  date: string;
  notes: string;
  status: "Not started" | "In progress" | "Completed";
};

type StudyData = {
  courses: StudyRecord[];
  timetable: StudyRecord[];
  assignments: StudyRecord[];
  exams: StudyRecord[];
  resources: StudyRecord[];
  goals: StudyRecord[];
  dailyPlan: string;
};

const emptyData: StudyData = {
  courses: [],
  timetable: [],
  assignments: [],
  exams: [],
  resources: [],
  goals: [],
  dailyPlan: "",
};

const sections = [
  { label: "Daily Journal", icon: NotebookPen },
  { label: "Notes & Documentation", icon: NotebookPen },
  { label: "Study Dashboard", icon: LayoutDashboard },
  { label: "Courses & Subjects", icon: BookOpen },
  { label: "Study Timetable", icon: CalendarDays },
  { label: "Daily Study Plan", icon: Clock3 },
  { label: "Assignments", icon: ClipboardList },
  { label: "Exams & Tests", icon: FileCheck },
  { label: "Notes & Learning Resources", icon: NotebookPen },
  { label: "Study Goals", icon: Target },
  { label: "Progress & Reports", icon: BarChart3 },
];

const sectionData: Record<string, keyof Pick<StudyData,
  "courses" | "timetable" | "assignments" | "exams" | "resources" | "goals"
>> = {
  "Courses & Subjects": "courses",
  "Study Timetable": "timetable",
  Assignments: "assignments",
  "Exams & Tests": "exams",
  "Notes & Learning Resources": "resources",
  "Study Goals": "goals",
};

export default function StudiesSection() {
  const [data, setData] = useState<StudyData>(emptyData);
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState("Study Dashboard");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<StudyRecord["status"]>("Not started");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("mylifeplanner_studies_v1");
      if (saved) setData({ ...emptyData, ...JSON.parse(saved) });
    } catch {
      console.error("Could not load Studies workspace data.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("mylifeplanner_studies_v1", JSON.stringify(data));
    } catch {
      console.error("Could not save Studies workspace data.");
    }
  }, [data, ready]);

  const allAssignments = data.assignments;
  const completed = allAssignments.filter((item) => item.status === "Completed").length;
  const inProgress = allAssignments.filter((item) => item.status === "In progress").length;
  const today = new Date().toISOString().slice(0, 10);
  const dueToday = allAssignments.filter((item) => item.date === today && item.status !== "Completed").length;

  function addRecord() {
    if (!title.trim()) return;
    const key = sectionData[section];
    if (!key) return;
    const record: StudyRecord = {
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

  function deleteRecord(key: keyof StudyData, id: string) {
    const records = data[key];
    if (!Array.isArray(records)) return;
    setData((current) => ({
      ...current,
      [key]: (current[key] as StudyRecord[]).filter((item) => item.id !== id),
    }));
  }

  function updateAssignmentStatus(id: string) {
    setData((current) => ({
      ...current,
      assignments: current.assignments.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "Completed" ? "Not started" : "Completed" }
          : item
      ),
    }));
  }

  const activeKey = sectionData[section];
  const records = activeKey ? data[activeKey] : [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950 p-6 text-white md:p-8">
        <div className="flex items-center gap-2 text-sm font-semibold text-violet-200">
          <GraduationCap size={19} /> PERSONAL LEARNING WORKSPACE
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">
          {section}
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          {new Date().toLocaleDateString(undefined, {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
          })}
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          Organise your courses, plan study sessions, manage assignments and exams,
          and track your learning progress.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {sections.map(({ label, icon: Icon }) => (
          <button
            key={label}
            onClick={() => setSection(label)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              section === label
                ? "bg-violet-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {section === "Study Dashboard" && (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              { label: "Courses & subjects", value: data.courses.length, icon: BookOpen },
              { label: "Assignments in progress", value: inProgress, icon: ClipboardList },
              { label: "Due today", value: dueToday, icon: Bell },
              { label: "Assignments completed", value: completed, icon: CheckCircle2 },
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
              <h2 className="font-bold text-slate-800">Today's study plan</h2>
              <p className="mt-1 text-xs text-slate-400">Your learning priorities for today</p>
              <textarea
                value={data.dailyPlan}
                onChange={(event) => setData((current) => ({ ...current, dailyPlan: event.target.value }))}
                placeholder="List the subjects, topics and learning activities you want to cover..."
                className="mt-4 min-h-36 w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-700 outline-none focus:border-violet-400"
              />
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5">
              <h2 className="font-bold text-slate-800">Upcoming assignments</h2>
              <p className="mt-1 text-xs text-slate-400">Your next learning deadlines</p>
              <div className="mt-4 space-y-3">
                {allAssignments
                  .filter((item) => item.status !== "Completed")
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .slice(0, 5)
                  .map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-700">{item.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.date || "No due date"}</p>
                      </div>
                      <span className="shrink-0 text-xs text-violet-600">{item.status}</span>
                    </div>
                  ))}
                {allAssignments.filter((item) => item.status !== "Completed").length === 0 && (
                  <p className="py-6 text-center text-sm text-slate-400">No outstanding assignments yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {section === "Daily Study Plan" && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <h2 className="font-bold text-slate-800">Daily study plan</h2>
          <p className="mt-1 text-xs text-slate-400">Capture subjects, topics, study sessions and priorities.</p>
          <textarea
            value={data.dailyPlan}
            onChange={(event) => setData((current) => ({ ...current, dailyPlan: event.target.value }))}
            placeholder="What will you study today? Add topics, session times and expected outcomes..."
            className="mt-4 min-h-64 w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-violet-400"
          />
        </div>
      )}

      {section === "Progress & Reports" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ["Courses & subjects", data.courses.length],
            ["Assignments completed", completed],
            ["Assignments in progress", inProgress],
            ["Outstanding assignments", allAssignments.length - completed],
            ["Exams & tests", data.exams.length],
            ["Study goals", data.goals.length],
            ["Learning resources", data.resources.length],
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
            <p className="mt-1 text-xs text-slate-400">
              Create and manage records in your independent Studies workspace.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Title, course, subject or topic"
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
            />
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
            />
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Notes, details, topics or expected outcome"
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400 md:col-span-2"
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as StudyRecord["status"])}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-violet-400"
            >
              <option>Not started</option>
              <option>In progress</option>
              <option>Completed</option>
            </select>
            <button
              onClick={addRecord}
              disabled={!title.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-40"
            >
              <Plus size={16} /> Add record
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {records.map((item) => (
              <div key={item.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {section === "Assignments" && (
                    <button
                      onClick={() => updateAssignmentStatus(item.id)}
                      aria-label="Toggle assignment completion"
                      className="mt-0.5 text-violet-600"
                    >
                      {item.status === "Completed" ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                    </button>
                  )}
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold text-slate-800 ${item.status === "Completed" ? "line-through opacity-60" : ""}`}>
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.date || "No date"} · {item.status}</p>
                    {item.notes && (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{item.notes}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteRecord(activeKey, item.id)}
                  aria-label="Delete record"
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {records.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">No records here yet. Add your first one above.</p>
            )}
          </div>
        </div>
      )}
      {section === "Daily Journal" && (
        <JournalNotesSection workspace="Studies" mode="journal" />
      )}

      {section === "Notes & Documentation" && (
        <JournalNotesSection workspace="Studies" mode="notes" />
      )}
    </div>
  );
}

