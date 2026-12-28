() => {
  const previous = copy(g),
    failures = [];
  const face = (c, f = "Skill") => ({ c, f });
  function check(v, label) {
    if (!v) failures.push(label);
  }
  function reset(cards = {}, n = 2) {
    g = undefined;
    count = n;
    victory(3);
    start();
    g.first = 0;
    select(0);
    Object.assign(g.set, cards);
    for (const q of g.ps) {
      for (const z of zones) q[z] = [];
      q.state = "Push";
    }
    g.seed = 0;
  }
  function compare() {
    g.stage = "Run";
    for (const q of g.ps) q.state = "Abilities";
    select(g.first);
    for (const q of g.ps) lock();
  }
  reset({ yellow: "The Cheese Stands Alone", aqua: cooKey });
  p.Active = [face("aqua")];
  rollBonus([die("yellow"), die("yellow")], "First");
  check(
    p.Active.length === 3 && p.Active[0].responses === 2,
    "two yellow Now uses should each offer Coo",
  );
  respondNow(0, false);
  respondNow(0, false);
  g.seed = 0;
  rollBonus([die("yellow")], "Second");
  respondNow(0, false);
  p.Roll = [die("light")];
  g.seed = 1;
  toss(true);
  check(p.must && p.Roll.length, "a push still due after separate rolls");
  reset();
  beginMove();
  select(1);
  p.coin = 30;
  g.stock.red = 1;
  endMove();
  gain("red", true);
  check(g.stock.red === 1 && p.state === "Move", "later hand took last red");
  reset();
  beginMove();
  endMove();
  gain("blue", true);
  check(!p.bought.length && !p.credit, "negative credits");
  reset();
  beginMove();
  endMove();
  p.coin = 70;
  gain("blue", true);
  gain("blue", true);
  gain("green", true);
  gain("red", true);
  check(p.bought.join() === "blue,green", "duplicate and third purchase");
  reset({ brown: "Rich Dog", red: "Jacques Couteau" });
  p.Active = [face("brown"), face("red")];
  compare();
  check(active("brown") && p.jacques === 1, "Rich Dog removed at sword lock");
  reset({ brown: "Captain Bark", red: "Take That" });
  p.Active = [face("brown")];
  check(
    !eligibleGift("Active", p.Active[0]) && !canGive(p.Active[0]),
    "Captain Bark gift bypasses required loss",
  );
  reset({ red: "Punch Guy" });
  p.Active = [face("red")];
  p.Discard = [die("red")];
  compare();
  check(
    !p.punchNext && active("red") && comparePending() === 0,
    "Punch Guy forced benefit and active loss",
  );
  reset({ red: "Mr Soldier" });
  p.Active = [face("red")];
  compare();
  check(!p.credit && comparePending() === 0, "Mr Soldier forced credits");
  reset({ red: "Mine Mine" });
  p.Active = [face("red"), face("start", "1 step")];
  compare();
  check(p.step === 1 && comparePending() === 0, "MINE forced award");
  reset({ yellow: "Reckless Cheese" });
  p.instant = 1;
  p.Roll = [die("light")];
  ready();
  check(g.ps[0].state === "Push", "Reckless Cheese immediate move bypass");
  reset({ green: "Up To11", pink: "Pink Undead" });
  p.Active = [face("green", "Power"), face("red")];
  activateDie(face("pink", "Power"));
  g.seed = 1;
  useFowlNow(2, "red");
  check(swords(p) === 4, "Up to 11 leaves bonus sword undoubled");
  p.delta = 1;
  check(swords(p) === 5, "table correction remains independent");
  p.delta = 0;
  bust();
  check(swords(p) === 0, "busted runner cannot win with discarded power");
  returnBorrowed();
  check(g.stock.red === 12, "borrowed red returned after bust");
  reset({ red: "Mr Soldier", pink: "Pink Undead" });
  activateDie(face("pink", "Power"));
  g.seed = 1;
  useFowlNow(0, "red");
  compare();
  check(
    p.redOffer && g.swordTotals[0] === 1,
    "active power on a borrowed miss",
  );
  resolveRedOffer(false);
  returnBorrowed();
  check(
    g.stock.red === 12 && !p.returnRed,
    "single borrowed miss pays compulsory loss",
  );
  // Each comparison reward can be declined without cancelling a compulsory loss.
  for (const red of ["Punch Guy", "Mr Soldier", "Mine Mine"]) {
    reset({ red });
    p.Active = [face("red"), face("start", "1 credit")];
    p.Discard = [{ ...die("red"), borrowed: true }];
    compare();
    const before = JSON.stringify(g);
    beginMove();
    check(JSON.stringify(g) === before, "cannot skip " + red);
    act(() => resolveRedOffer(false));
    check(
      p.returnRed && !p.punchNext && p.credit === 1 && !p.step,
      red + " decline",
    );
    undo();
    check(JSON.stringify(g) === before, red + " undo");
    resolveRedOffer(true);
    resolveRedOffer(true);
    const stock = g.stock.red;
    returnRedDie("Discard", 0);
    returnBorrowed();
    check(
      !p.returnRed &&
        active("red") &&
        g.stock.red === stock + 1 &&
        g.swordTotals[0] === 1,
      red + " borrowed loss once",
    );
    check(
      red === "Punch Guy"
        ? p.punchNext
        : p.credit === (red === "Mr Soldier" ? 4 : 5),
      red + " one payout",
    );
  }
  reset({ brown: "Rich Dog", red: "Mr Soldier" });
  p.Active = [face("brown")];
  compare();
  use(p.Active[0]);
  beginMove();
  check(p.coin === 3 && !active("brown"), "post-comparison money");
  reset({ brown: "Rich Dog" });
  p.Active = [face("brown")];
  compare();
  beginMove();
  check(!p.coin && !active("brown"), "declined money still returns");
  reset({
    yellow: "The Cheese Stands Alone",
    green: "Pi NOWple",
    aqua: "Justice Flappy Pants",
  });
  p.Active = [face("green", "Power"), face("aqua")];
  p.Roll = [die("light")];
  activateDie(face("yellow"));
  respondNow(1, false);
  protectNext(0, 2);
  check(
    p.protectedNext &&
      pushesDue() === 2 &&
      p.Active[1].responses === 2 &&
      !p.Active[2].now,
    "copied forced push and two responses",
  );
  respondNow(1, false);
  respondNow(1, false);
  g.seed = 1;
  toss();
  check(
    p.state === "Push" && !p.protectedNext && p.must && pushesDue() === 1,
    "protection pays one push",
  );
  reset({ yellow: "The Cheese Stands Alone", green: "Rock On" });
  p.Active = [face("yellow"), face("green")];
  p.must = true;
  delete p.cheesePushes;
  pushGreen(1);
  toss(true);
  check(!p.must, "legacy push and green commitment");
  reset({ aqua: "Pigeoty-Wigeoty", white: "Dope Cat", red: "Jacques Couteau" });
  g.stage = "Run";
  p.state = "Abilities";
  p.Active = [face("aqua"), face("white")];
  total();
  total();
  check(p.coin === 3 && p.credit === 0, "bulk money once");
  activateDie(die("red"));
  activateDie(die("green"));
  total();
  total();
  check(p.coin === 6 && p.credit === 1, "late active colours can still pay");
  activateDie(die("brown"));
  total();
  total();
  check(p.coin === 8 && p.credit === 1, "late brown with no green repeat");
  reset({ pink: "Fowl Being", red: "Jacques Couteau" });
  p.Active = [face("light", "1 coin"), face("red")];
  p.Draw = [die("pink"), die("dark")];
  compare();
  pickJacques("Draw", 0);
  pickJacques("Draw", 1);
  g.seed = 0;
  finishJacques();
  const pink = p.Active.findIndex((d) => d.now);
  useFowlNow(pink);
  beginMove();
  check(
    p.state === "Move" && p.credit >= 1 && p.coin === 0,
    "late Fowl Being conversion",
  );
  reset({ pink: "Fowl Being" });
  p.Active = [face("light", "1 coin")];
  compare();
  beginMove();
  check(p.coin === 1 && !p.credit, "unconverted money at Move");
  reset({ aqua: "Decision Pigeon" }, 3);
  g.first = 2;
  beginMove();
  select(0);
  p.step = 5;
  p.Active = [face("aqua")];
  p.pigeonPicking = true;
  const route = [...legalRoutes("S", 1).values()][0];
  walk(route);
  endMove();
  done();
  check(
    i === 0 &&
      p.id === "S" &&
      p.step === 5 &&
      p.state === "Move" &&
      moveActor() === 2 &&
      !availablePigeons().length,
    "review blocks moves",
  );
  reset({ blue: "Bob" });
  p.bonus = 1;
  beginMove();
  endMove();
  p.coin = 80;
  gain("green", true);
  done();
  check(p.state === "Buy" && !p.bought.length, "Bob pending before purchase");
  reset();
  beginMove();
  endMove();
  p.coin = 1;
  p.credit = cost("green");
  gain("green", true);
  check(
    !p.coin && p.credit === 1 && p.bought.length === 1,
    "money first with carry",
  );
  reset({ yellow: "The Cheese Stands Alone" }, 3);
  g.first = 2;
  g.ps.forEach((q) => (q.Roll = [die("dark")]));
  check(rollPriority() === 2, "tie begins at start");
  g.ps[1].Roll.push(die("white"));
  check(rollPriority() === 1, "most dice first");
  g.ps[1].state = "Ready";
  check(rollPriority() === 2, "exclude passed hands");
  g = previous;
  defaults();
  historyList = [];
  render();
  if (failures.length) throw Error(failures.join(" / "));
  return "Rules audit passed for mixed markets, comparison rewards, committed pushes, timing and stock";
};
