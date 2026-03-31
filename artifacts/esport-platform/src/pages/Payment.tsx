import { useParams, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { tournaments } from "@/data/tournaments";
import { Phone, Camera, CheckCircle2, AlertCircle, ArrowLeft, Copy, Trophy } from "lucide-react";
import { useState } from "react";

export default function Payment() {
  const params = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState(false);

  const tournament = tournaments.find((t) => t.id === params.id);
  const PAYMENT_NUMBER = "+261 34 12 345 67";

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-16">
        <div className="text-center game-card neon-border rounded-2xl p-8 max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="orbitron text-xl font-bold mb-3 text-foreground">LOGIN REQUIRED</h2>
          <p className="text-muted-foreground text-sm mb-6">You must be logged in to access the payment page.</p>
          <button
            onClick={() => setLocation("/login")}
            className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold"
          >
            SIGN IN
          </button>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-16">
        <div className="text-center game-card neon-border rounded-2xl p-8 max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h2 className="orbitron text-xl font-bold mb-3 text-foreground">TOURNAMENT NOT FOUND</h2>
          <button
            onClick={() => setLocation("/tournaments")}
            className="neon-btn px-6 py-3 rounded-lg orbitron text-sm font-bold"
          >
            VIEW TOURNAMENTS
          </button>
        </div>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(PAYMENT_NUMBER).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => setLocation("/tournaments")}
          data-testid="button-back"
          className="flex items-center gap-2 text-muted-foreground hover:neon-text transition-colors mb-8 orbitron text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK TO TOURNAMENTS
        </button>

        <div className="game-card neon-border rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-[hsl(142,76%,45%,0.15)] to-[hsl(195,100%,50%,0.08)] p-6 border-b border-border">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="h-6 w-6 neon-text" />
              <span className="orbitron text-xs text-muted-foreground tracking-widest">PAYMENT REQUIRED</span>
            </div>
            <h1 className="orbitron text-2xl font-black text-foreground">
              {tournament.name}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Prize Pool: <span className="neon-text font-bold">{tournament.prizePool}</span></p>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-[hsl(142,76%,45%,0.06)] border border-[hsl(142,76%,45%,0.3)] rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Phone className="h-5 w-5 neon-text" />
                <h2 className="orbitron font-bold text-foreground">PAYMENT NUMBER</h2>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1 tracking-widest">MOBILE MONEY / ORANGE MONEY</p>
                  <p
                    data-testid="text-payment-number"
                    className="orbitron text-2xl font-black neon-text"
                  >
                    {PAYMENT_NUMBER}
                  </p>
                </div>
                <button
                  onClick={handleCopy}
                  data-testid="button-copy-number"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[hsl(142,76%,45%,0.4)] hover:bg-[hsl(142,76%,45%,0.1)] transition-colors orbitron text-xs neon-text"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      COPIED!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      COPY
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="orbitron font-bold text-foreground flex items-center gap-2">
                <Camera className="h-5 w-5 neon-text-blue" />
                PAYMENT INSTRUCTIONS
              </h2>

              <div className="space-y-3">
                {[
                  {
                    step: "01",
                    text: "Send the tournament registration fee to the Mobile Money or Orange Money number above.",
                  },
                  {
                    step: "02",
                    text: "Take a clear screenshot of the payment confirmation showing the transaction ID and amount.",
                  },
                  {
                    step: "03",
                    text: "Send the screenshot to our admin via WhatsApp or Telegram at the same number for validation.",
                  },
                  {
                    step: "04",
                    text: "Your registration status will be updated to CONFIRMED within 24 hours after payment validation.",
                  },
                ].map(({ step, text }) => (
                  <div
                    key={step}
                    className="flex gap-4 p-4 rounded-xl bg-card border border-border"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.3)] flex items-center justify-center">
                      <span className="orbitron text-xs font-black neon-text">{step}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[hsl(40,100%,60%,0.06)] border border-[hsl(40,100%,60%,0.25)] rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-[hsl(40,100%,60%)] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="orbitron text-xs font-bold text-[hsl(40,100%,60%)] mb-1">IMPORTANT NOTE</p>
                  <p className="text-sm text-muted-foreground">
                    Your registration is <span className="text-foreground font-medium">PENDING</span> until payment is confirmed.
                    Do not send the screenshot to any other number. Only official admins will contact you.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => setLocation("/dashboard")}
                data-testid="button-view-dashboard"
                className="neon-btn-outline py-3 rounded-lg orbitron text-sm font-bold"
              >
                MY DASHBOARD
              </button>
              <button
                onClick={() => setLocation("/tournaments")}
                data-testid="button-more-tournaments"
                className="neon-btn py-3 rounded-lg orbitron text-sm font-bold"
              >
                MORE TOURNAMENTS
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
