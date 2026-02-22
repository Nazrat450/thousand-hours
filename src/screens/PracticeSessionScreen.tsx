import { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SessionTimer } from '../components/SessionTimer';
import { LavaLampBackground } from '../components/LavaLampBackground';
import { GradientBackground } from '../components/GradientBackground';
import { colors, spacing, borderRadius } from '../theme/colors';
import { useTimer } from '../hooks/useTimer';
import { useSessions } from '../hooks/useSessions';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { uploadSessionPhoto } from '../services/sessionPhoto';
import { DEBUG_MENU_ENABLED } from '../config/debug';
import type { RootStackParamList } from './HomeScreen';

const DEBUG_SPEED_OPTIONS = [1, 2, 5, 50, 100] as const;

type Props = NativeStackScreenProps<RootStackParamList, 'PracticeSession'>;

export default function PracticeSessionScreen({ route, navigation }: Props) {
  const { skillId } = route.params;
  const { user } = useAuth();
  const { elapsedSeconds, running, start, stop, reset } = useTimer();
  const { completeSession } = useSessions();
  const { debugMode } = useSettings();
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [timeMultiplier, setTimeMultiplier] = useState(1);

  const showSpeedOptions = DEBUG_MENU_ENABLED && debugMode;
  const effectiveElapsedSeconds = Math.floor(elapsedSeconds * timeMultiplier);

  const handleAddPhoto = async (sessionId: string) => {
    if (!user) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow access to photos to add a session photo.');
      navigation.goBack();
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) {
      navigation.goBack();
      return;
    }
    setUploadingPhoto(true);
    try {
      await uploadSessionPhoto(user.id, skillId, sessionId, result.assets[0].uri);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Upload failed', (e as Error).message);
      navigation.goBack();
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleStop = async () => {
    stop();
    if (effectiveElapsedSeconds < 60) {
      Alert.alert(
        'Session too short',
        'Record at least 1 minute to save the session.',
        [{ text: 'OK' }, { text: 'Discard', onPress: () => navigation.goBack() }]
      );
      return;
    }
    setSubmitting(true);
    try {
      const minutes = effectiveElapsedSeconds / 60;
      const sessionId = await completeSession(skillId, minutes);
      reset();
      setSubmitting(false);
      navigation.replace('SessionResult', {
        skillId,
        sessionMinutes: minutes,
        sessionId,
      });
    } catch (e) {
      setSubmitting(false);
      Alert.alert('Error', (e as Error).message);
    }
  };

  const handleStart = () => {
    start();
  };

  if (submitting || uploadingPhoto) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.gradientStart }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.savingText}>
          {uploadingPhoto ? 'Uploading photo…' : 'Saving session…'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GradientBackground variant="cool" />
      {running && <LavaLampBackground elapsedSeconds={effectiveElapsedSeconds} />}
      <SessionTimer
        elapsedSeconds={effectiveElapsedSeconds}
        running={running}
        onStart={handleStart}
        onStop={handleStop}
      />
      {showSpeedOptions && (
        <View style={styles.speedRow}>
          <Text style={styles.speedLabel}>Time speed:</Text>
          {DEBUG_SPEED_OPTIONS.map((mult) => (
            <TouchableOpacity
              key={mult}
              style={[
                styles.speedButton,
                timeMultiplier === mult && styles.speedButtonActive,
              ]}
              onPress={() => setTimeMultiplier(mult)}
            >
              <Text
                style={[
                  styles.speedButtonText,
                  timeMultiplier === mult && styles.speedButtonTextActive,
                ]}
              >
                {mult}x
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => {
          if (running) {
            Alert.alert(
              'Cancel session?',
              'Time will not be saved.',
              [
                { text: 'Keep going', style: 'cancel' },
                { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
              ]
            );
          } else {
            navigation.goBack();
          }
        }}
      >
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  savingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
  cancelButton: {
    position: 'absolute',
    bottom: spacing.xl,
    alignSelf: 'center',
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500',
  },
  speedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  speedLabel: {
    fontSize: 14,
    color: colors.textMuted,
    marginRight: spacing.xs,
  },
  speedButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.overlay,
  },
  speedButtonActive: {
    backgroundColor: colors.primary,
  },
  speedButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  speedButtonTextActive: {
    color: colors.textOnDark,
  },
});
