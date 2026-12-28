# Cubitos Offline

**v0.17.0** · One person controls two or three runners. The game runs in a browser and stores each race on the device. It needs no server-side code, build command or account for play.

## Current update · 0.17.0

**Choose your runners and follow them on both tracks.** This release adds the scanned figures, fan board and rulebook entries, plus changes to dice selection and rolling.

- **Setup** offers eight characters. Tap a portrait to change it. Choosing a character already in play swaps the two seats. Names use the corresponding colours. Base tracks follow their first appearance in Races 1–4, with Fowl Play tracks under their own heading.
- **Fan track** opens below the racetrack. It follows all runners, including those sharing a space or racing on different boards. The stands represent zero fans.
- **Ability cards** open with a collapsed rulebook clarification wherever the books provide one. The private pack contains 56 base entries and 12 Fowl Play entries. On a die, **Manual effects** and **Set face or mark as used** also start closed.
- **Cat Tastrophy** lists one eligible die per row with cost and stock. **View** opens the ability in place without spending the choice.
- **Dice decisions** group equivalent dice in the same zone. Tap once per die. The main Active and Roll trays still show each die. Selected, borrowed and otherwise distinct dice remain separate.
- **Roll feedback** gives each roll action a number and shows hits and total dice rolled. The rolled dice briefly move unless reduced motion is enabled. Repeating the same result still gives a fresh confirmation.
- **After comparing swords**, the warning lists outstanding abilities by runner. Choose **Review** to return to a hand or skip the remaining optional effects together.
- **Grey supply** shows the shared light and dark dice left. **Fill remaining** stops when Draw empties. Pick from the refilled dice or tap again. **Fill & roll everyone** remains automatic across refills.

### Updating from 0.16.0

1. Export your race. Merge the repository ZIP into the root, including `docs/components.js` and `docs/decisions.js`. Keep both JSON packs private. No files need deleting.
2. After Pages deploys, choose **Check for updates**. When prompted, close every game tab and reopen. Check for **0.17.0** in the footer.
3. On each device, open **Setup → Load Cubitos-Artwork-v2.json** and select the new file once. It includes the original cards and boards. Keep your existing **Cubitos-Dice.json**. Choose **Resume** to continue your current race.

The old artwork pack still works with numbered pieces and fan totals. New scans and clarifications appear after the pack upgrade. Existing races keep Fox, Turtle and Lion as applicable. Choose different characters when starting a new race.

## Previous updates

| Version | Summary |
| --- | --- |
| 0.16.0 | Redesigned setup and the race table with pinned resources, shortcuts, board controls, per-runner zoom and an integrated market. |
| 0.15.1 | Audited mixed abilities, compulsory pushes, optional rewards, die returns and clockwise purchases. Added the [audit report](AUDIT.md). |
| 0.15.0 | Completed Whatevs, the two custom aqua cards and guided controls for all 86 cards. |
| 0.14.0 | Completed Do it NOW! with Cat Now!, immediate routes, grouped free rolls and bonuses for using Now abilities. |
| 0.13.0 | Completed Cult of the New with immediate rewards, protected repeats, Take That! transfers, draw token spending and Smart Pup losses. |
| 0.12.0 | Added the five Victory Tours markets, two mapped Fowl Play tracks, pink power costs, guided Flying High and Birdy Cup, and a linked marathon. |
| 0.11.0 | Added all three Tour de Cube presets, linked boards in Grand Finale and separate choices for Captain Bark, Dope Cat and Mr. Soldier. |
| 0.10.0 | Added Race 7, two-lap racing and catch-up dice across laps. Completed guidance for all 56 base cards and corrected three prices. |
| 0.9.0 | Added Race 6, chained free rolls, Rolling Stoned rescue odds, compulsory pushes and Crabby gifts. |
| 0.8.0 | Added Race 5, Champion draws, Broken Cow borrowing and optional sword doubling. Corrected the order of colour bonuses and die returns. |
| 0.7.0 | Added guided Races 3 and 4, grouped free rolls, temporary dice and shared sword comparisons. |
| 0.6.0 | Mapped Still Waters Run Deep, added the Race 4 preset and water warnings, and fixed Move & buy save imports. |
| 0.5.0 | Corrected the start and finish on Ahead of the Curve, mapped the track and added movement labels to setup. |
| 0.4.0 | Added mapped movement on Testing the Waters, water allowances and all eight Race 2 abilities. |
| 0.3.0 | Corrected red lines and catch-up draws, migrated old saves and added original die faces via a private pack. |
| 0.2.0 | Added shortest routes and Bob reward selection on Nothing Goes Right. Corrected land spaces, combined rewards, sword totals, Rich Dog and forced pushes. |
| 0.1.0 | Introduced the GitHub Pages build, private artwork import, local saves, offline caching and update checks. |

