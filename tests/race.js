() => {
  function check(v, t) {
    if (!v) throw Error(t);
  }
  const previous = copy(g);
  const route = routesFrom("S", 200);
  check(route.size === keys(grid).length - 1, "unreachable space");
  for (const id of keys(grid)) {
    const steps = routesFrom(id, 1);
    for (const target of steps.keys()) {
      check(!water.includes(target), "walked on water");
      if (id !== "S" && target !== "S")
        check(
          Math.abs(band(target) - band(id)) <= 1,
          "line jump " + id + " " + target,
        );
    }
  }
  check(!bobTargets("30,4").includes("30,6"), "Bob crossed central barrier");
  check(bobTargets("34,6").includes("30,6"), "Bob blocked by water");
  check(!bobTargets("30,6").includes("30,6"), "Bob claimed own space");
  check(routesFrom("34,6", 2).get("30,6") === undefined, "walked across water");
  check(!routesFrom("20,6", 2).has("26,6"), "crossed finish in one route");
  for (const n of [2, 3]) {
    g = undefined;
    count = n;
    defaults();
    start();
    act(together);
    const state = JSON.stringify(g);
    undo();
    act(together);
    check(state === JSON.stringify(g), "randomness changed");
    for (let j = 0; j < n; j++) {
      p.Active = [{ c: "red", f: "Skill" }];
      ready();
    }
    for (let j = 0; j < n; j++) lock();
    check(
      g.turn === g.first &&
        p.step === 2 &&
        p.credit === 3 &&
        swords(p) === 0 &&
        g.swordTotals[g.first] === 1,
      "Mr Soldier",
    );
    beginMove();
    for (let j = 0; j < n; j++) {
      finish();
      done();
    }
    check(g.round === 2, "tied finish");
    p.Active = [die("dark"), die("dark"), die("light")];
    p.Roll = [die("light")];
    p.state = "Push";
    g.seed = 1;
    toss();
    check(p.state === "Bust?", "bust missing");
    bust();
    check(p.fan === 1, "fan");
  }
  g = undefined;
  count = 2;
  start();
  fill();
  toss();
  ready();
  fill();
  toss();
  ready();
  total();
  lock();
  total();
  lock();
  beginMove();
  p.step = 100;
  walk(route.get("20,6"));
  walk(["S"]);
  check(p.lap === 1, "lap missing");
  walk(["26,6"]);
  check(p.beyond === 1, "overrun missing");
  endMove();
  done();
  finish();
  done();
  check(g.stage === "Finished" && p.beyond === 1, "wrong winner");
  g = undefined;
  start();
  beginMove();
  p.id = "10,0";
  p.bonus = 2;
  endMove();
  check(p.pending === "lose", "double loss 1");
  resolveChoice();
  check(p.pending === "lose", "double loss 2");
  resolveChoice();
  check(!p.pending, "reward stuck");
  p.id = "34,0";
  claim(reward[p.id]);
  check(p.fan === 1 && p.pending === "lose", "split reward");
  resolveChoice();
  p.id = "34,6";
  applyBob("30,6");
  applyBob("30,6");
  check(p.credit === 2 && p.bonus === 0, "repeat Bob");
  p.coin = 4;
  gain("brown", true);
  check(p.coin === 2 && p.Discard.length === 1 && p.credit === 2, "buy");
  p.Active = [
    { c: "brown", f: "Skill" },
    { c: "white", f: "Skill" },
    { c: "purple", f: "Skill" },
  ];
  total();
  total();
  check(p.coin === 5 && p.step === 6 && p.Active.length === 2, "guided skills");
  g = previous;
  historyList = [];
  render();
  return keys(grid).length;
};
