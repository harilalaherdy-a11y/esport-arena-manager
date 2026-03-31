import { AlertCircle, ExternalLink } from "lucide-react";
import { isFirebaseConfigured } from "@/config/firebase";

export function FirebaseSetupBanner() {
  if (isFirebaseConfigured()) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[hsl(40,100%,60%,0.95)] border-t border-[hsl(40,100%,60%)] px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-black flex-shrink-0" />
          <div>
            <p className="text-black text-xs font-bold orbitron">MODE DÉMO — FIREBASE NON CONFIGURÉ</p>
            <p className="text-black/80 text-xs">
              Les données sont en lecture seule. Ajoutez vos clés Firebase pour activer l'authentification et la base de données.
            </p>
          </div>
        </div>
        <a
          href="https://console.firebase.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 bg-black/20 hover:bg-black/30 text-black px-3 py-1.5 rounded-lg orbitron text-xs font-bold transition-colors flex-shrink-0"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          CONSOLE FIREBASE
        </a>
      </div>
    </div>
  );
}
