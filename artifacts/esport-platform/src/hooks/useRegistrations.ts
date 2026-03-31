import { useEffect, useState } from "react";
import { subscribeRegistrations, Registration } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/config/firebase";

export function useUserRegistrations(userId: string | null) {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !isFirebaseConfigured()) {
      setRegistrations([]);
      setLoading(false);
      return;
    }
    try {
      const unsub = subscribeRegistrations((list) => {
        setRegistrations(list);
        setLoading(false);
      }, userId);
      return unsub;
    } catch {
      setLoading(false);
    }
  }, [userId]);

  const hasJoined = (tournamentId: string) =>
    registrations.some((r) => r.tournamentId === tournamentId);

  return { registrations, loading, hasJoined };
}

export function useAllRegistrations() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      const unsub = subscribeRegistrations((list) => {
        setRegistrations(list);
        setLoading(false);
      });
      return unsub;
    } catch {
      setLoading(false);
    }
  }, []);

  return { registrations, loading };
}
