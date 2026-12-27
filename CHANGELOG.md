# Release history

## 0.2.0 — Nothing Goes Right and Race 1

- Added optional shortest routes, destination reward previews and numbered Bob choices before buying. Extracted the track module and cached it offline.
- Restored four land spaces and three paired rewards. Fixed Bob counting across the barrier and added grey dice to free gains.
- Preserved sword totals after losing a red die. Added a Rich Dog prompt before forfeiting money and a second opportunity for unused guided Run effects after comparison.
- Fixed the forced push flag being cleared by the same roll that triggered it.
- Schema 1 and the original artwork pack remain compatible. Passed local upgrade, offline and rules checks documented in SYSTEM.md.

## 0.1.0 — First GitHub Pages package

- Extracted the standalone game into readable static files. No gameplay changes intended.
- Added private artwork import and persistence, project-scoped offline caching, version display and an update check.
- Retained race schema 1. Transfer an existing local HTML race by JSON export and import.
- Verified offline reload and update persistence under a project subdirectory in Chromium. Remaining limitations are in SYSTEM.md.
