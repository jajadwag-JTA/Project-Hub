"use client";

import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Pencil, Plus, Trash2, Wallet, X } from "lucide-react";
import type { FinanceEntry, FinanceBudget } from "../lib/types";

type Props = {
  entries: FinanceEntry[];
  budgets: FinanceBudget[];
  onAddEntry: (entry: Omit<FinanceEntry, "id">) => void;
  onUpdateEntry: (id: number, changes: Partial<FinanceEntry>) => void;
  onDeleteEntry: (id: number) => void;
  onAddBudget: (budget: Omit<FinanceBudget, "id">) => void;
  onUpdateBudget: (id: number, changes: Partial<FinanceBudget>) => void;
  onDeleteBudget: (id: number) => void;
};

const categories = [
  "Salary", "Business", "Freelance", "Food", "Transport",
  "Housing", "Utilities", "Shopping", "Health", "Education",
  "Entertainment", "Savings", "Other",
];

function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function money(value: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function FinanceSection({
  entries,
  budgets,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onAddBudget,
  onUpdateBudget,
  onDeleteBudget,
}: Props) {
  const currentMonth = localDate().slice(0, 7);
  const [type, setType] = useState<"Income" | "Expense">("Expense");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(localDate());
  const [notes, setNotes] = useState("");
  const [editingEntry, setEditingEntry] = useState<number | null>(null);
  const [editingBudget, setEditingBudget] = useState<number | null>(null);
  const [budgetCategory, setBudgetCategory] = useState("Food");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [filter, setFilter] = useState("All");

  const monthEntries = useMemo(
    () => entries.filter((entry) => entry.date.startsWith(currentMonth)),
    [entries, currentMonth]
  );

  const income = monthEntries
    .filter((entry) => entry.type === "Income")
    .reduce((sum, entry) => sum + entry.amount, 0);

  const expenses = monthEntries
    .filter((entry) => entry.type === "Expense")
    .reduce((sum, entry) => sum + entry.amount, 0);

  const monthBudgets = budgets.filter((budget) => budget.month === currentMonth);
  const totalBudget = monthBudgets.reduce((sum, budget) => sum + budget.limit, 0);

  const visibleEntries = [...monthEntries]
    .filter((entry) => filter === "All" || entry.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date));

  function resetEntryForm() {
    setTitle("");
    setAmount("");
    setDate(localDate());
    setNotes("");
    setType("Expense");
    setCategory("Food");
    setEditingEntry(null);
  }

  function submitEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;

    const values = {
      type,
      title: title.trim(),
      category,
      amount: numericAmount,
      date,
      notes: notes.trim(),
    };

    if (editingEntry !== null) {
      onUpdateEntry(editingEntry, values);
    } else {
      onAddEntry(values);
    }
    resetEntryForm();
  }

  function editEntry(entry: FinanceEntry) {
    setEditingEntry(entry.id);
    setType(entry.type);
    setTitle(entry.title);
    setCategory(entry.category);
    setAmount(String(entry.amount));
    setDate(entry.date);
    setNotes(entry.notes);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitBudget(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericLimit = Number(budgetLimit);
    if (!Number.isFinite(numericLimit) || numericLimit <= 0) return;

    const existing = editingBudget === null
      ? undefined
      : budgets.find((budget) => budget.id === editingBudget);

    if (existing) {
      onUpdateBudget(existing.id, {
        category: budgetCategory,
        limit: numericLimit,
        month: currentMonth,
      });
    } else {
      onAddBudget({
        category: budgetCategory,
        limit: numericLimit,
        month: currentMonth,
      });
    }

    setBudgetCategory("Food");
    setBudgetLimit("");
    setEditingBudget(null);
    setShowBudgetForm(false);
  }

  function editBudget(budget: FinanceBudget) {
    setEditingBudget(budget.id);
    setBudgetCategory(budget.category);
    setBudgetLimit(String(budget.limit));
    setShowBudgetForm(true);
  }

  function spentInCategory(name: string) {
    return monthEntries
      .filter((entry) => entry.type === "Expense" && entry.category === name)
      .reduce((sum, entry) => sum + entry.amount, 0);
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold theme-accent">YOUR PERSONAL WORKSPACE</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">My Finance</h1>
        <p className="mt-1 text-sm theme-muted">Understand your money, one thoughtful decision at a time.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Income this month", value: income, icon: ArrowDownLeft },
          { label: "Expenses this month", value: expenses, icon: ArrowUpRight },
          { label: "Available balance", value: income - expenses, icon: Wallet },
          { label: "Monthly budgets", value: totalBudget, icon: Wallet },
        ].map((item) => (
          <div key={item.label} className="dashboard-card rounded-2xl border p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs theme-muted">{item.label}</p>
              <item.icon size={17} className="theme-accent" />
            </div>
            <p className="mt-3 break-words text-xl font-extrabold">{money(item.value)}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <h2 className="mb-4 text-sm font-bold">
          {editingEntry === null ? "Add a transaction" : "Edit transaction"}
        </h2>
        <form onSubmit={submitEntry} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select
            value={type}
            onChange={(event) => setType(event.target.value as "Income" | "Expense")}
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
            aria-label="Transaction type"
          >
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Transaction description"
            className="min-w-0 rounded-xl border bg-transparent px-4 py-3 text-sm"
            required
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Amount (KSh)"
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
            required
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
            aria-label="Category"
          >
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
            required
          />
          <input
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Notes (optional)"
            className="rounded-xl border bg-transparent px-4 py-3 text-sm"
          />
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <button type="submit" className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white theme-accent-bg">
              {editingEntry === null ? <Plus size={16} /> : <Pencil size={16} />}
              {editingEntry === null ? "Add transaction" : "Save changes"}
            </button>
            {editingEntry !== null && (
              <button type="button" onClick={resetEntryForm} className="rounded-xl border px-4 py-3 text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Monthly budgets</h2>
            <p className="mt-1 text-xs theme-muted">Set spending limits for each category.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingBudget(null);
              setBudgetCategory("Food");
              setBudgetLimit("");
              setShowBudgetForm(!showBudgetForm);
            }}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white theme-accent-bg"
          >
            <Plus size={14} /> Add budget
          </button>
        </div>

        {showBudgetForm && (
          <form onSubmit={submitBudget} className="mt-4 grid gap-3 sm:grid-cols-3">
            <select
              value={budgetCategory}
              onChange={(event) => setBudgetCategory(event.target.value)}
              className="rounded-xl border bg-transparent px-3 py-3 text-sm"
              aria-label="Budget category"
            >
              {categories.filter((item) => item !== "Salary" && item !== "Business" && item !== "Freelance").map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={budgetLimit}
              onChange={(event) => setBudgetLimit(event.target.value)}
              placeholder="Monthly limit (KSh)"
              className="rounded-xl border bg-transparent px-3 py-3 text-sm"
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl px-3 py-3 text-sm font-bold text-white theme-accent-bg">
                Save budget
              </button>
              <button type="button" onClick={() => { setShowBudgetForm(false); setEditingBudget(null); }} className="rounded-xl border px-3">
                <X size={16} />
              </button>
            </div>
          </form>
        )}

        <div className="mt-5 space-y-4">
          {monthBudgets.length === 0 ? (
            <p className="py-5 text-center text-sm theme-muted">No budgets yet. Add a category budget to start planning.</p>
          ) : monthBudgets.map((budget) => {
            const spent = spentInCategory(budget.category);
            const percentage = budget.limit > 0 ? Math.min(100, Math.round(spent / budget.limit * 100)) : 0;
            return (
              <div key={budget.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">{budget.category}</p>
                    <p className="mt-1 text-[11px] theme-muted">{money(spent)} spent of {money(budget.limit)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold ${spent > budget.limit ? "text-rose-500" : "theme-accent"}`}>{percentage}%</span>
                    <button type="button" onClick={() => editBudget(budget)} aria-label="Edit budget"><Pencil size={14} /></button>
                    <button type="button" onClick={() => onDeleteBudget(budget.id)} aria-label="Delete budget"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${spent > budget.limit ? "bg-rose-400" : "theme-accent-bg"}`} style={{ width: `${percentage}%` }} />
                </div>
                {spent > budget.limit && <p className="mt-1 text-[10px] text-rose-500">You are over this budget by {money(spent - budget.limit)}.</p>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="dashboard-card rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">Transactions</h2>
            <p className="mt-1 text-xs theme-muted">Your income and expenses for this month.</p>
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value)} className="rounded-xl border bg-transparent px-3 py-2 text-xs" aria-label="Filter transactions">
            <option>All</option>
            <option>Income</option>
            <option>Expense</option>
          </select>
        </div>

        <div className="mt-4 space-y-3">
          {visibleEntries.length === 0 ? (
            <p className="py-8 text-center text-sm theme-muted">No transactions for this month yet.</p>
          ) : visibleEntries.map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
              <div className={`flex h-9 w-9 items-center justify-center rounded-full ${entry.type === "Income" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}>
                {entry.type === "Income" ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-semibold">{entry.title}</p>
                <p className="mt-1 text-[11px] theme-muted">{entry.category} · {entry.date}</p>
                {entry.notes && <p className="mt-1 text-[11px] theme-muted">{entry.notes}</p>}
              </div>
              <p className={`text-sm font-bold ${entry.type === "Income" ? "text-emerald-600" : "text-rose-500"}`}>
                {entry.type === "Income" ? "+" : "-"}{money(entry.amount)}
              </p>
              <button type="button" onClick={() => editEntry(entry)} aria-label="Edit transaction" className="rounded-lg p-2 theme-muted hover:bg-black/5">
                <Pencil size={15} />
              </button>
              <button type="button" onClick={() => onDeleteEntry(entry.id)} aria-label="Delete transaction" className="rounded-lg p-2 text-rose-400 hover:bg-rose-50">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
