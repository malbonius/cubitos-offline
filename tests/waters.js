() => {
  const previous = copy(g);
  function check(v, label) {
    if (!v) throw Error(label);
  }
  function reset() {
    g = undefined;
    count = 2;
    raceTwo(5);
    start();
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  reset();
  check(
    g.track === 5 && mapped() && g.set.blue === "Undercover Fish",
    "preset",
  );
  const m = board(),
    land = legalRoutes("S", 200),
    all = legalRoutes("S", 200, 200);
  check(land.size === 130 && all.size === 184, "map disconnected");
  for (const a of keys(m.grid)) {
    check(nearestCell(m.grid[a]) === a, "tap " + a);
    for (const b of keys(m.grid))
      if (m.adjacent(a, b)) {
        check(Math.abs(m.band(a) - m.band(b)) <= 1, "line jump " + a + " " + b);
        if (!["S", "F"].includes(a) && !["S", "F"].includes(b))
          check(m.adjacent(b, a), "missing reverse");
      }
  }
  check(land.get("F").length === 42, "dry path length");
  beginMove();
  p.step = 44;
  walk(land.get("F"));
  check(p.lap === 1 && p.step === 2 && p.id === "S", "finish");
  walk(["6,6"]);
  check(p.beyond === 1 && p.line === 0, "beyond");
  reset();
  beginMove();
  place("12,8");
  p.step = 1;
  walk(["14,8"]);
  check(p.id === "12,8" && p.step === 1, "water block");
  p.Active = [{ c: "blue", f: "Skill" }];
  total();
  check(p.swim === 2 && p.step === 3, "Undercover Fish");
  walk(["14,8", "16,8", "18,8"]);
  check(p.id === "18,8" && p.swim === 0 && p.step === 0, "water crossing");
  check(
    !legalRoutes("12,8", 3, 1).has("18,8") &&
      legalRoutes("12,8", 3, 2).has("18,8"),
    "water quota",
  );
  reset();
  beginMove();
  place("10,10");
  p.coin = 6;
  p.credit = 1;
  trigger();
  check(p.id === "10,10", "unaffordable shortcut");
  p.credit++;
  act(trigger);
  check(p.id === "16,10" && !p.credit && !p.coin, "pink");
  undo();
  check(p.id === "10,10" && p.credit === 2, "undo pink");
  trigger();
  endMove();
  check(p.fan === 1 && p.credit === 2, "pink destination");
  reset();
  beginMove();
  place("40,10");
  p.credit = 5;
  trigger();
  check(p.id === "41,5" && !p.credit, "yellow");
  place("30,6");
  p.step = 7;
  trigger();
  check(p.id === "30,4" && p.step === 0, "blue");
  endMove();
  check(p.fan === 1 && p.pending === "lose", "blue reward");
  reset();
  beginMove();
  place("11,9");
  p.step = 4;
  p.swim = 2;
  trigger();
  trigger();
  check(p.step === 8 && p.swim === 4, "jet doubled twice");
  reset();
  beginMove();
  place("22,6");
  endMove();
  check(
    p.pending === "four" && !controls().includes("gain('purple'"),
    "cost capped",
  );
  reset();
  p.Active = [{ c: "green", f: "Skill" }, die("dark"), die("light")];
  p.Roll = [die("light")];
  g.seed = 1;
  p.state = "Push";
  pushProtection();
  check(
    p.state === "Push" && p.Active[0].used && p.Roll.length === 1,
    "protected push",
  );
  g.seed = 1;
  toss();
  check(p.state === "Bust?", "protection once");
  reset();
  p.Active = ["brown", "red", "white", "yellow", "orange", "purple"].map(
    (c) => ({ c, f: "Skill" }),
  );
  p.Roll = [die("dark")];
  p.fan = 2;
  useChoice(0, "fan");
  check(
    p.fan === 3 && p.credit === 2 && p.hand === 1 && p.Active.length === 5,
    "Bark",
  );
  useChoice(1, "green");
  check(p.Discard[0].c === "green" && !p.bought.length, "Cat");
  useChoice(2, "half");
  check(p.step === 1, "Cheese");
  useChoice(3, 0);
  check(!p.Roll.length, "Beaver");
  total();
  check(p.step === 6, "Dino");
  ready();
  ready();
  lock();
  lock();
  if (p.redOffer) resolveRedOffer(true);
  check(g.compare.includes("White and green") && p.punchNext, "Punch");
  const winner = i;
  round();
  select(winner);
  p.Draw = [die("light"), die("green"), die("white"), die("light")];
  p.limit = 2;
  p.Roll = [];
  fill();
  check(p.Roll.length === 4 && drawCount(p) === 2, "bonus draw");
  round();
  select(winner);
  check(!p.punch, "bonus expired");
  g = previous;
  historyList = [];
  defaults();
  render();
  return "Testing the Waters and Race 2 passed";
};
