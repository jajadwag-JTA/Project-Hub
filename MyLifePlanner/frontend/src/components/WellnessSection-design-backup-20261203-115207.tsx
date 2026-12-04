"use client";

import { useMemo, useState } from "react";
import {
  Activity, BookHeart, Droplets, Heart, Moon, Pencil,
  Plus, Smile, Trash2, X, Sun,
} from "lucide-react";
import type { WellnessEntry, JournalEntry } from "../lib/types";

type Props = {
  entries: WellnessEntry[];
  journalEntries: JournalEntry[];
  onAddEntry: (entry: Omit<WellnessEntry, "id">) => void;
  onUpdateEntry: (id: number, changes: Partial<WellnessEntry>) => void;
  onDeleteEntry: (id: number) => void;
  onAddJournal: (entry: Omit<JournalEntry, "id">) => void;
  onDeleteJournal: (id: number) => void;
};

const todayKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const moods = [
  { label: "Amazing", emoji: "😁" },
  { label: "Good", emoji: "😊" },
  { label: "Okay", emoji: "😐" },
  { label: "Low", emoji: "😔" },
  { label: "Difficult", emoji: "😣" },
];

const selfCareOptions = [
  "Rested", "Went for a walk", "Read", "Prayed or meditated",
  "Spent time outdoors", "Took a break", "Connected with someone",
];

