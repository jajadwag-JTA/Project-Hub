"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity, BookHeart, CalendarDays, Droplets, Heart, Leaf,
  Moon, Pencil, Plus, Sparkles, Sun, Trash2, X,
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
  "Rested",
  "Went for a walk",
  "Read",
  "Prayed or meditated",
  "Spent time outdoors",
  "Took a break",
  "Connected with someone",
];

const cardStyle =
  "rounded-2xl border border-[#EAE0D6] bg-[#FFFCF8] shadow-[0_4px_18px_rgba(87,66,48,0.035)]";

const inputStyle =
  "w-full rounded-xl border border-[#E7DDD2] bg-[#FFFEFC] px-3.5 py-3 text-sm text-[#51463E] outline-none transition placeholder:text-[#B5A99E] focus:border-[#B39A79] focus:ring-2 focus:ring-[#B39A79]/10";

const ROUTINE_KEY = "mylifeplanner-wellness-routines";

const routineDefaults: Record<string, string[]> = {
  morning: ["Prayed or meditated", "Went for a walk", "Spent time outdoors"],
  evening: ["Took a break", "Connected with someone", "Read", "Rested"],
  weekend: ["Slept in", "Long walk outside", "Cooked a beautiful meal", "Bath or self-care ritual", "Quality time with loved ones"],
};

const routineCards = [
  { key: "morning", title: "Morning Ritual", Icon: Sun, shell: "border-[#EBCFCB] bg-[#F8E6E3]", head: "text-[#8C5F58]", box: "border-[#C99A90] bg-[#C99A90]" },
  { key: "evening", title: "Evening Wind-Down", Icon: Moon, shell: "border-[#DDD3EA] bg-[#EEE8F5]", head: "text-[#6C5C8A]", box: "border-[#9A88BA] bg-[#9A88BA]" },
  { key: "weekend", title: "Weekend Reset", Icon: Sparkles, shell: "border-[#CFDDCD] bg-[#E4EDE3]", head: "text-[#55633F]", box: "border-[#8E9A7C] bg-[#A4AD91]" },
];

function average(values: number[]) {
  return values.length
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : 0;
}

function displayDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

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
  const [trendPeriod, setTrendPeriod] = useState<"week" | "month">("week");
  const [routines, setRoutines] = useState<Record<string, string[]>>(routineDefaults);
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ROUTINE_KEY);
      if (saved) setRoutines({ ...routineDefaults, ...JSON.parse(saved) });
    } catch {}
  }, []);

  const allItems = Object.values(routines).flat();

  function saveRoutines(next: Record<string, string[]>) {
    setRoutines(next);
    try {
      window.localStorage.setItem(ROUTINE_KEY, JSON.stringify(next));
    } catch {}
  }

  function addRoutineItem(key: string) {
    const name = draft.trim();
    const exists = allItems.some((value) => value.toLowerCase() === name.toLowerCase());
    setDraft("");
    setAddingTo(null);
    if (!name || exists) return;
    saveRoutines({ ...routines, [key]: [...(routines[key] ?? []), name] });
  }

  function removeRoutineItem(key: string, item: string) {
    saveRoutines({ ...routines, [key]: (routines[key] ?? []).filter((value) => value !== item) });
  }

  function resetRoutine(key: string) {
    const next = selfCare.filter((value) => !(routines[key] ?? []).includes(value));
    setSelfCare(next);
    const existing = entries.find((entry) => entry.date === date);
    if (existing) {
      onUpdateEntry(existing.id, { selfCareActivities: next });
      setMessage("Saved.");
    }
  }

  const periodEntries = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    if (trendPeriod === "week") {
      start.setDate(start.getDate() - 6);
    } else {
      start.setDate(1);
    }

    const startKey = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;

    return entries
      .filter((entry) => entry.date >= startKey && entry.date <= today)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [entries, today, trendPeriod]);

  const averageEnergy = average(periodEntries.map((entry) => entry.energy));
  const averageSleep = average(periodEntries.map((entry) => entry.sleepHours));
  const averageWater = average(periodEntries.map((entry) => entry.waterGlasses));
  const averageActivity = average(periodEntries.map((entry) => entry.activityMinutes ?? 0));

  const moodCounts = moods.map((item) => ({
    ...item,
    count: periodEntries.filter((entry) => entry.mood === item.label).length,
  }));

  const strongestMood = [...moodCounts].sort((a, b) => b.count - a.count)[0];
  const maxEnergy = Math.max(5, ...periodEntries.map((entry) => entry.energy));
  const maxSleep = Math.max(8, ...periodEntries.map((entry) => entry.sleepHours));
  const maxWater = Math.max(8, ...periodEntries.map((entry) => entry.waterGlasses));

  function saveCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const sleepValue = Number(sleep);
    const waterValue = Number(water);
    const activityValue = Number(activity);
    const energyValue = Number(energy);

    if (
      !Number.isFinite(sleepValue) || sleepValue < 0 || sleepValue > 24 ||
      !Number.isFinite(waterValue) || waterValue < 0 || waterValue > 50 ||
      !Number.isFinite(activityValue) || activityValue < 0 || activityValue > 1440 ||
      !Number.isFinite(energyValue) || energyValue < 1 || energyValue > 5
    ) {
      setMessage("Please check your wellness values and try again.");
      return;
    }

    const values = {
      date,
      mood,
      energy: energyValue,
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
    const next = selfCare.includes(item)
      ? selfCare.filter((value) => value !== item)
      : [...selfCare, item];
    setSelfCare(next);

    const existing = entries.find((entry) => entry.date === date);
    if (existing) {
      onUpdateEntry(existing.id, { selfCareActivities: next });
      setMessage("Saved.");
    } else {
      setMessage("Ticked. Add your sleep hours and press Save daily check-in to keep today's check-in.");
    }
  }
  function saveJournal(event: FormEvent<HTMLFormElement>) {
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

  const summaryCards = [
    {
      label: "Check-ins",
      value: periodEntries.length,
      detail: trendPeriod === "week" ? "Recorded this week" : "Recorded this month",
      icon: Heart,
      accent: "bg-[#F5E7E3] text-[#A87570]",
    },
    {
      label: "Average energy",
      value: periodEntries.length ? `${averageEnergy.toFixed(1)} / 5` : "—",
      detail: "Your recorded energy",
      icon: Activity,
      accent: "bg-[#E9EEE3] text-[#78866A]",
    },
    {
      label: "Average sleep",
      value: periodEntries.length ? `${averageSleep.toFixed(1)} hrs` : "—",
      detail: "Hours per recorded night",
      icon: Moon,
      accent: "bg-[#F0EAE3] text-[#9B8064]",
    },
    {
      label: "Water intake",
      value: periodEntries.length ? `${averageWater.toFixed(1)}` : "—",
      detail: "Average glasses per day",
      icon: Droplets,
      accent: "bg-[#E7EFED] text-[#6D918A]",
    },
  ];

  const morningItems = ["Prayed or meditated", "Went for a walk", "Spent time outdoors"];
  const eveningItems = ["Took a break", "Connected with someone", "Read", "Rested"];
  const pct = (value: string, target: number) => Math.min(100, Math.max(0, ((Number(value) || 0) / target) * 100));
  const hasData = periodEntries.length > 0;
  const score = hasData
    ? Math.round(((Math.min(averageEnergy / 5, 1) + Math.min(averageSleep / 8, 1) + Math.min(averageWater / 8, 1)) / 3) * 100)
    : 0;
  const ringC = 2 * Math.PI * 52;
  const scoreLabel = !hasData ? "No data yet" : score >= 80 ? "Glowing" : score >= 60 ? "Steady" : "Be gentle";
  const tileAccents = [
    "bg-[#E9D4D0] text-[#8C5F58]",
    "bg-[#DDE2D0] text-[#5F6B4F]",
    "bg-[#EFE2C6] text-[#8A7140]",
    "bg-[#D9E4E0] text-[#58796F]",
  ];
  const cardCls = "rounded-[24px] border border-[#E9D4D0]/70 bg-white/85 shadow-[0_10px_30px_-20px_rgba(136,121,109,0.5)]";
  const inputCls = "w-full rounded-xl border border-[#E4D9CB] bg-[#FBF8F2] px-3 py-2.5 text-sm text-[#5A4E45] outline-none transition placeholder:text-[#B5A99C] focus:border-[#A4AD91] focus:ring-2 focus:ring-[#A4AD91]/30";

  return (
    <section className="space-y-6 text-[#5A4E45]">
      <div className="relative overflow-hidden rounded-[28px] border border-[#E9D4D0] bg-gradient-to-br from-[#F3E3DF] via-[#F8F4EC] to-[#E4E8D8] p-6 sm:p-9">
        <svg aria-hidden="true" viewBox="0 0 200 200" className="pointer-events-none absolute -left-6 -top-6 h-44 w-44 opacity-40">
          <path d="M20 180 C20 90 70 30 170 20 C170 110 120 170 20 180Z" fill="#A4AD91" />
          <path d="M20 180 C60 120 100 80 160 30" stroke="#F8F4EC" strokeWidth="3" fill="none" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 200 200" className="pointer-events-none absolute -bottom-10 right-1/3 h-40 w-40 rotate-90 opacity-25">
          <path d="M20 180 C20 90 70 30 170 20 C170 110 120 170 20 180Z" fill="#D6BD91" />
        </svg>
        <div className="relative flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#88796D]">
              <Sparkles size={15} />
              A little space for yourself
            </div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#4F443C] sm:text-4xl">
              Your wellbeing, <span className="italic text-[#A4766E]">beautifully tended.</span>
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#7A6D62]">
              Pause, check in with yourself and notice the little things that help you feel well.
            </p>
            <p className="mt-4 text-xs font-medium tracking-wide text-[#88796D]">
              {new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
            <button
              type="button"
              onClick={() => { const open = !showJournal; setShowJournal(open); if (open) setTimeout(() => document.getElementById("journal-form")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80); }}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#D6BD91] bg-white/80 px-5 py-3 text-sm font-semibold text-[#7A6342] shadow-sm transition hover:bg-white"
            >
              <BookHeart size={16} />
              Write in journal
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#4F443C]">Self-care routines</h2>
          <p className="mt-1 text-sm text-[#8F8378]">Small daily rituals. Tick them off as you go; they are saved with today&apos;s check-in.</p>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
            {routineCards.map((card) => {
              const items = routines[card.key] ?? [];
              const done = items.filter((item) => selfCare.includes(item)).length;
              return (
                <div key={card.key} className={`rounded-[28px] border p-5 shadow-sm ${card.shell}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`flex items-center gap-2 font-serif text-xl font-semibold ${card.head}`}>
                      <card.Icon size={20} />
                      {card.title}
                    </h3>
                    <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[#6B5E53]">{done}/{items.length}</span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {items.map((item) => {
                      const selected = selfCare.includes(item);
                      return (
                        <div key={item} className="flex items-center gap-2 rounded-2xl bg-white/70 px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleSelfCare(item)}
                            aria-pressed={selected}
                            className="flex flex-1 items-center gap-3 text-left text-sm text-[#5A4E45]"
                          >
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${selected ? `${card.box} text-white` : "border-[#CFC3B5] bg-white text-transparent"}`}>{"\u2713"}</span>
                            <span className={selected ? "text-[#9A8E83] line-through" : ""}>{item}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeRoutineItem(card.key, item)}
                            aria-label={`Remove ${item}`}
                            className="rounded-full p-1.5 text-[#B3A89C] transition hover:bg-white hover:text-[#B88982]"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {addingTo === card.key ? (
                    <div className="mt-3 flex gap-2">
                      <input
                        autoFocus
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            addRoutineItem(card.key);
                          }
                          if (event.key === "Escape") {
                            setAddingTo(null);
                            setDraft("");
                          }
                        }}
                        placeholder="New item"
                        className={inputCls}
                      />
                      <button type="button" onClick={() => addRoutineItem(card.key)} className="rounded-xl bg-[#A4AD91] px-4 text-sm font-semibold text-white">Add</button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setAddingTo(card.key); setDraft(""); }}
                      className="mt-3 w-full rounded-2xl border border-dashed border-[#D6BD91] bg-[#F3E8D6]/70 py-3 text-sm font-medium text-[#7A6342] transition hover:bg-[#F3E8D6]"
                    >
                      + Add Item
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => resetRoutine(card.key)}
                    className="mt-2.5 w-full rounded-2xl bg-white/90 py-3 text-xs font-medium text-[#7A6D62] transition hover:bg-white"
                  >
                    {"\u21BB"} Reset for new day
                  </button>
                </div>
              );
            })}
          </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {summaryCards.map((item, i) => (
          <div key={item.label} className={`${cardCls} p-4 sm:p-5`}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#7A6D62]">{item.label}</p>
              <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tileAccents[i % 4]}`}>
                <item.icon size={18} />
              </span>
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight text-[#4F443C]">{item.value}</p>
            <p className="mt-1 text-xs text-[#A0958A]">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#B08F5E]">
              <Activity size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">At a glance</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Your wellbeing rings</h2>
            <p className="mt-1 text-sm text-[#8F8378]">
              {trendPeriod === "week" ? "Averages from the past 7 days" : "Averages from this month"}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-8 sm:gap-14">
          {[
            { label: "Sleep", value: hasData ? `${averageSleep.toFixed(1)}h` : "--", note: "average", pct: (averageSleep / Math.max(0.0001, maxSleep)) * 100, color: "#D6BD91", big: false },
            { label: "Check-ins", value: String(periodEntries.length), note: trendPeriod === "week" ? "this week" : "this month", pct: periodEntries.length ? 100 : 0, color: "#A4AD91", big: true },
            { label: "Water", value: hasData ? averageWater.toFixed(1) : "--", note: "glasses, average", pct: (averageWater / Math.max(0.0001, maxWater)) * 100, color: "#9DBDB4", big: false },
          ].map((ring) => (
            <div key={ring.label} className="flex flex-col items-center">
              <div className={`relative ${ring.big ? "h-44 w-44" : "h-28 w-28"}`}>
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#EADFD2" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="52" fill="none" stroke={ring.color} strokeWidth="10" strokeLinecap="round"
                    strokeDasharray={ringC}
                    strokeDashoffset={ringC * (1 - Math.min(100, Math.max(0, ring.pct)) / 100)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className={`${ring.big ? "text-4xl" : "text-xl"} font-semibold text-[#4F443C]`}>{ring.value}</span>
                  <span className="text-xs text-[#8F8378]">{ring.note}</span>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-[#6B5E53]">{ring.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex items-center gap-2 text-[#B08F5E]">
          <Leaf size={17} />
          <span className="text-xs font-bold uppercase tracking-[0.18em]">This week</span>
        </div>
        <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Ritual tracker</h2>
        <p className="mt-1 text-sm text-[#8F8378]">Ticks come from your saved check-ins, Monday to Sunday.</p>

        {(() => {
          const now = new Date();
          const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
          const week = Array.from({ length: 7 }, (_, d) => {
            const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
            const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
            return { key, label: day.toLocaleDateString("en", { weekday: "short" }), future: key > today };
          });
          return (
            <div className="mt-5 overflow-x-auto rounded-2xl bg-[#F8F4EC] p-4">
              <table className="w-full min-w-[480px] border-separate border-spacing-y-1.5 text-sm">
                <thead>
                  <tr className="text-xs text-[#8F8378]">
                    <th className="pr-3 text-left font-medium">Ritual</th>
                    {week.map((d) => (
                      <th key={d.key} className={`w-10 text-center font-medium ${d.key === today ? "text-[#A4766E]" : ""}`}>{d.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allItems.map((item) => (
                    <tr key={item}>
                      <td className="pr-3 text-[#5A4E45]">{item}</td>
                      {week.map((d) => {
                        const ticked = entries.some((entry) => entry.date === d.key && (entry.selfCareActivities ?? []).includes(item));
                        return (
                          <td key={d.key} className="text-center">
                            <span className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs ${ticked ? "bg-[#A4AD91] text-white" : d.future ? "bg-transparent" : "bg-[#E4DAC9]"}`}>
                              {ticked ? "\u2713" : ""}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </div>

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex items-center gap-2 text-[#B08F5E]">
          <Activity size={17} />
          <span className="text-xs font-bold uppercase tracking-[0.18em]">This week</span>
        </div>
        <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Sleep and movement</h2>
        <p className="mt-1 text-sm text-[#8F8378]">Monday to Sunday, from your saved check-ins.</p>

        {(() => {
          const now = new Date();
          const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
          const days = Array.from({ length: 7 }, (_, d) => {
            const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + d);
            const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
            const entry = entries.find((item) => item.date === key);
            return {
              label: day.toLocaleDateString("en", { weekday: "short" }),
              sleep: entry ? entry.sleepHours : null,
              move: entry ? (entry.activityMinutes ?? 0) : null,
            };
          });
          const sleepMax = Math.max(10, ...days.map((d) => d.sleep ?? 0));
          const moveMax = Math.max(60, ...days.map((d) => d.move ?? 0));
          const W = 300, H = 140, padX = 20, padY = 14;
          const x = (i: number) => padX + (i * (W - padX * 2)) / 6;
          const y = (v: number) => H - padY - (v / sleepMax) * (H - padY * 2);
          const pts = days.map((d, i) => (d.sleep === null ? null : { x: x(i), y: y(d.sleep), v: d.sleep }));
          const segments: string[] = [];
          let current = "";
          pts.forEach((p) => {
            if (p) current += `${current ? " L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
            else if (current) { segments.push(current); current = ""; }
          });
          if (current) segments.push(current);
          return (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl bg-[#F8F4EC] p-4">
                <h3 className="text-sm font-semibold text-[#6B5E53]">Sleep (hours)</h3>
                <svg viewBox={`0 0 ${W} ${H + 20}`} className="mx-auto mt-3 w-full max-w-[420px]">
                  {[0, 0.5, 1].map((f) => (
                    <line key={f} x1={padX} x2={W - padX} y1={H - padY - f * (H - padY * 2)} y2={H - padY - f * (H - padY * 2)} stroke="#E4DAC9" strokeWidth="1" />
                  ))}
                  {segments.map((d, i) => (
                    <path key={i} d={d} fill="none" stroke="#A4AD91" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  ))}
                  {pts.map((p, i) => p && (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r="4.5" fill="#A4AD91" />
                      <text x={p.x} y={p.y - 9} textAnchor="middle" fontSize="10" fill="#6B5E53">{p.v}</text>
                    </g>
                  ))}
                  {days.map((d, i) => (
                    <text key={d.label} x={x(i)} y={H + 12} textAnchor="middle" fontSize="10" fill="#8F8378">{d.label}</text>
                  ))}
                </svg>
              </div>

              <div className="rounded-2xl bg-[#F8F4EC] p-4">
                <h3 className="text-sm font-semibold text-[#6B5E53]">Movement (minutes)</h3>
                <div className="mt-3 flex h-[160px] items-end gap-2">
                  {days.map((d) => (
                    <div key={d.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                      <span className="text-xs text-[#6B5E53]">{d.move ?? ""}</span>
                      <div className="flex h-[110px] w-full items-end rounded-t-lg bg-[#EADFD2]">
                        <div className="w-full rounded-t-lg bg-[#D6BD91]" style={{ height: `${d.move ? (d.move / moveMax) * 100 : 0}%` }} />
                      </div>
                      <span className="text-xs text-[#8F8378]">{d.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      <form onSubmit={saveCheckIn} className={`${cardCls} space-y-6 p-5 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
          <div>
            <div className="flex items-center gap-2 text-[#A4766E]">
              <Sun size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">Daily ritual</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Daily check-in</h2>
            <p className="mt-1 text-sm text-[#8F8378]">How are you feeling today?</p>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-[#E4D9CB] bg-[#FBF8F2] px-3 py-2 text-sm text-[#6F6358]">
            <CalendarDays size={16} className="text-[#B08F5E]" />
            <input type="date" value={date} max={today} onChange={(event) => changeDate(event.target.value)} className="max-w-[140px] bg-transparent outline-none" aria-label="Check-in date" />
          </label>
        </div>

        <div className="rounded-2xl bg-[#E9D4D0]/35 p-4 sm:p-5">
          <p className="mb-3 text-sm font-semibold text-[#6B5348]">How are you feeling?</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {moods.map((item) => {
              const selected = mood === item.label;
              return (
                <button type="button" key={item.label} onClick={() => setMood(item.label)} aria-pressed={selected}
                  className={`rounded-2xl border px-3 py-4 text-center transition ${selected ? "border-[#C99A90] bg-white shadow-sm" : "border-transparent bg-white/60 hover:bg-white"}`}>
                  <span className="block text-2xl">{item.emoji}</span>
                  <span className={`mt-2 block text-sm font-semibold ${selected ? "text-[#8C5F58]" : "text-[#7A6D62]"}`}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-3 text-sm font-semibold text-[#6B5E53]">
            <span className="flex items-center justify-between">
              Energy level
              <span className="rounded-full bg-[#E4E8D8] px-3 py-1 text-xs text-[#5F6B4F]">{energy} / 5</span>
            </span>
            <input type="range" min="1" max="5" value={energy} onChange={(event) => setEnergy(event.target.value)} className="w-full cursor-pointer accent-[#A4AD91]" />
            <span className="flex justify-between text-xs font-normal text-[#A0958A]"><span>Low energy</span><span>Feeling great</span></span>
          </label>
          <label className="space-y-2 text-sm font-semibold text-[#6B5E53]">
            Sleep (hours)
            <span className="relative block">
              <Moon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B08F5E]" />
              <input type="number" min="0" max="24" step="0.5" value={sleep} onChange={(event) => setSleep(event.target.value)} placeholder="e.g. 7.5" className={`${inputCls} pl-10`} required />
            </span>
          </label>
          <label className="space-y-2 text-sm font-semibold text-[#6B5E53]">
            Water (glasses)
            <span className="relative block">
              <Droplets size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7FA39A]" />
              <input type="number" min="0" max="50" value={water} onChange={(event) => setWater(event.target.value)} className={`${inputCls} pl-10`} />
            </span>
          </label>
          <label className="space-y-2 text-sm font-semibold text-[#6B5E53]">
            Movement or exercise (minutes)
            <span className="relative block">
              <Activity size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E9A7C]" />
              <input type="number" min="0" max="1440" value={activity} onChange={(event) => setActivity(event.target.value)} className={`${inputCls} pl-10`} />
            </span>
          </label>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#EFE4D8] bg-[#F8F4EC] p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-[#6B5E53]">Today&apos;s progress</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Items ticked", value: `${selfCare.length} of ${allItems.length}`, width: allItems.length ? (selfCare.length / allItems.length) * 100 : 0, color: "bg-[#A4AD91]" },
                { label: "Water", value: `${Number(water) || 0} glasses`, width: Number(water) > 0 ? 100 : 0, color: "bg-[#9DBDB4]" },
                { label: "Movement", value: `${Number(activity) || 0} min`, width: Number(activity) > 0 ? 100 : 0, color: "bg-[#D6BD91]" },
              ].map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs text-[#7A6D62]"><span className="font-medium">{row.label}</span><span>{row.value}</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EADFD2]"><div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.width}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <label className="block space-y-2 text-sm font-semibold text-[#6B5E53]">
          A note about your day
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="What would you like to remember about today?" className={`${inputCls} resize-y`} />
        </label>

        {message && (
          <p role="status" className="rounded-xl bg-[#A4AD91]/20 px-4 py-3 text-sm font-medium text-[#55633F]">{message}</p>
        )}

        <div className="flex justify-end">
          <button type="submit" className="rounded-full bg-[#A4AD91] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8E9A7C]">Save daily check-in</button>
        </div>
      </form>

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#B08F5E]">
              <Activity size={17} />
              <span className="text-xs font-bold uppercase tracking-[0.18em]">Your patterns</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Wellness trends</h2>
            <p className="mt-1 text-sm text-[#8F8378]">Insights from the check-ins you have recorded.</p>
          </div>
          <div className="flex rounded-full border border-[#E4D9CB] bg-[#F8F4EC] p-1">
            {(["week", "month"] as const).map((p) => (
              <button type="button" key={p} onClick={() => setTrendPeriod(p)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${trendPeriod === p ? "bg-[#D6BD91] text-white shadow-sm" : "text-[#A0958A]"}`}>
                {p === "week" ? "Weekly" : "Monthly"}
              </button>
            ))}
          </div>
        </div>

        {periodEntries.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#D9CDBE] bg-[#FBF8F2] px-5 py-10 text-center">
            <Leaf size={26} className="mx-auto text-[#A4AD91]" />
            <p className="mt-3 text-sm font-semibold text-[#6F6358]">Your trends will grow here</p>
            <p className="mt-1 text-sm text-[#A0958A]">Save a check-in to start seeing your real wellness patterns.</p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Average energy", value: `${averageEnergy.toFixed(1)} / 5`, width: (averageEnergy / 5) * 100, color: "bg-[#A4AD91]" },
                { label: "Average sleep", value: `${averageSleep.toFixed(1)} hrs`, width: (averageSleep / maxSleep) * 100, color: "bg-[#D6BD91]" },
                { label: "Average hydration", value: `${averageWater.toFixed(1)} glasses`, width: (averageWater / maxWater) * 100, color: "bg-[#9DBDB4]" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-[#F8F4EC] p-4">
                  <p className="text-xs text-[#8F8378]">{item.label}</p>
                  <p className="mt-2 text-xl font-semibold text-[#4F443C]">{item.value}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EADFD2]">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${Math.min(100, Math.max(0, item.width))}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#6B5E53]">Energy across recorded days</h3>
                <span className="text-xs text-[#A0958A]">Scale: 1 to 5</span>
              </div>
              <div className="flex min-h-[160px] items-end gap-2 overflow-x-auto rounded-2xl bg-[#F8F4EC] px-4 pb-3 pt-5">
                {periodEntries.map((entry) => (
                  <div key={entry.id} className="flex min-w-[36px] flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-[#6F6358]">{entry.energy}</span>
                    <div className="flex h-[96px] w-full items-end rounded-t-lg bg-[#EADFD2]">
                      <div className="w-full rounded-t-lg bg-gradient-to-t from-[#A4AD91] to-[#D6BD91]" style={{ height: `${(entry.energy / maxEnergy) * 100}%` }} title={`${displayDate(entry.date)}: energy ${entry.energy}/5`} />
                    </div>
                    <span className="text-xs text-[#A0958A]">{new Date(`${entry.date}T00:00:00`).toLocaleDateString("en", { day: "numeric", month: "short" })}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-[#6B5E53]">Mood patterns</h3>
              <div className="space-y-3">
                {moodCounts.filter((item) => item.count > 0).map((item) => (
                  <div key={item.label} className="flex items-center gap-3">
                    <span className="w-7 text-lg">{item.emoji}</span>
                    <span className="w-20 text-xs text-[#7A6D62]">{item.label}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F1E8DE]">
                      <div className="h-full rounded-full bg-[#D9AFA6]" style={{ width: `${(item.count / periodEntries.length) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right text-xs text-[#8F8378]">{item.count}</span>
                  </div>
                ))}
              </div>
              {strongestMood && strongestMood.count > 0 && (
                <p className="mt-4 text-xs text-[#8F8378]">Most recorded mood: <span className="font-semibold text-[#A4766E]">{strongestMood.emoji} {strongestMood.label}</span></p>
              )}
            </div>

            <p className="text-xs text-[#A0958A]">Based on {periodEntries.length} recorded {periodEntries.length === 1 ? "check-in" : "check-ins"} in this period. Unrecorded days are not counted.</p>
          </div>
        )}
      </div>

      {showJournal && (
        <form id="journal-form" onSubmit={saveJournal} className={`${cardCls} space-y-4 p-5 sm:p-7`}>
          <div className="flex items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[#A4766E]">
                <BookHeart size={17} />
                <span className="text-xs font-bold uppercase tracking-[0.18em]">Personal reflections</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#4F443C]">Journal and reflection</h2>
              <p className="mt-1 text-sm text-[#8F8378]">A quiet place for your thoughts.</p>
            </div>
            <button type="button" onClick={() => setShowJournal(false)} aria-label="Close journal form" className="rounded-full border border-[#E4D9CB] p-2 text-[#88796D] transition hover:bg-[#F8F4EC]">
              <X size={17} />
            </button>
          </div>
          <input value={journalTitle} onChange={(event) => setJournalTitle(event.target.value)} placeholder="Give this entry a title" required className={inputCls} />
          <textarea value={journalContent} onChange={(event) => setJournalContent(event.target.value)} placeholder="Write about your day, a win, a challenge or something you're grateful for..." rows={6} required className={`${inputCls} resize-y`} />
          <input value={journalTags} onChange={(event) => setJournalTags(event.target.value)} placeholder="Tags separated by commas (e.g. gratitude, growth)" className={inputCls} />
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#C99A90] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#B5857B]">Save journal entry</button>
          </div>
        </form>
      )}

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex items-center gap-3 border-b border-[#EFE4D8] pb-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E9D4D0] text-[#8C5F58]"><Heart size={19} /></span>
          <div>
            <h2 className="font-serif text-xl font-medium text-[#4F443C]">Your recent check-ins</h2>
            <p className="mt-0.5 text-xs text-[#8F8378]">Your recorded wellbeing history.</p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#A0958A]">Your wellness history will appear here after your first check-in.</p>
          ) : [...entries].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EFE4D8] bg-[#FDFBF7] p-4 transition hover:bg-[#F8F4EC]">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9D4D0]/60 text-xl">{moods.find((item) => item.label === entry.mood)?.emoji}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#5A4E45]">{entry.mood} <span className="font-normal text-[#A0958A]">{"\u00B7"} {displayDate(entry.date)}</span></p>
                <p className="mt-1 text-xs leading-5 text-[#8F8378]">Energy {entry.energy}/5 {"\u00B7"} Sleep {entry.sleepHours}h {"\u00B7"} Water {entry.waterGlasses} glasses {"\u00B7"} Movement {entry.activityMinutes ?? 0} min</p>
                {entry.selfCareActivities && entry.selfCareActivities.length > 0 && (
                  <p className="mt-1 text-xs text-[#6F7C5E]">Self-care: {entry.selfCareActivities.join(", ")}</p>
                )}
                {entry.notes && <p className="mt-2 text-sm leading-6 text-[#7A6D62]">{entry.notes}</p>}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => changeDate(entry.date)} aria-label="Edit check-in" className="rounded-full p-2 text-[#A08760] transition hover:bg-[#F3EADB]"><Pencil size={15} /></button>
                <button type="button" onClick={() => onDeleteEntry(entry.id)} aria-label="Delete check-in" className="rounded-full p-2 text-[#B88982] transition hover:bg-[#F8EAE7]"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`${cardCls} p-5 sm:p-7`}>
        <div className="flex items-center justify-between gap-3 border-b border-[#EFE4D8] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DDE2D0] text-[#5F6B4F]"><BookHeart size={19} /></span>
            <div>
              <h2 className="font-serif text-xl font-medium text-[#4F443C]">Journal entries</h2>
              <p className="mt-0.5 text-xs text-[#8F8378]">Thoughts, memories and little victories.</p>
            </div>
          </div>
          {!showJournal && (
            <button type="button" onClick={() => setShowJournal(true)} className="flex items-center gap-1.5 rounded-full border border-[#D5DAC6] bg-[#A4AD91]/15 px-4 py-2 text-xs font-semibold text-[#55633F] transition hover:bg-[#A4AD91]/30">
              <Plus size={14} />
              New entry
            </button>
          )}
        </div>
        <div className="mt-4 space-y-3">
          {journalEntries.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#A0958A]">Your reflections will be kept here when you write your first entry.</p>
          ) : [...journalEntries].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
            <article key={entry.id} className="rounded-2xl border border-[#EFE4D8] bg-[#FDFBF7] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-medium text-[#4F443C]">{entry.title}</h3>
                  <p className="mt-1 text-xs text-[#A0958A]">{displayDate(entry.date)}</p>
                </div>
                <button type="button" onClick={() => onDeleteJournal(entry.id)} aria-label="Delete journal entry" className="rounded-full p-2 text-[#B88982] transition hover:bg-[#F8EAE7]"><Trash2 size={15} /></button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#7A6D62]">{entry.content}</p>
              {entry.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {entry.tags.map((tag, index) => (
                    <span key={`${tag}-${index}`} className="rounded-full bg-[#DDE2D0] px-3 py-1.5 text-xs font-medium text-[#55633F]">{tag}</span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}