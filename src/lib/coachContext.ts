/**
 * coachContext.ts
 * Builds a rich, structured context object from all user data in the store.
 * Passed to every AI coach API call so the model has full situational awareness.
 */
import type { Task, Habit, Goal, FocusSession, User } from "@/types";
import { getLocalDateString } from "./utils";

export interface CoachContext {
  // Who
  name: string;
  level: number;
  xp: number;
  streak: number;
  lastActiveDate: string;
  currentTime: string;
  dayOfWeek: string;
  isWeekend: boolean;

  // Tasks — grouped for clarity
  tasks: {
    overdue:         string[];   // title + how late
    dueTodayPending: string[];   // title + priority
    completedToday:  string[];
    upcoming:        string[];   // due in next 7 days
    noDatePending:   string[];   // no due date, not done
    totalPending:    number;
    totalCompleted:  number;
  };

  // Habits
  habits: {
    doneToday:    string[];
    missedToday:  string[];   // today's due habits not checked
    atRisk:       string[];   // streak > 0 but not done today
    streaks:      Record<string, number>;
    totalToday:   number;
    doneCount:    number;
  };

  // Goals
  goals: Array<{
    title: string;
    progress: number;
    daysLeft: number;
    status: string;
    pendingMilestones: string[];
    completedMilestones: string[];
    isStalled: boolean;        // <10% progress + more than half time gone
  }>;

  // Focus
  focus: {
    sessionsToday:   number;
    minutesToday:    number;
    sessionsThisWeek: number;
    minutesThisWeek:  number;
    totalMinutesAll:  number;
  };

  // Stats
  stats: {
    longestStreak:   number;
    totalTasks:      number;
    totalHabitsCompleted: number;
  };
}

function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.ceil(diff / 86_400_000);
}

function daysAgo(dateStr: string): number {
  return -daysUntil(dateStr);
}

export function buildRichContext(
  user: User | null,
  tasks: Task[],
  habits: Habit[],
  goals: Goal[],
  focusSessions: FocusSession[],
): CoachContext {
  const now   = new Date();
  const today = getLocalDateString(now);
  const todayDay = now.getDay(); // 0=Sun … 6=Sat

  // ── Tasks ──────────────────────────────────────────────────────────────────
  const pending   = tasks.filter(t => !t.completed);
  const completed = tasks.filter(t => t.completed);

  const overdueTasks = pending.filter(t => t.dueDate && t.dueDate < today);
  const todayTasks   = pending.filter(t => t.dueDate === today);
  const upcomingTasks = pending.filter(t => {
    if (!t.dueDate || t.dueDate <= today) return false;
    return daysUntil(t.dueDate) <= 7;
  });
  const noDateTasks = pending.filter(t => !t.dueDate);
  const completedToday = completed.filter(t => t.completedAt && getLocalDateString(new Date(t.completedAt)) === today);

  const overdueStr = overdueTasks.map(t =>
    `"${t.title}" [${t.priority}] — ${daysAgo(t.dueDate!)} day${daysAgo(t.dueDate!) !== 1 ? "s" : ""} overdue`
  );
  const todayPendingStr = todayTasks.map(t => `"${t.title}" [${t.priority}]`);
  const upcomingStr = upcomingTasks.map(t =>
    `"${t.title}" — due in ${daysUntil(t.dueDate!)} day${daysUntil(t.dueDate!) !== 1 ? "s" : ""}`
  );
  const noDateStr = noDateTasks.slice(0, 5).map(t => `"${t.title}" [${t.priority}]`);
  const completedTodayStr = completedToday.map(t => `"${t.title}"`);

  // ── Habits ─────────────────────────────────────────────────────────────────
  const todayHabits  = habits.filter(h => h.targetDays.includes(todayDay));
  const doneToday    = todayHabits.filter(h => h.completedDates.includes(today));
  const missedToday  = todayHabits.filter(h => !h.completedDates.includes(today));
  const atRisk       = missedToday.filter(h => h.streak > 0); // have a streak but didn't do it today

  const streaksMap: Record<string, number> = {};
  habits.forEach(h => { streaksMap[h.title] = h.streak; });

  // ── Goals ──────────────────────────────────────────────────────────────────
  const activeGoals = goals.filter(g => g.status === "active");
  const goalData = activeGoals.map(g => {
    const dl = daysUntil(g.targetDate);
    const totalDays = daysUntil(g.targetDate) + daysAgo(g.createdAt);
    const timeElapsedPct = totalDays > 0 ? (daysAgo(g.createdAt) / totalDays) * 100 : 0;
    const isStalled = timeElapsedPct > 50 && g.progress < 25;
    return {
      title: g.title,
      progress: g.progress,
      daysLeft: dl,
      status: g.status,
      pendingMilestones:   g.milestones.filter(m => !m.completed).map(m => m.title),
      completedMilestones: g.milestones.filter(m => m.completed).map(m => m.title),
      isStalled,
    };
  });

  // ── Focus ──────────────────────────────────────────────────────────────────
  const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const sessionsToday   = focusSessions.filter(s => s.startedAt && getLocalDateString(new Date(s.startedAt)) === today);
  const sessionsWeek    = focusSessions.filter(s => s.startedAt >= sevenDaysAgo);
  const minsToday       = sessionsToday.reduce((a, s) => a + s.duration, 0);
  const minsWeek        = sessionsWeek.reduce((a, s)  => a + s.duration, 0);

  return {
    name:           user?.displayName?.split(" ")[0] ?? "there",
    level:          user?.level ?? 1,
    xp:             user?.xp ?? 0,
    streak:         user?.streak ?? 0,
    lastActiveDate: user?.lastActiveDate ?? today,
    currentTime:    now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    dayOfWeek:      now.toLocaleDateString("en-US", { weekday: "long" }),
    isWeekend:      todayDay === 0 || todayDay === 6,

    tasks: {
      overdue:         overdueStr,
      dueTodayPending: todayPendingStr,
      completedToday:  completedTodayStr,
      upcoming:        upcomingStr,
      noDatePending:   noDateStr,
      totalPending:    pending.length,
      totalCompleted:  completed.length,
    },

    habits: {
      doneToday:   doneToday.map(h => h.title),
      missedToday: missedToday.map(h => h.title),
      atRisk:      atRisk.map(h => `${h.title} (${h.streak}-day streak at risk)`),
      streaks:     streaksMap,
      totalToday:  todayHabits.length,
      doneCount:   doneToday.length,
    },

    goals: goalData,

    focus: {
      sessionsToday:    sessionsToday.length,
      minutesToday:     minsToday,
      sessionsThisWeek: sessionsWeek.length,
      minutesThisWeek:  minsWeek,
      totalMinutesAll:  user?.stats?.totalFocusMinutes ?? 0,
    },

    stats: {
      longestStreak:        user?.stats?.longestStreak ?? 0,
      totalTasks:           user?.stats?.tasksCompleted ?? 0,
      totalHabitsCompleted: user?.stats?.habitsCompleted ?? 0,
    },
  };
}

