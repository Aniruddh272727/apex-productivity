import { updateUser } from "@/lib/db";
import { useAppStore } from "@/store/useAppStore";

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return "default";
  
  const permission = await Notification.requestPermission();
  
  // Sync setting to store and firestore if we have a user
  const store = useAppStore.getState();
  if (store.user) {
    const updatedSettings = {
      ...store.user.settings,
      notifications: permission === "granted"
    };
    updateUser(store.user.id, { settings: updatedSettings }).catch(console.error);
    store.setUser({
      ...store.user,
      settings: updatedSettings
    });
  }
  
  return permission;
}

export async function sendNotification(title: string, options?: NotificationOptions) {
  if (!isNotificationSupported()) return;
  if (Notification.permission !== "granted") return;

  const resolvedOptions: NotificationOptions = {
    icon: "/icon.png",
    badge: "/icon.png",
    vibrate: [200, 100, 200],
    ...options,
  };

  if ("serviceWorker" in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, resolvedOptions);
      return;
    } catch (e) {
      console.warn("Service Worker notification failed, falling back to window Notification:", e);
    }
  }

  new Notification(title, resolvedOptions);
}
