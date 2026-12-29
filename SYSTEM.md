# Cubitos Offline development handover

**Current release 0.17.1** · Race schema 1 · Artwork packs 1 and 2 · Pages source main /docs

Read this document, README.md, CHANGELOG.md and the current source before starting work. Update this document in the same commit as each release. Keep it as a concise description of current behaviour, decisions, limitations and the next work. Move obsolete details to CHANGELOG.md. If the source and notes differ, investigate before changing behaviour.

## Product and rules

One person plays two or three independent hands for strategy testing. Preserve offline play, touch use, desktop controls, transparent odds, reproducible rolls and the ability to override incomplete rules. Avoid unsolicited AI opponents or network dependencies.

Use the owner's Cubitos base and Fowl Play rulebooks, the selected card text and the relevant clarifications as rules evidence. Record unresolved interpretations explicitly. Keep the original PDFs and scans private. Request the relevant source if absent. Existing automation is not proof of a rule.

- Maintain independent Draw, Roll, Active and Discard zones. Keep misses between rounds. The start die rotates and is outside the draw allowance. Preserve bust risk once triggered, including when active dice later leave.
- Allow independent push/pass decisions until everyone is ready. For contested timing prioritise the largest Roll Zone then clockwise from Start. The interface permits manual runner switching. Run effects precede a shared swords comparison. Preserve that comparison through later die changes. In this one-person interface resolve all guided Move, Buy and Discard actions clockwise from Start so contested trays are handled consistently. Runner tabs may inspect any hand. Keep deliberate table overrides available.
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
| docs/movement.js | Shared legal routes, water budget, special spaces, lap progress and race completion |
| docs/race-two.js | Race 2 setup, optional effects and draw exemptions |
| docs/race-three.js | Race 3, safe pushes, temporary dice, targets, Fat Cat and Supah General |
| docs/race-four.js | Race 4, extra push dice, credit tracking, compulsory loss, grey dice and Jacques Couteau |
| docs/race-five.js | Race 5, Champion draw selection, Broken Cow, Up to 11, Mr. Bats and Jurassican options |
| tests/five.js and tests/five_touch.py | Race 5 effects, draw limits, optional bonuses, mixed markets and offline touch flow |
| docs/race-six.js | Race 6, Stogie group, compulsory push reminder, Rolling Stoned rescues and Crabby transfers |
| tests/six.js and tests/six_touch.py | Race 6 effects, rescue odds, timing, tied recipients, saved selections and touch tests |
| docs/race-seven.js | Race 7, Pinch Eater, Chilly, Muggles, Punk Fruit, El Bandito, Cheese Boy, Pronto Bronto and Schmutz |
| tests/seven.js and tests/seven_touch.py | Race 7 effects, two-lap movement, saved selections and touch tests |
| docs/tour.js | Tour de Cube markets, preset highlighting, linked boards, independent runner pins, overview and Dope Cat |
| tests/tour.js and tests/tour_touch.py | Mixed markets, transitions, split positions, cross-board draws, scoring and offline touch flows |
| docs/fowl-tracks.js | Upright column coordinates, terrain, line bands, pitfalls, independent islands and shortcuts |
| docs/victory.js | Victory Tours setups, pitfall choice and pink power ledger |
| docs/flying-high.js | Fowl Play timing, free rolls, trade picker, start die checks, grey conversion and Birdy Cup effects |
| tests/fowl.js and tests/fowl_touch.py | Fowl Play rules, board reachability, card interactions, saved choices and offline touch flows |
| docs/cult.js | Immediate steps, reward timing, grouped free rolls, PiNOWple repeats, token spending and Smart Pup losses |
| docs/take-that.js | Comparison winner, optional benefits, compulsory transfer, control handover and red loss |
| tests/cult.js and tests/cult_touch.py | Cult of the New ability tests, offline reloads, mobile controls and mid-transfer export and import |
| docs/do-it-now.js | Grouped hits, optional Active responses, Cat Now! and Intoxicated Cheese movement |
| tests/do-it-now.js and tests/now_touch.py | Do it NOW! timing, dice choices, route planning, upgrade compatibility and offline saves |
| docs/whatevs.js | Benjamin and Vant timing, same-side red line index and Decision Pigeon movement |
| docs/justice.js | Custom aqua cards, compulsory grey gains and immediate Coo movement |
| tests/whatevs.js and tests/whatevs_touch.py | Red line fixtures, safe pushes, nested effects, custom markets and saved flight choices |
| docs/timing.js | Shared Now choices, group rolls, comparison gates, Run effects and mandatory returns |
| tests/abilities.js | Ability timing, choices, interactions, undo and legacy round checks |
| tests/presets.js | Seeded two- and three-runner simulations and checks on dice totals |
| tests/waters.js | Board, water movement and Race 2 regressions |
| docs/game.js | State, RNG, dice, abilities, map, phase transitions, rendering and saves |
| docs/components.js | Character ordering, setup, track order, fan positions, clarification viewer, grey piles and Cat Tastrophy previews |
| docs/decisions.js | Grouped choices, unused Run effects by runner and roll confirmation |
| tests/setup_touch.py | Market and preset grids, mixed single and grouped dice and repeated taps across three decisions |
| tests/components_touch.py | Character choice, artwork decode, fan positions, grouping, reserve, fill, roll, choices and saves |
| docs/interface.js | Race bar, section shortcuts, risk, dice, purchases and per-runner track views |
| tests/interface_touch.py | Viewport checks, navigation, touch, mouse panning, layout changes, budget and undo |
| docs/version.js | Release number shared by the footer and worker |
| docs/sw.js and offline.js | Scoped cache, install, update detection and status |
| tests/race.js | In-browser rules regression invoked by offline.py |
| tests/audit.js and tests/audit_touch.py | Mixed timing, compulsory returns, purchase guards, saved choices and viewport checks |
| AUDIT.md | Rules evidence, coverage, interpretations and measured UI priorities |
| tests/offline.py | Project-path installation, offline reload and update regression |

