"use client";
import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";
import { getLocalDateString } from "@/lib/utils";
import { sendNotification } from "@/lib/notifications";

const GUILT_MESSAGES = [
  "Are you slacking? Your goals aren't going to complete themselves. Stop procrastinating!",
  "Still haven't made progress on your goals today? Time is slipping away...",
  "Is today another day of excuses? Your goals are waiting.",
  "You set those goals for a reason. Remember them, or did you give up?",
  "Every moment of distraction is a betrayal of your potential."
];

const TASK_NUDGE_TEMPLATES = [
  "You haven't completed '{task}' yet. Time to get going!",
  "Remember '{task}'? Let's stay on track and check it off.",
  "Is '{task}' still pending? Let's take action right now!",
  "Stop slacking! '{task}' is waiting for you to execute.",
  "Your task '{task}' needs your focus. Let's finish it now."
];

export default function NotificationScheduler() {
  const { goals, tasks } = useAppStore();

  useEffect(() => {
    // Run initial check
    checkNotifications();

    // Check every 60 seconds
    const interval = setInterval(checkNotifications, 60000);

    // Register debugging triggers on window for manual verification
    if (typeof window !== "undefined") {
      (window as any).__triggerMock6amNotification = () => {
        sendNotification("Rise and Conquer! (Mock) 🌅", {
          body: "Mock 6:00 AM daily check-in alert.",
          tag: "apex-6am"
        });
      };
      (window as any).__triggerMock10pmNotification = () => {
        sendNotification("Evening Reflection (Mock) 🌙", {
          body: "Mock 10:00 PM reflection & next-day goal planner alert.",
          tag: "apex-10pm"
        });
      };
      (window as any).__triggerMockGuiltNotification = () => {
        const randomMsg = GUILT_MESSAGES[Math.floor(Math.random() * GUILT_MESSAGES.length)];
        sendNotification("Guilt Trip Alert (Mock) ⏱️", {
          body: randomMsg,
          tag: "apex-guilt-general"
        });
      };
      (window as any).__triggerMockTaskNudgeNotification = () => {
        const activeTasks = tasks.filter(t => !t.completed);
        const taskTitle = activeTasks.length > 0 
          ? activeTasks[Math.floor(Math.random() * activeTasks.length)].title
          : "Complete daily routine";
        const template = TASK_NUDGE_TEMPLATES[Math.floor(Math.random() * TASK_NUDGE_TEMPLATES.length)];
        const bodyMsg = template.replace("{task}", taskTitle);
        sendNotification("Task Progress Nudge (Mock) ⏱️", {
          body: bodyMsg,
          tag: "apex-task-nudge"
        });
      };
    }

    return () => {
      clearInterval(interval);
    };

    function checkNotifications() {
      if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      const now = new Date();
      const currentHour = now.getHours();
      const currentDate = getLocalDateString(now);

      // 1. 6 AM Notification
      if (currentHour >= 6 && currentHour < 12) {
        if (localStorage.getItem("last6amNotificationDate") !== currentDate) {
          sendNotification("Rise and Conquer! 🌅", {
            body: "It's time to start your day properly. Plan your tasks, focus, and win today!",
            tag: "apex-6am"
          });
          localStorage.setItem("last6amNotificationDate", currentDate);
        }
      }

      // 2. 10 PM Notification
      if (currentHour >= 22) {
        if (localStorage.getItem("last10pmNotificationDate") !== currentDate) {
          sendNotification("Evening Reflection 🌙", {
            body: "10:00 PM. Review your completed and incomplete goals. Let's plan tomorrow's goals to keep the momentum!",
            tag: "apex-10pm"
          });
          localStorage.setItem("last10pmNotificationDate", currentDate);
        }
      }

      // 3. Overdue/Guilt & Task Nudge Notifications (daytime active hours)
      const activeGoals = goals.filter(g => g.status === "active" && g.progress < 100);
      const incompleteTasks = tasks.filter(t => !t.completed && (!t.dueDate || t.dueDate <= currentDate));
      const hasActiveItems = activeGoals.length > 0 || incompleteTasks.length > 0;

      if (hasActiveItems && currentHour >= 9 && currentHour < 21) {
        const lastGuilt = localStorage.getItem("lastGuiltNotificationTime");
        const lastGuiltTime = lastGuilt ? parseInt(lastGuilt) : 0;
        const threeHoursMs = 3 * 60 * 60 * 1000;

        if (Date.now() - lastGuiltTime >= threeHoursMs) {
          // Priority 1: Check for any overdue goals
          const overdueGoals = activeGoals.filter(g => g.targetDate && g.targetDate < currentDate);
          
          if (overdueGoals.length > 0) {
            const randomOverdue = overdueGoals[Math.floor(Math.random() * overdueGoals.length)];
            sendNotification("Goal Overdue! ⚠️", {
              body: `You missed the deadline for: "${randomOverdue.title}". Don't let procrastination win. Act now!`,
              tag: "apex-guilt-overdue"
            });
          }
          // Priority 2: Nudge for an incomplete task
          else if (incompleteTasks.length > 0) {
            const randomTask = incompleteTasks[Math.floor(Math.random() * incompleteTasks.length)];
            const template = TASK_NUDGE_TEMPLATES[Math.floor(Math.random() * TASK_NUDGE_TEMPLATES.length)];
            const bodyMsg = template.replace("{task}", randomTask.title);
            sendNotification("Action Nudge ⏱️", {
              body: bodyMsg,
              tag: "apex-task-nudge"
            });
          }
          // Priority 3: General goal guilt trip fallback
          else if (activeGoals.length > 0) {
            const randomMsg = GUILT_MESSAGES[Math.floor(Math.random() * GUILT_MESSAGES.length)];
            sendNotification("Guilt Trip Alert ⏱️", {
              body: randomMsg,
              tag: "apex-guilt-general"
            });
          }
          localStorage.setItem("lastGuiltNotificationTime", Date.now().toString());
        }
      }
    }
  }, [goals, tasks]);

  return null;
}
