import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { User, LogOut, Gamepad2, Menu, X, ShieldCheck, Trophy } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export function Navbar() {
  const { currentUser, userProfile, logout, isAdmin, loading } = useAuth();
  const [location, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setLocation("/");
    setMenuOpen(false);
  };

  const displayName = userProfile?.username || currentUser?.displayName || currentUser?.email?.split("@")[0] || "Joueur";
  const avatar = currentUser?.photoURL;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[hsl(220,15%,18%)] bg-[hsl(220,20%,6%,0.95)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Gamepad2 className="h-7 w-7 neon-text" />
              <div className="absolute inset-0 blur-sm opacity-60 group-hover:opacity-100 transition-opacity">
                <Gamepad2 className="h-7 w-7 neon-text" />
              </div>
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="orbitron font-black text-sm neon-text tracking-wide">
                ESPORT MADAGASCAR
              </span>
              <span className="orbitron font-bold text-xs text-muted-foreground tracking-widest">
                PRO
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/tournois"
              className={`orbitron text-sm font-medium tracking-wide transition-colors hover:neon-text flex items-center gap-1.5 ${
                location === "/tournois" ? "neon-text" : "text-muted-foreground"
              }`}
            >
              <Trophy className="h-3.5 w-3.5" />
              TOURNOIS
            </Link>

            {!loading && currentUser ? (
              <>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className={`orbitron text-sm font-medium tracking-wide transition-colors hover:text-[hsl(40,100%,60%)] flex items-center gap-1.5 ${
                      location === "/admin"
                        ? "text-[hsl(40,100%,60%)]"
                        : "text-muted-foreground"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    ADMIN
                  </Link>
                )}
                <Link
                  href="/tableau-de-bord"
                  className={`orbitron text-sm font-medium tracking-wide transition-colors hover:neon-text ${
                    location === "/tableau-de-bord" ? "neon-text" : "text-muted-foreground"
                  }`}
                >
                  TABLEAU DE BORD
                </Link>
                <Link href="/profil">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-card border border-border hover:border-[hsl(142,76%,45%,0.5)] transition-colors cursor-pointer">
                    {avatar ? (
                      <img src={avatar} alt={displayName} className="h-5 w-5 rounded-full object-cover" />
                    ) : (
                      <User className="h-4 w-4 neon-text" />
                    )}
                    <span className="text-sm font-medium text-foreground max-w-[120px] truncate">{displayName}</span>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  data-testid="button-logout"
                  className="p-2 rounded-md text-muted-foreground hover:text-destructive transition-colors hover:bg-card"
                  title="Déconnexion"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : !loading ? (
              <div className="flex items-center gap-3">
                <Link href="/connexion">
                  <button data-testid="link-login" className="neon-btn-outline px-4 py-2 rounded-md text-sm">
                    CONNEXION
                  </button>
                </Link>
                <Link href="/inscription">
                  <button data-testid="link-register" className="neon-btn px-4 py-2 rounded-md text-sm">
                    INSCRIPTION
                  </button>
                </Link>
              </div>
            ) : null}
          </div>

          <button
            className="md:hidden p-2 text-muted-foreground hover:neon-text transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="button-menu-toggle"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3">
          <Link href="/tournois" onClick={() => setMenuOpen(false)}>
            <div className="orbitron text-sm font-medium text-foreground py-2 hover:neon-text transition-colors">
              TOURNOIS
            </div>
          </Link>
          {currentUser ? (
            <>
              {isAdmin && (
                <Link href="/admin" onClick={() => setMenuOpen(false)}>
                  <div className="orbitron text-sm font-medium text-[hsl(40,100%,60%)] py-2">
                    PANNEAU ADMIN
                  </div>
                </Link>
              )}
              <Link href="/tableau-de-bord" onClick={() => setMenuOpen(false)}>
                <div className="orbitron text-sm font-medium text-foreground py-2 hover:neon-text transition-colors">
                  TABLEAU DE BORD
                </div>
              </Link>
              <Link href="/profil" onClick={() => setMenuOpen(false)}>
                <div className="flex items-center gap-2 py-2">
                  {avatar ? (
                    <img src={avatar} alt={displayName} className="h-5 w-5 rounded-full" />
                  ) : (
                    <User className="h-4 w-4 neon-text" />
                  )}
                  <span className="text-sm text-foreground">{displayName}</span>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                data-testid="button-mobile-logout"
                className="flex items-center gap-2 text-destructive orbitron text-sm py-2"
              >
                <LogOut className="h-4 w-4" />
                DÉCONNEXION
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link href="/connexion" onClick={() => setMenuOpen(false)}>
                <button className="w-full neon-btn-outline px-4 py-2 rounded-md text-sm orbitron">CONNEXION</button>
              </Link>
              <Link href="/inscription" onClick={() => setMenuOpen(false)}>
                <button className="w-full neon-btn px-4 py-2 rounded-md text-sm orbitron">INSCRIPTION</button>
              </Link>
            </div>
          )}
          <div className="pt-2 border-t border-border">
            <p className="text-muted-foreground text-xs">{siteConfig.phone}</p>
          </div>
        </div>
      )}
    </nav>
  );
}
