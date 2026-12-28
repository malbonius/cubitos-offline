const saveKey = "cubitos1:" + new URL("./", location.href).pathname;
const file = document.getElementById("file"),
  $ = (s) => document.querySelector(s),
  main = $("main"),
  dlg = $("dialog"),
  keys = Object.keys,
  vals = Object.values,
  copy = structuredClone,
  initial = [
    "Bob",
    "Rich Dog",
    "Rock On",
    "Dugout",
    "Rollosaurus",
    "Mr Soldier",
    "Smelly Cat",
    "Reckless Cheese",
  ],
  col = (n) => cards[n][0],
  pool = (c) => keys(cards).filter((n) => col(n) == c),
  colours = [...new Set(keys(cards).map(col))],
  cost = (c) => cards[g.set[c]]?.[1] || 0,
  tracksList = keys(tracks),
  names = ["Fox", "Turtle", "Lion"],
  paint = ["#ff916e", "#73eac3", "#ffda67"],
  zones = ["Draw", "Roll", "Active", "Discard"],
  palette = {
    light: "#dadbd7",
    dark: "#63666e",
    start: "#101416",
    blue: "#3770ca",
    brown: "#875733",
    green: "#218647",
    orange: "#ea762f",
    purple: "#8445a4",
    red: "#c03c35",
    white: "#fff",
    yellow: "#ffd62d",
    pink: "#ec9fcc",
    aqua: "#7ce0ed",
  },
  faces = {
    light: ["1 coin"],
    dark: ["1 coin", "1 step"],
    start: ["1 credit", "2 coins", "1 step"],
    blue: ["Skill", "Power", "2 coins"],
    brown: ["Skill", "3 coins"],
    green: ["Skill", "Power", "1 step"],
    orange: ["Skill", "Power"],
    purple: ["Skill"],
    red: ["Skill", "Power"],
    white: ["Skill", "1 step", "1 step"],
    yellow: ["Skill", "Power"],
    pink: ["Skill", "Skill", "Power", "1 step"],
    aqua: ["Skill", "1 credit"],
  };
let g,
  p,
  i,
  historyList = [],
  zoom = 1,
  setup = {},
  track = 2,
  plannedLaps = 1,
  count = 2,
  expanded = false,
  storage = true;
const rnd = (n) => Math.floor(Math.random() * n),
  btn = (t, f, k = "", off = false) =>
    '<button class="' +
    k +
    '" onclick="' +
    f +
    '" ' +
    (off ? "disabled" : "") +
    ">" +
    t +
    "</button>",
  options = (a, v) =>
    a
      .map(
        (n) =>
          '<option value="' +
          n +
          '" ' +
          (n === v ? "selected" : "") +
          ">" +
          cardTitle(n) +
          "</option>",
      )
      .join(""),
  row = (a) => "<div class=row>" + a + "</div>",
  note = (t) => "<p>" + t + "</p>",
  popup = (h) => {
    dlg.innerHTML = btn("Close", "dlg.close()") + h;
    dlg.showModal();
  },
  card = (n) => {
    let [c, , src, k] = cards[n],
      sheet = pool(c).length == 7;
    return (
      '<div role=button tabindex=0 aria-label="' +
      cardTitle(n) +
      '" onclick="inspectCard(\'' +
      n +
      '\')" onkeydown="if(event.key===\'Enter\')this.click()" class=card style="background-image:url(' +
      (src || cards[pool(c)[0]][2]) +
      ");" +
      (sheet
        ? "background-size:400% 200%;background-position:" +
          ((k % 4) * 100) / 3 +
          "% " +
          (k > 3 ? 100 : 0) +
          "%"
        : "") +
      '"></div>'
    );
  };
