// Retain the original catalogue keys for artwork and exported markets.
const fifthSet = [
  "Llama Shaman",
  "Dr Livingstone",
  "Up To11",
  "Mr Bats",
  "You Bet Jurrasican",
  "Champion",
  "Broken Cow",
  "Bad Cheese",
];
function raceFive() {
  applyPreset(fifthSet, 0);
}

function awardChampion() {
  p.championNext = true;
  g.compare += " · Champion · unlimited draw next round";
  requireRedLoss();
  log("Champion · unlimited draw next round");
}
const championZones = ["Draw", "Active", "Discard"];
function pickChampion(z, j) {
  if (!p.champion || p.state !== "Draw" || !championZones.includes(z)) return;
  const d = p[z][j];
  if (!d || d.c === "start") return;
  if (d.picked) delete d.picked;
  else d.picked = true;
}
function drawChampion(everything) {
  if (!p.champion || p.state !== "Draw") return;
  for (const z of championZones) {
    p[z] = p[z].filter((d) => {
      if (!everything && !d.picked) return true;
      delete d.picked;
      p.Roll.push(d);
      return false;
    });
  }
  p.champion = false;
  log("Champion · rolling " + p.Roll.length + " dice");
}
function rollChampion(everything) {
  if (!p.champion || p.state !== "Draw") return;
  drawChampion(everything);
  if (p.Roll.length) toss();
  else ready();
}
function groupRollButton() {
  if (
    !g.ps.every(
      (q) => q.state === "Draw" && !(q.correctDraw && drawCount(q) > q.limit),
    )
  )
    return "";
  const winner = g.ps.findIndex((q) => q.champion);
  if (winner >= 0 && all(g.ps[winner]).some((d) => d.picked)) return "";
  return (
    (winner >= 0
      ? note(
          "Group roll includes every die belonging to " +
            names[winner] +
            " (Champion).",
        )
      : "") + btn("Fill & roll everyone", "act(together)")
  );
}
function championPanel() {
  const n = all(p).filter((d) => d.picked).length;
  const total = n + p.Roll.length;
  return (
    "<h3>Champion · unlimited draw</h3>" +
    note(
      "Roll everything or tap the dice to add to your roll. Tap again to deselect. Unselected dice stay where they are.",
    ) +
    note(p.Roll.length + " already in Roll · " + n + " selected") +
    row(
      action(
        total ? "Roll selection · " + total : "Pass without rolling",
        "rollChampion(false)",
        "go",
      ) + action("Roll all my dice", "rollChampion(true)"),
    ) +
    zoneChoices((d) => d.c !== "start", "pickChampion", "", championZones) +
    groupRollButton()
  );
}

