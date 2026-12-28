() => {
  const saved = copy(g);
  function ok(value, msg) {
    if (!value) throw Error(msg);
  }
  const face = (c, f = "Skill") => ({ c, f });
  function reset(n = 2, marathon = false) {
    g = undefined;
    count = 3;
    victory(n, marathon);
    start();
    g.first = 0;
    g.seed = 313;
    select(0);
    for (const q of g.ps) {
      for (const z of zones) q[z] = [];
      q.state = "Abilities";
    }
    g.stage = "Run";
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  function moveTo(id) {
    const path = legalRoutes(p.id, 100).get(id);
    ok(path, "missing path " + id);
    walk(path);
    ok(p.id === id, "walk to " + id);
  }
  function lockAll() {
    select(0);
    for (const q of g.ps) lock();
  }
  const costs = [
    [3, 4, 3, 3, 13, 3, 4, 7, 4, 4],
    [8, 2, 3, 2, 9, 3, 5, 10, 2, 4],
    [6, 3, 4, 5, 15, 2, 5, 6, 6, 4],
    [9, 4, 5, 8, 13, 2, 3, 10, 2, 4],
    [6, 3, 2, 2, 14, 8, 5, 7, 5, 4],
  ];
  victoryTours.forEach(([name, index, market], j) => {
    reset(j);
    ok(
      g.track === [3, 3, 1, 3, 1][j] && keys(g.set).length === 10 && expanded,
      name,
    );
    ok(
      keys(g.set).every((c) => g.stock[c] === 12) &&
        g.stock.light === 21 &&
        g.stock.dark === 10,
      "supply",
    );
    market.forEach((v, k) =>
      ok(cost(col(v)) === costs[j][k], v + " printed price"),
    );
  });
  for (const [j, size, wet, finish] of [
    [0, 141, 49, 15],
    [2, 102, 18, 9],
  ]) {
    reset(j);
    const m = board(),
      ids = keys(m.grid);
    ok(
      ids.length === size && m.water.size === wet && m.band("F") === finish,
      "grid totals",
    );
    const seen = new Set(["S"]);
    for (const a of seen) {
      ok(nearestCell(m.grid[a]) === a, "tap centre " + a);
      ok(Number.isFinite(m.band(a)), "lines " + a);
      for (const b of ids)
        if (m.adjacent(a, b)) {
          ok(Math.abs(m.band(a) - m.band(b)) <= 1, "jump " + a + " " + b);
          if (a !== "S" && b !== "F") ok(m.adjacent(b, a), "one way");
          seen.add(b);
        }
      for (const s of [m.specials[a]].flat()) if (s) seen.add(s.to);
    }
    ok(seen.size === size, "all spaces reachable");
    ok(
      !legalRoutes("S", 1).has(j === 0 ? "8,1" : "1,2") &&
        legalRoutes("S", 1, 1).has(j === 0 ? "8,1" : "1,2"),
      "wet exit",
    );
    ok(legalRoutes("S", 1).size === 2, "dry exits");
  }
  reset(0);
  beginMove();
  ok(
    board().pits.size === 10 && legalRoutes("S", 100).get("F").length === 63,
    "Pits dry route",
  );
  for (const id of board().pits) {
    place(id);
    ok(pitDue() && !board().reward[id], "pit " + id);
  }
  p.origin = "8,11";
  place("8,11");
  endMove();
  ok(!p.pending, "start pit exempt");
  p.state = "Move";
  p.step = 2;
  place("7,11");
  walk(["8,11", "8,12"]);
  ok(p.id === "8,12" && !p.pending, "through first pit");
  act(endMove);
  ok(p.pending === "pit", "second pit");
  const before = g.stock.dark;
  gain("pink", true);
  done();
  ok(p.pending === "pit" && !p.bought.length, "no bypass");
  act(() => takePit("dark"));
  ok(
    p.Discard[0].c === "dark" && g.stock.dark === before - 1 && !p.pending,
    "compulsory die",
  );
  undo();
  ok(p.pending === "pit" && g.stock.dark === before, "undo pit");
  g.stock.dark = 0;
  takePit("dark");
  ok(p.pending, "empty dark");
  takePit("light");
  ok(!p.pending, "light fallback");
  p.state = "Move";
  g.stock.light = 0;
  endMove();
  ok(!p.pending, "empty trays");
  for (const [id, n] of [
    ["0,7", 8],
    ["0,8", 9],
    ["0,9", 10],
  ]) {
    p.state = "Move";
    place(id);
    endMove();
    ok(
      gainCaps[p.pending] === n &&
        availableRewardDice().every((c) => cost(c) <= n),
      "cap " + n,
    );
    resolveChoice();
  }
  p.state = "Move";
  place("0,5");
  endMove();
  ok(p.pending === "lose" && p.rewards.length === 2, "triple");
  reset(0);
  beginMove();
  p.step = 63;
  moveTo("F");
  ok(p.lap === 1 && !p.step && raceProgress(p) === 15, "pit finish");
  reset();
  beginMove();
  ok(!legalRoutes("S", 100, 100).has("F"), "sea is not water");
  p.step = 4;
  moveTo("2,3");
  trigger();
  ok(p.id === "2,3" && p.step === 1, "cannot afford pink");
  grantSteps(1);
  act(() => trigger(0));
  ok(p.id === "4,0" && !p.step && destinationReward() === 1, "first exit");
  undo();
  trigger(1);
  ok(p.id === "0,5" && destinationReward() === 2, "second exit");
  grantSteps(40);
  moveTo("1,7");
  trigger();
  ok(p.id === "3,4" && p.line === 2, "blue");
  moveTo("6,8");
  trigger();
  ok(p.id === "9,9" && p.line === 3, "yellow three");
  moveTo("8,13");
  p.step = 11;
  trigger();
  ok(p.step === 11, "short one");
  grantSteps(1);
  trigger();
  ok(!p.step && p.id === "6,16", "green twelve");
  reset();
  beginMove();
  p.step = 50;
  moveTo("2,3");
  trigger();
  moveTo("5,0");
  trigger();
  ok(p.id === "9,0", "black");
  moveTo("9,5");
  trigger();
  ok(p.id === "9,9" && p.step === 33, "yellow two");
  moveTo("3,14");
  p.coin = 6;
  p.credit = 19;
  trigger();
  ok(
    p.id === "4,16" &&
      !p.coin &&
      p.credit === 12 &&
      legalRoutes(p.id, 9).size === 0,
    "island",
  );
  trigger();
  ok(p.id === "4,16", "cannot leave");
  credits(1);
  trigger();
  ok(p.id === "6,16" && !p.credit, "second payment");
  reset(4, true);
  beginMove();
  p.step = 78;
  moveTo("2,3");
  trigger();
  moveTo("5,0");
  trigger();
  moveTo("9,5");
  trigger();
  moveTo("F");
  ok(atLink() && raceProgress(p) === 9 && p.step === 37, "Birdy first");
  linkTracks();
  ok(
    board() === aheadCurve &&
      board(g.ps[1]) === islandHopper &&
      raceProgress(p) === 9 &&
      p.step === 36,
    "Birdy crossing",
  );
  moveTo("F");
  ok(
    p.id === "F" && raceProgress(p) === 18 && finishedRace(p) && !p.step,
    "Birdy finish",
  );
  reset(2);
  g.fowlMapped = false;
  p.pos = [13, 80];
  ok(
    !mapped() && migrateLines(g).ps[0].pos[0] === 13,
    "old placement preserved",
  );
  for (let n = 1; n <= 4; n++) {
    reset();
    p.Active = Array.from({ length: n }, (_, k) =>
      face("blue", k ? "Skill" : "Power"),
    );
    p.Active.push(face("blue", "2 coins"));
    total();
    total();
    ok(
      p.coin === (n === 1 ? 4 : 2) &&
        p.credit === [0, 0, 3, 6, 0][n] &&
        p.step === [0, 0, 2, 4, 0][n] &&
        p.Active.every((d) => d.used),
      "Mo " + n,
    );
  }
  for (const f of ["Blank", "1 step", "1 credit", "2 coins"]) {
    reset();
    p.bust = true;
    p.Discard = [face("start", f)];
    select(1);
    p.Active = [face("red", "Power")];
    g.ps[2].Active = [face("red")];
    lockAll();
    if (p.redOffer) resolveRedOffer(true);
    ok(
      i === 1 &&
        g.swordTotals[1] === 2 &&
        !!active("red") === (f === "Blank") &&
        p.step === (f === "1 step" ? 4 : 0) &&
        p.coin === (f === "2 coins" ? 8 : 0) &&
        p.credit === (f === "1 credit" ? 4 : 0),
      "start " + f,
    );
  }
  reset();
  activateDie(face("aqua"));
  activateDie(face("aqua", "1 credit"));
  useFowlNow(0);
  total();
  ok(p.credit === 3 && p.coin === 2 && p.earnedCredit, "Birdy both and aqua");
  reset();
  p.Active = [face("pink", "Power"), face("dark", "1 step"), face("white")];
  p.Roll = [die("light"), die("start")];
  p.Draw = [die("brown")];
  tradeDie(0, "Roll", 1, "red");
  tradeDie(0, "Roll", 0, "purple");
  ok(!p.lostDie, "illegal exchanges");
  act(() => tradeDie(0, "Draw", 0, "pink"));
  ok(
    p.lostDie &&
      p.pinkCost === 1 &&
      p.Discard[0].c === "pink" &&
      !p.bought.length,
    "exchange",
  );
  undo();
  ok(!p.lostDie && !p.pinkCost && p.Draw.length === 1, "undo exchange");
  tradeDie(0, "Active", 0, "blue");
  ok(
    !active("pink") && p.pinkCost === 1 && p.Discard[0].c === "blue",
    "self loss",
  );
  total();
  beginMove();
  ok(p.step === 1 && p.pinkLost === 1, "deduct even after self loss");
  endMove();
  ok(schmutzDue() === 1, "loss recognised");
  reset(0);
  g.stage = "Roll";
  p.state = "Push";
  activateDie(face("pink", "Power"));
  useFowlNow(0, "8,1");
  ok(p.id === "8,1" && p.credit === 3 && p.pinkCost === 1, "water lover");
  beginMove();
  ok(!p.step && !p.pinkLost && p.id === "8,1", "prior movement intact");
  reset(1);
  p.Active = [face("pink", "Power")];
  markPink(p.Active[0], true);
  markPink(p.Active[0], true);
  ok(p.pinkCost === 1, "manual once");
  markPink(p.Active[0], false);
  ok(!p.pinkCost, "manual restore");
  reset();
  g.set.pink = "Pink Undead";
  activateDie(face("pink", "Power"));
  useFowlNow(0, "red");
  ok(
    g.stock.red === 11 &&
      p.Active[0].undeadSwords === 1 &&
      all(p).some((d) => d.borrowed),
    "temporary red",
  );
  returnBorrowed();
  ok(g.stock.red === 12, "returned");
  reset();
  g.set.pink = "Nom Nom";
  activateDie(face("pink"));
  useFowlNow(0, "brown");
  ok(
    g.stock.brown === 11 && all(p).some((d) => d.c === "brown" && !d.borrowed),
    "permanent brown",
  );
  reset(3);
  activateDie(face("brown"));
  useFowlNow(0, "aqua");
  ok(g.stock.aqua === 11 && all(p).some((d) => d.c === "aqua"), "Fluffy");
  beginMove();
  ok(!active("brown"), "Fluffy return");
  reset(4);
  p.Active = [face("aqua"), face("red"), face("red")];
  total();
  ok(p.credit === 2 && !p.step && p.coin === 3, "Pigeoty credits");
  reset(4);
  p.Active = [face("aqua"), face("red")];
  pigeon(0, true);
  pigeon(0, true);
  total();
  ok(p.credit === 1 && p.coin === 3, "separate pigeon bonuses");
  reset(4);
  p.Draw = [die("light")];
  p.Discard = [die("dark"), die("blue")];
  activateDie(face("orange"));
  useFowlNow(0, "grey");
  ok(p.free === 2 && p.freeGreys, "two grey dice");
  freeRoll(0);
  freeRoll(1);
  ok(
    p.batch.length === 1 && p.free === 1 && p.Draw[1].c === "blue",
    "grey-only restriction",
  );
  freeRoll(0);
  ok(
    !p.free && !p.freeGreys && all(p).filter(grey).length === 2,
    "grey refill",
  );
  reset(4);
  p.Draw = [die("light"), die("white")];
  p.Discard = [die("dark")];
  ok(greyRollCount() === 1, "cannot refill early");
  activateDie(face("pink", "Power"));
  useFowlNow(0);
  ok(p.pinkCost === 1 && p.free === 2 && p.greyCredits, "Fowl Being power");
  freeRoll(0);
  freeRoll(0);
  p.Active = [
    face("light", "1 coin"),
    face("dark", "1 step"),
    face("brown"),
    face("start", "2 coins"),
  ];
  total();
  ok(p.step === 2 && p.credit === 2 && p.coin === 2, "Dapper grey conversion");
  beginMove();
  ok(p.step === 1, "power step");
  g = saved;
  defaults();
  historyList = [];
  render();
  return "Fowl Play tracks, supplies, Flying High and marathon passed";
};
