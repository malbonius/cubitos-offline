// Preserve the shared sword snapshot. Only the opponent chooses the actual die.
function startTakeThat() {
  g.takeThat = { winner: i };
  g.compare += " · Take That!";
}
function takeActor() {
  const t = g.takeThat;
  return t?.donor ?? t?.winner;
}
function eligibleGift(z, d) {
  return d.c !== "start" && !(z === "Active" && mustReturn(d));
}
function hasGift(q) {
  return zones.some((z) => q[z].some((d) => eligibleGift(z, d)));
}
function takeTargets() {
  return order().filter((j) => j !== g.takeThat.winner && hasGift(g.ps[j]));
}
function chooseDonor(j) {
  const t = g.takeThat;
  if (!t || t.winner !== i || t.donor !== undefined || g.stage !== "Compare")
    return;
  if (j !== null) {
    const choices = takeTargets();
    if (choices.length ? !choices.includes(j) : j !== undefined) return;
    p.hand++;
    credits(3);
    log("Take That! · gained 1 draw token and 3 credits");
    if (j !== undefined) {
      t.donor = j;
      select(j);
      return;
    }
  } else log("Take That! · declined reward");
  settleTakeThat();
}
function settleTakeThat() {
  select(g.takeThat.winner);
  delete g.takeThat;
  requireRedLoss();
}
function giveToWinner(z, k) {
  const t = g.takeThat;
  if (!t || t.donor !== i || g.stage !== "Compare" || hasImmediate(p)) return;
  if (z === undefined) {
    if (hasGift(p)) return;
  } else {
    if (!zones.includes(z)) return;
    const d = p[z][k];
    if (!d || !eligibleGift(z, d)) return;
    p[z].splice(k, 1);
    g.ps[t.winner].Discard.push(d);
    log("Take That! · gave " + d.c + " to " + names[t.winner]);
  }
  settleTakeThat();
}
function takePanel() {
  const t = g.takeThat,
    actor = takeActor();
  if (actor !== i)
    return btn(
      "Resolve " + names[actor] + "’s choice",
      "select(" + actor + ");render()",
      "go",
    );
  if (t.donor === undefined) {
    const targets = takeTargets();
    return (
      "<h3>Take That! · " +
      names[i] +
      "</h3>" +
      note(
        "Gain one draw token and three credits. Choose who gives you a die. Return one red die even if you decline.",
      ) +
      row(
        (targets.length
          ? targets
              .map((j) =>
                action("Choose " + names[j], "chooseDonor(" + j + ")", "go"),
              )
              .join("")
          : action("Take rewards · no eligible dice", "chooseDonor()", "go")) +
          action("Decline rewards", "chooseDonor(null)"),
      )
    );
  }
  return (
    "<h3>" +
    names[i] +
    " · give a die to " +
    names[t.winner] +
    "</h3>" +
    note(
      "You may use active abilities before giving a die. The sword result is fixed.",
    ) +
    (p.Active.some((d) => !d.used && (!skill(d) || guidedFace(d)))
      ? btn("Use remaining guided dice", "act(total)")
      : "") +
    cowPanel() +
    runChoices() +
    individualRun() +
    note(
      "Choose one die below. It goes to " + names[t.winner] + "’s Discard.",
    ) +
    (hasGift(p)
      ? zones
          .map((z) => {
            const picks = decisionMap(
              p[z],
              (d, j) =>
                eligibleGift(z, d)
                  ? db(d, z, j, "act(()=>giveToWinner('" + z + "'," + j + "))")
                  : "",
              z,
            ).join("");
            return picks ? "<h3>" + z + "</h3>" + row(picks) : "";
          })
          .join("")
      : action("Continue · no eligible dice", "giveToWinner()"))
  );
}
