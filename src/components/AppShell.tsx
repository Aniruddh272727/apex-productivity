"use client";
import { useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useAppStore } from "@/store/useAppStore";
import * as db from "@/lib/db";
import BottomNav from "@/components/layout/BottomNav";
import TopBar from "@/components/layout/TopBar";
import NotificationScheduler from "@/components/layout/NotificationScheduler";
import { AddTaskModal } from "@/components/views/TasksView";
import { AddHabitModal } from "@/components/views/HabitsView";
import { AddGoalModal } from "@/components/views/GoalsView";
import DashboardView from "@/components/views/DashboardView";
import TasksView from "@/components/views/TasksView";
import HabitsView from "@/components/views/HabitsView";
import GoalsView from "@/components/views/GoalsView";
import AnalyticsView from "@/components/views/AnalyticsView";
import CoachView from "@/components/views/CoachView";
import SettingsView from "@/components/views/SettingsView";
import LoginScreen from "@/components/auth/LoginScreen";
import Onboarding from "@/components/Onboarding";
import type { NavigationTab } from "@/types";

const VIEW_COMPONENTS: Record<NavigationTab, React.ComponentType> = {
  dashboard: DashboardView,
  tasks: TasksView,
  habits: HabitsView,
  goals: GoalsView,
  analytics: AnalyticsView,
  coach: CoachView,
  settings: SettingsView,
};

const SHOW_TOPBAR: NavigationTab[] = ["dashboard", "tasks", "habits", "goals", "analytics", "settings"];

const pageVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.23, 1, 0.32, 1] as [number,number,number,number] } },
  exit:    { opacity: 0, y: -6, transition: { duration: 0.18 } },
};

/** Apex logo triangle */
function ApexMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 4L28 26H4L16 4Z" fill="url(#apex-g)" />
      <path d="M12 22H20" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
      <defs>
        <linearGradient id="apex-g" x1="4" y1="4" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818CF8" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Full-screen loading splash */
function Splash() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center"
         style={{ background: "#05050A" }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[480px] h-[480px] rounded-full blur-[130px] opacity-[0.15]"
             style={{ background: "radial-gradient(circle, #6366F1, transparent 70%)" }} />
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
        className="flex flex-col items-center gap-5 relative z-10">

        <img
          src="/icon.png"
          alt="Apex Logo"
          className="w-16 h-16 rounded-2xl object-cover"
          style={{
            boxShadow: "0 0 48px rgba(99,102,241,0.5), 0 8px 32px rgba(0,0,0,0.6)",
          }}
        />

        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-[-0.04em]" style={{ color: "#EEEEF0" }}>
            Apex
          </h1>
          <p className="text-sm mt-1 tracking-[0.1em] uppercase font-medium"
             style={{ color: "rgba(238,238,240,0.28)" }}>
            Execute at your peak
          </p>
        </div>

        {/* Animated progress bar */}
        <div className="w-24 h-[2px] rounded-full overflow-hidden mt-1"
             style={{ background: "rgba(255,255,255,0.06)" }}>
          <motion.div className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, #6366F1, #A78BFA)" }}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeInOut" }} />
        </div>
      </motion.div>
    </div>
  );
}

export default function AppShell() {
  const { firebaseUser, loading: authLoading } = useAuth();
  const {
    activeTab, user,
    showAddTask, setShowAddTask,
    showAddHabit, setShowAddHabit,
    showAddGoal, setShowAddGoal
  } = useAppStore();

  const ViewComponent = VIEW_COMPONENTS[activeTab];
  const showTopBar    = SHOW_TOPBAR.includes(activeTab);

  // Synchronise dark/light theme and theme-color meta tag
  useEffect(() => {
    if (!user) return;
    const theme = user.settings?.theme || "dark";
    const root = document.documentElement;
    const themeColor = theme === "light" ? "#F4F4F6" : "#05050A";

    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }

    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', themeColor);
  }, [user?.settings?.theme]);

  // ── Auth loading ─────────────────────────────────────────────────────────
  if (authLoading) return <Splash />;

  // ── Not logged in ─────────────────────────────────────────────────────────
  if (!firebaseUser) return <LoginScreen />;

  // ── Logged in but data still loading from Firestore ───────────────────────
  // (user doc loads async; show splash briefly)
  if (!user) return <Splash />;

  // ── Onboarding: check database onboarded flag ──────────────────────────────
  const hasSeenOnboarding = user?.onboarded === true;

  if (!hasSeenOnboarding) {
    return (
      <Onboarding
        onComplete={async (name) => {
          try {
            // Persist to database so it syncs across all devices
            await db.updateUser(firebaseUser.uid, { onboarded: true, displayName: name });
            // Update local store to trigger immediate re-render
            setUser({ ...user!, onboarded: true, displayName: name });
          } catch (error) {
            console.error("Failed to complete onboarding:", error);
          }
        }}
      />
    );
  }

  // ── Main app ──────────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden"
         style={{ background: "var(--background)" }}>

      {/* Subtle ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2
                        w-[600px] h-52 rounded-full blur-[100px] opacity-[0.06]"
             style={{ background: "linear-gradient(180deg, #6366F1, transparent)" }} />
        <div className="absolute bottom-16 -right-16
                        w-64 h-64 rounded-full blur-[80px] opacity-[0.04]"
             style={{ background: "#8B5CF6" }} />
      </div>

      {/* Top bar */}
      <AnimatePresence>
        {showTopBar && (
          <motion.div key="topbar"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}>
            <TopBar />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Views */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab}
            variants={pageVariants}
            initial="initial" animate="animate" exit="exit"
            className="absolute inset-0 overflow-hidden">
            <div className="h-full">
              <ViewComponent />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Background notifications scheduler */}
      <NotificationScheduler />

      {/* Bottom nav */}
      <BottomNav />

      {/* Global Modals */}
      <AnimatePresence>
        {showAddTask && <AddTaskModal onClose={() => setShowAddTask(false)} />}
        {showAddHabit && <AddHabitModal onClose={() => setShowAddHabit(false)} />}
        {showAddGoal && <AddGoalModal onClose={() => setShowAddGoal(false)} />}
      </AnimatePresence>
    </div>
  );
}
