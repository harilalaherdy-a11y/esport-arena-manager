import { useEffect, useState } from "react";
import { subscribeTournaments, Tournament } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/config/firebase";

const DEMO_TOURNAMENTS: Tournament[] = [
  {
    id: "free-fire-cup",
    title: "Free Fire Cup",
    game: "Free Fire",
    prizePool: 50000,
    maxPlayers: 64,
    currentPlayers: 12,
    status: "open",
    date: "15 avril 2026",
    description:
      "Tournoi battle royale. Le dernier escadron debout remporte le grand prix. Ouvert à tous les joueurs mobiles.",
    platform: "Android & iOS",
    tag: "POPULAIRE",
    createdAt: null,
  },
  {
    id: "pubg-mobile-clash",
    title: "PUBG Mobile Clash",
    game: "PUBG Mobile",
    prizePool: 100000,
    maxPlayers: 32,
    currentPlayers: 8,
    status: "open",
    date: "22 avril 2026",
    description:
      "Tournoi PUBG Mobile en escadron. Combats intenses pour prouver que votre équipe est la meilleure.",
    platform: "Android & iOS",
    tag: "EN VEDETTE",
    createdAt: null,
  },
  {
    id: "fc-mobile-league",
    title: "FC Mobile League",
    game: "FC Mobile",
    prizePool: 75000,
    maxPlayers: 128,
    currentPlayers: 34,
    status: "open",
    date: "1er mai 2026",
    description:
      "Duel 1v1 de football. Affrontez les meilleurs dans les tableaux et remportez le championnat FC Mobile.",
    platform: "Android & iOS",
    tag: "NOUVEAU",
    createdAt: null,
  },
];

export function useTournaments() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setTournaments(DEMO_TOURNAMENTS);
      setLoading(false);
      return;
    }
    try {
      const unsub = subscribeTournaments((list) => {
        setTournaments(list.length > 0 ? list : DEMO_TOURNAMENTS);
        setLoading(false);
      });
      return unsub;
    } catch (err) {
      setError("Erreur lors du chargement des tournois");
      setTournaments(DEMO_TOURNAMENTS);
      setLoading(false);
    }
  }, []);

  return { tournaments, loading, error };
}
