import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SKILL_ICONS, getIconEmoji } from '../constants/icons';
import { colors, borderRadius, spacing } from '../theme/colors';
import type { SkillIconId } from '../constants/icons';

interface IconPickerProps {
  selected: string;
  onSelect: (icon: SkillIconId) => void;
}

export function IconPicker({ selected, onSelect }: IconPickerProps) {
  return (
    <View style={styles.grid}>
      {SKILL_ICONS.map((iconId) => (
        <TouchableOpacity
          key={iconId}
          style={[styles.iconButton, selected === iconId && styles.iconButtonSelected]}
          onPress={() => onSelect(iconId)}
          activeOpacity={0.8}
        >
          <Text style={styles.emoji}>{getIconEmoji(iconId)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'flex-start',
  },
  iconButton: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.md,
    backgroundColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonSelected: {
    backgroundColor: colors.primary,
  },
  emoji: {
    fontSize: 26,
  },
});
