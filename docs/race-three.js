// Keep the existing catalogue names as save keys, including Cubeasaurus.
const thirdSet = [
  "Llama Rama",
  "Wizard",
  "Keep On Rollin",
  "Benchwarmer",
  "Cubeasaurus",
  "Supah General",
  "Fat Cat",
  "Ledercheesen",
];
function raceThree() {
  applyPreset(thirdSet, 5);
}
function beforePush() {
  const count = (n) => p.Active.filter((d) => has(d, n)).length;
  p.pushEffects = {
    wizard: count("Wizard"),
    leder: count("Ledercheesen"),
    reckless: count("Reckless Cheese"),
    vant: g.guidedWhatevs ? count(vantKey) : 0,
  };
}
function safePush() {
  const effects = p.pushEffects;
  delete p.pushEffects;
  if (!effects) return;
  awardVant(effects.vant);
  if (effects.reckless) p.cooMove = false;
  p.instant += effects.reckless;
  if (!g.newGuides) return;
  p.wizard = effects.wizard;
  p.leder = effects.leder;
}
function keepRolling() {
  const index = p.Active.findIndex((d) => has(d, "Keep On Rollin"));
  if (index < 0 || p.state !== "Bust?") return;
  p.risk = true;
  lose("Active", index);
  p.state = "Push";
  safePush();
}
function wizardBonus(take) {
  if (!p.wizard) return;
  if (take) credits(1);
  p.wizard--;
  log(take ? "Wizard · 1 credit" : "Skipped Wizard");
}
function lederBonus(take) {
  if (!p.leder) return;
  p.leder--;
  if (take) startFree("Ledercheesen", 1);
}
function borrowDie(j, c, f) {
  const d = p.Active[j];
  if (
    !d?.now ||
    !has(d, "Cubeasaurus") ||
    !g.stock[c] ||
    ["purple", "start"].includes(c) ||
    ![...faces[c], "Blank"].includes(f)
  )
    return;
  finishNow(d);
  g.stock[c]--;
  activateDie({ c, f, borrowed: true });
  log("Cubasaurus · borrowed " + c + " · " + f);
}
function chooseBorrow(j) {
  borrowPicker("Cubasaurus", "borrowDie(" + j + ",", "purple");
}
function borrowPicker(title, callback, excluded) {
  const choices = keys(g.stock).filter(
    (c) => c !== "start" && c !== excluded && g.stock[c] > 0,
  );
  popup(
    "<h2>" +
      title +
      "</h2>" +
      note(
        "Choose a die and face. Return the die at the end of the round, even if you bust.",
      ) +
      choices
        .map(
          (c) =>
            "<h3>" +
            c +
            " · " +
            g.stock[c] +
            " left</h3>" +
            row(
              [...new Set([...faces[c], "Blank"])]
                .map((f) =>
                  db(
                    { c, f },
                    "Active",
                    0,
                    "act(()=>" + callback + "'" + c + "','" + f + "'))",
                  ),
                )
                .join(""),
            ),
        )
        .join(""),
  );
}
function returnBorrowed() {
  const previous = i;
  for (const j of order()) {
    select(j);
    for (const z of zones)
      for (let k = p[z].length - 1; k >= 0; k--)
        if (p[z][k].borrowed) lose(z, k);
  }
  select(previous);
}
function fatCat(j, kind) {
  const d = p.Active[j];
  if (!d || !has(d, "Fat Cat") || d.used) return;
  if (kind === "coin") {
    if (d.catMoney) return;
    d.catMoney = true;
    p.coin++;
  } else {
    if (d.catMove) return;
    if (g.stock.light || g.stock.dark) {
      if (!["light", "dark"].includes(kind) || !g.stock[kind]) return;
      gain(kind);
    }
    d.catMove = true;
    p.step += 3;
  }
  d.used = !!(d.catMove && d.catMoney);
  log("Fat Cat · " + kind);
}
function catPanel(j, d) {
  const greys = ["dark", "light"].filter((c) => g.stock[c]);
  return (
    "<h3>Fat Cat</h3>" +
    greySupply() +
    row(
      (d.catMoney ? "" : action("Gain 1 money", "fatCat(" + j + ",'coin')")) +
        (d.catMove
          ? ""
          : (greys.length ? greys : ["none"])
              .map((c) =>
                action(
                  c === "none"
                    ? "3 steps · no grey dice left"
                    : "3 steps + " + c + " grey",
                  "fatCat(" + j + ",'" + c + "')",
                ),
              )
              .join("")),
    )
  );
}
function bench(j, z, k) {
  const d = p.Active[j],
    target = p[z][k];
  if (
    !d ||
    d.used ||
    !has(d, "Benchwarmer") ||
    !target ||
    d === target ||
    target.c === "start"
  )
    return;
  lose(z, k);
  lose("Active", p.Active.indexOf(d));
}
function benchPanel(j) {
  popup(
    "<h2>Benchwarmer</h2>" +
      note("Lose this orange die and one other die of your choice.") +
      (zoneChoices(
        (d) => d !== p.Active[j] && d.c !== "start",
        "bench",
        j + ",",
      ) || note("No other eligible dice.")),
  );
}
function generalReward(take) {
  if (!p.general) return;
  p.general = false;
  if (take) p.step += p.fan;
  requireRedLoss();
  log(
    take
      ? "Supah General · " + p.fan + " steps"
      : "Supah General · declined steps",
  );
}
function generalPanel() {
  return (
    "<h3>Supah General</h3>" +
    note("Return one red die even if you decline the steps.") +
    row(
      action("Gain " + p.fan + " steps", "generalReward(true)", "go") +
        action("Decline steps", "generalReward(false)"),
    )
  );
}
