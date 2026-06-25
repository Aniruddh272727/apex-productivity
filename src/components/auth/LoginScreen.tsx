"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

/** Google logo SVG */
function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  );
}

type Mode = "login" | "signup";

export default function LoginScreen() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();

  const [mode, setMode]             = useState<Mode>("login");
  const [name, setName]             = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState<"google" | "email" | null>(null);
  const [error, setError]           = useState("");

  const busy = loading !== null;

  async function handleGoogle() {
    setError("");
    setLoading("google");
    try { await signInWithGoogle(); }
    catch { /* toast already shown in context */ }
    finally { setLoading(null); }
  }

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (mode === "signup" && !name.trim()) { setError("Please enter your name."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }

    setLoading("email");
    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, name.trim());
      }
    } catch {
      setError(mode === "login" ? "Invalid email or password." : "Could not create account. Try again.");
    } finally {
      setLoading(null);
    }
  }

  function InputField({
    type, value, onChange, placeholder, icon: Icon, action,
  }: {
    type: string; value: string; onChange: (v: string) => void;
    placeholder: string; icon: React.ElementType;
    action?: React.ReactNode;
  }) {
    return (
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <Icon size={15} color="rgba(238,238,240,0.3)" />
        </div>
        <input
          type={type} value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={busy}
          className="w-full rounded-xl py-3.5 pl-11 pr-11 text-sm focus:outline-none transition-all disabled:opacity-50"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.09)",
            color: "#EEEEF0",
          }}
          onFocus={e => (e.target.style.borderColor = "rgba(99,102,241,0.5)")}
          onBlur={e  => (e.target.style.borderColor = "rgba(255,255,255,0.09)")}
        />
        {action && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{action}</div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center px-5 overflow-hidden"
         style={{ background: "#05050A" }}>

      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[500px] h-[500px] rounded-full blur-[140px] opacity-[0.14]"
             style={{ background: "radial-gradient(circle, #6366F1, transparent 70%)" }} />
      </div>

      <motion.div className="w-full max-w-sm relative z-10"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}>

        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <img
            src="/icon.png"
            alt="Apex Logo"
            className="w-14 h-14 rounded-2xl object-cover mb-4"
            style={{
              boxShadow: "0 0 40px rgba(99,102,241,0.45), 0 8px 24px rgba(0,0,0,0.5)",
            }}
          />
          <h1 className="text-2xl font-bold tracking-[-0.03em]" style={{ color: "#EEEEF0" }}>
            {mode === "login" ? "Welcome back" : "Join Apex"}
          </h1>
          <p className="text-sm mt-1" style={{ color: "rgba(238,238,240,0.4)" }}>
            {mode === "login" ? "Sign in to continue" : "Start executing at your peak"}
          </p>
        </div>

        {/* Google Sign-in */}
        <motion.button
          onClick={handleGoogle}
          disabled={busy}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl
                     font-medium text-sm mb-4 transition-all disabled:opacity-50"
          style={{
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#EEEEF0",
          }}>
          {loading === "google"
            ? <Loader2 size={18} className="animate-spin" />
            : <GoogleIcon />}
          {mode === "login" ? "Continue with Google" : "Sign up with Google"}
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          <span className="text-xs font-medium" style={{ color: "rgba(238,238,240,0.25)" }}>or</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
        </div>

        {/* Email form */}
        <form onSubmit={handleEmail} className="space-y-3">
          <AnimatePresence>
            {mode === "signup" && (
              <motion.div key="name"
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                <InputField type="text" value={name} onChange={setName}
                  placeholder="Your name" icon={User} />
              </motion.div>
            )}
          </AnimatePresence>

          <InputField type="email" value={email} onChange={setEmail}
            placeholder="Email address" icon={Mail} />

          <InputField
            type={showPass ? "text" : "password"}
            value={password} onChange={setPassword}
            placeholder="Password (min 6 characters)" icon={Lock}
            action={
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="text-white/30 hover:text-white/60 transition-colors">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            }
          />

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.p className="text-xs px-1" style={{ color: "#FB7185" }}
                initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}>
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.button type="submit" disabled={busy} whileTap={{ scale: 0.97 }}
            className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center
                       justify-center gap-2 text-sm mt-1 disabled:opacity-50 transition-all"
            style={{
              background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
              boxShadow: busy ? "none" : "0 8px 24px rgba(99,102,241,0.4)",
            }}>
            {loading === "email"
              ? <Loader2 size={17} className="animate-spin" />
              : <>
                  {mode === "login" ? "Sign in" : "Create account"}
                  <ArrowRight size={16} />
                </>}
          </motion.button>
        </form>

        {/* Toggle mode */}
        <p className="text-center text-sm mt-5" style={{ color: "rgba(238,238,240,0.35)" }}>
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            onClick={() => { setMode(m => m === "login" ? "signup" : "login"); setError(""); }}
            className="font-semibold transition-colors hover:opacity-80"
            style={{ color: "#818CF8" }}>
            {mode === "login" ? "Sign up" : "Sign in"}
          </button>
        </p>

        <p className="text-center text-[11px] mt-6" style={{ color: "rgba(238,238,240,0.18)" }}>
          By continuing you agree to our Terms &amp; Privacy Policy
        </p>
      </motion.div>
    </div>
  );
}
