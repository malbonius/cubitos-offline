# Cubitos Offline rules audit · 0.15.1

This pass compared the 0.15.0 game with the supplied base rulebook, Fowl Play booklet and card faces. It focused on decisions that change the outcome of an experiment, particularly when effects overlap. The original source materials remain private.

## What changed

| Situation | Behaviour in 0.15.0 | Behaviour in 0.15.1 | Evidence |
| --- | --- | --- | --- |
| Waiting to push | Priority could change after a roll without a fresh indication | When hands are ready for a push decision, the game identifies the largest Roll Zone and breaks ties clockwise from Start. Independent switching remains available. | Base p. 10 |
| Discard all misses | A blank start die disappeared from the hand | The start die stays in Roll and passes clockwise at round end | Base pp. 9–11 |
| The Cheese Stands Alone | One flag lost a second obligation from a separate free roll | One push per distinct roll with yellow symbols. Free rolls never pay a push. A protected push still counts. | Base p. 15 |
| Mandatory Now abilities | Yellow symbols bypassed Justice responses and the PiNOWple repeat picker | Both Justice cards recognise these uses. A copied yellow ability adds a push. | Card faces and Fowl Play p. 4 |
| Immediate movement | The underlying pass action could bypass Reckless Cheese | Spend or forfeit the immediate steps before continuing. These steps cannot activate a shortcut or collect an ordinary destination reward. | Base pp. 12–13, 15 |
| Run order | Rich Dog returned at sword lock. Collecting guided dice could spend an unavailable part of Dope Cat or Pigeoty-Wigeoty. | Rich Dog can wait until after comparison. Each available part pays once. A later colour can unlock the other part. Unused grey coins can wait for Fowl Being. | Base pp. 9, 11, 17 and card faces |
| Gifts | Captain Bark could leave as a gift and evade its compulsory return | Active Captain Bark is reserved for its tray return, including after taking just the fan | Base pp. 13, 16–17 and card face |
| Red rewards | Mr. Soldier, Punch Guy and MINE! MINE! applied benefits automatically. Punch Guy took an active die. | Accept or decline the benefit, then return a red from any zone if required. A blank start die triggers neither part of MINE! MINE! | Base pp. 9, 13–14 and Fowl Play p. 4 |
| Pink Undead | A discarded power could win a comparison after a bust. Up to 11 missed its bonus. | Keep earned swords on the active power and include them in doubling. Preserve the comparison once locked. | Base pp. 13, 15 and both card faces |
| Shared stock | Switching tabs allowed a later runner to claim the last die. Direct purchase calls could ignore the disabled button. | Start acts first. Finish each hand clockwise. Check purchases against the phase, pending effects, stock, price, previous colours and two-die limit. Free gains remain separate. | Base pp. 11, 13 |

## How to check the fixes at the table

1. **Compulsory pushes.** Roll two yellow symbols together and get one more from a free roll before pushing. If misses remain, the count should go from two to one on the first push. Undo restores two. Resolve any fresh yellow hits separately.
2. **Red loss.** Give the Punch Guy winner an active sword and a red miss. Decline the bonus and return the miss. The original comparison stays visible, the active sword stays in play and the next draw has no exemption.
3. **Order of effects.** Collect Pigeoty-Wigeoty’s money while there are no active red dice. Bring a red die into Active using Broken Cow. The credit is available, and collecting again cannot repeat the money.
4. **Last die.** Start with Turtle in a three-runner race. Before Turtle buys, view Lion. The game offers a return to Turtle. Buy the last die, finish the hand and check that Lion sees an empty tray. Fox follows Lion.

## Coverage and limits

Run the offline test command in [README.md](README.md) with both private packs. The suite uses a temporary project path and a disposable Chromium profile. All JavaScript files passed syntax checks.

