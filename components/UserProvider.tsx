"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type MeUser = {
  id: string;
  username: string;
  role: "admin" | "customer";
  smallStars: number;
  bigStars: number;
  specialStars: number;
};

type Ctx = {
  user: MeUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (u: MeUser | null) => void;
};

const UserContext = createContext<Ctx | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/auth/me", { credentials: "include" });
    const data = await res.json();
    setUser(data.user ?? null);
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  return (
    <UserContext.Provider value={{ user, loading, refresh, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const c = useContext(UserContext);
  if (!c) throw new Error("useUser outside provider");
  return c;
}
