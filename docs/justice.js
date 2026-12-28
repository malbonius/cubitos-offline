// The two aqua cards found only in custom markets.
const peggyKey = "Justice Poopin Peggy",
  cooKey = "Tyrannical Justice Coo";
const justiceCards = [peggyKey, cooKey];
function queueJustice() {
  if (g.guidedWhatevs && g.set.aqua === cooKey) queueResponses(cooKey);
  else queueResponses("Justice Flappy Pants");
}
function cooPanel(j, d) {
  return (
    "<h3>Tyrannical Justice Coo · " +
    d.responses +
    " left</h3>" +
    note("You used a Now ability. Move immediately or skip this bonus.") +
    row(
      action("Move 2 steps now", "respondNow(" + j + ",true)", "go") +
        action("Skip this bonus", "respondNow(" + j + ",false)"),
    )
  );
}
function movingCoo(q) {
  return (
    g.guidedWhatevs &&
    g.set.aqua === cooKey &&
    q.cooMove &&
    q.instant > 0 &&
    !q.feather
  );
}
function planImmediate(q) {
  return movingCheese(q) || movingCoo(q);
}
// Count the compulsory gains on entry to Run, after any bust. Keep them
// on the runner so a later exchange or gift cannot cancel the obligation.
function startPeggy(q) {
  if (g.guidedWhatevs && g.set.aqua === peggyKey)
    q.peggyOwed = q.Active.filter((d) => has(d, peggyKey)).length;
}
function peggyDue(q) {
  return (
    g.guidedWhatevs &&
    g.set.aqua === peggyKey &&
    q.peggyOwed > 0 &&
    (g.stage === "Run" || g.stage === "Compare") &&
    (g.stock.light > 0 || g.stock.dark > 0)
  );
}
function peggyPanel() {
  if (!peggyDue(p)) return "";
  return (
    "<h3>Justice Poopin Peggy · " +
    p.peggyOwed +
    " left</h3>" +
    note(
      "Choose a grey die for Discard before movement. The four money are separate.",
    ) +
    row(
      action(
        "Light grey · " + g.stock.light + " left",
        "takePeggy('light')",
        "",
        !g.stock.light,
      ) +
        action(
          "Dark grey · " + g.stock.dark + " left",
          "takePeggy('dark')",
          "",
          !g.stock.dark,
        ),
    )
  );
}
function takePeggy(c) {
  if (
    !peggyDue(p) ||
    hasImmediate(p) ||
    !["light", "dark"].includes(c) ||
    !g.stock[c]
  )
    return;
  gain(c);
  p.peggyOwed--;
  log("Justice Poopin Peggy · " + c + " grey to Discard");
}