/** Serialise context to a clean string for the system prompt */
export function contextToPromptString(ctx: CoachContext): string {
  const lines: string[] = [
    `== USER CONTEXT (${ctx.dayOfWeek}, ${ctx.currentTime}) ==`,
    `Name: ${ctx.name} | Level ${ctx.level} | ${ctx.xp} XP | ${ctx.streak}-day streak`,
    ``,
    `--- TASKS ---`,
  ];

  if (ctx.tasks.overdue.length)
    lines.push(`OVERDUE (${ctx.tasks.overdue.length}): ${ctx.tasks.overdue.join("; ")}`);
  if (ctx.tasks.dueTodayPending.length)
    lines.push(`DUE TODAY (pending): ${ctx.tasks.dueTodayPending.join("; ")}`);
  if (ctx.tasks.completedToday.length)
    lines.push(`Completed today: ${ctx.tasks.completedToday.join(", ")}`);
  if (ctx.tasks.upcoming.length)
    lines.push(`Upcoming (7 days): ${ctx.tasks.upcoming.join("; ")}`);
  if (ctx.tasks.noDatePending.length)
    lines.push(`In backlog (no date): ${ctx.tasks.noDatePending.join("; ")}`);
  lines.push(`Total pending: ${ctx.tasks.totalPending} | Total ever completed: ${ctx.tasks.totalCompleted}`);

  lines.push(``, `--- HABITS ---`);
  if (ctx.habits.doneToday.length)
    lines.push(`Done today: ${ctx.habits.doneToday.join(", ")}`);
  if (ctx.habits.missedToday.length)
    lines.push(`NOT done today: ${ctx.habits.missedToday.join(", ")}`);
  if (ctx.habits.atRisk.length)
    lines.push(`AT RISK of breaking streaks: ${ctx.habits.atRisk.join("; ")}`);
  lines.push(`Today's progress: ${ctx.habits.doneCount}/${ctx.habits.totalToday}`);

  lines.push(``, `--- GOALS ---`);
  ctx.goals.forEach(g => {
    lines.push(
      `"${g.title}": ${g.progress}% complete, ${g.daysLeft} days left` +
      (g.isStalled ? " ⚠️ STALLED" : "") +
      (g.pendingMilestones.length ? `, next milestones: ${g.pendingMilestones.slice(0, 3).join(", ")}` : "")
    );
  });

  lines.push(``, `--- FOCUS ---`);
  lines.push(`Today: ${ctx.focus.sessionsToday} sessions, ${ctx.focus.minutesToday} minutes`);
  lines.push(`This week: ${ctx.focus.sessionsThisWeek} sessions, ${ctx.focus.minutesThisWeek} minutes`);

  return lines.join("\n");
}
