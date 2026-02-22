import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

const SIZE = 100;
const CENTER = SIZE / 2;
const TICK_MS = 300;

/** Free design resources for clock/icon alternatives:
 * - Iconoir (iconoir.com): 1600+ free icons, React Native, MIT
 * - Lucide (lucide.dev): MIT, SVG/React
 * - Heroicons (heroicons.com): MIT
 * - Iconbuddy (iconbuddy.com): free SVG/JSX clock spinners
 * This component uses no external assets; it's a pure animated clock. */

export interface AnimatedClockProps {
  /** Show real time (default) or treat totalSeconds as elapsed time for the hands */
  mode?: 'real' | 'elapsed';
  /** When mode is 'elapsed', use this as seconds elapsed (e.g. session time) */
  totalSeconds?: number;
  size?: number;
  color?: string;
  showSecondHand?: boolean;
}

export function AnimatedClock({
  mode = 'real',
  totalSeconds = 0,
  size = SIZE,
  color = colors.text,
  showSecondHand = true,
}: AnimatedClockProps) {
  const [now, setNow] = useState(() => new Date());
  const rotationSecond = useSharedValue(0);
  const rotationMinute = useSharedValue(0);
  const rotationHour = useSharedValue(0);

  useEffect(() => {
    const tick = () => {
      if (mode === 'real') {
        setNow(new Date());
      }
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => {
    let s: number, m: number, h: number;
    if (mode === 'elapsed') {
      const t = totalSeconds;
      s = (t % 60) * 6;
      m = ((t / 60) % 60) * 6;
      h = ((t / 3600) % 12) * 30 + (m / 6) * 0.5;
    } else {
      const d = now;
      s = d.getSeconds() * 6;
      m = (d.getMinutes() + s / 360) * 6;
      h = (d.getHours() % 12) * 30 + (d.getMinutes() + d.getSeconds() / 60) * 0.5;
    }
    rotationSecond.value = withTiming(s, { duration: TICK_MS, easing: Easing.out(Easing.ease) });
    rotationMinute.value = withTiming(m, { duration: TICK_MS, easing: Easing.out(Easing.ease) });
    rotationHour.value = withTiming(h, { duration: TICK_MS, easing: Easing.out(Easing.ease) });
  }, [mode, now, totalSeconds, rotationSecond, rotationMinute, rotationHour]);

  const handStyle = (rotation: Animated.SharedValue<number>) =>
    useAnimatedStyle(() => ({
      transform: [{ rotate: `${rotation.value}deg` }],
    }));

  const secondStyle = handStyle(rotationSecond);
  const minuteStyle = handStyle(rotationMinute);
  const hourStyle = handStyle(rotationHour);

  const scale = size / SIZE;

  return (
    <View style={[styles.outer, { width: size, height: size }]}>
      <View
        style={[
          styles.face,
          {
            width: SIZE,
            height: SIZE,
            borderRadius: SIZE / 2,
            position: 'absolute',
            top: 0,
            left: 0,
            transform: [{ scale }],
          },
        ]}
      >
        {/* Hour hand */}
        <Animated.View style={[styles.handWrap, hourStyle]}>
          <View style={[styles.hourHand, { backgroundColor: color }]} />
        </Animated.View>
        {/* Minute hand */}
        <Animated.View style={[styles.handWrap, minuteStyle]}>
          <View style={[styles.minuteHand, { backgroundColor: color }]} />
        </Animated.View>
        {/* Second hand (optional) */}
        {showSecondHand && (
          <Animated.View style={[styles.handWrap, secondStyle]}>
            <View style={[styles.secondHand, { backgroundColor: colors.primary }]} />
          </Animated.View>
        )}
        {/* Center dot */}
        <View style={[styles.dot, { backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    overflow: 'hidden',
  },
  face: {
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.cardGlass,
    overflow: 'hidden',
  },
  handWrap: {
    position: 'absolute',
    width: SIZE,
    height: SIZE,
    top: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hourHand: {
    position: 'absolute',
    width: 4,
    height: 22,
    top: CENTER - 22,
    left: CENTER - 2,
  },
  minuteHand: {
    position: 'absolute',
    width: 3,
    height: 34,
    top: CENTER - 34,
    left: CENTER - 1.5,
  },
  secondHand: {
    position: 'absolute',
    width: 2,
    height: 38,
    top: CENTER - 38,
    left: CENTER - 1,
  },
  dot: {
    position: 'absolute',
    top: CENTER - 3,
    left: CENTER - 3,
  },
});