function inspectCard(n) {
  popup(
    "<h2>" +
      cardTitle(n) +
      "</h2>" +
      card(n) +
      note(
        initial.includes(n) ||
          ((!g || !$(".map") || g.guidedWhatevs) &&
            (whatevsCards.includes(n) || justiceCards.includes(n))) ||
          ((!g || !$(".map") || g.guidedNow) && doItCards.includes(n)) ||
          ((!g || !$(".map") || g.guidedCult) && cultCards.includes(n)) ||
          ((!g || !$(".map") || g.guidedFowl) && fowlGuided(n)) ||
          secondSet.includes(n) ||
          ((!g || !$(".map") || g.newGuides) &&
            (thirdSet.includes(n) || fourthSet.includes(n))) ||
          ((!g || !$(".map") || g.guidedFive) && fifthSet.includes(n)) ||
          ((!g || !$(".map") || g.guidedSix) && sixthSet.includes(n)) ||
          ((!g || !$(".map") || g.guidedSeven) && seventhSet.includes(n)) ||
          guided(n)
          ? "Guided effect • check the printed conditions and handle any additional timing or terrain manually."
          : "Apply the printed effect using dice and table controls.",
      ),
  );
}
function applyPreset(market, boardIndex, laps = 1) {
  setup = Object.fromEntries(market.map((n) => [col(n), n]));
  expanded = false;
  track = boardIndex;
  plannedLaps = laps;
  plannedFinale = false;
}
function defaults() {
  applyPreset(initial, 2);
}
function diceRandom() {
  let x = (g.seed = (g.seed + 0x6d2b79f5) >>> 0);
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return Math.floor((((x ^ (x >>> 14)) >>> 0) * 6) / 4294967296);
}
// Roll priority is advisory for independent hands. Ties follow Start clockwise.
function rollPriority() {
  const runners = order().filter((j) => g.ps[j].state === "Push");
  if (
    runners.length < 2 ||
    g.ps.some((q) => !["Ready", "Push"].includes(q.state) || hasImmediate(q))
  )
    return;
  return runners.sort((a, b) => g.ps[b].Roll.length - g.ps[a].Roll.length)[0];
}
function rollPriorityPanel() {
  const j = rollPriority();
  if (j == null) return "";
  return (
    note(
      "If waiting on each other, " +
        names[j] +
        " acts first · " +
        g.ps[j].Roll.length +
        " in Roll.",
    ) +
    (i === j
      ? ""
      : btn("Switch to " + names[j], "mode='';select(" + j + ");render()"))
  );
}
function together() {
  for (let j of order()) {
    select(j);
    fill();
    if (p.Roll.length) toss();
    else p.state = "Push";
  }
  select(order().sort((a, b) => g.ps[b].Roll.length - g.ps[a].Roll.length)[0]);
}
const extra = {
  "Big Dinosaur": () => (p.step += 5),
  "Dancing Dino": () => (p.step += 2 + 2 * active("red") + active("orange")),
  "You Bet Jurrasican": () => (p.step += jurassicanSteps()),
  "Wikiwiki Dinosaur": () =>
    (p.step += new Set(
      p.Active.map((d) => (["light", "dark"].includes(d.c) ? "grey" : d.c)),
    ).size),
  "Shimmy Shimmy Dino": () =>
    (p.step += p.Active.filter((d) =>
      ["white", "light", "dark"].includes(d.c),
    ).length),
  "Bad Cheese": (d) => {
    p.step += 2;
    if (d.f == "Power") {
      p.coin += 3;
      lose("Active", p.Active.indexOf(d));
    }
  },
  Mucheesem: (d) => {
    p.coin++;
    p.step++;
    if (d.f == "Power") p.hand++;
  },
  "The Cheese Stands Alone": () => (p.step += 3),
  "Dope Cat": (d) => {
    const j = p.Active.indexOf(d);
    useDopeCat(j, "brown");
    useDopeCat(j, "green");
  },
  "Mr Dog": (d) => {
    credits(2);
    lose("Active", p.Active.indexOf(d));
  },
  "Dr Livingstone": (d) => {
    p.step += 2;
    lose("Active", p.Active.indexOf(d));
  },
  "Llama Shaman": () => {
    p.coin += 2;
    gain("red");
  },
  "Llama Rama": (d) => {
    p.coin += 3;
    if (d.f == "Power") {
      fan(false);
    }
  },
  "Shama Llama Ding Dong": () =>
    (p.coin += new Set(
      p.Active.map((d) => d.c).filter(
        (c) => !["blue", "light", "dark", "start"].includes(c),
      ),
    ).size),
  "The Babe": (d) => {
    p.coin += 5;
    if (d.f == "Power") {
      p.step++;
      lose("Active", p.Active.indexOf(d));
    }
  },
  "Undercover Fish": () => grantSteps(2, true),
  "Bahama Llama": () => {
    p.coin += 3;
    grantSteps(1, true);
  },
  "Pigeoty-Wigeoty": (d) => {
    const j = p.Active.indexOf(d);
    pigeon(j, false);
    pigeon(j, true);
  },
};
function active(c) {
  return Number(p.Active.some((d) => d.c == c));
}
function guided(n) {
  return (
    ["Rich Dog", "Smelly Cat", "Rollosaurus", "Bob"].includes(n) ||
    (g?.guidedSeven &&
      (["Schmutz", "Muggles"].includes(n) ||
        (n === "Pronto Bronto" && mapped()))) ||
    Object.hasOwn(extra, n) ||
    (g?.guidedWhatevs &&
      (n === "Decision Pigeon" || justiceCards.includes(n))) ||
    (g?.guidedNow && n === "Justice Flappy Pants") ||
    (g?.guidedCult && ["Feathers McDoo", "Smart Pup"].includes(n)) ||
    (g?.guidedFowl && ["Birdy McBirdface", "Mo Llama"].includes(n)) ||
    (g?.newGuides &&
      [
        "Dapper Doggie",
        "Stinky Cheese",
        "Cubeasaurus",
        "Ledercheesen",
      ].includes(n))
  );
}
function guide() {
  popup(
    "<h2>Playing solo</h2><h3>1 · Roll together</h3>" +
      note(
        "Use the group roll for automatic draws from the left. To choose dice, draw separately using the runner tabs. Swap freely between runners before passing. When waiting matters, decide for the largest Roll Zone first, breaking ties clockwise from Start.",
      ) +
      "<h3>2 · Resolve effects</h3>" +
      note(
        "Tap an active die for its card and manual actions. Resolve Now effects immediately and Active effects when triggered. Choose Use guided dice to collect money, steps and credits and apply supported Run skills. Use individual buttons for optional skills. For other effects adjust the table yourself. Manual changes can override the rules.",
      ) +
      "<h3>3 · Compare</h3>" +
      note(
        "Lock swords for every runner. Choose whether to take the comparison reward. For Punch Guy and Mr. Soldier, return a red die from any zone even if you decline. Resolve Jacques Couteau, Champion, Crabby, El Bandito, MINE! MINE! or Supah General when prompted. With Take That!, choose an opponent, then give a die from that runner’s zones. Use the runner tabs to complete outstanding effects.",
      ) +
      "<h3>4 · Move and buy</h3>" +
      note(
        "Tap one space per step. On unmapped tracks use Table controls to count red lines, apply rewards or place a runner after a shortcut. Use Enter finish for the final step. On Nothing Goes Right tap the shared start area from the left to finish. On Testing the Waters, finish in the top left. On Ahead of the Curve start on the left and finish at the bottom centre. On Still Waters Run Deep start at the bottom left and finish at the top right. Unspent steps continue from Start. Stop at a jet pack or shortcut and choose its button before continuing. Play continues to the end of the round. Equal leaders play another round.",
      ) +
      "<h3>Race 3 and 4 choices</h3>" +
      note(
        "Choose all the dice for a free roll before revealing the results. A dashed border marks a temporary Cubasaurus die. For Jacques Couteau, tap dice across any zones, then roll the selection. Resolve each eligible runner before starting movement.",
      ) +
      "<h3>Race 5 choices</h3>" +
      note(
        "Use a Broken Cow pair during a push decision or during Run. Take a temporary die before locking swords if you want it to affect Champion. The guided action takes both available Jurassican bonuses before returning brown or yellow dice. Champion lets the outright winner choose any dice next draw.",
      ) +
      "<h3>Race 6 choices</h3>" +
      note(
        "Choose the order of Fast Cat and Stogie. Neither free roll satisfies a compulsory push. Rolling Stoned lets you reroll grey dice to prevent a bust. For Crabby, choose an opponent tied for fewest swords, then tap a die to give it away or skip the gift. You must still return a red die.",
      ) +
      "<h3>Race 7 · two laps</h3>" +
      note(
        "Cross the shared Start and Finish from the left to complete a lap. Continue to the right with any steps left. Catch-up dice include completed laps. Pronto Bronto only counts lines remaining this lap.",
      ) +
      note(
        "After a bust, Punk Fruit can keep active green and grey dice. Roll different colours during Run. Set a miss with Pinch Eater or roll misses twice with Chilly. Resolve immediate effects before continuing. Use Cheese Boy before giving up brown dice. If you lost a die, check Schmutz after rewards.",
      ) +
      "<h3>Tour de Cube</h3>" +
      note(
        "Combotastic rewards using brown-dependent abilities before losing Captain Bark. In Such Much Fans, use Wikiwiki Dinosaur before returning dice if you want to count their colours.",
      ) +
      note(
        "Grand Finale starts on Still Waters Run Deep. Stop at Finish, then spend one step to enter Testing the Waters. You may wait until next round. Tap Both tracks to see all runners together. Only the second Finish ends the race. Extra movement starts again on track one.",
      ) +
      "<h3>Fowl Play</h3>" +
      note(
        "Victory Tours load ten colours. Each pink power you use costs one step at the start of Move, down to zero. Earlier movement is unaffected.",
      ) +
      note(
        "On Pits and Perils, end on a new pitfall to take a grey die into Discard. On Island Hopper, stop on a ring of stones to choose a shortcut. Check the cost of leaving the green island before entering.",
      ) +
      "<h3>Cult of the New</h3>" +
      note(
        "Choose the order of your Now abilities. Try Feathers McDoo to reach a reward, then This Is a Beaver for up to three free rolls. A PiNOWple power can repeat another Now ability before your protected push.",
      ) +
      note(
        "Keep draw tokens for future rounds or spend one with Scrappy Cat or Scrappy Dino. You can wait until after swords. A second purchase returns all your active Smart Pup symbols.",
      ) +
      "<h3>Do it NOW!</h3>" +
      note(
        "Choose your Now effects and free rolls in any order. Cat Now! can set a non-white miss. Much Munch reacts to every new active red die. Justice Flappy Pants reacts to each Now ability you use.",
      ) +
      note(
        "Intoxicated Cheese counts active colours when you use it. Tap a route immediately. Pink power costs wait until Move. Resolve the free rolls from Chilly’s first roll before rolling the misses again.",
      ) +
      "<h3>Whatevs</h3>" +
      note(
        "Benjamin’s power can set a grey miss now. Either green symbol can join your next push. Adding it commits you to pushing and keeps any bust risk.",
      ) +
      note(
        "After a safe push, each Vant symbol already active can set a white or grey miss. Using a pink power costs one step at Move, even if you use it on several pushes.",
      ) +
      note(
        "Decision Pigeon gives three money during Run. During Move, choose a numbered space along the same side of the same red line. This costs no steps, even over water.",
      ) +
      "<h3>Custom markets</h3>" +
      note(
        "Justice Poopin Peggy requires a grey die if available. Tyrannical Justice Coo offers two immediate steps each time you use a Now effect. Both have separate Run money.",
      ) +
      "<h3>Strategy tests</h3>" +
      note(
        "Undo restores dice randomness too. Export before a decision and reload through Setup to try another strategy. Use the same browser and file for autosave. The start die assumes one credit face, one two-money face, one step and three blanks.",
      ),
  );
}

