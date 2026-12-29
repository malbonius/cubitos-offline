# Release history

## 0.17.1 — Setup and grouped dice

- Gave presets equal widths within each group and filled every setup market row with either expansion setting. Removed the extra Race 2 testing preset. Manual course selection keeps the chosen market. Fixed vertically clipped text in Chromium dropdowns.
- Kept groups in first-seen order and reserved the same space for single and grouped dice. Free-roll selection counts sit below the choices so the first tap leaves the picker in place.
- Added layout checks at 15 widths, repeated taps in Draw, free rolls and Cull, and tests for Supah General with Schmutz. The red loss already counted. No rules, save format or private pack changes.

## 0.17.0 — Characters, fan track and dice decisions

- Added optional character indices to schema 1 saves. Games without this field retain their original runners. Added character swaps, colour-matched tabs and pieces, an expandable fan track and race-ordered board selection.
- Added a backwards-compatible upgrade to the private artwork pack. It includes eight player pieces, the fan track and 68 rulebook entries. Existing die-face sheets are unchanged.
- Added in-place Cat Tastrophy previews, collapsed manual controls and rulebook entries, grouped choices, per-runner Run review, a visible grey supply and roll confirmation. Individual fills pause at a refill. Automatic group rolls remain automatic.
- Added offline tests for artwork decoding, track positions, grouped dice, saves, repeated faces, grey supplies and choices. Tested the 0.16.0 worker and artwork upgrade on a local project path.

## 0.16.0 — Responsive race table

