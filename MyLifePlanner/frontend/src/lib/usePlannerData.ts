"use client";

import { useEffect, useState } from "react";
import { readStored, writeStored } from "./storage";
import type {
  PlannerTask,
  PlannerEvent,
  PlannerGoal,
  PlannerHabit,
  FinanceEntry,
  FinanceBudget,
  WellnessEntry,
  JournalEntry,
  PlannerDocument,
  ScheduleBlock,
} from "./types";

export type PlannerData = {
  tasks: PlannerTask[];
  events: PlannerEvent[];
  goals: PlannerGoal[];
  habits: PlannerHabit[];
  financeEntries: FinanceEntry[];
  budgets: FinanceBudget[];
  wellnessEntries: WellnessEntry[];
  journalEntries: JournalEntry[];
  documents: PlannerDocument[];
  scheduleBlocks: ScheduleBlock[];
};

const emptyData: PlannerData = {
  tasks: [],
  events: [],
  goals: [],
  habits: [],
  financeEntries: [],
  budgets: [],
  wellnessEntries: [],
  journalEntries: [],
  documents: [],
  scheduleBlocks: [],
};

const STORAGE_KEY = "mylifeplanner-data";

export function usePlannerData() {
  const [data, setData] = useState<PlannerData>(emptyData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readStored<Partial<PlannerData>>(STORAGE_KEY, {});
    setData({
      ...emptyData,
      ...saved,
      tasks: saved.tasks ?? readStored<PlannerTask[]>(
        "mylifeplanner-tasks",
        []
      ),
    });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      writeStored(STORAGE_KEY, data);
      writeStored("mylifeplanner-tasks", data.tasks);
    }
  }, [data, ready]);

  function update<K extends keyof PlannerData>(
    key: K,
    value: PlannerData[K] | ((current: PlannerData[K]) => PlannerData[K])
  ) {
    setData((current) => ({
      ...current,
      [key]: typeof value === "function"
        ? (value as (current: PlannerData[K]) => PlannerData[K])(current[key])
        : value,
    }));
  }

  function reset() {
    setData((current) => ({
      ...emptyData,
      documents: current.documents,
    }));
  }

  return { data, update, reset, ready };
}