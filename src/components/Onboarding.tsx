"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Brain, CheckCircle2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: "welcome",
    emoji: "⚡",
    title: "Execute at\nYour Peak",
    subtitle: "Where ambition meets execution.",
    description: "Apex combines AI coaching, task management, and habit tracking into one precision-built system for high performers.",
    color: "#6366F1",
  },
  {
    id: "focus",
    emoji: "🎯",
    title: "One Question.\nEvery Day.",
    subtitle: "What should I do right now?",
    description: "Every feature drives execution — not planning theatre. Apex tells you exactly what to work on and keeps you accountable until it's done.",
    color: "#10B981",
  },
  {
    id: "ai",
    emoji: "🤖",
    title: "AI That\nActually Works",
    subtitle: "Your coach, strategist & accountability partner.",
    description: "Apex AI knows your goals, patterns, and energy levels. It predicts procrastination before it happens and plans your day in seconds.",
    color: "#F59E0B",
  },
  {
    id: "game",
    emoji: "🏆",
    title: "Progress That\nFeels Real",
    subtitle: "XP. Levels. Streaks. Mastery.",
    description: "A sophisticated progression system designed around behavioural science — making consistency feel inevitable, not effortful.",
    color: "#FB7185",
  },
];

const AREAS = [
  { id: "career",        emoji: "💼", label: "Career" },
  { id: "health",        emoji: "💪", label: "Health" },
  { id: "learning",      emoji: "📚", label: "Learning" },
  { id: "mindfulness",   emoji: "🧘", label: "Mindfulness" },
  { id: "finance",       emoji: "💰", label: "Finance" },
  { id: "creativity",    emoji: "🎨", label: "Creativity" },
  { id: "relationships", emoji: "❤️", label: "Relationships" },
  { id: "other",         emoji: "⭐", label: "Other" },
];

const CHALLENGES = [
  { id: "procrastination", label: "Procrastination" },
  { id: "focus",           label: "Maintaining Focus" },
  { id: "consistency",     label: "Building Consistency" },
  { id: "goals",           label: "Achieving Goals" },
  { id: "planning",        label: "Daily Planning" },
  { id: "motivation",      label: "Staying Motivated" },
];

interface OnboardingProps {
  onComplete: (name: string) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [phase, setPhase]                   = useState<"slides" | "areas" | "challenges" | "name">("slides");
  const [slideIdx, setSlideIdx]             = useState(0);
  const [selectedAreas, setSelectedAreas]   = useState<string[]>([]);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>([]);
  const [name, setName]                     = useState("");

  const slide = STEPS[slideIdx];

  const nextSlide = () => {
    if (slideIdx < STEPS.length - 1) setSlideIdx(slideIdx + 1);
    else setPhase("areas");
  };

