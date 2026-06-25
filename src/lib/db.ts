/**
 * db.ts — Apex Firestore data layer
 * All reads / writes go through here. Never call Firestore directly from components.
 */
import {
  collection, doc, setDoc, getDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp, writeBatch,
  Timestamp, type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import { getLocalDateString } from "./utils";
import type { Task, Habit, Goal, FocusSession, User, UserStats, UserSettings } from "@/types";

// ─── helpers ────────────────────────────────────────────────────────────────

const userRef   = (uid: string) => doc(db, "users", uid);
const tasksCol  = (uid: string) => collection(db, "users", uid, "tasks");
const habitsCol = (uid: string) => collection(db, "users", uid, "habits");
const goalsCol  = (uid: string) => collection(db, "users", uid, "goals");
const focusCol  = (uid: string) => collection(db, "users", uid, "focusSessions");

/** Strip undefined values (Firestore doesn't accept them) */
function clean<T extends object>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

// ─── Default values for a brand-new user ────────────────────────────────────

const defaultSettings: UserSettings = {
  theme: "dark",
  focusDuration: 25,
  breakDuration: 5,
  dailyGoalHours: 4,
  notifications: true,
  soundEnabled: true,
};

const defaultStats: UserStats = {
  totalFocusMinutes: 0,
  tasksCompleted: 0,
  habitsCompleted: 0,
  longestStreak: 0,
  currentStreak: 0,
};

// ─── USER ────────────────────────────────────────────────────────────────────

export async function bootstrapUser(uid: string, displayName: string, email: string, photoURL?: string) {
  const snap = await getDoc(userRef(uid));
  if (snap.exists()) return; // already set up

  const now = new Date().toISOString();
  const user: User = {
    id: uid,
    email,
    displayName,
    photoURL: photoURL ?? "",
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: now.split("T")[0],
    createdAt: now,
    settings: defaultSettings,
    stats: defaultStats,
    onboarded: false,
  };
  await setDoc(userRef(uid), clean(user));
}

export async function getUser(uid: string): Promise<User | null> {
  const snap = await getDoc(userRef(uid));
  return snap.exists() ? (snap.data() as User) : null;
}

export async function updateUser(uid: string, updates: Partial<User>) {
  await updateDoc(userRef(uid), clean(updates));
}

export async function updateUserXP(uid: string, xpDelta: number, currentXP: number, currentLevel: number) {
  const newXP = currentXP + xpDelta;
  const newLevel = Math.floor(newXP / 500) + 1;
  await updateDoc(userRef(uid), { xp: newXP, level: newLevel });
}

export async function incrementStat(uid: string, stat: keyof UserStats, by = 1) {
  const snap = await getDoc(userRef(uid));
  if (!snap.exists()) return;
  const current = (snap.data()?.stats?.[stat] as number) ?? 0;
  await updateDoc(userRef(uid), { [`stats.${stat}`]: current + by });
}

// ─── TASKS ───────────────────────────────────────────────────────────────────

export async function saveTask(uid: string, task: Task) {
  await setDoc(doc(tasksCol(uid), task.id), clean(task));
}

export async function updateTask(uid: string, taskId: string, updates: Partial<Task>) {
  await updateDoc(doc(tasksCol(uid), taskId), clean(updates));
}

export async function deleteTask(uid: string, taskId: string) {
  await deleteDoc(doc(tasksCol(uid), taskId));
}

export async function toggleTask(uid: string, task: Task): Promise<Partial<Task>> {
  const newCompleted = !task.completed;
  const updates: Partial<Task> = {
    completed: newCompleted,
    completedAt: newCompleted ? new Date().toISOString() : undefined,
  };
  await updateDoc(doc(tasksCol(uid), task.id), clean(updates));
  if (newCompleted) {
    await incrementStat(uid, "tasksCompleted");
  }
  return updates;
}

export function subscribeToTasks(uid: string, cb: (tasks: Task[]) => void): Unsubscribe {
  const q = query(tasksCol(uid), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => d.data() as Task));
  });
}

// ─── HABITS ──────────────────────────────────────────────────────────────────

export async function saveHabit(uid: string, habit: Habit) {
  await setDoc(doc(habitsCol(uid), habit.id), clean(habit));
}

export async function updateHabit(uid: string, habitId: string, updates: Partial<Habit>) {
  await updateDoc(doc(habitsCol(uid), habitId), clean(updates));
}

export async function deleteHabit(uid: string, habitId: string) {
  await deleteDoc(doc(habitsCol(uid), habitId));
}

export async function toggleHabitDate(uid: string, habit: Habit, date: string): Promise<string[]> {
  const alreadyDone = habit.completedDates.includes(date);
  const newDates = alreadyDone
    ? habit.completedDates.filter(d => d !== date)
    : [...habit.completedDates, date];

  // Recalculate streak
  const sorted = [...newDates].sort();
  let streak = 0;
  const today = getLocalDateString();
  let check = today;
  while (sorted.includes(check)) {
    streak++;
    const [y, m, day] = check.split("-").map(Number);
    const d = new Date(y, m - 1, day);
    d.setDate(d.getDate() - 1);
    check = getLocalDateString(d);
  }

  await updateDoc(doc(habitsCol(uid), habit.id), clean({
    completedDates: newDates,
    streak,
    longestStreak: Math.max(habit.longestStreak, streak),
  }));

  if (!alreadyDone) {
    await incrementStat(uid, "habitsCompleted");
  }

  return newDates;
}

export function subscribeToHabits(uid: string, cb: (habits: Habit[]) => void): Unsubscribe {
  const q = query(habitsCol(uid), orderBy("order", "asc"));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => d.data() as Habit));
  });
}

// ─── GOALS ───────────────────────────────────────────────────────────────────

export async function saveGoal(uid: string, goal: Goal) {
  await setDoc(doc(goalsCol(uid), goal.id), clean(goal));
}

export async function updateGoal(uid: string, goalId: string, updates: Partial<Goal>) {
  await updateDoc(doc(goalsCol(uid), goalId), clean(updates));
}

export async function deleteGoal(uid: string, goalId: string) {
  await deleteDoc(doc(goalsCol(uid), goalId));
}

export function subscribeToGoals(uid: string, cb: (goals: Goal[]) => void): Unsubscribe {
  const q = query(goalsCol(uid), orderBy("createdAt", "desc"));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => d.data() as Goal));
  });
}

// ─── FOCUS SESSIONS ──────────────────────────────────────────────────────────

export async function saveFocusSession(uid: string, session: FocusSession) {
  await setDoc(doc(focusCol(uid), session.id), clean(session));
  if (session.type === "focus" && !session.interrupted) {
    await incrementStat(uid, "totalFocusMinutes", session.duration);
  }
}

export function subscribeToFocusSessions(uid: string, cb: (sessions: FocusSession[]) => void): Unsubscribe {
  const q = query(focusCol(uid), orderBy("startedAt", "desc"));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => d.data() as FocusSession));
  });
}

// ─── STREAK MAINTENANCE ───────────────────────────────────────────────────────

export async function checkAndUpdateStreak(uid: string, user: User) {
  const today = getLocalDateString();
  if (user.lastActiveDate === today) return; // already updated today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = getLocalDateString(yesterday);

  const newStreak = user.lastActiveDate === yStr ? user.streak + 1 : 1;
  const longestStreak = Math.max(user.stats.longestStreak, newStreak);

  await updateDoc(userRef(uid), {
    streak: newStreak,
    lastActiveDate: today,
    "stats.currentStreak": newStreak,
    "stats.longestStreak": longestStreak,
  });
}
