This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Prerequisites

Before cloning, install **Node.js v22 LTS** directly on your machine:

**Windows:**

1. Download the installer from https://nodejs.org (click "LTS" version)
2. Run the installer and follow the prompts
3. Open a new Command Prompt or PowerShell and verify:
   ```
   node -v   # should show v22.x.x
   npm -v    # should show 10.x.x or higher
   ```

**Mac:**

```bash
# Option 1 - Direct download (simplest):
# Go to https://nodejs.org and download the LTS .pkg installer

# Option 2 - Using Homebrew:
brew install node@22

# Option 3 - Using nvm (recommended if switching between projects):
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
nvm use 22
```

> **Note:** Do NOT use Docker to install Node.js on your host machine — that only installs it inside a container where it won't be usable for running this project.

## Get started

1. Clone the repo

   ```bash
   git clone <repo-url>
   cd Team_10_app_RN
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Start the app
   ```bash
   npx expo start
   ```

Then scan the QR code with the **Expo Go** app on your phone, or press:

- `a` for Android emulator
- `i` for iOS simulator (Mac only)
- `w` for web browser

## Troubleshooting

- **`npm install` fails:** Make sure you're on Node 22. Run `node -v` to check.
- **TypeScript errors about `expo-env.d.ts` after cloning:** This file is auto-generated and not committed to git. It will be created automatically the first time you run `npx expo start`. Just start the app and the errors will go away.
- **Windows path errors:** Run commands in PowerShell or Command Prompt (not Git Bash for `npm` commands).
- **iOS simulator:** Only available on Mac. Windows/Android users should use Expo Go on a physical device or an Android emulator.
