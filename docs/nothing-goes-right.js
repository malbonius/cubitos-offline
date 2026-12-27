const grid = {},
  reward = {
    "6,6": 4,
    "8,8": 4,
    "12,8": "free",
    "10,10": 7,
    "14,10": 7,
    "18,10": "free",
    "7,5": "lose",
    "6,4": 3,
    "8,2": "free",
    "10,0": ["lose", "lose"],
    "14,0": 3,
    "18,0": 3,
    "20,0": "lose",
    "22,0": 2,
    "26,0": 2,
    "30,0": ["lose", "lose"],
    "34,0": ["fan", "lose"],
    "36,2": 2,
    "35,3": "lose",
    "23,3": "lose",
    "38,4": "fan",
    "37,5": "lose",
    "38,6": 2,
    "30,6": 1,
    "29,7": 1,
    "36,8": "fan",
    "25,9": 2,
    "30,10": "lose",
    "34,10": 2,
  };
[
  "10-34",
  "9-21 27-35",
  "8-24 28-36",
  "7 13-17 21-37",
  "6-16 22-38",
  "5-9 35-39",
  "6-20 26-30 34-38",
  "7-9 15-21 25-37",
  "8-12 16-20 32-36",
  "9-21 25 31-35",
  "10-20 26-34",
].forEach((s, r) =>
  s.split(" ").forEach((range) => {
    let [u, v] = range.split("-").map(Number);
    for (; u <= (v || +range); u += 2)
      grid[[u, r]] = [1.6 + 2.235 * u, 5.9 + 8.87 * r];
  }),
);
grid.S = [52.5, 77];
const lines = [
  [17, 25],
  [12, 18, 26],
  [15, 21, 27],
  [8, 16, 20, 26],
  [11, 17, 21, 27],
  [34],
  [11, 17, 31],
  [10, 17, 32],
  [9, 19, 31],
  [20, 32],
  [21, 33],
];
// The scan runs anticlockwise, leaving Start towards the right.
function band(id) {
  if (id === "S") return 0;
  return 8 - linesToFinish(id);
}
function linesToFinish(id) {
  if (id == "S") return 8;
  let [u, r] = id.split(",").map(Number),
    l = lines[r];
  if (r >= 5 && u < 23)
    return r == 5 ? 2 : l.filter((x) => x >= u && x < 30).length;
  if (r >= 5) return 7 + (u <= l.at(-1) ? 1 : 0);
  if (r == 4) return 2 + l.filter((x) => u > x).length + (u >= 38 ? 1 : 0);
  return (r == 3 ? 2 : r == 0 ? 4 : 3) + l.filter((x) => u > x).length;
}
function adjacent(a, b) {
  if (a == b) return false;
  if (a == "S" || b == "S") {
    let [u, r] = (a == "S" ? b : a).split(",").map(Number);
    return a == "S"
      ? u == [26, 25, 26, 25, 26][r - 6]
      : u == [20, 21, 20, 21, 20][r - 6];
  }
  let [x, y] = a.split(",").map(Number),
    [u, r] = b.split(",").map(Number);
  return y == r
    ? Math.abs(x - u) == 2
    : Math.abs(y - r) == 1 && Math.abs(x - u) == 1;
}

// Water counts for Bob but cannot be crossed on a standard move.
const water = [
  "23,1",
  "25,1",
  "26,2",
  "9,3",
  "11,3",
  "19,3",
  "18,4",
  "20,4",
  "32,6",
  "11,7",
  "13,7",
  "14,8",
  "26,8",
  "28,8",
  "30,8",
  "27,9",
  "29,9",
];
function routesFrom(origin, limit, includeWater = false) {
  const spaces = Object.keys(grid);
  if (includeWater) spaces.push(...water);
  const paths = new Map([[origin, []]]);
  for (const [a, path] of paths) {
    if (path.length >= limit || (!includeWater && a === "S" && path.length))
      continue;
    for (const b of spaces)
      if (!paths.has(b) && adjacent(a, b)) paths.set(b, [...path, b]);
  }
  paths.delete(origin);
  return paths;
}
function bobTargets(id) {
  return [...routesFrom(id, 2, true).keys()].filter((k) => reward[k]);
}
function rewardLabel(v) {
  return Array.isArray(v)
    ? v.map(rewardLabel).join(" + ")
    : typeof v === "number"
      ? v + " credits"
      : { lose: "Lose a die", fan: "Gain a fan", free: "Gain a die" }[v] || "";
}