Static classic scripts run without a build step. Keep paths relative and add every new runtime file to the worker manifest. Split new ability families and track definitions into small files as coverage grows. Preserve script load order and event handlers during extraction. Avoid embedding scans or generated base64 in code.

## Compatibility

- The live race is g. select synchronises the current runner references. Route mutations through act for undo and persistence. Use diceRandom for race dice. Export includes the seed, round, zones and pending decisions. Undo history is memory-only. Do not silently overwrite an incompatible save. Test a migration with a previous export before changing schema.
- Local storage uses cubitos1 plus the project directory. Artwork uses a path-specific IndexedDB database and key v1. Keep these stable across application updates. Do not delete unrelated caches on the same origin.
- Both packs contain ordered arrays of 86 card slots and six tracks. The first pink and aqua entries contain whole sheets, with six empty slots after each. Card order, sheet offsets and track indices are significant. Introduce stable IDs and migration before reordering or extending them.
- Cubitos-Artwork-v2.json extends the original pack with pieces keyed by character, fans and notes keyed by catalogue name. Notes contain a page number and ordered WebP parts. Batter Beaver spans columns. Validate before replacing the v1 IndexedDB entry. The separate dice1 store key does not change. On an old pack use the Setup import button. Never replace a race to refresh artwork.
- Use only local artwork. Never include the private JSON, race exports, original HTML or scans in a public release. Review staged files even with ignore rules.

- Cubitos-Dice.json is a separate private pack stored under dice1 in the artwork database. Its 13 WebP sheets are 456 pixels square. Use the existing tile indices and rotation signs. Preserve the text fallback when the pack is absent. Never commit either JSON pack.
- On Nothing Goes Right, band measures lines passed from Start towards the right. The first step has zero, and the final section has eight. Draw bonus equals the leading count minus the current count. Schema 1 races with no lineVersion are corrected once on import or resume. Preserve the seed, rolled results and completed decisions. Keep lineVersion 2 in new saves to avoid overwriting manual adjustments.

## Current coverage and open work

All seven Champion Tours, three Tour de Cube and five Victory Tours presets have guided effects. All 86 cards have guided controls in new games, including the two custom aqua cards. Check game.js, timing.js and the individual race modules for coverage. A Guided label does not guarantee every interaction. Nothing Goes Right uses a hand-mapped grid, red-line bands and rewards. Testing the Waters is mapped for new games. Ahead of the Curve uses mapped movement for new games and eligible saves. Still Waters Run Deep completes the four base boards. New games on both Fowl Play tracks are mapped. Choose one or two laps on any single board. Legacy manual races use one lap. The start die assumes one credit face, one two-money face, one step and three blanks. Verify this against the physical die.

On Nothing Goes Right the route planner uses staggered coordinates. Keep the 132 mapped positions and 17 water cells distinct. Start and finish share S with directional entry and exit. Paired loss icons are interpreted as two optional losses. The flag plus loss grants a fan then offers a loss. Check those interpretations against physical play. Pending rewards and frozen sword totals are optional schema 1 fields. Bob counts water and stays on the current space.
 
Testing the Waters uses track index 5. Only games created with watersMapped use its coordinates. Keep older manual races playable. Use separate S and F positions, 131 land positions including both endpoints, 54 water spaces and ten red lines. A shortest dry route costs 42 steps without specials. Route searches keep alternatives with more water steps remaining. Stop at shortcuts or the jet pack, then resolve explicitly. The swim counter is part of total movement. The effects list resets every round. Pink and yellow take 8 and 5 purchasing power respectively. Blue takes 7 movement. Combined symbols mean both rewards. Verify against physical play.

