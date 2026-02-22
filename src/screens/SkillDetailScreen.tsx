import { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { hoursToLevel, progressToNextLevel } from '../services/levelUtils';
import { getIconEmoji } from '../constants/icons';
import { formatTotalTimeToSecond } from '../utils/formatTime';
import { useSkills } from '../hooks/useSkills';
import { GradientBackground } from '../components/GradientBackground';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';

type RootStackParamList = {
  Home: undefined;
  AddEditSkill: { skillId?: string; name?: string; icon?: string };
  SkillDetail: { skillId: string };
  PracticeSession: { skillId: string };
  Timeline: { skillId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'SkillDetail'>;

export default function SkillDetailScreen({ route, navigation }: Props) {
  const { skillId } = route.params;
  const { getSkill } = useSkills();
  const [skill, setSkill] = useState<Awaited<ReturnType<typeof getSkill>>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getSkill(skillId).then((s) => {
      if (!cancelled) {
        setSkill(s);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [skillId, getSkill]);

  if (loading || !skill) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.gradientStart }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const level = hoursToLevel(skill.totalHours);
  const totalTimeText = formatTotalTimeToSecond(skill.totalHours);
  const progress = progressToNextLevel(skill.totalHours);

  return (
    <View style={styles.container}>
      <GradientBackground variant="cool" />
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <Text style={styles.emoji}>{getIconEmoji(skill.icon)}</Text>
          </View>
          <Text style={styles.name}>{skill.name}</Text>
          <Text style={styles.level}>Level {level}</Text>
          <Text style={styles.hours}>{totalTimeText} total</Text>
          {level < 100 && (
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('PracticeSession', { skillId })}
        >
          <Text style={styles.primaryButtonText}>Start practice</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Timeline', { skillId })}
        >
          <Text style={styles.secondaryButtonText}>View timeline</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.tertiaryButton}
          onPress={() =>
            navigation.navigate('AddEditSkill', {
              skillId,
              name: skill.name,
              icon: skill.icon,
            })
          }
        >
          <Text style={styles.tertiaryButtonText}>Edit skill</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: colors.cardGlassBorder,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    ...shadows.cardSoft,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  emoji: {
    fontSize: 44,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  level: {
    fontSize: 17,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  hours: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  progressTrack: {
    height: 6,
    width: '100%',
    maxWidth: 200,
    backgroundColor: colors.borderLight,
    borderRadius: 3,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  primaryButtonText: {
    color: colors.textOnDark,
    fontSize: 17,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: colors.cardGlass,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.cardGlassBorder,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '500',
  },
  tertiaryButton: {
    marginTop: spacing.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  tertiaryButtonText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
});
