() => {
  const previous = copy(g);
  const check = (v, message) => {
    if (!v) throw Error(message);
  };
  const face = (c, f = "Skill") => ({ c, f });
  function reset(n = 2) {
    g = undefined;
    count = n;
    raceSix();
    start();
    g.first = 0;
    select(0);
    for (const q of g.ps) {
      q.Roll = [];
      q.Draw = [];
      q.state = "Push";
    }
  }
  function compare() {
    g.stage = "Run";
    for (const q of g.ps) q.state = "Abilities";
    select(g.first);
    for (const q of g.ps) lock();
  }
  reset();
  check(
    mapped() &&
      g.track === 5 &&
      keys(g.set).length === 8 &&
      vals(g.set).every(newCard),
    "sixth preset",
  );
  // Stogie takes white and grey in Draw and Roll. A white hit starts Fast Cat.
  g.seed = 7;
  p.Draw = [die("white"), die("dark"), die("brown")];
  p.Roll = [die("light"), die("start"), die("blue")];
  p.Discard = [die("white"), die("orange")];
  activateDie(face("blue", "Power"));
  activateDie(face("yellow"));
  check(stogieCount() === 3 && p.must && hasImmediate(p), "free roll due");
  chooseNow(0, true);
  check(
    p.Draw.length === 1 &&
      p.Draw[0].c === "brown" &&
      p.Discard.length === 2 &&
      p.Roll.length === 3 &&
      p.Roll.some((d) => d.c === "start"),
    "stogie zones",
  );
  check(
    p.Active[2].now && has(p.Active[2], "Fast Cat") && p.must && risk(),
    "chained cat",
  );
  chooseNow(2, true);
  const seed = g.seed;
  freeRoll(0);
  check(
    p.free === 1 &&
      p.batch[0].c === "brown" &&
      g.seed === seed &&
      p.Draw.length === 2,
    "Fast Cat refill",
  );
  act(() => freeRoll(1));
  const state = JSON.stringify(g);
  undo();
  check(p.free === 1 && g.seed === seed, "free selection undo");
  act(() => freeRoll(1));
  check(
    JSON.stringify(g) === state && p.must && p.state === "Push",
    "free roll repeatable, still must push",
  );
  ready();
  check(p.state === "Push", "cannot pass after free roll");
  reset();
  p.Roll = [die("light")];
  p.Discard = [die("dark")];
  g.seed = 1;
  activateDie(face("blue"));
  activateDie(face("blue"));
  activateDie(face("blue"));
  chooseNow(0, true);
  check(
    p.state === "Push" &&
      !p.bust &&
      p.Roll.length === 1 &&
      p.Discard.length === 1 &&
      !p.Draw.length,
    "free all misses",
  );
  chooseNow(1, false);
  chooseNow(2, false);
  check(!hasImmediate(p), "decline all");
  reset();
  g.seed = 0;
  rollBonus([die("yellow"), die("yellow")], "Simultaneous yellow hits");
  p.Roll = [die("yellow"), die("light")];
  g.seed = 0;
  toss();
  check(
    p.must && p.state === "Push" && p.Active.length === 4 && !p.Roll.length,
    "new yellow during forced push",
  );
  ready();
  check(g.ps[0].state === "Ready", "empty Roll releases push");
  reset();
  g.seed = 0;
  rollBonus([die("yellow"), die("yellow")], "Simultaneous yellow hits");
  g.seed = 7;
  p.Roll = [die("light")];
  toss();
  check(
    !p.must && p.state === "Push",
    "simultaneous yellows need just one push",
  );
  reset();
  // Seed 5 misses twice, then hits on dark grey.
  p.Active = [face("green"), face("green", "Power"), face("dark", "1 step")];
  p.Draw = [die("blue")];
  p.Roll = [die("light")];
  p.Discard = [die("dark")];
  g.seed = 5;
  toss();
  check(
    p.state === "Bust?" && rescues().length === 2,
    "green available only on bust",
  );
  pickRescue("Draw", 0);
  rescueRoll();
  check(rescues().length === 2, "no non-grey reroll");
  pickRescue("Active", 2);
  check(controls().includes("33.3%"), "rescue odds");
  act(() => rescueRoll());
  check(
    p.state === "Bust?" &&
      p.Roll.length === 2 &&
      p.Active.length === 2 &&
      risk() &&
      rescues().length === 1,
    "failed rescue keeps risk",
  );
  pickRescue("Discard", 0);
  act(() => rescueRoll());
  const after = JSON.stringify(g);
  check(
    !p.pushEffects &&
      p.state === "Push" &&
      !p.fan &&
      p.Active[2].f === "1 step" &&
      p.Active[1].used,
    "successful retry",
  );
  undo();
  check(p.Discard[0].picked && rescues().length === 1, "retry undo");
  act(() => rescueRoll());
  check(JSON.stringify(g) === after, "same rescue result");
  reset();
  g.set.brown = "Wizard";
  p.Active = [face("green"), face("brown"), face("white")];
  p.Roll = [die("light")];
  p.Draw = [die("light")];
  p.Discard = [die("dark")];
  g.seed = 1;
  toss();
  rescueRoll(true);
  check(
    p.state === "Push" &&
      p.wizard === 1 &&
      !p.pushEffects &&
      !p.Discard.length &&
      !p.Draw.length,
    "single push bonus after rescue",
  );
  wizardBonus(true);
  check(p.credit === 1, "wizard paid");
  reset();
  p.Active = [face("green"), face("white"), face("white")];
  p.Roll = [die("light")];
  g.seed = 1;
  toss();
  pickRescue("Roll", 0);
  bust();
  check(
    p.fan === 1 && p.state === "Cull" && !all(p).some((d) => d.picked),
    "accept bust clears picks",
  );
  reset(3);
  p.Active = [
    face("red", "Power"),
    face("red"),
    face("brown"),
    face("orange", "Power"),
  ];
  p.Draw = [die("dark")];
  p.Roll = [die("start")];
  p.Discard = [die("red")];
  g.ps[1].Active = [face("red")];
  g.ps[2].Active = [face("red")];
  compare();
  beginMove();
  check(
    g.stage === "Compare" &&
      p.crabby &&
      p.giftTo === null &&
      g.swordTotals.join() === "3,1,1",
    "frozen totals and recipient tie",
  );
  targetCrabby(0);
  resolveCrabby("Draw", 0);
  check(p.crabby && p.Draw.length === 1, "no self gift");
  targetCrabby(2);
  resolveCrabby("Roll", 0);
  resolveCrabby("Active", 2);
  check(
    p.crabby && p.Roll[0].c === "start" && p.Active.length === 4,
    "protected start and returns",
  );
  act(() => resolveCrabby("Active", 0));
  check(
    !p.crabby &&
      p.returnRed &&
      g.ps[2].Discard[0].c === "red" &&
      !g.ps[2].bought.length &&
      g.stock.red === 10 &&
      g.swordTotals[0] === 3,
    "gift to tied opponent, no stock change",
  );
  undo();
  check(
    p.crabby && p.giftTo === 2 && !g.ps[2].Discard.length,
    "undo gift keeps target",
  );
  resolveCrabby("Draw", 0);
  beginMove();
  check(g.stage === "Compare", "must lose red");
  returnRedDie("Discard", 0);
  check(
    !p.returnRed && g.stock.red === 11 && g.ps[2].Discard[0].c === "dark",
    "one separate loss",
  );
  total();
  beginMove();
  check(
    p.coin === 5 &&
      p.step === 1 &&
      p.credit === 2 &&
      !active("brown") &&
      !active("orange"),
    "post-comparison Run",
  );
  reset(3);
  g.first = 1;
  g.ps[0].Active = [face("red")];
  g.ps[2].Active = [face("red")];
  compare();
  check(i === 2 && p.crabby && p.giftTo === 1, "clockwise tiebreak");
  resolveCrabby("Active", 0);
  check(p.crabby, "last red reserved");
  resolveCrabby();
  check(
    !p.crabby && !p.Active.length && !p.returnRed && g.stock.red === 11,
    "skip gift loses red",
  );
  reset(3);
  for (const q of g.ps) q.Active = [face("red")];
  compare();
  check(
    crabbyTargets().join() === "1,2" && p.crabby,
    "all tied gift to any other",
  );
  reset();
  compare();
  check(!g.ps.some((q) => q.crabby), "zero swords");
  reset();
  p.Active = [face("brown"), face("orange", "Power"), face("orange")];
  compare();
  beginMove();
  check(
    !p.coin &&
      !p.credit &&
      !p.step &&
      p.Active.length === 1 &&
      p.Active[0].f === "Skill",
    "compulsory losses despite declining",
  );
  reset();
  p.Active = [
    face("purple"),
    face("light", "Blank"),
    face("white", "1 step"),
    face("dark", "1 coin"),
    face("white"),
    face("start", "1 step"),
    face("yellow"),
    face("orange"),
  ];
  total();
  total();
  check(
    p.step === 9 && p.coin === 6,
    "Shimmy counts grey and white once each, start separate",
  );
  reset();
  delete g.guidedSix;
  activateDie(face("blue"));
  activateDie(face("white"));
  activateDie(face("red"));
  check(!hasImmediate(p), "legacy Now");
  compare();
  check(!p.crabby, "legacy comparison");
  round();
  check(g.guidedSix, "legacy round upgrade");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Race 6 abilities passed";
};
