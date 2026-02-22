import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  Timestamp,
  runTransaction,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';
import { hoursToLevel } from '../services/levelUtils';
import type { Session, FirebaseTimestamp } from '../types';

function toTimestamp(v: unknown): FirebaseTimestamp {
  if (v && typeof v === 'object' && 'seconds' in v) {
    const t = v as { seconds: number; nanoseconds: number };
    return { seconds: t.seconds, nanoseconds: t.nanoseconds ?? 0 };
  }
  return { seconds: 0, nanoseconds: 0 };
}

function toSession(
  id: string,
  data: {
    durationMinutes: number;
    completedAt: unknown;
    photoStoragePath?: string;
    levelAtCompletion?: number;
  }
): Session {
  return {
    id,
    durationMinutes: data.durationMinutes,
    completedAt: toTimestamp(data.completedAt),
    photoStoragePath: data.photoStoragePath,
    levelAtCompletion: data.levelAtCompletion,
  };
}

export function useSessions() {
  const { user } = useAuth();

  const completeSession = async (
    skillId: string,
    durationMinutes: number,
    photoStoragePath?: string
  ): Promise<string> => {
    if (!user) throw new Error('Not authenticated');
    if (durationMinutes <= 0) throw new Error('Session duration must be positive');

    const skillRef = doc(db, 'users', user.id, 'skills', skillId);
    const sessionsRef = collection(db, 'users', user.id, 'skills', skillId, 'sessions');

    const sessionId = await runTransaction(db, async (transaction) => {
      const skillSnap = await transaction.get(skillRef);
      if (!skillSnap.exists()) throw new Error('Skill not found');
      const currentTotalHours = (skillSnap.data()?.totalHours as number) ?? 0;
      const addedHours = durationMinutes / 60;
      const newTotalHours = currentTotalHours + addedHours;
      const levelAtCompletion = hoursToLevel(newTotalHours);

      transaction.update(skillRef, {
        totalHours: newTotalHours,
        updatedAt: Timestamp.now(),
      });

      const sessionData = {
        durationMinutes,
        completedAt: Timestamp.now(),
        levelAtCompletion,
        ...(photoStoragePath != null && { photoStoragePath }),
      };
      const newSessionRef = doc(sessionsRef);
      transaction.set(newSessionRef, sessionData);
      return newSessionRef.id;
    });

    return sessionId;
  };

  const subscribe = (
    skillId: string,
    onUpdate: (sessions: Session[]) => void
  ): (() => void) => {
    if (!user) return () => {};
    const sessionsRef = collection(db, 'users', user.id, 'skills', skillId, 'sessions');
    const q = query(sessionsRef, orderBy('completedAt', 'desc'), limit(100));
    return onSnapshot(q, (snapshot) => {
      const sessions = snapshot.docs.map((d) =>
        toSession(d.id, d.data() as Parameters<typeof toSession>[1])
      );
      onUpdate(sessions);
    });
  };

  const getSessionDocRef = (skillId: string, sessionId: string) => {
    if (!user) return null;
    return doc(db, 'users', user.id, 'skills', skillId, 'sessions', sessionId);
  };

  return { completeSession, subscribe, getSessionDocRef, userId: user?.id ?? null };
}
