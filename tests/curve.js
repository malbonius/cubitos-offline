() => {
  const previous = copy(g);
  function check(v, label) {
    if (!v) throw Error(label);
  }
  function reset(n = 2) {
    g = undefined;
    count = n;
    raceTwo();
    start();
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  reset(3);
  const m = board();
  check(mapped() && m === aheadCurve && g.track === 0, "Race 2 board");
  check(
    g.ps.every(
      (q) => q.id === "S" && q.pos[0] < 10 && q.pos[1] === 50 && !q.line,
    ),
    "three left-hand starts",
  );
  check(
    nearestCell([39, 86]) === "F" && nearestCell([8, 50]) === "S",
    "endpoint tap",
  );
  const dry = legalRoutes("S", 200),
    wet = legalRoutes("S", 200, 200);
  check(
    dry.size === 143 && wet.size === 160 && m.water.size === 17,
    "map connectivity",
  );
  check(
    dry.get("F").length === 36 && wet.get("F").length === 28,
    "shortest paths",
  );
  const ids = keys(m.grid);
  check(
    ids.filter((id) => m.adjacent("S", id)).join("|") === "5,3|6,4|6,6|5,7",
    "start exits",
  );
  check(
    ids.filter((id) => m.adjacent(id, "F")).join("|") === "20,8|19,9|20,10",
    "finish entrances",
  );
  for (const id of ids) {
    check(nearestCell(m.grid[id]) === id, "tap " + id);
    check(id === "S" || dry.has(id) !== m.water.has(id), "dry route " + id);
    for (const target of ids)
      if (m.adjacent(id, target)) {
        check(
          Math.abs(m.band(id) - m.band(target)) <= 1,
          "red line " + id + " to " + target,
        );
        if (id !== "S" && target !== "F")
          check(m.adjacent(target, id), "reverse edge");
      }
  }
  check(
    dry
      .get("F")
      .map(m.band)
      .filter((n, i, a) => n !== a[i - 1])
      .join() === "0,1,2,3,4,5,6,7,8,9",
    "progress",
  );
  check(
    !m.adjacent("13,7", "21,7") && !m.adjacent("17,5", "21,5"),
    "void crossings",
  );
  const legacy = copy(g);
  delete legacy.curveMapped;
  legacy.ps.forEach((q) => (q.pos = [40, 87]));
  const mid = copy(legacy);
  mid.ps[0].id = "52.3,42";
  mid.ps[0].pos = [52.3, 42];
  check(
    upgradeCurve(legacy).curveMapped && legacy.ps.every((q) => q.pos[0] === 7),
    "unmoved save",
  );
  check(
    !upgradeCurve(mid).curveMapped &&
      mid.ps[0].pos[0] === 52.3 &&
      mid.ps[1].pos[0] === 7,
    "manual save",
  );
  reset();
  beginMove();
  p.step = 36;
  act(() => walk(dry.get("F")));
  check(
    p.id === "F" && p.pos[1] > 80 && p.line === 9 && p.lap === 1 && !p.beyond,
    "exact finish",
  );
  undo();
  check(p.id === "S" && p.step === 36 && !p.lap, "undo finish");
  walk(dry.get("F"));
  endMove();
  done();
  check(g.stage !== "Finished", "opponent still plays");
  p.step = 37;
  walk(dry.get("F"));
  check(p.step === 1 && p.id === "S" && p.lap === 1, "overrun starts left");
  walk(["5,7"]);
  endMove();
  done();
  check(g.stage === "Finished" && p.beyond === 1, "overrun winner");
  reset();
  beginMove();
  for (let n = 0; n < 2; n++) {
    p.step = 36;
    walk(dry.get("F"));
    endMove();
    done();
  }
  check(
    g.round === 2 && g.ps.every((q) => q.id === "S" && q.limit === 9),
    "tie starts left",
  );
  reset();
  beginMove();
  place("40,0");
  p.step = 5;
  trigger();
  check(p.id === "40,0", "blue cost");
  p.step = 6;
  trigger();
  check(p.id === "40,10" && !p.step && p.line === 6, "blue shortcut");
  endMove();
  check(p.pending === "free", "blue destination");
  reset();
  beginMove();
  place("12,10");
  p.coin = 8;
  p.credit = 4;
  trigger();
  check(p.id === "12,10", "pink cost");
  p.credit++;
  trigger();
  check(
    !p.coin && !p.credit && p.id === "21,5" && p.line === 3,
    "pink shortcut",
  );
  endMove();
  check(
    p.pending === "eight" && availableRewardDice().every((c) => cost(c) <= 8),
    "pink reward",
  );
  for (const [id, max] of [
    ["5,1", 5],
    ["11,1", 4],
    ["21,5", 8],
  ]) {
    reset();
    beginMove();
    place(id);
    endMove();
    check(
      gainCaps[p.pending] === max &&
        keys(g.stock).every(
          (c) => availableRewardDice().includes(c) === cost(c) <= max,
        ),
      "gain cap " + max,
    );
  }
  reset();
  beginMove();
  place("5,9");
  endMove();
  check(p.fan === 2 && p.credit === 1, "two fans");
  reset();
  beginMove();
  place("6,10");
  endMove();
  check(p.pending === "lose", "first loss");
  resolveChoice();
  check(p.pending === "lose", "second loss");
  reset();
  beginMove();
  place("11,3");
  p.step = 2;
  walk(["13,3"]);
  check(p.id === "11,3", "blocked water");
  grantSteps(2, true);
  walk(["13,3", "15,3", "17,3"]);
  check(p.id === "17,3" && p.step === 1 && !p.swim, "water budget");
  endMove();
  done();
  endMove();
  done();
  check(p.limit === 11, "catch-up after two lines");
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Ahead of the Curve passed";
};
