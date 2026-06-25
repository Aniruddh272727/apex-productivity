"use client";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  glow?: boolean;
  glass?: boolean;
  animate?: boolean;
  delay?: number;
}

export function Card({ children, className, onClick, glow, glass, animate = true, delay = 0 }: CardProps) {
  const base = cn(
    "rounded-2xl border transition-all duration-200",
    glass ? "glass" : "bg-[#141421] border-white/[0.06]",
    glow && "glow-purple",
    onClick && "cursor-pointer active:scale-[0.98] hover:border-white/[0.12] hover:bg-[#1A1A2E]",
    className
  );

  if (animate) {
    return (
      <motion.div
        className={base}
        onClick={onClick}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay, ease: [0.23, 1, 0.32, 1] }}
        whileTap={onClick ? { scale: 0.98 } : undefined}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={base} onClick={onClick}>
      {children}
    </div>
  );
}

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color = "#8B5CF6", className }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium", className)}
      style={{ background: `${color}20`, color, border: `1px solid ${color}30` }}
    >
      {children}
    </span>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
  type?: "button" | "submit";
}

export function Button({
  children,
  onClick,
  variant = "primary",
  size = "md",
  className,
  disabled,
  fullWidth,
  icon,
  type = "button",
}: ButtonProps) {
  const variants = {
    primary: "bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-purple-900/30",
    secondary: "bg-white/[0.06] border border-white/[0.1] text-white/80 hover:bg-white/[0.1] hover:text-white",
    ghost: "text-white/60 hover:text-white hover:bg-white/[0.06]",
    danger: "bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-sm rounded-xl",
    md: "px-4 py-2.5 text-sm rounded-xl",
    lg: "px-6 py-3.5 text-base rounded-2xl",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      whileHover={{ scale: 1.01 }}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 select-none focus:outline-none",
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        disabled && "opacity-40 pointer-events-none",
        className
      )}
    >
      {icon}
      {children}
    </motion.button>
  );
}

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  height?: number;
  animated?: boolean;
  className?: string;
}

export function ProgressBar({ value, max = 100, color = "#8B5CF6", height = 4, animated = true, className }: ProgressBarProps) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <div
      className={cn("rounded-full overflow-hidden", className)}
      style={{ height, background: "rgba(255,255,255,0.06)" }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: `linear-gradient(90deg, ${color}CC, ${color})` }}
        initial={animated ? { width: 0 } : { width: `${pct}%` }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
      />
    </div>
  );
}

interface XPBurstProps {
  xp: number;
  x: number;
  y: number;
  onComplete: () => void;
}

export function XPBurst({ xp, x, y, onComplete }: XPBurstProps) {
  return (
    <motion.div
      className="fixed z-[9999] pointer-events-none font-bold text-emerald-400"
      style={{ left: x, top: y, fontSize: 16 }}
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -60, scale: 1.5 }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      onAnimationComplete={onComplete}
    >
      +{xp} XP
    </motion.div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}
