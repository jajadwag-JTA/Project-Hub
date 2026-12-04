"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock3,
  Plus, Pencil, Trash2, X, CalendarPlus
} from "lucide-react";
import type { PlannerEvent, ScheduleBlock } from "../lib/types";

type CalendarView = "Month" | "Week" | "Day";

type Props = {
  events: PlannerEvent[];
  scheduleBlocks: ScheduleBlock[];
  onAddEvent: (event: Omit<PlannerEvent, "id">) => void;
  onUpdateEvent: (id: number, changes: Partial<PlannerEvent>) => void;
  onDeleteEvent: (id: number) => void;
  onAddBlock: (block: Omit<ScheduleBlock, "id">) => void;
  onDeleteBlock: (id: number) => void;
};

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

function occursOn(event: PlannerEvent, date: string) {
  if (event.date === date) return true;
  if (event.repeat === "None") return false;

  const original = parseDate(event.date);
  const current = parseDate(date);

  if (current < original) return false;
  if (event.repeat === "Daily") return true;
  if (event.repeat === "Weekly") {
    return original.getDay() === current.getDay();
  }
  if (event.repeat === "Monthly") {
    return original.getDate() === current.getDate();
  }
  return false;
}

const today = localDate(new Date());

export default function PlannerSection({
  events,
  scheduleBlocks,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddBlock,
  onDeleteBlock,
}: Props) {
  const [selectedDate, setSelectedDate] = useState(today);
  const [view, setView] = useState<CalendarView>("Month");
  const [showEventForm, setShowEventForm] = useState(false);
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(today);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [repeat, setRepeat] = useState<PlannerEvent["repeat"]>("None");
  const [notes, setNotes] = useState("");

  const [blockTitle, setBlockTitle] = useState("");
  const [blockDate, setBlockDate] = useState(today);
  const [blockStart, setBlockStart] = useState("09:00");
  const [blockEnd, setBlockEnd] = useState("10:00");
  const [blockCategory, setBlockCategory] = useState("Personal");

  const selected = parseDate(selectedDate);
  const monthStart = new Date(selected.getFullYear(), selected.getMonth(), 1);
  const gridStart = addDays(monthStart, -((monthStart.getDay() + 6) % 7));

  const calendarDays = useMemo(
    () => Array.from({ length: 42 }, (_, index) => addDays(gridStart, index)),
    [selectedDate]
  );

  const visibleDays = useMemo(() => {
    if (view === "Day") return [selected];

    if (view === "Week") {
      const monday = addDays(selected, -((selected.getDay() + 6) % 7));
      return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
    }

    return calendarDays;
  }, [view, selectedDate, calendarDays]);

  const selectedEvents = events
    .filter((event) => occursOn(event, selectedDate))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const selectedBlocks = scheduleBlocks
    .filter((block) => block.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  function resetEventForm() {
    setEventTitle("");
    setEventDate(selectedDate);
    setStartTime("09:00");
    setEndTime("10:00");
    setRepeat("None");
    setNotes("");
    setEditingId(null);
    setShowEventForm(false);
  }

  function editEvent(event: PlannerEvent) {
    setEditingId(event.id);
    setEventTitle(event.title);
    setEventDate(event.date);
    setStartTime(event.startTime);
    setEndTime(event.endTime);
    setRepeat(event.repeat);
    setNotes(event.notes);
    setShowEventForm(true);
  }

  function saveEvent() {
    if (!eventTitle.trim() || !eventDate || endTime <= startTime) return;

    const values = {
      title: eventTitle.trim(),
      date: eventDate,
      startTime,
      endTime,
      repeat,
      notes: notes.trim(),
    };

    if (editingId !== null) {
      onUpdateEvent(editingId, values);
    } else {
      onAddEvent(values);
    }

    setSelectedDate(eventDate);
    resetEventForm();
  }

  function saveBlock() {
    if (!blockTitle.trim() || !blockDate || blockEnd <= blockStart) return;

    onAddBlock({
      title: blockTitle.trim(),
      date: blockDate,
      startTime: blockStart,
      endTime: blockEnd,
      category: blockCategory,
    });

    setSelectedDate(blockDate);
    setBlockTitle("");
    setShowBlockForm(false);
  }

  function changePeriod(direction: number) {
    const next = new Date(selected);

    if (view === "Month") next.setMonth(next.getMonth() + direction);
    else if (view === "Week") next.setDate(next.getDate() + direction * 7);
    else next.setDate(next.getDate() + direction);

    setSelectedDate(localDate(next));
  }

  const heading = view === "Month"
    ? selected.toLocaleDateString("en", { month: "long", year: "numeric" })
    : view === "Week"
      ? `Week of ${selected.toLocaleDateString("en", { month: "short", day: "numeric" })}`
      : selected.toLocaleDateString("en", {
          weekday: "long", month: "long", day: "numeric", year: "numeric"
        });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-600">YOUR PERSONAL SCHEDULE</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-800">Planner</h1>
          <p className="mt-1 text-sm text-slate-400">
            Organize your appointments, events and time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setEventDate(selectedDate);
              setShowEventForm(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"
          >
            <Plus size={16} /> Add event
          </button>
          <button
            onClick={() => {
              setBlockDate(selectedDate);
              setShowBlockForm(true);
            }}
            className="flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-50"
          >
            <Clock3 size={16} /> Time block
          </button>
        </div>
      </div>

      {showEventForm && (
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">
              {editingId !== null ? "Edit event" : "Create an event"}
            </h2>
            <button onClick={resetEventForm} aria-label="Close event form">
              <X size={19} className="text-slate-400" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-slate-600">
              Event title
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="e.g. Doctor appointment"
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
              />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Date
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Repeat
              <select value={repeat} onChange={(e) => setRepeat(e.target.value as PlannerEvent["repeat"])}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
                <option value="None">Does not repeat</option>
                <option value="Daily">Every day</option>
                <option value="Weekly">Every week</option>
                <option value="Monthly">Every month</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Start time
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              End time
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2 lg:col-span-1">
              Notes
              <input value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional details"
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
          </div>

          {endTime <= startTime && (
            <p className="mt-3 text-xs text-rose-600">End time must be later than start time.</p>
          )}

          <div className="mt-4 flex justify-end gap-2">
            <button onClick={resetEventForm} className="rounded-xl px-4 py-2 text-sm text-slate-500">Cancel</button>
            <button onClick={saveEvent} disabled={!eventTitle.trim() || endTime <= startTime}
              className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
              Save event
            </button>
          </div>
        </div>
      )}

      {showBlockForm && (
        <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Create a time block</h2>
            <button onClick={() => setShowBlockForm(false)} aria-label="Close time block form">
              <X size={19} className="text-slate-400" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="text-xs font-semibold text-slate-600">
              Activity
              <input value={blockTitle} onChange={(e) => setBlockTitle(e.target.value)}
                placeholder="e.g. Study session"
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Date
              <input type="date" value={blockDate} onChange={(e) => setBlockDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Category
              <select value={blockCategory} onChange={(e) => setBlockCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal">
                <option>Personal</option><option>Work</option><option>Study</option>
                <option>Health</option><option>休息</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Start
              <input type="time" value={blockStart} onChange={(e) => setBlockStart(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold text-slate-600">
              End
              <input type="time" value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal" />
            </label>
          </div>
          {blockEnd <= blockStart && (
            <p className="mt-3 text-xs text-rose-600">End time must be later than start time.</p>
          )}
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setShowBlockForm(false)} className="rounded-xl px-4 py-2 text-sm text-slate-500">Cancel</button>
            <button onClick={saveBlock} disabled={!blockTitle.trim() || blockEnd <= blockStart}
              className="rounded-xl bg-rose-500 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
              Save time block
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button onClick={() => changePeriod(-1)} aria-label="Previous period"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50">
                <ChevronLeft size={17} />
              </button>
              <h2 className="min-w-36 font-bold text-slate-800">{heading}</h2>
              <button onClick={() => changePeriod(1)} aria-label="Next period"
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50">
                <ChevronRight size={17} />
              </button>
              <button onClick={() => setSelectedDate(today)}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-violet-600 hover:bg-violet-50">
                Today
              </button>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1">
              {(["Month", "Week", "Day"] as CalendarView[]).map((item) => (
                <button key={item} onClick={() => setView(item)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${view === item ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"}`}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          {view !== "Day" && (
            <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-slate-400">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <div key={day} className="py-2">{day}</div>)}
            </div>
          )}

          <div className={view === "Day" ? "space-y-3" : "grid grid-cols-7 gap-1"}>
            {visibleDays.map((date) => {
              const key = localDate(date);
              const dayEvents = events.filter((event) => occursOn(event, key));
              const dayBlocks = scheduleBlocks.filter((block) => block.date === key);
              const isSelected = key === selectedDate;
              const inMonth = date.getMonth() === selected.getMonth();

              return (
                <button key={key} onClick={() => setSelectedDate(key)}
                  className={`${view === "Day" ? "flex min-h-20 items-center justify-between rounded-xl border p-4 text-left" : "min-h-20 rounded-xl border p-2 text-left sm:min-h-24"} ${isSelected ? "border-violet-400 bg-violet-50" : "border-transparent hover:border-violet-100 hover:bg-slate-50"} ${view === "Month" && !inMonth ? "opacity-35" : ""}`}>
                  <span className={`text-xs font-semibold ${key === today ? "flex size-7 items-center justify-center rounded-full bg-violet-600 text-white" : "text-slate-700"}`}>
                    {view === "Day" ? date.toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" }) : date.getDate()}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {dayEvents.slice(0, 3).map((event) => (
                      <span key={event.id} className="size-1.5 rounded-full bg-violet-500" title={event.title} />
                    ))}
                    {dayBlocks.slice(0, 2).map((block) => (
                      <span key={block.id} className="size-1.5 rounded-full bg-rose-400" title={block.title} />
                    ))}
                    {view === "Day" && (
                      <span className="text-xs text-slate-400">
                        {dayEvents.length} events · {dayBlocks.length} blocks
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-4">
          <div className="mb-5 flex items-center gap-2">
            <CalendarDays className="text-violet-600" size={19} />
            <div>
              <h2 className="font-bold text-slate-800">Daily agenda</h2>
              <p className="text-xs text-slate-400">
                {selected.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-violet-600">Events</h3>
            {selectedEvents.length === 0 && <p className="text-xs text-slate-400">No events scheduled.</p>}
            {selectedEvents.map((event) => (
              <div key={event.id} className="rounded-xl border border-violet-100 bg-violet-50/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-700">{event.title}</p>
                  <div className="flex gap-2">
                    <button onClick={() => editEvent(event)} aria-label="Edit event"><Pencil size={14} className="text-slate-400" /></button>
                    <button onClick={() => onDeleteEvent(event.id)} aria-label="Delete event"><Trash2 size={14} className="text-rose-400" /></button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-500">{event.startTime} – {event.endTime}</p>
                {event.repeat !== "None" && <p className="mt-1 text-[10px] text-violet-600">Repeats {event.repeat.toLowerCase()}</p>}
                {event.notes && <p className="mt-2 text-xs text-slate-500">{event.notes}</p>}
              </div>
            ))}
          </div>

          <div className="my-5 border-t border-slate-100" />

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-rose-500">Time blocks</h3>
            {selectedBlocks.length === 0 && <p className="text-xs text-slate-400">No time blocks scheduled.</p>}
            {selectedBlocks.map((block) => (
              <div key={block.id} className="flex items-start justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/50 p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{block.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{block.startTime} – {block.endTime}</p>
                  <p className="mt-1 text-[10px] text-rose-600">{block.category}</p>
                </div>
                <button onClick={() => onDeleteBlock(block.id)} aria-label="Delete time block">
                  <Trash2 size={14} className="text-rose-400" />
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
