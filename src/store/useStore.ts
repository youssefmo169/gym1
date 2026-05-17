import { create } from "zustand";

interface User {
  id: string;
  username: string;
  role: string;
  name: string;
}

interface GymState {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useStore = create<GymState>((set) => ({
  user: JSON.parse(localStorage.getItem("gym_user") || "null"),
  setUser: (user) => {
    localStorage.setItem("gym_user", JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    localStorage.removeItem("gym_user");
    set({ user: null });
  },
}));