Race 2 uses Ahead of the Curve (track 0) as printed. Choose Race 2 and then select Testing the Waters to use that market on the alternate course. Punch Guy requires a red loss from any zone. Accepting the benefit sets punchNext, promoted to punch at the next draw for one round. The winner can use Captain Bark before comparison. Check new ability interactions involving active die removal, timing and future draw bonuses.

Ahead of the Curve uses index 0. In landscape orientation S is on the left at [7, 50] and F is in the bottom middle at [40, 86]. There are 144 land positions including both endpoints and 17 water spaces. Four exits, three entrances, nine lines and 36 steps by the shortest dry route without shortcuts. Pink uses 13 purchasing power and blue uses 6 movement. Free gains respect the printed limits of 4, 5 and 8. Positions with multiple icons resolve both effects. An exact finish stays on F until overrun or a tied extra round. Old saves used [40, 87] for S. Only correct markers with the old S identity. Never approximate free taps by snapping to a nearby mapped cell. The curveMapped flag stays false after migrating an in-progress manual race.

Still Waters Run Deep is index 4. Read the grid with the title upright. Coordinates rotate back into landscape percentages for display. S is at the bottom left and F at the top right. There are 100 land positions including both endpoints and 69 water spaces. Five spaces border S and four border F. The shortest dry route costs 41 steps and unlimited water reduces that to 23, without specials. Ten lines separate start from finish. The isolated island consists of 0,13 and 2,13 and 1,14. Blue costs 8 to enter and yellow costs 15 to leave. Both accept money and credits. The jet pack doubles remaining steps once. Repeated loss icons resolve as separate optional losses. The stillMapped flag is true for new races and for old races with every runner at the original S [19, 92], no lines or laps and S as origin. Preserve all free taps in other old races.

Schema 1 stores the literal stage name Move & buy. Exempt that exact field value from the importer's ampersand check. Preserve all other text validation. The offline regression imports an actual export in this phase with a pending triple loss.

## Ability timing

- Use the supplied preset list on page 8, general rules on pages 9 to 13, card text and clarifications on pages 14 to 17. Keep catalogue keys stable. The stored purple key Cubeasaurus displays as Cubasaurus.
- The optional schema 1 field g.newGuides turns on Race 3 and 4 guidance at round initialisation. Do not set it during import. A prior save may have already resolved effects manually. Respect its current round, including any previous Dugout rolls. The same guidance applies to mixed markets when the relevant cards are chosen.
- Push effects count the Wizard and Ledercheesen ability dice active before the push. A prevented bust counts as a successful push. A real bust cancels those bonuses. Preserve bust risk when Pineapple Rocks moves active dice back or Keep On Rollin’ returns a green die. Power adds another active die if available.
- Resolve Now decisions per runner. For Dugout and Batter Beaver, batch holds the selected dice between taps. Keep these dice in exports. Do not roll until the group is complete. Draw runs out before Discard refills it. Free rolls never bust. Chained hits may create more Now choices, including during comparison.
- A borrowed Cubasaurus die must be non-purple, in stock and set to a real face. Track borrowed on that die across moves and busts. Return it after the last runner finishes the round unless already lost. An active purple ability die returns during Run even if its steps are declined. Keep Fat Cat money and movement choices independent. Its movement forces a grey gain when possible. Benchwarmer may target any other owned die apart from the start die.
- Freeze g.swordTotals once per round. Supah General awards optional steps only to the sole leader and requires one red loss even if the steps are declined. Use any zone when the loss does not specify one. Jacques Couteau uses one group of distinct non-red dice per eligible runner, two per strictly lower opponent, limited to available dice. The start die may be rerolled by its owner. A new roll resets the face’s used flag. Treat those selection and reroll details as interpretations to verify against any later clarifications. Block movement until every comparison and chained Now choice is settled.
- Resolve active-colour counts before returning Dapper Doggie in the automatic sequence. Individual buttons allow other orders. Return mandatory dice before movement even when declined. Stinky Cheese power grants greyFree for one round, compatible with Punch Guy. Llama-Rama and Captain Bark use fan(false) to exclude credits.
- Route credit gains through credits(n). Spending does not clear earnedCredit. Batter Beaver checks after movement, destination rewards and Bob. The first loss fixes the remaining count so losing a beaver cannot erase the second obligation. Exclude the start die. Resolve all losses before Buy.

### Race 5

