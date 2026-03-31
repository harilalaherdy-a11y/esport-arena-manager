import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import { useTournaments } from "@/hooks/useTournaments";
import { useAllRegistrations } from "@/hooks/useRegistrations";
import {
  createTournament,
  deleteTournament,
  updateTournament,
  updateRegistrationStatus,
  getAllUsers,
  UserProfile,
  formatAriary,
} from "@/lib/firestore";
import { isFirebaseConfigured } from "@/config/firebase";
import { Footer } from "@/components/Footer";
import {
  ShieldCheck,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Users,
  Trophy,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

type AdminTab = "tournaments" | "registrations" | "users";

const GAMES = ["Free Fire", "PUBG Mobile", "FC Mobile", "Mobile Legends", "Clash of Clans"];
const TAGS = ["POPULAIRE", "EN VEDETTE", "NOUVEAU"];

export default function Admin() {
  const { currentUser, isAdmin, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { tournaments } = useTournaments();
  const { registrations } = useAllRegistrations();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [tab, setTab] = useState<AdminTab>("tournaments");
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState({
    title: "",
    game: "Free Fire",
    prizePool: "",
    maxPlayers: "",
    date: "",
    description: "",
    platform: "Android & iOS",
    tag: "NOUVEAU",
    status: "open" as "open" | "closed",
  });

  useEffect(() => {
    if (!loading && (!currentUser || !isAdmin)) {
      setLocation("/");
    }
  }, [loading, currentUser, isAdmin, setLocation]);

  useEffect(() => {
    if (tab === "users" && isFirebaseConfigured()) {
      getAllUsers().then(setUsers).catch(() => {});
    }
  }, [tab]);

  const notify = (type: "success" | "error", text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.prizePool || !form.maxPlayers || !form.date || !form.description) {
      notify("error", "Veuillez remplir tous les champs");
      return;
    }
    if (!isFirebaseConfigured()) {
      notify("error", "Mode démo — Firebase requis pour créer un tournoi");
      return;
    }
    setCreating(true);
    try {
      await createTournament({
        title: form.title,
        game: form.game,
        prizePool: parseInt(form.prizePool),
        maxPlayers: parseInt(form.maxPlayers),
        date: form.date,
        description: form.description,
        platform: form.platform,
        tag: form.tag,
        status: form.status,
      });
      setForm({ title: "", game: "Free Fire", prizePool: "", maxPlayers: "", date: "", description: "", platform: "Android & iOS", tag: "NOUVEAU", status: "open" });
      setShowForm(false);
      notify("success", "Tournoi créé avec succès !");
    } catch {
      notify("error", "Erreur lors de la création");
    }
    setCreating(false);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Supprimer "${title}" ?`)) return;
    setActionId(id);
    try {
      await deleteTournament(id);
      notify("success", "Tournoi supprimé");
    } catch {
      notify("error", "Erreur lors de la suppression");
    }
    setActionId(null);
  };

  const handleToggleStatus = async (id: string, current: "open" | "closed") => {
    setActionId(id);
    try {
      await updateTournament(id, { status: current === "open" ? "closed" : "open" });
      notify("success", "Statut mis à jour");
    } catch {
      notify("error", "Erreur");
    }
    setActionId(null);
  };

  const handleRegistrationAction = async (regId: string, action: "confirmed" | "rejected") => {
    setActionId(regId);
    try {
      await updateRegistrationStatus(regId, action);
      notify("success", action === "confirmed" ? "Inscription confirmée !" : "Inscription rejetée");
    } catch {
      notify("error", "Erreur lors de la mise à jour");
    }
    setActionId(null);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Trophy className="h-12 w-12 neon-text animate-pulse" />
    </div>
  );

  if (!isAdmin) return null;

  const pendingCount = registrations.filter((r) => r.status === "pending").length;

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[hsl(40,100%,60%,0.4)] bg-[hsl(40,100%,60%,0.06)] mb-4">
                <ShieldCheck className="h-4 w-4 text-[hsl(40,100%,60%)]" />
                <span className="orbitron text-xs font-medium text-[hsl(40,100%,60%)] tracking-widest">PANNEAU ADMINISTRATEUR</span>
              </div>
              <h1 className="orbitron text-4xl font-black text-foreground">ADMIN <span className="neon-text">DASHBOARD</span></h1>
            </div>
          </div>

          {notification && (
            <div className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-xl border orbitron text-sm font-bold shadow-lg ${
              notification.type === "success"
                ? "bg-[hsl(142,76%,45%,0.15)] border-[hsl(142,76%,45%,0.4)] neon-text"
                : "bg-[hsl(0,72%,51%,0.15)] border-[hsl(0,72%,51%,0.4)] text-destructive"
            }`}>
              {notification.text}
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "TOURNOIS", value: tournaments.length, icon: Trophy, color: "neon-text" },
              { label: "INSCRIPTIONS", value: registrations.length, icon: Users, color: "neon-text-blue" },
              { label: "EN ATTENTE", value: pendingCount, icon: Clock, color: "text-[hsl(40,100%,60%)]" },
            ].map((s) => (
              <div key={s.label} className="game-card rounded-xl p-5 text-center border border-border">
                <s.icon className={`h-7 w-7 ${s.color} mx-auto mb-2`} />
                <div className={`orbitron text-3xl font-black ${s.color} mb-1`}>{s.value}</div>
                <div className="text-muted-foreground text-xs tracking-widest">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="flex border-b border-border mb-8 gap-1">
            {(["tournaments", "registrations", "users"] as AdminTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-3 orbitron text-sm font-bold transition-colors rounded-t-lg ${
                  tab === t
                    ? "neon-text border-b-2 border-[hsl(142,76%,45%)] bg-[hsl(142,76%,45%,0.05)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "tournaments" ? "TOURNOIS" : t === "registrations" ? `INSCRIPTIONS${pendingCount > 0 ? ` (${pendingCount})` : ""}` : "JOUEURS"}
              </button>
            ))}
          </div>

          {tab === "tournaments" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="orbitron font-bold text-foreground">GESTION DES TOURNOIS</h2>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="neon-btn px-4 py-2 rounded-lg orbitron text-sm font-bold flex items-center gap-2"
                >
                  {showForm ? <ChevronUp className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  {showForm ? "FERMER" : "NOUVEAU TOURNOI"}
                </button>
              </div>

              {showForm && (
                <div className="game-card neon-border rounded-2xl p-6">
                  <h3 className="orbitron font-bold text-foreground mb-5">CRÉER UN TOURNOI</h3>
                  <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "TITRE", key: "title", placeholder: "ex: Free Fire Grand Cup" },
                      { label: "DATE", key: "date", placeholder: "ex: 15 mai 2026" },
                      { label: "CAGNOTTE (Ar)", key: "prizePool", placeholder: "ex: 100000", type: "number" },
                      { label: "MAX JOUEURS", key: "maxPlayers", placeholder: "ex: 64", type: "number" },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">{field.label}</label>
                        <input
                          type={field.type || "text"}
                          value={(form as Record<string, string>)[field.key]}
                          onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="w-full px-4 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] text-sm"
                        />
                      </div>
                    ))}
                    <div>
                      <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">JEU</label>
                      <select
                        value={form.game}
                        onChange={(e) => setForm({ ...form, game: e.target.value })}
                        className="w-full px-4 py-3 bg-card border border-input rounded-lg text-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] text-sm"
                      >
                        {GAMES.map((g) => <option key={g}>{g}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">ÉTIQUETTE</label>
                      <select
                        value={form.tag}
                        onChange={(e) => setForm({ ...form, tag: e.target.value })}
                        className="w-full px-4 py-3 bg-card border border-input rounded-lg text-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] text-sm"
                      >
                        {TAGS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="orbitron text-xs font-medium text-muted-foreground tracking-widest mb-2 block">DESCRIPTION</label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Description du tournoi..."
                        rows={3}
                        className="w-full px-4 py-3 bg-card border border-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[hsl(142,76%,45%)] text-sm resize-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={creating}
                        className="neon-btn px-8 py-3 rounded-lg orbitron text-sm font-bold disabled:opacity-50"
                      >
                        {creating ? "CRÉATION EN COURS..." : "CRÉER LE TOURNOI"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="space-y-3">
                {tournaments.map((t) => (
                  <div key={t.id} className="game-card rounded-xl p-5 border border-border flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="orbitron font-bold text-foreground">{t.title}</span>
                        <span className={`orbitron text-xs px-2 py-0.5 rounded-full border ${
                          t.status === "open"
                            ? "neon-text border-[hsl(142,76%,45%,0.4)] bg-[hsl(142,76%,45%,0.08)]"
                            : "text-muted-foreground border-border bg-card"
                        }`}>
                          {t.status === "open" ? "OUVERT" : "FERMÉ"}
                        </span>
                      </div>
                      <p className="text-muted-foreground text-xs">{t.game} • {formatAriary(t.prizePool)} • {t.currentPlayers}/{t.maxPlayers} joueurs • {t.date}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleStatus(t.id, t.status as "open" | "closed")}
                        disabled={actionId === t.id}
                        className="px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors orbitron text-xs disabled:opacity-50"
                      >
                        {t.status === "open" ? "FERMER" : "OUVRIR"}
                      </button>
                      <button
                        onClick={() => handleDelete(t.id, t.title)}
                        disabled={actionId === t.id}
                        className="p-2 rounded-lg text-muted-foreground hover:text-destructive transition-colors hover:bg-[hsl(0,72%,51%,0.1)] disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "registrations" && (
            <div className="space-y-4">
              <h2 className="orbitron font-bold text-foreground">GESTION DES INSCRIPTIONS</h2>
              {registrations.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p className="orbitron text-sm">AUCUNE INSCRIPTION</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {registrations.map((r) => (
                    <div key={r.id} className="game-card rounded-xl p-5 border border-border">
                      <div className="flex items-start justify-between gap-4 flex-wrap">
                        <div>
                          <div className="flex items-center gap-3 mb-1 flex-wrap">
                            <span className="orbitron font-bold text-foreground text-sm">{r.username}</span>
                            <span className="text-muted-foreground text-xs">{r.email}</span>
                          </div>
                          <p className="text-muted-foreground text-xs mb-2">
                            Tournoi : <span className="text-foreground">{r.tournamentTitle}</span> •{" "}
                            {r.createdAt ? new Date(r.createdAt.toDate()).toLocaleDateString("fr-FR") : "—"}
                          </p>
                          {r.paymentScreenshotUrl && (
                            <a
                              href={r.paymentScreenshotUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs neon-text hover:underline"
                            >
                              → Voir le reçu de paiement
                            </a>
                          )}
                          {!r.paymentScreenshotUrl && (
                            <p className="text-xs text-[hsl(40,100%,60%)] flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> Reçu de paiement non soumis
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {r.status === "pending" ? (
                            <>
                              <button
                                onClick={() => handleRegistrationAction(r.id, "confirmed")}
                                disabled={actionId === r.id}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[hsl(142,76%,45%,0.1)] border border-[hsl(142,76%,45%,0.4)] neon-text orbitron text-xs font-bold hover:bg-[hsl(142,76%,45%,0.2)] transition-colors disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> CONFIRMER
                              </button>
                              <button
                                onClick={() => handleRegistrationAction(r.id, "rejected")}
                                disabled={actionId === r.id}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[hsl(0,72%,51%,0.08)] border border-[hsl(0,72%,51%,0.3)] text-destructive orbitron text-xs font-bold hover:bg-[hsl(0,72%,51%,0.15)] transition-colors disabled:opacity-50"
                              >
                                <XCircle className="h-3.5 w-3.5" /> REJETER
                              </button>
                            </>
                          ) : (
                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border orbitron text-xs font-bold ${
                              r.status === "confirmed"
                                ? "bg-[hsl(142,76%,45%,0.1)] border-[hsl(142,76%,45%,0.3)] neon-text"
                                : "bg-[hsl(0,72%,51%,0.08)] border-[hsl(0,72%,51%,0.3)] text-destructive"
                            }`}>
                              {r.status === "confirmed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                              {r.status === "confirmed" ? "CONFIRMÉ" : "REJETÉ"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "users" && (
            <div className="space-y-4">
              <h2 className="orbitron font-bold text-foreground">LISTE DES JOUEURS ({users.length})</h2>
              {users.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p className="orbitron text-sm">AUCUN JOUEUR</p>
                </div>
              ) : (
                <div className="game-card neon-border rounded-2xl overflow-hidden">
                  <div className="divide-y divide-border">
                    {users.map((u) => (
                      <div key={u.uid} className="px-6 py-4 flex items-center justify-between hover:bg-card/50 transition-colors">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="orbitron font-bold text-foreground text-sm">{u.username}</span>
                            {u.isAdmin && (
                              <span className="orbitron text-xs px-2 py-0.5 rounded-full border border-[hsl(40,100%,60%,0.4)] text-[hsl(40,100%,60%)]">ADMIN</span>
                            )}
                          </div>
                          <p className="text-muted-foreground text-xs">{u.email}</p>
                        </div>
                        <div className="text-right">
                          <p className="orbitron text-xs neon-text font-bold">{u.joinedTournaments?.length || 0} tournoi{(u.joinedTournaments?.length || 0) !== 1 ? "s" : ""}</p>
                          <p className="text-muted-foreground text-xs">
                            {u.createdAt ? new Date(u.createdAt.toDate()).toLocaleDateString("fr-FR") : "—"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
