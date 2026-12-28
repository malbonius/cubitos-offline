const secondSet = [
  "Undercover Fish",
  "Captain Bark",
  "Pina Cubelada",
  "Reliever Beaver",
  "Dancing Dino",
  "Punch Guy",
  "Cat Tastrophy",
  "The Big Cheese",
];
function raceTwo(index = 0) {
  applyPreset(secondSet, index);
}
function drawCount(q) {
  return q.Roll.filter((d) => d.c !== "start" && !freeColour(q, d)).length;
}
function freeColour(q, d) {
  return (
    (q.punch && ["white", "green"].includes(d.c)) || (q.greyFree && grey(d))
  );
}
function pushProtection() {
  const d = p.Active.find((d) => has(d, "Pina Cubelada") && !d.used);
  if (!d || !p.Roll.length) return;
  d.used = true;
  log("Piña Cubelada · protected push");
  toss(true);
}
function punchReward() {
  p.punchNext = true;
  const index = p.Active.findIndex((d) => d.c === "red" && skill(d));
  if (index !== -1) lose("Active", index);
  g.compare +=
    " · " +
    names[i] +
    " loses a red die. White and green dice are free next draw.";
}
function choiceDice() {
  return p.Active.flatMap((d, j) =>
    !d.used &&
    skill(d) &&
    [
      "Cat Tastrophy",
      "The Big Cheese",
      "Reliever Beaver",
      "Captain Bark",
    ].includes(g.set[d.c])
      ? [btn(g.set[d.c], "chooseRun(" + j + ")")]
      : [],
  ).join("");
}
function useChoice(index, choice) {
  const d = p.Active[index];
  if (!d || d.used || !skill(d)) return;
  const n = g.set[d.c];
  switch (n) {
    case "Cat Tastrophy":
      if (!g.stock[choice] || cost(choice) > p.fan) return;
      gain(choice);
      break;
    case "The Big Cheese":
      p.step += choice === "one" ? 1 : Math.floor(p.fan / 2);
      break;
    case "Reliever Beaver":
      if (!p.Roll[choice] || p.Roll[choice].c === "start") return;
      lose("Roll", choice);
      break;
    case "Captain Bark":
      if (
        choice === "fanOnly" &&
        (d.barkFan || !active("white") || !active("red"))
      )
        return;
      if (
        ["fan", "fanOnly"].includes(choice) &&
        !d.barkFan &&
        active("white") &&
        active("red")
      ) {
        fan(false);
        d.barkFan = true;
        if (choice === "fanOnly") {
          log("Captain Bark · fan");
          return;
        }
      }
      if (choice !== "decline") credits(2);
      lose("Active", index);
      break;
    default:
      return;
  }
  d.used = true;
  log(n + " · " + choice);
}
function chooseRun(index) {
  const name = g.set[p.Active[index].c];
  const option = (t, v) => action(t, "useChoice(" + index + ",'" + v + "')");
  let choices = "";
  switch (name) {
    case "The Big Cheese":
      choices =
        option("1 step", "one") +
        option(
          Math.floor(p.fan / 2) + " steps · half of " + p.fan + " fans",
          "half",
        );
      break;
    case "Captain Bark":
      choices =
        (!p.Active[index].barkFan && active("white") && active("red")
          ? option("Gain fan now · keep brown active", "fanOnly") +
            option("Gain fan and 2 credits", "fan")
          : "") +
        option("2 credits · return brown", "credits") +
        option("Lose die without credits", "decline");
      break;
    case "Cat Tastrophy":
      choices = keys(g.stock)
        .filter((c) => g.stock[c] && cost(c) <= p.fan)
        .map((c) => option(c + " · " + cost(c), c))
        .join("");
      break;
    case "Reliever Beaver":
      choices = p.Roll.map((d, k) =>
        d.c === "start" ? "" : option("Lose " + d.c, k),
      ).join("");
      break;
  }
  popup(
    "<h2>" + name + "</h2>" + card(name) + row(choices || "No eligible dice."),
  );
}
function runChoices() {
  const choices = choiceDice();
  return (
    extraRunChoices() +
    (choices
      ? note("Resolve these choices separately, in any order.") + row(choices)
      : "")
  );
}
function checkMovement() {
  const next = comparePending();
  if (next != null) {
    select(next);
    render();
    return;
  }
  const outstanding = g.ps.findIndex((q) =>
    q.Active.some((d) => !d.used && has(d, "Captain Bark")),
  );
  if (outstanding !== -1) {
    select(outstanding);
    render();
    chooseRun(p.Active.findIndex((d) => !d.used && has(d, "Captain Bark")));
    return;
  }
  const players = g.ps.flatMap((q, j) =>
    q.Active.some(pendingRun) || cowPairs(q) || sevenPending(q)
      ? [names[j]]
      : [],
  );
  if (players.length)
    return popup(
      "<h2>Unused Run abilities</h2>" +
        note(
          players.join(", ") +
            " still have optional effects. Close to resolve them or continue without them.",
        ) +
        btn("Skip unused effects", "act(beginMove)"),
    );
  act(beginMove);
}