- Use the printed preset on page 8 and Ahead of the Curve at index 0. Keep the keys Up To11, Dr Livingstone, Mr Bats and You Bet Jurrasican for old saves and artwork. Use cardTitle for the printed names. Enable g.guidedFive from round(), never on import or resume.
- Up to 11 can move individual ability dice into Roll before pushing. Remember risk and require the push. In Run, each power face doubles swords by default. The declined flag suppresses a doubling until the next roll. Multiple doubles are interpreted as successive multipliers.
- Champion needs a unique positive leader. Freeze totals first. requireRedLoss and returnRedDie in timing.js share the any-zone loss with Supah General. Allow a borrowed red. Block movement until paid. Promote championNext to champion once. Preserve unselected dice in their original zones by suppressing normal refills during selection. The group roll takes all by default. Hide it across runners while a selection is pending. Carry misses and rotate the start die normally.
- Broken Cow uses two unused ability faces, leaving the spent dice active. Offer pairs at push decisions and in the ability step on either side of comparison. The shared picker includes all available tray colours for Broken Cow. Cubasaurus still excludes purple. Resolve chained Now effects before locking or moving. Borrowed dice return once, even after a bust. Unusual uses later in movement or buying still need table controls.
- Mr. Bats offers money or credits per die at the current fan count. Use credits(n) to track gains. Run automatic colour counts before mandatory returns. You Bet Jurassican offers independent brown and yellow bonuses. Dr. Livingstone and power Bad Cheese still return before movement when declined. Llama Shaman gains money even when red stock is empty.

### Race 6

- Use the printed preset on page 8, Testing the Waters at index 5 and the supplied card faces. Keep the original Mr Dog key. Enable g.guidedSix only in round(). Older mid-round saves may have resolved a card manually.
- Pages 16 and 17 cover Stogie and Fast Cat. Stogie takes all white and grey dice from Draw and Roll without refilling. Fast Cat uses the grouped selection and refills from Discard only after Draw runs out. Resolve any chained Now choices. Free rolls neither bust nor reset must.
- Page 15 covers The Cheese Stands Alone and Rolling Stoned. Simultaneous yellow hits set one push obligation. Track each separate group with cheesePushes. Consume one on a push before recording new hits. Free rolls can add to this count but never reduce it. A committed green die joins the next push. Treat an empty Roll Zone after immediate effects as permission to pass. Check that interpretation against later clarifications.
- Rolling Stoned uses one unused green ability per attempt. Keep picked on the selected grey dice for saves and undo. On failure retain pushEffects, keep risk set and offer any remaining attempts. On success resolve safePush exactly once. Clear selections on accepting a bust. Unselected dice keep their faces.
- Page 14 and the Crabby card govern comparison. Use frozen sword totals, power worth two, ties clockwise from Start. The winner chooses among other runners tied for fewest. Move the actual die to Discard, preserving borrowed and leaving stock and purchase slots unchanged. Require a separate red loss even if the player skips the gift. Reserve the last red and dice already subject to mandatory returns. This restriction is an interpretation to verify against future rulings.
- mustReturn centralises compulsory Run returns. returnAtLock retains previous timing for legacy rounds. Mr. Dog and power The Babe remain usable through comparison in new rounds. Shimmy Shimmy Dino counts active white, dark grey and light grey at the time it is used, including spent dice and blanks.

### Race 7 and lap counting

- applyPreset resets the board, cards and plannedLaps together. Race 7 defaults to two laps on Nothing Goes Right. Single tracks offer two laps. The optional schema 1 field g.laps defaults to one. Enable g.guidedSeven on round initialisation. Treat keys such as Chilly Mc Chillster as immutable.
- Keep q.line local to the board and q.lap as the number of completed laps. For two laps raceProgress adds the lines on completed laps for draw bonuses. This is the interpretation used for catch-up between laps. The four lap lengths in red lines are 8 for Nothing Goes Right, 9 for Ahead of the Curve and 10 each for Testing the Waters and Still Waters Run Deep. Avoid double-counting an exact finish on F.
- A first crossing in a two-lap race returns the runner to Start with unspent steps. Only finishedRace qualifies a runner for scoring or counting overrun. Settle the whole round before choosing a winner. Equal leaders trigger another round for all runners. Pronto Bronto counts remaining local lines in groups of three. It gives no steps in a tie-break round. Manual tracks still require manual counts.
- The printed prices of Wizard, Muggles and Pinch Eater are 3, 3 and 2. Earlier purchases are untouched. Check all 56 base prices against the fixtures in tests/presets.js before altering the catalogue.
- On a Punk Fruit bust, optionally retain all green and grey active dice. Advance the fan normally. Store the pending Run selection on p.punk and picked. Limit each group to nine different colours from Draw and Roll. Both greys count as one, the start die counts separately. Each activation spends one green symbol. Resolve new Now choices before continuing. Pinch Eater may set any own Roll die, including the start die, on a legal face in Active.
- Chilly grants two money and rolls all misses twice. p.chilly queues the second roll while the first roll’s Now effects resolve. This ordering follows the immediate timing rule. The second roll uses the current Roll Zone. Muggles uses grouped free selection and returns during Run even when the money is declined. Cheese Boy stores its two choices independently. Take brown-dependent steps before automatic losses.
- El Bandito uses frozen totals for all runners, counting strictly lower opponents. Block movement until each eligible runner has decided. Track actual die losses with lostDie via lose(), excluding normal discard. Check Schmutz after all rewards and before buying. Its three credits per active ability are independent of taking its step.

