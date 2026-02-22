import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { storage, db } from './firebase';

export function getSessionPhotoStoragePath(
  userId: string,
  skillId: string,
  sessionId: string,
  extension = 'jpg'
): string {
  return `users/${userId}/skills/${skillId}/sessions/${sessionId}.${extension}`;
}

export async function uploadSessionPhoto(
  userId: string,
  skillId: string,
  sessionId: string,
  imageUri: string
): Promise<string> {
  const path = getSessionPhotoStoragePath(userId, skillId, sessionId);
  const storageRef = ref(storage, path);

  const response = await fetch(imageUri);
  const blob = await response.blob();
  await uploadBytes(storageRef, blob);

  const sessionRef = doc(db, 'users', userId, 'skills', skillId, 'sessions', sessionId);
  await updateDoc(sessionRef, { photoStoragePath: path });

  return path;
}

export async function getSessionPhotoUrl(photoStoragePath: string): Promise<string> {
  const storageRef = ref(storage, photoStoragePath);
  return getDownloadURL(storageRef);
}
