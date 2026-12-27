// The row coordinates are in half-space units. Gaps in a row are outside
// the course, including the long gap crossed by the pink shortcut arrow.
const aheadCurve = (() => {
  const grid = { S: [7, 50], F: [40, 86] };
  const rows = [
    [
      [6, 10],
      [18, 40],
    ],
    [
      [5, 11],
      [19, 39],
    ],
    [
      [6, 10],
      [16, 40],
    ],
    [[5, 39]],
    [
      [6, 18],
      [22, 40],
    ],
    [
      [11, 17],
      [21, 23],
      [33, 39],
    ],
    [
      [6, 6],
      [12, 16],
      [36, 40],
    ],
    [
      [5, 13],
      [21, 39],
    ],
    [
      [6, 12],
      [20, 40],
    ],
    [
      [5, 13],
      [19, 39],
    ],
    [
      [6, 12],
      [20, 40],
    ],
  ];
  rows.forEach((runs, r) => {
    for (const [lo, hi] of runs)
      for (let x = lo; x <= hi; x += 2)
        grid[[x, r]] = [1.43 + 2.222 * x, 5.45 + 8.89 * r];
  });
  const water = new Set([
    "24,2",
    "13,3",
    "15,3",
    "23,3",
    "25,3",
    "10,4",
    "14,4",
    "22,4",
    "34,4",
    "36,4",
    "33,5",
    "35,5",
    "12,6",
    "36,6",
    "33,7",
    "35,7",
    "34,8",
  ]);
  const fromStart = new Set(["5,3", "6,4", "6,6", "5,7"]);
  const toFinish = new Set(["20,8", "19,9", "20,10"]);
  function adjacent(a, b) {
    if (a === b || a === "F" || b === "S") return false;
    if (a === "S") return fromStart.has(b);
    if (b === "F") return toFinish.has(a);
    const [x, y] = a.split(",").map(Number),
      [u, r] = b.split(",").map(Number);
    return y === r
      ? Math.abs(x - u) === 2
      : Math.abs(y - r) === 1 && Math.abs(x - u) === 1;
  }
  // The upper lane runs east. The return lane runs west. The south-west
  // spur is a dead end until the runner takes the paid pink shortcut.
  const east = [
    [21, 29, 37],
    [22, 30, 38],
    [23, 29, 37],
    [12, 16, 22, 30, 38],
    [11, 17, 21, 27, 35],
    [10, 20, 34],
    [11],
    [12],
    [11],
    [10],
    [9],
  ];
  const west = {
    7: [22, 26, 32, 34],
    8: [23, 27, 33],
    9: [22, 26, 32],
    10: [23, 27, 33],
  };
  function band(id) {
    if (id === "S") return 0;
    if (id === "F") return 9;
    const [x, r] = id.split(",").map(Number);
    if (r >= 7 && x >= 19) return 9 - west[r].filter((v) => v < x).length;
    if (r === 6 && x >= 36) return 5;
    if (r === 5 && x >= 21) return x === 21 || x === 23 ? 3 : x === 33 ? 4 : 5;
    return (r <= 2 && x >= 16 ? 2 : 0) + east[r].filter((v) => v < x).length;
  }
  // Use the entire stepped outline for finger taps on Start and Finish.
  function endpoint([x, y]) {
    const r = Math.round((y - 5.45) / 8.89);
    if (
      r >= 3 &&
      r <= 7 &&
      x >= 3.8 &&
      x < [10.3, 12.6, 10.3, 12.6, 10.3][r - 3]
    )
      return "S";
    if (r >= 8 && r <= 10 && x >= 36.6 && x < (r === 9 ? 41.65 : 43.9))
      return "F";
  }
  const reward = {
    "6,0": 4,
    "10,0": ["fan", 2],
    "18,0": 4,
    "24,0": "lose",
    "34,0": "lose",
    "36,0": 3,
    "38,0": "free",
    "5,1": "five",
    "11,1": "four",
    "16,2": 3,
    "32,4": "fan",
    "40,4": 1,
    "11,5": "lose",
    "21,5": "eight",
    "21,7": "free",
    "5,9": ["fan", "fan"],
    "7,9": 1,
    "11,9": ["lose", "lose"],
    "13,9": 2,
    "6,10": ["lose", "lose"],
    "40,10": "free",
  };
  const specials = {
    "12,10": { label: "Pink shortcut · pay 13", money: 13, to: "21,5" },
    "40,0": { label: "Blue shortcut · spend 6 steps", steps: 6, to: "40,10" },
  };
  return {
    grid,
    water,
    adjacent,
    band,
    endpoint,
    reward,
    specials,
    finish: "F",
  };
})();

// Manual v0.4 races recorded free taps as percentage pairs. Never guess a
// mapped cell for those runners. Only the original untouched S is unambiguous.
function upgradeCurve(race) {
  if (!race || race.track !== 0 || typeof race.curveMapped === "boolean")
    return race;
  for (const q of race.ps) {
    if (q.id === "S" && q.pos[0] === 40 && q.pos[1] === 87)
      q.pos = aheadCurve.grid.S;
  }
  race.curveMapped = race.ps.every(
    (q) =>
      q.id === "S" &&
      !q.lap &&
      q.origin === "S" &&
      q.pos[0] === 7 &&
      q.pos[1] === 50 &&
      !q.line,
  );
  return race;
}
