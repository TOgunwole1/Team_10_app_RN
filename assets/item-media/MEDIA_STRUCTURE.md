# Game Media Structure

This folder contains organized media for all game titles in the app.

## Folder Organization

Each game has its own subfolder containing all media assets:

### Featured Games

- **ghost-of-tsushima/** - Hero image, screenshots, promotional assets
- **neon-hollow/** - Hero image, screenshots, promotional assets
- **starforge-valley/** - Hero image, screenshots, promotional assets
- **signal-bloom/** - Hero image, screenshots, promotional assets

### All Games

- **paper-orbit/** - Hero image, screenshots, promotional assets
- **cinder-trials/** - Hero image, screenshots, promotional assets
- **mosslight/** - Hero image, screenshots, promotional assets
- **void-relay/** - Hero image, screenshots, promotional assets
- **crate-and-rune/** - Hero image, screenshots, promotional assets
- **night-echoes/** - Hero image, screenshots, promotional assets
- **tiny-overclock/** - Hero image, screenshots, promotional assets
- **sea-of-sparks/** - Hero image, screenshots, promotional assets

## File Naming Convention

For each game folder:

- `hero.jpg` - Main game hero/cover image
- `thumbnail.jpg` - Smaller thumbnail for listings
- `screenshot-1.jpg`, `screenshot-2.jpg`, etc. - In-game screenshots
- `banner.jpg` - Wide banner for featured sections

## Current Status

⚠️ Folders created - ready for media files (currently using external URLs from Unsplash)
✅ To transition: Download images and place them in respective folders
✅ Update mockData.js to reference local paths instead of external URLs

## Example Structure

```
assets/
└── item-media/
    ├── ghost-of-tsushima/
    │   ├── hero.jpg
    │   ├── thumbnail.jpg
    │   ├── screenshot-1.jpg
    │   └── screenshot-2.jpg
    ├── mosslight/
    │   ├── hero.jpg
    │   ├── thumbnail.jpg
    │   └── ...
    └── ...
```
