"use client";
import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame, Check, Plus,
  TrendingUp, Star, ChevronRight, Clock, Brain
} from "lucide-react";
import { cn, getGreeting, getDayProgress, getXPProgress, getLocalDateString } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { ProgressBar } from "@/components/ui";
import ProactiveCoach from "@/components/ProactiveCoach";
function DayProgressBar() {
  const { tasks, habits } = useAppStore();
  const today = getLocalDateString();
  const now = new Date();
  const todayDay = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  // Today's tasks (pending today/past, or completed today)
  const todayTasks = tasks.filter((t) => {
    if (!t.completed) {
      return !t.dueDate || t.dueDate <= today;
    }
    return t.completedAt && getLocalDateString(new Date(t.completedAt)) === today;
  });

  // Today's habits (scheduled for today)
  const todayHabits = habits.filter((h) => h.targetDays.includes(todayDay));

  const totalItems = todayTasks.length + todayHabits.length;
  const completedTasks = todayTasks.filter((t) => t.completed).length;
  const completedHabits = todayHabits.filter((h) => h.completedDates.includes(today)).length;
  
  const progress = totalItems > 0 
    ? Math.round(((completedTasks + completedHabits) / totalItems) * 100)
    : 100; // default to 100% complete if nothing is scheduled today

  const hour = now.getHours();
  const dayEmoji = hour < 12 ? "🌅" : hour < 17 ? "☀️" : hour < 20 ? "🌆" : "🌙";

  return (
    <motion.div
      className="px-5 mb-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.1 }}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] text-white/30 uppercase tracking-wider">
          {dayEmoji} Day Progress
        </span>
        <span className="text-[11px] text-white/40">{progress}%</span>
      </div>
      <ProgressBar value={progress} color="#8B5CF6" height={3} />
    </motion.div>
  );
}