### Tour de Cube

- Base rulebook page 8 supplies all three markets. Combotastic uses track 5, Such Much Fans uses 0 and Grand Finale links 4 to 5. Check presetButton against cards, board, plannedLaps and plannedFinale. applyPreset clears the link. Changing individual cards preserves it. chooseTrack leaves the linked course. Keep the existing catalogue keys.
- Grand Finale uses optional schema 1 fields. With g.finale true, store g.track as 4, both mapped flags true and g.laps as 1. Track each runner with q.leg (1 or 2), q.id, q.pos, q.line and q.originLeg. Missing finale means ordinary racing. Use board(q) and runnerTrack(q) for movement, pins and artwork. Compare the board and cell when checking a destination. The same coordinates on two boards represent different spaces.
- Pause at F on track 4. linkTracks spends exactly one regular or instant step to enter S on track 5. Reset local effects and lines. Retain unused movement and water allowance. Never force a transfer. The two dry routes cost 41 and 42 steps plus the crossing. Only F on track 5 completes a course. Finish the current round before scoring.
- Interpret the general finish rule on page 12 as returning to the first board’s Start for overrun or a tied extra round. For catch-up, finaleProgress reads band("F") for each board. Both Grand Finale boards have ten lines. The crossing adds none. Avoid counting an exact finish twice. Verify these interpretations against any future clarifications.
- Captain Bark can advance the fan without fan-track credits, then remain active for brown bonuses. Store barkFan on the die. Take or decline two credits and return the die before movement. Warn before a red loss in comparison. Mr. Soldier uses requireRedLoss after accepting or declining three credits and two steps. Dope Cat tracks catBrown and catGreen separately. The guided action takes only outstanding bonuses.

### Victory Tours and Fowl Play

- Use the supplied expansion booklet pages 1–4 and the card faces in the private pack. Preserve all catalogue keys and the two sheet layouts. The printed Fowl Being card takes precedence over the spelling in the setup list. victory loads page 3 sets in the standard colour order plus pink and aqua. Supply per colour is 12. Light grey starts at 42 and dark grey at 16 before allocating starting hands. Changing the board alone leaves the market and supply choice intact.
- Use g.fowlMapped for new games on Island Hopper (1) and Pits and Perils (3). Leave previous free placements alone even at Start. Convert upright locations to landscape only at grid construction. Use strip group membership to prevent false adjacency across gaps. Check red line bands and all edges against the physical boards when possible. Scan interpretations are covered by fixtures, not independently verified rulings.
- Pits and Perils has 141 positions including S and F, 49 water spaces, ten pits and 15 lines. A shortest dry route costs 63 steps. Only check pitDue at endMove against the round origin. Block buying until a grey die is taken into Discard. If both supplies are empty, log it and continue. Pitfalls are hazards, excluded from Bob rewards. Apply each printed loss on a triple space separately.
- Island Hopper has 102 positions including S and F, 18 water spaces and nine lines. Pink offers two exits. A movement effect can offer an array of choices. Charge once per entrance and do not claim a landing reward until endMove. Green costs 12 steps directly or two separate payments of 13 via an isolated island. The marathon reuses g.finale with g.track 1, g.curveMapped and g.fowlMapped true. secondTrack(1) is 0. Do not treat 0 as missing. Check both boards on import. The tested dry route via black and yellow takes 41 steps, followed by one crossing and 36 more steps on Ahead of the Curve.
- Set g.guidedFowl only at round initialisation. Track used pink power faces once each via markPink, including a die surrendered to Count Flapula. Deduct from available steps after cleanupRun at the start of Move. Prior immediate movement is exempt. Manual pink powers use Mark used. Water Lover requires an adjacent water cell for the extra credits. Multiple active Water Lovers offer a choice of die when tapping the map.
- Birdy McBirdface separates Now credits from Run money. Count Flapula commits loss and gain together, from any zone except the start die. Interpret the pink die itself as eligible. Group Mo’ Llama by symbols. MINE! MINE! checks the start die even in Discard, offers four times the hit and calls requireRedLoss after either response to a hit. Fluffy keeps the gained die and returns brown during Run. Pink Undead borrows red until end of round. Nom Nom keeps the gained brown.
- One-Two-Munch filters grey selection with freeGreys. Use the same grouped roll as other free rolls and refill only if Draw empties. Fowl Being offers its conversion on activation. Interpret the effect as applying to Dapper Doggie’s extra grey payout too. Pigeoty-Wigeoty grants credits per active red. Its three money are independent. Reset the per-die choices on roll.