export default function WellnessSection({
  entries,
  journalEntries,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onAddJournal,
  onDeleteJournal,
}: Props) {
  const today = todayKey();
  const todayEntry = entries.find((entry) => entry.date === today);

  const [date, setDate] = useState(today);
  const [mood, setMood] = useState(todayEntry?.mood ?? "Good");
  const [energy, setEnergy] = useState(String(todayEntry?.energy ?? 3));
  const [sleep, setSleep] = useState(String(todayEntry?.sleepHours ?? ""));
  const [water, setWater] = useState(String(todayEntry?.waterGlasses ?? 0));
  const [activity, setActivity] = useState(String(todayEntry?.activityMinutes ?? 0));
  const [notes, setNotes] = useState(todayEntry?.notes ?? "");
  const [selfCare, setSelfCare] = useState<string[]>(todayEntry?.selfCareActivities ?? []);
  const [showJournal, setShowJournal] = useState(false);
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [journalTags, setJournalTags] = useState("");
  const [message, setMessage] = useState("");

  const weekEntries = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);
    const startKey = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
    return entries.filter((entry) => entry.date >= startKey && entry.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [entries, today]);

  const average = (values: number[]) =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

  const averageSleep = average(weekEntries.map((entry) => entry.sleepHours));
  const averageEnergy = average(weekEntries.map((entry) => entry.energy));
  const averageWater = average(weekEntries.map((entry) => entry.waterGlasses));

  function saveCheckIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const sleepValue = Number(sleep);
    const waterValue = Number(water);
    const activityValue = Number(activity);

    if (
      !Number.isFinite(sleepValue) || sleepValue < 0 || sleepValue > 24 ||
      !Number.isFinite(waterValue) || waterValue < 0 || waterValue > 50 ||
      !Number.isFinite(activityValue) || activityValue < 0 || activityValue > 1440
    ) {
      setMessage("Please check your sleep, water and activity values.");
      return;
    }

    const values = {
      date,
      mood,
      energy: Number(energy),
      sleepHours: sleepValue,
      waterGlasses: waterValue,
      activityMinutes: activityValue,
      selfCareActivities: selfCare,
      notes: notes.trim(),
    };

    const existing = entries.find((entry) => entry.date === date);
    if (existing) {
      onUpdateEntry(existing.id, values);
    } else {
      onAddEntry(values);
    }

    setMessage("Your wellness check-in has been saved.");
  }

  function toggleSelfCare(item: string) {
    setSelfCare((current) =>
      current.includes(item)
        ? current.filter((value) => value !== item)
        : [...current, item]
    );
  }

  function saveJournal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!journalTitle.trim() || !journalContent.trim()) return;

    onAddJournal({
      title: journalTitle.trim(),
      content: journalContent.trim(),
      date: today,
      tags: journalTags.split(",").map((tag) => tag.trim()).filter(Boolean),
    });

    setJournalTitle("");
    setJournalContent("");
    setJournalTags("");
    setShowJournal(false);
  }

  function changeDate(value: string) {
    setDate(value);
    const existing = entries.find((entry) => entry.date === value);
    setMood(existing?.mood ?? "Good");
    setEnergy(String(existing?.energy ?? 3));
    setSleep(String(existing?.sleepHours ?? ""));
    setWater(String(existing?.waterGlasses ?? 0));
    setActivity(String(existing?.activityMinutes ?? 0));
    setNotes(existing?.notes ?? "");
    setSelfCare(existing?.selfCareActivities ?? []);
    setMessage("");
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold theme-accent">TAKE A MOMENT FOR YOURSELF</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">My Wellness</h1>
          <p className="mt-1 text-sm theme-muted">Your wellbeing matters. Check in, reflect and notice your progress.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowJournal(!showJournal)}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white theme-accent-bg"
        >
          <BookHeart size={15} /> Write in journal
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Check-ins this week", value: weekEntries.length, detail: "Days recorded", icon: Heart },
          { label: "Average energy", value: weekEntries.length ? `${averageEnergy.toFixed(1)} / 5` : "—", detail: "From your check-ins", icon: Activity },
          { label: "Average sleep", value: weekEntries.length ? `${averageSleep.toFixed(1)} hrs` : "—", detail: "Per recorded night", icon: Moon },
          { label: "Average water", value: weekEntries.length ? `${averageWater.toFixed(1)} glasses` : "—", detail: "Per recorded day", icon: Droplets },
        ].map((item) => (
          <div key={item.label} className="dashboard-card rounded-2xl border p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs theme-muted">{item.label}</p>
              <item.icon size={17} className="theme-accent" />
            </div>
            <p className="mt-3 text-2xl font-extrabold">{item.value}</p>
            <p className="mt-1 text-[10px] theme-muted">{item.detail}</p>
          </div>
        ))}
      </div>

      <form onSubmit={saveCheckIn} className="dashboard-card space-y-5 rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Daily check-in</h2>
            <p className="mt-1 text-xs theme-muted">A little awareness goes a long way.</p>
          </div>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(event) => changeDate(event.target.value)}
            className="rounded-xl border bg-transparent px-3 py-2 text-xs"
            aria-label="Check-in date"
          />
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold">How are you feeling?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {moods.map((item) => (
              <button
                type="button"
                key={item.label}
                onClick={() => setMood(item.label)}
                className={`rounded-xl border p-3 text-center transition ${mood === item.label ? "border-pink-300 bg-pink-50 text-pink-700" : "border-slate-200 hover:bg-slate-50"}`}
              >
                <span className="block text-2xl">{item.emoji}</span>
                <span className="mt-1 block text-xs font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-xs font-semibold">
            Energy level: {energy} / 5
            <input type="range" min="1" max="5" value={energy} onChange={(event) => setEnergy(event.target.value)} className="w-full accent-pink-500" />
            <span className="block text-[10px] font-normal theme-muted">1 = very low · 5 = excellent</span>
          </label>
          <label className="space-y-2 text-xs font-semibold">
            Sleep (hours)
            <input type="number" min="0" max="24" step="0.5" value={sleep} onChange={(event) => setSleep(event.target.value)} placeholder="e.g. 7.5" className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm font-normal" required />
          </label>
          <label className="space-y-2 text-xs font-semibold">
            Water (glasses)
            <input type="number" min="0" max="50" value={water} onChange={(event) => setWater(event.target.value)} className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm font-normal" />
          </label>
          <label className="space-y-2 text-xs font-semibold">
            Movement or exercise (minutes)
            <input type="number" min="0" max="1440" value={activity} onChange={(event) => setActivity(event.target.value)} className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm font-normal" />
          </label>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold">What did you do for yourself?</p>
          <div className="flex flex-wrap gap-2">
            {selfCareOptions.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => toggleSelfCare(item)}
                className={`rounded-full border px-3 py-2 text-[11px] transition ${selfCare.includes(item) ? "border-pink-300 bg-pink-50 text-pink-700" : "border-slate-200 theme-muted hover:bg-slate-50"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-2 text-xs font-semibold">
          A note about your day
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="How did today feel? Anything you want to remember?" className="w-full rounded-xl border bg-transparent px-3 py-3 text-sm font-normal" />
        </label>

        {message && <p className="text-xs font-medium theme-accent">{message}</p>}

        <button type="submit" className="rounded-xl px-5 py-3 text-xs font-bold text-white theme-accent-bg">
          Save daily check-in
        </button>
      </form>

      {showJournal && (
        <form onSubmit={saveJournal} className="dashboard-card space-y-4 rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Journal and reflection</h2>
              <p className="mt-1 text-xs theme-muted">Make space for your thoughts.</p>
            </div>
            <button type="button" onClick={() => setShowJournal(false)} aria-label="Close journal form" className="rounded-lg p-2 theme-muted hover:bg-black/5">
              <X size={17} />
            </button>
          </div>
          <input value={journalTitle} onChange={(event) => setJournalTitle(event.target.value)} placeholder="Give this entry a title" required className="w-full rounded-xl border bg-transparent px-3 py-3 text-sm" />
          <textarea value={journalContent} onChange={(event) => setJournalContent(event.target.value)} placeholder="Write about your day, a win, a challenge or something you're grateful for..." rows={5} required className="w-full rounded-xl border bg-transparent px-3 py-3 text-sm" />
          <input value={journalTags} onChange={(event) => setJournalTags(event.target.value)} placeholder="Tags separated by commas (e.g. gratitude, growth)" className="w-full rounded-xl border bg-transparent px-3 py-3 text-sm" />
          <button type="submit" className="rounded-xl px-5 py-3 text-xs font-bold text-white theme-accent-bg">
            Save journal entry
          </button>
        </form>
      )}

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Your recent check-ins</h2>
            <p className="mt-1 text-xs theme-muted">Your recorded wellbeing history.</p>
          </div>
          <Sun size={18} className="theme-accent" />
        </div>
        <div className="mt-4 space-y-3">
          {entries.length === 0 ? (
            <p className="py-6 text-center text-sm theme-muted">No check-ins yet. Your wellness history will appear here.</p>
          ) : [...entries].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-xl">
                {moods.find((item) => item.label === entry.mood)?.emoji ?? "🌸"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold">{entry.mood} · {entry.date}</p>
                <p className="mt-1 text-[11px] theme-muted">Energy {entry.energy}/5 · Sleep {entry.sleepHours}h · Water {entry.waterGlasses} glasses · Movement {entry.activityMinutes ?? 0} min</p>
                {entry.notes && <p className="mt-1 text-xs theme-muted">{entry.notes}</p>}
              </div>
              <button type="button" onClick={() => changeDate(entry.date)} aria-label="Edit check-in" className="rounded-lg p-2 theme-muted hover:bg-black/5"><Pencil size={14} /></button>
              <button type="button" onClick={() => onDeleteEntry(entry.id)} aria-label="Delete check-in" className="rounded-lg p-2 text-rose-400 hover:bg-rose-50"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="flex items-center gap-2">
          <BookHeart size={17} className="theme-accent" />
          <h2 className="text-sm font-bold">Journal entries</h2>
        </div>
        <div className="mt-4 space-y-3">
          {journalEntries.length === 0 ? (
            <p className="py-6 text-center text-sm theme-muted">Your reflections will be kept here when you write your first entry.</p>
          ) : [...journalEntries].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
            <article key={entry.id} className="rounded-xl border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-bold">{entry.title}</h3>
                  <p className="mt-1 text-[10px] theme-muted">{entry.date}</p>
                </div>
                <button type="button" onClick={() => onDeleteJournal(entry.id)} aria-label="Delete journal entry" className="rounded-lg p-2 text-rose-400 hover:bg-rose-50"><Trash2 size={14} /></button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-xs leading-5 theme-muted">{entry.content}</p>
              {entry.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.tags.map((tag, index) => <span key={`${tag}-${index}`} className="rounded-full bg-pink-50 px-2.5 py-1 text-[10px] text-pink-700">{tag}</span>)}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}