() => {
  const saved = copy(g);
  function ok(v, label) {
    if (!v) throw Error(label);
  }
  function reset(run = false) {
    g = undefined;
    count = 3;
    victory(1);
    start();
    g.first = 0;
    select(0);
    for (const q of g.ps) {
      for (const z of zones) q[z] = [];
      q.state = run ? "Abilities" : "Push";
    }
    g.stage = run ? "Run" : "Roll";
    g.seed = 7;
  }
  function add(c, f = "Skill") {
    const d = { c, f };
    activateDie(d);
    return d;
  }
  reset();
  ok(
    vals(g.set).every((n) => newCard(n) || initial.includes(n)),
    "ten cards guided",
  );
  add("white");
  p.Roll = [die("white"), die("orange"), die("yellow")];
  pinch(0, 0, "Skill");
  pinch(0, 1, "1 step");
  ok(
    p.Roll.length === 3 && p.Active[0].now,
    "white and invalid faces excluded",
  );
  pinch(0, 1, "Skill");
  pinch(1, 1, "Power");
  ok(
    p.Active[2].now && !p.Active[1].now && p.Roll[0].c === "white",
    "Cat to Pinch to Cheese",
  );
  add("dark", "1 step");
  add("light", "1 coin");
  add("start", "Blank");
  add("orange", "Blank");
  ok(cheeseColours().length === 5, "one grey, unique start, duplicates");
  moveCheese(2);
  ok(
    p.instant === 5 && routeBudget() === 5 && hasImmediate(p),
    "immediate steps",
  );
  ready();
  toss();
  walk(["8,1"]);
  ok(
    p.state === "Push" && p.id === "S" && p.instant === 5 && g.seed === 7,
    "no pass, push or water",
  );
  act(() => walk(["9,1", "9,2"]));
  ok(p.instant === 3 && !p.credit, "no instant reward");
  undo();
  ok(p.id === "S" && p.instant === 5, "undo route");
  walk(legalRoutes("S", 100).get("F").slice(0, 5));
  ok(!hasImmediate(p) && !p.step, "spent immediately");
  reset();
  add("yellow");
  moveCheese(0);
  walk(["9,1"]);
  ok(!p.credit, "deferred credits");
  beginMove();
  endMove();
  ok(p.credit === 2, "normal reward");
  reset();
  add("yellow");
  p.id = "8,15";
  moveCheese(0);
  walk(["F"]);
  ok(
    p.id === "F" && finishedRace(p) && g.stage === "Roll",
    "finish waits for other runners",
  );
  reset();
  add("aqua");
  add("white");
  chooseNow(1, false);
  ok(!hasImmediate(p), "decline gives nothing");
  add("white");
  catCredit(2);
  catCredit(2);
  ok(p.credit === 1 && p.Active[0].responses === 1, "used only once");
  respondNow(0, false);
  ok(!hasImmediate(p), "decline empty deck");
  reset();
  add("purple");
  borrowDie(0, "aqua", "Skill");
  ok(!hasImmediate(p) && p.Active[1].borrowed, "no retroactive trigger");
  add("orange");
  p.Roll = [die("aqua")];
  pinch(2, 0, "Skill");
  ok(
    p.Active[1].responses === 1 && !p.Active[3].responses,
    "only earlier Justice",
  );
  add("white");
  catCredit(4);
  ok(
    p.Active[1].responses === 2 && p.Active[3].responses === 1,
    "independent bonuses",
  );
  p.Draw = [die("white")];
  respondNow(3, true);
  freeRoll(0);
  ok(p.Active[5].now && p.Active[1].responses === 2, "roll into Cat");
  catCredit(5);
  ok(
    p.Active[1].responses === 3 && p.Active[3].responses === 1,
    "nested responses",
  );
  reset();
  add("green", "Power");
  add("aqua");
  add("white");
  chooseNow(2, false);
  p.Roll = [die("light")];
  protectNext(0, 2);
  catCredit(2);
  ok(p.Active[1].responses === 2 && p.protectedNext, "PiNOWple and copied Now");
  p.Draw = [die("light")];
  respondNow(1, true);
  freeRoll(0);
  respondNow(1, false);
  ok(!hasImmediate(p) && p.protectedNext, "protected through the free roll");
  reset();
  for (const colours of [
    ["red", "pink"],
    ["pink", "red"],
  ]) {
    reset();
    p.Roll = colours.map((c) => die(c));
    toss();
    ok(
      p.Active.find((d) => d.c === "pink").responses === 1,
      "simultaneous in either order",
    );
  }
  reset();
  add("red");
  add("pink", "Power");
  ok(!hasImmediate(p), "no earlier red");
  add("pink");
  add("red");
  add("red", "Power");
  ok(
    p.Active[1].responses === 2 && p.Active[2].responses === 2,
    "all combinations",
  );
  respondNow(2, false);
  respondNow(1, true);
  respondNow(1, true);
  respondNow(2, true);
  ok(
    !hasImmediate(p) && p.credit === 3 && p.pinkCost === 1,
    "power paid once without draw",
  );
  p.step = 4;
  beginMove();
  ok(p.step === 3 && p.pinkLost === 1, "pay once during Move");
  reset();
  add("pink", "Power");
  add("purple");
  borrowDie(1, "red", "Blank");
  ok(!swords(p) && p.Active[0].responses === 1, "temporary blank red");
  p.Draw = [die("red")];
  p.Discard = [die("yellow")];
  respondNow(0, true);
  freeRoll(0);
  ok(
    p.batch.length === 1 && p.free === 1 && p.Draw[0].c === "yellow",
    "partial selection",
  );
  const before = JSON.stringify(g);
  act(() => freeRoll(0));
  const after = JSON.stringify(g);
  ok(
    p.Active[0].responses === 1 && p.Active.at(-1).now && p.state === "Push",
    "group activates red and yellow",
  );
  undo();
  ok(before === JSON.stringify(g), "undo restores partial group");
  freeRoll(0);
  ok(after === JSON.stringify(g), "same dice on replay");
  respondNow(0, false);
  moveCheese(4);
  ok(
    p.instant === 4 && p.pinkCost === 1,
    "prior pink cost does not reduce instant move",
  );
  walk(legalRoutes("S", 100).get("F").slice(0, 4));
  p.step = 2;
  total();
  beginMove();
  ok(
    p.step === 5 && p.pinkLost === 1,
    "four from purple less pink cost plus original steps",
  );
  reset(true);
  add("blue");
  add("aqua");
  p.Roll = [die("yellow"), die("light")];
  g.seed = 8;
  chilly(0);
  ok(p.chilly && p.Active[2].now && p.Roll.length === 1, "first roll");
  moveCheese(2);
  chillySecond();
  lock();
  ok(
    p.chilly && p.instant === 3 && p.state === "Abilities",
    "no lock while moving",
  );
  walk(legalRoutes("S", 100).get("F").slice(0, 3));
  chillySecond();
  ok(p.chilly, "resolve bonus before second roll");
  p.Draw = [die("light")];
  respondNow(1, true);
  freeRoll(0);
  ok(p.Roll.length === 2 && p.chilly, "new miss joins original miss");
  chillySecond();
  total();
  ok(
    !p.chilly && p.coin === 5 && p.Roll.length === 2,
    "two misses and independent Run money",
  );
  reset(true);
  add("pink");
  add("aqua");
  add("white");
  p.Roll = [die("red")];
  pinch(2, 0, "Power");
  lock();
  ok(i === 0 && p.state === "Abilities", "both responses before swords");
  respondNow(0, true);
  respondNow(1, false);
  lock();
  lock();
  lock();
  resolveRedOffer(true);
  ok(
    g.swordTotals.join() === "1,0,0" &&
      p.credit === 4 &&
      p.step === 2 &&
      !active("red"),
    "Soldier now counts set face",
  );
  reset(true);
  add("blue");
  add("pink");
  p.Roll = [die("red")];
  lock();
  lock();
  lock();
  chilly(0);
  ok(
    comparePending() === 0 && g.swordTotals.join() === "0,0,0",
    "frozen totals",
  );
  respondNow(1, false);
  chillySecond();
  ok(comparePending() == null && !p.credit, "finish after comparison");
  reset();
  delete g.guidedNow;
  add("white");
  add("yellow");
  add("pink");
  add("red");
  ok(!hasImmediate(p) && !newCard("Cat Now"), "old round");
  round();
  ok(g.guidedNow && newCard("Cat Now"), "next round");
  g = saved;
  defaults();
  historyList = [];
  render();
  return "Do it NOW! cards, immediate routes, chains, sword timing and old saves passed";
};
