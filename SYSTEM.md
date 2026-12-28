# Cubitos Offline development handover

**Current release 0.6.0** · Race schema 1 · Artwork schema 1 · Pages source main /docs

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
| docs/nothing-goes-right.js | Mapped land and water, line bands, rewards, staggered coordinates and adjacency. Load before game.js. |
| docs/testing-the-waters.js | Second board, terrain, rewards, red lines and movement effects |
| docs/ahead-of-the-curve.js | Race 2 track, endpoint tap areas and legacy start correction |
| docs/still-waters-run-deep.js | Still Waters terrain, red lines, island, endpoints and save migration |
| tests/still.js | Route lengths, island access, shortcuts, jet pack, rewards, saves and finish |
| tests/curve.js | Terrain, rewards, shortcuts, start migration, ties and overrun |
| docs/movement.js | Shared legal routes, water budget, tap handling and special spaces |
| docs/race-two.js | Race 2 setup, optional effects and draw exemptions |
| tests/waters.js | Board, water movement and Race 2 regressions |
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

Race 1 and Race 2 have guided effects. Other sets mix guided and manual resolution. Check extra, guided, use, hit, toss and lock in game.js for the actual coverage. A Guided label does not guarantee every interaction. Nothing Goes Right uses a hand-mapped grid, red-line bands and rewards. Testing the Waters is mapped for new games. Ahead of the Curve uses mapped movement for new games and eligible saves. Still Waters Run Deep completes the four base boards. The two expansion tracks still use free placement. One lap only. The start die assumes one credit face, one two-money face, one step and three blanks. Verify this against the physical die.

On Nothing Goes Right the route planner uses staggered coordinates. Keep the 132 mapped positions and 17 water cells distinct. Start and finish share S with directional entry and exit. Paired loss icons are interpreted as two optional losses. The flag plus loss grants a fan then offers a loss. Check those interpretations against physical play. Pending rewards and frozen sword totals are optional schema 1 fields. Bob counts water and stays on the current space.
 
Testing the Waters uses track index 5. Only games created with watersMapped use its coordinates. Keep older manual races playable. Use separate S and F positions, 131 land positions including both endpoints, 54 water spaces and ten red lines. A shortest dry route costs 42 steps without specials. Route searches keep alternatives with more water steps remaining. Stop at shortcuts or the jet pack, then resolve explicitly. The swim counter is part of total movement. The effects list resets every round. Pink and yellow take 8 and 5 purchasing power respectively. Blue takes 7 movement. Combined symbols mean both rewards. Verify against physical play.

Race 2 uses Ahead of the Curve (track 0) as printed. The second preset uses those cards on Testing the Waters for testing. Punch Guy removes an active red die and sets punchNext, promoted to punch at the next draw, for one round. The winner can use Captain Bark before comparison. Check new ability interactions involving active die removal, timing and future draw bonuses.

Ahead of the Curve uses index 0. In landscape orientation S is on the left at [7, 50] and F is in the bottom middle at [40, 86]. There are 144 land positions including both endpoints and 17 water spaces. Four exits, three entrances, nine lines and 36 steps by the shortest dry route without shortcuts. Pink uses 13 purchasing power and blue uses 6 movement. Free gains respect the printed limits of 4, 5 and 8. Positions with multiple icons resolve both effects. An exact finish stays on F until overrun or a tied extra round. Old saves used [40, 87] for S. Only correct markers with the old S identity. Never approximate free taps by snapping to a nearby mapped cell. The curveMapped flag stays false after migrating an in-progress manual race.

Still Waters Run Deep is index 4. Read the grid with the title upright. Coordinates rotate back into landscape percentages for display. S is at the bottom left and F at the top right. There are 100 land positions including both endpoints and 69 water spaces. Five spaces border S and four border F. The shortest dry route costs 41 steps and unlimited water reduces that to 23, without specials. Ten lines separate start from finish. The isolated island consists of 0,13 and 2,13 and 1,14. Blue costs 8 to enter and yellow costs 15 to leave. Both accept money and credits. The jet pack doubles remaining steps once. Repeated loss icons resolve as separate optional losses. The stillMapped flag is true for new races and for old races with every runner at the original S [19, 92], no lines or laps and S as origin. Preserve all free taps in other old races.

Schema 1 stores the literal stage name Move & buy. Exempt that exact field value from the importer's ampersand check. Preserve all other text validation. The offline regression imports an actual export in this phase with a pending triple loss.

The Race 4 preset uses the eight cards listed on page 8. Bahama Llama, Dope Cat and Wikiwiki Dinosaur are guided. Jacques Couteau counts power faces as two swords but the player resolves the rolls manually. Suggested next work is to guide the five remaining Race 4 effects, including timing and choices for Pineapple Rocks, Batter Beaver, Jacques Couteau, Dapper Doggie and Stinky Cheese. Continue to separate map definitions and ability logic. Physical Android Brave, tablet and desktop Firefox checks remain outstanding. Keep an explicit list of any owner-approved changes to these priorities.

## Release procedure

1. Confirm baseline version, requested scope and any save impact. Preserve unrelated work. Use patch increments for fixes, minor increments for features and major increments for incompatible releases.
2. Update docs/version.js on every deployment, even for CSS-only changes. Never reuse a published cache version. For a rollback restore the desired code with a fresh version.
3. In README.md keep full update notes for the current release at the top and summarise all previous releases in a newest-first table. Update README.md for user-visible changes, this file for current state and unresolved issues, and CHANGELOG.md for the release summary, tests and migration notes.
4. Run the offline regression. Also check two and three runners, simultaneous and individual draws, bust and fan rewards, comparison ties, purchases, finish ties, manual effects, undo and export/import. Check phone, tablet and desktop widths. Record what was actually tested.
5. Check that the archive opens with docs and the Markdown files at root. Keep the artwork separate. Supply the complete repository ZIP for a fresh installation or clearly identify changed files and deletions for a patch. Do not publish without authorisation.
6. After deployment verify the footer version and offline reload. A waiting worker activates after all old tabs close. If an update fails, retain the previous cache and save. Export the race before attempting storage recovery.

## Latest verification

0.6.0 passed JavaScript syntax checks and the Chromium regression suite for all four base tracks. Still Waters checks cover every cell centre, land and water connectivity, island access, both shortcut costs, jet pack limits, combined rewards, red lines, catch-up draws, undo, legacy saves, exact finishes, overrun and ties. A separate local update from 0.5.0 retained the seed and packs. Starting markers were checked at widths of 375, 820 and 1366 pixels. Offline touch tests at 375 pixels covered a reload after the first step, route planning, finishing, both shortcut payments and export and reimport. Live Pages and physical devices remain unverified.
