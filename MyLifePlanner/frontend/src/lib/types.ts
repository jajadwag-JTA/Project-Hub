export type PlannerTask = {
  id: number;
  title: string;
  time: string;
  done: boolean;
  priority?: "Low" | "Medium" | "High";
  dueDate?: string;
};

export type PlannerEvent = {
  id: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  repeat: "None" | "Daily" | "Weekly" | "Monthly";
  notes: string;
};

export type PlannerGoal = {
  id: number;
  title: string;
  category: string;
  target: number;
  progress: number;
  dueDate: string;
};

export type PlannerHabit = {
  id: number;
  name: string;
  frequency: "Daily" | "Weekly";
  target: number;
  completedDates: string[];
};

export type FinanceEntry = {
  id: number;
  type: "Income" | "Expense";
  title: string;
  category: string;
  amount: number;
  date: string;
  notes: string;
};

export type FinanceBudget = {
  id: number;
  category: string;
  limit: number;
  month: string;
};

export type WellnessEntry = {
  id: number;
  date: string;
  mood: string;
  energy: number;
  waterGlasses: number;
  sleepHours: number;
  notes: string;
  activityMinutes?: number;
  selfCareActivities?: string[];
};

export type JournalEntry = {
  id: number;
  title: string;
  content: string;
  date: string;
  tags: string[];
};

export type PlannerDocument = {
  id: number;
  name: string;
  category: string;
  dateAdded: string;
  notes: string;
};

export type ScheduleBlock = {
  id: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category: string;
};
