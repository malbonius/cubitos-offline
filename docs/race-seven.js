const seventhSet = [
  "Chilly Mc Chillster",
  "Muggles",
  "Punk Fruit",
  "Pinch Eater",
  "Pronto Bronto",
  "El Bandito",
  "Schmutz",
  "Cheese Boy",
];
function raceSeven() {
  applyPreset(seventhSet, 2, 2);
}

// These cards share one face picker, but differ in target and timing.
function canSetFace(d, target) {
  if (!d || !target) return false;
  if (vantDue(d)) return vantTarget(target);
  if (!d.now) return false;
  if (benjaminNow(d)) return grey(target);
  return (
    has(d, "Pinch Eater") ||
    (instantFace(d) && d.c === "white" && target.c !== "white")
  );
}
function pinchPanel(j) {
  const d = p.Active[j],
    cat = d.c === "white",
    pink = vantDue(d),
    green = benjaminNow(d),
    name = cardTitle(g.set[d.c]);
  const options = decisionMap(p.Roll, (target, k) =>
    canSetFace(d, target)
      ? db(target, "Roll", k, "choosePinch(" + j + "," + k + ")")
      : "",
  ).join("");
  const message = pink
    ? "Safe push · choose a white or grey miss." +
      (d.f === "Power" && !d.pinkPaid
        ? " This power costs one step at Move."
        : "")
    : green
      ? options
        ? "Choose a grey miss. You can still add Benjamin to your next push."
        : "No grey misses left."
      : cat
        ? options
          ? "Or choose a non-white miss and set its active face."
          : "No non-white misses left."
        : options
          ? "Choose a miss, then set its active face."
          : "No dice left in Roll.";
  return (
    "<h3>" +
    name +
    ((green || pink) && d.f === "Power" ? " · power" : "") +
    "</h3>" +
    (cat ? action("Gain 1 credit", "catCredit(" + j + ")") : "") +
    note(message) +
    (options ? row(options) : "") +
    (pink
      ? action("Skip Vant this push", "skipVant(" + j + ")")
      : action("Skip " + name, "chooseNow(" + j + ",false)"))
  );
}
function choosePinch(j, k) {
  if (!canSetFace(p.Active[j], p.Roll[k])) return;
  const c = p.Roll[k].c;
  popup(
    "<h2>" +
      cardTitle(g.set[p.Active[j].c]) +
      " · " +
      c +
      "</h2>" +
      note("Choose the face to put in Active.") +
      row(
        [...new Set([...faces[c], "Blank"])]
          .map((f) =>
            db(
              { c, f },
              "Active",
              0,
              "act(()=>pinch(" + j + "," + k + ",'" + f + "'))",
            ),
          )
          .join(""),
      ),
  );
}
function pinch(j, k, f) {
  const d = p.Active[j],
    target = p.Roll[k];
  if (
    !canSetFace(d, target) ||
    p.instant ||
    p.pending ||
    p.free ||
    ![...faces[target.c], "Blank"].includes(f)
  )
    return;
  if (vantDue(d)) {
    markPink(d, true);
    delete d.vant;
  } else finishNow(d);
  p.Roll.splice(k, 1);
  if (g.guidedWhatevs && !p.Roll.some(vantTarget))
    for (const member of p.Active) delete member.vant;
  target.f = f;
  delete target.used;
  activateDie(target);
  log(cardTitle(g.set[d.c]) + " · " + target.c + " · " + f);
}

// Chilly grants money even if no misses remain. A Now effect from the
// first roll takes precedence over rolling the remaining dice again.
function chilly(j) {
  const d = p.Active[j];
  if (!d || d.used || !has(d, "Chilly Mc Chillster") || hasImmediate(p)) return;
  d.used = true;
  p.coin += 2;
  log("Chilly McChillster · 2 money");
  if (!p.Roll.length) return;
  rollBonus(p.Roll.splice(0), "Chilly McChillster · first roll");
  p.chilly = true;
}
function chillySecond() {
  if (
    !p.chilly ||
    p.free ||
    p.instant ||
    p.pending ||
    p.Active.some((d) => d.now || responding(d))
  )
    return;
  delete p.chilly;
  if (p.Roll.length)
    rollBonus(p.Roll.splice(0), "Chilly McChillster · second roll");
}
function chillyPanel() {
  return (
    "<h3>Chilly McChillster</h3>" +
    row(
      action(
        p.Roll.length
          ? "Second roll · " + p.Roll.length
          : "No misses left · continue",
        "chillySecond()",
        "go",
      ),
    )
  );
}

