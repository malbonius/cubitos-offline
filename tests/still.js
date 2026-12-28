() => {
  const previous = copy(g);
  function check(v, label) {
    if (!v) throw Error(label);
  }
  function reset(n = 2) {
    g = undefined;
    count = n;
    raceFour();
    start();
  }
  function place(id) {
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
  }
  reset(3);
  const m = board(),
    ids = keys(m.grid),
    dry = legalRoutes("S", 200),
    wet = legalRoutes("S", 200, 200);
  check(
    mapped() &&
      m === stillWaters &&
      keys(g.set).length === 8 &&
      g.set.blue === "Bahama Llama" &&
      g.set.red === "Jacques Couteau",
    "Race 4 preset",
  );
  check(
    g.ps.every(
      (q) => q.id === "S" && q.pos[0] < 20 && q.pos[1] > 90 && !q.line,
    ),
    "three starts",
  );
  check(
    nearestCell([10, 90]) === "S" &&
      nearestCell([27, 94]) === "S" &&
      nearestCell([76, 16]) === "F" &&
      nearestCell([90, 3]) === "F",
    "stepped endpoint taps",
  );
  check(
    dry.size === 96 &&
      wet.size === 168 &&
      m.water.size === 69 &&
      ids.length === 169,
    "connectivity",
  );
  check(
    dry.get("F").length === 41 && wet.get("F").length === 23,
    "route lengths",
  );
  check(
    [...legalRoutes("S", 1)].length === 4 && legalRoutes("S", 1, 1).size === 5,
    "start exits",
  );
  check(
    ids.filter((id) => m.adjacent(id, "F")).join("|") ===
      "17,16|19,16|18,17|19,18",
    "finish entrances",
  );
  check(
    ids
      .filter((id) => id !== "S" && !dry.has(id) && !m.water.has(id))
      .join("|") === "0,13|2,13|1,14",
    "island",
  );
  check(!m.adjacent("5,6", "11,6") && !m.adjacent("13,18", "17,18"), "gaps");
  check(
    keys(m.reward).length === 19 &&
      keys(m.reward).every((id) => m.grid[id] && !m.water.has(id)),
    "reward locations",
  );
  for (const a of ids) {
    check(nearestCell(m.grid[a]) === a, "tap " + a);
    check(!m.water.has(a) || !dry.has(a), "dry " + a);
    for (const b of ids)
      if (m.adjacent(a, b)) {
        check(Math.abs(m.band(a) - m.band(b)) <= 1, "line " + a + " to " + b);
        if (a !== "S" && b !== "F") check(m.adjacent(b, a), "return edge");
      }
  }
  check(
    dry
      .get("F")
      .map(m.band)
      .filter((n, i, a) => n !== a[i - 1])
      .join() === "0,1,2,3,4,5,6,7,8,9,10",
    "red lines",
  );
  const old = copy(g);
  delete old.stillMapped;
  for (const q of old.ps) q.pos = [19, 92];
  const mid = copy(old);
  mid.ps[1].id = "15.3,63";
  mid.ps[1].pos = [15.3, 63];
  const snapshot = JSON.stringify(mid.ps);
  check(
    !migrateLines(mid).stillMapped && JSON.stringify(mid.ps) === snapshot,
    "manual race preserved",
  );
  check(
    migrateLines(old).stillMapped && old.ps.every((q) => q.pos === m.grid.S),
    "unmoved save",
  );
  reset();
  beginMove();
  p.step = 1;
  walk(["3,2"]);
  check(p.id === "S" && p.step === 1, "blocked water");
  p.Active = [{ c: "blue", f: "Skill" }];
  total();
  walk(["3,2", "5,2"]);
  check(
    p.id === "3,2" && p.step === 1 && !p.swim && p.coin === 3,
    "Bahama Llama",
  );
  walk(["4,3"]);
  check(!p.step && p.id === "4,3", "ordinary exit");
  place("7,12");
  check(
    movementOptions().includes("Surrounded") && !legalRoutes(p.id, 3).size,
    "water warning",
  );
  reset();
  beginMove();
  place("19,0");
  p.step = 4;
  p.swim = 1;
  trigger();
  trigger();
  check(p.step === 8 && p.swim === 2, "jet once");
  reset();
  beginMove();
  place("1,10");
  check(movementOptions().includes("island"), "advance warning");
  p.coin = 5;
  p.credit = 2;
  trigger();
  check(p.id === "1,10" && p.coin === 5, "blue cost");
  p.credit = 3;
  act(trigger);
  check(
    p.id === "0,13" && !p.coin && !p.credit && p.line === 6,
    "blue destination",
  );
  undo();
  check(p.id === "1,10" && p.coin === 5 && p.credit === 3, "undo blue");
  trigger();
  check(legalRoutes(p.id, 30).size === 2, "island exits");
  p.step = 1;
  walk(["1,14"]);
  p.credit = 14;
  trigger();
  check(p.id === "1,14" && p.line === 7, "yellow cost");
  p.coin = 1;
  trigger();
  check(!p.credit && !p.coin && p.id === "5,16" && p.line === 8, "yellow exit");
  endMove();
  done();
  endMove();
  done();
  check(p.limit === 17, "catch-up");
  for (const [id, fan, credit, pending] of [
    ["20,1", 1, 0, "lose"],
    ["19,8", 2, 1],
    ["20,13", 1, 2],
    ["1,6", 0, 5],
    ["2,13", 0, 0, "free"],
  ]) {
    reset();
    beginMove();
    place(id);
    endMove();
    check(
      p.fan === fan && p.credit === credit && p.pending == pending,
      "reward " + id,
    );
  }
  reset();
  beginMove();
  place("5,18");
  endMove();
  for (let n = 0; n < 3; n++) {
    check(p.pending === "lose", "loss " + n);
    resolveChoice();
  }
  check(!p.pending, "losses resolved");
  reset();
  beginMove();
  place("1,6");
  p.origin = p.id;
  endMove();
  check(!p.credit, "no repeat reward");
  reset();
  beginMove();
  p.step = 41;
  act(() => walk(dry.get("F")));
  check(
    p.lap === 1 &&
      p.id === "F" &&
      p.pos[0] > 80 &&
      p.pos[1] < 6 &&
      p.line === 10,
    "exact finish",
  );
  undo();
  check(!p.lap && p.id === "S" && p.step === 41, "undo route");
  walk(dry.get("F"));
  endMove();
  done();
  check(g.stage !== "Finished", "complete round");
  p.step = 42;
  walk(dry.get("F"));
  check(p.id === "S" && p.step === 1 && p.lap === 1, "restart");
  walk(["3,0"]);
  endMove();
  done();
  check(g.stage === "Finished" && p.beyond === 1, "overrun winner");
  reset();
  beginMove();
  for (let n = 0; n < 2; n++) {
    p.step = 41;
    walk(dry.get("F"));
    endMove();
    done();
  }
  check(
    g.round === 2 &&
      g.ps.every((q) => q.id === "S" && !q.line && q.limit === 9),
    "tie",
  );
  g = previous;
  defaults();
  historyList = [];
  render();
  return "Still Waters Run Deep passed";
};
