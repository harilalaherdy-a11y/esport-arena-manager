import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { auth, isFirebaseConfigured } from "@/config/firebase";
import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
} from "firebase/auth";

interface SocialLoginProps {
  mode: "login" | "register";
}

export function SocialLogin({ mode }: SocialLoginProps) {
  const [, setLocation] = useLocation();
  const { loginWithSocial } = useAuth();
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  const [error, setError] = useState("");

  const configured = isFirebaseConfigured();

  const handleSocialAuth = async (provider: "google" | "facebook") => {
    if (!configured || !auth) {
      setError(
        "La connexion sociale nécessite une configuration Firebase. Veuillez utiliser la connexion par email."
      );
      return;
    }

    setError("");
    setLoadingProvider(provider);

    try {
      const firebaseProvider =
        provider === "google"
          ? new GoogleAuthProvider()
          : new FacebookAuthProvider();

      const result = await signInWithPopup(auth, firebaseProvider);
      const firebaseUser = result.user;

      const res = loginWithSocial({
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Joueur",
        email: firebaseUser.email || "",
        provider,
      });

      if (res.success) {
        setLocation("/tableau-de-bord");
      } else {
        setError(res.error || "Erreur de connexion");
      }
    } catch (err: unknown) {
      const firebaseError = err as { code?: string; message?: string };
      if (firebaseError.code === "auth/popup-closed-by-user") {
        setError("Connexion annulée.");
      } else if (firebaseError.code === "auth/account-exists-with-different-credential") {
        setError("Un compte existe déjà avec cet email. Essayez une autre méthode.");
      } else {
        setError("Erreur de connexion sociale. Réessayez.");
      }
    } finally {
      setLoadingProvider(null);
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => handleSocialAuth("google")}
        disabled={!!loadingProvider}
        data-testid="button-google-login"
        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-lg border border-input bg-card hover:bg-[hsl(220,16%,14%)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        <span className="text-sm font-medium text-foreground">
          {loadingProvider === "google"
            ? "Connexion..."
            : `Continuer avec Google`}
        </span>
      </button>

      <button
        type="button"
        onClick={() => handleSocialAuth("facebook")}
        disabled={!!loadingProvider}
        data-testid="button-facebook-login"
        className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-lg border border-input bg-card hover:bg-[hsl(220,16%,14%)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 24 24" fill="#1877F2">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
        <span className="text-sm font-medium text-foreground">
          {loadingProvider === "facebook"
            ? "Connexion..."
            : `Continuer avec Facebook`}
        </span>
      </button>

      {!configured && (
        <p className="text-xs text-muted-foreground text-center bg-[hsl(220,16%,12%)] rounded-lg px-3 py-2 border border-border">
          Connexion sociale non configurée. Utilisez la connexion par email ci-dessous.
        </p>
      )}

      {error && (
        <div
          data-testid="text-social-error"
          className="bg-[hsl(0,72%,51%,0.1)] border border-[hsl(0,72%,51%,0.3)] rounded-lg px-4 py-3 text-destructive text-sm text-center"
        >
          {error}
        </div>
      )}

      <div className="relative flex items-center gap-3">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground tracking-widest orbitron">OU</span>
        <div className="flex-1 h-px bg-border" />
      </div>
    </div>
  );
}