// Both shades of grey are one colour. The start die is a colour of its own.
const punkZones = ["Draw", "Roll"];
const punkColour = (d) => (grey(d) ? "grey" : d.c);
const punkPicks = () => punkZones.flatMap((z) => p[z]).filter((d) => d.picked);
const unusedPunk = (d) => has(d, "Punk Fruit") && !d.used;
function punkAvailable(q) {
  return (
    g.guidedSeven &&
    q.bust &&
    (q.Draw.length || q.Roll.length) &&
    q.Active.some(unusedPunk)
  );
}
function startPunk() {
  if (punkAvailable(p) && !hasImmediate(p)) p.punk = true;
}
function pickPunk(z, j) {
  if (!p.punk || !punkZones.includes(z)) return;
  const d = p[z][j];
  if (!d) return;
  if (d.picked) {
    delete d.picked;
    return;
  }
  const picks = punkPicks(),
    same = picks.find((v) => punkColour(v) === punkColour(d));
  if (same) delete same.picked;
  else if (picks.length >= 9) return;
  d.picked = true;
}
function finishPunk(cancel = false) {
  if (!p.punk) return;
  const picks = punkPicks();
  if (cancel) {
    for (const d of picks) delete d.picked;
    delete p.punk;
    return;
  }
  const green = p.Active.find(unusedPunk);
  if (
    !green ||
    !p.bust ||
    !picks.length ||
    picks.length > 9 ||
    new Set(picks.map(punkColour)).size !== picks.length
  )
    return;
  delete p.punk;
  green.used = true;
  rollBonus(
    takeGroup(punkZones, (d) => d.picked),
    "Punk Fruit",
  );
}
function punkPanel() {
  const n = punkPicks().length;
  return (
    "<h3>Punk Fruit · " +
    n +
    " / 9</h3>" +
    note(
      "Choose up to nine colours. Tap again to remove a die or tap another of the same colour to swap. Both greys count as one colour. The start die is separate.",
    ) +
    row(
      action("Roll selected", "finishPunk()", "go", !n) +
        action("Cancel selection", "finishPunk(true)"),
    ) +
    zoneChoices(() => true, "pickPunk", "", punkZones)
  );
}
function punkBust() {
  if (!g.guidedSeven || p.state !== "Bust?" || !p.Active.some(unusedPunk))
    return;
  const kept = p.Active.filter((d) => grey(d) || d.c === "green");
  p.Active = p.Active.filter((d) => !kept.includes(d));
  bust();
  p.Active.push(...kept);
  log("Punk Fruit · kept " + kept.length + " active dice");
}

function compareBandito() {
  g.ps.forEach((q, j) => {
    q.bandito = g.swordTotals.filter((v) => v < g.swordTotals[j]).length;
  });
  g.compare = g.swordTotals.join(" / ") + " · El Bandito";
  const first = comparePending();
  if (first != null) select(first);
}
function bandito(take) {
  if (!p.bandito) return;
  if (take) credits(p.bandito);
  log(take ? "El Bandito · credits gained " + p.bandito : "Skipped El Bandito");
  p.bandito = 0;
}
function banditoPanel() {
  return (
    "<h3>" +
    names[i] +
    " · El Bandito</h3>" +
    note(
      "One credit per opponent with fewer swords. Equal totals do not count.",
    ) +
    row(
      action(
        "Gain " + p.bandito + (p.bandito === 1 ? " credit" : " credits"),
        "bandito(true)",
        "go",
      ) + action("Skip El Bandito", "bandito(false)"),
    )
  );
}

