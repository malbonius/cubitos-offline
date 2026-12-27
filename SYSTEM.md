# Cubitos Offline development handover

**Current release 0.3.0** · Race schema 1 · Artwork schema 1 · Pages source main /docs

Read this document, README.md, CHANGELOG.md and the current source before starting work. Update this document in the same commit as each release. Keep it as a concise description of current behaviour, decisions, limitations and the next work. Move obsolete details to CHANGELOG.md. If the source and notes differ, investigate before changing behaviour.

## Product and rules

One person plays two or three independent hands for strategy testing. Preserve offline play, touch use, desktop controls, transparent odds, reproducible rolls and the ability to override incomplete rules. Avoid unsolicited AI opponents or network dependencies.

Use the owner's Cubitos base and Fowl Play rulebooks, the selected card text and the relevant clarifications as rules evidence. Record unresolved interpretations explicitly. Keep the original PDFs and scans private. Request the relevant source if absent. Existing automation is not proof of a rule.

- Maintain independent Draw, Roll, Active and Discard zones. Keep misses between rounds. The start die rotates and is outside the draw allowance. Preserve bust risk once triggered, including when active dice later leave.
- Allow independent push/pass decisions until everyone is ready. For contested timing prioritise the largest Roll Zone then clockwise from Start. The interface permits manual runner switching. Run effects precede a shared swords comparison. Preserve that comparison through later die changes. Complete movement, buying and discard clockwise when resources conflict.
- Finish the round before declaring a winner. Count movement beyond the finish and continue on ties. Maintain manual controls until the affected cases are fully covered.
- Keep optional ability use distinct from mandatory losses. Document Now, Active, Run, power faces, target selection, bust interactions and timing for each added ability. Preserve deterministic undo across pending decisions.

## Code map

| Path | Responsibility |
| --- | --- |
| docs/index.html and style.css | Responsive shell, setup and table styling |
| docs/catalogue.js | Ordered card metadata, prices and track names. Artwork slots start empty |
| docs/dice.js | Face atlas coordinates and orientation, private die pack import and accessible result buttons. Initialises artwork loading. |
| docs/artwork.js | Validate the private pack, persist it in IndexedDB and launch the game |
| docs/nothing-goes-right.js | Mapped land and water, line bands, rewards, breadth-first routes and Bob range. Load before game.js. |
| docs/game.js | State, RNG, dice, abilities, map, phase transitions, rendering and saves |
| docs/version.js | Release number shared by the footer and worker |
| docs/sw.js and offline.js | Scoped cache, install, update detection and status |
| tests/race.js | In-browser rules regression invoked by offline.py |
| tests/offline.py | Project-path installation, offline reload and update regression |

Static classic scripts run without a build step. Keep paths relative and add every new runtime file to the worker manifest. Split new ability families and track definitions into small files as coverage grows. Preserve script load order and event handlers during extraction. Avoid embedding scans or generated base64 in code.

## Compatibility

- The live race is g. select synchronises the current runner references. Route mutations through act for undo and persistence. Use diceRandom for race dice. Export includes the seed, round, zones and pending decisions. Undo history is memory-only. Do not silently overwrite an incompatible save. Test a migration with a previous export before changing schema.
- Local storage uses cubitos1 plus the project directory. Artwork uses a path-specific IndexedDB database and key v1. Keep these stable across application updates. Do not delete unrelated caches on the same origin.
- Pack v1 contains ordered arrays of 86 card slots and six tracks. The first pink and aqua entries contain whole sheets, with six empty slots after each. Card order, sheet offsets and track indices are significant. Introduce stable IDs and migration before reordering or extending them.
- Use only local artwork. Never include the private JSON, race exports, original HTML or scans in a public release. Review staged files even with ignore rules.

- Cubitos-Dice.json is a separate private pack stored under dice1 in the artwork database. Its 13 WebP sheets are 456 pixels square. Use the existing tile indices and rotation signs. Preserve the text fallback when the pack is absent. Never commit either JSON pack.
- On Nothing Goes Right, band measures lines passed from Start towards the right. The first step has zero, and the final section has eight. Draw bonus equals the leading count minus the current count. Schema 1 races with no lineVersion are corrected once on import or resume. Preserve the seed, rolled results and completed decisions. Keep lineVersion 2 in new saves to avoid overwriting manual adjustments.

## Current coverage and open work

Race 1 has guided effects. Other sets mix guided and manual resolution. Check extra, guided, use, hit, toss and lock in game.js for the actual coverage. A Guided label does not guarantee every interaction. Nothing Goes Right uses a hand-mapped grid, red-line bands and rewards. The five other boards use free placement. One lap only. The start die assumes one credit face, one two-money face, one step and three blanks. Verify this against the physical die.

The route planner uses the existing staggered coordinates. Keep the 132 mapped positions and 17 water cells distinct. Start and finish share S with directional entry and exit. Paired loss icons are interpreted as two optional losses. The flag plus loss grants a fan then offers a loss. Check those interpretations against physical play. Pending rewards and frozen sword totals are optional schema 1 fields. Bob counts water and stays on the current space.
 
Suggested next work is to map Testing the Waters in a separate module, including shortcuts, then extend the Race 2 effects. Reinforce the separation between map-specific logic and shared movement before adding a second automated track. Physical Android Brave, tablet and desktop Firefox checks remain outstanding. Keep an explicit list of any owner-approved changes to these priorities.

## Release procedure

1. Confirm baseline version, requested scope and any save impact. Preserve unrelated work. Use patch increments for fixes, minor increments for features and major increments for incompatible releases.
2. Update docs/version.js on every deployment, even for CSS-only changes. Never reuse a published cache version. For a rollback restore the desired code with a fresh version.
3. In README.md keep full update notes for the current release at the top and summarise all previous releases in a newest-first table. Update README.md for user-visible changes, this file for current state and unresolved issues, and CHANGELOG.md for the release summary, tests and migration notes.
4. Run the offline regression. Also check two and three runners, simultaneous and individual draws, bust and fan rewards, comparison ties, purchases, finish ties, manual effects, undo and export/import. Check phone, tablet and desktop widths. Record what was actually tested.
5. Check that the archive opens with docs and the Markdown files at root. Keep the artwork separate. Supply the complete repository ZIP for a fresh installation or clearly identify changed files and deletions for a patch. Do not publish without authorisation.
6. After deployment verify the footer version and offline reload. A waiting worker activates after all old tabs close. If an update fails, retain the previous cache and save. Export the race before attempting storage recovery.

## Latest verification

0.3.0 passed the offline test, including two and three runners, map connectivity, group roll replay, individual rolls, bust and fan, Mr Soldier tie handling, guided effects, Bob, paired rewards, buying, a full lap, overrun and tied finishes. Chromium widths of 375, 820 and 1366 pixels passed the horizontal overflow check. A separate local update from 0.2.0 reproduced the first-step bug, corrected the race and preserved the seed and artwork. All 13 die sheets loaded offline. The previous release tested route and Bob taps. Live Pages, physical devices, every edge on the printed track and full card interactions remain unverified. The owner reported deploying 0.1.0.
