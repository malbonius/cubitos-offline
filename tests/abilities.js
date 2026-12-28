() => {
  const previous = copy(g);
  const check = (v, msg) => {
    if (!v) throw Error(msg);
  };
  const face = (c, f = "Skill") => ({ c, f });
  function reset(preset = raceFour, n = 2) {
    g = undefined;
    count = n;
    preset();
    start();
    g.first = 0;
    select(0);
    for (const q of g.ps) q.Roll = [];
  }
  function compare() {
    g.ps.forEach((q) => (q.state = "Abilities"));
    select(0);
    for (const q of g.ps) lock();
  }
  reset();
  p.state = "Push";
  p.Active = [
    face("green", "Power"),
    face("dark", "1 step"),
    face("light", "1 coin"),
  ];
  addGreen(0);
  check(p.Active.length === 3, "power needs partner");
  act(() => addGreen(0, 1));
  check(
    p.Active.length === 1 && p.Roll.length === 2 && risk() && p.must,
    "pineapple pair",
  );
  undo();
  check(p.Active.length === 3 && !p.must, "undo green");
  reset();
  p.state = "Push";
  p.Active = [face("green", "Power")];
  addGreen(0);
  check(p.Roll.length === 1 && p.must && !risk(), "lone green");
  reset();
  p.Active = [
    face("brown"),
    face("white"),
    face("green"),
    face("dark", "1 step"),
    face("light", "1 coin"),
    face("purple"),
    face("start", "2 coins"),
  ];
  total();
  total();
  check(
    p.coin === 9 && p.step === 8 && !active("brown"),
    "cat, grey copy and Wikiwiki before loss",
  );
  reset();
  p.Active = [face("brown"), face("yellow", "Power")];
  use(p.Active[1]);
  beginMove();
  check(!active("brown") && !p.coin && p.step === 2, "declined Dapper");
  round();
  select(0);
  p.limit = 2;
  p.Roll = [die("light")];
  p.Draw = ["white", "brown", "dark", "light"].map(die);
  fill();
  check(
    drawCount(p) === 2 && p.Roll.length === 5 && p.greyFree,
    "Stinky Cheese draw",
  );
  round();
  select(0);
  check(!p.greyFree && drawCount(p) === 5, "exemption expires");
  reset();
  p.state = "Push";
  p.Draw = [die("light")];
  p.Discard = [die("dark")];
  p.risk = true;
  activateDie(face("orange", "Power"));
  chooseNow(0, true);
  const seed = g.seed;
  freeRoll(0);
  check(
    seed === g.seed && p.batch.length === 1 && p.Draw[0].c === "dark",
    "choose before roll and refill",
  );
  g.seed = 1;
  act(() => freeRoll(0));
  const after = JSON.stringify(g);
  check(
    !p.free &&
      !p.batch &&
      p.state === "Push" &&
      p.Active.length + p.Roll.length === 3,
    "Batter roll",
  );
  undo();
  act(() => freeRoll(0));
  check(JSON.stringify(g) === after, "bonus undo");
  reset();
  p.Active = [
    face("orange"),
    face("orange", "Power"),
    face("start", "1 credit"),
  ];
  total();
  beginMove();
  pay(1);
  endMove();
  check(!p.credit && beaverDue() === 2, "spent credit counts");
  payBeaver("Active", 2);
  done();
  gain("green", true);
  check(
    !p.bought.length && p.state === "Buy" && beaverDue() === 2,
    "loss gate and start die",
  );
  payBeaver("Active", 0);
  check(beaverDue() === 1, "two beavers");
  payBeaver("Draw", 0);
  check(!beaverDue(), "all losses paid");
  reset();
  activateDie(face("orange"));
  chooseNow(0, false);
  beginMove();
  p.id = "20,13";
  endMove();
  check(
    p.credit === 2 && beaverDue() === 1,
    "reward credit after skipping Now",
  );
  reset();
  p.credit = 4;
  activateDie(face("orange"));
  chooseNow(0, false);
  beginMove();
  endMove();
  check(!beaverDue(), "carried credits excluded");
  reset();
  p.Active = [face("orange")];
  p.fan = 1;
  fan(false);
  beginMove();
  endMove();
  check(!p.earnedCredit && !beaverDue(), "no credit from excluded fan");
  reset(raceFour, 3);
  p.Active = [face("red", "Power"), face("light", "1 coin")];
  p.Roll = [die("blue")];
  p.Discard = [die("orange")];
  g.ps[1].Active = [face("red")];
  compare();
  check(
    g.swordTotals.join() === "2,1,0" &&
      g.ps.map((q) => q.jacques).join() === "4,2,0",
    "independent Jacques totals",
  );
  pickJacques("Active", 0);
  check(!p.Active[0].picked, "reject red");
  pickJacques("Active", 1);
  pickJacques("Draw", 0);
  pickJacques("Roll", 0);
  finishJacques();
  check(p.jacques === 4, "partial selection");
  pickJacques("Discard", 0);
  g.seed = 1;
  act(() => finishJacques());
  const final = JSON.stringify(g);
  check(
    !p.jacques && g.swordTotals.join() === "2,1,0" && p.state === "Locked",
    "bonus comparison",
  );
  undo();
  check(all(p).filter((d) => d.picked).length === 4, "restore selections");
  act(() => finishJacques());
  check(JSON.stringify(g) === final, "repeat comparison roll");
  beginMove();
  check(g.stage === "Compare", "other runner still deciding");
  select(1);
  finishJacques(true);
  select(0);
  for (let j = 0; j < p.Active.length; j++)
    if (p.Active[j].now) chooseNow(j, false);
  beginMove();
  check(g.stage === "Move & buy", "move after decisions");
  reset(raceFour, 3);
  p.Active = [face("red")];
  g.ps[1].Active = [face("red")];
  compare();
  check(g.ps.map((q) => q.jacques).join() === "2,2,0", "ties against third");
  reset();
  p.Active = [face("red")];
  p.Draw = [die("orange"), die("light"), die("dark"), die("blue")];
  compare();
  pickJacques("Draw", 0);
  pickJacques("Draw", 1);
  let n = 0;
  do {
    g.seed = n++;
  } while (diceRandom() > 1);
  g.seed = n - 1;
  finishJacques();
  check(
    hasImmediate(p) && controls().includes("Batter Beaver"),
    "Jacques triggers Now",
  );
  chooseNow(1, true);
  freeRoll(0);
  freeRoll(0);
  check(!hasImmediate(p) && g.swordTotals.join() === "1,0", "chained Now");
  reset(raceThree);
  check(
    g.track === 5 &&
      g.set.red === "Supah General" &&
      g.set.purple === "Cubeasaurus",
    "Race 3 preset",
  );
  p.Active = [face("green"), face("yellow", "Power"), face("brown")];
  p.state = "Push";
  p.Roll = [die("light")];
  g.seed = 1;
  toss();
  check(p.state === "Bust?" && !p.wizard && !p.leder, "bonuses held");
  keepRolling();
  check(
    !active("green") &&
      p.state === "Push" &&
      risk() &&
      p.wizard === 1 &&
      p.leder === 1,
    "save a push",
  );
  wizardBonus(true);
  lederBonus(true);
  freeRoll(0);
  check(p.credit === 1 && !p.free && p.state === "Push", "push bonuses");
  beginMove();
  check(!active("brown"), "Wizard returned");
  reset(raceThree);
  p.Active = [
    face("yellow", "Power"),
    face("yellow"),
    face("purple"),
    face("brown"),
    face("blue", "Power"),
  ];
  p.fan = 2;
  total();
  check(
    p.step === 5 &&
      p.hand === 1 &&
      p.credit === 0 &&
      p.fan === 3 &&
      p.coin === 3 &&
      !active("purple") &&
      !p.Active.some(pendingRun),
    "Leder and Llama",
  );
  reset(raceThree);
  p.state = "Push";
  activateDie(face("purple"));
  const stock = g.stock.red;
  borrowDie(0, "purple", "Skill");
  check(p.Active[0].now, "cannot borrow purple");
  borrowDie(0, "red", "Power");
  check(p.Active[1].borrowed && g.stock.red === stock - 1, "temporary die");
  bust();
  check(
    p.Discard.some((d) => d.borrowed),
    "temporary after bust",
  );
  beginMove();
  endMove();
  done();
  check(g.stock.red === stock - 1, "wait for last hand");
  endMove();
  done();
  check(
    g.stock.red === stock && !g.ps.some((q) => all(q).some((d) => d.borrowed)),
    "round end return",
  );
  reset(raceThree);
  p.Active = [face("white")];
  fatCat(0, "coin");
  fatCat(0, "coin");
  fatCat(0, "dark");
  check(
    p.coin === 1 &&
      p.step === 3 &&
      p.Discard[0].c === "dark" &&
      !p.bought.length,
    "Fat Cat gain",
  );
  p.Active = [face("white")];
  g.stock.light = g.stock.dark = 0;
  fatCat(0, "none");
  check(p.step === 6, "empty trays");
  reset(raceThree);
  p.Active = [face("light", "1 coin"), face("orange"), face("start", "1 step")];
  bench(1, "Active", 2);
  check(p.Active.length === 3, "Benchwarmer start die");
  bench(1, "Active", 0);
  check(
    p.Active.length === 1 && p.Active[0].c === "start",
    "Benchwarmer indices",
  );
  reset(raceThree);
  p.Active = [face("red")];
  g.ps[1].Active = [face("red")];
  compare();
  check(!g.ps.some((q) => q.general) && active("red"), "no tiebreak");
  reset(raceThree);
  p.Active = [face("red"), face("red", "Power")];
  p.fan = 4;
  compare();
  generalReward(true);
  check(p.step === 4 && p.returnRed && g.swordTotals[0] === 2, "general steps");
  returnGeneral("Active", 1);
  check(
    !p.returnRed && swords(p) === 1 && g.swordTotals[0] === 2,
    "general loss",
  );
  reset(raceThree);
  p.Active = [face("red")];
  compare();
  generalReward(false);
  check(!active("red") && !p.step, "declining still loses red");
  reset(raceThree);
  p.state = "Push";
  g.set.orange = "Batter Beaver";
  activateDie(face("purple"));
  borrowDie(0, "orange", "Power");
  check(hasImmediate(p), "borrowed Now");
  chooseNow(1, false);
  beginMove();
  check(!active("purple"), "declined Cubasaurus");
  reset();
  delete g.newGuides;
  p.Active = [face("brown"), face("yellow", "Power")];
  total();
  beginMove();
  check(!p.greyNext && active("brown"), "legacy round");
  round();
  check(g.newGuides, "next round enables guidance");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Race 3 and 4 abilities passed";
};
