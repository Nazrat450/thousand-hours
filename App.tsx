import { StatusBar } from 'expo-status-bar';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuthContext } from './src/context/AuthContext';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddEditSkillScreen from './src/screens/AddEditSkillScreen';
import SkillDetailScreen from './src/screens/SkillDetailScreen';
import PracticeSessionScreen from './src/screens/PracticeSessionScreen';
import SessionResultScreen from './src/screens/SessionResultScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TimelineScreen from './src/screens/TimelineScreen';
import type { RootStackParamList } from './src/screens/HomeScreen';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

function SignOutButton() {
  const { signOut } = useAuthContext();
  return (
    <TouchableOpacity onPress={() => signOut()} style={signOutStyles.button}>
      <Text style={signOutStyles.text}>Sign out</Text>
    </TouchableOpacity>
  );
}

const signOutStyles = StyleSheet.create({
  button: { paddingHorizontal: 16, paddingVertical: 8 },
  text: { color: colors.textSecondary, fontSize: 15, fontWeight: '500' },
});

function AppNavigator() {
  const { user, loading } = useAuthContext();

  if (loading) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.gradientStart },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: 'transparent' },
          headerTitleStyle: { fontWeight: '600', fontSize: 17 },
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'Thousand Hours', headerRight: () => <SignOutButton /> }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
            <Stack.Screen
              name="AddEditSkill"
              component={AddEditSkillScreen}
              options={({ route }) => ({
                title: route.params?.skillId ? 'Edit skill' : 'Add skill',
              })}
            />
            <Stack.Screen
              name="SkillDetail"
              component={SkillDetailScreen}
              options={{ title: 'Skill' }}
            />
            <Stack.Screen
              name="PracticeSession"
              component={PracticeSessionScreen}
              options={{ title: 'Practice' }}
            />
            <Stack.Screen
              name="SessionResult"
              component={SessionResultScreen}
              options={{ title: 'Session saved', headerBackVisible: false }}
            />
            <Stack.Screen
              name="Timeline"
              component={TimelineScreen}
              options={{ title: 'Timeline' }}
            />
          </>
        ) : (
          <Stack.Screen
            name="Auth"
            component={AuthScreen}
            options={{ headerShown: false }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    primaryContainer: colors.primary,
    onPrimary: colors.textOnDark,
  },
  roundness: 16,
};

export default function App() {
  return (
    <PaperProvider theme={paperTheme}>
      <AuthProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </AuthProvider>
    </PaperProvider>
  );
}
