import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Trophy, User, LogOut, Gamepad2, Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { currentUser, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setLocation("/");
    setMenuOpen(false);
  };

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
            <span className="orbitron font-bold text-lg neon-text tracking-wide hidden sm:block">
              ESPORT
            </span>
            <span className="orbitron font-bold text-lg text-foreground tracking-wide hidden sm:block">
              PLATFORM
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/tournaments"
              className={`orbitron text-sm font-medium tracking-wide transition-colors hover:neon-text ${
                location === "/tournaments" ? "neon-text" : "text-muted-foreground"
              }`}
            >
              TOURNAMENTS
            </Link>
            {currentUser ? (
              <>
                <Link
                  href="/dashboard"
                  className={`orbitron text-sm font-medium tracking-wide transition-colors hover:neon-text ${
                    location === "/dashboard" ? "neon-text" : "text-muted-foreground"
                  }`}
                >
                  DASHBOARD
                </Link>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-card border border-border">
                    <User className="h-4 w-4 neon-text" />
                    <span className="text-sm font-medium text-foreground">{currentUser.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    data-testid="button-logout"
                    className="p-2 rounded-md text-muted-foreground hover:text-destructive transition-colors hover:bg-card"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login">
                  <button
                    data-testid="link-login"
                    className="neon-btn-outline px-4 py-2 rounded-md text-sm"
                  >
                    LOGIN
                  </button>
                </Link>
                <Link href="/register">
                  <button
                    data-testid="link-register"
                    className="neon-btn px-4 py-2 rounded-md text-sm"
                  >
                    REGISTER
                  </button>
                </Link>
              </div>
            )}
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
          <Link href="/tournaments" onClick={() => setMenuOpen(false)}>
            <div className="orbitron text-sm font-medium text-foreground py-2 hover:neon-text transition-colors">
              TOURNAMENTS
            </div>
          </Link>
          {currentUser ? (
            <>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                <div className="orbitron text-sm font-medium text-foreground py-2 hover:neon-text transition-colors">
                  DASHBOARD
                </div>
              </Link>
              <div className="flex items-center gap-2 py-2">
                <User className="h-4 w-4 neon-text" />
                <span className="text-sm text-foreground">{currentUser.name}</span>
              </div>
              <button
                onClick={handleLogout}
                data-testid="button-mobile-logout"
                className="flex items-center gap-2 text-destructive orbitron text-sm py-2"
              >
                <LogOut className="h-4 w-4" />
                LOGOUT
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <button className="w-full neon-btn-outline px-4 py-2 rounded-md text-sm orbitron">
                  LOGIN
                </button>
              </Link>
              <Link href="/register" onClick={() => setMenuOpen(false)}>
                <button className="w-full neon-btn px-4 py-2 rounded-md text-sm orbitron">
                  REGISTER
                </button>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
