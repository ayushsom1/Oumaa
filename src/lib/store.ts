import { create } from "zustand";
import type { User } from "@supabase/supabase-js";

export interface InvitationNotification {
  id: string;
  token: string;
  room_id: string;
  room_name: string;
  inviter_email: string;
}

interface AppState {
  user: User | null;
  appRole: "user" | "admin";
  subscribedRoomTypes: string[];
  pendingNotifications: InvitationNotification[];
  setUser: (user: User | null) => void;
  setAppRole: (role: "user" | "admin") => void;
  setSubscribedRoomTypes: (types: string[]) => void;
  addNotification: (inv: InvitationNotification) => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  appRole: "user",
  subscribedRoomTypes: [],
  pendingNotifications: [],
  setUser: (user) => set({ user }),
  setAppRole: (appRole) => set({ appRole }),
  setSubscribedRoomTypes: (subscribedRoomTypes) => set({ subscribedRoomTypes }),
  addNotification: (inv) =>
    set((state) => {
      if (state.pendingNotifications.some((n) => n.id === inv.id)) return state;
      return { pendingNotifications: [...state.pendingNotifications, inv] };
    }),
  removeNotification: (id) =>
    set((state) => ({
      pendingNotifications: state.pendingNotifications.filter((n) => n.id !== id),
    })),
}));
