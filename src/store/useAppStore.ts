"use client";
import { create } from "zustand";
import type { Task, Habit, Goal, FocusSession, User, NavigationTab } from "@/types";
import * as db from "@/lib/db";

// ─── helpers ─────────────────────────────────────────────────────────────────

function uid(): string {
  const s = useAppStore.getState().user?.id;
  if (!s) throw new Error("No authenticated user");
  return s;
}

function nanoid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ─── State interface ──────────────────────────────────────────────────────────

interface AppState {
  // Navigation
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;

  // User
  user: User | null;
  setUser: (user: User | null) => void;

  // Tasks — loaded from Firestore via onSnapshot
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (draft: Omit<Task, "id" | "userId" | "createdAt" | "order">) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;

  // Habits
  habits: Habit[];
  setHabits: (habits: Habit[]) => void;
  addHabit: (draft: Omit<Habit, "id" | "userId" | "createdAt" | "order" | "streak" | "longestStreak" | "completedDates">) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  completeHabit: (id: string, date: string) => Promise<void>;

  // Goals
  goals: Goal[];
  setGoals: (goals: Goal[]) => void;
  addGoal: (draft: Omit<Goal, "id" | "userId" | "createdAt" | "progress">) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  // Focus
  activeFocusSession: FocusSession | null;
  setActiveFocusSession: (session: FocusSession | null) => void;
  focusSessions: FocusSession[];
  completeFocusSession: (session: FocusSession) => Promise<void>;

  // UI
  isFocusModeActive: boolean;
  setFocusModeActive: (active: boolean) => void;
  showAddTask: boolean;
  setShowAddTask: (show: boolean) => void;
  showAddHabit: boolean;
  setShowAddHabit: (show: boolean) => void;
  showAddGoal: boolean;
  setShowAddGoal: (show: boolean) => void;

