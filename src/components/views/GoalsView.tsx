"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Target, Check, ChevronRight, Calendar, Trophy, Trash2 } from "lucide-react";
import { cn, getLocalDateString } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { ProgressBar, Button } from "@/components/ui";
import type { Goal } from "@/types";
import toast from "react-hot-toast";
import * as db from "@/lib/db";

const categoryConfig: Record<string, { emoji: string; color: string }> = {
  career: { emoji: "🚀", color: "#8B5CF6" },
  health: { emoji: "💪", color: "#10B981" },
  learning: { emoji: "📚", color: "#F59E0B" },
  finance: { emoji: "💰", color: "#22C55E" },
  relationships: { emoji: "❤️", color: "#EC4899" },
  creativity: { emoji: "🎨", color: "#F97316" },
  mindfulness: { emoji: "🧘", color: "#06B6D4" },
  other: { emoji: "⭐", color: "#6366F1" },
};

function GoalCard({ goal, index }: { goal: Goal; index: number }) {
  const { updateGoal, deleteGoal, user, setUser, addPendingXP } = useAppStore();
  const [expanded, setExpanded] = useState(false);
  const [newMilestone, setNewMilestone] = useState("");
  const cfg = categoryConfig[goal.category];
  const completedMilestones = goal.milestones.filter((m) => m.completed).length;
  const [xOffset, setXOffset] = useState(0);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -30) {
      setXOffset(-80);
    } else if (info.offset.x > 30) {
      setXOffset(0);
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestone.trim()) return;
    const added = {
      id: `m${Date.now()}`,
      title: newMilestone.trim(),
      completed: false
    };
    const updated = [...goal.milestones, added];
    const newProgress = Math.round((updated.filter((m) => m.completed).length / updated.length) * 100);
    updateGoal(goal.id, {
      milestones: updated,
      progress: newProgress,
      xpReward: goal.xpReward + 50
    });
    setNewMilestone("");
    toast.success("New milestone added! 🎯");
  };
  const daysLeft = Math.max(0, Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / 86400000));

  const toggleMilestone = (milestoneId: string) => {
    const milestone = goal.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    const isCompleting = !milestone.completed;
    const xpChange = isCompleting ? 100 : -100;

    const updated = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: isCompleting, completedAt: isCompleting ? new Date().toISOString() : undefined } : m
    );
    const newProgress = Math.round((updated.filter((m) => m.completed).length / updated.length) * 100);
    updateGoal(goal.id, { milestones: updated, progress: newProgress });

    if (user) {
      const targetXP = Math.max(0, user.xp + xpChange);
      const targetLevel = Math.floor(targetXP / 500) + 1;
      db.updateUserXP(user.id, targetXP - user.xp, user.xp, user.level).catch(console.error);
      setUser({ ...user, xp: targetXP, level: targetLevel });
      addPendingXP(xpChange);
    }

    if (isCompleting) {
      toast.success("Milestone complete! +100 XP 🏆");
    } else {
      toast.error("Milestone uncompleted. -100 XP");
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.23, 1, 0.32, 1] }}
      className="relative overflow-hidden w-full rounded-2xl"
    >
      {/* Swipe delete underlay */}
      {!expanded && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("Are you sure you want to delete this goal?")) {
              deleteGoal(goal.id);
              toast.success("Goal deleted!");
            }
          }}
          className="absolute inset-y-0 right-0 w-20 bg-rose-600 hover:bg-rose-500 rounded-2xl flex items-center justify-center text-white z-0"
        >
          <Trash2 size={18} />
        </button>
      )}

      {/* Swipeable card content */}
      <motion.div
        animate={{ x: xOffset }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        drag={expanded ? false : "x"}
        dragConstraints={{ left: -80, right: 0 }}
        dragElastic={{ left: 0.1, right: 0.1 }}
        onDragEnd={handleDragEnd}
        className="bg-[#141421] border border-white/[0.07] rounded-2xl overflow-hidden relative z-10"
      >
        <div className="p-4">
          {/* Header */}
          <div className="flex items-start gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}
            >
              {goal.icon || cfg.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-white/90 leading-tight">{goal.title}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] text-white/30 flex items-center gap-1">
                  <Calendar size={10} />
                  {daysLeft}d left
                </span>
                <span className="text-[11px]" style={{ color: cfg.color }}>
                  {goal.category}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="text-lg font-bold"
                style={{ color: cfg.color }}
              >
                {goal.progress}%
              </div>
            </div>
          </div>

        {/* Progress */}
        <ProgressBar value={goal.progress} color={cfg.color} height={5} className="mb-3" />

        {/* Milestones preview */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-white/30">
            {completedMilestones}/{goal.milestones.length} milestones
          </span>
          <button
            onClick={() => {
              setExpanded(!expanded);
              setXOffset(0);
            }}
            className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70 transition-colors"
          >
            View all
            <ChevronRight size={12} className={cn("transition-transform", expanded && "rotate-90")} />
          </button>
        </div>
      </div>

      {/* Expanded milestones */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden border-t border-white/[0.05]"
          >
            <div className="px-4 py-3 space-y-2.5">
              {goal.milestones.map((milestone) => (
                <motion.button
                  key={milestone.id}
                  onClick={() => toggleMilestone(milestone.id)}
                  className="w-full flex items-center gap-3 text-left group"
                  whileTap={{ scale: 0.98 }}
                >
                  <div
                    className={cn(
                      "w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
                      milestone.completed
                        ? "border-current"
                        : "border-white/20 group-hover:border-white/40"
                    )}
                    style={milestone.completed ? { borderColor: cfg.color, background: `${cfg.color}20` } : {}}
                  >
                    {milestone.completed && (
                      <Check size={10} strokeWidth={3} style={{ color: cfg.color }} />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-sm transition-all",
                      milestone.completed ? "line-through text-white/25" : "text-white/70"
                    )}
                  >
                    {milestone.title}
                  </span>
                  {milestone.dueDate && !milestone.completed && (
                    <span className="ml-auto text-[10px] text-white/20">
                      {new Date(milestone.dueDate).toLocaleDateString("en", { month: "short", day: "numeric" })}
                    </span>
                  )}
                </motion.button>
              ))}

              {/* Inline milestone adder */}
              <div className="flex gap-2 pt-2.5 border-t border-white/[0.04] mt-3">
                <input
                  type="text"
                  placeholder="Add custom milestone..."
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1.5 text-white placeholder-white/25 text-xs focus:outline-none focus:border-violet-500/50"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddMilestone();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddMilestone}
                  className="px-3 bg-violet-600/80 hover:bg-violet-600 rounded-xl text-white text-[11px] font-semibold transition-colors flex-shrink-0"
                >
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export function AddGoalModal({ onClose }: { onClose: () => void }) {
  const { addGoal } = useAppStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Goal["category"]>("career");
  const [targetDate, setTargetDate] = useState("");
  const [milestonesText, setMilestonesText] = useState<string[]>([]);
  const [currentMilestone, setCurrentMilestone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;

    const milestones = milestonesText.length > 0 
      ? milestonesText.map((t, i) => ({ id: `m${Date.now()}-${i}`, title: t.trim(), completed: false }))
      : [{ id: `m${Date.now()}-0`, title: "Complete goal objective", completed: false }];

    const goal: Goal = {
      id: `g${Date.now()}`,
      userId: "user1",
      title: title.trim(),
      category,
      targetDate,
      progress: 0,
      milestones,
      relatedTaskIds: [],
      relatedHabitIds: [],
      status: "active",
      xpReward: 200 + milestones.length * 50,
      createdAt: new Date().toISOString(),
      color: categoryConfig[category].color,
      icon: categoryConfig[category].emoji,
    };
    addGoal(goal);
    toast.success(`${categoryConfig[category].emoji} Goal set! Let's crush it.`);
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
        <h3 className="text-lg font-semibold text-white mb-5">New Goal</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="What do you want to achieve?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-violet-500/50"
          />

          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Category</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.entries(categoryConfig) as [Goal["category"], { emoji: string; color: string }][]).map(([cat, cfg]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2 rounded-xl border text-xs transition-all capitalize",
                    category === cat ? "text-white border-current" : "border-white/[0.08] text-white/40"
                  )}
                  style={category === cat ? { background: `${cfg.color}15`, borderColor: `${cfg.color}40`, color: cfg.color } : {}}
                >
                  <span>{cfg.emoji}</span>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Milestones Builder */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Milestones</p>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="Key milestone (e.g. Finish design)"
                value={currentMilestone}
                onChange={(e) => setCurrentMilestone(e.target.value)}
                className="flex-1 bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-xs focus:outline-none focus:border-violet-500/50"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (currentMilestone.trim()) {
                      setMilestonesText([...milestonesText, currentMilestone.trim()]);
                      setCurrentMilestone("");
                    }
                  }
                }}
              />
              <button
                type="button"
                onClick={() => {
                  if (currentMilestone.trim()) {
                    setMilestonesText([...milestonesText, currentMilestone.trim()]);
                    setCurrentMilestone("");
                  }
                }}
                className="px-4 bg-violet-600 hover:bg-violet-500 rounded-xl text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>
            
            {/* Milestones list preview */}
            {milestonesText.length > 0 && (
              <div className="space-y-1.5 max-h-24 overflow-y-auto mt-2 p-2 bg-white/[0.02] border border-white/[0.05] rounded-xl">
                {milestonesText.map((m, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs text-white/70">
                    <span className="truncate flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                      {m}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMilestonesText(milestonesText.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:text-rose-300 font-bold px-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Target date</p>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              min={getLocalDateString()}
              className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-violet-500/50 [color-scheme:dark]"
            />
          </div>

          <Button type="submit" fullWidth size="lg" disabled={!title.trim() || !targetDate}>
            Set Goal
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function GoalsView() {
  const { goals, showAddGoal, setShowAddGoal } = useAppStore();
  const activeGoals = goals.filter((g) => g.status === "active");
  const avgProgress = activeGoals.length > 0
    ? Math.round(activeGoals.reduce((acc, g) => acc + g.progress, 0) / activeGoals.length)
    : 0;

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-2 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Goals</h1>
            <p className="text-xs text-white/40">
              {activeGoals.length} active · {avgProgress}% avg progress
            </p>
          </div>
          <motion.button
            onClick={() => setShowAddGoal(true)}
            className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40"
            whileTap={{ scale: 0.9 }}
          >
            <Plus size={18} className="text-white" />
          </motion.button>
        </div>

        {/* Overall progress */}
        {activeGoals.length > 0 && (
          <motion.div
            className="bg-gradient-to-r from-violet-900/30 to-indigo-900/30 border border-violet-500/20 rounded-2xl p-4 flex items-center gap-4 mb-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Trophy size={24} className="text-amber-400" />
            <div className="flex-1">
              <p className="text-white/70 text-sm">Overall Progress</p>
              <ProgressBar value={avgProgress} color="#8B5CF6" height={6} className="mt-1" />
            </div>
            <span className="text-2xl font-bold gradient-text-purple">{avgProgress}%</span>
          </motion.div>
        )}
      </div>

      <div className="flex-1 scroll-area px-5 pb-32 space-y-3">
        <AnimatePresence mode="popLayout">
          {activeGoals.map((goal, i) => (
            <GoalCard key={goal.id} goal={goal} index={i} />
          ))}
        </AnimatePresence>

        {activeGoals.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-4xl mb-3">🎯</div>
            <p className="text-white/50 font-medium">No goals yet</p>
            <p className="text-white/30 text-sm">Set your first big goal</p>
          </div>
        )}
      </div>

    </div>
  );
}
