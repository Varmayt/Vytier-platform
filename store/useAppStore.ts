import { create } from "zustand";
import { UserProfile, NotificationData, RecipientData } from "@/types";

interface AppState {
  currentUser: UserProfile | null;
  notifications: NotificationData[];
  selectedRecipient: RecipientData | null;
  unreadCount: number;
  setCurrentUser: (user: UserProfile | null) => void;
  setNotifications: (notifications: NotificationData[]) => void;
  addNotification: (notification: NotificationData) => void;
  markNotificationRead: (id: string | "all") => void;
  setSelectedRecipient: (recipient: RecipientData | null) => void;
  fetchNotifications: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  notifications: [],
  selectedRecipient: null,
  unreadCount: 0,

  setCurrentUser: (user) => set({ currentUser: user }),

  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),

  markNotificationRead: (id) =>
    set((state) => {
      if (id === "all") {
        return {
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
          unreadCount: 0,
        };
      }
      return {
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      };
    }),

  setSelectedRecipient: (recipient) => set({ selectedRecipient: recipient }),

  fetchNotifications: async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        get().setNotifications(data);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  },
}));
