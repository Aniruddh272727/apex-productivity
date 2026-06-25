"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bell, Settings, Zap, LogOut } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn, getGreeting, getXPProgress } from "@/lib/utils";
import { ProgressBar } from "@/components/ui";
import { useAuth } from "@/contexts/AuthContext";
import { isNotificationSupported, requestNotificationPermission } from "@/lib/notifications";
import toast from "react-hot-toast";

export default function TopBar() {
  const { user, setActiveTab } = useAppStore();
  const { logout } = useAuth();
  const xpData = user ? getXPProgress(user.xp) : { level: 1, progress: 0, needed: 100 };
  const greeting = getGreeting();

  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  const handleNotificationClick = async () => {
    if (!isNotificationSupported()) {
      toast.error("Notifications not supported in this browser. To enable them on iOS, add this app to your Home Screen!", {
        duration: 5000
      });
      return;
    }

    if (Notification.permission === "denied") {
      toast.error("Notifications are blocked. Reset permissions in your browser settings to enable them.");
      return;
    }

    try {
      const permission = await requestNotificationPermission();
      setPermissionStatus(permission);
      
      if (permission === "granted") {
        toast.success("Notifications enabled! 🔔");
        const { sendNotification } = await import("@/lib/notifications");
        sendNotification("Apex System Alert", {
          body: "Notifications successfully enabled! Let's get to work.",
        });
      } else {
        toast.error("Notification permission dismissed.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to request permission.");
    }
  };

  return (
    <motion.header
      className="px-5 pt-safe pb-3 flex items-center justify-between"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* Left: greeting + name */}
      <div className="flex flex-col">
        <span className="text-[11px] text-white/40 font-medium tracking-widest uppercase">
          {greeting}
        </span>
        <span className="text-lg font-semibold text-white leading-tight">
          {user?.displayName?.split(" ")[0] ?? "Alex"}
        </span>
      </div>

      {/* Center: Level + XP */}
      <motion.button
        className="flex flex-col items-center gap-1 px-3"
        whileTap={{ scale: 0.95 }}
      >
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="text-amber-400" fill="currentColor" />
          <span className="text-[11px] font-bold text-amber-400">
            Lv. {xpData.level}
          </span>
          <span className="text-[10px] text-white/30">
            {user?.xp ?? 0} XP
          </span>
        </div>
        <ProgressBar
          value={xpData.progress}
          color="#F59E0B"
          height={3}
          className="w-20"
        />
      </motion.button>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <motion.button
          onClick={handleNotificationClick}
          className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/50 hover:text-white relative"
          whileTap={{ scale: 0.9 }}
          title="Notification Settings"
        >
          <Bell size={17} strokeWidth={1.8} />
          <span className={cn(
            "absolute top-1.5 right-1.5 w-2 h-2 rounded-full border border-[#0A0A0F]",
            permissionStatus === "granted" ? "bg-emerald-500" :
            permissionStatus === "denied" ? "bg-rose-500" : "bg-violet-500"
          )} />
        </motion.button>
        <motion.button
          onClick={() => setActiveTab("settings")}
          className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/50 hover:text-white"
          whileTap={{ scale: 0.9 }}
        >
          <Settings size={17} strokeWidth={1.8} />
        </motion.button>
        <motion.button
          onClick={logout}
          className="w-9 h-9 rounded-xl glass flex items-center justify-center text-rose-400/70 hover:text-rose-400"
          whileTap={{ scale: 0.9 }}
          title="Log out"
        >
          <LogOut size={16} strokeWidth={1.8} />
        </motion.button>
      </div>
    </motion.header>
  );
}
