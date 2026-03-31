import { createContext, useContext, useState } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  provider?: "email" | "google" | "facebook";
  joinedAt: string;
}

export interface Participation {
  tournamentId: string;
  tournamentName: string;
  joinedAt: string;
  status: "pending" | "confirmed";
}

interface SocialUserData {
  id: string;
  name: string;
  email: string;
  provider: "google" | "facebook";
}

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => { success: boolean; error?: string };
  loginWithSocial: (data: SocialUserData) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  getParticipations: () => Participation[];
  joinTournament: (tournamentId: string, tournamentName: string) => { success: boolean; error?: string };
  hasJoined: (tournamentId: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "emp_users";
const CURRENT_USER_KEY = "emp_current_user";
const PARTICIPATIONS_KEY = "emp_participations";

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

  const setAndPersistUser = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  };

  const login = (email: string, password: string) => {
    const users = getUsers();
    const user = users.find((u) => u.email === email && u.password === password);
    if (!user) {
      return { success: false, error: "Email ou mot de passe invalide" };
    }
    setAndPersistUser(user);
    return { success: true };
  };

  const loginWithSocial = (data: SocialUserData) => {
    const users = getUsers();
    let user = users.find((u) => u.id === data.id || u.email === data.email);

    if (!user) {
      user = {
        id: data.id,
        name: data.name,
        email: data.email,
        provider: data.provider,
        joinedAt: new Date().toISOString(),
      };
      saveUsers([...users, user]);
    }

    setAndPersistUser(user);
    return { success: true };
  };

  const register = (name: string, email: string, password: string) => {
    const users = getUsers();
    if (users.find((u) => u.email === email)) {
      return { success: false, error: "Cet email est déjà utilisé" };
    }
    const newUser: User = {
      id: `user_${Date.now()}`,
      name,
      email,
      password,
      provider: "email",
      joinedAt: new Date().toISOString(),
    };
    saveUsers([...users, newUser]);
    setAndPersistUser(newUser);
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
      return { success: false, error: "Vous devez être connecté pour rejoindre un tournoi" };
    }
    const participations = getParticipations();
    if (participations.find((p) => p.tournamentId === tournamentId)) {
      return { success: false, error: "Vous avez déjà rejoint ce tournoi" };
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
    <AuthContext.Provider
      value={{ currentUser, login, loginWithSocial, register, logout, getParticipations, joinTournament, hasJoined }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
