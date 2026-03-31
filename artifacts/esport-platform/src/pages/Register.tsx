import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Gamepad2, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { SocialLogin } from "@/components/SocialLogin";
import { Footer } from "@/components/Footer";

export default function Register() {
  const { register } = useAuth();
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email || !password) {
      setError("Veuillez remplir tous les champs");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const result = register(name.trim(), email, password);
      if (result.success) {
        setLocation("/tableau-de-bord");
      } else {
        setError(result.error || "Échec de l'inscription");
      }
      setLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 pt-16 pb-8">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-[hsl(195,100%,50%,0.04)] blur-3xl" />
          <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full bg-[hsl(142,76%,45%,0.04)] blur-3xl" />
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="game-card neon-border rounded-2xl p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] mb-4 pulse-glow">
                <Gamepad2 className="h-8 w-8 neon-text" />
              </div>
              <h1 className="orbitron text-2xl font-black neon-text mb-2">REJOINDRE L'ARÈNE</h1>
              <p className="text-muted-foreground text-sm">Créez votre compte gratuitement</p>
            </div>

            <SocialLogin mode="register" />

            <div className="mb-4">
              <p className="orbitron text-xs font-medium text-muted-foreground tracking-widest text-center mb-4">
                INSCRIPTION AVEC EMAIL
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">
                  NOM DE JOUEUR
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    data-testid="input-name"
                    placeholder="VotreNomDeJoueur"
                    className="w-full pl-10 pr-4 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] focus:ring-1 focus:ring-[hsl(142,76%,45%,0.3)] transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">
                  EMAIL
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-email"
                    placeholder="votre@email.com"
                    className="w-full pl-10 pr-4 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] focus:ring-1 focus:ring-[hsl(142,76%,45%,0.3)] transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">
                  MOT DE PASSE
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    data-testid="input-password"
                    placeholder="Min. 6 caractères"
                    className="w-full pl-10 pr-10 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] focus:ring-1 focus:ring-[hsl(142,76%,45%,0.3)] transition-all text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:neon-text transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  data-testid="text-error"
                  className="bg-[hsl(0,72%,51%,0.1)] border border-[hsl(0,72%,51%,0.3)] rounded-lg px-4 py-3 text-destructive text-sm"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                data-testid="button-register-submit"
                className="w-full neon-btn py-3 rounded-lg text-sm font-bold orbitron mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "CRÉATION EN COURS..." : "CRÉER MON COMPTE"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-muted-foreground text-sm">
                Déjà un compte ?{" "}
                <Link href="/connexion" className="neon-text hover:underline font-medium">
                  SE CONNECTER
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
