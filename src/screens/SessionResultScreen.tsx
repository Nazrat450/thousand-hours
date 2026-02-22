import { useEffect, useState, useRef } from 'react';
import {
  Alert,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CommonActions } from '@react-navigation/native';
import {
  progressToNextLevel,
  expGainedFromSession,
  expPerMinuteAt,
} from '../services/levelUtils';
import { getIconEmoji } from '../constants/icons';
import { formatCountdown } from '../utils/formatTime';
import { useSkills } from '../hooks/useSkills';
import { useAuth } from '../hooks/useAuth';
import { uploadSessionPhoto } from '../services/sessionPhoto';
import { GradientBackground } from '../components/GradientBackground';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';
import type { RootStackParamList } from './HomeScreen';

const ANIMATION_DURATION_MS = 4000;

type Props = NativeStackScreenProps<RootStackParamList, 'SessionResult'>;

export default function SessionResultScreen({ route, navigation }: Props) {
  const { skillId, sessionMinutes, sessionId } = route.params;
  const { user } = useAuth();
  const { getSkill } = useSkills();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [skill, setSkill] = useState<Awaited<ReturnType<typeof getSkill>>>(null);
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const isProgrammaticNavRef = useRef(false);

  const startSeconds = Math.round(sessionMinutes * 60);
  const previousTotalHours = skill
    ? skill.totalHours - sessionMinutes / 60
    : 0;
  const progressStart = progressToNextLevel(previousTotalHours);
  const progressEnd = skill ? progressToNextLevel(skill.totalHours) : 0;
  const sessionHours = sessionMinutes / 60;
  const sessionExpTotal = skill
    ? expGainedFromSession(previousTotalHours, sessionHours)
    : 0;
  const expPerMin =
    skill && previousTotalHours < 1000 ? expPerMinuteAt(previousTotalHours) : 0;

  useEffect(() => {
    let cancelled = false;
    getSkill(skillId).then((s) => {
      if (!cancelled) setSkill(s);
    });
    return () => {
      cancelled = true;
    };
  }, [skillId, getSkill]);

  useEffect(() => {
    if (!skill || startSeconds <= 0) return;

    setCountdownSeconds(startSeconds);
    progressAnim.setValue(0);

    const listenerId = progressAnim.addListener(({ value: t }) => {
      setCountdownSeconds(Math.max(0, Math.round(startSeconds * (1 - t))));
    });

    const anim = Animated.timing(progressAnim, {
      toValue: 1,
      duration: ANIMATION_DURATION_MS,
      useNativeDriver: false,
    });
    anim.start();

    return () => {
      progressAnim.removeListener(listenerId);
      anim.stop();
    };
  }, [skill?.id]);

  const handleDone = () => {
    isProgrammaticNavRef.current = true;
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          { name: 'Home' },
          { name: 'SkillDetail', params: { skillId } },
        ],
      })
    );
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (isProgrammaticNavRef.current) return;
      e.preventDefault();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Home' }],
        })
      );
    });
    return unsubscribe;
  }, [navigation]);

  const handleAddPhoto = async () => {
    if (!sessionId || !user) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow access to photos to add a session photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]?.uri) return;
    setUploadingPhoto(true);
    try {
      await uploadSessionPhoto(user.id, skillId, sessionId, result.assets[0].uri);
      handleDone();
    } catch (e) {
      Alert.alert('Upload failed', (e as Error).message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (!skill || uploadingPhoto) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.gradientStart }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        {uploadingPhoto && (
          <Text style={styles.savingText}>Uploading photo…</Text>
        )}
      </View>
    );
  }

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [`${progressStart * 100}%`, `${progressEnd * 100}%`],
  });

  return (
    <View style={styles.container}>
      <GradientBackground variant="cool" />
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.iconWrap}>
            <Text style={styles.emoji}>{getIconEmoji(skill.icon)}</Text>
          </View>
          <Text style={styles.name}>{skill.name}</Text>
          <Text style={styles.label}>Session saved</Text>
        </View>

        <View style={styles.animationBlock}>
          <Text style={styles.countdown}>{formatCountdown(countdownSeconds)}</Text>
          {expPerMin > 0 && (
            <Text style={styles.conversionRule}>
              1 min ≈ {expPerMin < 0.1 ? expPerMin.toFixed(2) : expPerMin.toFixed(1)} EXP
            </Text>
          )}
          <Text style={styles.expGained}>
            +{(() => {
              const fraction = startSeconds > 0 ? (startSeconds - countdownSeconds) / startSeconds : 1;
              const exp = Math.round(sessionExpTotal * fraction * 10) / 10;
              return exp;
            })()} EXP
          </Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: barWidth }]} />
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleDone}>
          <Text style={styles.primaryButtonText}>Done</Text>
        </TouchableOpacity>
        {sessionId != null && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleAddPhoto}
            disabled={uploadingPhoto}
          >
            <Text style={styles.secondaryButtonText}>Add photo</Text>
          </TouchableOpacity>
        )}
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
    width: 72,
    height: 72,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadows.soft,
  },
  emoji: {
    fontSize: 36,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  animationBlock: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  countdown: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  conversionRule: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  expGained: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  progressTrack: {
    height: 10,
    width: '100%',
    maxWidth: 260,
    backgroundColor: colors.borderLight,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 5,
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
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  savingText: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.textSecondary,
  },
});
