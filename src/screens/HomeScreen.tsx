import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SkillCard } from '../components/SkillCard';
import { GradientBackground } from '../components/GradientBackground';
import { useSkills } from '../hooks/useSkills';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';
import type { Skill } from '../types';

export type RootStackParamList = {
  Auth: undefined;
  Home: undefined;
  Settings: undefined;
  AddEditSkill: { skillId?: string; name?: string; icon?: string };
  SkillDetail: { skillId: string };
  PracticeSession: { skillId: string };
  SessionResult: { skillId: string; sessionMinutes: number; sessionId: string };
  Timeline: { skillId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const openSettings = () => navigation.navigate('Settings');
  const [skills, setSkills] = useState<Skill[]>([]);
  const { subscribe, userId } = useSkills();

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribe(setSkills);
    return unsub;
  }, [subscribe, userId]);

  return (
    <View style={styles.container}>
      <GradientBackground />
      <View style={styles.titleRow}>
        <Text style={styles.title}>Skills</Text>
        <TouchableOpacity onPress={openSettings} style={styles.settingsButton} hitSlop={12}>
          <Text style={styles.settingsButtonText}>Settings</Text>
        </TouchableOpacity>
      </View>
      {skills.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No skills yet.</Text>
          <Text style={styles.emptySubtext}>Tap + to add your first skill.</Text>
        </View>
      ) : (
        <FlatList
          data={skills}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SkillCard
              skill={item}
              onPress={() => navigation.navigate('SkillDetail', { skillId: item.id })}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddEditSkill', {})}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  settingsButton: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
  },
  listContent: {
    paddingBottom: 100,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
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
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
  fabText: {
    color: colors.textOnDark,
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
  },
});
