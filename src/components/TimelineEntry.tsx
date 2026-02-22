import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';
import type { Session } from '../types';
import { getSessionPhotoUrl } from '../services/sessionPhoto';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';

function formatDate(seconds: number): string {
  const d = new Date(seconds * 1000);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (isToday) {
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDuration(minutes: number): string {
  if (minutes < 1) return `${Math.round(minutes * 60)} min`;
  if (minutes < 60) return `${minutes.toFixed(1)} h`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h} h ${m} min` : `${h} h`;
}

interface TimelineEntryProps {
  session: Session;
}

export function TimelineEntry({ session }: TimelineEntryProps) {
  const level = session.levelAtCompletion ?? 1;
  const dateStr = formatDate(session.completedAt.seconds);
  const durationStr = formatDuration(session.durationMinutes);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!session.photoStoragePath) return;
    getSessionPhotoUrl(session.photoStoragePath)
      .then(setPhotoUrl)
      .catch(() => {});
  }, [session.photoStoragePath]);

  return (
    <View style={styles.entry}>
      <View style={styles.photoPlaceholder}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.photo} resizeMode="cover" />
        ) : (
          <Text style={styles.photoPlaceholderText}>
            {session.photoStoragePath ? '…' : 'No photo'}
          </Text>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.level}>Level {level}</Text>
        <Text style={styles.date}>{dateStr}</Text>
        <Text style={styles.duration}>+{durationStr}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  entry: {
    flexDirection: 'row',
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: colors.cardGlassBorder,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    marginBottom: spacing.md,
    ...shadows.cardSoft,
  },
  photoPlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: 80,
    height: 80,
  },
  photoPlaceholderText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  content: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
  level: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  date: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  duration: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
