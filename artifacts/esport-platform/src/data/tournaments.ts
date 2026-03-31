export interface Tournament {
  id: string;
  name: string;
  game: string;
  prizePool: string;
  slots: number;
  date: string;
  description: string;
  platform: string;
  tag: string;
  tagColor: string;
}

export const tournaments: Tournament[] = [
  {
    id: "free-fire-cup",
    name: "Free Fire Cup",
    game: "Free Fire",
    prizePool: "50 000 Ar",
    slots: 64,
    date: "15 avril 2026",
    description: "Tournoi battle royale. Le dernier escadron debout remporte le grand prix. Ouvert à tous les joueurs mobiles.",
    platform: "Android & iOS",
    tag: "POPULAIRE",
    tagColor: "neon-text",
  },
  {
    id: "pubg-mobile-clash",
    name: "PUBG Mobile Clash",
    game: "PUBG Mobile",
    prizePool: "100 000 Ar",
    slots: 32,
    date: "22 avril 2026",
    description: "Tournoi PUBG Mobile en escadron. Combats intenses pour prouver que votre équipe est la meilleure.",
    platform: "Android & iOS",
    tag: "EN VEDETTE",
    tagColor: "neon-text-blue",
  },
  {
    id: "fc-mobile-league",
    name: "FC Mobile League",
    game: "FC Mobile",
    prizePool: "75 000 Ar",
    slots: 128,
    date: "1er mai 2026",
    description: "Duel 1v1 de football. Affrontez les meilleurs dans les tableaux et remportez le championnat FC Mobile.",
    platform: "Android & iOS",
    tag: "NOUVEAU",
    tagColor: "neon-text",
  },
];