function cowPairs(q) {
  return g.guidedFive
    ? Math.floor(
        q.Active.filter((d) => has(d, "Broken Cow") && !d.used).length / 2,
      )
    : 0;
}
function cowPanel() {
  const pairs = cowPairs(p);
  if (!pairs || hasImmediate(p)) return "";
  return (
    row(
      btn(
        "Broken Cow · borrow a die",
        "borrowPicker('Broken Cow','borrowCow(')",
        "go",
      ),
    ) +
    note(
      pairs +
        " unused " +
        (pairs === 1 ? "pair" : "pairs") +
        (g.stage === "Compare"
          ? " · swords are already fixed."
          : " · the die counts as active straight away."),
    )
  );
}
function borrowCow(c, f) {
  if (
    !cowPairs(p) ||
    hasImmediate(p) ||
    !["Push", "Abilities", "Locked"].includes(p.state) ||
    (p.state === "Locked" && g.stage !== "Compare") ||
    c === "start" ||
    !g.stock[c] ||
    ![...faces[c], "Blank"].includes(f)
  )
    return;
  const pair = p.Active.filter((d) => !d.used && has(d, "Broken Cow")).slice(
    0,
    2,
  );
  pair.forEach((d) => (d.used = true));
  g.stock[c]--;
  activateDie({ c, f, borrowed: true });
  log("Broken Cow · borrowed " + c + " · " + f);
}
function greenPushChoices() {
  return decisionMap(p.Active, (d, j) => {
    if (benjamin(d))
      return action(
        d.f === "Power" ? "Add Benjamin power to push" : "Add Benjamin to push",
        "pushGreen(" + j + ")",
      );
    if (!has(d, "Rock On") && !has(d, "Up To11")) return "";
    const label =
      has(d, "Up To11") && d.f === "Power"
        ? "Add green power to push"
        : "Add green to push";
    return action(label, "pushGreen(" + j + ")");
  }).join("");
}
function pushGreen(j) {
  const d = p.Active[j];
  if (
    p.state !== "Push" ||
    !d ||
    hasImmediate(p) ||
    p.instant ||
    (!benjamin(d) && !has(d, "Up To11") && !has(d, "Rock On"))
  )
    return;
  p.risk = !!risk();
  if (benjamin(d)) log("Benjamin the Pineapple · added to next push");
  d.f = "Blank";
  p.Roll.push(p.Active.splice(j, 1)[0]);
  p.must = true;
}
function swordChoices() {
  if (!g.guidedFive || p.state !== "Abilities" || g.set.green !== "Up To11")
    return "";
  const powers = p.Active.filter((d) => d.c === "green" && d.f === "Power");
  if (!powers.length) return "";
  return (
    note(
      "Up to 11 · sword multiplier ×" +
        2 ** powers.filter((d) => !d.declined).length,
    ) +
    row(
      decisionMap(p.Active, (d, j) =>
        d.c === "green" && d.f === "Power"
          ? action(
              "Up to 11 · " + (d.declined ? "double swords" : "skip doubling"),
              "p.Active[" + j + "].declined=!p.Active[" + j + "].declined",
            )
          : "",
      ).join(""),
    )
  );
}
function batsPanel(j, remaining) {
  const credits = Math.floor(p.fan / 2);
  return (
    "<h3>Mr. Bats · " +
    p.fan +
    (p.fan === 1 ? " fan" : " fans") +
    (remaining > 1 ? " · " + remaining + " dice left" : "") +
    "</h3>" +
    row(
      action("Gain 2 money", "bats(" + j + ",false)") +
        action(
          "Gain " + credits + (credits === 1 ? " credit" : " credits"),
          "bats(" + j + ",true)",
        ),
    )
  );
}
function bats(j, bank) {
  const d = p.Active[j];
  if (!g.guidedFive || !d || d.used || !has(d, "Mr Bats")) return;
  d.used = true;
  const amount = bank ? Math.floor(p.fan / 2) : 2;
  if (bank) credits(amount);
  else p.coin += amount;
  log("Mr. Bats · " + amount + (bank ? " credits" : " money"));
}
function jurassicanSteps() {
  return 2 + 2 * active("brown") + active("yellow");
}
function chooseJurassican(j) {
  const options = [2];
  if (active("yellow")) options.push(3);
  if (active("brown")) options.push(4);
  if (active("yellow") && active("brown")) options.push(5);
  popup(
    "<h2>You Bet Jurassican</h2>" +
      note(
        "Start with 2 steps. Active brown adds 2 and active yellow adds 1. Choose which bonuses to take.",
      ) +
      row(
        options
          .map((n) =>
            action(
              n + " steps",
              "useJurassican(" + j + "," + n + ")",
              n === jurassicanSteps() ? "go" : "",
            ),
          )
          .join(""),
      ),
  );
}
function useJurassican(j, n) {
  const d = p.Active[j];
  if (
    !d ||
    d.used ||
    !has(d, "You Bet Jurrasican") ||
    ![2, 3, 4, 5].includes(n) ||
    (n % 2 && !active("yellow")) ||
    (n >= 4 && !active("brown"))
  )
    return;
  p.step += n;
  d.used = true;
  log("You Bet Jurassican · " + n + " steps");
}