defaults();
function lobby() {
  main.innerHTML =
    "<header><strong>CUBITOS <small> / Race table</small></strong>" +
    row(
      (g ? btn("Resume", "render()") : "") +
        btn("Help", "guide()") +
        btn("Load save", "file.click()"),
    ) +
    '</header><section class="presets"><div class=tag>Local play · One controller</div><h2>Choose your race</h2>' +
    row(
      [2, 3]
        .map((n) =>
          btn(
            n + " runners",
            "count=" + n + ";lobby()",
            count == n ? "on" : "",
          ),
        )
        .join("") + btn("Start race", "start()", "go"),
    ) +
    '<div class="tag">Champion Tours</div>' +
    row(
      presetButton("Race 1", "defaults()", initial, 2) +
        presetButton("Race 2", "raceTwo()", secondSet, 0) +
        presetButton("Race 3", "raceThree()", thirdSet, 5) +
        presetButton("Race 4", "raceFour()", fourthSet, 4) +
        presetButton("Race 5", "raceFive()", fifthSet, 0) +
        presetButton("Race 6", "raceSix()", sixthSet, 5) +
        presetButton("Race 7", "raceSeven()", seventhSet, 2, 2) +
        presetButton(
          "Race 2 cards · Testing the Waters",
          "raceTwo(5)",
          secondSet,
          5,
        ),
    ) +
    tourSetup() +
    victorySetup() +
    '<div class="tag">Customise</div>' +
    row(
      btn(
        "Shuffle cards",
        "for(let c in setup)setup[c]=pool(c)[rnd(pool(c).length)];lobby()",
      ) +
        btn(
          "Fowl Play " + (expanded ? "on" : "off"),
          "toggleExp();lobby()",
          expanded ? "on" : "",
        ),
    ) +
    note(
      "All ten base presets have guided abilities. Choose a track below to change the course, or change individual cards in the market.",
    ) +
    (plannedFinale
      ? finaleSetup()
      : row(
          "<b>" +
            tracksList[track] +
            "</b>" +
            [1, 2]
              .map((n) =>
                btn(
                  n === 1 ? "1 lap" : "2 laps",
                  "plannedLaps=" + n + ";lobby()",
                  n === plannedLaps ? "on" : "",
                ),
              )
              .join(""),
        )) +
    "</section><div class=grid>" +
    tracksList
      .map(
        (t, j) =>
          '<button class="' +
          (track === j || (plannedFinale && j === secondTrack(track))
            ? "on"
            : "") +
          '" onclick="chooseTrack(' +
          j +
          ')"><img src="' +
          tracks[t] +
          '">' +
          t +
          "<br><small>" +
          (plannedFinale && [track, secondTrack(track)].includes(j)
            ? "Track " + (j === track ? 1 : 2) + " of 2"
            : "Mapped") +
          "</small>" +
          "</button>",
      )
      .join("") +
    "</div><h3>Ability market</h3><div class=grid>" +
    keys(setup)
      .map(
        (c) =>
          '<div><select aria-label="' +
          c +
          '" onchange="setup[\'' +
          c +
          "']=this.value;lobby()\">" +
          options(pool(c), setup[c]) +
          "</select>" +
          card(setup[c]) +
          "</div>",
      )
      .join("") +
    "</div>";
}
function toggleExp() {
  expanded = !expanded;
  for (let c of ["pink", "aqua"])
    if (expanded) setup[c] = pool(c)[0];
    else delete setup[c];
}
const starts = [
    aheadCurve.grid.S,
    islandHopper.grid.S,
    grid.S,
    pitsPerils.grid.S,
    stillWaters.grid.S,
    testingWaters.grid.S,
  ],
  die = (c) => ({ c, f: "Blank" }),
  roll = (d) => {
    d.f = faces[d.c][diceRandom()] || "Blank";
    delete d.pinkPaid;
    delete d.undeadSwords;
    delete d.pigeonCredit;
    delete d.pigeonMoney;
    delete d.catBrown;
    delete d.catGreen;
    delete d.barkFan;
    delete d.schmutzPaid;
    delete d.cheeseSteps;
    delete d.cheeseLoss;
    delete d.declined;
    delete d.used;
    delete d.now;
    delete d.repeated;
    delete d.responses;
    delete d.pigeonMoved;
    delete d.vant;
    delete d.catMoney;
    delete d.catMove;
    return d.f != "Blank";
  },
  fresh = () => ({
    Draw: Array.from({ length: 9 }, (_, j) => die(j < 7 ? "light" : "dark")),
    Roll: [],
    Active: [],
    Discard: [],
    ...(plannedFinale ? { leg: 1 } : {}),
    pos: starts[track],
    id: "S",
    line: 0,
    fan: 0,
    credit: 0,
    hand: 0,
    lap: 0,
    beyond: 0,
  });
function start() {
  if (g && !confirm("Replace the current race? Export first if you need it."))
    return;
  mode = "";
  g = {
    v: 1,
    lineVersion: 2,
    laps: plannedLaps,
    finale: plannedFinale,
    fowlMapped: [1, 3].includes(track),
    watersMapped: track === 5 || (plannedFinale && track === 4),
    curveMapped: track === 0 || (plannedFinale && track === 1),
    stillMapped: track === 4,
    seed: rnd(4294967296),
    set: copy(setup),
    track,
    stock: Object.fromEntries(
      [...keys(setup), "light", "dark"].map((c) => [
        c,
        c == "light"
          ? (expanded ? 42 : 28) - 7 * count
          : c == "dark"
            ? (expanded ? 16 : 12) - 2 * count
            : expanded
              ? 12
              : 10,
      ]),
    ),
    ps: Array.from({ length: count }, fresh),
    first: rnd(count),
    round: 0,
    log: [],
  };
  historyList = [];
  round();
  render();
}
const log = (t) =>
    g.log.unshift("R" + g.round + " · " + names[g.turn] + " · " + t),
  order = () => g.ps.map((_, j) => (j + g.first) % g.ps.length),
  select = (j) => {
    g.turn = i = j;
    p = g.ps[j];
  },
  all = (q) => zones.flatMap((z) => q[z]),
  risk = () => p.risk || p.Active.length >= 3,
  refill = () => {
    if (!p.Draw.length) p.Draw = p.Discard.splice(0);
  },
  need = () =>
    Math.min(
      Math.max(0, p.limit - drawCount(p)),
      p.Draw.length + p.Discard.length,
    );
function round() {
  g.round++;
  g.newGuides = true;
  g.guidedFive = true;
  g.guidedSix = true;
  g.guidedSeven = true;
  g.guidedFowl = true;
  g.guidedCult = true;
  g.guidedNow = true;
  g.guidedWhatevs = true;
  delete g.takeThat;
  g.stage = "Roll";
  delete g.compare;
  delete g.swordTotals;
  for (const runner of g.ps) resumeAtStart(runner);
  let lead = Math.max(...g.ps.map(raceProgress));
  g.ps.forEach((q, j) => {
    delete q.redOffer;
    for (let z of zones) q[z] = q[z].filter((d) => d.c != "start");
    if (j == g.first) q.Roll.push(die("start"));
    q.Roll.forEach((d) => (d.f = "Blank"));
    Object.assign(q, {
      state: "Draw",
      correctDraw: false,
      champion: !!q.championNext,
      championNext: false,
      punch: !!q.punchNext,
      punchNext: false,
      greyFree: !!q.greyNext,
      greyNext: false,
      earnedCredit: false,
      beaverLeft: null,
      wizard: 0,
      leder: 0,
      general: false,
      returnRed: false,
      jacques: 0,
      lostDie: false,
      limit: 9 + q.hand + lead - raceProgress(q),
      coin: 0,
      step: 0,
      risk: false,
      must: false,
      cheesePushes: 0,
      free: 0,
      instant: 0,
      cooMove: false,
      peggyOwed: 0,
      feather: false,
      protectedNext: false,
      pinkCost: 0,
      greyCredits: false,
      freeGreys: false,
      pinkLost: 0,
      swim: 0,
      effects: [],
      jetStart: false,
      hasMoved: false,
      bought: [],
      origin: q.id,
      ...(g.finale ? { originLeg: q.leg } : {}),
      bust: false,
      bonus: 0,
      delta: 0,
      red: 0,
    });
    if (!q.champion && !q.Draw.length && drawCount(q) < q.limit)
      q.Draw = q.Discard.splice(0);
  });
  select(g.first);
}
function save() {
  try {
    localStorage[saveKey] = JSON.stringify(g);
  } catch {
    storage = false;
  }
}
function act(fn) {
  let before = g.turn;
  historyList.push(copy(g));
  if (historyList.length > 80) historyList.shift();
  dlg.close();
  fn();
  render();
  if (typeof window != "undefined" && before != g.turn) window.scrollTo(0, 0);
}
function undo() {
  mode = "";
  if (historyList.length) {
    dlg.close();
    g = historyList.pop();
    render();
  }
}
function draw(j = 0) {
  refill();
  p.Roll.push(p.Draw.splice(j, 1)[0]);
  if (need()) refill();
}
function fill() {
  if (p.champion) return drawChampion(!all(p).some((d) => d.picked));
  while (need()) {
    refill();
    const j = p.Draw.findIndex((d) => freeColour(p, d));
    draw(j < 0 ? 0 : j);
  }
}
const skill = (d) => ["Skill", "Power"].includes(d.f),
  has = (d, n) => skill(d) && g.set[d.c] == n;