## Publish with GitHub Pages

1. Create a repository, for example `cubitos-offline`. Extract the repository ZIP locally. Upload its contents so that `README.md`, `SYSTEM.md` and the `docs` folder sit directly in the repository root. Keep the private artwork JSON, scans, original HTML and race saves outside the repository.
2. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/docs**, then save. GitHub's [publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) covers this setup.
3. Open the published address, normally `https://USERNAME.github.io/REPOSITORY/`. Choose **Cubitos-Artwork-v2.json** for tracks, cards, characters, the fan track and clarifications. Under **Load die faces**, choose **Cubitos-Dice.json**. The browser reads it locally. Keep a backup of both files.
4. Wait for **Offline ready** and the race setup screen. Reload once with the network disabled to check the installation. Repeat the import on each device or browser profile. On Android use a normal browser tab and optionally add a home screen shortcut. If a standalone window has separate storage, import there too.

Pages serves everything in docs. Treat the published site as public. No scans are included in this repository. This unofficial project is for personal play.

## Play and experiment

Start with **Race 1** and **Nothing Goes Right**. Use **Fill & roll everyone** for automatic draws, or select each runner's dice separately. Switch tabs during rolling, then pass or resolve a bust for each runner. Use guided dice, lock swords for everyone and check the comparison before moving. Starting with the start die holder, take each runner clockwise through Move, Buy and Discard. Tap adjacent spaces and buy up to two different colours. **Help** explains the phase sequence.

The catalogue contains 86 cards and six mapped tracks. Choose one or two laps on any single board. Linked courses have one crossing between boards. Tap a card to check its printed text. Some combinations in custom markets still need playtesting. Use **Table controls** to override a result when necessary. Older saves may show **Manual** until the next round.

Use **Turn** to get back to the current decision after browsing the board or the market. The first **+** zooms towards the runner. Drag to pan, tap the crosshair to find the runner, or tap the zoom level to fit the track. Each hand keeps its own view for each board until you reload, start a new game or load a save.

**Undo** restores the dice sequence. Export a save before branching to compare alternative decisions. A fresh game replaces your current race.

### Grey dice available after setup

All runners share the remaining supply. Losing a grey die returns it to its pile. The two shades count as one colour for colour checks and have a cost of zero.

| Market | Starting dice in the box, light / dark | Two runners, light / dark left | Three runners, light / dark left |
| --- | ---: | ---: | ---: |
| Base | 28 / 12 | 14 / 8 | 7 / 6 |
| With Fowl Play | 42 / 16 | 28 / 12 | 21 / 10 |

The market setting controls the available components, independently of board choice. See the base rulebook on pages 4, 6, 7 and 9 and Fowl Play on pages 1–2.

## Race 2 decisions

- **Piña Cubelada** offers a protected push. An ordinary push leaves it available for later.
- **Punch Guy** resolves at sword comparison. The winner returns a red die from any zone and may exempt white and green dice from the next draw limit. Automatic fill prioritises them in the current Draw Zone.
- **Captain Bark** offers a fan when white and red are active. Taking that fan grants the hand reward, if any, without fan-track credits. Resolve it before comparison if you need your last red die. The brown die must be lost.
- **The Big Cheese**, **Reliever Beaver** and **Cat Tastrophy** have individual buttons. Choose how many steps to take, which miss to lose or which affordable die to gain. Your current fan count affects your options.
- **Dancing Dino** and **Undercover Fish** work with **Use guided dice**. Resolve Dancing Dino before losing a red die if you want its red bonus.

