() => {
  const saved = copy(g);
  function ok(value, msg) {
    if (!value) throw Error(msg);
  }
  const face = (c, f = "Skill") => ({ c, f });
  function reset(n = 3) {
    g = undefined;
    count = n;
    victory(0);
    start();
    g.first = 0;
    g.seed = 7;
    select(0);
    for (const q of g.ps) {
      for (const z of zones) q[z] = [];
      q.state = "Push";
    }
  }
  function run() {
    g.stage = "Run";
    for (const q of g.ps) q.state = "Abilities";
    select(g.first);
  }
  function compare() {
    run();
    for (const q of g.ps) lock();
    ok(g.stage === "Compare", "locked");
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  reset();
  ok(
    vals(g.set).every((n) => newCard(n) || guided(n)),
    "market coverage",
  );
  p.Draw = [die("light")];
  p.Discard = [die("dark"), die("light")];
  activateDie(face("orange"));
  activateDie(face("aqua"));
  ok(beaverRolls() === 1, "start is not reward");
  useCultNow(1);
  ok(featherTargets().length === 2 && hasImmediate(p), "Feathers exits");
  walk(["8,1"]);
  ok(p.id === "S" && p.instant === 1, "no water");
  act(() => walk(["9,1"]));
  ok(
    p.credit === 2 && !p.instant && !p.feather && beaverRolls() === 3,
    "reward before beaver",
  );
  undo();
  ok(p.id === "S" && !p.credit && p.feather, "undo feather move");
  walk(["9,1"]);
  useCultNow(0);
  ok(p.free === 3, "3 dice");
  freeRoll(0);
  freeRoll(0);
  ok(p.free === 1 && p.batch.length === 2 && p.Draw.length === 1, "refill");
  const seed = g.seed;
  act(() => freeRoll(0));
  const after = JSON.stringify(g);
  undo();
  ok(g.seed === seed && p.batch.length === 2, "restore batch");
  freeRoll(0);
  ok(JSON.stringify(g) === after, "same dice");
  run();
  use(p.Active[1]);
  ok(p.coin === 3, "Feathers Run independent");
  beginMove();
  endMove();
  ok(p.credit === 4, "second reward");
  reset();
  activateDie(face("aqua"));
  useCultNow(0);
  walk(["7,1"]);
  ok(earlyReward() && p.pending === "lose" && hasImmediate(p), "early loss");
  ready();
  ok(p.state === "Push", "loss blocks pass");
  resolveChoice();
  ok(!hasImmediate(p), "decline loss");
  reset();
  place("0,4");
  activateDie(face("aqua"));
  useCultNow(0);
  walk(["0,5"]);
  ok(p.pending === "lose" && p.rewards.length === 2, "triple pending");
  for (let j = 0; j < 3; j++) resolveChoice();
  ok(!earlyReward(), "all resolved");
  reset();
  place("7,11");
  activateDie(face("aqua"));
  useCultNow(0);
  walk(["8,11"]);
  ok(!p.pending, "no instant pit");
  beginMove();
  endMove();
  ok(p.pending === "pit", "pit at move end");
  reset();
  place("8,15");
  activateDie(face("aqua"));
  useCultNow(0);
  walk(["F"]);
  ok(
    finishedRace(p) && !p.feather && g.stage === "Roll",
    "early finish still plays round",
  );
  reset();
  p.Roll = [die("light")];
  p.Draw = [die("light"), die("light")];
  activateDie(face("green", "Power"));
  activateDie(face("brown"));
  activateDie(face("green"));
  ok(!canProtect(0), "resolve Now first");
  useCultNow(1);
  freeRoll(0);
  ok(!p.Active[1].used && canProtect(0), "Pup can be copied");
  const prior = g.seed;
  act(() => protectNext(0, 1));
  ok(p.protectedNext && p.Active[1].now && hasImmediate(p), "queued repeat");
  toss();
  ok(g.seed === prior && p.protectedNext, "cannot roll mid-repeat");
  undo();
  ok(!p.protectedNext && !p.Active[0].used, "undo power");
  protectNext(0, 1);
  useCultNow(1);
  freeRoll(0);
  ok(
    p.protectedNext && !p.free && !p.Active[1].used,
    "free roll preserves protection",
  );
  protectNext(2);
  ok(!p.Active[2].used, "cannot stack");
  p.Roll = [die("light")];
  g.seed = 1;
  toss();
  ok(
    p.state === "Push" && !p.protectedNext && p.Roll.length === 1 && risk(),
    "protected miss",
  );
  g.seed = 1;
  toss();
  ok(p.state === "Bust?", "next push unsafe");
  reset();
  p.Roll = [die("light")];
  activateDie(face("green", "Power"));
  protectNext(0);
  ok(p.protectedNext, "power without other Now");
  reset();
  activateDie(face("green", "Power"));
  activateDie(face("brown"));
  chooseNow(1, false);
  p.Draw = [die("light")];
  protectNext(0, 1);
  useCultNow(1);
  g.seed = 1;
  freeRoll(0);
  ok(p.Roll.length === 1 && p.protectedNext, "repeat creates first miss");
  reset();
  p.Roll = [die("light")];
  activateDie(face("green", "Power"));
  activateDie(face("pink", "Power"));
  useFowlNow(1);
  protectNext(0, 1);
  useFowlNow(1, "8,1");
  ok(
    p.pinkCost === 1 && p.id === "8,1" && p.credit === 4,
    "copied Water Lover no double charge",
  );
  reset();
  p.Roll = [die("dark")];
  activateDie(face("green", "Power"));
  activateDie(face("aqua"));
  useCultNow(1);
  walk(["9,1"]);
  protectNext(0, 1);
  useCultNow(1);
  walk(["9,2"]);
  ok(
    p.id === "9,2" && p.credit === 2 && p.protectedNext,
    "repeated Feathers moves",
  );
  reset();
  run();
  p.Active = [
    face("purple"),
    face("white"),
    face("yellow", "Power"),
    face("purple"),
    face("white"),
    face("blue"),
    face("light", "1 coin"),
    face("start", "1 step"),
  ];
  useScrappy(0, true);
  ok(!p.Active[0].used && !p.step, "no token");
  total();
  ok(
    p.hand === 1 && p.step === 2 && p.coin === 5,
    "Mucheesem, colour and money",
  );
  useScrappy(0, true);
  useScrappy(0, true);
  useScrappy(1);
  useScrappy(3);
  ok(p.step === 12 && !p.hand, "six plus one plus three");
  p.hand = 2;
  g.stock.blue = 0;
  useScrappy(4, true, "blue");
  ok(p.hand === 2 && !p.Active[4].used, "empty tray");
  useScrappy(4, true, "red");
  ok(p.hand === 1 && p.Discard[0].c === "red" && !p.bought.length, "free gain");
  beginMove();
  endMove();
  p.coin = cost("red");
  gain("red", true);
  ok(p.bought.length === 1 && p.Discard.length === 2, "same colour bought");
  round();
  ok(g.ps[0].limit === 10, "only unspent token next draw");
  reset();
  run();
  p.Active = [face("brown"), face("brown"), face("brown", "3 coins")];
  use(p.Active[0]);
  beginMove();
  endMove();
  p.coin = 30;
  gain("blue", true);
  ok(smartPups().length === 2, "one buy no loss");
  const stock = g.stock.brown;
  act(() => gain("pink", true));
  ok(
    g.stock.brown === stock + 2 &&
      p.Active.length === 1 &&
      p.Active[0].f === "3 coins",
    "all symbols returned",
  );
  undo();
  ok(
    smartPups().length === 2 &&
      p.bought.length === 1 &&
      g.stock.brown === stock,
    "undo purchase",
  );
  reset();
  g.first = 2;
  g.ps[0].Active = [
    face("red", "Power"),
    face("aqua"),
    face("start", "1 step"),
  ];
  g.ps[1].Draw = [die("light")];
  g.ps[2].Active = [face("red"), face("purple")];
  compare();
  ok(
    i === 2 && g.swordTotals.join() === "1,0,1" && comparePending() === 2,
    "clockwise tie",
  );
  chooseDonor(2);
  ok(!p.hand, "cannot target self");
  chooseDonor(0);
  ok(
    i === 0 &&
      g.ps[2].hand === 1 &&
      g.ps[2].credit === 3 &&
      comparePending() === 0,
    "donor chosen",
  );
  beginMove();
  ok(g.stage === "Compare", "transfer blocks movement");
  giveToWinner("Active", 2);
  ok(g.takeThat, "start exempt");
  total();
  ok(p.coin === 3, "use before giving");
  const supply = g.stock.aqua;
  act(() => giveToWinner("Active", 1));
  ok(
    i === 2 &&
      !g.takeThat &&
      !active("red") &&
      g.stock.aqua === supply &&
      p.Discard[0].used &&
      g.ps[0].coin === 3 &&
      !p.bought.length,
    "gift without purchase",
  );
  undo();
  ok(i === 0 && p.Active[1].used && g.ps[2].hand === 1, "restore donor");
  giveToWinner("Active", 0);
  ok(
    p.returnRed && g.swordTotals[0] === 1 && p.Discard[0].c === "red",
    "frozen totals",
  );
  returnRedDie("Discard", 0);
  useScrappy(1, true);
  ok(
    !p.hand && p.step === 6 && active("red"),
    "use comparison token and keep red",
  );
  reset(2);
  p.Active = [face("red")];
  g.ps[1].Draw = [die("light")];
  compare();
  chooseDonor(null);
  ok(
    !p.hand && !p.credit && !active("red") && !g.takeThat,
    "declined but compulsory loss",
  );
  reset(2);
  p.Active = [face("red")];
  g.ps[1].Roll = [die("start")];
  compare();
  chooseDonor();
  ok(!g.takeThat && p.hand === 1, "no legal donor");
  reset();
  compare();
  ok(!g.takeThat && comparePending() == null, "no swords");
  for (const z of zones) {
    reset(2);
    p.Active = [face("red")];
    g.ps[1][z] = [die("dark")];
    compare();
    chooseDonor(1);
    giveToWinner(z, 0);
    ok(p.Discard[0]?.c === "dark" && !g.ps[1][z].length, "transfer from " + z);
  }
  reset();
  delete g.guidedCult;
  activateDie(face("aqua"));
  ok(!hasImmediate(p) && !newCard("Take That"), "legacy round");
  round();
  ok(g.guidedCult && newCard("Take That"), "new round");
  g = saved;
  defaults();
  historyList = [];
  render();
  return "Cult of the New, immediate rewards, protected repeats, tokens and Take That! passed";
};
