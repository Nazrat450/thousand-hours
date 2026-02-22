import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  getDoc,
  getDocs,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';
import type { Skill, SkillDocument, FirebaseTimestamp } from '../types';

function toTimestamp(v: unknown): FirebaseTimestamp {
  if (v && typeof v === 'object' && 'seconds' in v) {
    const t = v as { seconds: number; nanoseconds: number };
    return { seconds: t.seconds, nanoseconds: t.nanoseconds ?? 0 };
  }
  return { seconds: 0, nanoseconds: 0 };
}

function toSkill(
  id: string,
  data: { name: string; icon: string; totalHours?: number; createdAt?: unknown; updatedAt?: unknown }
): Skill {
  return {
    id,
    name: data.name,
    icon: data.icon,
    totalHours: data.totalHours ?? 0,
    createdAt: toTimestamp(data.createdAt),
    updatedAt: toTimestamp(data.updatedAt),
  };
}

export function useSkills() {
  const { user } = useAuth();

  const skillsRef = user
    ? collection(db, 'users', user.id, 'skills')
    : null;

  const subscribe = (onUpdate: (skills: Skill[]) => void) => {
    if (!skillsRef) return () => {};
    const q = query(skillsRef, orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const skills = snapshot.docs.map((d) =>
        toSkill(d.id, d.data() as { name: string; icon: string; totalHours?: number; createdAt?: unknown; updatedAt?: unknown })
      );
      onUpdate(skills);
    });
  };

  const create = async (data: { name: string; icon: string }) => {
    if (!user) throw new Error('Not authenticated');
    const now = Timestamp.now();
    const docData = {
      name: data.name,
      icon: data.icon,
      totalHours: 0,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await addDoc(collection(db, 'users', user.id, 'skills'), docData);
    return ref.id;
  };

  const update = async (
    skillId: string,
    data: Partial<Pick<SkillDocument, 'name' | 'icon'>>
  ) => {
    if (!user) throw new Error('Not authenticated');
    const ref = doc(db, 'users', user.id, 'skills', skillId);
    await updateDoc(ref, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  };

  const remove = async (skillId: string) => {
    if (!user) throw new Error('Not authenticated');
    const ref = doc(db, 'users', user.id, 'skills', skillId);
    await deleteDoc(ref);
  };

  const getSkill = async (skillId: string): Promise<Skill | null> => {
    if (!user) return null;
    const ref = doc(db, 'users', user.id, 'skills', skillId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as { name: string; icon: string; totalHours?: number; createdAt?: unknown; updatedAt?: unknown } | undefined;
    return toSkill(snap.id, data ?? { name: '', icon: 'drawing' });
  };

  /** Deletes all skills and their session subcollections (wipe account data). */
  const wipeAllSkills = async (): Promise<void> => {
    if (!user) throw new Error('Not authenticated');
    const skillsSnap = await getDocs(collection(db, 'users', user.id, 'skills'));
    for (const skillDoc of skillsSnap.docs) {
      const sessionsRef = collection(db, 'users', user.id, 'skills', skillDoc.id, 'sessions');
      const sessionsSnap = await getDocs(sessionsRef);
      for (const sessionDoc of sessionsSnap.docs) {
        await deleteDoc(doc(db, 'users', user.id, 'skills', skillDoc.id, 'sessions', sessionDoc.id));
      }
      await deleteDoc(doc(db, 'users', user.id, 'skills', skillDoc.id));
    }
  };

  return { subscribe, create, update, remove, getSkill, wipeAllSkills, userId: user?.id ?? null };
}
