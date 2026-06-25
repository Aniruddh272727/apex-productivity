import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Apex — Execute at Your Peak",
  description:
    "The AI-powered productivity system built for high performers. Eliminate procrastination, maximise deep work, and close the gap between ambition and execution.",
  keywords: ["productivity", "habits", "goals", "focus", "deep work", "task management", "ai coach", "performance"],
  authors: [{ name: "Apex" }],
  openGraph: {
    title: "Apex — Execute at Your Peak",
    description: "Where ambition meets execution.",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Apex",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#05050A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2500,
            style: {
              background: "rgba(13,13,20,0.95)",
              color: "#EEEEF0",
              border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: "14px",
              backdropFilter: "blur(24px)",
              fontSize: "13px",
              fontFamily: "var(--font-inter)",
              padding: "12px 16px",
            },
            success: { iconTheme: { primary: "#34D399", secondary: "#05050A" } },
            error:   { iconTheme: { primary: "#FB7185", secondary: "#05050A" } },
          }}
        />
      </body>
    </html>
  );
}
