import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { User, Trophy, Clock, CheckCircle2, Calendar, Gamepad2, ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";

export default function Dashboard() {
  const { currentUser, getParticipations, logout } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!currentUser) {
      setLocation("/connexion");
    }
  }, [currentUser, setLocation]);

  if (!currentUser) return null;

  const participations = getParticipations();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const providerLabel = currentUser.provider === "google"
    ? "Google"
    : currentUser.provider === "facebook"
    ? "Facebook"
    : "Email";

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(195,100%,50%,0.4)] bg-[hsl(195,100%,50%,0.06)] mb-6">
              <User className="h-4 w-4 neon-text-blue" />
              <span className="orbitron text-xs font-medium neon-text-blue tracking-widest">PROFIL DU JOUEUR</span>
            </div>
            <h1 className="orbitron text-4xl font-black mb-2">
              <span className="neon-text">{currentUser.name}</span>
            </h1>
            <p className="text-muted-foreground text-sm">
              Membre depuis {new Date(currentUser.joinedAt).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="game-card neon-border rounded-xl p-5 text-center">
              <Trophy className="h-8 w-8 neon-text mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text mb-1">{participations.length}</div>
              <div className="text-muted-foreground text-xs tracking-widest">TOURNOIS REJOINTS</div>
            </div>
            <div className="game-card rounded-xl p-5 text-center border border-[hsl(195,100%,50%,0.3)]">
              <Clock className="h-8 w-8 neon-text-blue mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text-blue mb-1">
                {participations.filter((p) => p.status === "pending").length}
              </div>
              <div className="text-muted-foreground text-xs tracking-widest">EN ATTENTE</div>
            </div>
            <div className="game-card rounded-xl p-5 text-center border border-[hsl(142,76%,45%,0.3)]">
              <CheckCircle2 className="h-8 w-8 neon-text mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text mb-1">
                {participations.filter((p) => p.status === "confirmed").length}
              </div>
              <div className="text-muted-foreground text-xs tracking-widest">CONFIRMÉ</div>
            </div>
          </div>

          <div className="game-card neon-border rounded-2xl overflow-hidden mb-8">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 neon-text" />
                <h2 className="orbitron font-bold text-foreground">MES TOURNOIS</h2>
              </div>
              <span className="orbitron text-xs text-muted-foreground tracking-widest">
                {participations.length} INSCRIT{participations.length !== 1 ? "S" : ""}
              </span>
            </div>

            {participations.length === 0 ? (
              <div className="p-12 text-center">
                <Gamepad2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="orbitron text-sm text-muted-foreground mb-6">AUCUN TOURNOI POUR L'INSTANT</p>
                <p className="text-muted-foreground text-sm mb-8">
                  Vous n'avez rejoint aucun tournoi. Commencez à concourir maintenant !
                </p>
                <button
                  onClick={() => setLocation("/tournois")}
                  data-testid="button-browse-tournaments"
                  className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold inline-flex items-center gap-2"
                >
                  VOIR LES TOURNOIS
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {participations.map((p, idx) => (
                  <div
                    key={`${p.tournamentId}-${idx}`}
                    data-testid={`row-tournament-${p.tournamentId}`}
                    className="p-5 flex items-center justify-between hover:bg-card/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] flex items-center justify-center flex-shrink-0">
                        <Gamepad2 className="h-5 w-5 neon-text" />
                      </div>
                      <div>
                        <p
                          data-testid={`text-tournament-name-${p.tournamentId}`}
                          className="orbitron font-bold text-foreground text-sm"
                        >
                          {p.tournamentName}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <p className="text-muted-foreground text-xs">
                            Rejoint le {new Date(p.joinedAt).toLocaleDateString("fr-FR", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div>
                      {p.status === "confirmed" ? (
                        <div
                          data-testid={`status-confirmed-${p.tournamentId}`}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 neon-text" />
                          <span className="orbitron text-xs font-bold neon-text">CONFIRMÉ</span>
                        </div>
                      ) : (
                        <div
                          data-testid={`status-pending-${p.tournamentId}`}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(40,100%,60%,0.08)] border border-[hsl(40,100%,60%,0.3)]"
                        >
                          <Clock className="h-3.5 w-3.5 text-[hsl(40,100%,60%)]" />
                          <span className="orbitron text-xs font-bold text-[hsl(40,100%,60%)]">EN ATTENTE</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="game-card rounded-2xl p-6 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <User className="h-5 w-5 neon-text-blue" />
              <h2 className="orbitron font-bold text-foreground">INFORMATIONS DU COMPTE</h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground text-sm">Nom de joueur</span>
                <span
                  data-testid="text-username"
                  className="orbitron font-bold text-foreground text-sm"
                >
                  {currentUser.name}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground text-sm">Email</span>
                <span
                  data-testid="text-email"
                  className="text-foreground text-sm"
                >
                  {currentUser.email || "—"}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-border">
                <span className="text-muted-foreground text-sm">Méthode de connexion</span>
                <span className="text-foreground text-sm font-medium">{providerLabel}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-muted-foreground text-sm">ID du compte</span>
                <span className="text-muted-foreground text-xs font-mono">{currentUser.id.slice(0, 16)}...</span>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setLocation("/tournois")}
              data-testid="button-join-more"
              className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold"
            >
              REJOINDRE PLUS DE TOURNOIS
            </button>
            <button
              onClick={handleLogout}
              data-testid="button-logout-dashboard"
              className="neon-btn-outline px-6 py-3 rounded-lg orbitron text-sm font-bold text-destructive border-destructive/50 hover:bg-destructive/10"
            >
              DÉCONNEXION
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
