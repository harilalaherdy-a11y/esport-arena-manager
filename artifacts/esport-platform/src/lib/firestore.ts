import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  Timestamp,
  addDoc,
} from "firebase/firestore";
import { db } from "@/config/firebase";

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  photoURL?: string;
  isAdmin: boolean;
  createdAt: Timestamp | null;
  joinedTournaments: string[];
}

export interface Tournament {
  id: string;
  title: string;
  game: string;
  prizePool: number;
  maxPlayers: number;
  currentPlayers: number;
  status: "open" | "closed" | "finished";
  date: string;
  description: string;
  platform: string;
  tag: string;
  createdAt: Timestamp | null;
}

export interface Registration {
  id: string;
  userId: string;
  username: string;
  email: string;
  tournamentId: string;
  tournamentTitle: string;
  status: "pending" | "confirmed" | "rejected";
  paymentScreenshotUrl?: string;
  createdAt: Timestamp | null;
}

function getDb() {
  if (!db) throw new Error("Firebase non configuré");
  return db;
}

export async function createUserProfile(
  uid: string,
  data: Omit<UserProfile, "uid" | "isAdmin" | "joinedTournaments">
): Promise<void> {
  const database = getDb();
  const ref = doc(database, "users", uid);
  await setDoc(ref, {
    uid,
    username: data.username,
    email: data.email,
    photoURL: data.photoURL || null,
    isAdmin: data.email === "admin@esport.com",
    createdAt: serverTimestamp(),
    joinedTournaments: [],
  });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const database = getDb();
  const ref = doc(database, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const database = getDb();
  const snap = await getDocs(collection(database, "users"));
  return snap.docs.map((d) => d.data() as UserProfile);
}

export function subscribeTournaments(
  callback: (tournaments: Tournament[]) => void
): () => void {
  const database = getDb();
  const q = query(
    collection(database, "tournaments"),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    const list: Tournament[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Tournament, "id">),
    }));
    callback(list);
  });
}

export async function createTournament(
  data: Omit<Tournament, "id" | "currentPlayers" | "createdAt">
): Promise<string> {
  const database = getDb();
  const ref = await addDoc(collection(database, "tournaments"), {
    ...data,
    currentPlayers: 0,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTournament(
  id: string,
  data: Partial<Omit<Tournament, "id">>
): Promise<void> {
  const database = getDb();
  await updateDoc(doc(database, "tournaments", id), data);
}

export async function deleteTournament(id: string): Promise<void> {
  const database = getDb();
  await deleteDoc(doc(database, "tournaments", id));
}

export function subscribeRegistrations(
  callback: (regs: Registration[]) => void,
  userId?: string
): () => void {
  const database = getDb();
  const c = collection(database, "registrations");
  const q = userId
    ? query(c, where("userId", "==", userId), orderBy("createdAt", "desc"))
    : query(c, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const list: Registration[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Registration, "id">),
    }));
    callback(list);
  });
}

export async function joinTournament(
  userId: string,
  username: string,
  email: string,
  tournament: Tournament
): Promise<{ success: boolean; error?: string }> {
  const database = getDb();
  const regId = `${userId}_${tournament.id}`;
  const regRef = doc(database, "registrations", regId);
  const existing = await getDoc(regRef);
  if (existing.exists()) {
    return { success: false, error: "Vous avez déjà rejoint ce tournoi" };
  }
  if (tournament.currentPlayers >= tournament.maxPlayers) {
    return { success: false, error: "Ce tournoi est complet" };
  }
  await setDoc(regRef, {
    userId,
    username,
    email,
    tournamentId: tournament.id,
    tournamentTitle: tournament.title,
    status: "pending",
    paymentScreenshotUrl: "",
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(database, "tournaments", tournament.id), {
    currentPlayers: tournament.currentPlayers + 1,
  });
  await updateDoc(doc(database, "users", userId), {
    joinedTournaments: [...([] as string[]), tournament.id],
  });
  return { success: true };
}

export async function updateRegistrationStatus(
  registrationId: string,
  status: "confirmed" | "rejected"
): Promise<void> {
  const database = getDb();
  await updateDoc(doc(database, "registrations", registrationId), { status });
}

export async function updatePaymentScreenshot(
  registrationId: string,
  url: string
): Promise<void> {
  const database = getDb();
  await updateDoc(doc(database, "registrations", registrationId), {
    paymentScreenshotUrl: url,
  });
}

export async function getAllRegistrations(): Promise<Registration[]> {
  const database = getDb();
  const snap = await getDocs(
    query(collection(database, "registrations"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Registration, "id">),
  }));
}

export async function getLeaderboard(): Promise<
  { uid: string; username: string; confirmed: number }[]
> {
  const database = getDb();
  const snap = await getDocs(
    query(
      collection(database, "registrations"),
      where("status", "==", "confirmed")
    )
  );
  const counts: Record<string, { username: string; confirmed: number }> = {};
  snap.docs.forEach((d) => {
    const data = d.data() as Registration;
    if (!counts[data.userId]) {
      counts[data.userId] = { username: data.username, confirmed: 0 };
    }
    counts[data.userId].confirmed += 1;
  });
  return Object.entries(counts)
    .map(([uid, val]) => ({ uid, ...val }))
    .sort((a, b) => b.confirmed - a.confirmed);
}

export function formatAriary(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/\s/g, " ") + " Ar";
}