### Cult of the New

- Check the supplied Fowl Play cards and booklet pages 3 and 4 alongside the base rules on power symbols, comparison ties and compulsory losses. Set g.guidedCult only in round(). Older schema 1 saves keep their existing controls until the next round. Preserve the catalogue keys even when display names differ.
- Feathers McDoo sets p.feather and grants one immediate step. After moving, call finishFeather once. Resolve the printed reward before the next Now choice using the existing reward queue. A pitfall only triggers at the end of Move. Use the normal destination check then, even if an immediate reward was taken. Check the Beaver’s location when activated. Choose all dice before revealing any results. Smart Pup and Feathers have separate Run payouts.
- For PiNOWple, clear pending Now choices first. A power can repeat a guided Now effect even with an empty Roll Zone, since free rolls can produce misses. Reopen the target via d.now and d.repeated. Only a push consumes p.protectedNext. Interpret copying Water Lover as using green without an extra pink cost. Keep manual targets in custom markets under Table controls.
- Take That! freezes g.swordTotals. Use clockwise priority from Start for a positive tie. Store winner and donor indices in g.takeThat until the gift is complete. A donor can use abilities first. Move the die directly into the winner’s Discard, preserving temporary status and stock. Exclude the start die and active dice already owed to a tray in mixed sets. With no eligible donor, award the token and credits alone. Require a red loss even after declining the reward. A newly received red is eligible.
- Keep p.hand as the saved draw token count. Scrappy choices can wait until after comparison. A Cat gain consumes stock without affecting purchases. Spend only once per symbol. The next draw uses the remaining tokens. On purchase two, return every active Smart Pup ability symbol even if the player skipped the money. Ignore ordinary brown money faces.

### Do it NOW!

- Read the card faces, Fowl Play pages 1, 3 and 4 and the base rules on Now timing, free rolls and active dice. Enable g.guidedNow only from round(). Do not replay actions in old saves. Keep response counts on the appropriate active dice and clear d.responses on rolling. Never award bonuses for skipped choices.
- Cat Now! and Pinch Eater share a picker in race-seven.js. Cat excludes white, allows the start die and can take one credit instead. Apply finishNow before activating the target so newly added Justice dice cannot respond to the ability that activated them. Any new Now face can have its own effects. Blank faces count as active.
- Interpret a group of hits as simultaneous. rollGroup awards one Much Munch choice per red arrival to each active pink symbol, including a pink hit from that roll. A single set or borrowed red goes through activateDie directly. Count a red blank too. An accepted response gives one credit even if no dice remain. markPink charges once per used pink power at Move. Do not consume the die on its first response.
- Justice Flappy Pants offers one free die per Now use and three money separately in Run. Interpret PiNOWple’s extra Now and a resolved copy as separate uses. Preserve p.protectedNext through nested free rolls. Let the player order simultaneous choices. Resolve an entire free group or immediate movement before taking another choice. Gate Chilly’s second roll, passing, sword locking and movement on pending effects. Keep the existing sword snapshot after comparison.
- Intoxicated Cheese counts colours at use via punkColour, grouping both greys and counting start separately. Spend p.instant, preserving p.step, water allowances and pink cost timing. Use routeBudget when planning a route during Roll or Run. Resolve a pitfall or destination only at ordinary Move end. Reaching Finish still requires the other hands to complete the round.

### Whatevs and custom aqua cards

- Use the supplied card faces and Fowl Play pages 1, 3 and 4. Set g.guidedWhatevs only in round(). Keep the original Brenjamin The Pineapple key. Reuse the face picker in race-seven.js. Benjamin’s Now power targets grey only. Either active symbol may rejoin Roll before pushing. Preserve risk and commit the push, including when Roll was empty.
- Interpret Vant as an ongoing bonus earned by symbols active before the push. beforePush snapshots the number. safePush grants each eligible symbol one choice after a success, including a rescued push. Newly rolled pink hits wait until the next push. Vant may set grey or white, never the start die. Vant is Active and does not trigger a Now bonus. Clear exhausted choices and use markPink once per power face.
- Interpret Decision Pigeon as one free flight per active symbol during Move. Keep d.pigeonMoved separate from d.used for Run money. Save p.pigeonPicking while choosing. Resolve no hazard or reward in flight. Preserve step, swim and line totals. The board index groups edges between consecutive progress bands by line and side. Spaces can touch two red lines. Never infer eligibility solely from the current count. Island Hopper adds printed cliff edges across gaps. These edges and the treatment of multiple symbols are scan interpretations to check at the table.
- For Justice Poopin Peggy, count active symbols when the runners enter Run. Add later hits via activateDie. Keep p.peggyOwed even if the die leaves Active. Block Move while grey dice are owed and available. For Tyrannical Justice Coo, queue one optional two-step move per Now use on each eligible symbol. Preserve independent Run money. Carry p.instant through saved movement and clear the Coo choice on a different immediate effect.

