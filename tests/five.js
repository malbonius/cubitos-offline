() => {
  const previous = copy(g);
  const check = (v, msg) => {
    if (!v) throw Error(msg);
  };
  const face = (c, f = "Skill") => ({ c, f });
  function reset(n = 2) {
    g = undefined;
    count = n;
    raceFive();
    start();
    g.first = 0;
    select(0);
    g.stage = "Run";
    for (const q of g.ps) {
      q.Roll = [];
      q.state = "Abilities";
    }
  }
  function compare() {
    select(0);
    for (const q of g.ps) lock();
  }
  reset();
  check(
    g.track === 0 &&
      mapped() &&
      keys(g.set).length === 8 &&
      vals(g.set).every(newCard),
    "preset",
  );
  p.Active = [
    face("brown"),
    face("yellow", "Power"),
    face("purple"),
    face("yellow"),
    face("blue"),
    face("blue", "Power"),
  ];
  total();
  total();
  check(
    p.step === 11 &&
      p.coin === 7 &&
      p.Discard.length === 2 &&
      g.stock.red === 8 &&
      !p.bought.length,
    "guided order, free red and reuse",
  );
  check(
    g.stock.brown === 11 && g.stock.yellow === 11 && active("yellow"),
    "only power yellow lost",
  );
  g.stock.red = 0;
  p.Active = [face("blue")];
  total();
  check(
    p.coin === 9 && !g.stock.red && p.Discard.length === 2,
    "empty red tray",
  );
  reset();
  p.Active = [face("brown"), face("yellow", "Power"), face("purple")];
  compare();
  select(0);
  check(p.Active.length === 3, "post-comparison colour options");
  useJurassican(2, 3);
  useJurassican(2, 5);
  beginMove();
  check(
    p.step === 3 && !p.coin && p.Active.length === 1,
    "declined powers return without rewards",
  );
  reset();
  p.Active = [face("orange"), face("orange", "Power")];
  p.fan = 5;
  bats(0, true);
  bats(0, false);
  bats(1, false);
  check(
    p.credit === 2 &&
      p.coin === 2 &&
      p.earnedCredit &&
      !p.Active.some(pendingRun),
    "Mr Bats rounding",
  );
  reset();
  p.Active = [face("white"), face("white", "1 step")];
  borrowCow("red", "Power");
  check(p.Active.length === 2, "white step is not an ability");
  p.Active.push(face("white"));
  g.stock.blue = 0;
  borrowCow("blue", "Skill");
  borrowCow("start", "Blank");
  borrowCow("yellow", "1 step");
  check(cowPairs(p) === 1, "empty tray, start die and face validation");
  act(() => borrowCow("red", "Power"));
  check(
    g.stock.red === 9 &&
      cowPairs(p) === 0 &&
      swords(p) === 1 &&
      !p.bought.length,
    "cow pair",
  );
  undo();
  check(g.stock.red === 10 && cowPairs(p) === 1, "cow undo");
  borrowCow("red", "Power");
  compare();
  check(
    p.championNext &&
      !p.returnRed &&
      !active("red") &&
      g.stock.red === 10 &&
      g.swordTotals[0] === 1,
    "temporary red pays once",
  );
  beginMove();
  done();
  done();
  check(
    p.state === "Draw" && g.ps[0].champion && g.stock.red === 10,
    "one return and next draw",
  );
  reset(3);
  p.Active = [
    face("red", "Power"),
    face("green", "Power"),
    face("green", "Power"),
  ];
  p.Discard = [die("red")];
  check(swords(p) === 4, "two doubles");
  p.Active[1].declined = true;
  g.ps[1].Active = [face("red"), face("red")];
  compare();
  check(
    !g.ps.some((q) => q.championNext || q.returnRed) &&
      g.swordTotals.join() === "2,2,0",
    "no tiebreak",
  );
  reset(3);
  p.Active = [face("red"), face("green", "Power")];
  p.Roll = [die("light")];
  p.Discard = [die("red"), die("blue"), die("orange")];
  g.ps[1].Active = [face("red")];
  compare();
  beginMove();
  check(
    g.stage === "Compare" && p.returnRed,
    "mandatory red loss blocks movement",
  );
  returnRedDie("Roll", 0);
  check(p.returnRed, "non-red rejected");
  returnRedDie("Discard", 0);
  beginMove();
  done();
  done();
  done();
  select(0);
  check(
    p.champion &&
      !p.championNext &&
      p.Roll.length === 1 &&
      p.Discard.length === 4,
    "rotation and carried miss",
  );
  pickChampion("Draw", 0);
  pickChampion("Draw", 0);
  pickChampion("Discard", 1);
  check(
    !groupRollButton() && !p.Draw[0].picked,
    "group roll respects partial selection",
  );
  act(() => rollChampion(false));
  check(
    !p.champion &&
      p.Draw.length === 9 &&
      p.Discard.length === 3 &&
      p.Active.length + p.Roll.length === 2,
    "roll just selected and misses",
  );
  undo();
  check(p.champion && p.Discard[1].picked, "restore selected");
  rollChampion(true);
  check(
    p.Active.length + p.Roll.length === 14 &&
      !p.Discard.length &&
      !all(p).some((d) => d.picked),
    "all above limit",
  );
  round();
  select(0);
  check(!p.champion, "one draw only");
  reset();
  p.championNext = true;
  p.Discard = [...p.Draw.splice(0), die("orange"), die("green")];
  round();
  render();
  check(
    !p.Draw.length && p.Discard.length === 11 && p.Roll[0].c === "start",
    "champion preserves origin zones",
  );
  together();
  check(
    g.ps[0].Active.length + g.ps[0].Roll.length === 12 &&
      g.ps[1].Active.length + g.ps[1].Roll.length === 9,
    "group fill",
  );
  reset();
  p.state = "Push";
  g.stage = "Roll";
  p.Active = [face("green", "Power"), face("green"), face("red")];
  pushGreen(1);
  check(
    p.must && risk() && swords(p) === 2 && p.Roll.length === 1,
    "choose green and keep risk",
  );
  reset();
  p.state = "Push";
  g.stage = "Roll";
  p.Active = [face("white"), face("white")];
  borrowCow("dark", "Blank");
  bust();
  check(
    p.Discard.some((d) => d.borrowed),
    "temporary die goes to discard",
  );
  returnBorrowed();
  check(
    g.stock.dark === 8 && p.Discard.length === 2,
    "grey returns after bust",
  );
  reset();
  g.set.orange = "Dugout";
  p.Active = [face("white"), face("white")];
  borrowCow("orange", "Power");
  lock();
  check(
    p.state === "Abilities" && controls().includes("Free rolls"),
    "nested Now blocks lock",
  );
  chooseNow(2, false);
  compare();
  reset();
  p.Active = [face("white"), face("white"), face("white"), face("white")];
  compare();
  borrowCow("red", "Skill");
  borrowCow("green", "Power");
  check(
    swords(p) === 2 && g.swordTotals[0] === 0 && !p.championNext,
    "comparison frozen",
  );
  reset();
  delete g.guidedFive;
  p.Active = [face("white"), face("white"), face("red")];
  check(!cowPairs(p), "legacy manual");
  compare();
  check(!p.championNext && active("red"), "legacy no automatic red loss");
  round();
  check(g.guidedFive, "new guidance at round boundary");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Race 5 abilities passed";
};
