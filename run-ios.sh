#!/bin/zsh
DEVELOPER_DIR="/Users/tolu/Downloads/Xcode 10.28.32 PM.app/Contents/Developer" npx expo start --ios
ANDROID_SDK_ROOT="$HOME/Library/Android/sdk" "$HOME/Library/Android/sdk/emulator/emulator" -list-avds
ANDROID_SDK_ROOT="$HOME/Library/Android/sdk" "$HOME/Library/Android/sdk/emulator/emulator" -avd Pixel_9a