| Test group | Result |
| --- | --- |
| Existing two- and three-runner scenarios | 36 completed races, 891 rounds. Includes all printed presets, the marathon and two custom aqua setups. |
| Additional mixed markets | 18 completed races, 312 rounds. Nine markets with two and three runners on Pits and Perils. Across the nine markets all 86 cards appeared. |
| Inventory | Checked the total supply by colour, non-negative supplies and funds, the single start die and the return of temporary dice after each round. Separate tests check the purchase limit before round reset. |
| Movement | Ran the six board suites, including red lines, water, shortcuts, pits, linked boards, multiple laps, exact finishes and tied extra rounds. |
| Offline use | Reloaded with pending choices, undid actions and imported real exports. A local service worker upgrade from 0.15.0 preserved an in-progress three-runner Whatevs game byte for byte in JSON. |

The mixed simulations deliberately add one die of each market colour and an extra white die to each starting Draw, removing them from supply. These fixtures force interactions earlier and have no effect on a normal game. They use deterministic decisions, skip some optional effects and do not test balance. Appearing in a market does not guarantee every face, order or pairing occurred. Directed tests in `tests/audit.js` and `tests/audit_touch.py` cover specific decisions. The maps were regression-tested against the existing fixtures. Their individual boundaries were not independently redrawn.

## Rulings to verify in physical play

- **Ordering.** The rules allow independent movement when nobody is waiting. The app always uses the clockwise procedure for guided Move, Buy and Discard. That prevents a conflict before anyone commits to an irreversible spend. Manual table corrections remain available.
- **Yellow and Justice.** Each mandatory yellow Now counts as a use for Justice. Several in one roll still require only one push. A forced push expires if no dice remain after immediate decisions. A yellow result during Run does not restart Roll.
- **Pink Undead.** The booklet addresses the borrowed red after busting. For the bonus sword, the app applies the base rule that only active swords count. A manual sword adjustment is applied after multipliers. Pre-audit saves retain existing adjustments because their source cannot be established.
- **Legacy saves.** A previous push flag can restore only one outstanding push. Finished rewards, losses and purchases are never replayed. A save already in Move or Buy resumes guided play with the first unfinished hand clockwise.
- **Outstanding checks.** Confirm the start die face frequencies against the physical die. Existing assumptions about paired map icons, a gift competing with a compulsory return, and movement beyond a linked finish remain in [SYSTEM.md](SYSTEM.md). Some unusual timings, such as using Broken Cow during buying, still require table controls.

## Screen-size findings for the next UI pass

In a three-runner Whatevs fixture with eight active dice and two misses, the following positions were measured in CSS pixels from the top of the page, at the default zoom. The actions were measured in their respective phases.

| Viewport | Board width | Push | End move | First Buy button |
| --- | ---: | ---: | ---: | ---: |
| 320 × 640 | 286 | 716 | 689 | 1,308 |
| 375 × 800 | 341 | 656 | 699 | 1,264 |
| 667 × 375 | 633 | 719 | 692 | 1,215 |
| 768 × 1,024 | 734 | 769 | 742 | 1,283 |
| 820 × 1,180 | 786 | 774 | 747 | 1,268 |
| 850 × 800 | 816 | 789 | 762 | 1,287 |
| 851 × 800 | 430 | 308 | 301 | 950 |
| 1,024 × 768 | 527 | 289 | 282 | 961 |
| 1,366 × 768 | 715 | 289 | 262 | 844 |

No page-level horizontal overflow appeared in the sampled states. The first purchase was below the initial viewport at all nine sizes. Increasing the viewport from 850 to 851 pixels almost halved the board width when the two-column layout began.

**Recommended priorities for the redesign**

1. Keep the current hand, pending decision and phase actions within reach, particularly on small phones and in landscape.
2. During Buy, bring the market, remaining budget and purchase count together. Place the finish action after the buying options so it is harder to skip them accidentally.
3. Give tablets a choice of board emphasis or side-by-side controls. Preserve board zoom and the runner’s position when changing orientation.
4. Check on Android Brave and desktop Firefox before settling the design. These measurements used Chromium viewport emulation. The live Pages deployment and physical devices were outside this test.

