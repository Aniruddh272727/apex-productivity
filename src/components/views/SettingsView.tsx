"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  User, Sliders, Bell, Volume2, ShieldAlert,
  Save, RefreshCw, Zap, Laptop, Sound, VolumeX
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import * as db from "@/lib/db";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import type { UserSettings } from "@/types";

export default function SettingsView() {
  const { user, setUser } = useAppStore();
  const [name, setName] = useState(user?.displayName || "");
  const [savingName, setSavingName] = useState(false);

  if (!user) return null;

  const handleSaveName = async () => {
    if (!name.trim()) {
      toast.error("Display name cannot be empty.");
      return;
    }
    setSavingName(true);
    try {
      await db.updateUser(user.id, { displayName: name.trim() });
      setUser({ ...user, displayName: name.trim() });
      toast.success("Display name updated!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile name.");
    } finally {
      setSavingName(false);
    }
  };

  const handleUpdateSetting = async (key: keyof UserSettings, value: any) => {
    const updatedSettings = {
      ...user.settings,
      [key]: value,
    };
    try {
      await db.updateUser(user.id, { settings: updatedSettings });
      setUser({ ...user, settings: updatedSettings });
      toast.success("Preference updated");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save preference.");
    }
  };

  const handleResetXP = async () => {
    const firstConfirm = confirm(
      "⚠️ DANGER ZONE: Are you sure you want to reset your XP and level?\n\nThis will set you back to Level 1 with 0 XP."
    );
    if (!firstConfirm) return;

    const secondConfirm = confirm(
      "🔴 FINAL CONFIRMATION: This action is permanent and cannot be undone. All your level progress will be lost.\n\nReset XP and return to Level 1?"
    );
    if (!secondConfirm) return;

    try {
      await db.updateUser(user.id, { xp: 0, level: 1 });
      setUser({ ...user, xp: 0, level: 1 });
      toast.success("XP and Level successfully reset! ⚡", { icon: "🧹" });
    } catch (err) {
      console.error(err);
      toast.error("Failed to reset progress.");
    }
  };

  return (
    <div className="h-full overflow-y-auto px-5 pt-4 pb-36 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white">Settings</h2>
        <p className="text-xs text-white/40 mt-0.5">Customise your productivity parameters and settings.</p>
      </div>

      {/* Profile Section */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5 border border-white/[0.06] space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <User size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/90">User Profile</h3>
            <p className="text-[11px] text-white/30">Your identity within the Apex system</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-white/40 mb-1.5 uppercase tracking-wider">
              Display Name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 rounded-xl px-4 py-2.5 text-sm bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-indigo-500/50 transition-colors"
                placeholder="Enter display name"
              />
              <motion.button
                onClick={handleSaveName}
                disabled={savingName || name.trim() === user.displayName}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition-all",
                  name.trim() !== user.displayName
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                    : "bg-white/[0.04] text-white/30 cursor-default"
                )}
              >
                <Save size={13} />
                Save
              </motion.button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-white/40 mb-1 uppercase tracking-wider">
              Account Email
            </label>
            <p className="text-sm text-white/60 bg-white/[0.02] border border-white/[0.03] rounded-xl px-4 py-2.5 font-mono select-all">
              {user.email}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Appearance Settings */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass rounded-2xl p-5 border border-white/[0.06] space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Laptop size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/90">Appearance</h3>
            <p className="text-[11px] text-white/30">Toggle dark and light visual themes</p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-xs font-medium text-white/95">Light Theme</p>
              <p className="text-[10px] text-white/30">Enable high-contrast light mode</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={user.settings.theme === "light"}
                onChange={(e) => handleUpdateSetting("theme", e.target.checked ? "light" : "dark")}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-toggle-track peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/80 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>
        </div>
      </motion.div>

      {/* Audio & Alerts Preferences */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-5 border border-white/[0.06] space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Volume2 size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/90">Preferences</h3>
            <p className="text-[11px] text-white/30">System sounds and alert settings</p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {/* Sounds Toggle */}
          <div className="flex items-center justify-between py-2 border-b border-white/[0.03]">
            <div>
              <p className="text-xs font-medium text-white/95">Sound Effects</p>
              <p className="text-[10px] text-white/30">Play sound cues on task completions</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={user.settings.soundEnabled}
                onChange={(e) => handleUpdateSetting("soundEnabled", e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-toggle-track peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/80 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-500"></div>
            </label>
          </div>

          {/* Notifications Toggle */}
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-xs font-medium text-white/95">Push Alerts</p>
              <p className="text-[10px] text-white/30">Allow system reminder alerts</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={user.settings.notifications}
                onChange={(e) => handleUpdateSetting("notifications", e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-toggle-track peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/80 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-500"></div>
            </label>
          </div>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-2xl p-5 border border-rose-500/20 space-y-4"
        style={{
          background: "linear-gradient(145deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.01), rgba(10, 10, 15, 0.6))",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-rose-400">Danger Zone</h3>
            <p className="text-[11px] text-rose-500/60">Destructive, permanent reset operations</p>
          </div>
        </div>

        <div className="pt-2 border-t border-rose-500/10">
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-1">
              <h4 className="text-xs font-semibold text-white/90">Reset Level & XP</h4>
              <p className="text-[10px] text-white/40 leading-relaxed">
                This immediately resets your gamification score to **Level 1** and **0 XP**. Completed tasks, goals, and habits will remain intact, but all XP earned from your historical completions will be permanently wiped.
              </p>
            </div>
            
            <motion.button
              onClick={handleResetXP}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3 rounded-xl border border-rose-500/30 hover:border-rose-500/50 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-950/10"
            >
              <RefreshCw size={13} className="animate-spin-slow" />
              Reset XP & level
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
