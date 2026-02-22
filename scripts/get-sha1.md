# Get SHA-1 for Google Sign-In (Android)

## Your debug SHA-1 (from this project's keystore)

**SHA1:** `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`

Use this when creating the **Android** OAuth 2.0 Client ID in Google Cloud Console:
- **Package name:** `com.anonymous.thousandhours`
- **SHA-1 certificate fingerprint:** paste the value above

---

## Option A: keytool (default debug keystore)

Run in PowerShell or Command Prompt (replace `matth` with your Windows username if different):

```powershell
keytool -keystore C:\Users\matth\.android\debug.keystore -list -v
```

When prompted for the keystore password, type: **android**

In the output, find the line **SHA1:** and copy the value (e.g. `A1:B2:C3:D4:...`). Use that when creating the Android OAuth client in Google Cloud Console.

If you get "Keystore was tampered with, or password was incorrect", the password is usually **android**. If the file doesn't exist, use Option B.

---

## Option B: Gradle (after prebuild)

1. Generate the Android project:
   ```powershell
   npx expo prebuild --platform android
   ```

2. Get the signing report:
   ```powershell
   cd android
   .\gradlew.bat signingReport
   ```

3. In the output, under **Variant: debug**, copy the **SHA1** value.

4. Use that SHA-1 in Google Cloud Console when creating the Android OAuth client (Package name: `com.anonymous.thousandhours`).
