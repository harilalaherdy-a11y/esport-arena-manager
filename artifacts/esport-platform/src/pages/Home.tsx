import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Trophy, Zap, Shield, Users, ChevronRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/config/site";

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <section className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 pt-16 overflow-hidden">
          <div className="absolute inset-0 scanline pointer-events-none opacity-40" />
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[hsl(142,76%,45%,0.04)] blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[hsl(195,100%,50%,0.04)] blur-3xl" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(142,76%,45%,0.4)] bg-[hsl(142,76%,45%,0.08)] mb-8">
              <Zap className="h-4 w-4 neon-text" />
              <span className="orbitron text-xs font-medium neon-text tracking-widest">CHAMPIONNAT DE JEU MOBILE</span>
            </div>

            <h1 className="orbitron text-5xl sm:text-6xl md:text-7xl font-black mb-4 leading-tight">
              <span className="neon-text">ESPORT</span>
              <br />
              <span className="text-foreground">MADAGASCAR</span>
              <br />
              <span className="text-[hsl(195,100%,50%)] text-4xl sm:text-5xl md:text-6xl">PRO</span>
            </h1>

            <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed font-light">
              L'arène ultime pour les champions du jeu mobile malgache. Affrontez les meilleurs,
              remportez des prix et hissez-vous au sommet du classement.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/tournois">
                <button
                  data-testid="button-view-tournaments"
                  className="neon-btn px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[220px] justify-center"
                >
                  <Trophy className="h-5 w-5" />
                  VOIR LES TOURNOIS
                </button>
              </Link>
              {!currentUser ? (
                <Link href="/inscription">
                  <button
                    data-testid="button-get-started"
                    className="neon-btn-outline px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[220px] justify-center"
                  >
                    INSCRIPTION / CONNEXION
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </Link>
              ) : (
                <Link href="/tableau-de-bord">
                  <button
                    data-testid="button-dashboard"
                    className="neon-btn-outline px-8 py-4 rounded-lg text-base flex items-center gap-2 min-w-[220px] justify-center"
                  >
                    MON TABLEAU DE BORD
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-3 gap-6 mt-20 max-w-lg mx-auto">
              {[
                { value: "3+", label: "TOURNOIS" },
                { value: "225 000 Ar", label: "CAGNOTTE TOTALE" },
                { value: "224", label: "PLACES" },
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
              <div className="w-1 h-3 rounded-full bg-[hsl(142,76%,45%)] animate-pulse" />
            </div>
          </div>
        </section>

        <section className="py-24 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="orbitron text-3xl font-bold text-center mb-16">
              <span className="text-foreground">POURQUOI NOUS </span>
              <span className="neon-text">CHOISIR ?</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: Trophy,
                  title: "GRANDS PRIX",
                  desc: "Disputez des tournois avec des cagnottes allant jusqu'à 100 000 Ar.",
                },
                {
                  icon: Shield,
                  title: "JEU ÉQUITABLE",
                  desc: "Systèmes anti-triche et comptes vérifiés pour garantir des matchs équitables.",
                },
                {
                  icon: Users,
                  title: "COMMUNAUTÉ",
                  desc: "Rejoignez des milliers de joueurs mobiles malgaches qui s'affrontent au plus haut niveau.",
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
              <span className="text-foreground">PRÊT À </span>
              <span className="neon-text">CONCOURIR ?</span>
            </h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Inscrivez-vous maintenant et prouvez que vous êtes le meilleur joueur mobile de Madagascar.
            </p>
            <Link href={currentUser ? "/tournois" : "/inscription"}>
              <button
                data-testid="button-cta-bottom"
                className="neon-btn px-10 py-4 rounded-lg text-base orbitron font-bold"
              >
                {currentUser ? "REJOINDRE UN TOURNOI" : "CRÉER MON COMPTE"}
              </button>
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
