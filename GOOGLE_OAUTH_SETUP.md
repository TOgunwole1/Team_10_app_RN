# Google OAuth & Native Material 3 Navbar Setup Guide

## Overview
This PR adds:
1. **Google OAuth** - Sign in with Google on login screen
2. **Native Material 3 Navbar** - Android native bottom navigation with Material 3 styling and dynamic colors
3. **NativeTabs** - Proper bottom tab navigation with platform-specific icons

## Quick Start

### 1. Google OAuth Setup
To enable Google sign-in, you need Google OAuth credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API
4. Create OAuth 2.0 credentials:
   - **Web**: OAuth 2.0 Client ID (for web browsers)
   - **Android**: OAuth 2.0 Client ID with your SHA-1 fingerprint
   - **iOS**: OAuth 2.0 Client ID

5. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

6. Fill in your credentials in `.env.local`:
   ```env
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-android-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your-ios-client-id.apps.googleusercontent.com
   ```

### 2. Google OAuth Implementation
- **File**: `app/google-login.jsx`
- **Integration**: Login screen has "Google" button in social auth section
- **Flow**: 
  - User taps Google button → Opens Google sign-in
  - Fetches user profile from Google API
  - Navigates to home with selected role
  - See `src/screens/auth/LoginScreen.jsx` for button implementation

### 3. Native Material 3 Navbar (Android)
- **Files**:
  - `modules/native-navbar/android/` - Kotlin implementation
  - `android/app/src/main/res/values/styles.xml` - Material 3 theme configuration
  - `app/_layout.jsx` - NativeTabs implementation
  
- **Features**:
  - Material 3 BottomNavigationView on Android
  - Dynamic active indicator pill shape
  - SF Symbols on iOS, Material Symbols on Android
  - Dark theme with Material 3 colors
  - Proper navigation routing to all screens

- **Platform Behavior**:
  - **Android**: Native Material 3 navbar with dynamic colors
  - **iOS**: React Native navbar with SF Symbols

### 4. Environment & Testing

#### Prerequisites
- Expo CLI: `npm install -g expo-cli`
- Google OAuth credentials in `.env.local`
- Android SDK (for Android builds)
- Xcode (for iOS builds)

#### Running Locally
```bash
npm install
npm run android     # Android emulator
npm start           # Expo Go
```

#### Features to Test
- [ ] Google sign-in button on login screen
- [ ] Google OAuth flow completes successfully
- [ ] Bottom navbar tabs navigate to correct screens
- [ ] Android native navbar shows Material 3 indicators
- [ ] iOS navbar shows SF Symbols
- [ ] Active tab highlights properly (purple/lavender pill)
- [ ] All 4 tabs work: Shop, Library, Cart, Profile

### 5. Configuration Files Modified

#### `app.json`
- Added native-navbar plugin registration

#### `android/app/src/main/res/values/styles.xml`
- Changed theme parent from `Theme.AppCompat.DayNight.NoActionBar` → `Theme.Material3.DayNight.NoActionBar`

#### `app/_layout.jsx`
- Switched from Stack to NativeTabs navigation
- Added `useColorScheme()` hook for Android dynamic colors
- Uses `Color.android.dynamic.primary` for active tab tint
- Material Symbols icons configured for Android
- SF Symbols configured for iOS

#### `modules/native-navbar/`
- Complete Kotlin implementation of Material 3 BottomNavigationView
- TypeScript interface with proper type definitions
- Event emission system for navigation

## Technical Details

### Google OAuth Flow
```
User taps Google button
  ↓
useAuthRequest() prompts Google sign-in
  ↓
User authenticates with Google
  ↓
Access token returned
  ↓
Fetch user info from Google API
  ↓
Navigate to /home with role parameter
```

### Android Native Navbar
```
Material 3 Theme (android/styles.xml)
  ↓
NativeTabs component (app/_layout.jsx)
  ↓
Color.android.dynamic.primary for active indicator
  ↓
NativeNavbarModule (Kotlin) handles native rendering
  ↓
Material Symbols icons display on bottom nav
```

## Notes for Reviewer

1. **Google OAuth**: Requires valid OAuth credentials to test. Credentials should be stored in `.env.local` (not committed).

2. **Android Native Navbar**: Only visible on Android. iOS uses React Native fallback. Build with `npm run android` to see native Material 3 styling.

3. **Dynamic Colors**: Android 12+ devices will use system color scheme automatically.

4. **iOS Fallback**: iOS still uses React Native implementation with SF Symbols (unchanged).

5. **Environment Variables**: `.env.local` is git-ignored. Each developer/CI must provide their own credentials.

## Known Limitations

- Google OAuth credentials are environment-specific
- Android native navbar requires Android 21+ (API level 28+ recommended)
- Material Symbols on Android require Android 5.0+

## Dependencies Added/Updated
- `expo-auth-session` (Google OAuth)
- `expo-router/unstable-native-tabs` (NativeTabs)
- Material 3 library (Android, via build.gradle)

## Merge Checklist
- [ ] `.env.example` has all required variables
- [ ] All screens navigate properly via tabs
- [ ] Google OAuth button visible on login
- [ ] Android shows native Material 3 navbar
- [ ] iOS shows React Native navbar
- [ ] Tests pass
- [ ] No console errors
