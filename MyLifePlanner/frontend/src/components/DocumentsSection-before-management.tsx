"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Download, Eye, FileText, Folder, FolderPlus, Search, Star, Upload, X } from "lucide-react";
import { readStored, writeStored } from "../lib/storage";
import type { PlannerDocument } from "../lib/types";

type VaultDocument = PlannerDocument & { size?: number; fileType?: string };

type Props = {
  documents: PlannerDocument[];
  onUpdate: (change: (current: PlannerDocument[]) => PlannerDocument[]) => void;
};

const defaultCategories = ["Identity", "Income", "Banking", "Real Estate", "Debt", "Tax", "Entity"];
const FOLDERS_KEY = "mylifeplanner-document-folders";
const FAVORITES_KEY = "mylifeplanner-document-favorites";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("mylifeplanner-files", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("files");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveFile(id: number, file: Blob) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  db.close();
}

async function loadFile(id: number): Promise<Blob | undefined> {
  const db = await openDb();
  const file = await new Promise<Blob | undefined>((resolve, reject) => {
    const request = db.transaction("files", "readonly").objectStore("files").get(id);
    request.onsuccess = () => resolve(request.result as Blob | undefined);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return file;
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatSize(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.ceil(bytes / 1024)} KB`;
}

// Only these types are previewed inside the page; everything else is download only.
function previewKind(type: string) {
  if (type === "application/pdf" || type === "text/plain") return "frame";
  if (["image/png", "image/jpeg", "image/gif", "image/webp"].includes(type)) return "image";
  if (type.startsWith("video/")) return "video";
  return null;
}

export default function DocumentsSection({ documents, onUpdate }: Props) {
  const files = documents as VaultDocument[];
  const input = useRef<HTMLInputElement>(null);
  const [folders, setFolders] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selected, setSelected] = useState("All Documents");
  const [target, setTarget] = useState(defaultCategories[0]);
  const [query, setQuery] = useState("");
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [quota, setQuota] = useState(0);
  const [preview, setPreview] = useState<{ name: string; url: string; kind: string } | null>(null);

  useEffect(() => {
    setFolders(readStored<string[]>(FOLDERS_KEY, []));
    setFavorites(readStored<string[]>(FAVORITES_KEY, []));
    navigator.storage?.estimate().then((result) => setQuota(result.quota ?? 0));
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  const categories = Array.from(new Set([...defaultCategories, ...folders, ...files.map((f) => f.category)]));
  const inCategory = (name: string) => files.filter((f) => f.category === name);
  const used = files.reduce((total, f) => total + (f.size ?? 0), 0);
  const usedPercent = quota > 0 ? (used / quota) * 100 : 0;
  const share = (name: string) =>
    used > 0 ? Math.round((inCategory(name).reduce((t, f) => t + (f.size ?? 0), 0) / used) * 100) : 0;
  const lastAdded = (name: string) => inCategory(name).map((f) => f.dateAdded).sort().pop() ?? "No files yet";

  const topFolders = [...categories].sort((a, b) => inCategory(b).length - inCategory(a).length).slice(0, 3);

  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = dateKey(day);
    return {
      key,
      label: day.toLocaleDateString("en", { weekday: "short" }),
      count: files.filter((f) => f.dateAdded === key).length,
    };
  });
  const weekMax = Math.max(1, ...week.map((d) => d.count));
  const points = week.map((d, i) => ({ ...d, x: 30 + i * 90, y: 130 - (d.count / weekMax) * 100 }));

  const visible = files.filter(
    (f) =>
      (selected === "All Documents" || f.category === selected) &&
      `${f.name} ${f.category} ${f.notes}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const mediaGroups = [
    { title: "Photos", count: files.filter((f) => f.fileType?.startsWith("image/")).length },
    { title: "Videos", count: files.filter((f) => f.fileType?.startsWith("video/")).length },
  ];

  function chooseCategory(name: string) {
    setSelected(name);
    if (name !== "All Documents") setTarget(name);
  }

  function createFolder() {
    const name = (newFolder ?? "").trim();
    if (!name) return;
    if (name === "All Documents" || categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setMessage("A folder with that name already exists.");
      return;
    }
    const next = [...folders, name];
    setFolders(next);
    writeStored(FOLDERS_KEY, next);
    setNewFolder(null);
    setMessage("");
    chooseCategory(name);
  }

  function toggleFavorite(name: string) {
    const next = favorites.includes(name) ? favorites.filter((f) => f !== name) : [...favorites, name];
    setFavorites(next);
    writeStored(FAVORITES_KEY, next);
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    setMessage("");
    const start = Date.now();
    for (const [index, file] of chosen.entries()) {
      const id = start + index;
      try {
        await saveFile(id, file);
      } catch {
        setMessage(`Could not save ${file.name}. The browser may be out of space.`);
        continue;
      }
      const record: VaultDocument = {
        id,
        name: file.name,
        category: target,
        dateAdded: dateKey(new Date()),
        notes: "",
        size: file.size,
        fileType: file.type,
      };
      onUpdate((current) => [record, ...current]);
    }
  }

  async function openFile(doc: VaultDocument, mode: "view" | "download") {
    setMessage("");
    try {
      const file = await loadFile(doc.id);
      if (!file) {
        setMessage(`No saved file was found for ${doc.name} in this browser.`);
        return;
      }
      const kind = previewKind(file.type);
      if (mode === "view") {
        if (!kind) {
          setMessage("This file type cannot be previewed. Use download instead.");
          return;
        }
        setPreview({ name: doc.name, url: URL.createObjectURL(file), kind });
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setMessage(`Could not open ${doc.name}.`);
    }
  }

  const iconButton = "rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[23px] font-extrabold tracking-tight text-slate-800">Document Vault</h1>
          <p className="mt-1 text-xs text-slate-400">Upload and organize your documents. Files stay in this browser.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setNewFolder("")} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600">
            <FolderPlus size={15} /> New Folder
          </button>
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Upload to
            <select value={target} onChange={(e) => setTarget(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-xs">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => input.current?.click()} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white">
            <Upload size={15} /> Upload
          </button>
          <input ref={input} type="file" multiple onChange={upload} className="hidden" />
        </div>
      </div>

      {newFolder !== null && (
        <form onSubmit={(e) => { e.preventDefault(); createFolder(); }} className="dashboard-card flex flex-wrap gap-2">
          <input autoFocus value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder="Folder name" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
          <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white">Create</button>
          <button type="button" onClick={() => { setNewFolder(null); setMessage(""); }} className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-500">Cancel</button>
        </form>
      )}

      {message && <p role="status" className="rounded-xl bg-rose-50 px-4 py-3 text-xs text-rose-600">{message}</p>}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {topFolders.map((name) => (
              <div key={name} className="dashboard-card">
                <div className="flex justify-between">
                  <button type="button" onClick={() => chooseCategory(name)} aria-label={`Open ${name}`} className="text-violet-500"><Folder size={30} /></button>
                  <button type="button" onClick={() => toggleFavorite(name)} aria-label={`Favorite ${name}`} className="text-amber-500">
                    <Star size={17} fill={favorites.includes(name) ? "currentColor" : "none"} />
                  </button>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-700">{name}</p>
                <p className="text-[10px] text-slate-400">{inCategory(name).length} files</p>
                <div className="mt-3 flex justify-between text-[10px] text-slate-500"><span>{share(name)}%</span><span>{lastAdded(name)}</span></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-violet-500" style={{ width: `${share(name)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <section className="dashboard-card">
            <h2 className="text-[15px] font-bold text-slate-800">Files added this week</h2>
            <svg viewBox="0 0 600 160" className="mt-3 w-full text-violet-500" role="img" aria-label={week.map((d) => `${d.label} ${d.count}`).join(", ")}>
              <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" />
              {points.map((p) => (
                <g key={p.key}>
                  <circle cx={p.x} cy={p.y} r="5" fill="currentColor" />
                  <text x={p.x} y={p.y - 11} textAnchor="middle" fontSize="12" fill="currentColor">{p.count}</text>
                  <text x={p.x} y="154" textAnchor="middle" fontSize="12" fill="#94a3b8">{p.label}</text>
                </g>
              ))}
            </svg>
          </section>
        </div>

        <div className="space-y-5 xl:col-span-4">
          <section className="dashboard-card flex items-center gap-5">
            <div className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center rounded-full text-violet-500" style={{ background: `conic-gradient(currentColor ${usedPercent * 3.6}deg, #f1f2f7 0deg)` }}>
              <div className="flex h-[82px] w-[82px] flex-col items-center justify-center rounded-full bg-white">
                <span className="text-lg font-extrabold text-slate-800">{used > 0 && usedPercent < 1 ? "<1" : Math.round(usedPercent)}%</span>
                <span className="text-[9px] uppercase text-slate-400">Used</span>
              </div>
            </div>
            <div className="space-y-2 text-xs text-slate-500">
              <p>Used by your files<br /><strong className="text-slate-800">{formatSize(used)}</strong></p>
              <p>Browser allowance<br /><strong className="text-slate-800">{quota ? formatSize(quota) : "Not available"}</strong></p>
            </div>
          </section>

          <section className="dashboard-card">
            <h2 className="text-[15px] font-bold text-slate-800">Favorite folders</h2>
            <div className="mt-3 space-y-2">
              {favorites.length === 0 && <p className="text-xs text-slate-400">Tap a star to add a folder here.</p>}
              {favorites.map((name) => (
                <button key={name} type="button" onClick={() => chooseCategory(name)} className="flex w-full items-center gap-3 rounded-xl bg-slate-50 p-3 text-left">
                  <Folder size={20} className="text-violet-500" />
                  <span className="flex-1 text-xs font-bold text-slate-700">{name}</span>
                  <span className="text-[10px] text-slate-400">{inCategory(name).length} files</span>
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            {mediaGroups.map((group) => (
              <div key={group.title} className="dashboard-card">
                <p className="text-sm font-bold text-slate-700">{group.title}</p>
                <p className="text-[10px] text-slate-400">{group.count} files</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <section className="dashboard-card lg:col-span-3">
          <h2 className="mb-3 text-[15px] font-bold text-slate-800">Categories</h2>
          {["All Documents", ...categories].map((name) => (
            <div key={name} className="flex items-center gap-1">
              <button type="button" onClick={() => chooseCategory(name)} className={`flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold ${selected === name ? "bg-violet-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                <Folder size={15} />
                <span className="flex-1">{name}</span>
                <span>{name === "All Documents" ? files.length : inCategory(name).length}</span>
              </button>
              {name !== "All Documents" && (
                <button type="button" onClick={() => toggleFavorite(name)} aria-label={`Favorite ${name}`} className="p-1 text-amber-500">
                  <Star size={14} fill={favorites.includes(name) ? "currentColor" : "none"} />
                </button>
              )}
            </div>
          ))}
        </section>

        <div className="space-y-3 lg:col-span-9">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents..." className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs outline-none" />
          </div>
          {visible.length === 0 && <p className="dashboard-card text-center text-xs text-slate-400">No documents to show.</p>}
          {visible.map((doc) => (
            <div key={doc.id} className="dashboard-card flex items-center gap-3">
              <FileText size={20} className="shrink-0 text-violet-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-700">{doc.name}</p>
                <p className="mt-1 text-[10px] text-slate-400">{formatSize(doc.size ?? 0)} | {doc.category} | {doc.dateAdded}</p>
              </div>
              <button type="button" onClick={() => openFile(doc, "view")} aria-label={`View ${doc.name}`} className={iconButton}><Eye size={15} /></button>
              <button type="button" onClick={() => openFile(doc, "download")} aria-label={`Download ${doc.name}`} className={iconButton}><Download size={15} /></button>
            </div>
          ))}
        </div>
      </div>

      {preview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 p-4">
          <div className="flex h-[85vh] w-full max-w-4xl flex-col rounded-2xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="truncate text-sm font-bold text-slate-800">{preview.name}</p>
              <button type="button" onClick={() => setPreview(null)} aria-label="Close preview" className={iconButton}><X size={16} /></button>
            </div>
            {preview.kind === "frame" && <iframe src={preview.url} title={preview.name} className="min-h-0 w-full flex-1" />}
            {preview.kind === "image" && <img src={preview.url} alt={preview.name} className="min-h-0 w-full flex-1 object-contain" />}
            {preview.kind === "video" && <video src={preview.url} controls className="min-h-0 w-full flex-1" />}
          </div>
        </div>
      )}
    </div>
  );
}