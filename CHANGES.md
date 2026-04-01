## Updates (2026-03-31)

- AI helper chat now calls Gemini 1.5 Flash with the in-app training docs as context; falls back to embedded quick answers if Gemini is unavailable.
- Removed all "free" labeling from helper UI, Help screen, and training docs; banner/subtitle now note Gemini + IGM knowledge sourcing.
- Updated knowledge base entries to describe Gemini-backed answers and clarified quick answers.
- Send button now disables while a Gemini request is in-flight.

## What’s Needed

1. Set `EXPO_PUBLIC_GEMINI_API_KEY` in your Expo env before running the app so chat can reach Gemini.
2. Smoke-test chat on device/emulator: ask login, purchase, listing, moderation questions; confirm Gemini responses and fallback behavior.
3. Consider auto-scroll to newest message and a "new chat" reset CTA.

## Updates (2026-03-28)

- Standardized primary CTAs and active tabs to Figma blue (#1D61E7) with white text/icons (Home hero CTA, carousel tabs, creator/new listing flow icons).
- Back controls now use the arrow-only icon with transparent background across creator/new-listing steps and Analytics screen.
- Step header active/done states and step 3 toggles aligned to the Figma blue palette; upload/primary buttons already match.
- Creator hero badge cleaned up (removed empty bubble); creator card/layout sizing reverted to original spacing.

## Updates (2026-03-25)

- Added full IGM wordmark on Signup screen (uses Logo with showFull + large size).
- Login flow remains intact.

## Errors to Fix

1. **`expo-symbols` requires a custom dev build** — `SymbolView` (SF Symbols on iOS) won't render in Expo Go; it falls back to Material Icons gracefully via the `fallback` prop, but SF Symbols only appear with a custom dev build (`npx expo prebuild` + `npx expo run:ios`).
2. **AI avatar tap handler is a no-op** — The `handlePress` for the AI chatbot avatar currently returns early with no navigation. Wire it up to the AI helper route (e.g., `router.push("/ai-helper")`) once that screen exists.
3. **SF Symbol for `rocket-launch` mapped to `"flame"`** — Not an exact semantic match. Verify against the Figma design spec and swap to the correct SF Symbol if needed.

## Next Steps (For Future Development)

## P0 — Blocking
1. **Fix Bungee font on iOS** (CTFontManagerError 104)
   - Font loads successfully on iOS simulator and device
   - No fallback font rendered at any point in the app

## P1 — Core UX
2. **Platform-specific navbar icons**
   - Android: Material Icons
   - iOS: SF Symbols
   - Icons match design spec on both platforms

3. **Replace navbar profile bubble with AI chatbot avatar**
   - Avatar asset used in place of user profile picture
   - Tapping it opens the AI helper flow

## P2 — Design Parity
4. **Finalize Figma → code for Login, Signup, Home screens**
   - Each screen passes pixel-perfect review against Figma frames
   - Covers spacing, typography, colors, and component states

5. **Glass morphism + advanced iOS features**
   - Evaluate custom dev build (Expo bare workflow or RN CLI)
   - Document tradeoffs before implementation begins

## P3 — Feature
6. **Ship Library feature**
   - Define scope and acceptance criteria before starting

## P4 — Quality
7. **Snapshot testing**
   - Add baseline snapshots for Login, Signup, and Home
   - Run snapshots in CI to catch visual regressions
