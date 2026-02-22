# Thousand Hours

Track practice time toward mastery (1000 hours = Level 100) per skill. Built with React Native (Expo) and Firebase.

## Setup

1. **Clone and install**
   ```bash
   npm install
   ```

2. **Firebase**
   - Create a project at [Firebase Console](https://console.firebase.google.com).
   - Enable **Authentication** → **Google** sign-in.
   - Create a **Firestore** database.
   - Enable **Storage**.
   - In Project settings, add an Android app and get `google-services.json` if using a native build; for Expo you use config in env.

3. **Environment**
   - Copy `.env.example` to `.env` and fill in:
     - `EXPO_PUBLIC_FIREBASE_*` from Firebase project settings.
     - `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` from Google Cloud Console (APIs & Services → Credentials), with the Android OAuth client configured with your Expo/Android package and SHA-1.

4. **Security rules**
   - Deploy Firestore rules: `firebase deploy --only firestore:rules` (from project root, with `firebase init` done).
   - Deploy Storage rules: `firebase deploy --only storage`.

5. **Run**
   ```bash
   npx expo start
   ```
   Then press `a` for Android.

## Validation (edge cases)

- **0 hours**: New skill shows Level 1 and "0 h".
- **Very long session**: e.g. 24-hour session; total hours and level update correctly; one timeline entry with correct duration.
- **Exactly 1000 hours**: Level shows 100; no level 101.
- **Minimum session**: Under 1 minute shows "Session too short" and does not save.
- **Offline**: With Firestore persistence, data syncs when back online (ensure Firebase is configured for persistence if needed).

## Level formula (Time to EXP)

Level = floor(1 + 99 × (totalHours / 1000)^0.65), capped at 100. **Exactly 1000 hours → Level 100.** Early levels (2–5) are quick, mid levels require steady commitment, and high levels take longer without a grind (Pokémon-style curve). The skill detail screen shows "X h Y m to Level N" and a progress bar to the next level; skill cards on the home screen show time to next level. See `src/services/levelUtils.ts` for the implementation and `npm run test` for unit tests. Optional: run `node scripts/level-curve.mjs` to print a level/hours table and validate the curve.

## Project structure

- `src/screens/` – Auth, Home, AddEditSkill, SkillDetail, PracticeSession, Timeline.
- `src/components/` – SkillCard, IconPicker, SessionTimer, TimelineEntry.
- `src/hooks/` – useAuth, useSkills, useSessions, useTimer.
- `src/services/` – firebase, levelUtils, sessionPhoto.
- `src/context/` – AuthContext.
- `firestore.rules` / `storage.rules` – deploy to Firebase.
