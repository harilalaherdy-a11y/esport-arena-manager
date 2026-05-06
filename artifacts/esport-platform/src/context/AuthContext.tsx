import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  User as FirebaseUser,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/config/firebase";
import {
  createUserProfile,
  getUserProfile,
  UserProfile,
} from "@/lib/firestore";

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  configured: boolean;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithFacebook: () => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function ensureProfile(user: FirebaseUser, username?: string) {
  const profile = await getUserProfile(user.uid);
  if (!profile) {
    await createUserProfile(user.uid, {
      username:
        username ||
        user.displayName ||
        user.email?.split("@")[0] ||
        "Joueur",
      email: user.email || "",
      photoURL: user.photoURL || undefined,
      createdAt: null,
    });
    return await getUserProfile(user.uid);
  }
  return profile;
}

function mapFirebaseError(code: string, message?: string): string {
  const errors: Record<string, string> = {
    "auth/invalid-email": "Adresse email invalide",
    "auth/user-not-found": "Aucun compte avec cet email",
    "auth/wrong-password": "Mot de passe incorrect",
    "auth/invalid-credential": "Email ou mot de passe incorrect",
    "auth/email-already-in-use": "Cet email est déjà utilisé",
    "auth/weak-password": "Le mot de passe doit contenir au moins 6 caractères",
    "auth/popup-closed-by-user": "Connexion annulée",
    "auth/account-exists-with-different-credential": "Un compte existe déjà avec cet email",
    "auth/network-request-failed": "Erreur réseau. Vérifiez votre connexion",
    "auth/too-many-requests": "Trop de tentatives. Réessayez plus tard",
    "auth/operation-not-allowed": "Cette méthode de connexion n'est pas activée dans Firebase",
    "auth/unauthorized-domain": "Ce domaine n'est pas autorisé dans Firebase Authentication",
    "auth/internal-error": "Erreur interne Firebase",
    "auth/configuration-not-found": "Configuration Firebase introuvable — vérifiez les variables d'environnement",
  };
  const friendly = errors[code];
  if (friendly) return `${friendly} [${code}]`;
  if (code) return `[${code}]${message ? ` — ${message}` : ""}`;
  return message || "Erreur inconnue";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isFirebaseConfigured();

  const refreshProfile = useCallback(async () => {
    if (!currentUser) return;
    try {
      const profile = await getUserProfile(currentUser.uid);
      setUserProfile(profile);
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    if (!auth || !configured) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const profile = await ensureProfile(user);
          setUserProfile(profile);
        } catch {
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [configured]);

  const loginWithGoogle = async () => {
    if (!auth) return { success: false, error: "Firebase non configuré" };
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await ensureProfile(result.user);
      return { success: true };
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      return { success: false, error: mapFirebaseError(e.code || "", e.message) };
    }
  };

  const loginWithFacebook = async () => {
    if (!auth) return { success: false, error: "Firebase non configuré" };
    try {
      const provider = new FacebookAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await ensureProfile(result.user);
      return { success: true };
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      return { success: false, error: mapFirebaseError(e.code || "", e.message) };
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    if (!auth) return { success: false, error: "Firebase non configuré" };
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      return { success: false, error: mapFirebaseError(e.code || "", e.message) };
    }
  };

  const registerWithEmail = async (
    username: string,
    email: string,
    password: string
  ) => {
    if (!auth) return { success: false, error: "Firebase non configuré" };
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: username });
      await createUserProfile(cred.user.uid, {
        username,
        email,
        photoURL: undefined,
        createdAt: null,
      });
      return { success: true };
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      return { success: false, error: mapFirebaseError(e.code || "", e.message) };
    }
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUserProfile(null);
  };

  const ADMIN_EMAILS = ["admin@esport.com", "harilalaherdy@gmail.com"];
  const isAdmin =
    userProfile?.isAdmin === true ||
    !!(currentUser?.email && ADMIN_EMAILS.includes(currentUser.email));

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        configured,
        loginWithGoogle,
        loginWithFacebook,
        loginWithEmail,
        registerWithEmail,
        logout,
        refreshProfile,
        isAdmin,
      }}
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
