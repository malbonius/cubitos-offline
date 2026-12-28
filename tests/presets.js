() => {
  const previous = copy(g),
    results = [];
  function check(v, label) {
    if (!v) throw Error(label);
  }
  function effects() {
    for (let n = 0; n < 100; n++) {
      const j = p.Active.findIndex((d) => d.now);
      if (p.free) freeRoll(0);
      else if (j >= 0) {
        if (has(p.Active[j], "Cubeasaurus") && g.stock.white)
          borrowDie(j, "white", "Skill");
        else chooseNow(j, !has(p.Active[j], "Cubeasaurus"));
      } else if (p.wizard) wizardBonus(true);
      else if (p.leder) lederBonus(true);
      else return;
    }
    throw Error("free rolls stuck");
  }
  function runDice() {
    if (cowPairs(p) && g.stock.red) borrowCow("red", "Power");
    for (const [j, d] of p.Active.entries())
      if (has(d, "Mr Bats")) bats(j, p.fan >= 4);
    total();
    for (const [j, d] of p.Active.entries())
      if (has(d, "Fat Cat") && !d.used) {
        fatCat(j, "coin");
        fatCat(j, g.stock.dark ? "dark" : g.stock.light ? "light" : "none");
      }
  }
  for (const preset of [raceThree, raceFour, raceFive, raceSix])
    for (const size of [2, 3]) {
      g = undefined;
      count = size;
      preset();
      start();
      g.seed = 200 + size;
      g.first = 0;
      g.round = 0;
      round();
      const path = ["S", ...legalRoutes("S", 100).get("F")];
      const supply = (c) =>
        g.stock[c] + g.ps.flatMap(all).filter((d) => d.c === c).length;
      const stock = keys(g.stock).map(supply);
      while (g.stage !== "Finished" && g.round <= 80) {
        together();
        for (let j = 0; j < size; j++) {
          effects();
          for (
            let n = 0;
            n < 100 &&
            p.Roll.length &&
            (p.must || (n < 9 && (!risk() || p.Roll.length >= 6)));
            n++
          ) {
            toss();
            while (rescues().length && all(p).some(grey)) rescueRoll(true);
            if (p.state === "Bust?") {
              if (p.Active.some((d) => has(d, "Keep On Rollin"))) keepRolling();
              else {
                bust();
                break;
              }
            }
            effects();
          }
          ready();
        }
        check(g.stage === "Run", "roll phase");
        for (let j = 0; j < size; j++) {
          runDice();
          lock();
        }
        check(g.stage === "Compare", "swords");
        for (const j of order()) {
          select(j);
          if (p.crabby) {
            targetCrabby(crabbyTargets()[0]);
            const z = zones.find((z) =>
              p[z].some((d) => grey(d) && canGive(d)),
            );
            if (z) resolveCrabby(z, p[z].findIndex(grey));
            else resolveCrabby();
          }
          if (p.general) generalReward(true);
          if (p.returnRed && p.Active.some((d) => d.c === "red"))
            returnRedDie(
              "Active",
              p.Active.findIndex((d) => d.c === "red"),
            );
          if (p.jacques) {
            for (const z of zones) p[z].forEach((_, k) => pickJacques(z, k));
            finishJacques();
            effects();
          }
          runDice();
        }
        check(comparePending() == null, "comparison incomplete");
        beginMove();
        for (let j = 0; j < size; j++) {
          check(p.state === "Move", "wrong movement order");
          const start = path.indexOf(p.id);
          check(start >= 0, "route position");
          walk(path.slice(start + 1, start + 1 + p.step));
          if (p.lap && p.step) walk(path.slice(1, 1 + p.step));
          endMove();
          while (p.pending) resolveChoice();
          while (beaverDue()) {
            const z = zones.find((z) => p[z].some((d) => d.c !== "start"));
            payBeaver(
              z,
              p[z].findIndex((d) => d.c !== "start"),
            );
          }
          const available = keys(g.set)
            .filter((c) => g.stock[c] && cost(c) <= p.coin + p.credit)
            .sort((a, b) => cost(b) - cost(a));
          if (available.length) gain(available[0], true);
          done();
        }
        check(
          stock.every((n, j) => n === supply(keys(g.stock)[j])),
          "stock conservation",
        );
        check(
          g.ps.flatMap(all).filter((d) => d.c === "start").length === 1,
          "start die count",
        );
        check(!g.ps.flatMap(all).some((d) => d.borrowed), "temporary die left");
      }
      check(g.stage === "Finished", preset.name + " did not finish");
      results.push(preset.name + " (" + size + ") " + g.round + " rounds");
    }
  g = previous;
  defaults();
  historyList = [];
  render();
  return results;
};
