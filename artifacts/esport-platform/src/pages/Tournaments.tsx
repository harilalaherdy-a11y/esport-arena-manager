import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useTournaments } from "@/hooks/useTournaments";
import { useUserRegistrations } from "@/hooks/useRegistrations";
import { joinTournament as firestoreJoinTournament } from "@/lib/firestore";
import { TournamentCard } from "@/components/TournamentCard";
import { Footer } from "@/components/Footer";
import { Trophy, Zap } from "lucide-react";
import { isFirebaseConfigured } from "@/config/firebase";

export default function Tournaments() {
  const { currentUser, userProfile, configured } = useAuth();
  const { tournaments, loading } = useTournaments();
  const { hasJoined } = useUserRegistrations(currentUser?.uid || null);
  const [, setLocation] = useLocation();
  const [joining, setJoining] = useState<string | null>(null);
  const [messages, setMessages] = useState<
    Record<string, { type: "success" | "error"; text: string }>
  >({});

  const handleJoin = async (tournamentId: string) => {
    if (!currentUser) {
      setLocation("/connexion");
      return;
    }
    if (!configured || !isFirebaseConfigured()) {
      setMessages((prev) => ({
        ...prev,
        [tournamentId]: {
          type: "error",
          text: "Mode démo — Firebase requis pour rejoindre un tournoi",
        },
      }));
      return;
    }

    setJoining(tournamentId);
    const tournament = tournaments.find((t) => t.id === tournamentId);
    if (!tournament) return;

    const result = await firestoreJoinTournament(
      currentUser.uid,
      userProfile?.username || currentUser.displayName || "Joueur",
      currentUser.email || "",
      tournament
    );

    if (result.success) {
      setMessages((prev) => ({
        ...prev,
        [tournamentId]: {
          type: "success",
          text: `Inscrit ! Procédez au paiement.`,
        },
      }));
      setTimeout(() => setLocation(`/paiement/${tournamentId}`), 1200);
    } else {
      setMessages((prev) => ({
        ...prev,
        [tournamentId]: { type: "error", text: result.error || "Échec" },
      }));
    }
    setJoining(null);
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

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="game-card rounded-2xl h-96 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.map((tournament) => (
                <TournamentCard
                  key={tournament.id}
                  tournament={tournament}
                  joined={currentUser ? hasJoined(tournament.id) : false}
                  isJoining={joining === tournament.id}
                  message={messages[tournament.id] || null}
                  onJoin={() => handleJoin(tournament.id)}
                />
              ))}
            </div>
          )}

          {!currentUser && (
            <div className="mt-12 text-center game-card neon-border rounded-2xl p-8 max-w-lg mx-auto">
              <Zap className="h-12 w-12 neon-text mx-auto mb-4 opacity-70" />
              <h3 className="orbitron text-lg font-bold mb-2 text-foreground">PRÊT À CONCOURIR ?</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Créez un compte gratuit pour rejoindre les tournois et suivre vos progrès.
              </p>
              <div className="flex gap-3 justify-center">
                <a href="/inscription">
                  <button className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold">
                    S'INSCRIRE GRATUITEMENT
                  </button>
                </a>
                <a href="/connexion">
                  <button className="neon-btn-outline px-6 py-3 rounded-lg orbitron text-sm font-bold">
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