## Race 3 decisions

Choose **Race 3** to play Testing the Waters. The order of your decisions can affect movement. For example, take the Llama-Rama fan before locking swords if you expect to win with Supah General.

| Card | How to play |
| --- | --- |
| Keep On Rollin’ | Lose an active green ability die to prevent a bust. Choose to push again or pass. Bust risk stays in effect. |
| Wizard | After each successful push, take or skip a credit per Wizard that was already active. Return those dice during Run, even if you skipped the credits. |
| Ledercheesen | After a successful push, choose a free die roll per already active ability die. Each power face can also give one step for every four active dice during Run. |
| Cubasaurus | Choose a non-purple die and set its face. A dashed border identifies this temporary die. It returns at round end, even after a bust. During Run, take or skip four steps and return the purple die. |
| Fat Cat | Take one money, or three steps, or both. Taking the steps also gains a grey die if available. Choose light or dark when both are available. |
| Benchwarmer | Choose one other die from any zone to lose along with the orange die. The start die is protected. |
| Llama-Rama | Gain three money. The power face adds a fan and any hand reward without fan-track credits. |
| Supah General! | A sole sword leader can take one step per fan and must return a red die. A tie for the lead gives no reward or loss. |

## Race 4 decisions

Choose **Race 4** to play Still Waters Run Deep. For a three-runner comparison of 2, 1 and 0 swords, Jacques Couteau offers four dice to the leader and two to the middle runner. On 2, 2 and 0, both leaders can roll two dice.

| Card | How to play |
| --- | --- |
| Pineapple Rocks | Add the green ability die to a push. A power face requires a second active die if available. You must then push. |
| Batter Beaver | Select two dice for a free roll when the ability appears. You can skip the roll. If you gained credits this round, lose one die per active beaver after movement and rewards, even if you spent the credits. |
| Jacques Couteau | Select distinct non-red dice from any zones and roll together. A power face counts as two swords. Extra hits can trigger Now abilities. |
| Dapper Doggie | Collect active grey dice’s money and steps again. The brown ability die returns even if you decline. |
| Stinky Cheese | Gain two steps. The power face also exempts light and dark grey dice from the next draw count. |
| Dope Cat | Gain two money with an active brown die and three with an active green die. Use before returning Dapper Doggie. |
| Wikiwiki Dinosaur | Gain one step per active colour. Both greys count as one colour and the start die has its own colour. |
| Bahama Llama | Gain three money and one step that can enter water. The route planner spends ordinary steps first on land. |

**Use guided dice** counts active colours before returning Dapper Doggie. You can also use individual buttons before or after comparison. Select dice again to remove them from a Jacques Couteau roll. Use **Undo** to change the last choice in a free roll.

## Race 5 decisions

Choose **Race 5** to play Ahead of the Curve. If you have two white ability symbols and a green power face, try borrowing a red sword before comparison. That gives you two swords. If you win outright, you can return the borrowed red to pay for Champion and keep your own dice.

| Card | How to play |
| --- | --- |
| Broken Cow | Use two white cat symbols together. White steps do not count. Choose any available die and any face, including a blank. The dashed border marks the temporary die. If you bust it goes to Discard, then back to the tray at round end. |
| Up to 11 | Choose which green ability dice to add to a push. Adding one commits you to pushing. Each remaining power face doubles your swords by default. You can switch each doubling off before locking. |
| Champion | A tie gives no bonus or loss. The sole leader must lose one red die from any zone. The next draw has no limit. Choose dice individually or roll everything. Carried misses stay in Roll. The group roll includes every Champion die and is hidden while you have a partial selection. |
| Mr. Bats | Choose two money or half your fan count in credits, rounded down, for each ability die. At five fans that gives two credits you can keep. |
| You Bet Jurassican | Gain two steps, plus two for active brown and one for active yellow. The guided action takes all available bonuses. The individual button lets you choose. |
| Dr. Livingstone | Gain two steps. The brown ability die returns to the tray even if you decline. |
| Bad Cheese | Gain two steps. The power face adds three money and must be returned even if you decline. The regular face stays. |
| Llama Shaman | Gain two money and a free red die in Discard. If the red tray is empty you still get the money. Free dice leave both purchases available. |