## Responsive layout check · 0.16.0

These are the top edges of the same three actions in the Whatevs fixture above, in CSS pixels from the top of the page. Each pair shows 0.15.1 → 0.16.0. The comparison uses the default layout with the track fitted.

| Viewport | Push | End move | First Buy button |
| --- | ---: | ---: | ---: |
| 320 × 640 | 716 → 347 | 689 → 521 | 1,308 → 285 |
| 375 × 800 | 656 → 326 | 699 → 548 | 1,264 → 289 |
| 667 × 375 | 719 → 251 | 692 → 151 | 1,215 → 204 |
| 768 × 1,024 | 769 → 300 | 742 → 716 | 1,283 → 251 |
| 820 × 1,180 | 774 → 300 | 747 → 741 | 1,268 → 254 |
| 850 × 800 | 789 → 300 | 762 → 707 | 1,287 → 256 |
| 851 × 800 | 308 → 300 | 301 → 707 | 950 → 256 |
| 1,024 × 768 | 289 → 302 | 282 → 197 | 961 → 408 |
| 1,366 × 768 | 289 → 311 | 262 → 206 | 844 → 460 |

Push and the first purchase are reachable without scrolling in all nine samples. The largest gains are on phones and tablets. Push sits 22 px lower on the 1,366 px desktop, where it remains alongside the board. The fitted board at 850 and 851 px now measures 783 and 784 px respectively. Short landscape screens trade some initial board width for simultaneous access to movement controls. **Track** and **Turn** jump to the relevant panel if a long list of effects or a short viewport pushes a control out of sight.

The offline interface test also checks 541, 950, 951 and 1,051 px. It verifies hit targets, page width, independent runner views, layout switches, mouse drag, budget and undo. These checks use Chromium with touch emulation and a local project path. Actual hardware, desktop Firefox and live Pages still need separate confirmation.

## Component and decision checks · 0.17.0

| Check | Evidence and implementation |
| --- | --- |
| Grey dice | Base rules pp. 4, 6, 7 and 9 give 28 light and 12 dark, seven light and two dark per runner, and one shared reserve for each shade. Fowl Play pp. 1–2 add 14 light and four dark. The existing stock calculation matches. The new display reads live stock. |
| Fan positions | Base rules p. 13. The stands represent zero. Numbers run clockwise from 1 to 13. Further advances pay six credits at 13. Tested all 14 positions with three figures together. |
| Clarifications | Base pp. 14–17 contain 56 entries. Fowl Play p. 4 adds 12. Preserved the two parts of Batter Beaver in reading order. The other 18 cards have no dedicated entry. |
| Draw choice | Base p. 10 allows choosing dice after replenishing Draw. Individual Fill remaining pauses there. The explicit automatic command continues. Tested selecting a specific die after a refill, then filling the rest. |
| Same result | Two consecutive blank rolls produce separate confirmations. Setting a face does not roll. Grouping a choice does not merge dice or change a zone. |
| Updates | A locally hosted 0.16.0 race survived the worker update, replacement of the old artwork pack and a network-disabled reload. The repository excludes both private packs. |

## Setup and Schmutz checks · 0.17.1

- Base rules pp. 13, 14 and 17 cover loss, Supah General and Schmutz. A sole winner loses a red die even when declining the movement. The loss qualifies that runner for three credits per active Schmutz after movement and rewards, before buying. The one-step benefit is separate. A tied comparison causes no loss through Supah General. The existing logic passed both winner cases and the tie.
- Tested the two setup markets and preset button widths at 15 viewport widths from 320 to 1536 px. Checked that changing Race 2 to Testing the Waters manually retains its market.
- At 320, 375, 820 and 1366 px, repeated taps reduced groups of three to singles in Draw, a Dugout free roll and Cull. Checked the order and coordinates of the available dice with identical copies separated by other colours.
- Updated a locally hosted 0.17.0 installation to 0.17.1. The saved three-runner race matched its original JSON and the new checks ran offline in Chromium with touch emulation.