  const toggle = <T extends string>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val];

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden" style={{ background: "#05050A" }}>

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full blur-[120px]"
          style={{ background: slide?.color ?? "#6366F1", opacity: 0.12 }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.18, 0.1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <AnimatePresence mode="wait">

        {/* ── Slides ─────────────────────────────────────── */}
        {phase === "slides" && (
          <motion.div key="slides" className="flex flex-col flex-1 relative"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

            {/* Skip */}
            <div className="flex justify-between items-center px-6 pt-12 pb-2">
              {/* Apex wordmark */}
              <span className="text-sm font-bold tracking-[-0.03em]"
                    style={{ color: "rgba(238,238,240,0.5)" }}>APEX</span>
              <button onClick={() => setPhase("areas")}
                className="text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors"
                style={{ color: "rgba(238,238,240,0.4)", borderColor: "rgba(255,255,255,0.08)" }}>
                Skip
              </button>
            </div>

            {/* Slide content */}
            <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
              <AnimatePresence mode="wait">
                <motion.div key={slideIdx}
                  initial={{ opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.96 }}
                  transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
                  className="flex flex-col items-center">

                  <motion.div className="text-6xl mb-7 select-none"
                    animate={{ y: [0, -7, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
                    {slide.emoji}
                  </motion.div>

                  <h1 className="text-[2.4rem] font-bold leading-tight whitespace-pre-line mb-3"
                      style={{ color: "#EEEEF0", letterSpacing: "-0.03em" }}>
                    {slide.title}
                  </h1>

                  <p className="text-sm font-semibold mb-4 tracking-wide"
                     style={{ color: slide.color }}>
                    {slide.subtitle}
                  </p>

                  <p className="text-sm leading-relaxed max-w-[280px]"
                     style={{ color: "rgba(238,238,240,0.45)" }}>
                    {slide.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Dots + CTA */}
            <div className="px-6 pb-10">
              <div className="flex justify-center gap-2 mb-7">
                {STEPS.map((_, i) => (
                  <motion.div key={i} className="h-1 rounded-full"
                    animate={{ width: i === slideIdx ? 24 : 6,
                               background: i === slideIdx ? slide.color : "rgba(255,255,255,0.12)" }} />
                ))}
              </div>

              <motion.button onClick={nextSlide} whileTap={{ scale: 0.97 }}
                className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 text-[15px]"
                style={{ background: `linear-gradient(135deg, ${slide.color}CC, ${slide.color})`,
                         boxShadow: `0 8px 32px ${slide.color}40` }}>
                {slideIdx < STEPS.length - 1 ? "Continue" : "Get started"}
                <ArrowRight size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ── Life Areas ─────────────────────────────────── */}
        {phase === "areas" && (
          <motion.div key="areas" className="flex flex-col flex-1 px-5 overflow-y-auto"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.32 }}>

            <div className="pt-12 mb-5">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase mb-2"
                 style={{ color: "#818CF8" }}>Step 1 of 3</p>
              <h2 className="text-2xl font-bold mb-1"
                  style={{ color: "#EEEEF0", letterSpacing: "-0.03em" }}>
                What are you improving?
              </h2>
              <p className="text-sm" style={{ color: "rgba(238,238,240,0.4)" }}>
                Select all that apply
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-6">
              {AREAS.map((area, i) => {
                const selected = selectedAreas.includes(area.id);
                return (
                  <motion.button key={area.id}
                    onClick={() => setSelectedAreas(prev => toggle(prev, area.id))}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    whileTap={{ scale: 0.96 }}
                    className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all relative"
                    style={selected
                      ? { background: "rgba(99,102,241,0.12)", borderColor: "rgba(99,102,241,0.5)" }
                      : { background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}>
                    <span className="text-2xl">{area.emoji}</span>
                    <span className="text-xs font-semibold"
                          style={{ color: selected ? "#A5B4FC" : "rgba(238,238,240,0.5)" }}>
                      {area.label}
                    </span>
                    {selected && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                        className="absolute top-2 right-2">
                        <CheckCircle2 size={14} color="#818CF8" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <button
              onClick={() => setPhase("challenges")}
              disabled={selectedAreas.length === 0}
              className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 mb-10 disabled:opacity-30 transition-opacity text-[15px]"
              style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                       boxShadow: selectedAreas.length > 0 ? "0 8px 24px rgba(99,102,241,0.4)" : "none" }}>
              Continue ({selectedAreas.length} selected)
              <ArrowRight size={18} />
            </button>
          </motion.div>
        )}

        {/* ── Challenges ─────────────────────────────────── */}
        {phase === "challenges" && (
          <motion.div key="challenges" className="flex flex-col flex-1 px-5 overflow-y-auto"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.32 }}>

            <div className="pt-12 mb-5">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase mb-2"
                 style={{ color: "#818CF8" }}>Step 2 of 3</p>
              <h2 className="text-2xl font-bold mb-1"
                  style={{ color: "#EEEEF0", letterSpacing: "-0.03em" }}>
                What's holding you back?
              </h2>
              <p className="text-sm" style={{ color: "rgba(238,238,240,0.4)" }}>
                Apex will target these specifically
              </p>
            </div>

            <div className="flex flex-col gap-2.5 mb-6">
              {CHALLENGES.map((c, i) => {
                const selected = selectedChallenges.includes(c.id);
                return (
                  <motion.button key={c.id}
                    onClick={() => setSelectedChallenges(prev => toggle(prev, c.id))}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left"
                    style={selected
                      ? { background: "rgba(99,102,241,0.1)", borderColor: "rgba(99,102,241,0.45)" }
                      : { background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)" }}>
                    <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                         style={selected
                           ? { background: "#6366F1", borderColor: "#6366F1" }
                           : { borderColor: "rgba(255,255,255,0.25)" }}>
                      {selected && <Check size={10} strokeWidth={3} color="white" />}
                    </div>
                    <span className="text-sm font-medium"
                          style={{ color: selected ? "#EEEEF0" : "rgba(238,238,240,0.55)" }}>
                      {c.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <button
              onClick={() => setPhase("name")}
              disabled={selectedChallenges.length === 0}
              className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 mb-10 disabled:opacity-30 text-[15px]"
              style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                       boxShadow: selectedChallenges.length > 0 ? "0 8px 24px rgba(99,102,241,0.4)" : "none" }}>
              Continue <ArrowRight size={18} />
            </button>
          </motion.div>
        )}

        {/* ── Name ───────────────────────────────────────── */}
        {phase === "name" && (
          <motion.div key="name" className="flex flex-col flex-1 px-5"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.32 }}>

            <div className="pt-12 mb-8">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase mb-2"
                 style={{ color: "#818CF8" }}>Step 3 of 3</p>
              <h2 className="text-2xl font-bold mb-1"
                  style={{ color: "#EEEEF0", letterSpacing: "-0.03em" }}>
                What's your name?
              </h2>
              <p className="text-sm" style={{ color: "rgba(238,238,240,0.4)" }}>
                Your AI coach will use this
              </p>
            </div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}>
              <input
                autoFocus
                type="text"
                placeholder="Your name…"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && name.trim() && onComplete(name.trim())}
                className="w-full rounded-2xl px-5 py-4 text-lg font-medium focus:outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "2px solid rgba(255,255,255,0.1)",
                  color: "#EEEEF0",
                }}
                onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.6)")}
                onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
              />

              {/* Personalisation preview */}
              <motion.div className="mt-6 rounded-2xl p-5 border"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
                style={{ background: "rgba(99,102,241,0.07)", borderColor: "rgba(99,102,241,0.2)" }}>
                <p className="text-sm font-semibold mb-3" style={{ color: "#A5B4FC" }}>
                  {name ? `Ready for you, ${name}:` : "Your Apex setup will include:"}
                </p>
                <div className="space-y-2">
                  {selectedAreas.slice(0, 3).map(aId => {
                    const a = AREAS.find(x => x.id === aId);
                    return (
                      <div key={aId} className="flex items-center gap-2 text-sm"
                           style={{ color: "rgba(238,238,240,0.55)" }}>
                        <CheckCircle2 size={13} color="#818CF8" />
                        {a?.emoji} {a?.label} goals &amp; habits
                      </div>
                    );
                  })}
                  {selectedChallenges.slice(0, 2).map(cId => {
                    const c = CHALLENGES.find(x => x.id === cId);
                    return (
                      <div key={cId} className="flex items-center gap-2 text-sm"
                           style={{ color: "rgba(238,238,240,0.55)" }}>
                        <Brain size={13} color="#818CF8" />
                        AI focus: {c?.label.toLowerCase()}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>

            <div className="mt-auto py-8">
              <button
                onClick={() => name.trim() && onComplete(name.trim())}
                disabled={!name.trim()}
                className="w-full py-4 rounded-2xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-30 text-[15px]"
                style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                         boxShadow: name.trim() ? "0 8px 32px rgba(99,102,241,0.45)" : "none" }}>
                Enter Apex ⚡
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
