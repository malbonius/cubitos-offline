// Cult of the New, Fowl Play pp. 3–4. Keep Now and Run uses independent.
const cultCards = [
  "Smart Pup",
  "This Is ABeaver",
  "Feathers McDoo",
  "Pi NOWple",
  "Take That",
  "Scrappy Cat",
  "Scrappy Dino",
];
function cultNow(d) {
  return (
    g.guidedCult &&
    skill(d) &&
    ["Smart Pup", "This Is ABeaver", "Feathers McDoo"].includes(g.set[d.c])
  );
}
function beaverRolls() {
  return mapped() && board().reward[p.id] ? 3 : 1;
}
function cultNowPanel(j) {
  const d = p.Active[j],
    name = cardTitle(g.set[d.c]),
    move = has(d, "Feathers McDoo");
  const count = has(d, "This Is ABeaver") ? beaverRolls() : 1;
  const n = Math.min(count, p.Draw.length + p.Discard.length);
  const canStep = !mapped() || atLink() || legalRoutes(p.id, 1).size > 0;
  return (
    "<h3>" +
    name +
    " · Now</h3>" +
    (has(d, "This Is ABeaver")
      ? note(
          !mapped()
            ? "Manual board · use Table controls for extra rolls on a reward."
            : count === 3
              ? "On a reward space · two extra rolls."
              : "Move onto a reward before using this die for two extra rolls.",
        )
      : "") +
    row(
      action(
        move ? "Move 1 step now" : "Free rolls · " + n,
        "useCultNow(" + j + ")",
        "go",
        move ? !canStep : !n,
      ) + action("Skip " + name, "chooseNow(" + j + ",false)"),
    )
  );
}
function useCultNow(j) {
  const d = p.Active[j];
  if (!d?.now || !cultNow(d) || p.free || p.instant || p.pending) return;
  const name = cardTitle(g.set[d.c]);
  if (has(d, "Feathers McDoo")) {
    if (mapped() && !atLink() && !legalRoutes(p.id, 1).size) return;
    p.feather = true;
    p.instant = 1;
  } else {
    if (!p.Draw.length && !p.Discard.length) return;
    startFree(name, has(d, "This Is ABeaver") ? beaverRolls() : 1);
  }
  finishNow(d);
  log(name + " · Now");
}
function featherTargets() {
  return p.feather && mapped() && !atLink()
    ? [...legalRoutes(p.id, 1).keys()]
    : [];
}
function featherPanel() {
  const options = featherTargets();
  return (
    "<h3>Feathers McDoo · 1 step</h3>" +
    (atLink()
      ? action("Enter track 2 · 1 step", "linkTracks()", "go")
      : !mapped()
        ? note("Tap one adjacent land space. Apply its reward manually.")
        : note(
            "Tap a numbered space or choose below. Collect its reward now. Ending Move there can earn it again.",
          ) +
          row(
            options
              .map((id, j) => {
                const m = board(),
                  label = m.reward[id]
                    ? rewardLabel(m.reward[id])
                    : id === m.finish
                      ? "Finish"
                      : m.pits?.has(id)
                        ? "Pitfall"
                        : m.specials[id]
                          ? "Movement effect"
                          : "Open space";
                return action(j + 1 + " · " + label, "walk(['" + id + "'])");
              })
              .join(""),
          ))
  );
}
function finishFeather() {
  if (!p.feather) return;
  delete p.feather;
  const reward = mapped() && board().reward[p.id];
  if (reward) claim(reward);
}
function earlyReward() {
  return p.pending && p.state !== "Buy";
}
// Resolve the copy through the original Now picker. It is not a second use
// of the pink die, nor does it spend the original card's Run ability.
function repeatTargets() {
  return p.Active.flatMap((d, k) =>
    (nowFace(d) && !(has(d, "Fowl Being") && d.f !== "Power")) ||
    has(d, "The Cheese Stands Alone")
      ? [k]
      : [],
  );
}
function canProtect(j) {
  const d = p.Active[j];
  return (
    g.guidedCult &&
    p.state === "Push" &&
    !p.instant &&
    !p.protectedNext &&
    !hasImmediate(p) &&
    d &&
    !d.used &&
    has(d, "Pi NOWple") &&
    (p.Roll.length > 0 || (d.f === "Power" && repeatTargets().length > 0))
  );
}
function piChoices() {
  if (!g.guidedCult || g.set.green !== "Pi NOWple") return "";
  const indices = p.Active.flatMap((d, j) => (canProtect(j) ? [j] : []));
  const regular = indices.find((j) => p.Active[j].f !== "Power"),
    power = indices.find((j) => p.Active[j].f === "Power");
  return (
    (regular !== undefined
      ? action("PiNOWple · protect next push", "protectNext(" + regular + ")")
      : "") +
    (power !== undefined
      ? btn("PiNOWple power · repeat", "chooseRepeat(" + power + ")")
      : "")
  );
}
function chooseRepeat(j) {
  if (!canProtect(j)) return;
  const targets = repeatTargets();
  popup(
    "<h2>PiNOWple power</h2>" +
      note(
        targets.length
          ? "Repeat one active Now ability before your next protected push. The original die stays active."
          : "No other guided Now ability is available. You can still protect the next push.",
      ) +
      row(
        targets.length
          ? decisionMap(p.Active, (d, k) =>
              !targets.includes(k)
                ? ""
                : action(
                    cardTitle(g.set[p.Active[k].c]) +
                      (p.Active[k].f === "Power" ? " · power" : ""),
                    "protectNext(" + j + "," + k + ")",
                  ),
            ).join("")
          : action("Protect next push", "protectNext(" + j + ")"),
      ),
  );
}
function protectNext(j, k) {
  if (!canProtect(j)) return;
  const d = p.Active[j],
    choices = d.f === "Power" ? repeatTargets() : [];
  if (choices.length ? !choices.includes(k) : k !== undefined) return;
  d.used = true;
  p.protectedNext = true;
  if (k !== undefined) {
    // The power is itself labelled Now. The copied use is counted when resolved.
    queueJustice();
    const target = p.Active[k];
    if (has(target, "The Cheese Stands Alone")) forceCheese(1);
    else {
      target.now = true;
      target.repeated = true;
    }
    log("PiNOWple · repeat " + cardTitle(g.set[target.c]));
  }
  log("PiNOWple · next push protected");
}