### Rules audit · 0.15.1

- Derive moveActor from order and the first unfinished hand, independent of the selected tab. Use buyWindow and canBuy in both rendering and actions. Finish pending pit, destination, Bob, Schmutz and Batter Beaver choices before purchasing. Free gains do not consume purchase slots. Keep the start die in Roll when discarding misses.
- Keep p.must for green commitments and old saves. An old yellow obligation with no count represents one push. Queue Justice responses only after all hits from a group are active. A copied compulsory Now resolves without opening the optional free-roll picker. Hold other actions until immediate steps are spent or forfeited.
- p.redOffer stores a pending comparison choice or a captured start face for MINE! MINE! Compare must block movement until the offer and any red loss are settled. Never replay a comparison in an older save. Keep g.swordTotals frozen, including when a borrowed red pays the loss.
- Store new Pink Undead bonus swords on the active power as d.undeadSwords, cleared on reroll. Multiply these and red swords together. Leave manual q.delta and pre-audit adjustments outside the multiplier. Do not infer the origin of old adjustments.
- Rich Dog remains available through comparison in guided rounds. Include Captain Bark in mustReturn. Unused grey coins may wait for Fowl Being until cleanupRun. Reuse the individual Dope Cat and Pigeoty actions in bulk collection so an unavailable part remains open for later dice.

### Responsive layout · 0.16.0

- Keep phase logic and `buyWindow()` in game.js. Only show checkout once pending actions clear. Use the same `canBuy()` guard for display and execution. Keep the market available for inspection in other phases. Preserve the runner bar, correct comparison totals and the return action during another hand’s turn.
- Six sections matter for navigation and tests. The pinned `.hud` contains runner tabs, resources and shortcuts. The decision, board, dice and market use `#decision`, `#course`, `#trays` and `#store`. Keep the separate `#race-log` accessible below play. When shopping, the decision contains the market. Sticky offsets follow the actual bar height, including lap labels.
- Below 740 px the layout stacks, with a two-column exception from 600 px on short landscape screens. At 740–950 px the tablet can split or stack. Above 950 px the board and controls share the row unless expanded. Shortcuts move from the bottom to the top above 1050 px. Check the boundaries as well as common device sizes.
- Keep zoom and relative centre in the tab’s view map keyed by runner and course. Remember before replacing the DOM and restore after layout changes. Reset for a new or imported race. Keep the race JSON, undo history, dice sequence and private packs independent of browsing. A mouse drag must never spend movement.

### Characters and dice decisions · 0.17.0

- Store only distinct numeric indices in optional `g.characters`, in player order. Preserve the character list order in components.js. Indices 0, 1 and 2 are the default Fox, Turtle and Lion. Setup swaps do not alter an in-progress game. Keep track indices stable when changing the order of thumbnails.
- Fan space zero is on the stands. At 13, further advances pay six credits and leave the figure on 13. The fan display uses all hands independently of linked course legs. Its expanded state is local to the tab.
- `decisionMap` operates on a single zone and invokes the first eligible original index once. Preserve all face-up state and separate picked and borrowed dice in face-down zones. Never sort or merge the race arrays for display. Keep the primary Active and Roll trays individual.
- Use `fill()` for an individual draw. Stop after the old Draw pile even if `draw()` has just replenished it. Only the automatic group command uses `fill(true)`. Preserve Champion selection and free colour priority. Keep roll confirmations outside g and the random sequence. Only calls to roll during an action contribute, never setting a face or inspecting a card.
- The shared grey piles already use the correct box totals. A Fowl Play market adds 14 light and four dark dice. Do not select the supply by track index. See AUDIT.md for evidence.
- Check feedback on small-screen shared markers, grouping and Cat Tastrophy previews. Physical Brave and Firefox remain to be checked. Keep both artwork formats supported.

### Setup and grouped choices · 0.17.1

