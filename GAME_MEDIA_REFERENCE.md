# Game Media Organization Guide

## Folder Structure Overview

```
assets/item-media/
├── brotato/
├── celeste/
├── cuphead/
├── dead-cells/
├── firewatch/
├── hollow-knight/
├── hyper-light-drifter/
├── katana-zero/
├── papers-please/
├── slay-the-spire/
├── stardew-valley/
├── subnautica/
├── the-binding-of-isaac/
├── ultrakill/
└── undertale/
```

## Game Mapping

### Featured Games

| Game ID    | Title          | Folder         |
| ---------- | -------------- | -------------- |
| featured-1 | Hollow Knight  | hollow-knight  |
| featured-2 | Stardew Valley | stardew-valley |
| featured-3 | Celeste        | celeste        |
| featured-4 | Cuphead        | cuphead        |

### All Games

| Game ID | Title                | Folder               |
| ------- | -------------------- | -------------------- |
| game-1  | Brotato              | brotato              |
| game-2  | Dead Cells           | dead-cells           |
| game-3  | Hyper Light Drifter  | hyper-light-drifter  |
| game-4  | Katana ZERO          | katana-zero          |
| game-5  | Papers, Please       | papers-please        |
| game-6  | Slay the Spire       | slay-the-spire       |
| game-7  | Subnautica           | subnautica           |
| game-8  | The Binding of Isaac | the-binding-of-isaac |
| game-9  | ULTRAKILL            | ultrakill            |
| game-10 | Undertale            | undertale            |
| game-11 | Firewatch            | firewatch            |

## Current File Pattern

Folders currently use explicit file names like:

```
[game-folder]/
├── [slug]-cover-art.(jpg|png)
├── screenshot1.(jpg|png|webp|avif)
├── screenshot2.(jpg|png|webp|avif)
├── screenshot3.(jpg|png|webp|avif)
└── trailer-link.txt (optional)
```

Notes:

- Extensions vary by game (`jpg`, `png`, `webp`, `avif`, `jpeg`).
- `firewatch` currently has screenshots only and no dedicated cover-art file.

## Code Usage

`src/data/mockData.js` now provides:

- `featuredGames` and `allGames` with local `require(...)` images
- `mediaFolders` for folder lookups
- `localMediaFiles` for cover and screenshot assets
- `getLocalImagePath(gameId, imageType)` helper

Example:

```javascript
import { getLocalImagePath } from "./mockData";

const cover = getLocalImagePath("featured-1", "hero");
const shot1 = getLocalImagePath("featured-1", "screenshot1");
```

## Transition Steps

1. **Folders Created** - All game media folders are created and organized
2. **Download/Place Images** - Add actual game images to respective folders
3. **Update Image References** - Change mockData.js from external Unsplash URLs to local paths
4. **Test & Verify** - Ensure all images load correctly from local folders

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
