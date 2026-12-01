
"use client";

import { API_URL as API } from "@/lib/api";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";

export type User = {
  id: string | number;
  name: string;
  email: string;
  role: "patient" | "doctor" | "admin";
};

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  login: (userData: User) => void;
  logout: () => void;
  loading: boolean;
  justLoggedOut: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [justLoggedOut, setJustLoggedOut] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const loadUser = async () => {
      const savedUser = localStorage.getItem("gracewell_user");

      if (!savedUser) {
        setLoading(false);
        return;
      }

      let parsed: any = null;
      try {
        parsed = JSON.parse(savedUser);
      } catch {
        localStorage.removeItem("gracewell_user");
        setLoading(false);
        return;
      }

      if (!parsed?.id || parsed?.error) {
        localStorage.removeItem("gracewell_user");
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const endpoint =
          parsed.role === "doctor"
            ? `${API}/doctors/${parsed.id}`
            : parsed.role === "admin"
            ? `${API}/admins/${parsed.id}`
            : `${API}/patients/${parsed.id}`;

        const res = await fetch(endpoint);
        if (!res.ok) throw new Error("Failed to refresh user");
        const freshUser = await res.json();
        if (!freshUser?.id) throw new Error("Invalid user response");

        const mergedUser = {
          ...freshUser,
          role: parsed.role,
        };

        setUser(mergedUser);
        localStorage.setItem("gracewell_user", JSON.stringify(mergedUser));
      } catch {
        setUser(parsed);
      }

      setLoading(false);
    };

    loadUser();
  }, []);

  
  useEffect(() => {
    if (loading) return;

if (!user) {
  const path = window.location.pathname;

  const publicPaths = ["/", "/login", "/register", "/about", "/services", "/appointments", "/doctors"]; if (!publicPaths.includes(path) && !path.startsWith("/doctors/")) {
    router.replace("/login");
  }

  return;
}

    const path = window.location.pathname;

    if (path === "/" || path === "/login" || path === "/register") {
      if (user.role === "doctor") {
        router.replace("/doctor/doctordashboard");
      } else if (user.role === "patient") {
        router.replace("/patientdashboard");
      } else if (user.role === "admin") {
        router.replace("/admin/admindashboard");
      }
    }
  }, [user, loading, router]);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("gracewell_user", JSON.stringify(userData));
  };

const logout = () => {
  setJustLoggedOut(true);

  // ✅ redirect FIRST
  window.location.href = "/";

  // ✅ then clear user
  setUser(null);
  localStorage.removeItem("gracewell_user");
};

  return (
    <AuthContext.Provider
      value={{ user, setUser, login, logout, loading, justLoggedOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

