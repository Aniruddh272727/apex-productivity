"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, Bot, User, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { buildRichContext, contextToPromptString } from "@/lib/coachContext";
import toast from "react-hot-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  "What should I do right now?",
  "Am I on track with my goals?",
  "Why am I procrastinating?",
  "Plan tomorrow for me",
  "Analyse my productivity",
  "I'm feeling burnt out",
];

// ─── Chat Mode ────────────────────────────────────────────────────────────────

function ChatMode() {
  const { tasks, habits, goals, user, focusSessions } = useAppStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hey ${user?.displayName?.split(" ")[0] ?? "there"}! 👋 I'm your Apex coach. Let's focus on crushing your goals today. Ask me anything.`,
    },
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const getContextString = () =>
    contextToPromptString(buildRichContext(user, tasks, habits, goals, focusSessions));

  const renderContent = (text: string) =>
    text.split("\n").map((line, i) => {
      if (!line.trim() && i > 0) return <div key={i} className="h-2" />;
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <p key={i} className="leading-relaxed">
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j} className="text-white font-semibold">{part.slice(2, -2)}</strong>
              : <span key={j}>{part}</span>
          )}
        </p>
      );
    });

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { id: `u${Date.now()}`, role: "user", content: text.trim() };
    const history = [
      ...messages.filter(m => !m.isError).map(m => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: text.trim() },
    ];

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/coach/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, contextString: getContextString() }),
      });

      if (!res.ok || !res.body) throw new Error();

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   full    = "";
      const aiId    = `a${Date.now()}`;

      setMessages(prev => [...prev, { id: aiId, role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setMessages(prev =>
          prev.map(m => m.id === aiId ? { ...m, content: full } : m)
        );
      }
    } catch {
      setMessages(prev => [...prev, {
        id: `err${Date.now()}`, role: "assistant",
        content: "Couldn't connect. Try again.", isError: true,
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {messages.map(msg => (
            <motion.div key={msg.id}
              className={cn("flex items-end gap-2.5", msg.role === "user" ? "flex-row-reverse" : "")}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
              <div className={cn(
                "w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mb-0.5",
                msg.role === "assistant"
                  ? "bg-indigo-500/20 border border-indigo-500/30"
                  : "bg-white/[0.08] border border-white/[0.1]"
              )}>
                {msg.role === "assistant"
                  ? <Bot size={13} className="text-indigo-400" />
                  : <User size={13} className="text-white/50" />}
              </div>
              <div className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 text-sm border space-y-0.5",
                msg.role === "assistant"
                  ? cn("bg-[#0d0d18] border-white/[0.07] rounded-bl-sm text-white/85",
                       msg.isError && "border-rose-500/20 bg-rose-500/5 text-rose-300")
                  : "bg-indigo-600/70 border-indigo-500/30 rounded-br-sm text-white"
              )}>
                {msg.content
                  ? renderContent(msg.content)
                  : <motion.div className="flex gap-1.5 py-1">
                      {[0,1,2].map(i => (
                        <motion.div key={i} className="w-1.5 h-1.5 rounded-full"
                          style={{ background: "#818CF8" }}
                          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }} />
                      ))}
                    </motion.div>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-5 pt-1 pb-2 flex-shrink-0">
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {QUICK_PROMPTS.map(p => (
            <motion.button key={p} onClick={() => sendMessage(p)} disabled={loading}
              whileTap={{ scale: 0.95 }}
              className="flex-shrink-0 px-3 py-2 rounded-xl text-xs border whitespace-nowrap
                         transition-all disabled:opacity-40"
              className="flex-shrink-0 px-3 py-2 rounded-xl text-xs border border-white/[0.07] bg-white/[0.04] text-white/50 whitespace-nowrap transition-all disabled:opacity-40">
              {p}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-5 pb-32 pt-1 flex-shrink-0">
        <div className="flex gap-2 items-center">
          <input ref={inputRef} type="text"
            placeholder="Ask your coach anything…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            disabled={loading}
            className="flex-1 rounded-2xl px-4 py-3.5 text-sm focus:outline-none transition-colors disabled:opacity-50"
            className="flex-1 rounded-2xl px-4 py-3.5 text-sm focus:outline-none transition-colors disabled:opacity-50 bg-white/[0.05] border border-white/[0.09] text-white"
            onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
            onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.09)")} />

          <motion.button onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            whileTap={{ scale: 0.9 }}
            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all"
            style={{
              background: input.trim() && !loading
                ? "linear-gradient(135deg, #6366F1, #8B5CF6)"
                : "rgba(255,255,255,0.06)",
              boxShadow: input.trim() && !loading ? "0 4px 16px rgba(99,102,241,0.4)" : "none",
              opacity: !input.trim() || loading ? 0.4 : 1,
            }}>
            {loading
              ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <RefreshCw size={15} color="white" />
                </motion.div>
              : <Send size={15} color="white" />}
          </motion.button>
        </div>
      </div>
    </div>
  );
}

// ─── CoachView (root) ─────────────────────────────────────────────────────────

export default function CoachView() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex-shrink-0 border-b border-white/[0.05]">
        <div className="flex items-center gap-3">
          <img
            src="/icon.png"
            alt="Apex Logo"
            className="w-10 h-10 rounded-xl object-cover"
            style={{
              boxShadow: "0 4px 16px rgba(99,102,241,0.35)",
            }}
          />
          <div>
            <h1 className="text-base font-bold" style={{ color: "var(--text)" }}>AI Coach</h1>
            <div className="flex items-center gap-1.5">
              <motion.div className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }} />
              <span className="text-[11px] text-white/35">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <ChatMode />
    </div>
  );
}
