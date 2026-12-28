const fourthSet = [
  "Bahama Llama",
  "Dapper Doggie",
  "Pineapple Rocks",
  "Batter Beaver",
  "Wikiwiki Dinosaur",
  "Jacques Couteau",
  "Dope Cat",
  "Stinky Cheese",
];
function raceFour() {
  setup = Object.fromEntries(fourthSet.map((n) => [col(n), n]));
  expanded = false;
  track = 4;
}
const grey = (d) => d.c === "light" || d.c === "dark";
function dapper(d) {
  for (const other of p.Active.filter(grey)) {
    if (other.f === "1 coin") p.coin++;
    if (other.f === "1 step") p.step++;
  }
  lose("Active", p.Active.indexOf(d));
}
function stinky(d) {
  p.step += 2;
  if (d.f === "Power") p.greyNext = true;
}
function pineappleChoices() {
  return p.Active.map((d, j) =>
    has(d, "Pineapple Rocks")
      ? btn(
          "Add green" + (d.f === "Power" ? " + another die" : ""),
          "chooseGreen(" + j + ")",
        )
      : "",
  ).join("");
}
function chooseGreen(j) {
  if (p.Active[j].f !== "Power" || p.Active.length === 1)
    return act(() => addGreen(j));
  popup(
    "<h2>Pineapple Rocks</h2>" +
      note(
        "Choose the other active die to roll with this green power die. You must then push.",
      ) +
      row(
        p.Active.map((d, k) =>
          k === j
            ? ""
            : db(d, "Active", k, "act(()=>addGreen(" + j + "," + k + "))"),
        ).join(""),
      ),
  );
}
function addGreen(j, k) {
  const d = p.Active[j];
  if (p.state !== "Push" || !d || !has(d, "Pineapple Rocks")) return;
  const pair = d.f === "Power" && p.Active.length > 1;
  if (pair && (!p.Active[k] || k === j)) return;
  p.risk = !!risk();
  for (const target of pair ? [d, p.Active[k]] : [d]) {
    p.Active.splice(p.Active.indexOf(target), 1);
    target.f = "Blank";
    p.Roll.push(target);
  }
  p.must = true;
  log("Pineapple Rocks · added " + (pair ? 2 : 1) + " to push");
}

function credits(n) {
  p.credit += n;
  if (n > 0) p.earnedCredit = true;
}
function beaverDue() {
  if (
    !g.newGuides ||
    p.state !== "Buy" ||
    !p.earnedCredit ||
    p.pending ||
    (mapped() && p.bonus)
  )
    return 0;
  return p.beaverLeft ?? p.Active.filter((d) => has(d, "Batter Beaver")).length;
}
function payBeaver(z, j) {
  const n = beaverDue();
  if (!n || !p[z][j] || p[z][j].c === "start") return;
  p.beaverLeft = n - 1;
  lose(z, j);
}
function beaverPanel() {
  const n = beaverDue();
  return (
    "<h3>Batter Beaver · " +
    n +
    " left</h3>" +
    note(
      "You gained credits this round. Lose one die per active beaver before buying.",
    ) +
    zoneChoices((d) => d.c !== "start", "payBeaver")
  );
}

// Each runner compares against the same snapshot. A die cannot be selected
// twice for a single roll, even when both opponents have fewer swords.
// Re-rolling your own start die does not lose it or change its owner.
const canJacques = (d) => d.c !== "red";
function compareJacques() {
  g.ps.forEach((q, j) => {
    const count = g.swordTotals.filter((v) => v < g.swordTotals[j]).length;
    q.jacques = Math.min(2 * count, all(q).filter(canJacques).length);
  });
  g.compare = g.swordTotals.join(" / ") + " · Jacques Couteau";
}
function pickJacques(z, j) {
  const d = p[z][j];
  if (!p.jacques || !d || !canJacques(d)) return;
  if (d.picked) delete d.picked;
  else if (all(p).filter((v) => v.picked).length < p.jacques) d.picked = true;
}
function finishJacques(skip = false) {
  const chosen = all(p).filter((d) => d.picked);
  if (
    !p.jacques ||
    (!skip &&
      (chosen.length !== p.jacques || chosen.some((d) => !canJacques(d))))
  )
    return;
  p.jacques = 0;
  for (const d of chosen) delete d.picked;
  if (skip) return log("Skipped Jacques Couteau");
  for (const z of zones) p[z] = p[z].filter((d) => !chosen.includes(d));
  rollBonus(chosen, "Jacques Couteau");
}
function jacquesPanel() {
  const selected = all(p).filter((d) => d.picked).length;
  return (
    "<h3>Jacques Couteau · " +
    selected +
    " / " +
    p.jacques +
    "</h3>" +
    note(
      "Choose two non-red dice per opponent with fewer swords. Tap again to remove a selection. This roll cannot bust.",
    ) +
    zoneChoices(canJacques, "pickJacques") +
    row(
      action(
        "Roll selected dice",
        "finishJacques()",
        "go",
        selected !== p.jacques,
      ) + action("Skip Jacques Couteau", "finishJacques(true)"),
    )
  );
}
