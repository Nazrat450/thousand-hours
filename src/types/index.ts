export interface User {
  id: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface Skill {
  id: string;
  name: string;
  icon: string;
  totalHours: number;
  createdAt: FirebaseTimestamp;
  updatedAt: FirebaseTimestamp;
}

export interface Session {
  id: string;
  durationMinutes: number;
  completedAt: FirebaseTimestamp;
  photoStoragePath?: string;
  levelAtCompletion?: number;
}

export type FirebaseTimestamp = { seconds: number; nanoseconds: number };

export interface SkillDocument {
  name: string;
  icon: string;
  totalHours: number;
  createdAt: FirebaseTimestamp;
  updatedAt: FirebaseTimestamp;
}

export interface SessionDocument {
  durationMinutes: number;
  completedAt: FirebaseTimestamp;
  photoStoragePath?: string;
  levelAtCompletion?: number;
}
