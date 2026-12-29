// The previous release left these decisions to the table. Start tracking
// them only on a fresh round, never part-way through an imported round.
function newCard(n) {
  return (
    (g.guidedWhatevs &&
      (whatevsCards.includes(n) || justiceCards.includes(n))) ||
    (g.guidedNow && doItCards.includes(n)) ||
    (g.guidedCult && cultCards.includes(n)) ||
    (g.guidedFowl && fowlGuided(n)) ||
    (g.newGuides && (thirdSet.includes(n) || fourthSet.includes(n))) ||
    (g.guidedFive && fifthSet.includes(n)) ||
    (g.guidedSix && sixthSet.includes(n)) ||
    (g.guidedSeven && seventhSet.includes(n))
  );
}
function zoneChoices(filter, fn, prefix = "", sources = zones) {
  return sources
    .map((z) => {
      const choices = decisionMap(
        p[z],
        (d, j) =>
          filter(d)
            ? db(
                d,
                z,
                j,
                "act(()=>" + fn + "(" + prefix + "'" + z + "'," + j + "))",
              )
            : "",
        z,
      ).join("");
      return choices ? "<h3>" + z + "</h3>" + row(choices) : "";
    })
    .join("");
}
function nowFace(d) {
  return (
    benjaminNow(d) ||
    instantFace(d) ||
    cultNow(d) ||
    fowlNow(d) ||
    has(d, "Dugout") ||
    (g.guidedSeven && (has(d, "Muggles") || has(d, "Pinch Eater"))) ||
    (g.guidedSix && (has(d, "Stogie") || has(d, "Fast Cat"))) ||
    (g.newGuides && (has(d, "Batter Beaver") || has(d, "Cubeasaurus")))
  );
}
function activateDie(d, grouped = false) {
  p.Active.push(d);
  if (
    g.guidedWhatevs &&
    has(d, peggyKey) &&
    ["Run", "Compare"].includes(g.stage)
  )
    p.peggyOwed = (p.peggyOwed || 0) + 1;
  if (!grouped && d.c === "red") queueResponses("Much Munch");
  if (!grouped && has(d, "The Cheese Stands Alone")) forceCheese(1);
  if (nowFace(d)) d.now = true;
  if (p.Active.length >= 3) p.risk = true;
}
function rollBonus(dice, name) {
  rollGroup(dice);
  log(name + " · " + dice.map((d) => d.c + " " + d.f).join(", "));
}
function startFree(name, n) {
  p.freeName = name;
  p.freeGreys = false;
  p.free = Math.min(n, p.Draw.length + p.Discard.length);
  refill();
}
function chooseNow(j, take) {
  const d = p.Active[j];
  if (
    !d?.now ||
    p.free ||
    p.instant ||
    p.pending ||
    (take &&
      (benjaminNow(d) ||
        instantFace(d) ||
        cultNow(d) ||
        has(d, "Pinch Eater") ||
        fowlNow(d)))
  )
    return;
  finishNow(d, take);
  const n = g.set[d.c];
  if (take && n === "Stogie") rollBonus(takeGroup(stogieZones, stogieDie), n);
  else if (take) startFree(n, n === "Dugout" ? 3 : 2);
  else log("Skipped " + n);
}
// Choose the whole group before revealing results. Draw must run out
// before selecting the remaining dice from the previous discard pile.
function freeRoll(j) {
  if (!p.free || !p.Draw[j] || (p.freeGreys && !grey(p.Draw[j]))) return;
  (p.batch ??= []).push(p.Draw.splice(j, 1)[0]);
  p.free--;
  if (p.free) return refill();
  const dice = p.batch;
  delete p.batch;
  p.freeGreys = false;
  rollBonus(dice, p.freeName || "Dugout");
}
function hasImmediate(q) {
  return (
    q.instant > 0 ||
    q.Active.some((d) => vantDue(d, q)) ||
    q.Active.some(responding) ||
    q.feather ||
    (q.pending && q.state !== "Buy") ||
    q.punk ||
    q.chilly ||
    q.free ||
    q.Active.some((d) => d.now) ||
    q.wizard ||
    q.leder
  );
}
function immediatePanel() {
  if (p.feather) return featherPanel();
  if (p.instant) return immediateSteps();
  if (earlyReward())
    return "<h3>Feathers McDoo · immediate reward</h3>" + rewardPanel();
  if (p.punk) return punkPanel();
  if (p.free && p.Draw.length)
    return (
      "<h3>" +
      (p.freeName || "Dugout") +
      " · choose " +
      p.free +
      " more</h3>" +
      note("Free roll · no bust risk") +
      (p.freeGreys
        ? note("Grey dice only") +
          row(
            decisionMap(
              p.Draw,
              (d, j) =>
                grey(d) ? db(d, "Draw", j, "act(()=>freeRoll(" + j + "))") : "",
              "Draw",
            ).join(""),
          )
        : tray("Draw", (d, j) => "act(()=>freeRoll(" + j + "))")) +
      (p.batch?.length
        ? note("Selected · " + p.batch.map((d) => d.c).join(", "))
        : "")
    );
  const now = decisionMap(p.Active, (d, j) => {
    if (!d.now) return "";
    if (instantFace(d))
      return d.c === "white" ? pinchPanel(j) : cheeseNowPanel(j);
    if (cultNow(d)) return cultNowPanel(j);
    if (fowlNow(d)) return fowlNowPanel(j);
    if (has(d, "Pinch Eater") || benjaminNow(d)) return pinchPanel(j);
    if (has(d, "Stogie")) return stogiePanel(j);
    const cube = has(d, "Cubeasaurus");
    const name = cube ? "Cubasaurus" : g.set[d.c];
    const available = Math.min(
      name === "Dugout" ? 3 : 2,
      p.Draw.length + p.Discard.length,
    );
    return (
      "<h3>" +
      name +
      "</h3>" +
      row(
        (cube
          ? btn("Borrow a die", "chooseBorrow(" + j + ")", "go")
          : action(
              available ? "Free rolls · " + available : "No dice available",
              "chooseNow(" + j + ",true)",
              "go",
              !p.Draw.length && !p.Discard.length,
            )) + action("Skip", "chooseNow(" + j + ",false)"),
      )
    );
  }).join("");
  const responses = responsePanel() + vantPanel();
  if (now || responses) return now + responses;
  if (p.chilly) return chillyPanel();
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
// A comparison benefit is optional. Its specified loss is compulsory (pp. 9, 13).
// Save the start face now so switching hands or resuming cannot change the offer.
function offerRedReward() {
  const name = g.set.red;
  if (name === "Punch Guy" || name === "Mr Soldier") p.redOffer = true;
  if (g.guidedFowl && name === "Mine Mine") {
    const face = all(g.ps[g.first]).find((d) => d.c === "start")?.f;
    if (!face || face === "Blank")
      g.compare += " · Start die missed. No red loss.";
    else p.redOffer = face;
  }
}
function redRewardLabel() {
  if (g.set.red === "Punch Guy")
    return "White and green dice are free next draw";
  if (g.set.red === "Mr Soldier") return "3 credits and 2 steps";
  return { "1 step": "4 steps", "1 credit": "4 credits", "2 coins": "8 money" }[
    p.redOffer
  ];
}
function resolveRedOffer(take) {
  if (!p.redOffer || g.stage !== "Compare") return;
  const label = redRewardLabel();
  if (take) {
    if (g.set.red === "Punch Guy") p.punchNext = true;
    else if (g.set.red === "Mr Soldier") {
      credits(3);
      p.step += 2;
    } else if (p.redOffer === "1 step") p.step += 4;
    else if (p.redOffer === "1 credit") credits(4);
    else if (p.redOffer === "2 coins") p.coin += 8;
  }
  delete p.redOffer;
  const result =
    cardTitle(g.set.red) + " · " + (take ? label : "declined reward");
  g.compare += " · " + result;
  log(result);
  requireRedLoss();
}
function redOfferPanel() {
  return (
    "<h3>" +
    cardTitle(g.set.red) +
    "</h3>" +
    note("Return one red die from any zone even if you decline the reward.") +
    row(
      action(redRewardLabel(), "resolveRedOffer(true)", "go") +
        action("Decline reward", "resolveRedOffer(false)"),
    )
  );
}
// Choose a red die from any zone when more than one is available.
// A temporary red is eligible. Removing it here also settles its later return.
function requireRedLoss() {
  const count = all(p).filter((d) => d.c === "red").length;
  p.returnRed = count > 0;
  if (count === 1) {
    const z = zones.find((z) => p[z].some((d) => d.c === "red"));
    returnRedDie(
      z,
      p[z].findIndex((d) => d.c === "red"),
    );
  }
}
function returnRedDie(z, j) {
  if (!p.returnRed || p[z][j]?.c !== "red") return;
  p.returnRed = false;
  lose(z, j);
}
function comparePending() {
  if (g.takeThat) return takeActor();
  return (
    order().find((j) => {
      const q = g.ps[j];
      return (
        q.bandito ||
        q.crabby ||
        q.jacques ||
        q.general ||
        q.redOffer ||
        q.returnRed ||
        hasImmediate(q)
      );
    }) ?? order().find((j) => peggyDue(g.ps[j]))
  );
}
function comparePanel() {
  const now = immediatePanel();
  if (now) return now;
  if (g.takeThat) return takePanel();
  if (p.bandito) return banditoPanel();
  if (p.jacques) return jacquesPanel();
  if (p.crabby) return crabbyPanel();
  if (p.redOffer) return redOfferPanel();
  if (p.returnRed)
    return (
      "<h3>" +
      cardTitle(g.set.red) +
      " · return one red die</h3>" +
      zoneChoices((d) => d.c === "red", "returnRedDie")
    );
  if (p.general) return generalPanel();
  const next = comparePending();
  if (next === i && peggyDue(p)) return "";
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
  const oranges = g.guidedFive
    ? p.Active.filter((d) => has(d, "Mr Bats") && !d.used)
    : [];
  return (
    (g.guidedFowl ? tradeChoices() : "") +
    peggyPanel() +
    scrappyChoices() +
    sevenChoices() +
    decisionMap(p.Active, (d, j) => {
      if (d.used) return "";
      if (oranges[0] === d) return batsPanel(j, oranges.length);
      if (has(d, "Fat Cat")) return catPanel(j, d);
      if (has(d, "Benchwarmer"))
        return btn("Benchwarmer", "benchPanel(" + j + ")");
      return "";
    }).join("")
  );
}
function guidedFace(d) {
  return guided(g.set[d.c]) && (!has(d, "Ledercheesen") || d.f === "Power");
}
function individualRun() {
  return row(
    decisionMap(p.Active, (d, j) =>
      !d.used && skill(d) && guidedFace(d)
        ? g.guidedFowl && has(d, "Pigeoty-Wigeoty")
          ? pigeonPanel(j, d)
          : has(d, "Dope Cat")
            ? catChoices(j, d)
            : g.guidedFive && has(d, "You Bet Jurrasican")
              ? btn(
                  "You Bet Jurassican · choose steps",
                  "chooseJurassican(" + j + ")",
                )
              : action(
                  "Use " +
                    cardTitle(g.set[d.c]) +
                    ((has(d, "Bad Cheese") || has(d, "The Babe")) &&
                    d.f === "Power"
                      ? " · power"
                      : ""),
                  "use(p.Active[" + j + "])",
                )
        : "",
    ).join(""),
  );
}
function pendingRun(d, index, dice = p.Active) {
  if (g.guidedFowl && has(d, "Pigeoty-Wigeoty"))
    return (
      !d.used &&
      (!d.pigeonMoney || (!d.pigeonCredit && dice.some((v) => v.c === "red")))
    );
  if (has(d, "Dope Cat"))
    return (
      !d.used &&
      dice.some(
        (v) =>
          (v.c === "brown" && !d.catBrown) || (v.c === "green" && !d.catGreen),
      )
    );
  return (
    !d.used &&
    skill(d) &&
    (scrappy(d) ||
      guidedFace(d) ||
      (g.guidedFowl && has(d, "Count Flapula")) ||
      (g.guidedFive && has(d, "Mr Bats")) ||
      ["Cat Tastrophy", "The Big Cheese", "Reliever Beaver"].includes(
        g.set[d.c],
      ) ||
      (g.newGuides && (has(d, "Fat Cat") || has(d, "Benchwarmer"))))
  );
}
function takeRun(d) {
  const n = g.set[d.c];
  if (!g.newGuides) return false;
  if (runSeven(d)) return true;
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
// These dice return even if the player declines the corresponding bonus.
function mustReturn(d) {
  return (
    skill(d) &&
    ((g.guidedFowl && has(d, "Fluffy")) ||
      (g.guidedSeven && has(d, "Muggles")) ||
      [
        "Dapper Doggie",
        "Captain Bark",
        "Wizard",
        "Cubeasaurus",
        "Rich Dog",
        "Mr Dog",
        "Dr Livingstone",
      ].includes(g.set[d.c]) ||
      (d.f === "Power" && ["Bad Cheese", "The Babe"].includes(g.set[d.c])))
  );
}
function returnAtLock(d) {
  if (!mustReturn(d)) return false;
  const n = g.set[d.c];
  if (["Mr Dog", "The Babe"].includes(n)) return !g.guidedSix;
  if (["Dr Livingstone", "Bad Cheese"].includes(n)) return !g.guidedFive;
  return n === "Rich Dog" && !g.newGuides;
}
function cleanupRun() {
  const previous = i;
  for (const j of order()) {
    select(j);
    for (const d of [...p.Active]) {
      if (!skill(d)) use(d);
      else if (mustReturn(d)) lose("Active", p.Active.indexOf(d));
    }
  }
  select(previous);
}

function cardTitle(n) {
  return (
    {
      "Chilly Mc Chillster": "Chilly McChillster",
      "Mo Llama": "Mo’ Llama",
      "Mine Mine": "MINE! MINE!",
      "This Is ABeaver": "This Is a Beaver",
      "Brenjamin The Pineapple": "Benjamin the Pineapple",
      "Pi NOWple": "PiNOWple",
      "Cat Now": "Cat Now!",
      "Take That": "Take That!",
      "One Two Munch": "One-Two-Munch",
      "Shama Llama Ding Dong": "Shama-Llama-Ding-Dong",
      "Birdy McBirdface": "The Honorable Birdy McBirdface",
      "Feathers McDoo": "The Honorable Feathers McDoo",
      "Pigeoty-Wigeoty": "The Honorable Pigeoty-Wigeoty",
      "Mr Dog": "Mr. Dog",
      "Mr Soldier": "Mr. Soldier",
      "Mr Bats": "Mr. Bats",
      "Dr Livingstone": "Dr. Livingstone",
      "You Bet Jurrasican": "You Bet Jurassican",
      "Up To11": "Up to 11",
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
  const names = [
    ...new Set(
      p.Active.filter((d) => mustReturn(d) && !returnAtLock(d)).map(
        (d) =>
          cardTitle(g.set[d.c]) +
          (["yellow", "orange"].includes(d.c) ? " power" : ""),
      ),
    ),
  ];
  if (!names.length) return "";
  return note(
    "Return before moving · " +
      names.join(", ") +
      ". These dice go back even if you skip their effects.",
  );
}
