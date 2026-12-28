// Do it NOW! (Fowl Play, pp. 1, 3–4). Count each response on the die
// that earned it, so a later arrival cannot claim an earlier event.
const doItCards = [
  "Cat Now",
  "Intoxicated Cheese",
  "Much Munch",
  "Justice Flappy Pants",
];
function instantFace(d) {
  return g.guidedNow && (has(d, "Cat Now") || has(d, "Intoxicated Cheese"));
}
function queueResponses(name, n = 1) {
  if (!g.guidedNow || !n) return;
  for (const d of p.Active)
    if (has(d, name)) d.responses = (d.responses || 0) + n;
}
function finishNow(d, take = true) {
  delete d.now;
  delete d.repeated;
  if (take) queueJustice();
}
// Hits from one group arrive together. Resolve red arrivals only after
// the whole group is active, regardless of the order chosen in Draw.
function rollGroup(dice) {
  const first = p.Active.length;
  for (const d of dice) hit(d, true);
  if (g.set.yellow === "The Cheese Stands Alone")
    forceCheese(
      p.Active.slice(first).filter((d) => has(d, "The Cheese Stands Alone"))
        .length,
    );
  if (g.guidedNow && g.set.pink === "Much Munch")
    queueResponses(
      "Much Munch",
      p.Active.slice(first).filter((d) => d.c === "red").length,
    );
  return p.Active.length - first;
}
function responding(d) {
  return (
    g.guidedNow &&
    d.responses > 0 &&
    (has(d, "Much Munch") ||
      has(d, "Justice Flappy Pants") ||
      (g.guidedWhatevs && has(d, cooKey)))
  );
}
function responsePanel() {
  if (!g.guidedNow) return "";
  return decisionMap(p.Active, (d, j) => {
    if (!responding(d)) return "";
    if (has(d, cooKey)) return cooPanel(j, d);
    const pink = d.c === "pink",
      cost = pink && d.f === "Power" && !d.pinkPaid,
      n = Math.min(pink ? 2 : 1, p.Draw.length + p.Discard.length),
      label = pink
        ? "Gain 1 credit" +
          (n === 2 ? " and roll 2 dice" : n ? " and roll 1 die" : "")
        : n
          ? "Free roll · 1 die"
          : "No dice available";
    return (
      "<h3>" +
      cardTitle(g.set[d.c]) +
      (pink && d.f === "Power" ? " · power" : "") +
      " · " +
      d.responses +
      " left</h3>" +
      note(
        (pink ? "A red die entered Active." : "You used a Now ability.") +
          (cost
            ? " Using this power costs one step at Move, if available."
            : "") +
          (!n ? " No dice left to roll." : ""),
      ) +
      row(
        action(label, "respondNow(" + j + ",true)", "go", !pink && !n) +
          action("Skip this bonus", "respondNow(" + j + ",false)"),
      )
    );
  }).join("");
}
function respondNow(j, take) {
  const d = p.Active[j];
  if (!d || !responding(d) || p.free || p.instant || p.pending) return;
  const pink = d.c === "pink",
    name = cardTitle(g.set[d.c]);
  if (take && !pink && !has(d, cooKey) && !p.Draw.length && !p.Discard.length)
    return;
  d.responses--;
  if (!d.responses) delete d.responses;
  if (!take) {
    log(name + " · skipped one bonus");
    return;
  }
  if (has(d, cooKey)) {
    p.instant = 2;
    p.cooMove = true;
    log(name + " · 2 immediate steps");
    return;
  }
  if (pink) {
    credits(1);
    markPink(d, true);
  }
  const n = Math.min(pink ? 2 : 1, p.Draw.length + p.Discard.length);
  if (n) startFree(name, n);
  log(name + (pink ? " · gained 1 credit" : "") + " · free rolls " + n);
}
function catCredit(j) {
  const d = p.Active[j];
  if (
    !d?.now ||
    !instantFace(d) ||
    d.c !== "white" ||
    p.free ||
    p.instant ||
    p.pending
  )
    return;
  finishNow(d);
  credits(1);
  log("Cat Now! · gained 1 credit");
}
function cheeseColours() {
  return [...new Set(p.Active.map(punkColour))];
}
function cheeseNowPanel(j) {
  const colours = cheeseColours();
  return (
    "<h3>Intoxicated Cheese · Now</h3>" +
    note(
      "Active colours · " +
        colours.join(", ") +
        ". Move immediately. No destination reward until the end of Move.",
    ) +
    row(
      action(
        "Move " +
          colours.length +
          (colours.length === 1 ? " step now" : " steps now"),
        "moveCheese(" + j + ")",
        "go",
      ) + action("Skip Intoxicated Cheese", "chooseNow(" + j + ",false)"),
    )
  );
}
function moveCheese(j) {
  const d = p.Active[j];
  if (
    !d?.now ||
    !instantFace(d) ||
    d.c !== "yellow" ||
    p.free ||
    p.instant ||
    p.pending
  )
    return;
  finishNow(d);
  p.cooMove = false;
  p.instant = cheeseColours().length;
  log("Intoxicated Cheese · " + p.instant + " immediate steps");
}
function movingCheese(q) {
  return (
    g.guidedNow &&
    g.set.yellow === "Intoxicated Cheese" &&
    !q.feather &&
    q.instant > 0
  );
}
function routeBudget() {
  return planImmediate(p) ? p.instant : p.step;
}
function immediateSteps() {
  return (
    (movingCoo(p)
      ? "<h3>Tyrannical Justice Coo</h3>"
      : movingCheese(p)
        ? "<h3>Intoxicated Cheese</h3>"
        : "") +
    linkControl() +
    note(
      "Move now · " +
        p.instant +
        (p.instant === 1 ? " step left." : " steps left.") +
        (mapped() ? " Tap an adjacent land space." : " Tap the track.") +
        (planImmediate(p)
          ? " Pink costs and destination rewards wait until Move."
          : ""),
    ) +
    action("Forfeit steps", "mode='';p.instant=0")
  );
}
