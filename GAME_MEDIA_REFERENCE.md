# Game Media Organization Guide

## Folder Structure Overview

```
assets/item-media/
├── ghost-of-tsushima/
├── neon-hollow/
├── starforge-valley/
├── signal-bloom/
├── paper-orbit/
├── cinder-trials/
├── mosslight/
├── void-relay/
├── crate-and-rune/
├── night-echoes/
├── tiny-overclock/
└── sea-of-sparks/
```

## Game Mapping

### Featured Games

| Game ID    | Title             | Folder            | Current Image Source |
| ---------- | ----------------- | ----------------- | -------------------- |
| featured-1 | Ghost Of Tsushima | ghost-of-tsushima | Unsplash (external)  |
| featured-2 | Neon Hollow       | neon-hollow       | Unsplash (external)  |
| featured-3 | Starforge Valley  | starforge-valley  | Unsplash (external)  |
| featured-4 | Signal Bloom      | signal-bloom      | Unsplash (external)  |

### All Games (Regular Games)

| Game ID | Title          | Folder         | Current Image Source |
| ------- | -------------- | -------------- | -------------------- |
| game-1  | Paper Orbit    | paper-orbit    | Unsplash (external)  |
| game-2  | Cinder Trials  | cinder-trials  | Unsplash (external)  |
| game-3  | Mosslight      | mosslight      | Unsplash (external)  |
| game-4  | Void Relay     | void-relay     | Unsplash (external)  |
| game-5  | Crate & Rune   | crate-and-rune | Unsplash (external)  |
| game-6  | Night Echoes   | night-echoes   | Unsplash (external)  |
| game-7  | Tiny Overclock | tiny-overclock | Unsplash (external)  |
| game-8  | Sea of Sparks  | sea-of-sparks  | Unsplash (external)  |

## File Naming Convention

Each game folder should contain:

```
[game-folder]/
├── hero.jpg              # Main cover/hero image (1200x800 recommended)
├── thumbnail.jpg         # List thumbnail (400x300 recommended)
├── banner.jpg            # Wide banner for featured sections (1600x400 recommended)
├── screenshot-1.jpg      # In-game screenshot 1
├── screenshot-2.jpg      # In-game screenshot 2
├── screenshot-3.jpg      # In-game screenshot 3
└── [other assets...]     # Additional media as needed
```

## How to Use

### In Code (mockData.js)

```javascript
import {
  mediaFolders,
  getGameMediaPath,
  getLocalImagePath,
} from "./mockData.js";

// Get folder path for a game
const ghostPath = getGameMediaPath("featured-1");
// Returns: "assets/item-media/ghost-of-tsushima"

// Get specific image path when using local assets
const heroImage = getLocalImagePath("featured-1", "hero");
// Returns: "assets/item-media/ghost-of-tsushima/hero.jpg"
```

## Transition Steps

1. ✅ **Folders Created** - All game media folders are created and organized
2. ⏳ **Download/Place Images** - Add actual game images to respective folders
3. ⏳ **Update Image References** - Change mockData.js from external Unsplash URLs to local paths
4. ⏳ **Test & Verify** - Ensure all images load correctly from local folders

## Example Usage in Components

When transitioning from Unsplash to local images:

```javascript
// BEFORE (External URL)
const game = {
  id: "featured-1",
  image: "https://images.unsplash.com/...",
};

// AFTER (Local Path)
const game = {
  id: "featured-1",
  image: require("../../assets/item-media/ghost-of-tsushima/hero.jpg"),
  // OR with dynamic path using getLocalImagePath()
};
```

## Notes

- All folders are empty and ready for media files
- Game IDs in the code match the folder structure
- Media organization is now decoupled from data structure
- Easy to swap between external URLs and local assets
- Scalable structure for future games and media types
