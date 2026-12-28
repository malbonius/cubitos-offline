(mixed = false) => {
  const previous = copy(g),
    results = [];
  function check(v, label) {
    if (!v) throw Error(label);
  }
  function effects() {
    for (let n = 0; n < 100; n++) {
      const j = p.Active.findIndex((d) => d.now);
      const r = p.Active.findIndex(responding);
      const vant = p.Active.findIndex((d) => vantDue(d));
      if (p.instant && !planImmediate(p)) p.instant = 0;
      if (planImmediate(p)) {
        if (p.id === "F") resumeAtStart(p);
        const route = legalRoutes(p.id, 100).get("F");
        check(route, "immediate route");
        walk(route.slice(0, p.instant));
      } else if (p.free) freeRoll(p.freeGreys ? p.Draw.findIndex(grey) : 0);
      else if (j >= 0) {
        if (benjaminNow(p.Active[j])) {
          const k = p.Roll.findIndex(grey);
          if (k < 0) chooseNow(j, false);
          else pinch(j, k, p.Roll[k].c === "dark" ? "1 step" : "1 coin");
        } else if (instantFace(p.Active[j])) {
          if (p.Active[j].c === "white") {
            const k = p.Roll.findIndex((d) => d.c !== "white");
            if (k < 0) catCredit(j);
            else pinch(j, k, faces[p.Roll[k].c][0]);
          } else moveCheese(j);
        } else if (cultNow(p.Active[j])) {
          if (
            has(p.Active[j], "Feathers McDoo") ||
            (!p.Draw.length && !p.Discard.length)
          )
            chooseNow(j, false);
          else useCultNow(j);
        } else if (fowlNow(p.Active[j])) {
          const d = p.Active[j];
          if (has(d, "Fluffy")) {
            if (g.stock.aqua) useFowlNow(j, "aqua");
            else chooseNow(j, false);
          } else if (has(d, "One Two Munch")) {
            if (!p.Draw.length && !p.Discard.length) chooseNow(j, false);
            else useFowlNow(j, greyRollCount() >= 2 ? "grey" : "one");
          } else if (has(d, "Pink Undead") || has(d, "Nom Nom")) {
            const c = has(d, "Pink Undead") ? "red" : "brown";
            if (g.stock[c]) useFowlNow(j, c);
            else chooseNow(j, false);
          } else useFowlNow(j);
        } else if (has(p.Active[j], "Pinch Eater")) {
          if (p.Roll.length) pinch(j, 0, faces[p.Roll[0].c][0]);
          else chooseNow(j, false);
        } else if (has(p.Active[j], "Cubeasaurus") && g.stock.white)
          borrowDie(j, "white", "Skill");
        else chooseNow(j, !has(p.Active[j], "Cubeasaurus"));
      } else if (vant >= 0) {
        const k = p.Roll.findIndex(vantTarget);
        pinch(vant, k, p.Roll[k].c === "light" ? "1 coin" : "1 step");
      } else if (r >= 0)
        respondNow(
          r,
          has(p.Active[r], cooKey) ||
            p.Active[r].c === "pink" ||
            !!(p.Draw.length + p.Discard.length),
        );
      else if (p.chilly) chillySecond();
      else if (p.wizard) wizardBonus(true);
      else if (p.leder) lederBonus(true);
      else return;
    }
    throw Error("free rolls stuck " + JSON.stringify([g.set, g.round, p]));
  }
  function runDice() {
    if (cowPairs(p) && g.stock.red) borrowCow("red", "Power");
    for (const [j, d] of p.Active.entries())
      if (has(d, "Mr Bats")) bats(j, p.fan >= 4);
    for (let n = 0; n < 100; n++) {
      const index = p.Active.findIndex(
        (d) => !d.used && has(d, "Chilly Mc Chillster"),
      );
      if (punkAvailable(p)) {
        startPunk();
        for (const z of punkZones) p[z].forEach((_, k) => pickPunk(z, k));
        finishPunk();
      } else if (index >= 0) chilly(index);
      else break;
      effects();
    }
    for (const d of [...p.Active]) {
      if (d.used) continue;
      if (has(d, "Captain Bark")) useChoice(p.Active.indexOf(d), "fan");
      if (has(d, "The Big Cheese"))
        useChoice(p.Active.indexOf(d), p.fan >= 4 ? "half" : "one");
    }
    total();
    while (peggyDue(p)) {
      const owed = p.peggyOwed;
      takePeggy(g.stock.dark ? "dark" : "light");
      check(p.peggyOwed < owed, "grey choice stalled");
    }
    p.Active.forEach((d, j) => {
      if (scrappy(d)) useScrappy(j, !!p.hand && d.c === "purple");
    });
    p.Active.forEach((d, j) => {
      if (cheeseOptions(p, d).loss)
        cheeseBoy(
          j,
          p.Roll.findIndex((v) => v.c !== "start"),
        );
    });
    for (const [j, d] of p.Active.entries())
      if (has(d, "Fat Cat") && !d.used) {
        fatCat(j, "coin");
        fatCat(j, g.stock.dark ? "dark" : g.stock.light ? "light" : "none");
      }
  }
  // Printed prices in blue, brown, green, orange, purple, red, white, yellow order.
  const markets = [
    initial,
    secondSet,
    thirdSet,
    fourthSet,
    fifthSet,
    sixthSet,
    seventhSet,
  ];
  const prices = [
    [5, 2, 4, 7, 12, 3, 5, 10],
    [9, 2, 2, 5, 12, 2, 4, 9],
    [8, 3, 2, 2, 9, 8, 5, 7],
    [7, 3, 3, 5, 14, 3, 5, 9],
    [8, 3, 5, 5, 12, 8, 3, 6],
    [6, 2, 4, 8, 13, 2, 5, 9],
    [8, 3, 4, 2, 11, 6, 5, 7],
  ];
  check(new Set(markets.flat()).size === 56, "base card coverage");
  markets.forEach((market, r) =>
    market.forEach((n, j) => check(cards[n][1] === prices[r][j], n + " price")),
  );
  // These are deliberately loaded test hands, separate from printed setups.
  // Rotate each catalogue column so every card appears in a mixed market.
  const stress = Array.from(
    { length: 9 },
    (_, r) =>
      function mixedMarket() {
        victory(0);
        for (const [j, c] of keys(setup).entries()) {
          const choices = pool(c);
          setup[c] = choices[(r + 2 * j) % choices.length];
        }
      },
  );
  const seen = new Set();
  for (const preset of mixed
    ? stress
    : [
        defaults,
        raceTwo,
        raceThree,
        raceFour,
        raceFive,
        raceSix,
        raceSeven,
        combotastic,
        suchMuchFans,
        grandFinale,
        function cult() {
          victory(0);
        },
        function now() {
          victory(1);
        },
        function flyingHigh() {
          victory(2);
        },
        function whatevs() {
          victory(3);
        },
        function birdy() {
          victory(4);
        },
        function marathon() {
          victory(4, true);
        },
        function customPeggy() {
          victory(3);
          setup.aqua = peggyKey;
        },
        function customCoo() {
          victory(1);
          setup.aqua = cooKey;
        },
      ])
    for (const size of [2, 3]) {
      g = undefined;
      count = size;
      preset();
      start();
      if (mixed) {
        for (const n of vals(g.set)) seen.add(n);
        for (const q of g.ps) {
          for (const c of keys(setup)) {
            q.Draw.unshift(die(c));
            g.stock[c]--;
          }
          q.Draw.unshift(die("white"));
          g.stock.white--;
        }
      }
      g.seed = 200 + size + (mixed ? 7 * stress.indexOf(preset) : 0);
      g.first = 0;
      g.round = 0;
      round();
      const routes = legalRoutes("S", 100);
      const path =
        board() === islandHopper
          ? null
          : board() === rightMap
            ? ["S", ...routes.get("20,6"), "S"]
            : ["S", ...routes.get("F")];
      const secondPath = g.finale
        ? ["S", ...legalRoutes("S", 100, 0, board({ leg: 2 })).get("F")]
        : null;
      const supply = (c) =>
        g.stock[c] + g.ps.flatMap(all).filter((d) => d.c === c).length;
      const stock = keys(g.stock).map(supply);
      while (g.stage !== "Finished" && g.round <= 150) {
        together();
        for (let j = 0; j < size; j++) {
          effects();
          if (p.instant) p.instant = 0;
          for (
            let n = 0;
            n < 100 &&
            p.Roll.length &&
            (p.must || (n < 9 && (!risk() || p.Roll.length >= 6)));
            n++
          ) {
            const green = p.Active.findIndex(benjamin);
            if (green >= 0) pushGreen(green);
            const guard = p.Active.findIndex((d, k) => canProtect(k));
            if (guard !== -1) {
              const target =
                p.Active[guard].f === "Power" ? repeatTargets()[0] : undefined;
              protectNext(guard, target);
              effects();
              if (!p.Roll.length) break;
            }
            toss();
            while (rescues().length && all(p).some(grey)) rescueRoll(true);
            if (p.state === "Bust?") {
              if (p.Active.some((d) => has(d, "Keep On Rollin"))) keepRolling();
              else {
                if (p.Active.some(unusedPunk)) punkBust();
                else bust();
                break;
              }
            }
            effects();
            if (p.instant) p.instant = 0;
          }
          ready();
        }
        check(g.stage === "Run", "roll phase");
        for (let j = 0; j < size; j++) {
          runDice();
          lock();
        }
        check(
          g.stage === "Compare",
          "swords " + JSON.stringify([g.set, g.round, p]),
        );
        if (g.takeThat) {
          chooseDonor(takeTargets()[0]);
          if (g.takeThat) {
            const z = zones.find((z) => p[z].some((d) => eligibleGift(z, d)));
            giveToWinner(
              z,
              p[z].findIndex((d) => eligibleGift(z, d)),
            );
          }
        }
        for (const j of order()) {
          select(j);
          if (p.redOffer) resolveRedOffer(true);
          if (p.crabby) {
            targetCrabby(crabbyTargets()[0]);
            const z = zones.find((z) =>
              p[z].some((d) => grey(d) && canGive(d)),
            );
            if (z) resolveCrabby(z, p[z].findIndex(grey));
            else resolveCrabby();
          }
          if (p.bandito) bandito(true);
          if (p.general) generalReward(true);
          if (p.returnRed) {
            const z = ["Active", "Roll", "Discard", "Draw"].find((z) =>
              p[z].some((d) => d.c === "red"),
            );
            check(z, "missing red die");
            returnRedDie(
              z,
              p[z].findIndex((d) => d.c === "red"),
            );
          }
          if (p.jacques) {
            for (const z of zones) p[z].forEach((_, k) => pickJacques(z, k));
            finishJacques();
            effects();
          }
          runDice();
        }
        check(
          comparePending() == null,
          "comparison incomplete " +
            JSON.stringify([g.set, g.round, g.ps[comparePending()]]),
        );
        beginMove();
        for (let j = 0; j < size; j++) {
          check(p.state === "Move", "wrong movement order");
          if (g.set.aqua === "Decision Pigeon") {
            const to = [...pigeonRoutes().keys()].find(
              (id) => path.indexOf(id) > path.indexOf(p.id),
            );
            if (to) {
              p.pigeonPicking = true;
              movePigeon(to);
              check(p.id === to, "pigeon move");
            }
          }
          if (g.track === 1) {
            // Follow the black branch and then the dry route. Optional manual card effects are skipped.
            for (let k = 0; p.step > 0 && k < 20; k++) {
              if (atLink()) {
                linkTracks();
                continue;
              }
              if (board() === aheadCurve) {
                const start = secondPath.indexOf(p.id);
                walk(secondPath.slice(start + 1, start + 1 + p.step));
                continue;
              }
              if (special()) {
                const option = [special()].flat()[0];
                if (!canPay(option)) break;
                trigger();
                continue;
              }
              const m = legalRoutes(p.id, 100);
              const target = ["2,3", "5,0", "9,5", "F"].find((id) => m.has(id));
              check(target, "No island route " + p.id);
              walk(m.get(target).slice(0, p.step));
            }
          } else if (g.finale) {
            while (p.step > 0) {
              const remaining = p.step;
              if (atLink()) linkTracks();
              else {
                const route = runnerTrack() === 5 ? secondPath : path;
                const start = route.indexOf(p.id);
                check(start >= 0, "wrong board for runner");
                walk(route.slice(start + 1, start + 1 + p.step));
              }
              check(p.step < remaining, "Grand Finale stuck");
            }
          } else {
            const start = path.indexOf(p.id);
            check(start >= 0, "route position");
            walk(path.slice(start + 1, start + 1 + p.step));
            if (p.lap && p.step) walk(path.slice(1, 1 + p.step));
          }
          endMove();
          if (p.pending === "pit") takePit(g.stock.dark ? "dark" : "light");
          while (p.pending) resolveChoice();
          if (p.bonus) p.bonus = 0; // Skip optional Bob rewards.
          if (schmutzDue()) schmutz(schmutzDue());
          while (beaverDue() || schmutzDue()) {
            if (schmutzDue()) {
              schmutz(schmutzDue());
              continue;
            }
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
          g.ps.every(
            (q) =>
              q.credit >= 0 &&
              q.coin >= 0 &&
              q.bought.length <= 2 &&
              new Set(q.bought).size === q.bought.length,
          ),
          "payment or purchases",
        );
        check(
          vals(g.stock).every((n) => n >= 0),
          "negative supply",
        );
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
      check(p.lap >= raceLaps(), "no winner before the last lap");
      results.push(
        (mixed ? "mixed " + (stress.indexOf(preset) + 1) : preset.name) +
          " (" +
          size +
          ") " +
          g.round +
          " rounds",
      );
    }
  if (mixed) check(seen.size === 86, "all mixed markets");
  g = previous;
  defaults();
  historyList = [];
  render();
  return results;
};
