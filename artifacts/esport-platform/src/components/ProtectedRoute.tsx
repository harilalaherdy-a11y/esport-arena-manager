import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Gamepad2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly = false }: ProtectedRouteProps) {
  const { currentUser, loading, isAdmin, configured } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !currentUser && configured) {
      setLocation("/connexion");
    }
    if (!loading && adminOnly && !isAdmin) {
      setLocation("/");
    }
  }, [loading, currentUser, isAdmin, adminOnly, configured, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Gamepad2 className="h-12 w-12 neon-text mx-auto mb-4 animate-pulse" />
          <p className="orbitron text-sm text-muted-foreground">CHARGEMENT...</p>
        </div>
      </div>
    );
  }

  if (!configured) return <>{children}</>;
  if (!currentUser) return null;
  if (adminOnly && !isAdmin) return null;

  return <>{children}</>;
}