## Race 6 decisions

Choose **Race 6** to play Testing the Waters. Try saving a push with grey dice in Discard first. This leaves your active steps and money untouched. If you use an active grey die instead, the new roll replaces its current face.

| Card | How to play |
| --- | --- |
| Stogie | Roll all light grey, dark grey and white dice in Draw and Roll. Dice in Active and Discard stay put. Each white cat hit offers Fast Cat. |
| Fast Cat | Select two dice before rolling them together. Empty Draw before taking dice from Discard. If fewer than two are available, roll what remains. |
| The Cheese Stands Alone | Push again if you have dice left in Roll. Several yellow hits together require just one push. A yellow hit in a separate roll, including a free roll, adds another compulsory push. Each ability face can grant three steps during Run. |
| Rolling Stoned | When a push would bust, select grey dice from any zone. Tap again to deselect. One hit saves the push. You may then pass or push again at risk. Accepting a bust gives the usual fan reward. |
| Crabby | A power face counts as two swords. The winner may send one die to the Discard of an opponent with the fewest swords. That opponent keeps both purchases. Return one red die even if you decline the gift. |
| Mr. Dog | Gain two credits. Return the brown ability die even if you decline. |
| The Babe | Gain five money. The power face adds one step and must be returned even if declined. The regular face stays. |
| Shimmy Shimmy Dino | Gain one step for every active white or grey die, including blanks and used dice. The start die is separate. Use this before giving away an active grey or white die to count it. |

Two rulings used here are worth checking at your table. If there are no dice left to push, the game allows a pass. Crabby reserves the last red die and any active dice already due back to a tray, so you cannot use the same die for the gift and a compulsory return.

## Race 7 decisions

Choose **Race 7** for two laps of Nothing Goes Right. Leave Start to the right and return from the left. When you reach the shared space for the first time, continue from Start with any remaining steps. The route planner stops at the crossing so you can choose the next route. The race ends after the round in which someone completes lap two, unless the leaders are tied.

For example, Fox is two red lines into lap two. Turtle is seven lines into lap one. With eight lines per lap, Fox has passed ten lines in total and Turtle has passed seven. Turtle gets three catch-up dice. Fox has six lines left on the current lap, so each Pronto Bronto gives Fox four steps.

| Card | How to play |
| --- | --- |
| Punk Fruit | When you bust, choose to keep all active green and grey dice. Take the normal fan reward. During Run, each green ability symbol can roll up to nine colours from Draw and Roll. Tap the other shade of grey to swap. The start die counts separately. |
| Pinch Eater | Choose a die in Roll and set it to any face in Active. Resolve any new Now effect immediately. |
| Muggles | Select two dice for a free roll. During Run, take two money or decline. The active ability die returns either way. If discarded in a bust, it stays in Discard. |
| Chilly McChillster | Take two money and roll the dice in Roll. Resolve Now choices, then roll the remaining misses again. Neither roll risks a bust. Use the individual button when you want to roll. |
| El Bandito | Power counts as two swords. Every runner can take one credit per opponent with fewer swords. Equal totals give no credit against each other. |
| Cheese Boy | Active brown gives two steps. Active orange lets you lose one miss. Take either or both. The guided action takes the steps before returning Muggles. |
| Schmutz | Take one step. If you lost a die through an ability or reward this round, each active Schmutz can also give three credits after rewards and before buying. Discarding dice during a bust does not count. |
| Pronto Bronto | Gain two steps for every complete group of three red lines left on this lap. Resolve each die before movement. Count manually on unmapped tracks. |