function prontoSteps() {
  if (!mapped() || g.ps.some(finishedRace)) return 0;
  return 2 * Math.floor(Math.max(0, lapLines() - p.line) / 3);
}
function cheeseOptions(q, d) {
  if (!g.guidedSeven || !has(d, "Cheese Boy")) return {};
  return {
    steps: !d.cheeseSteps && q.Active.some((v) => v.c === "brown"),
    loss:
      !d.cheeseLoss &&
      q.Active.some((v) => v.c === "orange") &&
      q.Roll.some((v) => v.c !== "start"),
  };
}
function cheeseBoy(j, k) {
  const d = p.Active[j];
  if (!d) return;
  const options = cheeseOptions(p, d);
  if (k === undefined) {
    if (!options.steps) return;
    d.cheeseSteps = true;
    p.step += 2;
    log("Cheese Boy · 2 steps");
  } else {
    if (!options.loss || !p.Roll[k] || p.Roll[k].c === "start") return;
    d.cheeseLoss = true;
    lose("Roll", k);
  }
  d.used = !!(d.cheeseSteps && d.cheeseLoss);
}
function cheesePanel(j, d) {
  const options = cheeseOptions(p, d);
  if (!options.steps && !options.loss) return "";
  return (
    "<h3>Cheese Boy</h3>" +
    (options.steps ? action("Gain 2 steps", "cheeseBoy(" + j + ")") : "") +
    (options.loss
      ? note("Optional · choose a miss to lose.") +
        row(
          decisionMap(p.Roll, (v, k) =>
            v.c === "start"
              ? ""
              : db(v, "Roll", k, "act(()=>cheeseBoy(" + j + "," + k + "))"),
          ).join(""),
        )
      : "")
  );
}
function sevenChoices() {
  if (!g.guidedSeven) return "";
  const chillyIndex = p.Active.findIndex(
    (d) => !d.used && has(d, "Chilly Mc Chillster"),
  );
  return (
    (punkAvailable(p)
      ? row(action("Punk Fruit · choose dice", "startPunk()", "go"))
      : "") +
    (chillyIndex < 0
      ? ""
      : row(
          action(
            "Chilly McChillster · 2 money and two rolls",
            "chilly(" + chillyIndex + ")",
          ),
        )) +
    decisionMap(p.Active, (d, j) => cheesePanel(j, d)).join("") +
    (p.Active.some((d) => !d.used && has(d, "Pronto Bronto"))
      ? note(
          mapped()
            ? "Pronto Bronto · " + prontoSteps() + " steps per die this lap."
            : "Pronto Bronto · count lines and add steps manually on this track.",
        )
      : "")
  );
}
function sevenPending(q) {
  return (
    g.guidedSeven &&
    (punkAvailable(q) ||
      q.Active.some((d) => {
        const options = cheeseOptions(q, d);
        return (
          options.steps ||
          options.loss ||
          (!d.used && has(d, "Chilly Mc Chillster"))
        );
      }))
  );
}
function runSeven(d) {
  if (!g.guidedSeven) return false;
  if (has(d, "Muggles")) {
    p.coin += 2;
    lose("Active", p.Active.indexOf(d));
  } else if (has(d, "Pronto Bronto") && mapped()) p.step += prontoSteps();
  else if (has(d, "Schmutz")) p.step++;
  else return false;
  return true;
}

// The later credit check is independent of taking Schmutz's step.
function schmutzDue() {
  if (
    !g.guidedSeven ||
    !p.lostDie ||
    p.state !== "Buy" ||
    p.pending ||
    (mapped() && p.bonus)
  )
    return 0;
  return p.Active.filter((d) => has(d, "Schmutz") && !d.schmutzPaid).length;
}
function schmutz(n) {
  const available = schmutzDue();
  if (!available || !Number.isInteger(n) || n < 0 || n > available) return;
  for (const d of p.Active) if (has(d, "Schmutz")) d.schmutzPaid = true;
  if (n) credits(3 * n);
  log("Schmutz · credits gained " + 3 * n);
}
function schmutzPanel() {
  const n = schmutzDue();
  return (
    "<h3>Schmutz · lost a die this round</h3>" +
    note("Gain 3 credits per active Schmutz, once each.") +
    row(
      Array.from({ length: n }, (_, j) =>
        action(
          "Gain " + 3 * (n - j) + " credits",
          "schmutz(" + (n - j) + ")",
          j ? "" : "go",
        ),
      ).join("") + action("Skip credits", "schmutz(0)"),
    )
  );
}
