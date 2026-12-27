// The scan is landscape. Start runs east along the lower half, finish west above it.
const testingWaters = (() => {
  const grid = { S: [8, 76], F: [8, 23] };
  for (let r = 0; r <= 10; r++) {
    for (let u = r === 5 ? 37 : 6 + (r % 2); u <= 41; u += 2)
      grid[[u, r]] = [1.36 + 2.227 * u, 5.28 + 8.94 * r];
  }
  const water = new Set([
    "8,0",
    "10,0",
    "22,0",
    "24,0",
    "26,0",
    "9,1",
    "17,1",
    "23,1",
    "25,1",
    "6,2",
    "18,2",
    "30,2",
    "34,2",
    "11,3",
    "17,3",
    "23,3",
    "25,3",
    "27,3",
    "29,3",
    "33,3",
    "35,3",
    "37,3",
    "10,4",
    "12,4",
    "22,4",
    "24,4",
    "26,4",
    "28,4",
    "32,4",
    "34,4",
    "36,4",
    "18,6",
    "20,6",
    "40,6",
    "19,7",
    "21,7",
    "35,7",
    "41,7",
    "14,8",
    "16,8",
    "20,8",
    "36,8",
    "40,8",
    "13,9",
    "15,9",
    "25,9",
    "27,9",
    "29,9",
    "39,9",
    "41,9",
    "12,10",
    "14,10",
    "24,10",
    "26,10",
  ]);
  const cuts = [
    [9, 13, 19, 25, 33, 39],
    [10, 14, 20, 26, 32, 40],
    [9, 15, 19, 25, 31, 39],
    [10, 14, 20, 26, 30, 38],
    [9, 13, 19, 25, 29, 37],
    [],
    [13, 19, 27, 35],
    [14, 20, 28, 36],
    [13, 19, 27, 37],
    [14, 20, 28, 38],
    [13, 19, 29],
  ];
  function band(id) {
    if (id === "S") return 0;
    if (id === "F") return 10;
    const [x, y] = id.split(",").map(Number);
    if (y === 5) return 4;
    return y > 5
      ? cuts[y].filter((c) => x > c).length
      : 4 + cuts[y].filter((c) => x < c).length;
  }
  function adjacent(a, b) {
    if (a === b || a === "F" || b === "S") return false;
    if (a === "S" || b === "F") {
      const [u, r] = (a === "S" ? b : a).split(",").map(Number);
      return u === 6 + (r % 2) && (a === "S" ? r >= 6 : r <= 4);
    }
    const [x, y] = a.split(",").map(Number),
      [u, r] = b.split(",").map(Number);
    return y === r
      ? Math.abs(x - u) === 2
      : Math.abs(r - y) === 1 && Math.abs(x - u) === 1;
  }
  const reward = {
    "28,0": [2, "lose"],
    "40,0": "free",
    "16,2": "free",
    "32,2": 1,
    "31,3": 2,
    "41,3": 2,
    "30,4": ["fan", "lose"],
    "12,6": "lose",
    "22,6": "four",
    "34,8": 1,
    "38,8": 3,
    "31,9": "fan",
    "16,10": ["fan", 2],
    "22,10": "lose",
    "28,10": 7,
    "30,10": ["fan", "lose"],
    "32,10": 1,
    "38,10": ["lose", "lose"],
  };
  const specials = {
    "11,9": { label: "Jet pack · double remaining steps", jet: true },
    "10,10": { label: "Pink shortcut · pay 8", money: 8, to: "16,10" },
    "40,10": { label: "Yellow shortcut · pay 5", money: 5, to: "41,5" },
    "30,6": { label: "Blue shortcut · spend 7 steps", steps: 7, to: "30,4" },
  };
  return { grid, water, band, adjacent, reward, specials, finish: "F" };
})();
