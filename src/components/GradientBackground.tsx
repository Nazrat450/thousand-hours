import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

interface GradientBackgroundProps {
  variant?: 'default' | 'warm' | 'cool';
  style?: object;
  children?: React.ReactNode;
}

export function GradientBackground({
  variant = 'default',
  style,
  children,
}: GradientBackgroundProps) {
  const gradientColors =
    variant === 'warm'
      ? [colors.gradientWarmStart, colors.gradientWarmEnd]
      : variant === 'cool'
        ? [colors.gradientMid, colors.gradientEnd]
        : [colors.gradientStart, colors.gradientMid, colors.gradientEnd];

  return (
    <LinearGradient
      colors={gradientColors}
      style={[StyleSheet.absoluteFill, style]}
    >
      {children}
    </LinearGradient>
  );
}
