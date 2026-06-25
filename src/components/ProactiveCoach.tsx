"use client";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, AlertTriangle, Target, Flame, Zap, ChevronRight, RefreshCw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { buildRichContext, contextToPromptString } from "@/lib/coachContext";
import { cn, getLocalDateString } from "@/lib/utils";

interface Briefing {
  headline:          string;
  urgentAlert:       string | null;
  todayFocus:        string;
  habitNudge:        string;
  goalCheck:         string;
  motivationalPunch: string;
}

export default function ProactiveCoach() {
  const { tasks, habits, goals, user, focusSessions, setActiveTab } = useAppStore();
  const [briefing, setBriefing]   = useState<Briefing | null>(null);
  const [loading, setLoading]     = useState(false);
  const [expanded, setExpanded]   = useState(false);
  const [error, setError]         = useState(false);
  const [lastLoaded, setLastLoaded] = useState<string>("");

  const load = useCallback(async (force = false) => {
    const today = getLocalDateString();
    if (!force && lastLoaded === today && briefing) return; // already loaded today

    setLoading(true);
    setError(false);
    try {
      const ctx = buildRichContext(user, tasks, habits, goals, focusSessions);
      const ctxStr = contextToPromptString(ctx);

      const res = await fetch("/api/coach/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contextString: ctxStr, name: ctx.name }),
      });

      if (!res.ok) throw new Error();
      const data: Briefing = await res.json();
      setBriefing(data);
      setLastLoaded(today);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user, tasks, habits, goals, focusSessions, lastLoaded, briefing]);

  // Auto-load on mount (only once per day)
  useEffect(() => {
    if (user && tasks.length + habits.length + goals.length > 0) {
      load();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <motion.div className="mx-5 mb-5 rounded-2xl overflow-hidden"
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="p-4 border border-white/[0.07]"
             style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))" }}>
          <div className="flex items-center gap-2.5 mb-3">
            <motion.div className="w-8 h-8 rounded-xl bg-indigo-500/20 border border-indigo-500/30
                                   flex items-center justify-center"
              animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
              <Sparkles size={14} color="#818CF8" />
            </motion.div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "#818CF8" }}>
                AI Coach
              </p>
              <p className="text-xs" style={{ color: "rgba(238,238,240,0.35)" }}>
                Analysing your day…
              </p>
            </div>
          </div>
          {[80, 65, 55].map((w, i) => (
            <div key={i} className="h-2.5 rounded-full mb-2 skeleton"
                 style={{ width: `${w}%`, background: "rgba(255,255,255,0.06)" }} />
          ))}
        </div>
      </motion.div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <motion.div className="mx-5 mb-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button onClick={() => load(true)}
          className="w-full flex items-center gap-3 p-4 rounded-2xl border border-white/[0.06]
                     text-left transition-colors hover:border-white/[0.1]"
          style={{ background: "rgba(255,255,255,0.02)" }}>
          <RefreshCw size={14} color="rgba(238,238,240,0.3)" />
          <span className="text-sm" style={{ color: "rgba(238,238,240,0.35)" }}>
            Tap to load AI coaching insights
          </span>
        </button>
      </motion.div>
    );
  }

  if (!briefing) return null;

  return (
    <motion.div className="mx-5 mb-5"
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>

      {/* Urgent alert — always visible if present */}
      <AnimatePresence>
        {briefing.urgentAlert && (
          <motion.div className="mb-2.5 flex items-start gap-3 px-4 py-3 rounded-2xl border"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            style={{ background: "var(--alert-bg)", borderColor: "rgba(251,113,133,0.25)" }}>
            <AlertTriangle size={15} color="#FB7185" className="flex-shrink-0 mt-0.5" />
            <p className="text-sm leading-snug" style={{ color: "var(--alert-text)" }}>
              {briefing.urgentAlert}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main briefing card */}
      <div className="rounded-2xl overflow-hidden border"
           style={{
             background: "var(--briefing-card-bg)",
             borderColor: "var(--briefing-card-border)",
           }}>

        {/* Header — always visible */}
        <button className="w-full text-left p-4 flex items-start gap-3"
                onClick={() => setExpanded(e => !e)}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
               style={{ background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)" }}>
            <Sparkles size={15} color="#818CF8" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest mb-1"
               style={{ color: "#818CF8" }}>Apex Coach · Daily Briefing</p>
            <p className="text-sm font-semibold leading-snug" style={{ color: "var(--text)" }}>
              {briefing.headline}
            </p>
          </div>
          <motion.div animate={{ rotate: expanded ? 90 : 0 }} className="flex-shrink-0 mt-1">
            <ChevronRight size={16} color="currentColor" className="text-white/30" />
          </motion.div>
        </button>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="overflow-hidden">

              <div className="px-4 pb-4 space-y-3 border-t border-white/[0.06] pt-3">

                {/* Today's focus */}
                <BriefingRow icon={Target} color="#6366F1" label="Do this now">
                  {briefing.todayFocus}
                </BriefingRow>

                {/* Habit nudge */}
                <BriefingRow icon={Flame} color="#F97316" label="Habits">
                  {briefing.habitNudge}
                </BriefingRow>

                {/* Goal check */}
                <BriefingRow icon={Zap} color="#FBBF24" label="Goals">
                  {briefing.goalCheck}
                </BriefingRow>

                {/* Motivational punch */}
                <div className="mt-1 pt-3 border-t border-white/[0.05]">
                  <p className="text-sm italic leading-relaxed text-white/60">
                    "{briefing.motivationalPunch}"
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => { setActiveTab("coach"); }}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                    style={{ background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)" }}>
                    <Sparkles size={11} /> Talk to coach
                  </button>
                  <button onClick={() => load(true)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <RefreshCw size={13} color="currentColor" className="text-white/40" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function BriefingRow({
  icon: Icon, color, label, children,
}: {
  icon: React.ElementType; color: string; label: string; children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
           style={{ background: `${color}18` }}>
        <Icon size={11} color={color} />
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5"
           style={{ color: `${color}` }}>
          {label}
        </p>
        <p className="text-sm leading-snug text-white/70">
          {children}
        </p>
      </div>
    </div>
  );
}
