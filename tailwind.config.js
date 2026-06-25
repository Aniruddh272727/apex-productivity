/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      colors: {
        // Apex Brand
        apex: {
          bg:       "#05050A",   // near-black canvas
          surface:  "#0D0D14",   // card surfaces
          elevated: "#101018",   // hover states
          border:   "rgba(255,255,255,0.07)",
          muted:    "rgba(238,238,240,0.35)",
          text:     "#EEEEF0",
        },
        // Accent palette
        indigo: {
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
        },
        violet: {
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
        },
        emerald: {
          400: "#34D399",
          500: "#10B981",
        },
        amber: {
          400: "#FBBF24",
          500: "#F59E0B",
        },
        rose: {
          400: "#FB7185",
          500: "#F43F5E",
        },
        sky: {
          400: "#38BDF8",
          500: "#0EA5E9",
        },
      },
      backgroundImage: {
        "apex-gradient": "linear-gradient(135deg, #6366F1, #8B5CF6, #A78BFA)",
        "apex-hero":     "linear-gradient(120deg, #fff 0%, #C7D2FE 60%, #A5B4FC 100%)",
        "apex-card":     "linear-gradient(160deg, #0D0D14, #0A0A12)",
      },
      boxShadow: {
        "apex-sm":  "0 1px 3px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.4)",
        "apex-md":  "0 4px 16px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4)",
        "apex-lg":  "0 12px 40px rgba(0,0,0,0.7), 0 4px 12px rgba(0,0,0,0.5)",
        "indigo":   "0 0 24px rgba(99,102,241,0.35), 0 0 60px rgba(99,102,241,0.1)",
        "emerald":  "0 0 24px rgba(52,211,153,0.35)",
        "amber":    "0 0 24px rgba(251,191,36,0.3)",
      },
      animation: {
        "float":       "float 3.5s ease-in-out infinite",
        "shimmer":     "shimmer 2s linear infinite",
        "fade-up":     "fade-up 0.4s ease-out forwards",
        "scale-in":    "scale-in 0.3s ease-out forwards",
        "slide-up":    "slide-up 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "fire":        "fire 0.7s ease-in-out infinite",
        "spin-slow":   "spin-slow 10s linear infinite",
        "pulse-ring":  "pulse-ring 2s ease-out infinite",
        "gradient":    "gradient-shift 5s ease infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.94)" },
          to:   { opacity: "1", transform: "scale(1)" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to:   { transform: "translateY(0)" },
        },
        fire: {
          "0%, 100%": { transform: "scaleY(1) rotate(-1deg)" },
          "50%":      { transform: "scaleY(1.08) rotate(1deg)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to:   { transform: "rotate(360deg)" },
        },
        "pulse-ring": {
          "0%":   { boxShadow: "0 0 0 0 rgba(99,102,241,0.4)" },
          "70%":  { boxShadow: "0 0 0 12px rgba(99,102,241,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(99,102,241,0)" },
        },
        "gradient-shift": {
          "0%":   { backgroundPosition: "0% 50%" },
          "50%":  { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
      },
    },
  },
  plugins: [],
};
