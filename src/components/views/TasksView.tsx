"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Circle, Zap, ChevronRight, Plus, Flag, Clock, MoreHorizontal, Trash2, Calendar } from "lucide-react";
import { cn, formatTime, getLocalDateString } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Card, Badge, Button } from "@/components/ui";
import type { Task } from "@/types";
import toast from "react-hot-toast";

const priorityConfig = {
  urgent: { color: "#F43F5E", label: "Urgent" },
  high: { color: "#F97316", label: "High" },
  medium: { color: "#F59E0B", label: "Medium" },
  low: { color: "#6B7280", label: "Low" },
};

const energyConfig = {
  high: { emoji: "⚡", label: "High energy" },
  medium: { emoji: "🔋", label: "Medium energy" },
  low: { emoji: "🌙", label: "Low energy" },
};

interface TaskCardProps {
  task: Task;
  index: number;
}

function TaskCard({ task, index }: TaskCardProps) {
  const { toggleTask, deleteTask, addPendingXP } = useAppStore();
  const [expanding, setExpanding] = useState(false);
  const [xOffset, setXOffset] = useState(0);
  const pConfig = priorityConfig[task.priority];
  const todayStr = getLocalDateString();
  const isOverdue = !task.completed && task.dueDate && task.dueDate < todayStr;
  const completedSubs = task.subtasks.filter((s) => s.completed).length;

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x < -30) {
      setXOffset(-80);
    } else if (info.offset.x > 30) {
      setXOffset(0);
    }
  };

  const handleToggle = () => {
    if (!task.completed) {
      addPendingXP(task.xpReward);
      toast.success(`+${task.xpReward} XP earned! 🎯`, { icon: "⚡" });
    }
    toggleTask(task.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.23, 1, 0.32, 1] }}
      className="relative overflow-hidden w-full rounded-2xl"
    >
      {/* Swipe delete underlay */}
      <button
        onClick={() => {
          if (confirm(`Delete task "${task.title}"?`)) {
            deleteTask(task.id);
            toast.success("Task deleted");
          }
        }}
        className="absolute inset-y-0 right-0 w-20 bg-rose-600 hover:bg-rose-500 rounded-2xl flex items-center justify-center text-white z-0"
      >
        <Trash2 size={18} />
      </button>

      {/* Swipeable card body */}
      <motion.div
        animate={{ x: xOffset }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        drag="x"
        dragConstraints={{ left: -80, right: 0 }}
        dragElastic={{ left: 0.1, right: 0.1 }}
        onDragEnd={handleDragEnd}
        className={cn(
          "rounded-2xl border transition-colors duration-200 overflow-hidden relative z-10",
          task.completed
            ? "bg-[#0D0D14] border-white/[0.04]"
            : "bg-[#141421] border-white/[0.07] hover:border-white/[0.12]"
        )}
      >
        <div className={cn("p-4", task.completed && "opacity-60")}>
          <div className="flex items-start gap-3">
            {/* Checkbox */}
            <motion.button
              onClick={handleToggle}
              className="flex-shrink-0 mt-0.5"
              whileTap={{ scale: 0.85 }}
            >
              <div
                className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                  task.completed
                    ? "bg-emerald-500 border-emerald-500"
                    : "border-white/20 hover:border-violet-400"
                )}
              >
                <AnimatePresence>
                  {task.completed && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500 }}
                    >
                      <Check size={11} strokeWidth={3} className="text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.button>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p
                  className={cn(
                    "text-sm font-medium leading-snug",
                    task.completed ? "line-through text-white/30" : "text-white/90"
                  )}
                >
                  {task.title}
                </p>
              </div>

              {/* Meta row */}
              {!task.completed && (
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <Badge color={pConfig.color}>
                    <Flag size={9} />
                    {pConfig.label}
                  </Badge>
                  {task.estimatedMinutes && (
                    <Badge color="#6B7280">
                      <Clock size={9} />
                      {task.estimatedMinutes}m
                    </Badge>
                  )}
                  <Badge color="#10B981">
                    <Zap size={9} />
                    +{task.xpReward}
                  </Badge>
                  {task.dueDate && (
                    <Badge
                      color={isOverdue ? "#EF4444" : "#6366F1"}
                      className={cn(isOverdue && "animate-pulse")}
                    >
                      <Calendar size={9} />
                      {isOverdue ? `Overdue: ${task.dueDate}` : task.dueDate}
                    </Badge>
                  )}
                  {task.tags.slice(0, 1).map((tag) => (
                    <Badge key={tag} color="#6366F1">#{tag}</Badge>
                  ))}
                </div>
              )}

              {/* Subtasks */}
              {task.subtasks.length > 0 && !task.completed && (
                <div className="mt-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex-1 h-[2px] rounded-full bg-white/[0.05]">
                      <div
                        className="h-full rounded-full bg-violet-500/60"
                        style={{ width: `${(completedSubs / task.subtasks.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-white/30">
                      {completedSubs}/{task.subtasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setExpanding(!expanding)}
                    className="flex items-center gap-1 text-[11px] text-white/30 hover:text-white/60"
                  >
                    <ChevronRight
                      size={11}
                      className={cn("transition-transform", expanding && "rotate-90")}
                    />
                    {task.subtasks.length} subtasks
                  </button>
                  <AnimatePresence>
                    {expanding && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 space-y-1.5">
                          {task.subtasks.map((sub) => (
                            <div key={sub.id} className="flex items-center gap-2">
                              <div
                                className={cn(
                                  "w-3.5 h-3.5 rounded-full border flex items-center justify-center",
                                  sub.completed ? "bg-emerald-500/30 border-emerald-500/50" : "border-white/20"
                                )}
                              >
                                {sub.completed && <Check size={8} strokeWidth={3} className="text-emerald-400" />}
                              </div>
                              <span
                                className={cn(
                                  "text-[12px]",
                                  sub.completed ? "line-through text-white/25" : "text-white/60"
                                )}
                              >
                                {sub.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface AddTaskModalProps {
  onClose: () => void;
}

export function AddTaskModal({ onClose }: AddTaskModalProps) {
  const { addTask } = useAppStore();
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("medium");
  const [energyLevel, setEnergyLevel] = useState<Task["energyLevel"]>("medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState("");
  const [dueDateOption, setDueDateOption] = useState<"today" | "tomorrow" | "custom">("today");
  const [customDate, setCustomDate] = useState("");

  useEffect(() => {
    setCustomDate(getLocalDateString());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const todayStr = getLocalDateString();
    let calculatedDueDate = todayStr;
    if (dueDateOption === "tomorrow") {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      calculatedDueDate = getLocalDateString(d);
    } else if (dueDateOption === "custom" && customDate) {
      calculatedDueDate = customDate;
    }

    const taskDraft = {
      title: title.trim(),
      priority,
      energyLevel,
      estimatedMinutes: estimatedMinutes ? parseInt(estimatedMinutes) : undefined,
      dueDate: calculatedDueDate,
      tags: [],
      subtasks: [],
      xpReward: priority === "urgent" ? 50 : priority === "high" ? 30 : priority === "medium" ? 20 : 10,
    };
    addTask(taskDraft);
    toast.success("Task added! 🎯");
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
        <h3 className="text-lg font-semibold text-white mb-5">New Task</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-violet-500/50 transition-colors"
          />

          {/* Priority */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Priority</p>
            <div className="flex gap-2">
              {(Object.keys(priorityConfig) as Array<Task["priority"]>).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-medium border transition-all",
                    priority === p
                      ? "border-current text-white"
                      : "border-white/[0.08] text-white/40"
                  )}
                  style={priority === p ? { color: priorityConfig[p].color, borderColor: priorityConfig[p].color, background: `${priorityConfig[p].color}15` } : {}}
                >
                  {priorityConfig[p].label}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Schedule</p>
            <div className="flex gap-2 mb-2">
              {(["today", "tomorrow", "custom"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setDueDateOption(option);
                    if (option === "today") {
                      setCustomDate(getLocalDateString());
                    } else if (option === "tomorrow") {
                      const d = new Date();
                      d.setDate(d.getDate() + 1);
                      setCustomDate(getLocalDateString(d));
                    }
                  }}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-medium border transition-all capitalize",
                    dueDateOption === option
                      ? "bg-violet-600/30 border-violet-500/50 text-white"
                      : "border-white/[0.06] text-white/40"
                  )}
                >
                  {option === "today" ? "Today" : option === "tomorrow" ? "Tomorrow" : "Custom"}
                </button>
              ))}
            </div>
            {dueDateOption === "custom" && (
              <motion.input
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                type="date"
                value={customDate}
                min={getLocalDateString()}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-violet-500/50 transition-colors scheme-dark"
              />
            )}
          </div>

          {/* Energy */}
          <div>
            <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Energy needed</p>
            <div className="flex gap-2">
              {(Object.keys(energyConfig) as Array<Task["energyLevel"]>).map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEnergyLevel(e)}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-medium border transition-all",
                    energyLevel === e
                      ? "bg-white/[0.1] border-white/20 text-white"
                      : "border-white/[0.06] text-white/40"
                  )}
                >
                  {energyConfig[e].emoji} {energyConfig[e].label}
                </button>
              ))}
            </div>
          </div>

          {/* Time estimate */}
          <input
            type="number"
            placeholder="Estimated minutes (optional)"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
            className="w-full bg-white/[0.05] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-violet-500/50 transition-colors"
          />

          <Button type="submit" fullWidth size="lg" disabled={!title.trim()}>
            Add Task
          </Button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function TasksView() {
  const { tasks, showAddTask, setShowAddTask } = useAppStore();
  const [filter, setFilter] = useState<"today" | "upcoming" | "overdue" | "completed">("today");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const todayStr = getLocalDateString();
  
  const filtered = tasks.filter((t) => {
    if (filter === "today") {
      if (t.completed) {
        const completedDate = t.completedAt ? getLocalDateString(new Date(t.completedAt)) : "";
        return completedDate === todayStr && (!t.dueDate || t.dueDate === todayStr);
      }
      return !t.dueDate || t.dueDate === todayStr;
    }
    if (filter === "upcoming") {
      if (t.completed) {
        const completedDate = t.completedAt ? getLocalDateString(new Date(t.completedAt)) : "";
        return completedDate === todayStr && t.dueDate && t.dueDate > todayStr;
      }
      return t.dueDate && t.dueDate > todayStr;
    }
    if (filter === "overdue") {
      if (t.completed) {
        const completedDate = t.completedAt ? getLocalDateString(new Date(t.completedAt)) : "";
        return completedDate === todayStr && t.dueDate && t.dueDate < todayStr;
      }
      return t.dueDate && t.dueDate < todayStr;
    }
    if (filter === "completed") {
      return t.completed;
    }
    return true;
  });

  const incomplete = filter === "completed" ? [] : filtered.filter((t) => !t.completed);
  const complete = filter === "completed" ? filtered : filtered.filter((t) => t.completed);

  // Overdue count for tabs & warning banner on Today tab
  const overdueCount = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < todayStr).length;

  if (!mounted) {
    return null;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-2 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Tasks</h1>
            <p className="text-xs text-white/40">
              {incomplete.length + (filter === "today" ? overdueCount : 0)} remaining · {complete.length} done
            </p>
          </div>
          <motion.button
            onClick={() => setShowAddTask(true)}
            className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <Plus size={18} className="text-white" />
          </motion.button>
        </div>

        {/* Filter pills */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(["today", "upcoming", "overdue", "completed"] as const).map((f) => {
            const labels = {
              today: "Today",
              upcoming: "Upcoming",
              overdue: "Overdue",
              completed: "Completed"
            };
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1",
                  filter === f
                    ? "bg-violet-600/30 text-violet-300 border border-violet-500/30"
                    : "text-white/40 hover:text-white/60"
                )}
              >
                {labels[f]}
                {f === "overdue" && overdueCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-bold">
                    {overdueCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task list */}
      <div className="flex-1 scroll-area px-5 pb-32 space-y-2">
        {/* Today Overdue Alert Banner */}
        {filter === "today" && overdueCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">⚠️</span>
              <p className="text-xs font-semibold text-rose-400">
                You have {overdueCount} overdue task{overdueCount > 1 ? "s" : ""}!
              </p>
            </div>
            <button
              onClick={() => setFilter("overdue")}
              className="text-[10px] font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 px-2.5 py-1.5 rounded-lg border border-rose-500/20 transition-all uppercase tracking-wider"
            >
              View Overdue
            </button>
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {incomplete.map((task, i) => (
            <TaskCard key={task.id} task={task} index={i} />
          ))}
        </AnimatePresence>

        {complete.length > 0 && (
          <div className="pt-4">
            <p className="text-xs text-white/30 uppercase tracking-wider mb-2 px-1">
              Completed ({complete.length})
            </p>
            <AnimatePresence mode="popLayout">
              {complete.map((task, i) => (
                <TaskCard key={task.id} task={task} index={i} />
              ))}
            </AnimatePresence>
          </div>
        )}

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="text-4xl mb-3">🎯</div>
            <p className="text-white/50 font-medium">All clear!</p>
            <p className="text-white/30 text-sm">
              {filter === "overdue" ? "No overdue tasks" : "Add a task to get started"}
            </p>
          </motion.div>
        )}
      </div>

    </div>
  );
}
