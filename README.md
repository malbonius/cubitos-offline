# Cubitos Offline

**v0.5.0** · One person controls two or three runners. The game runs in a browser and stores each race on the device. It needs no server-side code, build command or account for play.

## Current update · 0.5.0

- **Ahead of the Curve** now starts in the grey area on the left and finishes at the bottom centre. Race 2 selects it automatically. Runners sharing the start or finish are stacked vertically.
- **Movement** now covers the full track, including 17 water spaces, nine red lines, both shortcuts and all reward spaces. The route planner shows movement costs and respects the available water steps.
- **Old saves** move untouched start markers to the left. A race still at its original start gains mapped movement. If a runner has already moved manually, the race remains manual and the runner keeps that position. Start a new Race 2 to use the map in that case.
- **Setup** labels each track Mapped or Manual.

**Updating from 0.4.0** — Export the race for backup, merge all repository files including `docs/ahead-of-the-curve.js`, then check for updates. Close all game tabs when prompted and reopen. Keep both existing artwork packs. No files need deleting.

## Previous updates

| Version | Summary |
| --- | --- |
| 0.4.0 | Added mapped movement on Testing the Waters, water allowances and all eight Race 2 abilities. |
| 0.3.0 | Corrected red lines and catch-up draws, migrated old saves and added original die faces via a private pack. |
| 0.2.0 | Added shortest routes and Bob reward selection on Nothing Goes Right. Corrected land spaces, combined rewards, sword totals, Rich Dog and forced pushes. |
| 0.1.0 | Introduced the GitHub Pages build, private artwork import, local saves, offline caching and update checks. |

## Publish with GitHub Pages

1. Create a repository, for example `cubitos-offline`. Extract the repository ZIP locally. Upload its contents so that `README.md`, `SYSTEM.md` and the `docs` folder sit directly in the repository root. Keep the private artwork JSON, scans, original HTML and race saves outside the repository.
2. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/docs**, then save. GitHub's [publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) covers this setup.
3. Open the published address, normally `https://USERNAME.github.io/REPOSITORY/`. Choose **Cubitos-Artwork.json** for tracks and cards. Under **Load die faces**, choose **Cubitos-Dice.json**. The browser reads it locally. Keep a backup of both files.
4. Wait for **Offline ready** and the race setup screen. Reload once with the network disabled to check the installation. Repeat the import on each device or browser profile. On Android use a normal browser tab and optionally add a home screen shortcut. If a standalone window has separate storage, import there too.

Pages serves everything in docs. Treat the published site as public. No scans are included in this repository. This unofficial project is for personal play.

## Play and experiment

Start with **Race 1** and **Nothing Goes Right**. Use **Fill & roll everyone** for automatic draws, or select each runner's dice separately. Switch tabs during rolling, then pass or resolve a bust for each runner. Use guided dice, lock swords for everyone and check the comparison before moving. Tap adjacent spaces and buy up to two different colours. **Help** explains the phase sequence.

The catalogue contains 86 cards and six tracks. Some effects require manual resolution, including most Fowl Play abilities. Tap a die to change it and use **Table controls** for exceptions. Ahead of the Curve, Nothing Goes Right and Testing the Waters have mapped movement and automatic rewards. Count red lines and resolve terrain, rewards and finish entry yourself elsewhere. The game supports a single lap. Manual controls can override the rules.

**Undo** restores the dice sequence. Export a save before branching to compare alternative decisions. A fresh game replaces your current race.

## Race 2 decisions

- **Piña Cubelada** offers a protected push. An ordinary push leaves it available for later.
- **Punch Guy** resolves at sword comparison. The winner loses an active red die. White and green dice are exempt from the next draw limit. Automatic fill prioritises them in the current Draw Zone.
- **Captain Bark** offers a fan when white and red are active. Taking that fan grants the hand reward, if any, without fan-track credits. Resolve it before comparison if you need your last red die. The brown die must be lost.
- **The Big Cheese**, **Reliever Beaver** and **Cat Tastrophy** have individual buttons. Choose how many steps to take, which miss to lose or which affordable die to gain. Your current fan count affects your options.
- **Dancing Dino** and **Undercover Fish** work with **Use guided dice**. Resolve Dancing Dino before losing a red die if you want its red bonus.

## Mapped movement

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
python tests/offline.py ../Cubitos-Artwork.json ../Cubitos-Dice.json
```

The test uses a temporary copy and a disposable browser profile. No artwork is committed.
