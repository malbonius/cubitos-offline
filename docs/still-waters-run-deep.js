// Read the track with its title upright. Each row is a string of spaces
// at two-unit intervals, starting at u=0 (odd rows) or u=1 (even rows).
// A dot is off the course. Digits count red lines passed, A means ten.
// The second string marks water. Keep the two columns aligned within a row.
const stillWaters = (() => {
  const grid = { S: [18.5, 92], F: [85.3, 5.25] };
  const water = new Set(),
    lines = { S: 0, F: 10 };
  const rows = [
    [".000011111", ".........."], // 0
    ["..000111111", "...www.ww.."],
    [".000011111", ".ww.....w."],
    ["..000011122", ".....w...w."],
    [".000011122", "...wwww..."],
    ["......11222", "......ww..."], // 5
    ["443..22222", ".....www.."],
    [".4433332222", "..........."],
    ["444443..22", "...www...."],
    ["4444444....", "...wwww...."],
    ["4444555566", ".........."], // 10
    ["55555555666", "wwwwwwwww.."],
    ["6666666666", "wwwwwwww.."],
    ["66666666666", "..wwwwww..."],
    ["77777777..", ".wwwww...."],
    ["77777777...", "wwww...w..."], // 15
    ["88888...AA", "ww.......w"],
    ["88888899AA.", "ww...ww...."],
    ["8888899.AA", "ww.......w"],
  ];
  rows.forEach(([bands, terrain], r) => {
    for (let j = 0; j < bands.length; j++) {
      if (bands[j] === ".") continue;
      const u = 2 * j + (1 - (r % 2));
      const id = [u, r].join(",");
      // The private pack displays the scan in landscape orientation.
      grid[id] = [(171 + 80.3 * r) / 18, 100 - (46 + 39.5 * u) / 8.82];
      lines[id] = parseInt(bands[j], 11);
      if (terrain[j] === "w") water.add(id);
    }
  });
  const fromStart = new Set(["3,0", "4,1", "3,2", "4,3", "3,4"]);
  const toFinish = new Set(["17,16", "19,16", "18,17", "19,18"]);
  function adjacent(a, b) {
    if (a === b || a === "F" || b === "S") return false;
    if (a === "S") return fromStart.has(b);
    if (b === "F") return toFinish.has(a);
    const [u, r] = a.split(",").map(Number),
      [v, s] = b.split(",").map(Number);
    return r === s
      ? Math.abs(u - v) === 2
      : Math.abs(r - s) === 1 && Math.abs(u - v) === 1;
  }
  function endpoint([x, y]) {
    const r = Math.round((18 * x - 171) / 80.3),
      across = (100 - y) * 8.82;
    if (r >= 0 && r <= 4 && across < (r % 2 ? 165 : 125)) return "S";
    if (r >= 15 && r <= 18 && across >= [715, 834, 795, 834][r - 15])
      return "F";
  }
  const reward = {
    "7,0": 2,
    "9,0": 2,
    "13,0": "fan",
    "15,0": 3,
    "20,1": ["fan", "lose"],
    "15,2": "lose",
    "20,3": "lose",
    "5,4": 2,
    "20,5": "lose",
    "1,6": 5,
    "20,7": 5,
    "1,8": "lose",
    "19,8": ["fan", "fan"],
    "20,11": "lose",
    "2,13": "free",
    "20,13": ["fan", 2],
    "4,17": "free",
    "5,18": ["lose", "lose", "lose"],
    "17,18": "free",
  };
  const specials = {
    "19,0": { label: "Jet pack · double remaining steps", jet: true },
    "1,10": { label: "Blue shortcut · pay 8", money: 8, to: "0,13" },
    "1,14": { label: "Yellow shortcut · pay 15", money: 15, to: "5,16" },
  };
  function advice(id) {
    if (id === "1,10")
      return "The blue shortcut lands on an island. Leave by crossing water or paying 15 for the yellow shortcut.";
    if (["0,13", "2,13", "1,14"].includes(id))
      return "Island · The yellow shortcut costs 15. The other way out requires water steps.";
  }
  return {
    advice,
    grid,
    water,
    adjacent,
    band: (id) => lines[id],
    endpoint,
    reward,
    specials,
    finish: "F",
  };
})();

function upgradeStill(race) {
  if (typeof race.stillMapped === "boolean") return race;
  race.stillMapped = race.ps.every(
    (q) =>
      q.id === "S" &&
      q.origin === "S" &&
      !q.lap &&
      !q.line &&
      q.pos[0] === 19 &&
      q.pos[1] === 92,
  );
  if (race.stillMapped) for (const q of race.ps) q.pos = stillWaters.grid.S;
  return race;
}
