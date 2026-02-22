import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GradientBackground } from '../components/GradientBackground';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';
import { useSkills } from '../hooks/useSkills';
import { useSettings } from '../hooks/useSettings';
import { DEBUG_MENU_ENABLED } from '../config/debug';
import type { RootStackParamList } from './HomeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { wipeAllSkills } = useSkills();
  const { debugMode, setDebugMode } = useSettings();
  const [wiping, setWiping] = useState(false);

  const handleWipeAccount = () => {
    Alert.alert(
      'Wipe account',
      'Delete all skills and their practice history? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Wipe all',
          style: 'destructive',
          onPress: async () => {
            setWiping(true);
            try {
              await wipeAllSkills();
              setWiping(false);
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            } catch (e) {
              setWiping(false);
              Alert.alert('Error', (e as Error).message);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <GradientBackground variant="cool" />
      <View style={styles.card}>
        <TouchableOpacity
          style={[styles.row, wiping && styles.rowDisabled]}
          onPress={handleWipeAccount}
          disabled={wiping}
        >
          <View>
            <Text style={styles.rowLabel}>Wipe account</Text>
            <Text style={styles.rowSubtext}>Delete all skills and EXP</Text>
          </View>
          {wiping ? (
            <ActivityIndicator size="small" color={colors.danger} />
          ) : (
            <Text style={styles.dangerText}>Delete all</Text>
          )}
        </TouchableOpacity>

        {DEBUG_MENU_ENABLED && (
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>Debug mode</Text>
              <Text style={styles.rowSubtext}>Show time speed options in practice</Text>
            </View>
            <Switch
              value={debugMode}
              onValueChange={setDebugMode}
              trackColor={{ false: colors.borderLight, true: colors.primary }}
              thumbColor={colors.textOnDark}
            />
          </View>
        )}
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
    overflow: 'hidden',
    ...shadows.cardSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowDisabled: {
    opacity: 0.6,
  },
  rowLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  rowSubtext: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  dangerText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.danger,
  },
});
