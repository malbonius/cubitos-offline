() => {
  const previous = copy(g);
  const check = (v, msg) => {
    if (!v) throw Error(msg);
  };
  const face = (c, f = "Skill") => ({ c, f });
  function reset(preset = grandFinale, n = 2) {
    g = undefined;
    count = n;
    preset();
    start();
    g.first = 0;
    select(0);
    g.seed = 7;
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
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  reset(combotastic);
  check(
    !g.finale &&
      g.track === 5 &&
      g.set.blue === "Bob" &&
      g.set.brown === "Captain Bark" &&
      g.set.white === "Dope Cat" &&
      g.set.yellow === "Cheese Boy" &&
      g.set.orange === "Pinch Eater" &&
      g.set.red === "Mr Soldier" &&
      g.set.purple === "You Bet Jurrasican" &&
      g.set.green === "Pina Cubelada",
    "Combotastic market",
  );
  p.Active = [
    face("brown"),
    face("white"),
    face("green"),
    face("yellow"),
    face("purple"),
    face("red"),
    face("blue"),
    face("orange"),
  ];
  p.Discard = [die("red")];
  p.fan = 2;
  p.Roll = [die("dark")];
  useChoice(0, "fanOnly");
  useChoice(0, "fanOnly");
  check(
    p.fan === 3 && p.hand === 1 && p.credit === 0 && active("brown"),
    "separate fan once",
  );
  useDopeCat(1, "brown");
  useDopeCat(1, "brown");
  check(p.coin === 2, "Dope Cat no repeat");
  total();
  check(
    p.coin === 5 && p.step === 7 && p.bonus === 1,
    "colour bonuses before loss",
  );
  cheeseBoy(3, 0);
  useChoice(0, "credits");
  check(
    p.credit === 2 && !active("brown") && !p.Roll.length,
    "orange loss and paid Bark",
  );
  compare();
  if (p.redOffer) resolveRedOffer(true);
  check(
    p.returnRed && p.step === 9 && p.credit === 5 && g.swordTotals[0] === 1,
    "Soldier loss choice",
  );
  beginMove();
  check(g.stage === "Compare", "must settle");
  returnRedDie("Discard", 0);
  beginMove();
  check(
    active("red") && !p.Discard.length && p.state === "Move",
    "kept active red",
  );
  reset(suchMuchFans, 3);
  check(
    !g.finale &&
      g.track === 0 &&
      g.set.blue === "Chilly Mc Chillster" &&
      g.set.brown === "Rich Dog" &&
      g.set.white === "Cat Tastrophy" &&
      g.set.yellow === "The Big Cheese" &&
      g.set.orange === "Mr Bats" &&
      g.set.red === "Supah General" &&
      g.set.purple === "Wikiwiki Dinosaur" &&
      g.set.green === "Punk Fruit",
    "fans market",
  );
  p.fan = 5;
  p.Active = [
    face("red"),
    face("white"),
    face("yellow"),
    face("orange"),
    face("purple"),
    face("brown"),
    face("dark", "1 step"),
    face("light", "1 coin"),
    face("start", "1 step"),
  ];
  useChoice(1, "orange");
  useChoice(2, "half");
  bats(3, true);
  total();
  check(
    p.step === 12 &&
      p.coin === 4 &&
      p.credit === 2 &&
      p.Discard[0].c === "orange" &&
      !p.bought.length,
    "fan payoffs and eight colours",
  );
  compare();
  generalReward(true);
  check(p.step === 17 && !active("red"), "general steps");
  reset(grandFinale, 3);
  check(
    g.finale &&
      raceLaps() === 1 &&
      g.set.blue === "Stogie" &&
      g.set.brown === "Dapper Doggie" &&
      g.set.white === "Smelly Cat" &&
      g.set.yellow === "The Cheese Stands Alone" &&
      g.set.orange === "The Babe" &&
      g.set.red === "El Bandito" &&
      g.set.purple === "Cubeasaurus" &&
      g.set.green === "Rolling Stoned",
    "finale market",
  );
  const one = legalRoutes("S", 100).get("F");
  const two = legalRoutes("S", 100, 0, testingWaters).get("F");
  check(one.length === 41 && two.length === 42, "dry route length");
  beginMove();
  p.step = 41;
  walk(one);
  check(
    atLink() &&
      !p.lap &&
      p.line === 10 &&
      p.step === 0 &&
      raceProgress(p) === 10,
    "first board stops",
  );
  linkTracks();
  check(atLink() && p.leg === 1, "cannot transfer for free");
  endMove();
  done();
  done();
  done();
  check(
    g.stage === "Roll" &&
      g.ps[0].id === "F" &&
      g.ps[0].leg === 1 &&
      g.ps[1].limit === 19 &&
      g.ps[0].limit === 9,
    "crossing held across rounds",
  );
  beginMove();
  // Start has rotated to Turtle. Let Turtle and Lion finish before Fox crosses.
  for (let turn = 0; turn < 2; turn++) { endMove(); done(); }
  check(i === 0, "clockwise after rotation");
  p.step = 4;
  p.swim = 1;
  act(linkTracks);
  check(
    p.step === 3 &&
      p.swim === 1 &&
      p.leg === 2 &&
      p.id === "S" &&
      board() === testingWaters &&
      raceProgress(p) === 10 &&
      p.line === 0,
    "single step changes board",
  );
  undo();
  check(atLink() && p.step === 4 && board() === stillWaters, "undo transfer");
  linkTracks();
  linkTracks();
  walk(two.slice(0, 3));
  check(
    !p.step &&
      p.id === two[2] &&
      g.ps[1].leg === 1 &&
      board(g.ps[1]) === stillWaters,
    "leftover steps and independent locations",
  );
  place("16,10");
  p.origin = "16,10";
  p.originLeg = 1;
  endMove();
  check(
    p.fan === 1 && p.credit === 2,
    "matching cell on other board is a new destination",
  );
  select(1);
  place("F");
  select(2);
  place("5,4");
  const progress = g.ps.map(raceProgress);
  round();
  check(
    g.ps.every((q, j) => q.limit === 9 + Math.max(...progress) - progress[j]),
    "cross-board catch-up",
  );
  select(0);
  render();
  check(
    document.querySelectorAll(".map .runner").length === 1,
    "isolated pins",
  );
  overview();
  check(
    document.querySelectorAll(".overview-map").length === 2 &&
      document.querySelectorAll(".overview-map .runner").length === 3,
    "overview pins",
  );
  dlg.close();
  reset();
  beginMove();
  p.step = 84;
  walk(one);
  linkTracks();
  walk(two);
  check(
    finishedRace(p) &&
      p.lap === 1 &&
      p.step === 0 &&
      p.id === "F" &&
      p.leg === 2 &&
      raceProgress(p) === 20,
    "exact 84th step",
  );
  done();
  check(g.stage !== "Finished", "finish the round");
  p.step = 85;
  walk(one);
  linkTracks();
  walk(two);
  check(
    finishedRace(p) && p.leg === 1 && p.id === "S" && p.step === 1 && !p.beyond,
    "overrun starts on first board",
  );
  walk(one.slice(0, 1));
  done();
  check(g.stage === "Finished" && i === 1 && p.beyond === 1, "overrun winner");
  reset();
  beginMove();
  for (let j = 0; j < 2; j++) {
    p.step = 84;
    walk(one);
    linkTracks();
    walk(two);
    done();
  }
  check(
    g.stage === "Roll" &&
      g.round === 2 &&
      g.ps.every(
        (q) =>
          q.leg === 1 &&
          q.id === "S" &&
          q.limit === 9 &&
          raceProgress(q) === 20,
      ),
    "tie resets board without dropping progress",
  );
  reset();
  beginMove();
  place("F");
  p.coin = 4;
  pay(4);
  grantSteps(1);
  linkTracks();
  check(p.leg === 2 && !p.coin && !p.step, "bought transfer");
  reset();
  g.stage = "Roll";
  p.state = "Push";
  p.instant = 1;
  place("F");
  linkTracks();
  check(p.leg === 2 && !p.instant, "mixed market instant transfer");
  reset();
  enterLeg(2);
  p.line = 3;
  check(prontoSteps() === 4, "Pronto uses local lines");
  reset(raceFour);
  beginMove();
  p.step = 41;
  walk(one);
  check(
    !g.finale && finishedRace(p) && p.id === "F" && !atLink(),
    "ordinary Still Waters unaffected",
  );
  reset(raceSeven);
  check(!g.finale && raceLaps() === 2, "default lap rules restored");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Tour de Cube and Grand Finale passed";
};
