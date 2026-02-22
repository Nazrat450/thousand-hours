import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TimelineEntry } from '../components/TimelineEntry';
import { GradientBackground } from '../components/GradientBackground';
import { useSessions } from '../hooks/useSessions';
import { colors, spacing } from '../theme/colors';
import type { Session } from '../types';
import type { RootStackParamList } from './HomeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Timeline'>;

export default function TimelineScreen({ route }: Props) {
  const { skillId } = route.params;
  const [sessions, setSessions] = useState<Session[]>([]);
  const { subscribe, userId } = useSessions();

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribe(skillId, setSessions);
    return unsub;
  }, [subscribe, skillId, userId]);

  if (sessions.length === 0) {
    return (
      <View style={styles.container}>
        <GradientBackground />
        <View style={styles.centered}>
          <Text style={styles.emptyText}>No sessions yet.</Text>
          <Text style={styles.emptySubtext}>Complete a practice session to see it here.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GradientBackground />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TimelineEntry session={item} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  emptyText: {
    fontSize: 17,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    fontSize: 15,
    color: colors.textMuted,
  },
});
