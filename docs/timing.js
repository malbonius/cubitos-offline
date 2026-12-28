// The previous release left these decisions to the table. Start tracking
// them only on a fresh round, never part-way through an imported round.
function newCard(n) {
  return g.newGuides && (thirdSet.includes(n) || fourthSet.includes(n));
}
function zoneChoices(filter, fn, prefix = "") {
  return zones
    .map((z) => {
      const choices = p[z]
        .map((d, j) =>
          filter(d)
            ? db(
                d,
                z,
                j,
                "act(()=>" + fn + "(" + prefix + "'" + z + "'," + j + "))",
              )
            : "",
        )
        .join("");
      return choices ? "<h3>" + z + "</h3>" + row(choices) : "";
    })
    .join("");
}
function activateDie(d) {
  p.Active.push(d);
  if (has(d, "The Cheese Stands Alone")) p.must = true;
  if (
    has(d, "Dugout") ||
    (g.newGuides && (has(d, "Batter Beaver") || has(d, "Cubeasaurus")))
  )
    d.now = true;
  if (p.Active.length >= 3) p.risk = true;
}
function rollBonus(dice, name) {
  for (const d of dice) hit(d);
  log(name + " · " + dice.map((d) => d.c + " " + d.f).join(", "));
}
function startFree(name, n) {
  p.freeName = name;
  p.free = Math.min(n, p.Draw.length + p.Discard.length);
  refill();
}
function chooseNow(j, take) {
  const d = p.Active[j];
  if (!d?.now) return;
  delete d.now;
  const n = g.set[d.c];
  if (take) startFree(n, n === "Dugout" ? 3 : 2);
  else log("Skipped " + n);
}
// Choose the whole group before revealing results. Draw must run out
// before selecting the remaining dice from the previous discard pile.
function freeRoll(j) {
  if (!p.free || !p.Draw[j]) return;
  (p.batch ??= []).push(p.Draw.splice(j, 1)[0]);
  p.free--;
  if (p.free) return refill();
  const dice = p.batch;
  delete p.batch;
  rollBonus(dice, p.freeName || "Dugout");
}
function hasImmediate(q) {
  return q.free || q.Active.some((d) => d.now) || q.wizard || q.leder;
}
function immediatePanel() {
  if (p.free && p.Draw.length)
    return (
      "<h3>" +
      (p.freeName || "Dugout") +
      " · choose " +
      p.free +
      " more</h3>" +
      note("Free roll · no bust risk") +
      (p.batch?.length
        ? note("Selected · " + p.batch.map((d) => d.c).join(", "))
        : "") +
      tray("Draw", (d, j) => "act(()=>freeRoll(" + j + "))")
    );
  const now = p.Active.map((d, j) => {
    if (!d.now) return "";
    const cube = has(d, "Cubeasaurus");
    const name = cube ? "Cubasaurus" : g.set[d.c];
    return (
      "<h3>" +
      name +
      "</h3>" +
      row(
        (cube
          ? btn("Borrow a die", "chooseBorrow(" + j + ")", "go")
          : action(
              "Free rolls · " + (name === "Dugout" ? 3 : 2),
              "chooseNow(" + j + ",true)",
              "go",
              !p.Draw.length && !p.Discard.length,
            )) + action("Skip", "chooseNow(" + j + ",false)"),
      )
    );
  }).join("");
  if (now) return now;
  if (p.wizard)
    return (
      "<h3>Wizard · " +
      p.wizard +
      " remaining</h3>" +
      row(
        action("Gain 1 credit", "wizardBonus(true)", "go") +
          action("Skip", "wizardBonus(false)"),
      )
    );
  if (p.leder)
    return (
      "<h3>Ledercheesen · " +
      p.leder +
      " remaining</h3>" +
      row(
        action(
          "Free roll",
          "lederBonus(true)",
          "go",
          !p.Draw.length && !p.Discard.length,
        ) + action("Skip", "lederBonus(false)"),
      )
    );
  return "";
}
function comparePending() {
  return order().find((j) => {
    const q = g.ps[j];
    return q.jacques || q.general || q.returnRed || hasImmediate(q);
  });
}
function comparePanel() {
  const now = immediatePanel();
  if (now) return now;
  if (p.jacques) return jacquesPanel();
  if (p.general || p.returnRed) return generalPanel();
  const next = comparePending();
  if (next != null)
    return btn(
      "Resolve " + names[next] + "’s effects",
      "select(" + next + ");render()",
      "go",
    );
  return "";
}
function extraRunChoices() {
  if (!g.newGuides) return "";
  return p.Active.map((d, j) => {
    if (d.used) return "";
    if (has(d, "Fat Cat")) return catPanel(j, d);
    if (has(d, "Benchwarmer"))
      return btn("Benchwarmer", "benchPanel(" + j + ")");
    return "";
  }).join("");
}
function guidedFace(d) {
  return guided(g.set[d.c]) && (!has(d, "Ledercheesen") || d.f === "Power");
}
function individualRun() {
  return row(
    p.Active.map((d, j) =>
      !d.used && skill(d) && guidedFace(d)
        ? action(
            "Use " + (has(d, "Cubeasaurus") ? "Cubasaurus" : g.set[d.c]),
            "use(p.Active[" + j + "])",
          )
        : "",
    ).join(""),
  );
}
function pendingRun(d) {
  return (
    !d.used &&
    skill(d) &&
    (guidedFace(d) ||
      ["Cat Tastrophy", "The Big Cheese", "Reliever Beaver"].includes(
        g.set[d.c],
      ) ||
      (g.newGuides && (has(d, "Fat Cat") || has(d, "Benchwarmer"))))
  );
}
function takeRun(d) {
  const n = g.set[d.c];
  if (!g.newGuides) return false;
  if (n === "Dapper Doggie") dapper(d);
  else if (n === "Stinky Cheese") stinky(d);
  else if (n === "Ledercheesen" && d.f === "Power")
    p.step += Math.floor(p.Active.length / 4);
  else if (n === "Cubeasaurus") {
    p.step += 4;
    lose("Active", p.Active.indexOf(d));
  } else return false;
  return true;
}
function cleanupRun() {
  const previous = i;
  for (const j of order()) {
    select(j);
    for (const d of [...p.Active]) {
      if (!skill(d)) use(d);
      else if (
        [
          "Dapper Doggie",
          "Wizard",
          "Cubeasaurus",
          "Rich Dog",
          "Mr Dog",
          "Dr Livingstone",
        ].includes(g.set[d.c]) ||
        (d.f === "Power" && ["Bad Cheese", "The Babe"].includes(g.set[d.c]))
      )
        lose("Active", p.Active.indexOf(d));
    }
  }
  select(previous);
}

function cardTitle(n) {
  return (
    {
      Cubeasaurus: "Cubasaurus",
      "Llama Rama": "Llama-Rama",
      "Supah General": "Supah General!",
      "Keep On Rollin": "Keep On Rollin’",
    }[n] || n
  );
}
function mandatoryNote() {
  if (!g.newGuides || !(p.state === "Abilities" || g.stage === "Compare"))
    return "";
  const names = ["Dapper Doggie", "Cubeasaurus", "Wizard"].filter((n) =>
    p.Active.some((d) => has(d, n)),
  );
  if (!names.length) return "";
  return note(
    "Return before moving · " +
      names.map(cardTitle).join(", ") +
      ". These dice go back even if you skip their effects.",
  );
}
