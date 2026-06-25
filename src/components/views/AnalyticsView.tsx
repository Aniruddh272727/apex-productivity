"use client";
import { motion } from "framer-motion";
import { TrendingUp, Flame, Star, CheckSquare, Target, Zap } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { ProgressBar } from "@/components/ui";
import { getLocalDateString } from "@/lib/utils";

function StatCard({ label, value, sub, icon: Icon, color, delay }: {
  label: string; value: string | number; sub?: string;
  icon: typeof Flame; color: string; delay: number;
}) {
  return (
    <motion.div
      className="bg-[#141421] border border-white/[0.07] rounded-2xl p-4"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: `${color}15` }}
        >
          <Icon size={16} style={{ color }} />
        </div>
        {sub && (
          <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
            <TrendingUp size={10} /> {sub}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-white/40 mt-0.5">{label}</p>
    </motion.div>
  );
}

export default function AnalyticsView() {
  const { user, tasks, habits } = useAppStore();
  const stats = user?.stats;

  const todayStr = getLocalDateString();

  // Habit completion heatmap (last 4 weeks)
  const heatmapData = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (27 - i));
    const dateStr = getLocalDateString(d);
    const completed = habits.filter((h) => h.completedDates.includes(dateStr)).length;
    return { date: dateStr, value: habits.length > 0 ? completed / habits.length : 0 };
  });

  // Dynamic Productivity score calculation based on active content today
  const todayTasks = tasks.filter((t) => {
    if (!t.completed) {
      return t.dueDate === todayStr || !t.dueDate;
    }
    return t.completedAt && getLocalDateString(new Date(t.completedAt)) === todayStr;
  });
  const completedToday = todayTasks.filter((t) => t.completed).length;

  const habitsActiveToday = habits.length;
  const completedHabitsToday = habits.filter((h) => h.completedDates.includes(todayStr)).length;

  const focusSessionsToday = []; // Focus removed

  // Calculate dynamic weights
  let tasksWeight = 0;
  let habitsWeight = 0;

  if (todayTasks.length > 0 && habitsActiveToday > 0) {
    tasksWeight = 50;
    habitsWeight = 50;
  } else if (todayTasks.length > 0) {
    tasksWeight = 100;
  } else if (habitsActiveToday > 0) {
    habitsWeight = 100;
  }

  const taskScore = todayTasks.length > 0 ? (completedToday / todayTasks.length) * tasksWeight : 0;
  const habitScore = habitsActiveToday > 0 ? (completedHabitsToday / habitsActiveToday) * habitsWeight : 0;

  const productivityScore = Math.min(100, Math.round(taskScore + habitScore));

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-2 pb-4">
        <h1 className="text-xl font-bold text-white">Insights</h1>
        <p className="text-xs text-white/40">Your productivity at a glance</p>
      </div>

      <div className="flex-1 scroll-area px-5 pb-32 space-y-4">

        {/* Today's Score */}
        <motion.div
          className="bg-gradient-to-br from-violet-900/40 to-indigo-900/40 border border-violet-500/20 rounded-2xl p-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider">Today's Score</p>
              <p className="text-4xl font-bold text-white mt-1">{productivityScore}</p>
              <p className="text-sm text-violet-300">
                {productivityScore >= 80 ? "🔥 On fire!" : productivityScore >= 60 ? "💪 Good progress" : productivityScore >= 40 ? "📈 Getting there" : "💤 Let's go!"}
              </p>
            </div>
            <div className="relative w-20 h-20">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                <motion.circle
                  cx="40" cy="40" r="32" fill="none"
                  stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  initial={{ strokeDashoffset: `${2 * Math.PI * 32}` }}
                  animate={{ strokeDashoffset: `${2 * Math.PI * 32 * (1 - productivityScore / 100)}` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Zap size={20} className="text-amber-400" fill="currentColor" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Tasks done", value: `${completedToday}/${todayTasks.length}`, icon: "✅" },
              { label: "Habits done", value: `${completedHabitsToday}/${habitsActiveToday}`, icon: "🔥" },
            ].map((item) => (
              <div key={item.label} className="bg-white/[0.05] rounded-xl p-2 text-center">
                <p className="text-base font-bold text-white">{item.icon} {item.value}</p>
                <p className="text-[10px] text-white/30">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stat grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Habits Completed"
            value={stats?.habitsCompleted ?? 0}
            icon={Flame}
            color="#F97316"
            delay={0.1}
          />
          <StatCard
            label="Tasks Completed"
            value={stats?.tasksCompleted ?? 0}
            icon={CheckSquare}
            color="#10B981"
            delay={0.15}
          />
          <StatCard
            label="Longest Streak"
            value={`${stats?.longestStreak ?? 0} days`}
            icon={Star}
            color="#F59E0B"
            delay={0.2}
          />
          <StatCard
            label="Goals Active"
            value={useAppStore.getState().goals.filter(g => g.status === "active").length}
            icon={Target}
            color="#6366F1"
            delay={0.25}
          />
        </div>

        {/* Habit heatmap */}
        <motion.div
          className="bg-[#141421] border border-white/[0.07] rounded-2xl p-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <p className="text-sm font-semibold text-white mb-1">Habit Consistency</p>
          <p className="text-xs text-white/40 mb-4">Last 4 weeks</p>
          <div className="grid grid-cols-7 gap-1.5">
            {heatmapData.map((d, i) => (
              <motion.div
                key={d.date}
                className="aspect-square rounded-md"
                style={{
                  background: d.value === 0
                    ? "var(--heatmap-empty)"
                    : `rgba(139,92,246,${0.15 + d.value * 0.85})`,
                }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.01 }}
                title={`${d.date}: ${Math.round(d.value * 100)}%`}
              />
            ))}
          </div>
          <div className="flex items-center justify-end gap-1 mt-2">
            <span className="text-[10px] text-white/20">Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <div
                key={v}
                className="w-3 h-3 rounded-sm"
                style={{ background: v === 0 ? "var(--heatmap-empty)" : `rgba(139,92,246,${0.15 + v * 0.85})` }}
              />
            ))}
            <span className="text-[10px] text-white/20">More</span>
          </div>
        </motion.div>

        {/* Current streak banner */}
        <motion.div
          className="bg-gradient-to-r from-orange-900/30 to-red-900/30 border border-orange-500/20 rounded-2xl p-4 flex items-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="text-3xl animate-fire">🔥</div>
          <div>
            <p className="text-white font-semibold">{stats?.currentStreak ?? 12} Day Streak</p>
            <p className="text-white/40 text-sm">Personal best: {stats?.longestStreak ?? 21} days</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-orange-400 font-bold text-lg">{stats?.currentStreak ?? 12}</p>
            <p className="text-[10px] text-white/30">days</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
