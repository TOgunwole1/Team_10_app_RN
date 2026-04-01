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

## Next Steps (For Future Development)

1. Implement platform-specific navbar icon mapping (Android Material Icons vs iOS SF Symbols)
2. Resolve Bungee font loading on iOS (currently failing with CTFontManagerError 104)
3. Finalize all three Figma screens (Login, Signup, Home) for pixel-perfect parity
4. Consider transitioning to a custom dev build for full glass morphism + advanced iOS features
5. Replace navbar profile picture bubble with AI helper chatbot avatar
6. Ship the Library feature
7. Snapshot testing
