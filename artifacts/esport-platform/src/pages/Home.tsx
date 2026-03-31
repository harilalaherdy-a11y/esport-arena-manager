import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Trophy, Zap, Shield, Users, ChevronRight } from "lucide-react";

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen">
      <section className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 pt-16 overflow-hidden">
        <div className="absolute inset-0 scanline pointer-events-none opacity-40" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[hsl(142,76%,45%,0.04)] blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[hsl(195,100%,50%,0.04)] blur-3xl" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(142,76%,45%,0.4)] bg-[hsl(142,76%,45%,0.08)] mb-8">
            <Zap className="h-4 w-4 neon-text" />
            <span className="orbitron text-xs font-medium neon-text tracking-widest">MOBILE GAMING CHAMPIONSHIP</span>
          </div>

          <h1 className="orbitron text-5xl sm:text-6xl md:text-7xl font-black mb-6 leading-tight">
            <span className="neon-text">ESPORT</span>
            <br />
            <span className="text-foreground">PLATFORM</span>
          </h1>

          <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light">
            The ultimate battleground for mobile gaming champions. Compete in elite tournaments,
            win massive prizes, and rise to the top of the global leaderboard.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/tournaments">
              <button
                data-testid="button-view-tournaments"
                className="neon-btn px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[200px] justify-center"
              >
                <Trophy className="h-5 w-5" />
                VIEW TOURNAMENTS
              </button>
            </Link>
            {!currentUser ? (
              <Link href="/register">
                <button
                  data-testid="button-get-started"
                  className="neon-btn-outline px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[200px] justify-center"
                >
                  REGISTER / LOGIN
                  <ChevronRight className="h-5 w-5" />
                </button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <button
                  data-testid="button-dashboard"
                  className="neon-btn-outline px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[200px] justify-center"
                >
                  MY DASHBOARD
                  <ChevronRight className="h-5 w-5" />
                </button>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-3 gap-6 mt-20 max-w-lg mx-auto">
            {[
              { value: "3+", label: "TOURNAMENTS" },
              { value: "$18K", label: "PRIZE POOL" },
              { value: "224", label: "SLOTS" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="orbitron text-2xl sm:text-3xl font-black neon-text mb-1">{stat.value}</div>
                <div className="text-muted-foreground text-xs tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-[hsl(142,76%,45%,0.5)] flex items-start justify-center p-1">
            <div className="w-1 h-3 rounded-full neon-text bg-[hsl(142,76%,45%)] animate-pulse" />
          </div>
        </div>
      </section>

      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="orbitron text-3xl font-bold text-center mb-16">
            <span className="text-foreground">WHY CHOOSE </span>
            <span className="neon-text">US</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Trophy,
                title: "BIG PRIZES",
                desc: "Compete for massive prize pools up to $10,000 in our flagship tournaments.",
              },
              {
                icon: Shield,
                title: "FAIR PLAY",
                desc: "Anti-cheat systems and verified accounts ensure every match is fair.",
              },
              {
                icon: Users,
                title: "COMMUNITY",
                desc: "Join thousands of mobile gamers competing at the highest level.",
              },
            ].map((feature) => (
              <div key={feature.title} className="game-card rounded-xl p-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] mb-4">
                  <feature.icon className="h-8 w-8 neon-text" />
                </div>
                <h3 className="orbitron text-lg font-bold mb-3 text-foreground">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 border-t border-border">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="orbitron text-3xl font-bold mb-6">
            <span className="text-foreground">READY TO </span>
            <span className="neon-text">COMPETE?</span>
          </h2>
          <p className="text-muted-foreground mb-8 text-lg">
            Join now and prove you're the best mobile gamer in the region.
          </p>
          <Link href={currentUser ? "/tournaments" : "/register"}>
            <button
              data-testid="button-cta-bottom"
              className="neon-btn px-10 py-4 rounded-lg text-base orbitron font-bold"
            >
              {currentUser ? "JOIN A TOURNAMENT" : "CREATE YOUR ACCOUNT"}
            </button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="orbitron text-sm neon-text font-bold">ESPORT PLATFORM</span>
        </div>
        <p className="text-muted-foreground text-xs">
          &copy; 2026 Esport Platform. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
