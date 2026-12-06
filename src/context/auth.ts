import { create } from "zustand";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

type Role = "admin" | "buyer" | null;

interface User {
  displayName: string;
  email: string;
  username: string;
  role: Role;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: (email: string, username: string, role: Role, displayName: string) => void;
  logout: () => void;
}

const LOCAL_AUTH_KEY = "local_preview_user";

const getSavedUser = (): User | null => {
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const useAuth = create<AuthState>((set) => ({
  user: getSavedUser(),
  loading: false,
  setUser: (email, username, role, displayName) => {
    const nextUser: User = { email, username, role, displayName };
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(nextUser));
    set({ user: nextUser, loading: false });
  },
  logout: () => {
    if (auth) {
      signOut(auth).catch(() => {});
    }
    localStorage.removeItem(LOCAL_AUTH_KEY);
    document.getElementById("tawk-script")?.remove();
    const iframe = document.querySelector("iframe[src*='tawk']");
    if (iframe?.parentNode) iframe.parentNode.removeChild(iframe);
    set({ user: null, loading: false });
  }
}));