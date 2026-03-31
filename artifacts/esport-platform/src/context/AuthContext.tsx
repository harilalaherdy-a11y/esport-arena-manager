import { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  joinedAt: string;
}

export interface Participation {
  tournamentId: string;
  tournamentName: string;
  joinedAt: string;
  status: "pending" | "confirmed";
}

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  getParticipations: () => Participation[];
  joinTournament: (tournamentId: string, tournamentName: string) => { success: boolean; error?: string };
  hasJoined: (tournamentId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "esport_users";
const CURRENT_USER_KEY = "esport_current_user";
const PARTICIPATIONS_KEY = "esport_participations";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(CURRENT_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const getUsers = (): User[] => {
    try {
      const stored = localStorage.getItem(USERS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveUsers = (users: User[]) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const login = (email: string, password: string) => {
    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      return { success: false, error: "Invalid email or password" };
    }
    setCurrentUser(user);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { success: true };
  };

  const register = (name: string, email: string, password: string) => {
    const users = getUsers();
    if (users.find((u) => u.email === email)) {
      return { success: false, error: "Email already registered" };
    }
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      password,
      joinedAt: new Date().toISOString(),
    };
    saveUsers([...users, newUser]);
    setCurrentUser(newUser);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_KEY);
  };

  const getParticipations = (): Participation[] => {
    if (!currentUser) return [];
    try {
      const stored = localStorage.getItem(`${PARTICIPATIONS_KEY}_${currentUser.id}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const joinTournament = (tournamentId: string, tournamentName: string) => {
    if (!currentUser) {
      return { success: false, error: "You must be logged in to join a tournament" };
    }
    const participations = getParticipations();
    if (participations.find((p) => p.tournamentId === tournamentId)) {
      return { success: false, error: "You have already joined this tournament" };
    }
    const newParticipation: Participation = {
      tournamentId,
      tournamentName,
      joinedAt: new Date().toISOString(),
      status: "pending",
    };
    const updated = [...participations, newParticipation];
    localStorage.setItem(`${PARTICIPATIONS_KEY}_${currentUser.id}`, JSON.stringify(updated));
    return { success: true };
  };

  const hasJoined = (tournamentId: string): boolean => {
    const participations = getParticipations();
    return participations.some((p) => p.tournamentId === tournamentId);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, register, logout, getParticipations, joinTournament, hasJoined }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
