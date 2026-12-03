"use client";

import { useEffect, useState, type ComponentProps, type FormEvent } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import PlannerSection from "./PlannerSection";
import { readStored, writeStored } from "../lib/storage";

type Kind = "Memories" | "Occasions" | "Deadlines" | "Reminders";
type Item = { id: number; kind: Kind; title: string; date: string; time: string; notes: string; yearly: boolean; done: boolean };

const KEY = "mylifeplanner-planner-extras";
const CHANGED = "planner-extras-changed";
const tabs = ["Events", "Memories", "Occasions", "Deadlines", "Reminders"] as const;
const empty = { title: "", date: "", time: "09:00", notes: "", yearly: true };
const notesLabel: Record<Kind, string> = {
  Memories: "What do you want to remember?",
  Occasions: "What are you planning?",
  Deadlines: "Notes (optional)",
  Reminders: "Notes (optional)",
};

const pad = (n: number) => String(n).padStart(2, "0");
const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function nextDate(item: Item) {
  if (item.kind !== "Occasions" || !item.yearly) return item.date;
  const today = dateKey(new Date());
  if (item.date >= today) return item.date;
  const [, month, day] = item.date.split("-").map(Number);
  let year = new Date().getFullYear();
  let next = dateKey(new Date(year, month - 1, day));
  if (next < today) next = dateKey(new Date(++year, month - 1, day));
  return next;
}

function daysLeft(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
}

function countdown(days: number) {
  if (days === 0) return "Today";
  if (days > 0) return `${days} ${days === 1 ? "day" : "days"} left`;
  return `${-days} ${days === -1 ? "day" : "days"} ago`;
}

export function useDueReminders() {
  const [due, setDue] = useState<{ id: string; title: string; detail: string; kind: string }[]>([]);
  useEffect(() => {
    function load() {
      const now = new Date();
      const stamp = `${dateKey(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      setDue(
        readStored<Item[]>(KEY, [])
          .filter((i) => i.kind === "Reminders" && !i.done && `${i.date} ${i.time}` <= stamp)
          .map((i) => ({ id: `reminder-${i.id}`, title: i.title, detail: `Reminder - ${i.date} ${i.time}`, kind: "event" }))
      );
    }
    load();
    window.addEventListener(CHANGED, load);
    const timer = window.setInterval(load, 30000);
    return () => {
      window.removeEventListener(CHANGED, load);
      window.clearInterval(timer);
    };
  }, []);
  return due;
}

export default function PlannerTabs(props: ComponentProps<typeof PlannerSection>) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Events");
  const [items, setItems] = useState<Item[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);

  useEffect(() => {
    setItems(readStored<Item[]>(KEY, []));
  }, []);

  function save(next: Item[]) {
    setItems(next);
    writeStored(KEY, next);
    window.dispatchEvent(new Event(CHANGED));
  }

  function reset() {
    setForm(empty);
    setEditing(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tab === "Events" || !form.title.trim() || !form.date) return;
    const values = { ...form, title: form.title.trim(), notes: form.notes.trim(), kind: tab };
    save(
      editing === null
        ? [...items, { ...values, id: Date.now(), done: false }]
        : items.map((i) => (i.id === editing ? { ...i, ...values } : i))
    );
    reset();
  }

  const visible = items
    .filter((i) => i.kind === tab)
    .sort((a, b) =>
      tab === "Memories"
        ? b.date.localeCompare(a.date)
        : `${nextDate(a)} ${a.time}`.localeCompare(`${nextDate(b)} ${b.time}`)
    );
  const field = "rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((name) => (
          <button key={name} type="button" onClick={() => { setTab(name); reset(); }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${tab === name ? "bg-violet-600 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>
            {name}
          </button>
        ))}
      </div>

      {tab === "Events" ? (
        <PlannerSection {...props} />
      ) : (
        <>
          <form onSubmit={submit} className="dashboard-card grid gap-3 sm:grid-cols-2">
            <h2 className="text-sm font-bold text-slate-800 sm:col-span-2">{editing === null ? "Add to" : "Edit in"} {tab}</h2>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" aria-label="Title" required className={field} />
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label="Date" required className={field} />
            {tab === "Reminders" && (
              <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} aria-label="Time" required className={field} />
            )}
            {tab === "Occasions" && (
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input type="checkbox" checked={form.yearly} onChange={(e) => setForm({ ...form, yearly: e.target.checked })} /> Repeats every year
              </label>
            )}
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder={notesLabel[tab]} aria-label="Notes" rows={3} className={`${field} sm:col-span-2`} />
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white">Save</button>
              {editing !== null && <button type="button" onClick={reset} className="px-4 text-xs text-slate-500">Cancel</button>}
            </div>
          </form>

          {visible.length === 0 && <p className="dashboard-card text-center text-xs text-slate-400">Nothing in {tab} yet.</p>}
          {visible.map((item) => {
            const date = nextDate(item);
            const days = daysLeft(date);
            const checkable = item.kind === "Deadlines" || item.kind === "Reminders";
            const overdue = checkable && !item.done && days < 0;
            return (
              <div key={item.id} className="dashboard-card flex items-start gap-3">
                {checkable && (
                  <button type="button" aria-label={item.done ? "Reopen" : "Mark done"}
                    onClick={() => save(items.map((i) => (i.id === item.id ? { ...i, done: !i.done } : i)))}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${item.done ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 text-transparent"}`}>
                    <Check size={14} />
                  </button>
                )}
                <div className="min-w-0 flex-1">
                  <p className={`break-words text-sm font-bold ${item.done ? "text-slate-400 line-through" : "text-slate-800"}`}>{item.title}</p>
                  <p className={`mt-1 text-xs ${overdue ? "font-semibold text-rose-600" : "text-slate-400"}`}>
                    {date}{item.kind === "Reminders" ? ` at ${item.time}` : ""}
                    {item.kind !== "Memories" && !item.done ? ` | ${overdue ? "Overdue, " : ""}${countdown(days)}` : ""}
                  </p>
                  {item.notes && <p className="mt-2 whitespace-pre-wrap break-words text-xs text-slate-500">{item.notes}</p>}
                </div>
                <button type="button" aria-label="Edit" onClick={() => { setEditing(item.id); setForm(item); }} className="p-1 text-slate-400"><Pencil size={15} /></button>
                <button type="button" aria-label="Delete" onClick={() => { if (window.confirm("Delete this entry?")) { save(items.filter((i) => i.id !== item.id)); reset(); } }} className="p-1 text-rose-400"><Trash2 size={15} /></button>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}