- Reorganised setup around preset groups, course previews and custom markets. Added pinned runner tabs, resource totals and shortcuts to the current decision, board, dice, market and undo.
- Brought the risk indicator and dice forward during rolling and the board forward during movement. Added tablet layout switching, desktop expansion, runner location, independent zoom and panning across hands and linked boards.
- Put the purchase budget, count and offers above the finish action. Retained the existing timing, stock and affordability checks.
- Added `docs/interface.js` to the page and offline cache. Layout preferences are local to the tab. No save or private pack migration.
- Verified the upgrade from 0.15.1 locally with a three-runner race. Added viewport and input checks to the offline regression. See [the screen measurements](AUDIT.md#responsive-layout-check--0160) for the comparison with 0.15.1.

## 0.15.1 — Rules audit

**Rules audit and fixes** · The game now separates the reward you can decline from the die you must return. The [audit report](AUDIT.md) covers the test cases, interpretations and screen measurements.

- **Roll** shows who acts first when runners wait on one another. Discarding all misses keeps the start die. Separate rolls of The Cheese Stands Alone each require another push, even when they come from free rolls. The reminder shows how many are left.
- **Compare** lets you decline Mr. Soldier, Punch Guy and MINE! MINE! rewards. Return a red die from any zone whenever the card requires it. Punch Guy no longer takes an active red automatically.
- **Run** keeps Rich Dog available after comparing swords. Dope Cat and Pigeoty-Wigeoty can still benefit from colours that arrive late. Grey money can wait for Fowl Being. Captain Bark must return to the tray and cannot be given away.
- **Custom markets** now recognise compulsory yellow Now effects for both Justice cards. A Pink Undead power contributes its bonus sword while active, including for Up to 11. Discarding it on a bust removes that sword.
- **Move and buy** follows clockwise order from Start. You can inspect another runner and jump back to the current one. The game checks the shared stock, funds and two different colours at purchase.

**Updating from 0.15.0** — Export the race first. Merge the ZIP contents into the repository root and keep both existing private packs. No files need deleting. Once Pages deploys, choose **Check for updates**, close every game tab when prompted, then reopen and check for **0.15.1**. Existing saves keep their recorded choices. An old save can remember only one outstanding push.

Verified locally in Chromium with both private packs. The 36 existing races and 18 new mixed-market simulations completed, alongside the offline interaction, reload, export, undo and upgrade checks. Schema 1 and both private pack formats remain unchanged. See [AUDIT.md](AUDIT.md) for the scope of the checks.

## 0.15.0 — Whatevs and the custom aqua cards

**Whatevs completes the five Victory Tours.** All 86 cards now have guided controls in new races, including the two aqua cards found only in custom markets.

- **Benjamin the Pineapple** lets you set a grey miss when you roll the power face. Either green symbol can then join a push. Adding it commits you to pushing and preserves your bust risk.
- **Vant to Roll Zee Dice?** lets you set a white or grey miss after a safe push. The game tracks each pink die separately and charges a used power only once at Move.
- **Decision Pigeon** highlights destinations on the same side of the same red line. Tap a numbered space or its button. The move costs no steps and can land on water, rewards or pitfalls. The three money during Run are separate.
- **Justice Poopin Peggy** requires you to take a grey die if available. **Tyrannical Justice Coo** offers two immediate steps each time you use a Now ability. Both have separate Run money.

**Updating from 0.14.0** — Export your race, then merge the archive contents into the repository root, including `docs/whatevs.js` and `docs/justice.js`. After Pages deploys, choose **Check for updates**. When prompted, close every game tab and reopen. Check for **0.15.0** in the footer. The new prompts begin next round in older races. Keep both existing private packs. No files need deleting.

Verification covered 36 seeded races, all 15 lines on Pits and Perils, a local upgrade from 0.14.0, offline reloads, touch controls and a save exported with a flight pending. Race schema 1 and both private packs are unchanged.

## 0.14.0 — Do it NOW!

**Do it NOW!** now guides all ten cards on Pits and Perils. Four new decisions complete the preset.

- **Cat Now!** gives a credit or lets you turn a non-white miss to any face. The picker shows your die artwork. Choosing another Now symbol opens its ability.
- **Intoxicated Cheese** counts your active colours and lets you move immediately. Use **Plan route** or tap one space at a time. Your ordinary steps remain available for Move.
- **Much Munch** offers one credit and up to two free dice whenever a red die enters Active. Each pink power die costs one step at Move, even if you used it several times.
- **Justice Flappy Pants** offers one free die each time you use a Now ability. Skipping an ability earns nothing. The three money during Run are separate.

You can resolve simultaneous bonuses in your chosen order. Undo, offline reload and export preserve unfinished selections and movement. **Whatevs** is the remaining Victory Tours preset with manual cards.

**Updating from 0.13.0** — Export your race, then merge the archive contents into the repository root, including `docs/do-it-now.js`. After Pages deploys, choose **Check for updates**. When prompted, close every game tab and reopen. Check for **0.14.0** in the footer. Older races gain the new prompts next round. Keep both existing private packs. No files need deleting.

The release checks include 32 seeded races, the four new card effects, simultaneous hits in both orders, a local update from 0.13.0, offline touch controls and a mid-route save. Race schema 1 and both private packs are unchanged.

## 0.13.0 — Cult of the New

- **Cult of the New** now guides all ten cards on Pits and Perils. Choose the order of immediate abilities, including movement, rewards and free rolls.
- **Feathers McDoo** can collect a reward immediately and again at the end of Move. **This is a Beaver** checks where you are when you use it.
- **PiNOWple** protects your next push. Its power lets you repeat an active Now ability first. Free rolls leave the protection in place.
- **Take That!** lets the sword winner choose an opponent. Control passes to that runner to choose the die. The game preserves the sword totals and handles the winner’s compulsory red loss.
- **Scrappy Cat** and **Scrappy Dino** let you spend draw tokens, including one just earned in the comparison. **Smart Pup** warns you before a second purchase and returns the affected dice automatically.

**Updating from 0.12.0** — Export your race, then merge the archive contents into the repository root. Include the new files `docs/cult.js` and `docs/take-that.js`. After Pages deploys, choose **Check for updates**. When prompted, close all game tabs, reopen and check for **0.13.0** in the footer. Keep your existing artwork and die packs. No files need deleting.

A saved race keeps its existing rules for the rest of the current round. The new prompts begin next round. **Do it NOW!** and **Whatevs** still have some manual effects.

Verified all 32 seeded races, the new ability checks, a local update from 0.12.0 and offline Chromium touch flows at phone, tablet and desktop widths. The update preserved a three-runner race. No save schema change.

## 0.12.0 — Fowl Play tracks and Victory Tours

- **Victory Tours** adds all five recommended Fowl Play markets and the optional Birdy Cup marathon. Each loads ten colours with twelve ability dice per colour. The Fowl Play switch now refreshes the market immediately.
- **Pits and Perils** and **Island Hopper** have mapped movement, water, rewards, red lines, route planning and finishes. Stop on a pitfall to choose a grey die. Choose either pink exit on Island Hopper and check the price of leaving the green island.
- **Flying High** and **The Grand Birdy Cup Off!** have guided abilities. The marathon connects Island Hopper to Ahead of the Curve. Spend one step to change tracks. Use **Both tracks** to see all runners.
- **Pink power** costs one step per used power face at the start of Move, down to zero. Earlier movement stays intact. For a manual card, tap the power die and select **Mark used** when you use it.
- **Other card updates** include Water Lover, Pink Undead, Nom Nom and Fluffy. Pigeoty-Wigeoty now gives credits for active red dice. Cult of the New, Do it NOW! and Whatevs still include manual cards.

The race and artwork formats remain at version 1. Old free-placement races stay manual. New Fowl Play prompts start with the next round. No new private packs are required.

Checked the six boards, pitfall and shortcut decisions, both linked courses, pink power timing, grey-only draws, Flapula exchanges, start die results after busts, 32 seeded simulations, offline touch flows and an upgrade from 0.11.0. Simulations skip manual card effects. Live Pages and physical devices were outside the checks.

## 0.11.0 — Tour de Cube

- **Tour de Cube** adds Combotastic, Such Much Fans and Grand Finale. Setup highlights the preset that matches your cards, track and lap count. All ten printed base-game presets now have guided abilities.
- **Grand Finale** links Still Waters Run Deep to Testing the Waters. Spend one step to change tracks or wait at the crossing for the next round. The map follows the selected runner. Tap **Both tracks** to see everyone at once.
- **Combotastic** lets you take Captain Bark’s fan while keeping the brown die active for other abilities. You can take Dope Cat’s two bonuses separately. The game warns you before locking swords if you could lose the red die needed for Captain Bark.
- **Mr. Soldier** awards the winner three credits and two steps. If you have more than one red die, choose which one to lose from any zone before moving.

Schema 1 remains compatible. Only a race with the finale flag links the two tracks. Keep existing catalogue keys, artwork and die packs. Include tour.js in the page and offline cache.

Verified 20 seeded races, all four mapped boards, crossing costs, catch-up draws, tie-breaks, mixed abilities, preset highlighting, offline reload, undo and save import. A local upgrade from 0.10.0 preserved an in-progress three-runner race. Live Pages and physical devices were outside these checks.

## 0.10.0 — Race 7 and two-lap racing

- **Race 7** loads two laps of Nothing Goes Right. All seven Champion Tours presets now offer guided play for their 56 cards.
- **Lap selection** gives you a choice of one or two laps on any mapped base track. Runner tabs show the current lap. You can spend leftover steps after the first crossing. Only the final crossing can trigger the end of the race.
- **Catch-up dice** include red lines passed on earlier laps. Pronto Bronto counts only lines left on the current lap and grants no steps in a tie-break round.
- **New ability choices** cover Punk Fruit after a bust, Pinch Eater face selection, Muggles free rolls, Chilly McChillster’s two rolls, El Bandito comparisons, Cheese Boy’s separate options and Schmutz after rewards.
- **Market prices** now match the scanned cards for Wizard (3), Muggles (3) and Pinch Eater (2). All 56 base prices have regression checks.

Schema 1 remains compatible. Missing laps means one lap. Set guidedSeven on new rounds only. Preserve pending choices, the catalogue order and both private packs. Corrected prices apply immediately without changing earlier purchases.

Verified all seven presets with two and three runners, the four board suites, all 56 printed prices, offline touch flows, export and import, and a local update from 0.9.0. Physical devices and live Pages were outside these checks.

## 0.9.0 — Race 6 on Testing the Waters

- **Race 6** loads Testing the Waters with its eight recommended cards. Races 1 to 6 now have guided abilities.
- **Stogie and Fast Cat** can trigger further free rolls. Choose the order, select the dice and resume part-way through a choice. Free rolls cannot bust or satisfy a compulsory push.
- **Rolling Stoned** shows the chance of saving a push with your selection and with all grey dice. If you miss, you can try again with another unused green ability die.
- **Crabby** resolves ties for the most swords clockwise from Start. Choose the recipient if opponents tie for fewest, then give a die or skip the gift. The red loss still applies.
- **Run decisions** for Mr. Dog and The Babe stay available after comparison. Compulsory losses happen before movement even if you decline the rewards.

Schema 1 remains compatible. New rounds enable guidedSix. The worker now caches race-six.js. Existing races keep their previous card decisions for the rest of the round. Both private packs and the catalogue order are unchanged.

Verified offline in Chromium with both packs, all four board suites, two- and three-runner simulations for Races 3 to 6, touch input, save import and service worker updates. A separate local update from 0.8.0 preserved an in-progress race.

## 0.8.0 — Race 5 on Ahead of the Curve

- **Race 5** loads Ahead of the Curve with all eight recommended cards. Races 1 to 5 now have guided abilities.
- **Champion** awards an unlimited draw next round to the sole sword leader. Choose the red die to lose, then decide which dice to roll when the next round starts.
- **Broken Cow** lets you spend a pair of white ability symbols to borrow a die and choose its face. Borrow before comparison to change the sword total or wait until afterwards to use the result another way.
- **Run order** now counts active colours before returning dice. You Bet Jurassican can gain all five steps even when Dr. Livingstone and Bad Cheese appear first in your Active Zone.
- **Existing races** keep their previous card controls until the next round. New races use the new guidance immediately.

Schema 1 remains compatible. New rounds enable guidedFive. Champion selections and obligations survive reload and export. The private packs and catalogue order are unchanged.

Verified offline in Chromium with both packs, all four board suites, two- and three-runner simulations for Races 3 to 5, touch input, save import and service worker updates. A separate local update from 0.7.0 preserved an in-progress race.

## 0.7.0 — Guided Race 3 and Race 4

- **Race 3** now loads Testing the Waters with its eight recommended cards. Choose how to prevent a bust, borrow a temporary die, resolve a successful push and use each Run ability.
- **Race 4** adds guided choices for Pineapple Rocks, Batter Beaver, Jacques Couteau, Dapper Doggie and Stinky Cheese. Races 1 to 4 now have guided abilities.
- **Free rolls** let you select the group before revealing results. Each eligible runner resolves Jacques Couteau against the same sword totals. You can save, reload or undo a selection.
- **Existing races** keep the previous card controls for the rest of the current round. The new guidance starts next round. New races use it immediately.

**Updating from 0.6.0** — Export your race, then merge the full repository. Include `docs/race-three.js`, `docs/race-four.js` and `docs/timing.js`. After Pages deploys, choose **Check for updates**. Close all game tabs when prompted and reopen. Keep both existing private packs. No files need deleting.

**Checks** — All board, ability, offline and save regressions passed in Chromium. Simulated races completed for both presets with two and three runners. Each round balanced the public supply and all player zones. A local upgrade preserved a 0.6.0 mid-round save. Offline touch tests covered temporary dice, bust prevention, comparison choices, a reload and an export during a chained free roll.

## 0.6.0 — Still Waters Run Deep

- **Still Waters Run Deep** completes guided movement on all four base tracks. Start at the bottom left and finish at the top right. The game tracks ten red lines, 69 water spaces, 19 reward spaces, both shortcuts and the jet pack.
- **Race 4** selects the suggested track and eight cards. Bahama Llama, Dope Cat and Wikiwiki Dinosaur have guided effects. Five cards still need manual decisions.
- **Water warnings** explain how to leave the island before you pay for the blue shortcut. On any mapped track, the game tells you when every exit requires a water step.
- **Save imports** now accept races exported during Move & buy. You can retry an older export that failed at that stage. Older Still Waters races gain mapped movement if everyone is at the original start. A race with manually placed runners keeps its positions and manual controls.

**Updating from 0.5.0** — Export your race, merge the repository files including the new `docs/still-waters-run-deep.js`, then use **Check for updates** after Pages deploys. Close all game tabs when prompted and reopen. Keep both existing private packs. No files need deleting.

**Checks** — All four board suites passed in Chromium. A local upgrade from 0.5.0 retained the seed and both packs. Touch tests covered a mid-move reload, an exact finish and both shortcuts. Export and import preserved the Move & buy stage and pending die losses.

## 0.5.0 — Ahead of the Curve

- **Ahead of the Curve** now starts in the grey area on the left and finishes at the bottom centre. Race 2 selects it automatically. Runners sharing the start or finish are stacked vertically.
- **Movement** now covers the full track, including 17 water spaces, nine red lines, both shortcuts and all reward spaces. The route planner shows movement costs and respects the available water steps.
- **Old saves** move untouched start markers to the left. A race still at its original start gains mapped movement. If a runner has already moved manually, the race remains manual and the runner keeps that position. Start a new Race 2 to use the map in that case.
- **Setup** labels each track Mapped or Manual.

**Updating from 0.4.0** — Export the race for backup, merge all repository files including `docs/ahead-of-the-curve.js`, then check for updates. Close all game tabs when prompted and reopen. Keep both existing artwork packs. No files need deleting.

## 0.4.0 — Testing the Waters and Race 2

- **Testing the Waters** now handles land, water, ten red lines, rewards, all three shortcuts, the jet pack and the finish. Choose **Race 2 cards · Testing the Waters** to play this combination immediately.
- **Race 2** sets up all eight cards on the recommended Ahead of the Curve board. Movement on that board is still manual. You can change boards before starting.
- **Water movement** on both mapped boards tracks the steps granted by Undercover Fish and Bahama Llama. Land uses ordinary steps first. The route planner respects your remaining water allowance.
- **Existing saves** keep their original board mode. Start a new race to use mapped movement on Testing the Waters. The original artwork and die packs still work.

**Updating from 0.3.0** — Export your race, merge the repository files including all three new scripts in docs, then check for updates. Close all game tabs when prompted and reopen. No files need deleting.

## 0.3.0

- **Red lines** now count from Start on Nothing Goes Right. The first step is still in section 0. Crossing the first red line moves you to 1. The next draw gives each trailing runner one extra die per line behind the leader.
- **Draw allowance** shows the base nine dice, permanent hands and catch-up bonus. The start die remains separate.
- **Existing races** recalculate mapped positions once on opening or importing. The game preserves rolls already made. If a draw is in progress, return excess dice you just drew and keep misses carried over from last round. Previously resolved rounds stay as played.
- **Rolled dice** use the original symbols and blank faces from all 13 sheets. Tap a die to read its result. Used dice retain a dimmed face with a Used label.

**Updating from 0.2.0** — Export the race first. Replace the repository files, check for updates and reopen the game. Choose **Load die faces** and select `Cubitos-Dice.json` once per browser profile. The original card and track pack stays installed. Text results remain available until the dice pack is loaded. Keep both JSON files private and outside the repository.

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
