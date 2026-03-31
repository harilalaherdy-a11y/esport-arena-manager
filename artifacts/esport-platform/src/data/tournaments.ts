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
    prizePool: "$5,000",
    slots: 64,
    date: "April 15, 2026",
    description: "Battle royale tournament. Last squad standing wins the grand prize. Open to all mobile players.",
    platform: "Android & iOS",
    tag: "HOT",
    tagColor: "neon-text",
  },
  {
    id: "pubg-mobile-clash",
    name: "PUBG Mobile Clash",
    game: "PUBG Mobile",
    prizePool: "$10,000",
    slots: 32,
    date: "April 22, 2026",
    description: "Squad-based PUBG Mobile tournament with intense combat. Prove your squad is the best.",
    platform: "Android & iOS",
    tag: "FEATURED",
    tagColor: "neon-text-blue",
  },
  {
    id: "fc-mobile-league",
    name: "FC Mobile League",
    game: "FC Mobile",
    prizePool: "$3,000",
    slots: 128,
    date: "May 1, 2026",
    description: "1v1 football showdown. Compete in brackets to claim the ultimate FC Mobile championship.",
    platform: "Android & iOS",
    tag: "NEW",
    tagColor: "neon-text",
  },
];
