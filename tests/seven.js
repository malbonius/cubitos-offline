() => {
  const previous = copy(g);
  const check = (v, msg) => {
    if (!v) throw Error(msg);
  };
  const face = (c, f = "Skill") => ({ c, f });
  function reset(n = 2, preset = raceSeven) {
    g = undefined;
    count = n;
    preset();
    start();
    g.first = 0;
    g.seed = 7;
    select(0);
    for (const q of g.ps) {
      q.Roll = [];
      q.Draw = [];
      q.state = "Abilities";
    }
    g.stage = "Run";
  }
  function compare() {
    select(g.first);
    for (const q of g.ps) lock();
  }
  reset(3);
  check(
    mapped() &&
      g.track === 2 &&
      raceLaps() === 2 &&
      keys(g.set).length === 8 &&
      vals(g.set).every(newCard),
    "race seven",
  );
  check(cost("brown") === 3 && cost("orange") === 2, "printed costs");
  check(prontoSteps() === 4, "Pronto counts eight lines not sixteen");
  p.line = 3;
  check(prontoSteps() === 2, "five lines left");
  p.line = 6;
  check(!prontoSteps(), "two lines left");
  p.id = "20,6";
  p.pos = grid[p.id];
  p.line = 8;
  beginMove();
  p.step = 2;
  act(() => walk(["S"]));
  check(
    p.lap === 1 &&
      !p.line &&
      !finishedRace(p) &&
      p.step === 1 &&
      !p.beyond &&
      raceProgress(p) === 8,
    "first crossing",
  );
  undo();
  check(!p.lap && p.id === "20,6" && p.step === 2, "crossing undo");
  walk(["S"]);
  walk(["26,6"]);
  check(
    !p.beyond && p.id === "26,6" && prontoSteps() === 4,
    "continue lap two",
  );
  done();
  p.line = 7;
  done();
  p.line = 1;
  done();
  check(
    g.stage === "Roll" && g.ps.map((q) => q.limit).join() === "9,10,16",
    "catch-up across laps",
  );
  g.ps[0].line = 3;
  g.ps[1].lap = 1;
  g.ps[1].line = 2;
  round();
  check(g.ps.map((q) => q.limit).join() === "9,10,19", "multi-lap lead");
  reset();
  p.Active = [face("purple"), face("purple")];
  total();
  check(p.step === 8, "multiple Brontos");
  beginMove();
  g.ps.forEach((q) => {
    q.lap = 1;
    q.line = 8;
    q.id = "20,6";
    q.step = 1;
  });
  walk(["S"]);
  done();
  check(g.stage === "Move & buy", "finish full round");
  walk(["S"]);
  done();
  check(g.stage === "Roll" && g.round === 2 && !prontoSteps(), "tie round");
  beginMove();
  p.step = 1;
  walk(["26,6"]);
  done();
  done();
  check(
    g.stage === "Finished" && p.beyond === 1 && i === 1,
    "tie overrun winner",
  );
  for (const preset of [raceTwo, raceThree, raceFour]) {
    reset(2, preset);
    check(raceLaps() === 1, "other presets default to one lap");
    g.laps = 2;
    beginMove();
    const route = legalRoutes("S", 100).get("F");
    p.step = route.length;
    walk(route);
    check(
      p.lap === 1 && !finishedRace(p) && raceProgress(p) === lapLines(),
      "exact finish line once",
    );
    done();
    done();
    check(
      g.stage === "Roll" && g.ps[0].id === "S" && p.limit === 9 + lapLines(),
      "new lap start and bonus",
    );
  }
  reset();
  p.state = "Bust?";
  g.stage = "Roll";
  p.Active = [
    face("green"),
    face("green", "1 step"),
    face("light", "1 coin"),
    face("dark", "1 step"),
    face("brown"),
    face("red"),
    face("start", "2 coins"),
  ];
  p.Roll = [die("light"), die("red"), die("dark")];
  p.Draw = [die("white"), die("dark")];
  act(punkBust);
  check(
    p.fan === 1 &&
      p.bust &&
      p.Active.length === 4 &&
      p.Discard.length === 3 &&
      !p.lostDie,
    "punk keeps colours and discards start",
  );
  undo();
  check(p.Active.length === 7 && !p.fan, "undo bust");
  punkBust();
  g.stage = "Run";
  p.state = "Abilities";
  startPunk();
  pickPunk("Draw", 1);
  pickPunk("Roll", 0);
  pickPunk("Discard", 1);
  check(
    !p.Draw[1].picked && punkPicks().length === 1 && p.Roll[0].picked,
    "shades count as one",
  );
  finishPunk(true);
  check(
    !hasImmediate(p) && !punkPicks().length && punkAvailable(p),
    "cancel selection",
  );
  startPunk();
  pickPunk("Draw", 0);
  pickPunk("Roll", 1);
  g.seed = 7;
  lock();
  check(p.state === "Abilities", "pending punk blocks lock");
  act(() => finishPunk());
  check(
    swords(p) === 1 &&
      p.bust &&
      p.Active[0].used &&
      !punkAvailable(p) &&
      p.fan === 1,
    "new swords from bust",
  );
  undo();
  check(punkPicks().length === 2 && p.punk, "undo group");
  finishPunk();
  reset();
  p.bust = true;
  p.Active = [face("green")];
  p.Draw = keys(g.set).map(die);
  p.Roll = [die("start"), die("dark")];
  startPunk();
  pickPunk("Roll", 0);
  pickPunk("Roll", 1);
  p.Draw.forEach((_, j) => pickPunk("Draw", j));
  check(
    punkPicks().length === 9 && p.Roll.every((d) => d.picked),
    "start unique, cap nine",
  );
  reset();
  p.Active = [face("blue")];
  p.Roll = [die("orange"), die("light")];
  g.seed = 8;
  chilly(0);
  check(
    p.coin === 2 && p.chilly && p.Active[1].now && p.Roll.length === 1,
    "Chilly first roll",
  );
  chillySecond();
  check(p.chilly, "Now takes priority");
  pinch(1, 0, "Skill");
  check(p.Roll.length === 1, "reject invalid face");
  pinch(1, 0, "1 coin");
  chillySecond();
  check(
    !p.chilly && !p.Roll.length && p.Active[2].f === "1 coin",
    "Pinch can empty second roll",
  );
  reset();
  p.Active = [face("blue")];
  p.Roll = [die("light")];
  g.seed = 1;
  chilly(0);
  chillySecond();
  chilly(0);
  check(
    p.coin === 2 && p.Active.length === 2 && !p.bust,
    "second roll hits, no repeat",
  );
  reset();
  p.Roll = [die("brown"), die("start"), die("dark")];
  p.Draw = [die("red")];
  p.Discard = [die("white")];
  activateDie(face("orange"));
  pinch(0, 0, "Skill");
  check(p.Active[1].now, "Pinch chains Muggles");
  chooseNow(1, true);
  freeRoll(0);
  check(p.free === 1 && p.batch.length === 1, "group across discard");
  freeRoll(0);
  p.Active.push(face("yellow", "Power"), face("white"));
  total();
  check(
    p.step >= 3 && p.lostDie && !active("brown") && p.coin === 2,
    "Cheese Boy before Muggles",
  );
  const j = p.Active.findIndex((d) => has(d, "Cheese Boy"));
  cheeseBoy(j, 0);
  check(p.Roll[0].c === "start" && !p.Active[j].cheeseLoss, "start protected");
  cheeseBoy(j, 1);
  check(
    p.Active[j].used && p.Roll.every((d) => d.c !== "dark"),
    "independent loss",
  );
  compare();
  if (p.bandito) bandito(true);
  beginMove();
  endMove();
  const due = schmutzDue(),
    bank = p.credit;
  check(due >= 1, "Schmutz after ability loss");
  done();
  check(p.state === "Buy", "Schmutz gates buy");
  schmutz(due);
  schmutz(due);
  check(p.credit === bank + 3 * due, "credits exactly once");
  reset();
  p.Active = [face("white"), face("white")];
  p.Draw = [die("dark")];
  beginMove();
  p.id = "10,0";
  endMove();
  check(p.pending === "lose" && !schmutzDue(), "reward first");
  lose("Draw", 0);
  resolveChoice();
  check(!schmutzDue(), "wait for both rewards");
  resolveChoice();
  check(schmutzDue() === 2, "Schmutz after destination loss");
  act(() => schmutz(1));
  check(p.credit === 3 && !schmutzDue(), "partial reward");
  undo();
  schmutz(2);
  check(p.credit === 6, "undo credits");
  reset();
  p.Active = [face("brown"), face("white")];
  compare();
  beginMove();
  check(
    !p.coin && !active("brown") && p.lostDie,
    "mandatory Muggles on decline",
  );
  reset(3);
  p.Active = [face("red", "Power")];
  g.ps[1].Active = [face("red")];
  compare();
  check(
    g.ps.map((q) => q.bandito).join() === "2,1,0",
    "El Bandito every runner",
  );
  bandito(true);
  beginMove();
  check(g.stage === "Compare" && p.credit === 2, "other claim pending");
  select(1);
  bandito(false);
  beginMove();
  check(g.stage === "Move & buy" && !g.ps[1].credit, "optional award");
  reset(3);
  p.Active = [face("red")];
  g.ps[1].Active = [face("red")];
  compare();
  check(g.ps.map((q) => q.bandito).join() === "1,1,0", "equal totals excluded");
  // Supah General's compulsory loss can qualify a previously used Schmutz.
  // Choosing a red from another zone and declining the movement both count.
  for (const take of [true, false]) {
    reset();
    g.set.red = "Supah General";
    p.fan = 2;
    p.Active = [face("white"), face("red")];
    use(p.Active[0]);
    if (!take) p.Draw = [die("red")];
    compare();
    check(p.general && !p.lostDie, "Supah General winner");
    generalReward(take);
    if (!take) {
      check(p.returnRed && !p.lostDie, "wait for actual red loss");
      returnRedDie("Draw", 0);
    }
    check(
      p.lostDie && p.step === (take ? 3 : 1) && !schmutzDue(),
      "red loss before moving",
    );
    beginMove();
    check(!schmutzDue(), "no early credits");
    endMove();
    check(schmutzDue() === 1 && !buyWindow(), "Schmutz after Supah General");
    schmutz(1);
    check(
      p.credit === 3 && buyWindow() && !schmutzDue(),
      "three credits before shopping",
    );
  }
  reset();
  g.set.red = "Supah General";
  p.Active = [face("white"), face("red")];
  g.ps[1].Active = [face("red")];
  compare();
  beginMove();
  endMove();
  check(
    !p.lostDie && !schmutzDue() && buyWindow(),
    "tied General does not trigger Schmutz",
  );
  reset();
  delete g.guidedSeven;
  delete g.laps;
  activateDie(face("orange"));
  activateDie(face("brown"));
  check(!hasImmediate(p) && raceLaps() === 1, "old save stays one lap");
  round();
  check(g.guidedSeven && raceLaps() === 1, "new controls next round");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Race 7 and two laps passed";
};
