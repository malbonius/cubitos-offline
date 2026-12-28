// Coordinates are read upright, then rotated to match the private landscape scans.
// Each strip lists contiguous squares in one column. A–F count lines 10–15.
// Keep the islands separate even where spaces on two cliffs almost touch.
function fowlTrack(start, finish, last, exits, entrances, endpoint) {
  const grid = { S: start, F: finish },
    lines = { S: 0, F: last },
    cells = {},
    water = new Set(),
    pits = new Set(),
    reward = {},
    specials = {};
  function strip(group, col, x, first, y, bands, terrain = "") {
    for (const [j, n] of [...bands].entries()) {
      const id = col + "," + (first + j),
        v = y + j * 86.8;
      if (cells[id]) throw Error("Duplicate track space " + id);
      grid[id] = [v / 19.2, 100 - x / 9.41];
      cells[id] = { group, col, v };
      lines[id] = parseInt(n, 16);
      if (terrain[j] === "w") water.add(id);
      if (terrain[j] === "p") pits.add(id);
    }
  }
  function adjacent(a, b) {
    if (a === b || a === "F" || b === "S") return false;
    if (a === "S") return exits.includes(b);
    if (b === "F") return entrances.includes(a);
    const x = cells[a],
      y = cells[b];
    if (!x || !y || x.group !== y.group) return false;
    const dx = Math.abs(x.col - y.col),
      dy = Math.abs(x.v - y.v);
    return dx === 0 ? dy < 96 : dx === 1 && dy < 61;
  }
  return {
    strip,
    grid,
    water,
    pits,
    reward,
    specials,
    band: (id) => lines[id],
    adjacent,
    endpoint,
    finish: "F",
  };
}
const pitsPerils = (() => {
  const map = fowlTrack(
    [11, 16.7],
    [92.4, 6],
    15,
    ["7,1", "8,1", "9,1"],
    ["8,15", "8,16", "8,17"],
    ([x, y]) => {
      if (x > 7 && x < (y > 12 && y < 21 ? 17.4 : 15) && y > 2 && y < 31)
        return "S";
      if (x > 86 && x < 95 && y < 12) return "F";
    },
  );
  const { strip } = map;
  strip(0, 0, 94, 0, 285, "89999AAAABBCCCCDDD", "pp....w...w...w..w");
  strip(0, 1, 180, 0, 241, "88899AAAABBBCCCCDD", "pww....wwww.w.w.w.");
  strip(0, 2, 266, 0, 285, "8889AAAABBBBCCCDDD", ".ww........pp..ww.");
  strip(0, 3, 354, 0, 241, "888", ".w.");
  strip(0, 3, 354, 15, 1540, "DDE", "ww.");
  strip(0, 4, 437, 0, 285, "7777666555444", ".www...pw..ww");
  strip(0, 4, 437, 15, 1587, "EEE", "w.w");
  strip(0, 5, 524, 0, 241, "77776655554444", "w....wwwppw..w");
  strip(0, 5, 524, 16, 1627, "EE");
  strip(0, 6, 611, 11, 1242, "34", "w.");
  strip(0, 6, 611, 15, 1586, "FFF");
  strip(0, 7, 698, 1, 330, "0000112222333", "..www......w.");
  strip(0, 7, 698, 16, 1627, "FF");
  strip(0, 8, 784, 1, 374, "000111222233", "w..w.ww.wwpp");
  strip(0, 8, 784, 15, 1586, "FFF");
  strip(0, 9, 870, 1, 330, "000111122333", "..w..w.w...w");
  Object.assign(map.reward, {
    "9,1": 2,
    "7,1": "lose",
    "9,4": 1,
    "7,7": 1,
    "9,7": 2,
    "9,10": "lose",
    "6,12": "lose",
    "4,6": "lose",
    "5,4": 1,
    "5,3": "lose",
    "3,2": "lose",
    "0,2": "five",
    "2,3": "fan",
    "0,5": ["lose", "lose", "lose"],
    "0,7": "eight",
    "0,8": "nine",
    "0,9": "ten",
    "2,8": 1,
    "0,11": 3,
    "0,13": 5,
    "6,15": ["lose", "lose", "lose"],
    "6,17": "free",
  });
  map.advice = (id) =>
    map.pits.has(id) && id !== p.origin
      ? "Pitfall · End here to take a compulsory grey die. Passing through is safe."
      : "";
  return map;
})();
const islandHopper = (() => {
  const map = fowlTrack(
    [9, 81],
    [89, 7.5],
    9,
    ["0,1", "1,2", "2,1"],
    ["8,17"],
    ([x, y]) => {
      if (x > 4 && x < (y > 76 && y < 86 ? 15 : 12.6) && y > 68 && y < 96)
        return "S";
      if (x > 85 && x < 94 && y < 13) return "F";
    },
  );
  const { strip } = map;
  strip(0, 0, 90, 1, 289, "000");
  strip(0, 1, 179, 2, 331, "000", "ww.");
  strip(0, 2, 265, 1, 289, "000");
  strip(1, 0, 90, 5, 676, "11");
  strip(1, 1, 179, 7, 804, "1");
  strip(2, 4, 437, 0, 202, "1");
  strip(2, 5, 526, 0, 202, "1");
  strip(3, 3, 389, 4, 509, "22223", ".ww..");
  strip(3, 4, 476, 2, 377, "1122233", "ww.w.w.");
  strip(3, 5, 560, 2, 419, "1223333", "....ww.");
  strip(3, 6, 647, 6, 729, "333");
  strip(4, 7, 693, 1, 295, "111");
  strip(4, 8, 780, 0, 248, "1111", ".ww.");
  strip(4, 9, 865, 0, 205, "111122", "..w...");
  strip(5, 9, 864, 9, 945, "344", "..w");
  strip(5, 8, 778, 10, 1078, "55");
  strip(5, 8, 778, 13, 1340, "5");
  strip(5, 7, 692, 11, 1122, "555");
  strip(5, 6, 606, 10, 1078, "5555", "..w.");
  strip(5, 5, 520, 11, 1122, "5556");
  strip(5, 4, 435, 10, 1078, "666", "w..");
  strip(5, 4, 435, 14, 1434, "6");
  strip(5, 3, 349, 11, 1122, "66");
  strip(5, 3, 349, 14, 1390, "6");
  strip(5, 2, 264, 10, 1080, "66");
  strip(5, 1, 178, 11, 1126, "666777");
  strip(5, 0, 90, 11, 1169, "6677", "w...");
  strip(5, 0, 90, 16, 1619, "777");
  strip(5, 1, 178, 18, 1741, "8");
  strip(5, 2, 264, 17, 1698, "8");
  strip(5, 3, 349, 18, 1741, "8");
  strip(5, 4, 435, 17, 1698, "88", ".w");
  strip(5, 5, 520, 18, 1741, "9");
  strip(5, 6, 606, 16, 1612, "999");
  strip(5, 7, 692, 17, 1655, "9");
  strip(5, 8, 778, 17, 1698, "9");
  strip(6, 4, 435, 16, 1566, "8");
  Object.assign(map.reward, {
    "0,2": 2,
    "1,4": "fan",
    "0,5": 2,
    "0,6": "lose",
    "4,0": 1,
    "5,2": "eight",
    "3,7": ["fan", "lose"],
    "3,8": 2,
    "4,8": 2,
    "5,5": "five",
    "7,1": 1,
    "8,3": "lose",
    "9,3": 2,
    "6,10": "lose",
    "4,12": 3,
    "2,10": "seven",
    "0,12": "lose",
    "0,14": "nine",
    "0,18": "fan",
    "6,18": "free",
  });
  const steps = (label, n, to) => ({
    label: label + " · " + n + " steps",
    steps: n,
    to,
  });
  Object.assign(map.specials, {
    "2,3": [
      steps("Pink to 1 credit", 2, "4,0"),
      steps("Pink to 2 credits", 2, "0,5"),
    ],
    "1,7": steps("Blue shortcut", 2, "3,4"),
    "5,0": steps("Black shortcut", 2, "9,0"),
    "6,8": steps("Yellow shortcut", 3, "9,9"),
    "9,5": steps("Yellow shortcut", 2, "9,9"),
    "8,13": steps("Green shortcut", 12, "6,16"),
    "3,14": { label: "Green to island · pay 13", money: 13, to: "4,16" },
    "4,16": { label: "Green from island · pay 13", money: 13, to: "6,16" },
  });
  map.advice = (id) =>
    id === "3,14"
      ? "The island exit costs another 13. You can wait there until a later round."
      : id === "4,16"
        ? "Island · Pay 13 to leave."
        : id === "2,3"
          ? "Choose either pink exit. Stop on the exit to collect its credits."
          : "";
  return map;
})();
