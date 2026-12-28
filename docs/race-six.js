const sixthSet = [
  "Stogie",
  "Mr Dog",
  "Rolling Stoned",
  "The Babe",
  "Shimmy Shimmy Dino",
  "Crabby",
  "Fast Cat",
  "The Cheese Stands Alone",
];
function raceSix() {
  applyPreset(sixthSet, 5);
}

// Stogie takes the entire eligible group. It never refills Draw from Discard.
const stogieDie = (d) => grey(d) || d.c === "white";
const stogieZones = ["Draw", "Roll"];
function stogieCount() {
  return stogieZones.flatMap((z) => p[z]).filter(stogieDie).length;
}
function takeGroup(sources, eligible) {
  const dice = [];
  for (const z of sources) {
    p[z] = p[z].filter((d) => {
      if (!eligible(d)) return true;
      delete d.picked;
      dice.push(d);
      return false;
    });
  }
  return dice;
}
function stogiePanel(j) {
  const n = stogieCount();
  return (
    "<h3>Stogie</h3>" +
    note(
      "Roll every grey and white die in Draw and Roll. This free roll cannot bust.",
    ) +
    row(
      action(
        "Roll " + n + (n === 1 ? " die" : " dice"),
        "chooseNow(" + j + ",true)",
        "go",
        !n,
      ) + action("Skip Stogie", "chooseNow(" + j + ",false)"),
    )
  );
}
// One push per roll, regardless of how many yellows hit together (base, p. 15).
// Older saves remember only whether a push was required.
function pushesDue() {
  return (
    p.cheesePushes ??
    Number(!!p.must && p.Active.some((d) => has(d, "The Cheese Stands Alone")))
  );
}
function forceCheese(hits) {
  if (g.stage !== "Roll" || !hits) return;
  p.cheesePushes = pushesDue() + 1;
  p.must = true;
  // Each mandatory Now ability is used, even where one push satisfies both.
  for (let n = 0; n < hits; n++) queueJustice();
}
function pushReminder() {
  const n = pushesDue();
  if (!g.guidedSix || !n) return "";
  return note(
    "The Cheese Stands Alone · " +
      (!p.Roll.length
        ? "no dice left to push. You may pass."
        : n === 1
          ? "push once more before passing."
          : n + " pushes still required while dice remain."),
  );
}

// Rolling Stoned is a rescue of the original push, never a second push.
// A failed attempt leaves the pending push bonuses for another green die.
function rescues() {
  if (!g.guidedSix || p.state !== "Bust?" || !p.pushEffects) return [];
  return p.Active.filter((d) => has(d, "Rolling Stoned") && !d.used);
}
function pickRescue(z, j) {
  const d = p[z][j];
  if (!rescues().length || !d || !grey(d)) return;
  if (d.picked) delete d.picked;
  else d.picked = true;
}
function clearRescue() {
  for (const d of all(p)) if (grey(d)) delete d.picked;
}
function rescueRoll(everything = false) {
  const green = rescues()[0];
  if (!green) return;
  const dice = takeGroup(zones, (d) => grey(d) && (everything || d.picked));
  if (!dice.length) return;
  green.used = true;
  p.risk = true;
  const hits = rollGroup(dice);
  p.rescueResult = { hits, rolled: dice.length };
  log("Rolling Stoned · " + hits + " hits from " + dice.length);
  if (hits) {
    p.state = "Push";
    safePush();
  }
}
function rescueResult() {
  if (!p.rescueResult) return "";
  const { hits, rolled } = p.rescueResult;
  return note(
    "Rolling Stoned · " +
      hits +
      " of " +
      rolled +
      " hit. " +
      (hits
        ? "Push saved. You still risk busting if you push again."
        : "You still face a bust."),
  );
}
function hitChance(dice) {
  return (
    (
      (1 - dice.reduce((v, d) => (v * (6 - faces[d.c].length)) / 6, 1)) *
      100
    ).toFixed(1) + "%"
  );
}
function rescuePanel() {
  const count = rescues().length;
  const options = all(p).filter(grey);
  const outcome =
    rescueResult() || note("All misses. You will bust unless you roll a hit.");
  const accept = btn("Bust · gain fan", "act(bust)");
  if (!count || !options.length)
    return (
      outcome +
      note(
        count ? "No grey dice to roll." : "No unused Rolling Stoned symbols.",
      ) +
      accept
    );
  const selected = options.filter((d) => d.picked);
  return (
    outcome +
    "<h3>Rolling Stoned · " +
    count +
    " left</h3>" +
    note(
      "Choose grey dice from any zone. One hit saves the push. Rerolling active dice replaces their current faces.",
    ) +
    note(
      (selected.length
        ? selected.length +
          " selected · " +
          hitChance(selected) +
          " chance of a hit. "
        : "") +
        (options.length === 1
          ? "One grey die"
          : "All " + options.length + " grey dice") +
        " · " +
        hitChance(options) +
        " chance of a hit.",
    ) +
    row(
      action("Roll selected", "rescueRoll()", "go", !selected.length) +
        action("Roll all grey dice · " + options.length, "rescueRoll(true)") +
        (selected.length ? action("Clear selection", "clearRescue()") : "") +
        accept,
    ) +
    zoneChoices(grey, "pickRescue")
  );
}

// Compare against the locked totals even if the gifted die shows swords.
function crabbyTargets() {
  const fewest = Math.min(...g.swordTotals);
  return order().filter((j) => j !== i && g.swordTotals[j] === fewest);
}
function startCrabby() {
  const targets = crabbyTargets();
  p.crabby = true;
  p.giftTo = targets.length === 1 ? targets[0] : null;
}
function targetCrabby(j) {
  if (p.crabby && crabbyTargets().includes(j)) p.giftTo = j;
}
function canGive(d) {
  if (d.c === "start") return false;
  if (d.c === "red" && all(p).filter((v) => v.c === "red").length < 2)
    return false;
  return !p.Active.includes(d) || !mustReturn(d);
}
function resolveCrabby(z, j) {
  if (!p.crabby || g.stage !== "Compare") return;
  if (z !== undefined) {
    const d = p[z][j];
    if (!crabbyTargets().includes(p.giftTo) || !d || !canGive(d)) return;
    p[z].splice(j, 1);
    g.ps[p.giftTo].Discard.push(d);
    log("Crabby · gave " + d.c + " to " + names[p.giftTo]);
  } else log("Crabby · skipped gift");
  delete p.crabby;
  delete p.giftTo;
  requireRedLoss();
}
function crabbyPanel() {
  const targets = crabbyTargets();
  const to = p.giftTo;
  const skip = action("Skip gift", "resolveCrabby()");
  const select =
    targets.length > 1
      ? row(
          targets
            .map((j) =>
              action(
                names[j] +
                  " · " +
                  g.swordTotals[j] +
                  (g.swordTotals[j] === 1 ? " sword" : " swords"),
                "targetCrabby(" + j + ")",
                j === to ? "on" : "",
              ),
            )
            .join(""),
        )
      : "";
  return (
    "<h3>Crabby · give one die</h3>" +
    note("You must return one red die even if you skip the gift.") +
    (targets.length > 1
      ? note("Tied for fewest swords. Choose the recipient.")
      : "") +
    select +
    (targets.includes(to)
      ? note(
          "Tap a die to put it in " +
            names[to] +
            "’s Discard. The start die and compulsory returns are reserved.",
        ) +
        (zoneChoices(canGive, "resolveCrabby") ||
          note("No eligible dice to give."))
      : "") +
    skip
  );
}
