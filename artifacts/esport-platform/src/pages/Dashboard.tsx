import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { User, Trophy, Clock, CheckCircle2, Calendar, Gamepad2, ArrowRight, XCircle } from "lucide-react";
import { useUserRegistrations } from "@/hooks/useRegistrations";
import { Footer } from "@/components/Footer";

export default function Dashboard() {
  const { currentUser, userProfile, logout, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { registrations } = useUserRegistrations(currentUser?.uid || null);

  useEffect(() => {
    if (!loading && !currentUser) {
      setLocation("/connexion");
    }
  }, [currentUser, loading, setLocation]);

  if (loading || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 className="h-12 w-12 neon-text mx-auto mb-4 animate-pulse" />
          <p className="orbitron text-sm text-muted-foreground">CHARGEMENT...</p>
        </div>
      </div>
    );
  }

  const displayName = userProfile?.username || currentUser.displayName || currentUser.email?.split("@")[0] || "Joueur";
  const pending = registrations.filter((r) => r.status === "pending").length;
  const confirmed = registrations.filter((r) => r.status === "confirmed").length;
  const rejected = registrations.filter((r) => r.status === "rejected").length;

  const statusBadge = (status: string) => {
    if (status === "confirmed")
      return (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)]">
          <CheckCircle2 className="h-3.5 w-3.5 neon-text" />
          <span className="orbitron text-xs font-bold neon-text">CONFIRMÉ</span>
        </div>
      );
    if (status === "rejected")
      return (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(0,72%,51%,0.08)] border border-[hsl(0,72%,51%,0.3)]">
          <XCircle className="h-3.5 w-3.5 text-destructive" />
          <span className="orbitron text-xs font-bold text-destructive">REJETÉ</span>
        </div>
      );
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[hsl(40,100%,60%,0.08)] border border-[hsl(40,100%,60%,0.3)]">
        <Clock className="h-3.5 w-3.5 text-[hsl(40,100%,60%)]" />
        <span className="orbitron text-xs font-bold text-[hsl(40,100%,60%)]">EN ATTENTE</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(195,100%,50%,0.4)] bg-[hsl(195,100%,50%,0.06)] mb-6">
              <User className="h-4 w-4 neon-text-blue" />
              <span className="orbitron text-xs font-medium neon-text-blue tracking-widest">PROFIL DU JOUEUR</span>
            </div>
            <div className="flex items-center gap-4">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={displayName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[hsl(142,76%,45%,0.5)]"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[hsl(142,76%,45%,0.1)] border-2 border-[hsl(142,76%,45%,0.3)] flex items-center justify-center">
                  <User className="h-8 w-8 neon-text" />
                </div>
              )}
              <div>
                <h1 className="orbitron text-3xl font-black">
                  <span className="neon-text">{displayName}</span>
                </h1>
                <p className="text-muted-foreground text-sm">{currentUser.email}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
            <div className="game-card neon-border rounded-xl p-5 text-center">
              <Trophy className="h-8 w-8 neon-text mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text mb-1">{registrations.length}</div>
              <div className="text-muted-foreground text-xs tracking-widest">TOURNOIS REJOINTS</div>
            </div>
            <div className="game-card rounded-xl p-5 text-center border border-[hsl(195,100%,50%,0.3)]">
              <Clock className="h-8 w-8 neon-text-blue mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text-blue mb-1">{pending}</div>
              <div className="text-muted-foreground text-xs tracking-widest">EN ATTENTE</div>
            </div>
            <div className="game-card rounded-xl p-5 text-center border border-[hsl(142,76%,45%,0.3)]">
              <CheckCircle2 className="h-8 w-8 neon-text mx-auto mb-3" />
              <div className="orbitron text-3xl font-black neon-text mb-1">{confirmed}</div>
              <div className="text-muted-foreground text-xs tracking-widest">CONFIRMÉ</div>
            </div>
          </div>

          <div className="game-card neon-border rounded-2xl overflow-hidden mb-8">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 neon-text" />
                <h2 className="orbitron font-bold text-foreground">HISTORIQUE DES TOURNOIS</h2>
              </div>
              <span className="orbitron text-xs text-muted-foreground tracking-widest">
                {registrations.length} INSCRIT{registrations.length !== 1 ? "S" : ""}
              </span>
            </div>

            {registrations.length === 0 ? (
              <div className="p-12 text-center">
                <Gamepad2 className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                <p className="orbitron text-sm text-muted-foreground mb-6">AUCUN TOURNOI POUR L'INSTANT</p>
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
                {registrations.map((r) => (
                  <div
                    key={r.id}
                    data-testid={`row-tournament-${r.tournamentId}`}
                    className="p-5 flex items-center justify-between hover:bg-card/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] flex items-center justify-center flex-shrink-0">
                        <Gamepad2 className="h-5 w-5 neon-text" />
                      </div>
                      <div>
                        <p className="orbitron font-bold text-foreground text-sm">{r.tournamentTitle}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <p className="text-muted-foreground text-xs">
                            {r.createdAt
                              ? new Date(r.createdAt.toDate()).toLocaleDateString("fr-FR", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "—"}
                          </p>
                        </div>
                        {r.status === "pending" && !r.paymentScreenshotUrl && (
                          <button
                            onClick={() => setLocation(`/paiement/${r.tournamentId}`)}
                            className="text-xs neon-text hover:underline mt-1"
                          >
                            → Envoyer le reçu de paiement
                          </button>
                        )}
                      </div>
                    </div>
                    <div>{statusBadge(r.status)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {rejected > 0 && (
            <div className="bg-[hsl(0,72%,51%,0.06)] border border-[hsl(0,72%,51%,0.2)] rounded-xl p-4 mb-8">
              <p className="text-sm text-muted-foreground">
                <span className="text-destructive font-medium">{rejected} inscription{rejected > 1 ? "s" : ""} rejetée{rejected > 1 ? "s" : ""}.</span>{" "}
                Veuillez vérifier votre paiement et contacter l'admin au{" "}
                <span className="neon-text font-medium">+261 37 49 835 22</span>.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => setLocation("/profil")}
              className="neon-btn-outline px-6 py-3 rounded-lg orbitron text-sm font-bold"
            >
              MON PROFIL
            </button>
            <button
              onClick={() => setLocation("/tournois")}
              data-testid="button-join-more"
              className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold"
            >
              REJOINDRE PLUS DE TOURNOIS
            </button>
            <button
              onClick={async () => { await logout(); setLocation("/"); }}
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
