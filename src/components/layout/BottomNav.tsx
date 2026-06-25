"use client";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CheckSquare, Flame, Target, Timer, BarChart3, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { NavigationTab } from "@/types";

const navItems: { id: NavigationTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Today", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "habits", label: "Habits", icon: Flame },
  { id: "goals", label: "Goals", icon: Target },
  { id: "analytics", label: "Insights", icon: BarChart3 },
  { id: "coach", label: "AI Coach", icon: Sparkles },
];

export default function BottomNav() {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 px-2 pb-safe pt-1">
      <div className="glass-strong rounded-2xl px-1 py-1 mx-auto max-w-lg">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors",
                  isActive ? "text-white" : "text-white/40"
                )}
                whileTap={{ scale: 0.88 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-white/[0.1] rounded-xl"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
                <Icon
                  size={isActive ? 20 : 18}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={cn(
                    "relative z-10 transition-all",
                    isActive && "text-violet-400"
                  )}
                />
                <span
                  className={cn(
                    "relative z-10 text-[9px] font-medium tracking-wide transition-all",
                    isActive ? "text-white/90" : "text-white/30"
                  )}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-dot"
                    className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-violet-400"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