function scrappy(d) {
  return (
    g.guidedCult && !d.used && (has(d, "Scrappy Cat") || has(d, "Scrappy Dino"))
  );
}
function scrappyChoices() {
  if (!g.guidedCult) return "";
  return decisionMap(p.Active, (d, j) => {
    if (!scrappy(d)) return "";
    const cat = has(d, "Scrappy Cat");
    return row(
      action(
        cat ? "Scrappy Cat · 1 step" : "Scrappy Dino · 3 steps",
        "useScrappy(" + j + ")",
      ) +
        (cat
          ? btn(
              "Spend 1 token · gain a die",
              "chooseScrappy(" + j + ")",
              "",
              !p.hand,
            )
          : action(
              "Spend 1 token · 6 steps",
              "useScrappy(" + j + ",true)",
              "",
              !p.hand,
            )),
    );
  }).join("");
}
function chooseScrappy(j) {
  if (
    !p.hand ||
    !p.Active[j] ||
    !scrappy(p.Active[j]) ||
    p.Active[j].c !== "white"
  )
    return;
  popup(
    "<h2>Scrappy Cat</h2>" +
      note(
        "Spend one draw token. The free die goes to Discard. You can still buy this colour.",
      ) +
      row(
        keys(g.stock)
          .map((c) =>
            action(
              c + " · " + g.stock[c] + " left",
              "useScrappy(" + j + ",true,'" + c + "')",
              "",
              !g.stock[c],
            ),
          )
          .join(""),
      ),
  );
}
function useScrappy(j, spend = false, c) {
  const d = p.Active[j];
  if (
    !d ||
    !scrappy(d) ||
    hasImmediate(p) ||
    !(p.state === "Abilities" || g.stage === "Compare")
  )
    return;
  const cat = has(d, "Scrappy Cat");
  if (spend && (!p.hand || (cat && !g.stock[c]))) return;
  d.used = true;
  if (spend) p.hand--;
  if (spend && cat) gain(c);
  else p.step += cat ? 1 : spend ? 6 : 3;
  log(g.set[d.c] + (spend ? " · spent 1 draw token" : " · kept draw tokens"));
}
function smartPups() {
  return g.guidedCult ? p.Active.filter((d) => has(d, "Smart Pup")) : [];
}
function returnPups() {
  if (p.bought.length !== 2) return;
  for (const d of smartPups()) lose("Active", p.Active.indexOf(d));
}
function pupNote() {
  const n = smartPups().length;
  if (!n || p.state !== "Buy" || p.bought.length >= 2) return "";
  return note(
    "A second purchase returns " +
      n +
      " active Smart Pup " +
      (n === 1 ? "die" : "dice") +
      " to the tray, even if you skipped the money.",
  );
}
