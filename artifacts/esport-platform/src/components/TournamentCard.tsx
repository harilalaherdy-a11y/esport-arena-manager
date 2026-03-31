import { Trophy, Users, Calendar, Gamepad2, CheckCircle2, ArrowRight, Lock } from "lucide-react";
import { Tournament, formatAriary } from "@/lib/firestore";

interface TournamentCardProps {
  tournament: Tournament;
  joined: boolean;
  isJoining: boolean;
  message?: { type: "success" | "error"; text: string } | null;
  onJoin: () => void;
}

const TAG_COLORS: Record<string, string> = {
  POPULAIRE: "neon-text",
  "EN VEDETTE": "neon-text-blue",
  NOUVEAU: "text-[hsl(40,100%,60%)]",
};

export function TournamentCard({
  tournament,
  joined,
  isJoining,
  message,
  onJoin,
}: TournamentCardProps) {
  const isFull = tournament.currentPlayers >= tournament.maxPlayers;
  const isClosed = tournament.status === "closed" || tournament.status === "finished";
  const fillPct = Math.round((tournament.currentPlayers / tournament.maxPlayers) * 100);
  const tagColor = TAG_COLORS[tournament.tag] || "neon-text";

  return (
    <div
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
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full border border-current bg-background/80 orbitron text-xs font-bold ${tagColor}`}>
          {isClosed ? "FERMÉ" : tournament.tag}
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h2 className="orbitron text-xl font-black text-foreground mb-1">{tournament.title}</h2>
        <p className="text-muted-foreground text-xs mb-4">{tournament.game}</p>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
          {tournament.description}
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-[hsl(142,76%,45%,0.08)] border border-[hsl(142,76%,45%,0.2)] rounded-lg p-3 text-center">
            <Trophy className="h-4 w-4 neon-text mx-auto mb-1" />
            <div className="orbitron text-sm font-black neon-text">{formatAriary(tournament.prizePool)}</div>
            <div className="text-muted-foreground text-xs">CAGNOTTE</div>
          </div>
          <div className="bg-[hsl(195,100%,50%,0.06)] border border-[hsl(195,100%,50%,0.2)] rounded-lg p-3 text-center">
            <Users className="h-4 w-4 neon-text-blue mx-auto mb-1" />
            <div className="orbitron text-sm font-black neon-text-blue">
              {tournament.currentPlayers}/{tournament.maxPlayers}
            </div>
            <div className="text-muted-foreground text-xs">JOUEURS</div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Places remplies</span>
            <span className="orbitron text-xs neon-text">{fillPct}%</span>
          </div>
          <div className="h-1.5 bg-card rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${fillPct}%`,
                background: fillPct >= 90
                  ? "hsl(0,72%,51%)"
                  : "hsl(142,76%,45%)",
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground text-xs mb-5">
          <Calendar className="h-3.5 w-3.5" />
          <span>{tournament.date}</span>
        </div>

        {message && (
          <div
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
        ) : isClosed || isFull ? (
          <div className="flex items-center gap-2 w-full px-4 py-3 rounded-lg bg-card border border-border">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <span className="orbitron text-sm text-muted-foreground">
              {isClosed ? "TOURNOI FERMÉ" : "COMPLET"}
            </span>
          </div>
        ) : (
          <button
            onClick={onJoin}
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
}