function hit(d, grouped = false) {
  if (!roll(d)) {
    p.Roll.push(d);
    return false;
  }
  activateDie(d, grouped);
  return true;
}
function toss(protectedPush = false) {
  const push = p.state === "Push";
  if (push && (hasImmediate(p) || !p.Roll.length)) return;
  delete p.rescueResult;
  // A committed green die joins the next push. Free rolls never pay a push.
  if (push) {
    p.cheesePushes = Math.max(0, pushesDue() - 1);
    p.must = p.cheesePushes > 0;
  }
  if (push && p.protectedNext) {
    protectedPush = true;
    p.protectedNext = false;
    log("PiNOWple · protected push");
  }
  if (push) beforePush();
  const unsafe = risk() && !protectedPush,
    dice = p.Roll.splice(0),
    hits = rollGroup(dice);
  log((push ? "Push" : "Roll") + " · " + hits + " hits from " + dice.length);
  p.state = unsafe && !hits ? "Bust?" : "Push";
  if (push && p.state === "Push") safePush();
}
function fan(withCredit = true) {
  p.fan = Math.min(13, p.fan + 1);
  if (withCredit) credits([0, 0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 6][p.fan]);
  if ([3, 6, 8, 11].includes(p.fan)) p.hand++;
}
function discard() {
  p.Discard.push(...p.Active.splice(0));
}
function bust() {
  if (g.guidedSix && g.set.green === "Rolling Stoned") clearRescue();
  delete p.rescueResult;
  delete p.pushEffects;
  discard();
  fan();
  p.bust = true;
  p.state = "Cull";
  log("Bust · fan " + p.fan);
}
function ready() {
  if (p.state === "Push" && ((p.must && p.Roll.length) || hasImmediate(p)))
    return;
  p.must = false;
  p.cheesePushes = 0;
  delete p.rescueResult;
  p.state = "Ready";
  log(p.bust ? "Settled bust" : "Passed");
  let a = order().filter((j) => g.ps[j].state != "Ready");
  if (a.length)
    return select(
      a.sort((a, b) => {
        let n = (j) =>
          g.ps[j].Roll.length +
          (g.ps[j].state == "Draw" ? g.ps[j].limit - drawCount(g.ps[j]) : 0);
        return n(b) - n(a);
      })[0],
    );
  g.stage = "Run";
  for (let q of g.ps) {
    q.state = "Abilities";
    startPeggy(q);
  }
  select(g.first);
}
function lose(z, j) {
  let d = p[z][j];
  if (d.c == "start") return;
  p[z].splice(j, 1);
  g.stock[d.c]++;
  if (g.guidedSeven) p.lostDie = true;
  log("Lost " + d.c);
}
function use(d) {
  if (d.used) return;
  let n = g.set[d.c],
    f = d.f;
  // These two cards can still earn a second effect from a late Active die.
  if (skill(d) && ["Dope Cat", "Pigeoty-Wigeoty"].includes(n))
    return extra[n](d);
  d.used = true;
  if (grey(d) && f === "1 coin") greyMoney();
  else if (f.endsWith("coin") || f.endsWith("coins")) p.coin += parseInt(f);
  else if (f == "1 credit") credits(1);
  else if (f == "1 step") p.step++;
  else if (skill(d)) {
    if (extra[n]) extra[n](d);
    else if (g.guidedWhatevs && n === peggyKey) p.coin += 4;
    else if (g.guidedWhatevs && (n === "Decision Pigeon" || n === cooKey))
      p.coin += 3;
    else if (g.guidedNow && n === "Justice Flappy Pants") p.coin += 3;
    else if (g.guidedCult && n === "Feathers McDoo") p.coin += 3;
    else if (g.guidedCult && n === "Smart Pup") p.coin++;
    else if (g.guidedFowl && n === "Mo Llama") moLlama();
    else if (g.guidedFowl && n === "Birdy McBirdface") p.coin += 2;
    else if (n == "Bob") p.bonus++;
    else if (n == "Rich Dog") {
      p.coin += 3;
      lose("Active", p.Active.indexOf(d));
    } else if (n == "Rollosaurus") p.step += 4;
    else if (n == "Smelly Cat") p.step += 2;
    else if (!takeRun(d)) {
      d.used = false;
      return;
    }
  }
  log("Used " + d.c + " · " + f);
}
function total() {
  if (hasImmediate(p)) return;
  if (g.guidedSeven)
    p.Active.forEach((d, j) => {
      if (cheeseOptions(p, d).steps) cheeseBoy(j);
    });
  // Count colours and active dice before returning dice to their trays.
  const dice = [...p.Active].sort(
    (a, b) => Number(mustReturn(a)) - Number(mustReturn(b)),
  );
  for (const d of dice) if (!skill(d) || guidedFace(d)) use(d);
}
function swords(q) {
  // Base p. 13 counts only active swords. Keep manual adjustments separate
  // from Up to 11, including old saves where the source of delta is unknown.
  let points = 0,
    multiplier = 1;
  for (const d of q.Active) {
    if (!skill(d)) continue;
    if (d.c === "red") {
      const double =
        d.f === "Power" &&
        ["Crabby", "El Bandito", "Jacques Couteau", "Mine Mine"].includes(
          g.set.red,
        );
      points += double ? 2 : 1;
    }
    if (has(d, "Pink Undead") && d.f === "Power") points += d.undeadSwords || 0;
    if (has(d, "Up To11") && d.f === "Power" && !d.declined) multiplier *= 2;
  }
  return q.delta + points * multiplier;
}
function lock() {
  if (hasImmediate(p) || p.state === "Locked") return;
  // An unused grey coin can become a credit after a late Fowl Being.
  // Use guided dice still lets the player cash it in before comparison.
  for (const d of p.Active) {
    if (
      g.guidedFowl &&
      g.set.pink === "Fowl Being" &&
      !p.greyCredits &&
      grey(d) &&
      d.f === "1 coin"
    )
      continue;
    if (!skill(d)) use(d);
  }
  for (let j = p.Active.length - 1; j >= 0; j--)
    if (returnAtLock(p.Active[j])) lose("Active", j);
  p.state = "Locked";
  let j = order().find((j) => g.ps[j].state == "Abilities");
  if (j != null) return select(j);
  let a = g.ps.map(swords),
    top = Math.max(...a),
    w = order().find((j) => a[j] == top);
  if (
    !top ||
    (["Champion", "Supah General"].includes(g.set.red) &&
      a.filter((x) => x == top).length > 1)
  )
    w = -1;
  g.swordTotals = a;
  g.compare =
    a.join(" / ") + " · " + (w < 0 ? "No majority" : names[w] + " has most");
  g.stage = "Compare";
  select(w < 0 ? g.first : w);
  if (g.newGuides && g.set.red === "Jacques Couteau") compareJacques();
  if (g.newGuides && w >= 0 && g.set.red === "Supah General") p.general = true;
  if (g.guidedFive && w >= 0 && g.set.red === "Champion") awardChampion();
  if (g.guidedSix && w >= 0 && g.set.red === "Crabby") startCrabby();
  if (g.guidedCult && w >= 0 && g.set.red === "Take That") startTakeThat();
  if (g.guidedSeven && g.set.red === "El Bandito") compareBandito();
  log(g.compare);
  if (w >= 0) offerRedReward();
}
function beginMove() {
  if (g.stage === "Compare" && comparePending() != null) return;
  if (g.newGuides) cleanupRun();
  if (g.guidedFowl) payPink();
  g.stage = "Move & buy";
  g.ps.forEach((q) => (q.state = "Move"));
  select(g.first);
}
function pay(n) {
  let a = Math.min(n, p.coin);
  p.coin -= a;
  p.credit -= n - a;
}
// Viewing another runner must not transfer the right to take the last die.
// Derive the current hand from the saved round, including older partial turns.
function moveActor() {
  if (g.stage === "Move & buy")
    return order().find((j) => g.ps[j].state !== "Done");
}
function reviewing() {
  return g.stage === "Move & buy" && i !== moveActor();
}
function buyWindow() {
  return (
    g.stage === "Move & buy" &&
    !reviewing() &&
    p.state === "Buy" &&
    !p.pending &&
    !(mapped() && p.bonus) &&
    !beaverDue() &&
    !schmutzDue()
  );
}
function canBuy(c) {
  return (
    buyWindow() &&
    Object.hasOwn(g.set, c) &&
    g.stock[c] > 0 &&
    p.bought.length < 2 &&
    !p.bought.includes(c) &&
    p.coin + p.credit >= cost(c)
  );
}
function gain(c, buy = false, z = "Discard") {
  if (!(g.stock[c] > 0) || (buy && !canBuy(c))) return;
  if (buy) {
    pay(cost(c));
    p.bought.push(c);
  }
  g.stock[c]--;
  p[z].push(die(c));
  log((buy ? "Bought " : "Gained ") + c);
  if (buy && g.guidedCult) returnPups();
}
function done() {
  if (p.state === "Move") endMove();
  if (!buyWindow()) return;
  discard();
  p.state = "Done";
  p.step = p.coin = 0;
  let j = order().find((j) => g.ps[j].state != "Done");
  if (j != null) return select(j);
  if (g.newGuides) returnBorrowed();
  let score = g.ps.map((q) => (finishedRace(q) ? 10000 * q.lap + q.beyond : 0)),
    best = Math.max(...score);
  if (best && score.filter((x) => x == best).length == 1) {
    g.stage = "Finished";
    select(score.indexOf(best));
    log("Won the race");
    return;
  }
  if (best) log("Tie · extra round");
  g.first = (g.first + 1) % g.ps.length;
  round();
}
const mapped = () =>
    g.track == 2 ||
    (g.track === 5 && g.watersMapped) ||
    (g.track === 0 && g.curveMapped) ||
    (g.track === 4 && g.stillMapped) ||
    ([1, 3].includes(g.track) && g.fowlMapped),
  canMove = () =>
    !reviewing() && (p.instant || (p.state == "Move" && p.step > 0)),
  dist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.49);
