import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useUserRegistrations } from "@/hooks/useRegistrations";
import { getLeaderboard } from "@/lib/firestore";
import { User, Trophy, Medal, Calendar, Mail, Clock, Star } from "lucide-react";
import { Footer } from "@/components/Footer";
import { isFirebaseConfigured } from "@/config/firebase";

interface LeaderboardEntry {
  uid: string;
  username: string;
  confirmed: number;
}

export default function Profile() {
  const { currentUser, userProfile, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { registrations } = useUserRegistrations(currentUser?.uid || null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderLoading, setLeaderLoading] = useState(true);

  useEffect(() => {
    if (!loading && !currentUser) {
      setLocation("/connexion");
    }
  }, [currentUser, loading, setLocation]);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLeaderLoading(false);
      return;
    }
    getLeaderboard()
      .then(setLeaderboard)
      .catch(() => {})
      .finally(() => setLeaderLoading(false));
  }, []);

  if (loading || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Trophy className="h-12 w-12 neon-text animate-pulse" />
      </div>
    );
  }

  const displayName = userProfile?.username || currentUser.displayName || currentUser.email?.split("@")[0] || "Joueur";
  const confirmed = registrations.filter((r) => r.status === "confirmed").length;
  const userRank = leaderboard.findIndex((e) => e.uid === currentUser.uid) + 1;

  const medalColor = (rank: number) => {
    if (rank === 1) return "text-[hsl(50,100%,60%)]";
    if (rank === 2) return "text-[hsl(0,0%,75%)]";
    if (rank === 3) return "text-[hsl(30,80%,60%)]";
    return "text-muted-foreground";
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">

          <div className="game-card neon-border rounded-2xl p-8 mb-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={displayName}
                  className="w-24 h-24 rounded-full object-cover border-2 border-[hsl(142,76%,45%,0.5)] pulse-glow"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[hsl(142,76%,45%,0.1)] border-2 border-[hsl(142,76%,45%,0.3)] flex items-center justify-center pulse-glow">
                  <User className="h-12 w-12 neon-text" />
                </div>
              )}
              <div className="flex-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[hsl(195,100%,50%,0.06)] border border-[hsl(195,100%,50%,0.3)] mb-3">
                  <Star className="h-3 w-3 neon-text-blue" />
                  <span className="orbitron text-xs neon-text-blue">PROFIL DU JOUEUR</span>
                </div>
                <h1 className="orbitron text-3xl font-black neon-text mb-1">{displayName}</h1>
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3 mt-3">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Mail className="h-3.5 w-3.5" />
                    <span>{currentUser.email}</span>
                  </div>
                  {userProfile?.createdAt && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Depuis {new Date(userProfile.createdAt.toDate()).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span>
                    </div>
                  )}
                </div>
              </div>
              {userRank > 0 && (
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-[hsl(142,76%,45%,0.1)] border-2 border-[hsl(142,76%,45%,0.3)] flex items-center justify-center mx-auto">
                    <span className="orbitron text-xl font-black neon-text">#{userRank}</span>
                  </div>
                  <p className="text-muted-foreground text-xs mt-1 tracking-widest">CLASSEMENT</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Trophy, label: "Tournois rejoints", value: registrations.length, color: "neon-text" },
              { icon: Medal, label: "Confirmés", value: confirmed, color: "neon-text" },
              { icon: Clock, label: "En attente", value: registrations.filter((r) => r.status === "pending").length, color: "neon-text-blue" },
              { icon: Star, label: "Classement", value: userRank > 0 ? `#${userRank}` : "—", color: "text-[hsl(50,100%,60%)]" },
            ].map((stat) => (
              <div key={stat.label} className="game-card rounded-xl p-4 text-center border border-border">
                <stat.icon className={`h-6 w-6 ${stat.color} mx-auto mb-2`} />
                <div className={`orbitron text-2xl font-black ${stat.color} mb-1`}>{stat.value}</div>
                <div className="text-muted-foreground text-xs">{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="game-card neon-border rounded-2xl overflow-hidden mb-8">
            <div className="p-6 border-b border-border flex items-center gap-3">
              <Medal className="h-5 w-5 text-[hsl(50,100%,60%)]" />
              <h2 className="orbitron font-bold text-foreground">CLASSEMENT GÉNÉRAL</h2>
            </div>
            {leaderLoading ? (
              <div className="p-12 text-center">
                <div className="h-8 w-8 rounded-full border-2 border-[hsl(142,76%,45%)] border-t-transparent animate-spin mx-auto" />
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Aucun joueur classé pour l'instant. Rejoignez un tournoi !
              </div>
            ) : (
              <div className="divide-y divide-border">
                {leaderboard.slice(0, 10).map((entry, idx) => (
                  <div
                    key={entry.uid}
                    className={`px-6 py-4 flex items-center justify-between ${
                      entry.uid === currentUser.uid ? "bg-[hsl(142,76%,45%,0.05)]" : "hover:bg-card/50"
                    } transition-colors`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center orbitron text-sm font-black ${
                        idx < 3
                          ? "bg-[hsl(142,76%,45%,0.15)] border border-[hsl(142,76%,45%,0.4)]"
                          : "bg-card border border-border"
                      }`}>
                        <span className={medalColor(idx + 1)}>#{idx + 1}</span>
                      </div>
                      <div>
                        <p className={`orbitron font-bold text-sm ${entry.uid === currentUser.uid ? "neon-text" : "text-foreground"}`}>
                          {entry.username}
                          {entry.uid === currentUser.uid && <span className="ml-2 text-xs normal-case text-muted-foreground">(vous)</span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Trophy className={`h-4 w-4 ${medalColor(idx + 1)}`} />
                      <span className={`orbitron text-sm font-bold ${medalColor(idx + 1)}`}>
                        {entry.confirmed} confirmé{entry.confirmed !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="text-center">
            <button
              onClick={() => setLocation("/tableau-de-bord")}
              className="neon-btn-outline px-6 py-3 rounded-lg orbitron text-sm font-bold"
            >
              ← TABLEAU DE BORD
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
