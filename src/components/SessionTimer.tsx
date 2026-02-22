import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AnimatedClock } from './AnimatedClock';
import { colors, borderRadius, spacing } from '../theme/colors';

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface SessionTimerProps {
  elapsedSeconds: number;
  running: boolean;
  onStart: () => void;
  onStop: () => void;
}

export function SessionTimer({
  elapsedSeconds,
  running,
  onStart,
  onStop,
}: SessionTimerProps) {
  return (
    <View style={styles.container}>
      <AnimatedClock
        mode={running ? 'elapsed' : 'real'}
        totalSeconds={elapsedSeconds}
        size={96}
        showSecondHand={true}
      />
      <Text style={styles.time}>{formatTime(elapsedSeconds)}</Text>
      <Text style={styles.label}>
        {running ? 'Practicing…' : 'Tap to start'}
      </Text>
      {running ? (
        <TouchableOpacity style={styles.stopButton} onPress={onStop}>
          <Text style={styles.stopButtonText}>Stop session</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.startButton} onPress={onStart}>
          <Text style={styles.startButtonText}>Start</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  time: {
    fontSize: 56,
    fontWeight: '300',
    color: colors.text,
    fontVariant: ['tabular-nums'],
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  startButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: borderRadius.lg,
  },
  startButtonText: {
    color: colors.textOnDark,
    fontSize: 17,
    fontWeight: '600',
  },
  stopButton: {
    backgroundColor: colors.danger,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: borderRadius.lg,
  },
  stopButtonText: {
    color: colors.textOnDark,
    fontSize: 17,
    fontWeight: '600',
  },
});
