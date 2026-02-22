import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { IconPicker } from '../components/IconPicker';
import { GradientBackground } from '../components/GradientBackground';
import { useSkills } from '../hooks/useSkills';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';
import type { SkillIconId } from '../constants/icons';

type RootStackParamList = {
  Home: undefined;
  AddEditSkill: { skillId?: string; name?: string; icon?: string };
  SkillDetail: { skillId: string };
  PracticeSession: { skillId: string };
  Timeline: { skillId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'AddEditSkill'>;

export default function AddEditSkillScreen({ route, navigation }: Props) {
  const { skillId, name: initialName, icon: initialIcon } = route.params ?? {};
  const isEdit = !!skillId;
  const [name, setName] = useState(initialName ?? '');
  const [icon, setIcon] = useState<string>(initialIcon ?? 'drawing');
  const [saving, setSaving] = useState(false);
  const { create, update } = useSkills();

  useEffect(() => {
    if (initialName !== undefined) setName(initialName);
    if (initialIcon !== undefined) setIcon(initialIcon);
  }, [initialName, initialIcon]);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter a skill name.');
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        await update(skillId!, { name: trimmed, icon: icon as SkillIconId });
      } else {
        await create({ name: trimmed, icon });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <GradientBackground />
      <View style={styles.card}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Drawing, Guitar"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="words"
        />
        <Text style={[styles.label, { marginTop: spacing.lg }]}>Icon</Text>
        <IconPicker selected={icon} onSelect={(id) => setIcon(id)} />
        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color={colors.textOnDark} />
          ) : (
            <Text style={styles.buttonText}>{isEdit ? 'Save' : 'Add skill'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: colors.textOnDark,
    fontSize: 16,
    fontWeight: '600',
  },
});