  // XP / Gamification
  pendingXP: number;
  addPendingXP: (xp: number) => void;
  clearPendingXP: () => void;
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()((set, get) => ({

  // ── Navigation ─────────────────────────────────────────────────────────────
  activeTab: "dashboard",
  setActiveTab: (tab) => set({ activeTab: tab }),

  // ── User ───────────────────────────────────────────────────────────────────
  user: null,
  setUser: (user) => set({ user }),

  // ── Tasks ──────────────────────────────────────────────────────────────────
  tasks: [],
  setTasks: (tasks) => set({ tasks }),

  addTask: async (draft) => {
    const userId = uid();
    const now = new Date().toISOString();
    const task = Object.assign(
      { completed: false, tags: [] as string[], subtasks: [] as Task["subtasks"], xpReward: 50, energyLevel: "medium" as Task["energyLevel"] },
      draft,
      { id: nanoid(), userId, createdAt: now, order: Date.now() },
    ) as Task;
    set(s => ({ tasks: [task, ...s.tasks] }));
    await db.saveTask(userId, task);
  },

  updateTask: async (id, updates) => {
    const userId = uid();
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) }));
    await db.updateTask(userId, id, updates);
  },

  deleteTask: async (id) => {
    const userId = uid();
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));
    await db.deleteTask(userId, id);
  },

  toggleTask: async (id) => {
    const userId = uid();
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;

    const newCompleted = !task.completed;
    const updates: Partial<Task> = {
      completed: newCompleted,
      completedAt: newCompleted ? new Date().toISOString() : undefined,
    };

    // Optimistic update
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) }));

    // XP reward adjustment (add if checked, subtract if unchecked)
    const xpChange = newCompleted ? (task.xpReward ?? 50) : -(task.xpReward ?? 50);
    get().addPendingXP(xpChange);
    const u = get().user;
    if (u) {
      const targetXP = Math.max(0, u.xp + xpChange);
      const targetLevel = Math.floor(targetXP / 500) + 1;
      
      db.updateUserXP(userId, targetXP - u.xp, u.xp, u.level).catch(console.error);
      set(s => ({
        user: s.user ? { ...s.user, xp: targetXP, level: targetLevel } : null
      }));
    }

    await db.updateTask(userId, id, updates);
  },

  // ── Habits ─────────────────────────────────────────────────────────────────
  habits: [],
  setHabits: (habits) => set({ habits }),

  addHabit: async (draft) => {
    const userId = uid();
    const habit = Object.assign(
      { completedDates: [] as string[], streak: 0, longestStreak: 0, xpReward: 30, targetDays: [0,1,2,3,4,5,6] as number[] },
      draft,
      { id: nanoid(), userId, createdAt: new Date().toISOString(), order: Date.now() },
    ) as Habit;
    set(s => ({ habits: [...s.habits, habit] }));
    await db.saveHabit(userId, habit);
  },

  updateHabit: async (id, updates) => {
    const userId = uid();
    set(s => ({ habits: s.habits.map(h => h.id === id ? { ...h, ...updates } : h) }));
    await db.updateHabit(userId, id, updates);
  },

  deleteHabit: async (id) => {
    const userId = uid();
    set(s => ({ habits: s.habits.filter(h => h.id !== id) }));
    await db.deleteHabit(userId, id);
  },

  completeHabit: async (id, date) => {
    const userId = uid();
    const habit = get().habits.find(h => h.id === id);
    if (!habit) return;

    const alreadyDone = habit.completedDates.includes(date);

    // Optimistic update for instant feel
    set(s => ({
      habits: s.habits.map(h => {
        if (h.id !== id) return h;
        const dates = alreadyDone
          ? h.completedDates.filter(d => d !== date)
          : [...h.completedDates, date];
        return { ...h, completedDates: dates };
      }),
    }));

    // XP reward adjustment (add if completed, subtract if uncompleted)
    const xpChange = alreadyDone ? -(habit.xpReward ?? 30) : (habit.xpReward ?? 30);
    get().addPendingXP(xpChange);
    const u = get().user;
    if (u) {
      const targetXP = Math.max(0, u.xp + xpChange);
      const targetLevel = Math.floor(targetXP / 500) + 1;

      db.updateUserXP(userId, targetXP - u.xp, u.xp, u.level).catch(console.error);
      set(s => ({
        user: s.user ? { ...s.user, xp: targetXP, level: targetLevel } : null
      }));
    }

    // Persist & recalculate streak in Firestore
    await db.toggleHabitDate(userId, habit, date);
  },

  // ── Goals ──────────────────────────────────────────────────────────────────
  goals: [],
  setGoals: (goals) => set({ goals }),

  addGoal: async (draft) => {
    const userId = uid();
    const goal = Object.assign(
      { progress: 0, relatedTaskIds: [] as string[], relatedHabitIds: [] as string[], xpReward: 500, status: "active" as Goal["status"], milestones: [] as Goal["milestones"] },
      draft,
      { id: nanoid(), userId, createdAt: new Date().toISOString() },
    ) as Goal;
    set(s => ({ goals: [...s.goals, goal] }));
    await db.saveGoal(userId, goal);
  },

  updateGoal: async (id, updates) => {
    const userId = uid();
    set(s => ({ goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g) }));
    await db.updateGoal(userId, id, updates);
  },

  deleteGoal: async (id) => {
    const userId = uid();
    set(s => ({ goals: s.goals.filter(g => g.id !== id) }));
    await db.deleteGoal(userId, id);
  },

  // ── Focus ──────────────────────────────────────────────────────────────────
  activeFocusSession: null,
  setActiveFocusSession: (session) => set({ activeFocusSession: session }),
  focusSessions: [],

  completeFocusSession: async (session) => {
    const userId = uid();
    set(s => ({ focusSessions: [session, ...s.focusSessions], activeFocusSession: null }));
    await db.saveFocusSession(userId, session);

    // XP for completing a focus session
    if (!session.interrupted && session.type === "focus") {
      const xp = Math.round(session.duration * 2); // 2xp per minute
      get().addPendingXP(xp);
      const u = get().user;
      if (u) {
        db.updateUserXP(userId, xp, u.xp, u.level).catch(console.error);
        set(s => ({ user: s.user ? { ...s.user, xp: s.user.xp + xp } : null }));
      }
    }
  },

  // ── UI state ───────────────────────────────────────────────────────────────
  isFocusModeActive: false,
  setFocusModeActive: (active) => set({ isFocusModeActive: active }),
  showAddTask: false,
  setShowAddTask: (show) => set({ showAddTask: show }),
  showAddHabit: false,
  setShowAddHabit: (show) => set({ showAddHabit: show }),
  showAddGoal: false,
  setShowAddGoal: (show) => set({ showAddGoal: show }),

  // ── XP / Gamification ──────────────────────────────────────────────────────
  pendingXP: 0,
  addPendingXP: (xp) => set(s => ({ pendingXP: s.pendingXP + xp })),
  clearPendingXP: () => set({ pendingXP: 0 }),
}));