function NextActionCard() {
  const { tasks, setActiveTab, setShowAddTask } = useAppStore();
  const topTask = tasks.find((t) => !t.completed && (t.priority === "urgent" || t.priority === "high")) ||
    tasks.find((t) => !t.completed);

  if (!topTask) {
    return (
      <motion.div
        className="mx-5 mb-4 bg-gradient-to-r from-emerald-900/40 to-teal-900/40 border border-emerald-500/20 rounded-2xl p-5 flex items-center gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="text-4xl">🎉</div>
        <div>
          <p className="text-white font-semibold">All caught up!</p>
          <p className="text-white/50 text-sm">No pending tasks. Add something new.</p>
        </div>
        <motion.button
          onClick={() => setShowAddTask(true)}
          className="ml-auto w-9 h-9 bg-emerald-600/40 rounded-xl flex items-center justify-center"
          whileTap={{ scale: 0.9 }}
        >
          <Plus size={18} className="text-emerald-300" />
        </motion.button>
      </motion.div>
    );
  }

  const priorityColors: Record<string, string> = {
    urgent: "#F43F5E", high: "#F97316", medium: "#F59E0B", low: "#6B7280",
  };
  const color = priorityColors[topTask.priority];

  return (
    <motion.div
      className="mx-5 mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
    >
      <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2 px-1">
        ⚡ Do this now
      </p>
      <div
        className="rounded-2xl p-5 border"
        style={{
          background: `linear-gradient(135deg, ${color}12, ${color}06)`,
          borderColor: `${color}25`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span
                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{ color, background: `${color}20` }}
              >
                {topTask.priority}
              </span>
              {topTask.estimatedMinutes && (
                <span className="text-[10px] text-white/30 flex items-center gap-1">
                  <Clock size={9} /> {topTask.estimatedMinutes}m
                </span>
              )}
            </div>
            <h3 className="text-white font-semibold text-base leading-snug mb-3">
              {topTask.title}
            </h3>
            <div className="flex items-center gap-2">
              <motion.button
                onClick={() => setActiveTab("tasks")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-white"
                style={{ background: `${color}25`, border: `1px solid ${color}30` }}
                whileTap={{ scale: 0.95 }}
              >
                Go to Tasks <ChevronRight size={12} />
              </motion.button>
            </div>
          </div>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${color}20` }}
          >
            <Brain size={22} style={{ color }} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function QuickStats() {
  const { tasks, habits, user } = useAppStore();
  const today = getLocalDateString();
  const completedToday = tasks.filter((t) => {
    if (!t.completed || !t.completedAt) return false;
    const completedDate = new Date(t.completedAt);
    return getLocalDateString(completedDate) === today;
  }).length;
  const habitsToday = habits.filter((h) => h.completedDates.includes(today)).length;
  const xpData = user ? getXPProgress(user.xp) : { level: 1, progress: 0 };

  const stats = [
    { label: "Tasks done", value: completedToday, icon: Check, color: "#10B981" },
    { label: "Habits", value: `${habitsToday}/${habits.length}`, icon: Flame, color: "#F97316" },
    { label: "Streak", value: `${user?.streak ?? 12}d`, icon: Star, color: "#F59E0B" },
  ];

  return (
    <div className="px-5 mb-5">
      <div className="grid grid-cols-3 gap-2.5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              className="bg-[#141421] border border-white/[0.07] rounded-2xl p-3 text-center"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05, ease: [0.23, 1, 0.32, 1] }}
            >
              <div
                className="w-8 h-8 rounded-xl mx-auto mb-1.5 flex items-center justify-center"
                style={{ background: `${stat.color}15` }}
              >
                <Icon size={14} style={{ color: stat.color }} />
              </div>
              <p className="text-base font-bold text-white">{stat.value}</p>
              <p className="text-[10px] text-white/30">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function TodayHabits() {
  const { habits, completeHabit, setActiveTab } = useAppStore();
  const today = getLocalDateString();
  const todayHabits = habits.slice(0, 4);

  return (
    <motion.div
      className="mx-5 mb-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-white">Today's Habits</p>
        <button
          onClick={() => setActiveTab("habits")}
          className="text-[11px] text-violet-400 flex items-center gap-0.5"
        >
          All <ChevronRight size={12} />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {todayHabits.map((habit, i) => {
          const done = habit.completedDates.includes(today);
          return (
            <motion.button
              key={habit.id}
              onClick={() => completeHabit(habit.id, today)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.05, type: "spring", stiffness: 400 }}
              whileTap={{ scale: 0.88 }}
              className={cn(
                "flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border text-center transition-all",
                done ? "border-current" : "border-white/[0.07] bg-[#141421]"
              )}
              style={done ? {
                background: `${habit.color}15`,
                borderColor: `${habit.color}40`,
              } : {}}
            >
              <div className="relative">
                <span className="text-2xl">{habit.icon}</span>
                {done && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center"
                  >
                    <Check size={8} strokeWidth={3} className="text-white" />
                  </motion.div>
                )}
              </div>
              <span className={cn("text-[9px] font-medium leading-tight", done ? "text-white/60" : "text-white/40")}>
                {habit.title.split(" ")[0]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

function GoalProgress() {
  const { goals, setActiveTab } = useAppStore();
  const topGoal = goals.find((g) => g.status === "active");

  if (!topGoal) return null;

  return (
    <motion.div
      className="mx-5 mb-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-white">Top Goal</p>
        <button onClick={() => setActiveTab("goals")} className="text-[11px] text-violet-400 flex items-center gap-0.5">
          All <ChevronRight size={12} />
        </button>
      </div>
      <motion.button
        onClick={() => setActiveTab("goals")}
        className="w-full bg-[#141421] border border-white/[0.07] rounded-2xl p-4 text-left hover:border-white/[0.12] transition-colors"
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">{topGoal.icon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{topGoal.title}</p>
            <p className="text-xs text-white/30">
              {Math.ceil((new Date(topGoal.targetDate).getTime() - Date.now()) / 86400000)} days left
            </p>
          </div>
          <span className="text-sm font-bold" style={{ color: topGoal.color }}>{topGoal.progress}%</span>
        </div>
        <ProgressBar value={topGoal.progress} color={topGoal.color} height={5} />
        <div className="flex items-center gap-1 mt-2">
          <TrendingUp size={11} className="text-white/30" />
          <span className="text-[11px] text-white/30">
            {topGoal.milestones.filter(m => m.completed).length}/{topGoal.milestones.length} milestones done
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
}

// ProactiveCoach is imported from @/components/ProactiveCoach

export default function DashboardView() {
  const { tasks, habits } = useAppStore();
  const today = getLocalDateString();
  const pendingCount = tasks.filter((t) => !t.completed && (!t.dueDate || t.dueDate <= today)).length;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 scroll-area pb-32">
        {/* Day progress */}
        <div className="pt-2">
          <DayProgressBar />
        </div>

        {/* Next action */}
        <NextActionCard />

        {/* Quick stats */}
        <QuickStats />

        {/* Today's habits */}
        <TodayHabits />

        {/* Goal progress */}
        <GoalProgress />

        {/* AI Coach briefing — loads real data */}
        <ProactiveCoach />

        {/* Pending tasks list */}
        {pendingCount > 0 && (
          <motion.div
            className="mx-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-white">
                Remaining ({pendingCount})
              </p>
            </div>
            <div className="space-y-2">
              {tasks.filter((t) => !t.completed && (!t.dueDate || t.dueDate <= today)).slice(0, 3).map((task, i) => {
                const priorityColors: Record<string, string> = {
                  urgent: "#F43F5E", high: "#F97316", medium: "#F59E0B", low: "#6B7280",
                };
                return (
                  <motion.div
                    key={task.id}
                    className="flex items-center gap-3 bg-[#141421] border border-white/[0.06] rounded-xl px-4 py-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.05 }}
                  >
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: priorityColors[task.priority] }}
                    />
                    <p className="text-sm text-white/70 flex-1 truncate">{task.title}</p>
                    {task.estimatedMinutes && (
                      <span className="text-[10px] text-white/25 flex items-center gap-0.5">
                        <Clock size={9} />{task.estimatedMinutes}m
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
