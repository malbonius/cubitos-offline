// Whatevs, Fowl Play pages 1, 3 and 4. Keep the existing catalogue keys.
const benjaminKey = "Brenjamin The Pineapple";
const vantKey = "Vant to Roll Zee Dice?";
const whatevsCards = [benjaminKey, vantKey, "Decision Pigeon"];

function benjamin(d) {
  return g.guidedWhatevs && has(d, benjaminKey);
}
function benjaminNow(d) {
  return benjamin(d) && d.f === "Power";
}
function vantTarget(d) {
  return grey(d) || d.c === "white";
}
function vantDue(d, q = p) {
  return (
    g.guidedWhatevs && d.vant && has(d, vantKey) && q.Roll.some(vantTarget)
  );
}
// Only pink symbols already active when committing to this push qualify.
// New hits append to Active. Rescues can remove greys, never the pink dice.
function awardVant(n) {
  if (!n || !g.guidedWhatevs || !p.Roll.some(vantTarget)) return;
  for (const d of p.Active.filter((d) => has(d, vantKey)).slice(0, n))
    d.vant = true;
}
function skipVant(j) {
  const d = p.Active[j];
  if (!d || !vantDue(d)) return;
  delete d.vant;
  log("Vant · skipped this push");
}
function vantPanel() {
  if (!g.guidedWhatevs || g.set.pink !== vantKey) return "";
  return decisionMap(p.Active, (d, j) =>
    vantDue(d) ? pinchPanel(j) : "",
  ).join("");
}

// A progress band can touch two different lines. Index each edge by
// the line crossed and retain the two sides separately.
const lineSidesByBoard = new WeakMap();
function redLineSides(map) {
  if (lineSidesByBoard.has(map)) return lineSidesByBoard.get(map);
  const cuts = new Map();
  function include(line, id) {
    if (!cuts.has(line)) cuts.set(line, [new Set(), new Set()]);
    cuts.get(line)[map.band(id) === line ? 1 : 0].add(id);
  }
  const ids = keys(map.grid).filter((id) => id !== "S" && id !== "F");
  const bands = new Map(ids.map((id) => [id, map.band(id)]));
  for (const a of ids)
    for (const b of ids) {
      if (bands.get(b) !== bands.get(a) + 1 || !map.adjacent(a, b)) continue;
      include(map.band(b), a);
      include(map.band(b), b);
    }
  // On Island Hopper some red segments follow cliff edges across gaps.
  // These have no ordinary step connecting the two sides.
  if (map === islandHopper) {
    const edges = {
      1: ["0,3", "1,4", "2,3", "2,2", "2,1", "4,0"],
      2: ["0,6", "1,7", "3,5", "7,3"],
      3: ["6,6", "9,5"],
      6: ["7,13", "8,13"],
      7: ["3,14", "4,14"],
      8: ["1,16", "4,16"],
      9: ["6,16"],
    };
    for (const [line, spaces] of Object.entries(edges))
      for (const id of spaces) include(Number(line), id);
  }
  lineSidesByBoard.set(map, cuts);
  return cuts;
}
function pigeonExits(map, origin) {
  const options = new Map();
  for (const [line, sides] of redLineSides(map)) {
    for (const side of sides) {
      if (!side.has(origin)) continue;
      for (const id of side)
        if (id !== origin && !options.has(id)) options.set(id, line);
    }
  }
  return options;
}
function availablePigeons() {
  if (
    reviewing() ||
    !g.guidedWhatevs ||
    p.state !== "Move" ||
    g.stage !== "Move & buy"
  )
    return [];
  return p.Active.filter((d) => has(d, "Decision Pigeon") && !d.pigeonMoved);
}
function pigeonRoutes() {
  return mapped() && availablePigeons().length
    ? pigeonExits(board(), p.id)
    : new Map();
}
function pigeonLabel(id) {
  const m = board();
  if (m.pits?.has(id)) return "Pitfall";
  if (m.reward[id]) return rewardLabel(m.reward[id]);
  if (m.water.has(id)) return "Water";
  return m.specials[id] ? "Movement effect" : "Open space";
}
function pigeonMovePanel() {
  const n = availablePigeons().length;
  if (!n) return "";
  if (!mapped())
    return note(
      "Decision Pigeon · use Place runner on the same side of the same red line.",
    );
  const routes = pigeonRoutes();
  if (!routes.size)
    return note(
      "Decision Pigeon · no other space along the same side of a red line here.",
    );
  if (!p.pigeonPicking)
    return (
      row(
        action(
          "Decision Pigeon · free move",
          "mode='';p.pigeonPicking=true",
          "go",
        ),
      ) + note(n + " left · Move along a red line without spending a step.")
    );
  return (
    "<h3>Decision Pigeon · choose a space</h3>" +
    note(
      "Tap a numbered space or choose below. Stay on this side of the same line. Rewards and pitfalls wait until End move.",
    ) +
    row(
      [...routes]
        .map(([id, line], j) =>
          action(
            j + 1 + " · Line " + line + " · " + pigeonLabel(id),
            "movePigeon('" + id + "')",
          ),
        )
        .join("") + action("Cancel flight", "delete p.pigeonPicking"),
    )
  );
}
function movePigeon(id) {
  if (!p.pigeonPicking) return;
  const line = pigeonRoutes().get(id);
  if (!line) return;
  const d = availablePigeons()[0];
  d.pigeonMoved = true;
  delete p.pigeonPicking;
  mode = "";
  p.id = id;
  p.pos = board().grid[id];
  p.line = board().band(id);
  p.hasMoved = true;
  if (finishedRace(p)) p.beyond++;
  log("Decision Pigeon · line " + line + " · " + pigeonLabel(id) + " · " + id);
}
