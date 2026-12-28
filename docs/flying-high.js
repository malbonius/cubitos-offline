// Fowl Play, pp. 1, 3 and 4. "Now" and "Run" are distinct choices on Birdy.
const fowlNowCards = [
  "Birdy McBirdface",
  "Fluffy",
  "Pink Undead",
  "Nom Nom",
  "Water Lover",
  "One Two Munch",
  "Fowl Being",
];
function fowlNow(d) {
  return g.guidedFowl && skill(d) && fowlNowCards.includes(g.set[d.c]);
}
function fowlGuided(n) {
  return (
    fowlNowCards.includes(n) ||
    [
      "Count Flapula",
      "Mo Llama",
      "Mine Mine",
      "Pigeoty-Wigeoty",
      "Big Dinosaur",
      "Mucheesem",
      "Shama Llama Ding Dong",
    ].includes(n)
  );
}
function wetNeighbours() {
  if (!mapped()) return [];
  const map = board();
  return [...map.water].filter((id) => map.adjacent(p.id, id));
}
function waterTargets() {
  if (
    !g.guidedFowl ||
    p.free ||
    p.instant ||
    p.pending ||
    p.punk ||
    !p.Active.some((d) => d.now && has(d, "Water Lover"))
  )
    return [];
  return wetNeighbours();
}
function chooseWater(id) {
  const choices = p.Active.flatMap((d, j) =>
    d.now && has(d, "Water Lover") ? [j] : [],
  );
  if (choices.length === 1) return act(() => useFowlNow(choices[0], id));
  popup(
    "<h2>Water Lover</h2>" +
      note(
        "Choose the die for this move. A power face costs one step at Move.",
      ) +
      row(
        choices
          .map((j) =>
            db(
              p.Active[j],
              "Active",
              j,
              "act(()=>useFowlNow(" + j + ",'" + id + "'))",
            ),
          )
          .join(""),
      ),
  );
}
function fowlNowPanel(j) {
  const d = p.Active[j],
    n = g.set[d.c];
  const choose = (text, value = "", off = false) =>
    action(text, "useFowlNow(" + j + ",'" + value + "')", "go", off);
  let options = "";
  if (n === "One Two Munch") {
    const available = greyRollCount();
    options =
      choose("Roll one die", "one", !p.Draw.length && !p.Discard.length) +
      choose(
        available === 1 ? "Roll one grey die" : "Roll two grey dice",
        "grey",
        !available,
      );
  } else if (n === "Fowl Being") {
    options = choose(
      "Grey money becomes credits" +
        (d.f === "Power" ? " · roll up to 2 dice" : ""),
    );
  } else if (n === "Birdy McBirdface") options = choose("Gain 2 credits");
  else if (n === "Water Lover") {
    const wet = wetNeighbours();
    options =
      choose("Gain 1 credit") +
      wet
        .map((id, k) =>
          choose("Water " + (k + 1) + " · move and gain 3 credits", id),
        )
        .join("");
    if (wet.length)
      options += note(
        "The numbered water spaces on the map are adjacent. Moving now does not collect a destination reward.",
      );
    if (!mapped())
      options += note(
        "Manual track · handle the water move and extra credits with Table controls.",
      );
  } else if (n === "Fluffy")
    options = ["pink", "aqua"]
      .map((c) => choose("Roll " + c, c, !g.stock[c]))
      .join("");
  else {
    const c = n === "Pink Undead" ? "red" : "brown";
    options = choose(
      c === "red"
        ? "Borrow and roll red" + (d.f === "Power" ? " · +1 sword" : "")
        : "Gain and roll brown",
      c,
      !g.stock[c],
    );
  }
  return (
    "<h3>" +
    cardTitle(n) +
    (n === "Fowl Being" && d.f !== "Power" ? " · Active</h3>" : " · Now</h3>") +
    (!d.repeated && d.c === "pink" && d.f === "Power"
      ? note("Using this power costs one step at Move, if available.")
      : "") +
    row(options + action("Skip " + cardTitle(n), "chooseNow(" + j + ",false)"))
  );
}
function useFowlNow(j, choice = "") {
  const d = p.Active[j];
  if (!d?.now || !fowlNow(d) || p.free) return;
  const n = g.set[d.c],
    wasCopy = d.repeated;
  if (n === "One Two Munch") {
    const amount =
      choice === "grey"
        ? greyRollCount()
        : Math.min(1, p.Draw.length + p.Discard.length);
    if (!amount) return;
    startFree(cardTitle(n), amount);
    p.freeGreys = choice === "grey";
  } else if (n === "Fowl Being") {
    p.greyCredits = true;
    if (d.f === "Power") startFree(cardTitle(n), 2);
  } else if (n === "Birdy McBirdface") credits(2);
  else if (n === "Water Lover") {
    if (choice && !wetNeighbours().includes(choice)) return;
    if (choice) {
      p.id = choice;
      p.pos = board().grid[choice];
      p.line = board().band(choice);
      p.hasMoved = true;
      if (finishedRace(p)) p.beyond++;
    }
    credits(choice ? 3 : 1);
  } else {
    const eligible =
      n === "Fluffy" ? ["pink", "aqua"] : n === "Nom Nom" ? ["brown"] : ["red"];
    if (!eligible.includes(choice) || !g.stock[choice]) return;
    g.stock[choice]--;
    const next = die(choice);
    if (n === "Pink Undead") {
      next.borrowed = true;
      if (d.f === "Power") p.delta++;
    }
    // Count Justice dice already active before the new die lands.
    finishNow(d);
    rollBonus([next], cardTitle(n));
  }
  if (d.c === "pink" && !wasCopy) {
    markPink(d, true);
    d.used = true;
  }
  if (d.now) finishNow(d, n !== "Fowl Being" || d.f === "Power");
  log(cardTitle(n) + " · Now" + (choice ? " · " + choice : ""));
}
function moLlama() {
  const herd = p.Active.filter((d) => has(d, "Mo Llama"));
  for (const d of herd) d.used = true;
  if (herd.length === 1) p.coin += 2;
  if (herd.length === 2 || herd.length === 3) {
    const n = herd.length - 1;
    credits(3 * n);
    p.step += 2 * n;
  }
  log("Mo’ Llama · " + herd.length + " symbols");
}
function mineMine() {
  // A hit remains visible in Discard even when its owner busts.
  const face = all(g.ps[g.first]).find((d) => d.c === "start")?.f;
  if (!face || face === "Blank") {
    g.compare += " · Start die missed. No red loss.";
    return;
  }
  const result = {
    "1 step": "4 steps",
    "1 credit": "4 credits",
    "2 coins": "8 money",
  }[face];
  if (!result) return;
  if (face === "1 step") p.step += 4;
  else if (face === "1 credit") credits(4);
  else p.coin += 8;
  g.compare += " · MINE! MINE! · " + result;
  requireRedLoss();
}
function canTrade(j) {
  const d = p.Active[j];
  return (
    g.guidedFowl &&
    d &&
    !d.used &&
    has(d, "Count Flapula") &&
    !hasImmediate(p) &&
    (p.state === "Abilities" ||
      (g.stage === "Compare" && comparePending() == null))
  );
}
function tradeChoices() {
  return p.Active.map((d, j) =>
    canTrade(j)
      ? btn(
          "Count Flapula" + (d.f === "Power" ? " · power" : "") + " · exchange",
          "chooseTrade(" + j + ")",
        )
      : "",
  ).join("");
}
function chooseTrade(j) {
  if (!canTrade(j)) return;
  popup(
    "<h2>Count Flapula</h2>" +
      note(
        "Choose the die to lose. You can gain a die costing up to three more, outside your purchases." +
          (p.Active[j].f === "Power"
            ? " This power costs one step at Move, if available."
            : ""),
      ) +
      zones
        .map((z) => {
          const choices = p[z]
            .map((d, k) =>
              d.c === "start"
                ? ""
                : btn(
                    d.c +
                      " · " +
                      cost(d.c) +
                      (z === "Active" ? " · " + d.f : ""),
                    "chooseReplacement(" + j + ",'" + z + "'," + k + ")",
                  ),
            )
            .join("");
          return choices ? "<h3>" + z + "</h3>" + row(choices) : "";
        })
        .join(""),
  );
}
function tradeColours(d) {
  return keys(g.stock).filter(
    (c) => (g.stock[c] || c === d.c) && cost(c) <= cost(d.c) + 3,
  );
}
function chooseReplacement(j, z, k) {
  if (!canTrade(j)) return;
  const lost = p[z][k];
  if (!lost || lost.c === "start") return;
  popup(
    "<h2>Lose " +
      lost.c +
      " · gain up to " +
      (cost(lost.c) + 3) +
      "</h2>" +
      note(
        "The new die goes into Discard. Close to cancel without losing anything.",
      ) +
      row(
        tradeColours(lost)
          .map((c) =>
            action(
              c + " · " + cost(c),
              "tradeDie(" + j + ",'" + z + "'," + k + ",'" + c + "')",
            ),
          )
          .join("") + btn("Back", "chooseTrade(" + j + ")"),
      ),
  );
}
function tradeDie(j, z, k, c) {
  if (!canTrade(j) || !zones.includes(z)) return;
  const d = p.Active[j],
    lost = p[z][k];
  if (!lost || lost.c === "start" || !tradeColours(lost).includes(c)) return;
  markPink(d, true);
  d.used = true;
  lose(z, k);
  gain(c);
  log("Count Flapula · " + lost.c + " for " + c);
}

