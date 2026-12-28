// Printed Victory Tours, Fowl Play page 3. Keep the v1 artwork keys.
const victoryTours = [
  [
    "Cult of the New",
    3,
    [
      "Shama Llama Ding Dong",
      "Smart Pup",
      "Pi NOWple",
      "This Is ABeaver",
      "Scrappy Dino",
      "Take That",
      "Scrappy Cat",
      "Mucheesem",
      "Water Lover",
      "Feathers McDoo",
    ],
  ],
  [
    "Do it NOW!",
    3,
    [
      "Chilly Mc Chillster",
      "Mr Dog",
      "Pi NOWple",
      "Pinch Eater",
      "Cubeasaurus",
      "Mr Soldier",
      "Cat Now",
      "Intoxicated Cheese",
      "Much Munch",
      "Justice Flappy Pants",
    ],
  ],
  [
    "Flying High",
    1,
    [
      "Mo Llama",
      "Dr Livingstone",
      "Rock On",
      "Batter Beaver",
      "Big Dinosaur",
      "Mine Mine",
      "Schmutz",
      "Bad Cheese",
      "Count Flapula",
      "Birdy McBirdface",
    ],
  ],
  [
    "Whatevs",
    3,
    [
      "Undercover Fish",
      "Fluffy",
      "Brenjamin The Pineapple",
      "The Babe",
      "Scrappy Dino",
      "Crabby",
      "Broken Cow",
      "Reckless Cheese",
      "Vant to Roll Zee Dice?",
      "Decision Pigeon",
    ],
  ],
  [
    "The Grand Birdy Cup Off!",
    1,
    [
      "Mo Llama",
      "Dapper Doggie",
      "Pina Cubelada",
      "One Two Munch",
      "Wikiwiki Dinosaur",
      "Champion",
      "Fat Cat",
      "Ledercheesen",
      "Fowl Being",
      "Pigeoty-Wigeoty",
    ],
  ],
];
function victory(j, marathon = false) {
  const [, index, market] = victoryTours[j];
  applyPreset(market, index);
  expanded = true;
  plannedFinale = marathon && j === 4;
}
function victorySetup() {
  return (
    '<div class="tag">Victory Tours · Fowl Play</div>' +
    row(
      victoryTours
        .map(([label, index, market], j) =>
          presetButton(label, "victory(" + j + ")", market, index),
        )
        .join("") +
        presetButton(
          "Birdy Cup marathon",
          "victory(4,true)",
          victoryTours[4][2],
          1,
          1,
          true,
        ),
    ) +
    (expanded
      ? note(
          "Ten colours · 12 dice each. All five Victory Tours have guided abilities. You can also choose your own cards.",
        )
      : "")
  );
}
function pitChoice() {
  return (
    "<h3>Pitfall · take a grey die</h3>" +
    greySupply() +
    note(
      "Choose one die to add to Discard. This does not count as a purchase.",
    ) +
    row(
      ["light", "dark"]
        .map((c) =>
          action(
            c === "dark" ? "Dark grey" : "Light grey",
            "takePit('" + c + "')",
            "go",
            !g.stock[c],
          ),
        )
        .join(""),
    )
  );
}
function takePit(c) {
  if (p.pending !== "pit" || !["light", "dark"].includes(c) || !g.stock[c])
    return;
  gain(c);
  resolveChoice();
}
function pitDue() {
  return mapped() && board().pits?.has(p.id) && p.id !== p.origin;
}
// A power face pays once on entering Move, even when the ability was used earlier.
function markPink(d, on) {
  if (
    d.c !== "pink" ||
    d.f !== "Power" ||
    !g.guidedFowl ||
    !["Roll", "Run", "Compare"].includes(g.stage)
  )
    return;
  if (on === !!d.pinkPaid) return;
  d.pinkPaid = on;
  p.pinkCost = Math.max(0, (p.pinkCost || 0) + (on ? 1 : -1));
}
function pinkReminder() {
  if (!g.guidedFowl || !["Roll", "Run", "Compare"].includes(g.stage)) return "";
  const unpaid = p.Active.filter(
    (d) =>
      d.c === "pink" &&
      d.f === "Power" &&
      !d.pinkPaid &&
      !fowlGuided(g.set.pink) &&
      !(g.guidedWhatevs && g.set.pink === vantKey) &&
      !(g.guidedNow && g.set.pink === "Much Munch"),
  );
  if (!unpaid.length && !p.pinkCost) return "";
  return note(
    (p.pinkCost
      ? "Pink power · lose up to " +
        p.pinkCost +
        (p.pinkCost === 1 ? " step before moving. " : " steps before moving. ")
      : "") +
      (unpaid.length
        ? "For a manual pink power, tap the die and mark it used."
        : ""),
  );
}
function payPink() {
  for (const [j, q] of g.ps.entries()) {
    if (!q.pinkCost) continue;
    select(j);
    const n = Math.min(p.step, p.pinkCost);
    spendSteps(n);
    log("Pink power · lost " + n + " of " + p.pinkCost + " steps");
    p.pinkLost = n;
    p.pinkCost = 0;
  }
}
