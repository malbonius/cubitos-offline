const rightMap = {
  grid: {
    ...grid,
    ...Object.fromEntries(
      water.map((k) => {
        const [x, y] = k.split(",").map(Number);
        return [k, [1.6 + 2.235 * x, 5.9 + 8.87 * y]];
      }),
    ),
  },
  water: new Set(water),
  band,
  adjacent,
  reward,
  finish: "S",
  specials: {},
};
const board = (q = p) =>
  runnerTrack(q) === 1
    ? islandHopper
    : runnerTrack(q) === 3
      ? pitsPerils
      : runnerTrack(q) === 0
        ? aheadCurve
        : runnerTrack(q) === 4
          ? stillWaters
          : runnerTrack(q) === 5
            ? testingWaters
            : rightMap;
const stepsInWater = () => (p.instant ? 0 : Math.min(p.step, p.swim || 0));
function grantSteps(n, swim = false) {
  const value = n * (p.jetStart ? 2 : 1);
  p.step += value;
  if (swim) p.swim = (p.swim || 0) + value;
}
function spendSteps(n, wet = false) {
  if (wet) p.swim -= n;
  p.step -= n;
  p.swim = Math.min(p.step, p.swim || 0);
}
// Retain a longer dry approach if a shorter route would exhaust the water allowance.
function legalRoutes(origin, limit, quota = 0, map = board()) {
  const paths = new Map(),
    best = new Map([[origin, 0]]),
    queue = [{ a: origin, path: [], wet: 0 }];
  const all = Object.keys(map.grid);
  for (const { a, path, wet } of queue) {
    if (path.length >= limit || (path.length && a === map.finish)) continue;
    for (const b of all) {
      if (!map.adjacent(a, b)) continue;
      const next = wet + Number(map.water.has(b));
      if (next > quota || next >= (best.get(b) ?? Infinity)) continue;
      const route = [...path, b];
      best.set(b, next);
      if (!paths.has(b) || paths.get(b).length === route.length)
        paths.set(b, route);
      queue.push({ a: b, path: route, wet: next });
    }
  }
  return paths;
}
function nearbyRewards(id) {
  return [...legalRoutes(id, 2, 2).keys()].filter((k) => board().reward[k]);
}
function special() {
  if (
    reviewing() ||
    !mapped() ||
    p.state !== "Move" ||
    p.effects?.includes(p.id)
  )
    return;
  return board().specials[p.id];
}
function canPay(effect) {
  return (
    effect &&
    (effect.money || 0) <= p.coin + p.credit &&
    (effect.steps || 0) <= p.step
  );
}
function trigger(index = 0) {
  const opt = special();
  const effect = Array.isArray(opt) ? opt[index] : opt;
  if (!canPay(effect)) return;
  mode = "";
  (p.effects ??= []).push(p.id);
  if (effect.jet) {
    p.step *= 2;
    p.swim = (p.swim || 0) * 2;
    p.jetStart = p.id === p.origin && !p.hasMoved;
  } else {
    if (effect.money) pay(effect.money);
    if (effect.steps) spendSteps(effect.steps);
    p.id = effect.to;
    p.line = board().band(p.id);
    p.pos = board().grid[p.id];
    p.hasMoved = true;
    if (finishedRace(p)) p.beyond++;
  }
  log(effect.label);
}
function movementOptions() {
  if (atLink()) return linkControl();
  const effect = special();
  const map = mapped() && board();
  const advice = map && map.advice?.(p.id);
  const surrounded =
    map && map.water.has(p.id) && !legalRoutes(p.id, 1, 0, map).size;
  return (
    (advice ? note(advice) : "") +
    (surrounded
      ? note("Surrounded by water · You need a water step to leave this space.")
      : "") +
    (stepsInWater()
      ? note(
          stepsInWater() +
            " of your " +
            p.step +
            " steps can enter water. Land uses ordinary steps first.",
        )
      : "") +
    (effect
      ? row(
          [effect]
            .flat()
            .map((option, j) =>
              action(option.label, "trigger(" + j + ")", "go", !canPay(option)),
            )
            .join(""),
        )
      : "")
  );
}
function nearestCell(at) {
  const map = board();
  if (map.endpoint) {
    const id = map.endpoint(at);
    if (id) return id;
  }
  if (map === testingWaters && at[0] < 12.5 && at[0] >= 4) {
    if (at[1] < 46) return "F";
    if (at[1] > 54) return "S";
  }
  if (map === rightMap && at[0] > 49 && at[0] < 56 && at[1] > 55) return "S";
  const key = Object.keys(map.grid).sort(
    (a, b) => dist(map.grid[a], at) - dist(map.grid[b], at),
  )[0];
  return dist(map.grid[key], at) < 3 ? key : null;
}

// Keep line local to the board. Only catch-up draws include earlier laps.
const raceLaps = () => (g.laps === 2 ? 2 : 1);
const finishedRace = (q) => q.lap >= raceLaps();
function lapLines() {
  return board() === rightMap ? linesToFinish("S") : board().band("F");
}
function raceProgress(q) {
  if (g.finale) return finaleProgress(q);
  if (!mapped() || raceLaps() === 1) return q.line;
  return q.lap * lapLines() + (q.id === "F" && q.lap ? 0 : q.line);
}
function lapLabel(q) {
  if (finishedRace(q)) return "<br>Finish +" + q.beyond;
  if (g.finale)
    return atLink(q) ? "<br>Crossing" : "<br>Track " + q.leg + " of 2";
  return raceLaps() > 1 ? "<br>Lap " + (q.lap + 1) + " of " + raceLaps() : "";
}