function keepsFinishMarker() {
  return mapped() && [0, 1, 3, 4].includes(g.track);
}
function resumeAtStart(q) {
  if (!keepsFinishMarker() || q.id !== "F" || !q.lap || atLink(q)) return;
  if (g.finale) q.leg = 1;
  q.pos = starts[g.track];
  q.id = "S";
  q.line = 0;
}
function finish() {
  if (g.finale && p.leg === 1) {
    if (atLink()) return;
    p.id = "F";
    p.pos = board().grid.F;
    p.line = board().band("F");
    log("Reached the end of " + tracksList[g.track]);
    return;
  }
  p.lap++;
  p.beyond = 0;
  p.pos = starts[g.track];
  p.id = "S";
  p.line = 0;
  if (finishedRace(p) && keepsFinishMarker() && !canMove()) {
    p.id = "F";
    p.pos = board().grid.F;
    p.line = board().band("F");
  }
  if (g.finale && p.id === "S") enterLeg(1);
  log(
    finishedRace(p) ? "Crossed finish" : "Lap complete · continue from Start",
  );
}
let mode = "";
function applyBob(id) {
  if (
    reviewing() ||
    !p.bonus ||
    p.pending ||
    p.state !== "Buy" ||
    !nearbyRewards(p.id).includes(id)
  )
    return;
  p.bonus--;
  mode = "";
  claim(board().reward[id]);
}
function walk(path) {
  mode = "";
  for (const id of path) {
    const wet = board().water.has(id);
    if (!canMove() || !board().adjacent(p.id, id) || (wet && !stepsInWater()))
      return;
    p.hasMoved = true;
    if (p.instant) p.instant--;
    else spendSteps(1, wet);
    if (finishedRace(p)) p.beyond++;
    if (id === board().finish) {
      finish();
      finishFeather();
      return;
    }
    p.id = id;
    p.pos = board().grid[id];
    p.line = board().band(id);
    log("Moved · " + id);
    if (p.feather) {
      finishFeather();
      return;
    }
  }
}
function tap(e) {
  if (reviewing() && mode !== "place") return;
  let b = e.currentTarget.getBoundingClientRect(),
    at = [
      (100 * (e.clientX - b.left)) / b.width,
      (100 * (e.clientY - b.top)) / b.height,
    ],
    id = at.join(",");
  if (mapped()) {
    id = nearestCell(at);
    if (!id) return;
    at = board().grid[id];
  }
  if (!mode && p.pigeonPicking) {
    if (pigeonRoutes().has(id)) act(() => movePigeon(id));
    return;
  }
  if (!mode && waterTargets().includes(id)) {
    chooseWater(id);
    return;
  }
  if (mode === "bob") {
    if (nearbyRewards(p.id).includes(id)) act(() => applyBob(id));
    return;
  }
  if (mapped() && mode !== "place") {
    const path = legalRoutes(
      p.id,
      mode === "route" ? routeBudget() : 1,
      stepsInWater(),
    ).get(id);
    if (canMove() && path) act(() => walk(path));
    return;
  }
  if (mode !== "place" && !canMove()) return;
  act(() => {
    if (mode !== "place") {
      if (p.instant) p.instant--;
      else spendSteps(1);
      if (finishedRace(p)) p.beyond++;
    } else {
      mode = "";
      if (mapped()) {
        if (id === board().finish && id !== "S") return finish();
        p.line = board().band(id);
      }
    }
    p.id = id;
    p.pos = at;
    log("Moved · " + (mapped() ? id : "track"));
    if (p.feather && !p.instant) finishFeather();
  });
}
function resolveChoice() {
  p.pending = null;
  if (p.rewards?.length) claim(p.rewards.shift());
}
function claim(v) {
  if (Array.isArray(v)) {
    p.rewards = v.slice();
    resolveChoice();
    return;
  }
  log("Reward · " + v);
  if (typeof v == "number") {
    credits(v);
    if (p.rewards?.length) resolveChoice();
  } else if (v == "fan") {
    fan();
    if (p.rewards?.length) resolveChoice();
  } else p.pending = v;
}
function destinationReward() {
  if (!mapped() || (p.id === p.origin && (!g.finale || p.leg === p.originLeg)))
    return;
  return board().reward[p.id];
}
function endMove() {
  if (reviewing() || p.state !== "Move") return;
  delete p.pigeonPicking;
  mode = "";
  p.state = "Buy";
  if (pitDue()) {
    if (g.stock.light || g.stock.dark) p.pending = "pit";
    else log("Pitfall · no grey dice left");
    return;
  }
  const reward = destinationReward();
  if (reward) claim(reward);
}
const gainCaps = { four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10 };
function availableRewardDice() {
  return keys(g.stock).filter(
    (c) => cost(c) <= (gainCaps[p.pending] ?? Infinity),
  );
}
const action = (t, code, k = "", off = false) =>
    btn(t, "act(()=>{" + code + "})", k, off),
  db = dieButton,
  tray = (z, fn) =>
    row(
      p[z].map((d, j) => db(d, z, j, fn?.(d, j))).join("") ||
        "<small>Empty</small>",
    );
