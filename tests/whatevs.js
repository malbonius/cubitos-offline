() => {
  const saved = copy(g);
  function ok(a, m) {
    if (!a) throw Error(m);
  }
  function reset(aqua = "Decision Pigeon") {
    g = undefined;
    count = 3;
    victory(3);
    start();
    g.first = 0;
    g.seed = 1;
    select(0);
    g.set.aqua = aqua;
    for (const q of g.ps) {
      for (const z of zones) q[z] = [];
      q.state = "Push";
    }
  }
  function add(c, f = "Skill") {
    const d = { c, f };
    activateDie(d);
    return d;
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  function run() {
    ready();
    ready();
    ready();
    ok(g.stage === "Run", "run");
  }
  function compare() {
    lock();
    lock();
    lock();
    ok(g.stage === "Compare", "compare");
  }
  reset();
  const coverage = keys(cards).filter(
    (n) =>
      newCard(n) || initial.includes(n) || secondSet.includes(n) || guided(n),
  );
  ok(coverage.length === 86, "86 card labels");
  for (const [name, idx, market] of victoryTours)
    ok(
      market.every((n) => coverage.includes(n)),
      name,
    );
  // Independent sides from the Pits and Perils scan, start towards finish.
  const boundaries = [
    ["7,4 8,3 9,3", "7,5 8,4 9,4"],
    ["7,6 8,6 9,7", "7,7 8,7 9,8"],
    ["7,10 8,9 8,10 9,9", "7,11 8,11 9,10 9,11"],
    ["6,11 7,12 7,13", "5,11 5,12 6,12"],
    ["4,10 5,10", "4,9 5,9"],
    ["4,7 5,6 5,7", "4,5 4,6 5,5"],
    ["4,4 5,4", "4,3 5,3"],
    ["4,0 4,1 4,2", "3,0 3,1 3,2"],
    ["0,0 1,1 1,2 2,2", "0,1 0,2 1,3 2,3"],
    ["0,4 1,4 2,3", "0,5 1,5 2,4"],
    ["0,8 1,8 2,7", "0,9 1,9 2,8"],
    ["0,10 1,11 2,11", "0,11 1,12 2,12"],
    ["0,14 1,15 2,14", "0,15 1,16 2,15 3,15"],
    ["2,16 2,17 3,15 3,16", "3,17 4,15 4,16"],
    ["5,16 5,17", "6,15 6,16 6,17"],
  ];
  for (const id of keys(board().grid)) {
    const expected = new Set(
      boundaries
        .flat()
        .map((s) => s.split(" "))
        .filter((s) => s.includes(id))
        .flat(),
    );
    expected.delete(id);
    const actual = pigeonExits(board(), id);
    ok(
      expected.size === actual.size &&
        [...expected].every((k) => actual.has(k)),
      "line choices " + id,
    );
  }
  for (const [m, n] of [
    [pitsPerils, 15],
    [islandHopper, 9],
    [aheadCurve, 9],
    [testingWaters, 10],
    [stillWaters, 10],
    [rightMap, 8],
  ]) {
    ok(redLineSides(m).size === n, "line count");
    for (const from of keys(m.grid))
      for (const [to, line] of pigeonExits(m, from)) {
        ok(
          m.band(from) === m.band(to) &&
            [line, line - 1].includes(m.band(to)) &&
            from !== to,
          "side " + from + " " + to,
        );
        ok(pigeonExits(m, to).has(from) && !["S", "F"].includes(to), "reverse");
      }
  }
  ok(
    pigeonExits(islandHopper, "0,3").has("2,1") &&
      !pigeonExits(islandHopper, "0,3").has("4,0"),
    "island edge",
  );
  reset();
  add("green");
  ok(!hasImmediate(p), "ordinary Benjamin");
  add("green", "Power");
  p.Roll = [die("start"), die("white"), die("dark")];
  pushGreen(1);
  pinch(1, 0, "1 step");
  pinch(1, 1, "Skill");
  pinch(1, 2, "Power");
  ok(p.Roll.length === 3 && p.Active[1].now, "only valid grey faces");
  pinch(1, 2, "1 step");
  ok(
    !hasImmediate(p) && risk() && p.Active[2].c === "dark",
    "power activates grey",
  );
  act(() => pushGreen(1));
  ok(
    p.must && risk() && p.Active.length === 2 && p.Roll.at(-1).c === "green",
    "risk retained",
  );
  ready();
  ok(p.state === "Push", "must push");
  undo();
  ok(!p.must && p.Active[1].f === "Power", "undo commitment");
  reset();
  add("green", "Power");
  chooseNow(0, false);
  pushGreen(0);
  g.seed = 0;
  toss();
  ok(
    p.Active[0].now && p.Active[0].f === "Power" && !p.must,
    "repeat green power after reroll",
  );
  reset();
  add("pink", "Power");
  p.state = "Draw";
  p.Roll = [die("white")];
  toss();
  ok(!hasImmediate(p), "no initial trigger");
  g.seed = 1;
  toss();
  ok(vantDue(p.Active[0]), "safe miss before risk");
  skipVant(0);
  ok(!p.pinkCost && !hasImmediate(p), "skip no charge");
  g.seed = 1;
  toss();
  pinch(0, 0, "Skill");
  ok(p.pinkCost === 1 && active("white"), "set white after safe push");
  p.Roll = [die("dark")];
  g.seed = 1;
  toss();
  pinch(0, 0, "1 step");
  ok(
    p.pinkCost === 1 && p.Active.length === 3,
    "repeat same power once per push",
  );
  p.Roll = [die("light")];
  g.seed = 1;
  toss();
  ok(p.state === "Bust?" && !hasImmediate(p), "no bust bonus");
  reset();
  add("pink", "Power");
  p.Roll = [die("pink"), die("light")];
  g.seed = 8;
  toss();
  ok(
    p.Active.length === 2 && vantDue(p.Active[0]) && !vantDue(p.Active[1]),
    "new pink waits",
  );
  p.Roll.unshift(die("blue"));
  pinch(0, 0, "Skill");
  ok(!p.pinkCost, "no blue");
  pinch(0, 1, "Blank");
  ok(!hasImmediate(p) && p.Active[2].f === "Blank", "active blank");
  reset();
  add("pink");
  add("pink", "Power");
  p.Roll = [die("dark")];
  toss();
  pinch(0, 0, "1 step");
  ok(!hasImmediate(p) && !p.pinkCost && !p.Active[1].vant, "no targets left");
  reset();
  add("pink");
  add("yellow");
  p.Roll = [die("white")];
  toss();
  ok(p.instant === 1 && vantDue(p.Active[0]), "cheese plus Vant");
  walk(["9,1"]);
  pinch(0, 0, "Skill");
  ok(!p.credit && p.Active.length === 3, "immediate step no reward");
  reset();
  add("brown");
  g.seed = 7;
  useFowlNow(0, "pink");
  ok(!hasImmediate(p) && active("pink"), "Fluffy free roll not push");
  p.Roll = [die("white")];
  g.seed = 1;
  toss();
  pinch(1, 0, "Skill");
  add("white");
  borrowCow("green", "Power");
  ok(p.Active.at(-1).borrowed && hasImmediate(p), "temporary Benjamin");
  chooseNow(p.Active.length - 1, false);
  run();
  compare();
  beginMove();
  ok(
    !active("brown") && p.Active.at(-1).borrowed,
    "Fluffy returned before Move",
  );
  reset();
  add("aqua");
  add("blue");
  run();
  total();
  ok(p.coin === 3 && p.swim === 2 && p.step === 2, "separate money and water");
  compare();
  beginMove();
  place("7,5");
  p.pigeonPicking = true;
  movePigeon("7,4");
  movePigeon("7,6");
  ok(p.id === "7,5" && p.pigeonPicking, "other side and wrong line");
  act(() => movePigeon("9,4"));
  ok(
    p.id === "9,4" &&
      !p.credit &&
      p.step === 2 &&
      p.swim === 2 &&
      !availablePigeons().length,
    "no immediate reward or steps",
  );
  undo();
  ok(p.pigeonPicking && p.id === "7,5", "undo flight");
  movePigeon("9,4");
  endMove();
  ok(p.credit === 1, "destination reward");
  reset();
  add("aqua");
  add("aqua");
  run();
  compare();
  beginMove();
  place("9,10");
  p.pigeonPicking = true;
  movePigeon("8,11");
  ok(
    p.id === "8,11" &&
      pitDue() &&
      availablePigeons().length === 1 &&
      !p.pending &&
      !p.step,
    "free pitfall",
  );
  p.pigeonPicking = true;
  movePigeon("7,11");
  ok(!pitDue() && !availablePigeons().length, "one per die");
  endMove();
  ok(!p.pending, "no pitfall passed through");
  reset();
  add("aqua");
  run();
  compare();
  beginMove();
  place("9,4");
  p.pigeonPicking = true;
  movePigeon("8,4");
  ok(
    p.id === "8,4" && board().water.has(p.id) && !p.step && !p.swim,
    "water without steps",
  );
  reset(peggyKey);
  add("aqua");
  add("aqua");
  add("aqua", "1 credit");
  run();
  const dark = g.stock.dark;
  total();
  ok(p.peggyOwed === 2 && p.coin === 8 && p.credit === 1, "Peggy symbols only");
  takePeggy("red");
  compare();
  beginMove();
  ok(g.stage === "Compare" && p.peggyOwed === 2, "no skipping");
  act(() => takePeggy("dark"));
  ok(
    g.stock.dark === dark - 1 && p.Discard.length === 1 && !p.bought.length,
    "stock",
  );
  undo();
  ok(p.peggyOwed === 2 && g.stock.dark === dark, "undo grey");
  g.stock.light = 0;
  g.stock.dark = 1;
  takePeggy("light");
  takePeggy("dark");
  beginMove();
  ok(
    !g.stock.dark && p.Discard.length === 1 && p.state === "Move",
    "supply exhausted",
  );
  reset(peggyKey);
  add("aqua");
  bust();
  run();
  ok(!peggyDue(p), "no grey after bust");
  add("aqua");
  ok(peggyDue(p), "new symbol during Run");
  takePeggy("light");
  compare();
  add("aqua");
  ok(comparePending() === 0, "new symbol after swords");
  takePeggy("dark");
  beginMove();
  ok(!p.coin, "decline money only");
  reset(cooKey);
  add("aqua");
  add("green", "Power");
  p.Roll = [die("dark")];
  pinch(1, 0, "1 step");
  ok(p.Active[0].responses === 1, "Coo responds to Now");
  respondNow(0, true);
  ready();
  ok(p.state === "Push" && routeBudget() === 2, "two immediate steps");
  walk(["9,1", "9,2"]);
  ok(!p.credit && !hasImmediate(p), "no immediate credits");
  run();
  total();
  ok(p.step === 1 && p.coin === 3, "independent money");
  reset(cooKey);
  g.set.white = "Cat Now";
  add("aqua");
  add("aqua");
  add("white");
  catCredit(2);
  respondNow(0, false);
  respondNow(1, true);
  ok(p.instant === 2 && !p.Active.some(responding), "two independent choices");
  reset();
  delete g.guidedWhatevs;
  add("green", "Power");
  add("pink");
  add("aqua");
  ok(!hasImmediate(p) && !newCard("Decision Pigeon"), "legacy round");
  round();
  ok(newCard("Decision Pigeon"), "new round");
  g = saved;
  defaults();
  historyList = [];
  render();
  return "Whatevs, 86 labels, Pigeon on six boards, repeated pushes and custom aqua cards passed";
};
