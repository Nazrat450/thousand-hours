import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { TextInput, Button, Surface, Text, HelperText } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  signInWithEmail,
  createAccountWithEmail,
} from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { GradientBackground } from '../components/GradientBackground';
import { colors, borderRadius, shadows, spacing } from '../theme/colors';

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const { loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateMode, setIsCreateMode] = useState(false);

  const handleSubmit = async () => {
    const e = email.trim();
    const p = password;
    if (!e || !p) {
      setError('Please enter email and password.');
      return;
    }
    if (p.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (isCreateMode) {
        await createAccountWithEmail(e, p);
      } else {
        await signInWithEmail(e, p);
      }
    } catch (err: unknown) {
      const msg = (err as { code?: string; message?: string })?.message ?? 'Something went wrong.';
      if (typeof (err as { code?: string }).code === 'string') {
        const code = (err as { code: string }).code;
        if (code === 'auth/user-not-found') setError('No account with this email. Create an account instead.');
        else if (code === 'auth/email-already-in-use') setError('This email is already in use. Sign in instead.');
        else if (code === 'auth/invalid-credential') setError('Invalid email or password.');
        else setError(msg);
      } else setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <GradientBackground />
        <Text style={styles.loadingText}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <GradientBackground variant="warm" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text variant="headlineLarge" style={styles.title}>Thousand Hours</Text>
            <Text variant="bodyLarge" style={styles.subtitle}>Track your path to mastery</Text>
          </View>

          <Surface style={styles.card} elevation={0}>
            <TextInput
              label="Email"
              value={email}
              onChangeText={(t) => { setEmail(t); setError(null); }}
              placeholder="you@example.com"
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              disabled={submitting}
              style={styles.input}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={(t) => { setPassword(t); setError(null); }}
              placeholder={isCreateMode ? 'At least 6 characters' : 'Your password'}
              mode="outlined"
              secureTextEntry
              disabled={submitting}
              style={styles.input}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
            />

            {error ? (
              <HelperText type="error" visible={!!error} style={styles.helper}>
                {error}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={submitting}
              disabled={submitting}
              style={styles.button}
            >
              {isCreateMode ? 'Create account' : 'Sign in'}
            </Button>

            <Button
              mode="text"
              onPress={() => { setIsCreateMode((m) => !m); setError(null); }}
              disabled={submitting}
              style={styles.switchButton}
            >
              {isCreateMode ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
            </Button>
          </Surface>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.text,
    fontSize: 16,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textMuted,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: colors.cardGlassBorder,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    overflow: 'hidden',
    ...shadows.cardSoft,
  },
  input: {
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  helper: {
    marginBottom: spacing.sm,
  },
  button: {
    marginTop: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  switchButton: {
    marginTop: spacing.sm,
  },
});