**Combination to try** — After a bust, keep a Punk Fruit and use it to roll an orange die. If Pinch Eater hits, change a red miss to its power face before locking swords. Export before the roll to compare this with a different choice.

## Tour de Cube

| Preset | Course | Decision to try |
| --- | --- | --- |
| Combotastic | Testing the Waters | With red and white active, take Captain Bark’s fan. Use Dope Cat, Cheese Boy and You Bet Jurassican while brown is still active. Then take or decline the two credits and return Captain Bark. |
| Such Much Fans | Ahead of the Curve | Compare taking money or credits with Mr. Bats. Use Wikiwiki Dinosaur before returning dice if you want to count their colours. |
| Grand Finale | Still Waters Run Deep followed by Testing the Waters | Export at the first Finish and compare crossing immediately with waiting until the next round. |

In **Grand Finale**, reach the top-right Finish on the first board. Choose **Enter track 2 · 1 step** to reach Start on the second board. Any unused steps are still available there. Finish at the top left of the second board. The shortest route over land without shortcuts takes 84 steps, including the crossing.

**Both tracks** shows each runner on their own board. Close it and use the runner tabs to switch maps. You can change the market in setup and keep the two-board course. Choosing a single track keeps the cards and switches back to ordinary racing.

Two interpretations apply to this course. Catch-up dice count red lines across both boards. For example, Fox has passed two lines on the second track and Turtle has passed eight on the first. Fox has passed twelve in total, so Turtle gets four extra dice. The crossing itself adds no red line. After the second Finish, extra steps continue from Start on the first board for tie-breaking. Finish the round before comparing the runners. If the leaders are still tied, everyone plays another round.

## Fowl Play

Choose a **Victory Tours** button to load the cards and track together. For a custom race, turn on **Fowl Play** to add pink and aqua dice to the market. Selecting a single board keeps the current cards.

| Preset | Track | Guidance |
| --- | --- | --- |
| Flying High | Island Hopper | All ten cards guided |
| The Grand Birdy Cup Off! | Island Hopper | All ten cards guided |
| Birdy Cup marathon | Island Hopper → Ahead of the Curve | Same cards, two boards |
| Cult of the New | Pits and Perils | All ten cards guided |
| Do it NOW! | Pits and Perils | All ten cards guided |
| Whatevs | Pits and Perils | All ten cards guided |

**Pits and Perils** starts at the top left and finishes at the top right in landscape view. Ending Move on a pitfall other than your starting space for that round adds one light or dark grey die to Discard. Passing through is safe. Choose before buying. The die uses no purchase slot. If neither tray has a die, the game records the shortage and continues.

**Island Hopper** starts at the bottom left and finishes at the top right. Tap the stones and use the shortcut button to cross a gap. The route planner stops at gaps. It never spends your money or chooses an exit for you.

| Shortcut | Cost and destination |
| --- | --- |
| Pink | Spend two steps to reach the one-credit or two-credit exit. Collect credits only if you end movement there. |
| Black or blue | Spend two steps to reach the next island on your chosen branch. |
| Yellow | Spend two or three steps, depending on the entrance. Both lead to the same island. |
| Green | Spend twelve steps for a direct crossing, or pay thirteen money or credits to reach the small island and another thirteen to leave. You can wait there between rounds. |

### Cult of the New decisions

**Try this opening** — If Feathers McDoo and This is a Beaver come up together at Start, export the race. Move onto the two-credit space with Feathers first, then use the Beaver for up to three free rolls. Reload and try the Beaver first. It offers just one roll at Start.

