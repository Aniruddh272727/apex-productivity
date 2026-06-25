"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Flame, Check, MoreHorizontal, TrendingUp, Trash2 } from "lucide-react";
import { cn, getLocalDateString } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Badge, Button } from "@/components/ui";
import type { Habit } from "@/types";
import toast from "react-hot-toast";

const LAST_7_DAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return getLocalDateString(d);
});

const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];

const categoryColors: Record<string, string> = {
  mindfulness: "#8B5CF6",
  health: "#10B981",
  learning: "#F59E0B",
  productivity: "#3B82F6",
  social: "#EC4899",
  creativity: "#F97316",
};

function HabitCard({ habit, index }: { habit: Habit; index: number }) {
  const { completeHabit, addPendingXP, deleteHabit } = useAppStore();
  const today = getLocalDateString();
  const isCompletedToday = habit.completedDates.includes(today);
  const color = habit.color || categoryColors[habit.category] || "#8B5CF6";
  const [xOffset, setXOffset] = useState(0);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -30) {
      setXOffset(-80);
    } else if (info.offset.x > 30) {
      setXOffset(0);
    }
  };

  const handleComplete = () => {
    completeHabit(habit.id, today);
    if (!isCompletedToday) {
      addPendingXP(habit.xpReward);
      toast.success(`${habit.icon} ${habit.title} done! +${habit.xpReward} XP`);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: [0.23, 1, 0.32, 1] }}
      className="relative overflow-hidden w-full rounded-2xl"
    >
      {/* Swipe delete underlay */}
      <button
        onClick={() => {
          if (confirm(`Delete habit "${habit.title}"?`)) {
            deleteHabit(habit.id);
            toast.success("Habit deleted");
          }
        }}
        className="absolute inset-y-0 right-0 w-20 bg-rose-600 hover:bg-rose-500 rounded-2xl flex items-center justify-center text-white z-0"
      >
        <Trash2 size={18} />
      </button>

      {/* Swipeable card content */}
      <motion.div
        animate={{ x: xOffset }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        drag="x"
        dragConstraints={{ left: -80, right: 0 }}
        dragElastic={{ left: 0.1, right: 0.1 }}
        onDragEnd={handleDragEnd}
        className={cn(
          "rounded-2xl border transition-colors duration-200 relative z-10",
          isCompletedToday
            ? "bg-[#0D0D14] border-white/[0.04]"
            : "bg-[#141421] border-white/[0.07]"
        )}
      >
        <div className={cn("p-4 space-y-3", isCompletedToday && "opacity-60")}>
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              {/* Icon */}
              <motion.button
                onClick={handleComplete}
                whileTap={{ scale: 0.85 }}
                className={cn(
                  "w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition-all relative overflow-hidden",
                  isCompletedToday ? "opacity-60" : "hover:scale-105"
                )}
                style={{ background: `${color}20`, border: `1px solid ${color}30` }}
              >
                {habit.icon}
                {isCompletedToday && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center rounded-2xl"
                    style={{ background: `${color}40` }}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    <Check size={18} strokeWidth={3} className="text-white" />
                  </motion.div>
                )}
              </motion.button>

              <div>
                <p className={cn("text-sm font-semibold", isCompletedToday ? "text-white/40" : "text-white/90")}>
                  {habit.title}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Flame size={11} className="text-orange-400" />
                  <span className="text-[11px] text-white/40">
                    {habit.streak} day streak
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Streak badge */}
              <div
                className="px-2.5 py-1 rounded-xl text-xs font-bold animate-pulse-subtle"
                style={{ background: `${color}15`, color }}
              >
                {habit.streak}🔥
              </div>
            </div>
          </div>

          {/* Last 7 days dots */}
          <div className="flex items-center gap-1.5">
            {LAST_7_DAYS.map((day, i) => {
              const completed = habit.completedDates.includes(day);
              return (
                <div key={day} className="flex flex-col items-center gap-1 flex-1">
                  <motion.div
                    className="w-full aspect-square rounded-lg max-w-[28px]"
                    style={{
                      background: completed ? color : "rgba(255,255,255,0.04)",
                      border: `1px solid ${completed ? `${color}60` : "rgba(255,255,255,0.06)"}`,
                    }}
                    initial={false}
                    animate={{ scale: completed ? 1 : 0.9 }}
                    transition={{ type: "spring", stiffness: 500 }}
                  />
                  <span className="text-[9px] text-white/20">
                    {DAY_LABELS[new Date(day + "T12:00:00").getDay() === 0 ? 6 : new Date(day + "T12:00:00").getDay() - 1]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function AddHabitModal({ onClose }: { onClose: () => void }) {
  const { addHabit } = useAppStore();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState("⭐");
  const [category, setCategory] = useState("health");

  const emojis = ["🧘", "🏃", "📚", "💧", "🥗", "😴", "✍️", "🚿", "💪", "🧠", "🎯", "💰"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const habit: Habit = {
      id: `h${Date.now()}`,
      userId: "user1",
      title: title.trim(),
      icon,
      color: categoryColors[category] || "#8B5CF6",
      frequency: "daily",
      targetDays: [0, 1, 2, 3, 4, 5, 6],
      completedDates: [],
      streak: 0,
      longestStreak: 0,
      category,
      xpReward: 10,
      createdAt: new Date().toISOString(),
      order: 0,
    };
    addHabit(habit);
    toast.success(`${icon} Habit created! Start your streak today.`);
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="w-full bg-[#141421] rounded-t-3xl border-t border-white/[0.1] p-6 pb-24"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 400, damping: 40 }}
      >
        <div className="w-10 h-1 bg-white/10 rounded-full mx-auto mb-6" />
        <h3 className="text-lg font-semibold text-white mb-5">New Habit</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Emoji picker */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Icon</p>
            <div className="flex gap-2 flex-wrap">
              {emojis.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setIcon(e)}
                  className={cn(
                    "w-10 h-10 rounded-xl text-xl flex items-center justify-center border transition-all",
                    icon === e ? "bg-white/[0.1] border-white/30" : "border-white/[0.05] hover:bg-white/[0.05]"
                  )}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <input
            autoFocus
            type="text"
            placeholder="Habit name..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-violet-500/50"
          />

          {/* Category */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Category</p>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(categoryColors).map(([cat, col]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize",
                    category === cat ? "text-white" : "text-white/40 border-white/[0.08]"
                  )}
                  style={category === cat ? { background: `${col}20`, borderColor: `${col}50`, color: col } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" fullWidth size="lg" disabled={!title.trim()}>
            Create Habit
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function HabitsView() {
  const { habits, showAddHabit, setShowAddHabit } = useAppStore();
  const today = getLocalDateString();
  const completedToday = habits.filter((h) => h.completedDates.includes(today)).length;
  const completionRate = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-2 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Habits</h1>
            <p className="text-xs text-white/40">
              {completedToday}/{habits.length} done today
            </p>
          </div>
          <motion.button
            onClick={() => setShowAddHabit(true)}
            className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40"
            whileTap={{ scale: 0.9 }}
          >
            <Plus size={18} className="text-white" />
          </motion.button>
        </div>

        {/* Completion ring */}
        <motion.div
          className="bg-[#141421] border border-white/[0.07] rounded-2xl p-4 flex items-center gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative w-16 h-16">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
              <motion.circle
                cx="32" cy="32" r="26" fill="none"
                stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 26}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 26 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 26 * (1 - completionRate / 100) }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-white">{completionRate}%</span>
            </div>
          </div>
          <div>
            <p className="text-white font-semibold">Today's Progress</p>
            <p className="text-white/40 text-sm">{completedToday} of {habits.length} habits complete</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={11} className="text-emerald-400" />
              <span className="text-[11px] text-emerald-400">Great momentum!</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="flex-1 scroll-area px-5 pb-32 space-y-3">
        <AnimatePresence mode="popLayout">
          {habits.map((habit, i) => (
            <HabitCard key={habit.id} habit={habit} index={i} />
          ))}
        </AnimatePresence>

        {habits.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-4xl mb-3">🔥</div>
            <p className="text-white/50 font-medium">No habits yet</p>
            <p className="text-white/30 text-sm">Build your first daily routine</p>
          </div>
        )}
      </div>

    </div>
  );
}
