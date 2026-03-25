## Updates (2026-03-25)

- Added full IGM wordmark on Signup screen (uses `Logo` with `showFull` + large size).
- Reverted experimental iOS 26 blur navigation attempt; removed LiquidGlass component and iOS-specific tab file.
- Login flow remains intact.

## Next Steps (For Future Development)

1. Implement platform-specific navbar icon mapping (Android Material Icons vs iOS SF Symbols)
2. Resolve Bungee font loading on iOS (currently failing with CTFontManagerError 104)
3. Finalize all three Figma screens (Login, Signup, Home) for pixel-perfect parity
4. Consider transitioning to a custom dev build for full glass morphism + advanced iOS features