- Keep preset widths equal within each group, including incomplete rows. Champion Tours uses four columns until its container reaches 530 px, then seven. The longer names use two columns until 350 px, then three. At viewport widths below 740 px the setup market uses two columns. Otherwise use four for eight cards and five for ten.
- In decisions.js, choiceOrders stores first-seen ranks by live zone array in a WeakMap. Keep this out of saves. Use a fresh eligible index on each render. Reserve badge space for singles and groups alike. Keep changing free-roll counts below the picker.
- Supah General goes through the normal compulsory red return, including when declining movement. Only the actual loss sets lostDie. Check schmutzDue after movement and pending rewards. Keep tests/seven.js coverage for accepting movement, declining with a choice of red die, and ties.

## Release procedure

1. Confirm baseline version, requested scope and any save impact. Preserve unrelated work. Use patch increments for fixes, minor increments for features and major increments for incompatible releases.
2. Update docs/version.js on every deployment, even for CSS-only changes. Never reuse a published cache version. For a rollback restore the desired code with a fresh version.
3. In README.md keep full update notes for the current release at the top and summarise all previous releases in a newest-first table. Update README.md for user-visible changes, this file for current state and unresolved issues, and CHANGELOG.md for the release summary, tests and migration notes.
4. Run the offline regression. Also check two and three runners, simultaneous and individual draws, bust and fan rewards, comparison ties, purchases, finish ties, manual effects, undo and export/import. Check phone, tablet and desktop widths. Record what was actually tested.
5. Check that the archive opens with docs and the Markdown files at root. Keep the artwork separate. Supply the complete repository ZIP for a fresh installation or clearly identify changed files and deletions for a patch. Do not publish without authorisation.
6. After deployment verify the footer version and offline reload. A waiting worker activates after all old tabs close. If an update fails, retain the previous cache and save. Export the race before attempting storage recovery.

## Latest verification

0.17.1 passed JavaScript syntax checks, all six boards, ability tests, all 56 base prices, Victory Tours price fixtures and 54 seeded simulations in Chromium. The table covers the original 36. See AUDIT.md for the 18 additional mixed-market races. The two custom setups replace the aqua card in Whatevs with Peggy and in Do it NOW! with Coo. Simulations skip optional Feathers movement and use the black branch on Island Hopper. Each simulation checks the stock of every colour, one start die and the return of temporary dice. These deterministic runs exercise the rules and do not measure balance.

| Race | Two runners, rounds | Three runners, rounds |
| --- | ---: | ---: |
| 1 | 23 | 20 |
| 2 | 31 | 28 |
| 3 | 19 | 13 |
| 4 | 15 | 12 |
| 5 | 16 | 22 |
| 6 | 16 | 18 |
| 7 | 37 | 31 |
| Combotastic | 35 | 28 |
| Such Much Fans | 20 | 26 |
| Grand Finale | 23 | 27 |
| Cult of the New | 17 | 20 |
| Do it NOW! | 23 | 25 |
| Flying High | 16 | 18 |
| Whatevs | 38 | 38 |
| The Grand Birdy Cup Off! | 22 | 21 |
| Birdy Cup marathon | 25 | 27 |
| Custom Peggy | 41 | 37 |
| Custom Coo | 31 | 32 |

Offline Chromium touch tests covered Races 5 to 7, Tour de Cube and Victory Tours. Cases included choosing a Water Lover, undoing a pitfall, cancelling and completing a Count Flapula trade, resuming a partial grey selection, both pink exits and a marathon export with runners on separate boards. Width checks covered 320, 375, 820 and 1366 pixels. Cult tests covered double rewards, a repeated Now ability, protected misses, a transfer from each zone, choice of red loss, saving a transfer, spending tokens and Smart Pup losses. Do it NOW! checks included simultaneous hits, copied abilities, deferred pink costs, route planning during Roll, reloading during Chilly, undo, export and import with both steps and responses left. Whatevs checks covered the two face pickers, repeated safe pushes, the 15 line fixtures on Pits and Perils, same-side and reverse destinations on all six boards, an exported Pigeon choice, a pitfall, both custom cards and all 86 market labels. A local service worker upgrade from 0.17.0 preserved an in-progress three-runner Whatevs race byte for byte in JSON. The setup checks cover 15 widths from 320 to 1536 px in both market modes. At four widths, the grouped dice tests compare button positions before and after each tap. The component test decodes all new scans and exercises the new controls. The interface test covers 13 viewport sizes from 320 to 1366 px, action hit testing, pinned resources, zoom, switching hands, resizing, tablet and desktop layouts, mouse panning, buying twice, undo and checkout. See AUDIT.md for measured positions. The audit added nine viewport checks, the red offer across a reload, a clockwise last-die purchase and an exported double push followed by undo. Live Pages and physical devices remain unverified.
