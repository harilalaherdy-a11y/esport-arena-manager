import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { tournaments } from "@/data/tournaments";
import { Trophy, Calendar, Users, Gamepad2, CheckCircle2, ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";

export default function Tournaments() {
  const { currentUser, joinTournament, hasJoined } = useAuth();
  const [, setLocation] = useLocation();
  const [joining, setJoining] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string; id: string } | null>(null);

  const handleJoin = (tournamentId: string, tournamentName: string) => {
    if (!currentUser) {
      setLocation("/connexion");
      return;
    }
    setJoining(tournamentId);
    setTimeout(() => {
      const result = joinTournament(tournamentId, tournamentName);
      if (result.success) {
        setMessage({ type: "success", text: `Vous avez rejoint ${tournamentName} ! Procédez au paiement.`, id: tournamentId });
        setTimeout(() => setLocation(`/paiement/${tournamentId}`), 1200);
      } else {
        setMessage({ type: "error", text: result.error || "Échec de l'inscription", id: tournamentId });
      }
      setJoining(null);
    }, 500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(142,76%,45%,0.4)] bg-[hsl(142,76%,45%,0.08)] mb-6">
              <Trophy className="h-4 w-4 neon-text" />
              <span className="orbitron text-xs font-medium neon-text tracking-widest">TOURNOIS ACTIFS</span>
            </div>
            <h1 className="orbitron text-4xl sm:text-5xl font-black mb-4">
              <span className="neon-text">COMBATTEZ</span>
              <span className="text-foreground"> & GAGNEZ</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Choisissez votre tournoi, inscrivez-vous et prouvez que vous êtes le meilleur joueur mobile.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournaments.map((tournament) => {
              const joined = currentUser ? hasJoined(tournament.id) : false;
              const isJoining = joining === tournament.id;

              return (
                <div
                  key={tournament.id}
                  data-testid={`card-tournament-${tournament.id}`}
                  className="game-card neon-border rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative h-32 bg-gradient-to-br from-[hsl(142,76%,45%,0.15)] to-[hsl(195,100%,50%,0.08)] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 scanline opacity-50" />
                    <div className="relative z-10 text-center">
                      <Gamepad2 className="h-12 w-12 neon-text mx-auto mb-2 opacity-80" />
                      <span className="orbitron text-xs font-bold text-muted-foreground tracking-widest">
                        {tournament.platform}
                      </span>
                    </div>
                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full border border-current bg-background/80 orbitron text-xs font-bold ${tournament.tagColor}`}>
                      {tournament.tag}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h2 className="orbitron text-xl font-black text-foreground mb-1">{tournament.name}</h2>
                    <p className="text-muted-foreground text-xs mb-4">{tournament.game}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                      {tournament.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mb-6">
                      <div className="bg-[hsl(142,76%,45%,0.08)] border border-[hsl(142,76%,45%,0.2)] rounded-lg p-3 text-center">
                        <Trophy className="h-4 w-4 neon-text mx-auto mb-1" />
                        <div className="orbitron text-sm font-black neon-text">{tournament.prizePool}</div>
                        <div className="text-muted-foreground text-xs">CAGNOTTE</div>
                      </div>
                      <div className="bg-[hsl(195,100%,50%,0.06)] border border-[hsl(195,100%,50%,0.2)] rounded-lg p-3 text-center">
                        <Users className="h-4 w-4 neon-text-blue mx-auto mb-1" />
                        <div className="orbitron text-sm font-black neon-text-blue">{tournament.slots}</div>
                        <div className="text-muted-foreground text-xs">PLACES</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{tournament.date}</span>
                    </div>

                    {message && message.id === tournament.id && (
                      <div
                        data-testid={`text-message-${tournament.id}`}
                        className={`mb-4 px-4 py-3 rounded-lg text-sm ${
                          message.type === "success"
                            ? "bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] neon-text"
                            : "bg-[hsl(0,72%,51%,0.1)] border border-[hsl(0,72%,51%,0.3)] text-destructive"
                        }`}
                      >
                        {message.text}
                      </div>
                    )}

                    {joined ? (
                      <div className="flex items-center gap-2 w-full px-4 py-3 rounded-lg bg-[hsl(142,76%,45%,0.08)] border border-[hsl(142,76%,45%,0.3)]">
                        <CheckCircle2 className="h-5 w-5 neon-text" />
                        <span className="orbitron text-sm font-bold neon-text">INSCRIT</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleJoin(tournament.id, tournament.name)}
                        disabled={isJoining}
                        data-testid={`button-join-${tournament.id}`}
                        className="w-full neon-btn py-3 rounded-lg orbitron text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {isJoining ? (
                          "INSCRIPTION..."
                        ) : (
                          <>
                            REJOINDRE LE TOURNOI
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!currentUser && (
            <div className="mt-12 text-center game-card neon-border rounded-2xl p-8 max-w-lg mx-auto">
              <Trophy className="h-12 w-12 neon-text mx-auto mb-4 opacity-70" />
              <h3 className="orbitron text-lg font-bold mb-2 text-foreground">PRÊT À CONCOURIR ?</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Créez un compte gratuit pour rejoindre les tournois et suivre vos progrès.
              </p>
              <div className="flex gap-3 justify-center">
                <a href="/inscription">
                  <button data-testid="button-signup-cta" className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold">
                    S'INSCRIRE GRATUITEMENT
                  </button>
                </a>
                <a href="/connexion">
                  <button data-testid="button-login-cta" className="neon-btn-outline px-6 py-3 rounded-lg orbitron text-sm font-bold">
                    SE CONNECTER
                  </button>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
