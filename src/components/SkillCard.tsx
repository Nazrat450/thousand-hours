import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { hoursToLevel } from '../services/levelUtils';
import { getIconEmoji } from '../constants/icons';
import { formatTotalTimeToSecond } from '../utils/formatTime';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';
import type { Skill } from '../types';

interface SkillCardProps {
  skill: Skill;
  onPress: () => void;
}

export function SkillCard({ skill, onPress }: SkillCardProps) {
  const level = hoursToLevel(skill.totalHours);
  const totalTimeText = formatTotalTimeToSecond(skill.totalHours);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.iconWrap}>
        <Text style={styles.emoji}>{getIconEmoji(skill.icon)}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {skill.name}
        </Text>
        <Text style={styles.meta}>
          Level {level} · {totalTimeText}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: colors.cardGlassBorder,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.cardSoft,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  emoji: {
    fontSize: 26,
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  meta: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