| Decision | What happens |
| --- | --- |
| Feathers McDoo | Tap a numbered destination or its button. Resolve the reward before continuing. You must move to get it. Pitfalls wait until the end of Move. The three money during Run are separate. |
| PiNOWple | Resolve the other Now prompts, then choose when to protect a push. With a power face, choose a guided Now effect to repeat. A copied Water Lover uses the green die, so this version charges no extra pink step. |
| Smart Pup | The free roll and the one money are separate. Buying a second die returns every active Smart Pup symbol to the tray, even if you skipped the money. Ordinary money faces stay yours. |
| Take That! | Ties go clockwise from the start player. Take one draw token and three credits, then choose who gives you a die. The opponent may choose from any zone and use an active die first. The start die is exempt. The die goes to your Discard. Return one red die even if you decline the rewards. |
| Scrappy Cat | Take one step or spend one draw token for an available die. You can still buy that colour this round. |
| Scrappy Dino | Take three steps or spend one draw token for six steps in total. Each token you keep adds one die to future draw allowances. |

### Do it NOW! decisions

**Try changing the order** — With Cat Now!, Intoxicated Cheese and Much Munch active and a red miss in Roll, export the race. Use Cat Now! to turn the red die to a sword. Take the Much Munch bonus, then use Intoxicated Cheese. Reload and move first. Compare how far you get and the risk on your next push.

- **Colour count.** Count yellow itself, both greys together and the start die separately. Even an active blank counts. Only colours already in Active when you use the ability count. Resolve this movement now. Ordinary destination rewards and pitfalls wait until the end of Move.
- **Free rolls.** Choose the full group before seeing the results. Misses stay in Roll. During Chilly McChillster, resolve all the choices from the first roll before rolling the remaining misses again. Dice added after sword comparison leave the recorded result intact.
- **Timing interpretations.** This version treats hits from the same roll as arriving together. Much Munch can therefore react to a red hit rolled alongside it. Justice Flappy Pants counts PiNOWple’s power and the copied Now ability as two uses if you resolve both. A newly activated Justice die only reacts to later uses.

### Whatevs decisions

**Try a different route** — On Pits and Perils, stop beside the third red line, on the side nearer the finish. If Decision Pigeon is active, export your race. Try flying to the pitfall and ending Move there. Reload, fly to the same space and use a step to leave it. Only the first route requires you to take a grey die.

| Card | Timing and choices |
| --- | --- |
| Benjamin the Pineapple | Choose a grey miss and set a face, or skip the power. The start die is a separate colour. Adding Benjamin to a push sends it back to Roll. Another power result opens another choice. |
| Vant to Roll Zee Dice? | The game counts pink symbols already active when you push. Initial rolls, free rolls, busts and pink symbols first rolled during that push earn no bonus. Skip a choice to keep the miss. A pink power you skip every time costs nothing. |
| Decision Pigeon | This version allows one flight per active ability symbol during Move. The numbered destinations can include spaces that ordinary movement cannot reach. You can fly with zero steps left. Only the final destination counts for rewards and pitfalls. |
| Broken Cow | Use Vant to set a white miss to its symbol. With a second symbol, you can borrow a die and choose its face. A borrowed Benjamin power can set a grey miss immediately. |

### Custom aqua cards

- **Justice Poopin Peggy** gives four money if used. Each active symbol also requires a light or dark grey die from the supply, if possible. It goes to Discard and uses no purchase slot. Skipping the money does not cancel the gain. A symbol discarded on a bust creates no obligation.
- **Tyrannical Justice Coo** gives three money during Run. It also offers two immediate steps for each Now use while active. Declining a Now ability gives no steps. Choose **Plan route** or tap one space at a time. Rewards and pitfalls wait until the end of Move.

### Flying High decisions

- **Count Flapula** lets you lose one die from any zone, including the pink die itself. Choose a replacement costing at most three more. The start die is excluded. The replacement goes into Discard. You may still buy that colour this round. Closing the picker before choosing a replacement cancels the exchange.
- **Mo’ Llama** resolves the group once. One symbol gives two money. Two give three credits and two steps. Three give six credits and four steps. Four or more give nothing. Ordinary two-money faces still pay separately.
- **MINE! MINE!** uses the actual start die result even if the start player busted. A miss means no reward or red loss. A hit offers four times the printed reward. Return one red die even if you decline. The power symbol counts as two swords.
- **Birdy McBirdface** offers two credits immediately and two money during Run. Credits gained now can trigger Batter Beaver later.

