import React, { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';

const BLOB_COLORS = [
  'rgba(255, 100, 100, 0.35)',
  'rgba(100, 150, 255, 0.3)',
  'rgba(180, 100, 255, 0.25)',
  'rgba(255, 180, 100, 0.3)',
  'rgba(100, 220, 180, 0.28)',
];

const BLOB_COUNT = 5;
const SIZE_MIN = 80;
const SIZE_MAX = 160;
const RANGE = 60;

interface LavaLampBackgroundProps {
  elapsedSeconds?: number;
  style?: Animated.AnimatedProps<typeof View>['style'];
}

export function LavaLampBackground({ style }: LavaLampBackgroundProps) {
  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      {Array.from({ length: BLOB_COUNT }).map((_, i) => (
        <LavaBlob
          key={i}
          color={BLOB_COLORS[i % BLOB_COLORS.length]}
          duration={6000 + i * 800}
          delay={i * 350}
          sizeMin={SIZE_MIN + (i % 3) * 20}
          sizeMax={SIZE_MAX - (i % 2) * 25}
        />
      ))}
    </View>
  );
}

function LavaBlob({
  color,
  duration,
  delay,
  sizeMin,
  sizeMax,
}: {
  color: string;
  duration: number;
  delay: number;
  sizeMin: number;
  sizeMax: number;
}) {
  const { width, height } = useWindowDimensions();
  const centerX = width / 2;
  const centerY = height / 2;

  const t = useSharedValue(0);
  const t2 = useSharedValue(0);
  const tScale = useSharedValue(0);

  useEffect(() => {
    const ease = Easing.inOut(Easing.ease);
    t.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration, easing: ease }), -1, true)
    );
    t2.value = withDelay(
      delay + 200,
      withRepeat(
        withTiming(1, { duration: duration * 0.7, easing: ease }),
        -1,
        true
      )
    );
    tScale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: duration * 0.5, easing: ease }),
          withTiming(0, { duration: duration * 0.5, easing: ease })
        ),
        -1,
        true
      )
    );
  }, [duration, delay]);

  const animatedStyle = useAnimatedStyle(() => {
    const x = interpolate(t.value, [0, 1], [-RANGE, RANGE]);
    const y = interpolate(t2.value, [0, 1], [-RANGE * 0.8, RANGE * 0.8]);
    const size = interpolate(tScale.value, [0, 1], [sizeMin, sizeMax]);
    return {
      position: 'absolute' as const,
      left: centerX - size / 2 + x,
      top: centerY - size / 2 + y,
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: color,
      opacity: 0.9,
    };
  });

  return <Animated.View style={animatedStyle} />;
}