// Only refill when Draw is exhausted. An unrelated die left in Draw
// prevents a grey-only draw from reaching into Discard.
function greyRollCount() {
  const drawn = p.Draw.filter(grey).length;
  return Math.min(
    2,
    drawn + (drawn === p.Draw.length ? p.Discard.filter(grey).length : 0),
  );
}
function greyMoney() {
  if (g.guidedFowl && p.greyCredits) credits(1);
  else p.coin++;
}
function pigeonPanel(j, d) {
  const reds = p.Active.filter((v) => v.c === "red").length;
  return (
    (!d.pigeonMoney
      ? action("Pigeoty · 3 money", "pigeon(" + j + ",false)")
      : "") +
    (!d.pigeonCredit && reds
      ? action(
          "Pigeoty · " + reds + (reds === 1 ? " credit" : " credits"),
          "pigeon(" + j + ",true)",
        )
      : "")
  );
}
function pigeon(j, takeCredit) {
  const d = p.Active[j];
  if (!d || d.used || !has(d, "Pigeoty-Wigeoty")) return;
  if (takeCredit) {
    const reds = p.Active.filter((v) => v.c === "red").length;
    if (d.pigeonCredit || !reds) return;
    credits(reds);
    d.pigeonCredit = true;
  } else {
    if (d.pigeonMoney) return;
    p.coin += 3;
    d.pigeonMoney = true;
  }
  d.used = !!(d.pigeonMoney && d.pigeonCredit);
  log("Pigeoty-Wigeoty · " + (takeCredit ? "credits" : "money"));
}