### Birdy Cup decisions

- **One-Two-Munch** gives a choice of one free roll of any colour or up to two grey dice. Select the whole group before seeing results. Draw must run out before Discard refills it.
- **Fowl Being** lets grey money faces pay credits this round. This includes the additional result from Dapper Doggie. The pink power also rolls up to two dice immediately. Use the extra dice before deciding whether to push.
- **Pigeoty-Wigeoty** offers three money and one credit per active red die. Take the credits before returning a red die for Champion if you want to count it.
- **Marathon** uses the same crossing and tie-break rules as Grand Finale. The first Finish is a stopping point. Only the Finish at the bottom centre of Ahead of the Curve counts for victory.

**Strategy test** — Export before taking the first pink shortcut. Compare the black and blue branches with the same dice sequence. On the next run, try saving credits for the two green payments.

## Mapped movement

On **Still Waters Run Deep**, the shortest route over land takes 41 steps without shortcuts. You can also leave Start through water with an appropriate ability. The jet pack near the top left doubles remaining steps, including unused water steps. The blue shortcut costs 8 money or credits and takes you to the island. From there you can stop on the free die space or head to the yellow shortcut. Budget another 15 to use it, or plan a water crossing. Stop on each entrance and use its button. The route planner never spends money for you.

On **Ahead of the Curve**, leave the left-hand Start using one of four spaces. Enter the bottom-centre Finish from one of the three spaces touching its right edge. Landing exactly on Finish leaves the marker there. Extra steps continue from Start and count towards the tie-break. A route using only land and no shortcuts takes at least 36 steps.

Stop on a shortcut entrance to see its button. The lower-left pink shortcut costs 13 money or credits. The upper-right blue shortcut costs 6 steps. You only collect a destination reward if you end movement there. The free die rewards have a maximum cost of 4, 5 or 8 where printed.

On **Testing the Waters**, move right from the lower start and finish at the upper left. Stop on a shortcut and use its button. Pink costs 8 money or credits, yellow costs 5 and blue costs 7 movement. The jet pack doubles remaining steps, including unused water steps. Each movement effect is optional and available once per Move step. The planner leaves these spending decisions to you. Stop planning at an effect if you want to use it.

With at least two steps, choose **Plan route**. Numbers indicate the shortest distance to each reachable space. Tap a number to move there immediately. Undo reverses the entire route. Use individual steps if you want to take a particular path. The planner stops at the finish so you can spend any remaining steps from Start.

When using Bob, claim or skip his rewards before buying. The numbered map markers match the list of choices. Multiple Bobs can claim the same reward. An intervening water space counts for Bob. Resolve each printed die loss separately. This build treats paired icons as two rewards.

## Saves and updates

- To continue from the standalone HTML, open the old race, choose **Export**, then use **Setup → Load save** on Pages. Select the race JSON, separate from the artwork file.
- The latest race autosaves locally. There is no cross-device synchronisation. Export before clearing browser data, changing URL or switching devices. Browser storage can be evicted. Undo history lasts only for the current session.
- For updates, commit the changed files including a new version in `docs/version.js` to main. Once Pages finishes deploying, open the site online and use **Check for updates**. When prompted, close every game tab or standalone window and reopen. Check the version in the footer. The last installed version remains available offline.
- Read [SYSTEM.md](SYSTEM.md) before making changes. See [CHANGELOG.md](CHANGELOG.md) for release history.

## Local development

Run `python -m http.server 8000 --directory docs` from the repository root and visit `http://localhost:8000/`. On Windows use `py` if needed. Direct file opening bypasses service worker support. Use a separate browser profile for development and bypass the service worker in developer tools while editing. Restore normal caching for release tests.

Optional automated check with Python and Playwright installed, from the repository root

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/offline.py ../Cubitos-Artwork-v2.json ../Cubitos-Dice.json
```

The test uses a temporary copy and a disposable browser profile. No artwork is committed.