function edit(z, j) {
  let d = p[z][j],
    a = "p." + z + "[" + j + "]",
    cut = "p." + z + ".splice(" + j + ",1)[0]";
  popup(
    "<h2>" +
      d.c +
      " · " +
      d.f +
      "</h2>" +
      icon(d.c, d.f) +
      (g.set[d.c] ? card(g.set[d.c]) : "") +
      note("Manual effect • move this die") +
      row(
        zones
          .filter((t) => t != z)
          .map((t) => action(t, "p." + t + ".push(" + cut + ")"))
          .join("") +
          action("Free roll", "hit(" + cut + ")") +
          (d.c == "start"
            ? ""
            : action("Lose die", "lose('" + z + "'," + j + ")")),
      ) +
      note("Set face or mark as used") +
      row(
        [...new Set([...faces[d.c], "Blank"])]
          .map((f) =>
            action(
              f,
              "markPink(" +
                a +
                ",false);" +
                a +
                ".f='" +
                f +
                "';" +
                a +
                ".used=false",
            ),
          )
          .join("") +
          action(
            d.used ? "Restore" : "Mark used",
            "markPink(" +
              a +
              ",!" +
              a +
              ".used);" +
              a +
              ".used=!" +
              a +
              ".used",
          ),
      ) +
      (d.c != "start"
        ? row(
            order()
              .filter((k) => k != i)
              .map((k) =>
                action(
                  "Give to " + names[k],
                  "g.ps[" + k + "].Discard.push(" + cut + ")",
                ),
              )
              .join(""),
          )
        : ""),
  );
}
function toolsPanel() {
  popup(
    "<h2>Table controls</h2>" +
      note(
        "Apply printed effects and correct the table. Changes affect " +
          names[i] +
          ". Tap a die in a zone to move it, set its face, lose it or roll it.",
      ) +
      Object.entries({
        coin: "Money",
        credit: "Credits",
        step: "Steps",
        instant: "Immediate moves",
        delta: "Extra swords",
        line: "Red lines crossed",
        limit: "Draw this round",
        hand: "Draw tokens",
        fan: "Fan position only",
        lap: g.finale ? "Completed courses" : "Completed laps",
        beyond: "Beyond start",
      })
        .map(
          ([k, t]) =>
            '<div class=row style="margin:5px">' +
            action("−", "p." + k + "--", "", p[k] <= 0 && k != "delta") +
            '<span style="flex:1">' +
            t +
            " · " +
            p[k] +
            "</span>" +
            action("+", k === "credit" ? "credits(1)" : "p." + k + "++") +
            "</div>",
        )
        .join("") +
      row(
        action("Gain fan & rewards", "fan()") +
          btn("Place runner", "mode='place';dlg.close();render()") +
          (g.finale
            ? action(
                p.leg === 1
                  ? "Place at track 2 Start"
                  : "Place at track 1 Start",
                p.leg === 1 ? "enterLeg(2)" : "enterLeg(1)",
              )
            : "") +
          action(
            g.finale && p.leg === 1 ? "Place at crossing" : "Cross finish",
            "finish()",
          ) +
          action("Refill draw", "refill()"),
      ) +
      "<h3>Gain a die</h3><select id=dest>" +
      options(zones, "Discard") +
      "</select>" +
      row(
        keys(g.stock)
          .map((c) =>
            action(
              c + " · " + g.stock[c],
              "gain('" + c + "',false,$('#dest').value)",
              "",
              !g.stock[c],
            ),
          )
          .join(""),
      ),
  );
}
function rewardPanel() {
  return (
    "<h3>" +
    (p.pending == "lose" ? "Lose a die" : rewardLabel(p.pending)) +
    "</h3>" +
    row(
      (p.pending == "lose"
        ? zones
            .map((z) =>
              p[z]
                .map((d, j) =>
                  d.c == "start"
                    ? ""
                    : action(
                        z + " · " + d.c,
                        "lose('" + z + "'," + j + ");resolveChoice()",
                      ),
                )
                .join(""),
            )
            .join("")
        : availableRewardDice()
            .map((c) =>
              action(
                c + " · " + cost(c),
                "gain('" + c + "');resolveChoice()",
                "",
                !g.stock[c],
              ),
            )
            .join("")) + action("Decline", "resolveChoice()"),
    )
  );
}
function controls() {
  const s = p.state,
    draw = s === "Draw";
  if (reviewing()) {
    const current = moveActor();
    return (
      note(
        "Viewing " +
          names[i] +
          ". " +
          names[current] +
          " must finish moving, buying and discarding first.",
      ) +
      btn(
        "Return to " + names[current],
        "mode='';select(" + current + ");render()",
        "go",
      )
    );
  }
  if (g.stage == "Finished")
    return (
      "<h2>" + names[g.turn] + " wins</h2>" + note("The round is complete.")
    );
  if (g.stage === "Compare") {
    const pending = comparePanel();
    if (pending) return "<h3>" + g.compare + "</h3>" + pending;
    return (
      "<h3>" +
      g.compare +
      "</h3>" +
      card(g.set.red) +
      note(
        "Check remaining Run effects for all runners before moving. Use the runner tabs and table controls.",
      ) +
      (p.Active.some((d) => !d.used && (!skill(d) || guidedFace(d)))
        ? btn("Use remaining guided dice", "act(total)")
        : "") +
      cowPanel() +
      runChoices() +
      individualRun() +
      btn(
        peggyDue(p) ? "Choose a grey die first" : "Start movement",
        "checkMovement()",
        "go",
        peggyDue(p),
      )
    );
  }
  if (draw) {
    if (p.champion) return championPanel();
    const surplus = drawCount(p) - p.limit;
    if (surplus > 0 && mapped() && p.correctDraw)
      return (
        note(
          "Red lines corrected. Tap up to " +
            surplus +
            " extra dice drawn this round to return them. Keep any misses carried over.",
        ) +
        action("Keep carried dice", "p.correctDraw=false") +
        tray("Roll", (d, j) =>
          d.c === "start"
            ? "void 0"
            : "act(()=>p.Draw.push(p.Roll.splice(" + j + ",1)[0]))",
        )
      );
    let n = need();
    return (
      (p.greyFree
        ? note("Stinky Cheese · light and dark grey dice are free this draw.")
        : "") +
      (p.punch
        ? note(
            "Punch Guy · white and green dice do not count towards this draw.",
          )
        : "") +
      groupRollButton() +
      note(
        "Draw " +
          n +
          " more · allowance " +
          p.limit +
          " (9 base + " +
          p.hand +
          (p.hand === 1 ? " draw token + " : " draw tokens + ") +
          (p.limit - 9 - p.hand) +
          " red-line bonus)" +
          " plus the start die if held. Choose dice below or fill automatically.",
      ) +
      (n
        ? tray("Draw", (d, j) => "act(()=>draw(" + j + "))") +
          btn("Fill remaining", "act(fill)", "go")
        : btn(
            "Roll " + p.Roll.length + " dice",
            "act(toss)",
            "go",
            !p.Roll.length,
          ) + (!p.Roll.length ? btn("Pass", "act(ready)") : ""))
    );
  }
  if (s == "Push") {
    const immediate = immediatePanel();
    if (immediate) return immediate;
    const chance = p.Roll.reduce(
      (x, d) => (x * (6 - faces[d.c].length)) / 6,
      1,
    );
    return (
      rescueResult() +
      pushReminder() +
      rollPriorityPanel() +
      note(
        p.protectedNext
          ? "PiNOWple · your next push cannot bust."
          : risk()
            ? "Bust risk on next push · " + (chance * 100).toFixed(1) + "%"
            : "Safe to push · fewer than three active so far",
      ) +
      cowPanel() +
      row(
        btn(
          p.protectedNext ? "Protected push" : "Push",
          "act(toss)",
          "go",
          !p.Roll.length,
        ) +
          piChoices() +
          (g.newGuides ? pineappleChoices() : "") +
          (p.Roll.length &&
          p.Active.some((d) => has(d, "Pina Cubelada") && !d.used)
            ? btn("Protected push", "act(pushProtection)")
            : "") +
          btn("Pass", "act(ready)", "", !!p.must && !!p.Roll.length) +
          greenPushChoices(),
      )
    );
  }
  if (s === "Bust?" && g.guidedSeven && p.Active.some(unusedPunk))
    return (
      note(
        "You busted. Keep all active green and grey dice with Punk Fruit or discard everything active. Both options advance one fan.",
      ) +
      row(
        btn("Punk Fruit · keep green and grey", "act(punkBust)", "go") +
          btn("Discard all active dice", "act(bust)"),
      )
    );
  if (s === "Bust?" && g.guidedSix && g.set.green === "Rolling Stoned")
    return rescuePanel();
  if (s == "Bust?")
    return (
      note("All misses. Resolve any protection first.") +
      row(
        btn("Bust · gain fan", "act(bust)", "go") +
          (g.newGuides && p.Active.some((d) => has(d, "Keep On Rollin"))
            ? action("Keep On Rollin · lose green", "keepRolling()")
            : action(
                "Prevented by ability · manual",
                "p.state='Push';safePush()",
              )),
      )
    );
  if (s == "Cull")
    return (
      note(
        "Tap any misses below to discard them. Keep the others for next round.",
      ) +
      tray("Roll", (d, j) =>
        d.c == "start"
          ? "void 0"
          : "act(()=>p.Discard.push(p.Roll.splice(" + j + ",1)[0]))",
      ) +
      row(
        action(
          "Discard all misses",
          "p.Discard.push(...takeGroup(['Roll'],d=>d.c!=='start'))",
        ) + btn("Ready", "act(ready)", "go"),
      )
    );
  if (s == "Abilities" && hasImmediate(p)) return immediatePanel();
  if (s == "Abilities")
    return (
      note(
        "Use guided dice for printed results and automatic abilities. Resolve choices here or after comparison.",
      ) +
      cowPanel() +
      runChoices() +
      swordChoices() +
      row(
        btn("Use guided dice", "act(total)", "go") +
          btn("Lock swords · " + swords(p), "confirmLock()"),
      ) +
      individualRun()
    );
  if (s === "Move" && p.pigeonPicking) return pigeonMovePanel();
  if (s == "Move")
    return (
      (p.pinkLost
        ? note(
            "Pink power · " +
              p.pinkLost +
              (p.pinkLost === 1 ? " step deducted." : " steps deducted."),
          )
        : "") +
      pigeonMovePanel() +
      movementOptions() +
      note(
        "Tap the track once per step. " +
          (mapped()
            ? "End move resolves the destination reward."
            : "Apply rewards and red lines via Table controls."),
      ) +
      row(
        action(
          "Spend 4 for 1 step",
          "pay(4);grantSteps(1)",
          "",
          p.coin + p.credit < 4,
        ) +
          btn(
            "End move" +
              (pitDue() ? " · pitfall" : "") +
              (destinationReward()
                ? " · " + rewardLabel(destinationReward())
                : ""),
            "act(endMove)",
            "go",
          ) +
          (!mapped()
            ? action("Enter finish", "p.step--;finish()", "", !p.step)
            : ""),
      )
    );
  if (s == "Buy") {
    if (p.pending === "pit") return pitChoice();
    if (p.pending) return rewardPanel();
    if (p.bonus && mapped()) {
      const options = nearbyRewards(p.id);
      return (
        "<h3>Bob · " +
        p.bonus +
        " remaining</h3>" +
        note(
          options.length
            ? "Choose a nearby reward before buying. Each Bob may choose the same space."
            : "No rewards in range.",
        ) +
        row(
          options
            .map((k, j) =>
              action(
                j + 1 + " · " + rewardLabel(board().reward[k]),
                "applyBob('" + k + "')",
                "go",
              ),
            )
            .join("") + action("Skip remaining", "p.bonus=0;mode=''"),
        )
      );
    }
    if (schmutzDue()) return schmutzPanel();
    if (beaverDue()) return beaverPanel();
    return (
      note(
        "Buy up to two different colours below. Money is spent first. Credits carry over.",
      ) +
      pupNote() +
      btn("Discard & finish", "act(done)", "go")
    );
  }
  return (
    note("Waiting for the other runners.") +
    btn(
      "Next decision",
      'select(order().find(j=>!["Ready","Locked","Done"].includes(g.ps[j].state)));render()'.replaceAll(
        '"',
        "'",
      ),
    )
  );
}
function exportSave() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(g)], { type: "application/json" }),
  );
  a.download = "Cubitos-round-" + g.round + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function migrateLines(race) {
  if (race?.track === 4) return upgradeStill(race);
  if (race?.track === 0) return upgradeCurve(race);
  if (!race || race.track !== 2 || race.lineVersion === 2) return race;
  for (const q of race.ps) if (Object.hasOwn(grid, q.id)) q.line = band(q.id);
  const lead = Math.max(...race.ps.map((q) => q.line));
  for (const q of race.ps)
    if (q.state === "Draw") {
      q.limit = 9 + q.hand + lead - q.line;
      q.correctDraw = drawCount(q) > q.limit;
    }
  race.lineVersion = 2;
  return race;
}
file.onchange = async () => {
  let old = g;
  mode = "";
  try {
    let x = JSON.parse(await file.files[0].text());
    // The exported stage name contains a literal ampersand. Exempt only
    // this known value from the text check, without changing the race.
    const fields = x.stage === "Move & buy" ? { ...x, stage: "" } : x;
    if (
      x.v != 1 ||
      !tracksList[x.track] ||
      !x.ps ||
      (x.takeThat &&
        (!x.guidedCult ||
          x.stage !== "Compare" ||
          x.set.red !== "Take That" ||
          !Number.isInteger(x.takeThat.winner) ||
          !x.ps[x.takeThat.winner] ||
          (x.takeThat.donor !== undefined &&
            (!Number.isInteger(x.takeThat.donor) ||
              !x.ps[x.takeThat.donor] ||
              x.takeThat.donor === x.takeThat.winner)))) ||
      (x.fowlMapped &&
        !x.finale &&
        (![1, 3].includes(x.track) ||
          !x.ps.every((q) =>
            Object.hasOwn(
              (x.track === 1 ? islandHopper : pitsPerils).grid,
              q.id,
            ),
          ))) ||
      (x.finale &&
        (x.laps !== 1 ||
          !(
            (x.track === 4 && x.stillMapped && x.watersMapped) ||
            (x.track === 1 && x.fowlMapped && x.curveMapped)
          ) ||
          !x.ps.every(
            (q) =>
              [1, 2].includes(q.leg) &&
              Object.hasOwn(
                (x.track === 1
                  ? q.leg === 1
                    ? islandHopper
                    : aheadCurve
                  : q.leg === 1
                    ? stillWaters
                    : testingWaters
                ).grid,
                q.id,
              ),
          ))) ||
      !vals(x.set).every((n) => Object.hasOwn(cards, n)) ||
      /[<>&"']/.test(
        JSON.stringify(fields, (k, v) =>
          typeof v == "string" ? v.replace(/[^<>&"']/g, "") : v,
        ).replaceAll('"', ""),
      ) ||
      JSON.stringify(x).includes('\\"')
    )
      throw Error();
    if (
      !x.ps.every(
        (q) =>
          zones.every((z) => q[z].every((d) => Object.hasOwn(faces, d.c))) &&
          q.pos.every(Number.isFinite),
      ) ||
      !keys(x.set).every((c) => col(x.set[c]) == c) ||
      !keys(x.stock).every((c) => Object.hasOwn(faces, c))
    )
      throw Error();
    g = migrateLines(x);
    historyList = [];
    render();
  } catch {
    g = old;
    alert("Cannot read this race save.");
  }
  file.value = "";
};
function render() {
  select(g.turn);
  if (canMove()) resumeAtStart(p);
  if (
    !reviewing() &&
    mode !== "place" &&
    mapped() &&
    p.state === "Buy" &&
    p.bonus &&
    !p.pending
  )
    mode = "bob";
  else if (mode === "bob") mode = "";
  if (!reviewing() && p.pigeonPicking && !pigeonRoutes().size)
    delete p.pigeonPicking;
  const planned =
    mode === "route"
      ? legalRoutes(p.id, routeBudget(), stepsInWater())
      : new Map();
  const numbered = mode
    ? []
    : p.pigeonPicking
      ? [...pigeonRoutes().keys()]
      : p.feather
        ? featherTargets()
        : waterTargets();
  const targets = numbered.length
    ? numbered
    : mode === "bob"
      ? nearbyRewards(p.id)
      : mode === "route"
        ? [...planned.keys()]
        : [];

  if (p.state == "Draw" && !p.champion && need()) refill();
  if (p.Active.length >= 3 && g.stage == "Roll") p.risk = true;
  save();
  let t = tracksList[runnerTrack()],
    s = p.state,
    sc = $(".scroll"),
    x = sc?.scrollLeft || 0,
    y = sc?.scrollTop || 0,
    open = $("#zones")?.open;
  if (g.finale && sc?.dataset.track !== String(runnerTrack())) {
    zoom = 1;
    x = 0;
    y = 0;
  }
  main.innerHTML =
    "<header><strong>CUBITOS <small> / " +
    g.round +
    "</small></strong>" +
    row(
      btn("Help", "guide()") +
        btn("Undo", "undo()", "", !historyList.length) +
        btn("Export", "exportSave()") +
        btn("Setup", "lobby()"),
    ) +
    "</header>" +
    (!storage ? note("Local saving unavailable. Export before closing.") : "") +
    '<div class="row tabs">' +
    g.ps
      .map((q, j) =>
        btn(
          '<b style="color:' +
            paint[j] +
            '">' +
            (j + 1) +
            " " +
            names[j] +
            (g.first == j ? " · Start" : "") +
            "</b><br>" +
            q.state +
            " · " +
            (g.swordTotals?.[j] ?? swords(q)) +
            " swords" +
            lapLabel(q),
          "mode='';select(" + j + ");render()",
          i == j ? "on" : "",
          g.stage == "Finished",
        ),
      )
      .join("") +
    "</div><div class=table><div><section>" +
    row(
      "<b>" +
        t +
        "</b>" +
        btn("−", "zoom=Math.max(1,zoom-1);render()") +
        btn("+", "zoom=Math.min(4,zoom+1);render()") +
        (g.finale ? btn("Both tracks", "overview()") : "") +
        btn("Table controls", "toolsPanel()") +
        (mapped() &&
        !atLink() &&
        !p.pigeonPicking &&
        !reviewing() &&
        (s === "Move" || planImmediate(p)) &&
        routeBudget() > 1 &&
        !mode
          ? btn(
              "Plan route · " + routeBudget() + " steps",
              "mode='route';render()",
              "go",
            )
          : ""),
    ) +
    (mode
      ? row(
          "Tap to " +
            (mode === "place"
              ? "place runner"
              : mode === "route"
                ? "move by shortest route · numbers show steps"
                : "choose a numbered Bob reward") +
            (mode === "bob" ? "" : btn("Cancel", "mode='';render()")),
        )
      : "") +
    '<div class=scroll data-track="' +
    runnerTrack() +
    '"><div class=map onclick="tap(event)" style="width:' +
    zoom * 100 +
    '%"><img draggable=false src="' +
    tracks[t] +
    '">' +
    targets
      .map(
        (k, j) =>
          '<div class="pin marker" style="left:' +
          board().grid[k][0] +
          "%;top:" +
          board().grid[k][1] +
          '%">' +
          (mode === "bob" || numbered.length ? j + 1 : planned.get(k).length) +
          "</div>",
      )
      .join("") +
    (mapped() && canMove() && !mode && !p.feather && !p.pigeonPicking
      ? [...legalRoutes(p.id, 1, stepsInWater()).keys()]
          .map(
            (k) =>
              '<div class=pin style="width:2.6%;background:#fffa;left:' +
              board().grid[k][0] +
              "%;top:" +
              board().grid[k][1] +
              '%"></div>',
          )
          .join("")
      : "") +
    runnerPins(runnerTrack()) +
    "</div></div>" +
    note(
      g.finale
        ? finaleStatus()
        : mapped()
          ? "White dots show legal steps." +
            (raceLaps() > 1 && !finishedRace(p)
              ? " Lap " +
                (p.lap + 1) +
                " of 2 · " +
                p.line +
                " of " +
                lapLines() +
                " red lines this lap · " +
                raceProgress(p) +
                " overall."
              : "") +
            (g.track === 1
              ? " Start at the bottom left. Finish at the top right. Stop on the stones to choose a shortcut."
              : g.track === 3
                ? " Start at the top left. Finish at the top right. Pitfalls only apply when you end movement."
                : g.track === 0
                  ? " Start on the left. Finish at the bottom centre. Stop on a shortcut to use it."
                  : g.track === 4
                    ? " Start at the bottom left. Finish at the top right. Stop on a shortcut or jet pack to use it."
                    : g.track === 5
                      ? " Stop on a shortcut or jet pack to use it."
                      : " Leave Start to the right. Enter from the left to complete a lap.")
          : [0, 1, 3, 4, 5].includes(g.track)
            ? "Legacy race · manual movement. Start a new race on this track for mapped movement."
            : "Free placement · judge legal steps on the scan. Use Table controls for specials.",
    ) +
    "</section></div><div><section><div class=tag>" +
    g.stage +
    " / " +
    names[i] +
    " · " +
    s +
    "</div>" +
    row(
      ["Steps", "Money", "Credits", "Fans", "Red lines"]
        .map(
          (t, j) =>
            "<div class=stat><b>" +
            [p.step, p.coin, p.credit, p.fan, p.line][j] +
            "</b>" +
            t +
            "</div>",
        )
        .join(""),
    ) +
    pinkReminder() +
    (g.guidedCult &&
    ["Run", "Compare"].includes(g.stage) &&
    (g.set.white === "Scrappy Cat" || g.set.purple === "Scrappy Dino")
      ? note(
          "Draw tokens · " +
            p.hand +
            " · Keep for future draws or spend on a Scrappy ability.",
        )
      : "") +
    (g.stage === "Compare" &&
    g.set.pink === "Fowl Being" &&
    !p.greyCredits &&
    p.Active.some((d) => grey(d) && !d.used && d.f === "1 coin")
      ? note(
          "Grey money waits for Fowl Being. Use the dice now or collect the result when movement starts.",
        )
      : "") +
    (p.Active.some((d) => d.now && d.repeated)
      ? note("PiNOWple · resolve the copied Now ability before pushing.")
      : "") +
    ((!g.guidedWhatevs &&
      vals(g.set).some(
        (n) => whatevsCards.includes(n) || justiceCards.includes(n),
      )) ||
    (!g.guidedNow && vals(g.set).some((n) => doItCards.includes(n))) ||
    (!g.guidedCult && vals(g.set).some((n) => cultCards.includes(n))) ||
    (!g.newGuides &&
      vals(g.set).some((n) => thirdSet.includes(n) || fourthSet.includes(n))) ||
    (!g.guidedFive && vals(g.set).some((n) => fifthSet.includes(n))) ||
    (!g.guidedSix && vals(g.set).some((n) => sixthSet.includes(n))) ||
    (!g.guidedSeven && vals(g.set).some((n) => seventhSet.includes(n)))
      ? note(
          "Earlier save · finish this round with the previous card controls. The new guidance starts next round.",
        )
      : "") +
    (all(p).some((d) => d.borrowed)
      ? note(
          "Dashed border · temporary die. It returns automatically at round end.",
        )
      : "") +
    mandatoryNote() +
    controls() +
    "</section><section>" +
    ["Active", "Roll"]
      .map((z) => "<h3>" + z + " · " + p[z].length + "</h3>" + tray(z))
      .join("") +
    "<details id=zones " +
    (open ? "open" : "") +
    "><summary>Draw " +
    p.Draw.length +
    " · Discard " +
    p.Discard.length +
    " · Draw tokens " +
    p.hand +
    "</summary>Draw" +
    tray("Draw") +
    "Discard" +
    tray("Discard") +
    "</details>" +
    note(
      "Tap a die to inspect or change it. Table controls let you override the rules.",
    ) +
    "</section></div></div><h3>Market · " +
    p.bought.length +
    ' / 2 bought</h3><div class="grid market">' +
    keys(g.set)
      .sort((a, b) => cost(a) - cost(b))
      .map(
        (c) =>
          "<div>" +
          card(g.set[c]) +
          row(
            (buyWindow()
              ? action(
                  "Buy " + cost(c),
                  "gain('" + c + "',true)",
                  "go",
                  !canBuy(c),
                )
              : "") +
              "<small>" +
              c +
              " · " +
              g.stock[c] +
              " left · " +
              (initial.includes(g.set[c]) ||
              secondSet.includes(g.set[c]) ||
              newCard(g.set[c]) ||
              guided(g.set[c])
                ? "Guided"
                : "Manual") +
              "</small>",
          ) +
          "</div>",
      )
      .join("") +
    "</div><details><summary>Race log</summary>" +
    g.log.slice(0, 200).map(note).join("") +
    "</details>";
  $(".scroll").scrollTo(x, y);
}
for (let o of [tracks, cards])
  for (let k in o) {
    let src = o == cards ? o[k][2] : o[k];
    if (!src) continue;
    let url = URL.createObjectURL(
      new Blob(
        [Uint8Array.from(atob(src.split(",")[1]), (c) => c.charCodeAt(0))],
        { type: "image/webp" },
      ),
    );
    if (o == cards) o[k][2] = url;
    else o[k] = url;
  }
try {
  g = migrateLines(JSON.parse(localStorage[saveKey] || "null"));
} catch {
  storage = false;
}
g ? render() : lobby();

function confirmLock() {
  if (
    [
      "Punch Guy",
      "Mr Soldier",
      "Take That",
      "Mine Mine",
      "Champion",
      "Supah General",
      "Crabby",
    ].includes(g.set.red) &&
    active("red") &&
    active("white")
  ) {
    const bark = p.Active.findIndex(
      (d) => !d.used && !d.barkFan && has(d, "Captain Bark"),
    );
    if (bark !== -1)
      return popup(
        "<h2>Captain Bark</h2>" +
          note(
            "Winning the sword comparison can remove your last red die. Resolve Captain Bark now to keep the fan option.",
          ) +
          row(
            btn("Choose effect", "chooseRun(" + bark + ")") +
              btn("Lock anyway", "act(lock)"),
          ),
      );
  }

  if (
    g.newGuides &&
    g.set.red === "Supah General" &&
    swords(p) > 0 &&
    p.Active.some((d) => has(d, "Llama Rama") && d.f === "Power" && !d.used)
  )
    return popup(
      "<h2>Llama-Rama</h2>" +
        note(
          "The fan can increase your Supah General movement. Take the power bonus before comparison?",
        ) +
        row(
          action(
            "Use power and lock",
            "for(const d of p.Active)if(has(d,'Llama Rama')&&d.f==='Power')use(d);lock()",
            "go",
          ) + action("Lock anyway", "lock()"),
        ),
    );
  if (g.newGuides) return act(lock);
  const dogs = p.Active.filter((d) => has(d, "Rich Dog") && !d.used).length;
  if (!dogs) return act(lock);
  popup(
    "<h2>Rich Dog</h2>" +
      note(
        "You must return " +
          dogs +
          " Rich Dog dice. Take their money before locking swords?",
      ) +
      row(
        action(
          "Take " + 3 * dogs + " money and lock",
          "for(const d of [...p.Active])if(has(d,'Rich Dog'))use(d);lock()",
          "go",
        ) + btn("Decline money and lock", "act(lock)"),
      ),
  );
}
