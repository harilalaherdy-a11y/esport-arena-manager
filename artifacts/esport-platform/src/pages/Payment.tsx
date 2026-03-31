import { useParams, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { useTournaments } from "@/hooks/useTournaments";
import { useUserRegistrations } from "@/hooks/useRegistrations";
import { updatePaymentScreenshot, formatAriary } from "@/lib/firestore";
import { Phone, Camera, CheckCircle2, AlertCircle, ArrowLeft, Copy, Trophy, Upload, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/config/site";
import { isFirebaseConfigured } from "@/config/firebase";

export default function Payment() {
  const params = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { tournaments } = useTournaments();
  const { registrations } = useUserRegistrations(currentUser?.uid || null);
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const tournament = tournaments.find((t) => t.id === params.id);
  const registration = registrations.find((r) => r.tournamentId === params.id);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 pt-16">
          <div className="text-center game-card neon-border rounded-2xl p-8 max-w-md">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="orbitron text-xl font-bold mb-3 text-foreground">CONNEXION REQUISE</h2>
            <button onClick={() => setLocation("/connexion")} className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold">
              SE CONNECTER
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 pt-16">
          <div className="text-center game-card neon-border rounded-2xl p-8 max-w-md">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="orbitron text-xl font-bold mb-3 text-foreground">TOURNOI INTROUVABLE</h2>
            <button onClick={() => setLocation("/tournois")} className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold">
              VOIR LES TOURNOIS
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(siteConfig.paymentNumber).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSubmitScreenshot = async () => {
    if (!screenshotUrl.trim()) {
      setSubmitError("Veuillez entrer l'URL de votre capture d'écran");
      return;
    }
    if (!screenshotUrl.startsWith("http")) {
      setSubmitError("L'URL doit commencer par http:// ou https://");
      return;
    }
    if (!isFirebaseConfigured() || !registration) {
      setSubmitError("Mode démo — Firebase requis pour soumettre le reçu");
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      await updatePaymentScreenshot(registration.id, screenshotUrl.trim());
      setSubmitted(true);
    } catch {
      setSubmitError("Erreur lors de l'envoi. Réessayez.");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setLocation("/tournois")}
            className="flex items-center gap-2 text-muted-foreground hover:neon-text transition-colors mb-8 orbitron text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            RETOUR AUX TOURNOIS
          </button>

          <div className="game-card neon-border rounded-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[hsl(142,76%,45%,0.15)] to-[hsl(195,100%,50%,0.08)] p-6 border-b border-border">
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="h-6 w-6 neon-text" />
                <span className="orbitron text-xs text-muted-foreground tracking-widest">PAIEMENT REQUIS</span>
              </div>
              <h1 className="orbitron text-2xl font-black text-foreground">{tournament.title}</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Cagnotte : <span className="neon-text font-bold">{formatAriary(tournament.prizePool)}</span>
              </p>
              {registration && (
                <div className="mt-3">
                  {registration.status === "confirmed" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(142,76%,45%,0.15)] border border-[hsl(142,76%,45%,0.3)] orbitron text-xs neon-text">
                      <CheckCircle2 className="h-3.5 w-3.5" /> INSCRIPTION CONFIRMÉE
                    </span>
                  ) : registration.status === "rejected" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(0,72%,51%,0.1)] border border-[hsl(0,72%,51%,0.3)] orbitron text-xs text-destructive">
                      INSCRIPTION REJETÉE
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[hsl(40,100%,60%,0.1)] border border-[hsl(40,100%,60%,0.3)] orbitron text-xs text-[hsl(40,100%,60%)]">
                      EN ATTENTE DE VALIDATION
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-[hsl(142,76%,45%,0.06)] border border-[hsl(142,76%,45%,0.3)] rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Phone className="h-5 w-5 neon-text" />
                  <h2 className="orbitron font-bold text-foreground">NUMÉRO DE PAIEMENT</h2>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1 tracking-widest">MOBILE MONEY / ORANGE MONEY</p>
                    <p data-testid="text-payment-number" className="orbitron text-2xl font-black neon-text">
                      {siteConfig.paymentNumber}
                    </p>
                  </div>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[hsl(142,76%,45%,0.4)] hover:bg-[hsl(142,76%,45%,0.1)] transition-colors orbitron text-xs neon-text"
                  >
                    {copied ? <><CheckCircle2 className="h-4 w-4" />COPIÉ !</> : <><Copy className="h-4 w-4" />COPIER</>}
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="orbitron font-bold text-foreground flex items-center gap-2">
                  <Camera className="h-5 w-5 neon-text-blue" />
                  INSTRUCTIONS DE PAIEMENT
                </h2>
                {[
                  { step: "01", text: `Envoyez ${formatAriary(tournament.prizePool)} au numéro Mobile Money ci-dessus.` },
                  { step: "02", text: "Prenez une capture d'écran de la confirmation de paiement." },
                  { step: "03", text: "Uploadez la capture sur Imgur ou Google Drive et copiez le lien direct." },
                  { step: "04", text: "Collez le lien dans le champ ci-dessous et cliquez Envoyer." },
                ].map(({ step, text }) => (
                  <div key={step} className="flex gap-4 p-4 rounded-xl bg-card border border-border">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] flex items-center justify-center">
                      <span className="orbitron text-xs font-black neon-text">{step}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>

              {registration && !registration.paymentScreenshotUrl && !submitted && (
                <div className="space-y-3">
                  <h2 className="orbitron font-bold text-foreground flex items-center gap-2">
                    <Upload className="h-5 w-5 neon-text" />
                    ENVOYER LE REÇU
                  </h2>
                  <div className="flex gap-2">
                    <a
                      href="https://imgur.com/upload"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:neon-text transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Uploader sur Imgur
                    </a>
                  </div>
                  <input
                    type="url"
                    value={screenshotUrl}
                    onChange={(e) => setScreenshotUrl(e.target.value)}
                    placeholder="https://i.imgur.com/votre-image.jpg"
                    className="w-full px-4 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] focus:ring-1 focus:ring-[hsl(142,76%,45%,0.3)] transition-all text-sm"
                  />
                  {submitError && (
                    <p className="text-destructive text-sm">{submitError}</p>
                  )}
                  <button
                    onClick={handleSubmitScreenshot}
                    disabled={submitting}
                    className="w-full neon-btn py-3 rounded-lg orbitron text-sm font-bold disabled:opacity-50"
                  >
                    {submitting ? "ENVOI EN COURS..." : "ENVOYER LE REÇU DE PAIEMENT"}
                  </button>
                </div>
              )}

              {(submitted || registration?.paymentScreenshotUrl) && (
                <div className="bg-[hsl(142,76%,45%,0.08)] border border-[hsl(142,76%,45%,0.3)] rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 neon-text flex-shrink-0" />
                  <div>
                    <p className="orbitron text-sm font-bold neon-text">REÇU ENVOYÉ !</p>
                    <p className="text-muted-foreground text-xs">L'admin validera votre paiement sous 24h.</p>
                  </div>
                </div>
              )}

              <div className="bg-[hsl(40,100%,60%,0.06)] border border-[hsl(40,100%,60%,0.25)] rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-[hsl(40,100%,60%)] flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">
                    <span className="text-[hsl(40,100%,60%)] font-bold orbitron text-xs">IMPORTANT : </span>
                    N'envoyez votre reçu qu'à l'administrateur officiel. Seuls les admins du numéro{" "}
                    <span className="neon-text">{siteConfig.paymentNumber}</span> vous contacteront.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setLocation("/tableau-de-bord")}
                  className="neon-btn-outline py-3 rounded-lg orbitron text-sm font-bold"
                >
                  MON TABLEAU DE BORD
                </button>
                <button
                  onClick={() => setLocation("/tournois")}
                  className="neon-btn py-3 rounded-lg orbitron text-sm font-bold"
                >
                  PLUS DE TOURNOIS
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
