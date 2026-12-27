# Cubitos Offline

**v0.3.0** · One person controls two or three runners. The game runs in a browser and stores each race on the device. It needs no server-side code, build command or account for play.

## Current update · 0.3.0

- **Red lines** now count from Start on Nothing Goes Right. The first step is still in section 0. Crossing the first red line moves you to 1. The next draw gives each trailing runner one extra die per line behind the leader.
- **Draw allowance** shows the base nine dice, permanent hands and catch-up bonus. The start die remains separate.
- **Existing races** recalculate mapped positions once on opening or importing. The game preserves rolls already made. If a draw is in progress, return excess dice you just drew and keep misses carried over from last round. Previously resolved rounds stay as played.
- **Rolled dice** use the original symbols and blank faces from all 13 sheets. Tap a die to read its result. Used dice retain a dimmed face with a Used label.

**Updating from 0.2.0** — Export the race first. Replace the repository files, check for updates and reopen the game. Choose **Load die faces** and select `Cubitos-Dice.json` once per browser profile. The original card and track pack stays installed. Text results remain available until the dice pack is loaded. Keep both JSON files private and outside the repository.

## Previous updates

| Version | Summary |
| --- | --- |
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

The catalogue contains 86 cards and six tracks. Some effects require manual resolution, including most Fowl Play abilities. Tap a die to change it and use **Table controls** for exceptions. Only Nothing Goes Right has mapped movement and automatic rewards. Count red lines and resolve terrain, rewards and finish entry yourself elsewhere. The game supports a single lap. Manual controls can override the rules.

**Undo** restores the dice sequence. Export a save before branching to compare alternative decisions. A fresh game replaces your current race.

## Nothing Goes Right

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
