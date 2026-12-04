"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Pencil, X, Save } from "lucide-react";

type Entry = {
  id: string;
  title: string;
  date: string;
  category: string;
  content: string;
};

export default function JournalNotesSection({
  workspace,
  mode,
}: {
  workspace: string;
  mode: "journal" | "notes";
}) {
  const storageKey = `mylifeplanner_${workspace}_${mode}_v1`;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setEntries(parsed);
      }
    } catch {
      console.error("Could not load saved entries.");
    }
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
    } catch {
      console.error("Could not save entries.");
    }
  }, [entries, ready, storageKey]);

  function saveEntry() {
    if (!title.trim() || !content.trim()) return;

    if (editing) {
      setEntries(current => current.map(item =>
        item.id === editing
          ? { ...item, title: title.trim(), date, category, content }
          : item
      ));
    } else {
      setEntries(current => [{
        id: crypto.randomUUID(),
        title: title.trim(),
        date,
        category,
        content,
      }, ...current]);
    }

    clearForm();
  }

  function clearForm() {
    setTitle("");
    setCategory("");
    setContent("");
    setDate(new Date().toISOString().slice(0, 10));
    setEditing(null);
  }

  function editEntry(item: Entry) {
    setTitle(item.title);
    setDate(item.date);
    setCategory(item.category);
    setContent(item.content);
    setEditing(item.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filtered = entries.filter(item =>
    `${item.title} ${item.category} ${item.content}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              {mode === "journal" ? "Daily Journal" : "Notes & Documentation"}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {mode === "journal"
                ? "Record your daily progress, experiences and achievements."
                : "Document important information, ideas and knowledge."}
            </p>
          </div>
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600">
            {entries.length} saved
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Entry title"
            className="rounded-xl border p-3 text-sm"
          />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="rounded-xl border p-3 text-sm"
          />
          <input
            value={category}
            onChange={e => setCategory(e.target.value)}
            placeholder="Category (optional)"
            className="rounded-xl border p-3 text-sm md:col-span-2"
          />
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={mode === "journal"
              ? "What did you do today? What did you accomplish? What did you learn? What challenges did you face? What comes next?"
              : "Write your notes, ideas, procedures, meeting minutes, technical information or other documentation..."}
            className="min-h-52 rounded-xl border p-4 text-sm md:col-span-2"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={saveEntry}
            disabled={!title.trim() || !content.trim()}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
          >
            <Save size={16} /> {editing ? "Update entry" : "Save entry"}
          </button>
          {editing && (
            <button onClick={clearForm} className="rounded-xl border px-4 py-3 text-sm">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search saved entries..."
            className="w-full rounded-xl border py-3 pl-10 pr-3 text-sm"
          />
        </div>

        <div className="mt-5 space-y-3">
          {filtered.map(item => (
            <article key={item.id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-800">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.date} {item.category ? `· ${item.category}` : ""}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => editEntry(item)} aria-label="Edit entry" className="rounded-lg p-2 text-violet-600 hover:bg-violet-50">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => {
                    if (window.confirm("Delete this entry?")) {
                      setEntries(current => current.filter(entry => entry.id !== item.id));
                      if (editing === item.id) clearForm();
                    }
                  }} aria-label="Delete entry" className="rounded-lg p-2 text-red-500 hover:bg-red-50">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                {item.content}
              </p>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">
              No saved entries found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
