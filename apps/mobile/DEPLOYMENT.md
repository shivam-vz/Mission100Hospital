# ═══════════════════════════════════════════════════════════════════
# 100Hospital — Play Store Deployment Guide
# ═══════════════════════════════════════════════════════════════════

Complete guide for building and deploying the 100Hospital mobile app to the Google Play Store.

---

## 📋 Prerequisites

### 1. Environment Setup
- **Node.js** >= 20.0.0
- **pnpm** >= 9.0.0
- **Java JDK** 17+ (for Android builds)
- **Android SDK** with API level 35
- **Expo CLI** & **EAS CLI** installed globally

```bash
# Install EAS CLI
npm install -g eas-cli

# Install Expo CLI
npm install -g expo-cli

# Login to Expo
eas login
```

### 2. Google Play Console
- Create a [Google Play Console](https://play.google.com/console) account ($25 one-time fee)
- Create a new app with package name: `com.mission100.hospital`

### 3. EAS Project Setup
```bash
cd apps/mobile
eas build:configure
# This will create/update your eas.json and register the project
# Note the projectId from app.json → extra.eas.projectId
```

---

## 🔐 Keystore & Signing Setup

### Generate Release Keystore

```bash
cd apps/mobile
chmod +x scripts/generate-keystore.sh
./scripts/generate-keystore.sh
```

This will:
- Generate `android/app/mission100-release-key.jks`
- Create `android/app/keystore.properties` with passwords
- Add keystore files to `.gitignore`

**⚠️ CRITICAL: Backup your keystore to a secure location!**
If you lose the keystore, you CANNOT update your app on Play Store ever again.

### Upload Keystore to EAS (Recommended)

For EAS Build, you can let EAS manage your keystore:

```bash
eas credentials
# Follow the prompts to either generate or upload a keystore
```

Or upload manually:
```bash
eas credentials --platform android
# Select "Add a keystore" → upload your .jks file
```

---

## 🏗️ Building for Production

### Step 1: Install Dependencies

```bash
# From workspace root
cd /Users/shivam/100Hospital
pnpm install

# Verify mobile app dependencies
cd apps/mobile
pnpm install
```

### Step 2: Configure API URL

The API base URL is configured in three ways (priority order):
1. **EAS Build env variable** `API_BASE_URL` (in `eas.json`)
2. **Expo constants** `extra.apiBaseUrl` (in `app.json`)
3. **Fallback**: `http://10.0.2.2:4000/api` (Android emulator)

For production, update `eas.json` and `app.json` with your production API URL:
```json
// eas.json — production profile
"env": {
  "API_BASE_URL": "https://api.mission100.health/api"
}

// app.json — extra section
"extra": {
  "apiBaseUrl": "https://api.mission100.health/api"
}
```

### Step 3: Prebuild (Generate Native Code)

```bash
cd apps/mobile
npx expo prebuild --clean
```

This regenerates the `android/` and `ios/` directories from your `app.json` config.

### Step 4: Build Android AAB (Play Store Format)

**Option A: EAS Build (Recommended — Cloud Build)**
```bash
cd apps/mobile

# Build production AAB
eas build --platform android --profile production

# The AAB will be available for download from the EAS dashboard
# URL: https://expo.dev/accounts/[account]/projects/100hospital/builds
```

**Option B: Local Build (Advanced)**
```bash
cd apps/mobile/android

# Build release AAB locally
./gradlew bundleRelease

# Output: android/app/build/outputs/bundle/release/app-release.aab

# Build release APK for testing
./gradlew assembleRelease

# Output: android/app/build/outputs/apk/release/app-release.apk
```

### Step 5: Test the Build

Before submitting to Play Store, test the release build:

```bash
# Build a preview APK for internal testing
eas build --platform android --profile preview

# Install on connected device
eas build:run --platform android --latest
```

---

## 📤 Submitting to Play Store

### Method 1: EAS Submit (Recommended)

```bash
cd apps/mobile

# Submit the latest production build to Play Store
eas submit --platform android --profile production

# Or build and submit in one command
eas build --platform android --profile production && eas submit --platform android
```

### Method 2: Manual Upload

1. Download the AAB from [EAS Dashboard](https://expo.dev)
2. Go to [Google Play Console](https://play.google.com/console)
3. Navigate to your app → Release → Production
4. Click "Create new release"
5. Upload the `.aab` file
6. Fill in release notes
7. Review and roll out

### Google Play Service Account (for EAS Submit)

To use `eas submit`, you need a Google Play service account:

1. Go to [Google Play Console](https://play.google.com/console) → API Access
2. Create a service account
3. Download the JSON key file
4. Save as `service-account-key.json` in `apps/mobile/`
5. Grant the service account permissions: "Release Manager"

```bash
# The service-account-key.json path is configured in eas.json:
# submit.production.android.serviceAccountKeyPath = "./service-account-key.json"
```

---

## 🔄 Version Management

### Bump Version

```bash
cd apps/mobile

# Patch release (1.0.0 → 1.0.1)
pnpm bump:version patch

# Minor release (1.0.0 → 1.1.0)
pnpm bump:version minor

# Major release (1.0.0 → 2.0.0)
pnpm bump:version major
```

This script updates:
- `package.json` → version
- `app.json` → expo.version + expo.android.versionCode
- `android/app/build.gradle` → versionCode + versionName

**Important:** The `versionCode` must ALWAYS increase for Play Store updates.

---

## 📱 Play Store Listing Checklist

### Required Assets
| Asset | Size | Format |
|-------|------|--------|
| App icon | 512×512 | PNG-32 |
| Feature graphic | 1024×500 | PNG/JPG |
| Screenshots (min 4) | Various | PNG/JPG |

### App Details
- **App name**: 100Hospital
- **Package name**: com.mission100.hospital
- **Category**: Medical / Health
- **Short description**: AI-Powered Preventive Healthcare Platform
- **Full description**: 
  100Hospital is an AI-powered preventive healthcare platform that connects patients with doctors for video consultations, symptom analysis, and health management. Features include:
  
  🔍 AI Symptom Checker — Get instant health insights
  🩺 Doctor Consultations — Book video calls with specialists
  📅 Appointment Management — Track and manage your appointments
  📋 Medical Records — Secure access to your health history
  🤖 AI Health Assistant — Personalized health recommendations
  
  Your health, our mission. Preventive care made accessible.

### Content Rating
- Complete IARC questionnaire
- Likely rating: **PEGI 3** / **Everyone** (medical/health app)

### Data Safety Section
Declare the following data practices:
- **Personal info**: Email, name (account creation)
- **Health info**: Medical records, symptoms (app functionality)
- **Authentication data**: Login tokens (SecureStore/encrypted)
- **Data encryption**: Yes (HTTPS + SecureStore)
- **Data sharing**: No third-party sharing
- **Data deletion**: Available on account deletion

---

## 🔧 Configuration Files Overview

| File | Purpose |
|------|---------|
| `app.json` | Expo config — app name, icons, permissions, updates |
| `eas.json` | EAS Build profiles — dev, preview, production |
| `android/app/build.gradle` | Android build config — signing, minification, version |
| `android/app/proguard-rules.pro` | ProGuard rules for release optimization |
| `android/app/src/main/AndroidManifest.xml` | App permissions, activities, metadata |
| `android/app/src/main/res/xml/network_security_config.xml` | HTTPS enforcement |
| `src/services/api.ts` | API client — configurable URL, auth, token refresh |
| `src/navigation/AppNavigator.tsx` | Auth flow — token-based navigation |
| `scripts/generate-keystore.sh` | Keystore generation script |
| `scripts/bump-version.js` | Version bump script |

---

## 🚀 Quick Deployment (One Command)

```bash
# From apps/mobile directory:

# 1. Bump version
pnpm bump:version patch

# 2. Build + submit to Play Store
eas build --platform android --profile production --wait
eas submit --platform android --profile production --latest
```

---

## 🐛 Troubleshooting

### Build Fails with Metro/Bundle Error
```bash
# Clear Metro cache
npx expo start --clear

# Clean Android build
cd android && ./gradlew clean && cd ..

# Regenerate native project
npx expo prebuild --clean
```

### Build Fails with Dependency Resolution
```bash
# Reinstall dependencies
cd /Users/shivam/100Hospital
pnpm install

# Ensure workspace packages are built
pnpm build
```

### "Unable to resolve module" Errors
This usually means Metro can't find workspace packages. Verify:
- `metro.config.js` has `watchFolders` set to workspace root
- `metro.config.js` has `unstable_enableSymlinks` set to `true`
- Run `pnpm install` from workspace root

### Play Store Rejection — Permission Issues
- Remove `SYSTEM_ALERT_WINDOW` (already removed in production manifest)
- Remove `WRITE_EXTERNAL_STORAGE` for Android 13+ (already limited to SDK ≤32)
- Ensure `network_security_config.xml` blocks cleartext traffic

### Play Store Rejection — Metadata Issues
- Ensure privacy policy URL is accessible
- Add terms of service URL
- Complete content rating questionnaire
- Fill data safety section accurately

---

## 📊 Post-Deployment

### OTA Updates (Expo Updates)
For minor JS changes (no native code changes), use OTA updates:

```bash
# Publish an OTA update
eas update --branch production --message "Bug fix release"

# Users will get the update on next app launch
```

**Note:** OTA updates work only for JS/asset changes. For any native dependency changes, you MUST submit a new AAB to Play Store.

### Monitoring
- Check [EAS Dashboard](https://expo.dev) for build status
- Monitor [Google Play Console](https://play.google.com/console) for:
  - Install metrics
  - Crash reports (ANRs)
  - User reviews
  - Device compatibility

---

## 🔒 Security Checklist

- [ ] Release keystore backed up securely (encrypted cloud storage)
- [ ] `keystore.properties` NOT in version control
- [ ] `service-account-key.json` NOT in version control
- [ ] API URLs use HTTPS in production
- [ ] `android:allowBackup="false"` in AndroidManifest
- [ ] `network_security_config.xml` blocks cleartext traffic
- [ ] ProGuard/R8 enabled for release builds
- [ ] Debug logging removed in release (ProGuard rules strip Log.d/v/i)
- [ ] Hardcoded credentials removed from source code
- [ ] `SYSTEM_ALERT_WINDOW` permission removed for production
- [ ] Tokens stored in SecureStore (not localStorage on native)