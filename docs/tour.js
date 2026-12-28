// Tour de Cube, base rulebook p. 8. Keep the catalogue keys in colour order.
const comboSet = [
  "Bob",
  "Captain Bark",
  "Pina Cubelada",
  "Pinch Eater",
  "You Bet Jurrasican",
  "Mr Soldier",
  "Dope Cat",
  "Cheese Boy",
];
const fansSet = [
  "Chilly Mc Chillster",
  "Rich Dog",
  "Punk Fruit",
  "Mr Bats",
  "Wikiwiki Dinosaur",
  "Supah General",
  "Cat Tastrophy",
  "The Big Cheese",
];
const finaleSet = [
  "Stogie",
  "Dapper Doggie",
  "Rolling Stoned",
  "The Babe",
  "Cubeasaurus",
  "El Bandito",
  "Smelly Cat",
  "The Cheese Stands Alone",
];
let plannedFinale = false;
function combotastic() {
  applyPreset(comboSet, 5);
}
function suchMuchFans() {
  applyPreset(fansSet, 0);
}
function grandFinale() {
  applyPreset(finaleSet, 4);
  plannedFinale = true;
}
function chooseTrack(j) {
  if (plannedFinale) plannedLaps = 1;
  plannedFinale = false;
  track = j;
  lobby();
}
function presetButton(label, fn, market, index, laps = 1, linked = false) {
  return btn(
    label,
    fn + ";lobby()",
    track === index &&
      plannedFinale === linked &&
      expanded === (market.length === 10) &&
      plannedLaps === laps &&
      market.every((n) => setup[col(n)] === n)
      ? "on"
      : "",
  );
}
function tourSetup() {
  return (
    '<div class="tag">Tour de Cube</div>' +
    row(
      presetButton("Combotastic", "combotastic()", comboSet, 5) +
        presetButton("Such Much Fans", "suchMuchFans()", fansSet, 0) +
        presetButton("Grand Finale", "grandFinale()", finaleSet, 4, 1, true),
    )
  );
}
const secondTrack = (index) => (index === 1 ? 0 : 5);
const courseName = (index) =>
  index === 1 ? "Birdy Cup marathon" : "Grand Finale";
function finaleSetup() {
  return (
    '<div class="course-note"><b>' +
    courseName(track) +
    " · two tracks</b>" +
    note(
      "1 · " +
        tracksList[track] +
        " → 2 · " +
        tracksList[secondTrack(track)] +
        ". Spend one step between tracks. Choose any single track below to keep these cards on that track.",
    ) +
    "</div>"
  );
}

// g.track stays fixed for storage. Each runner advances independently.
const runnerTrack = (q = p) =>
  g.finale && q.leg === 2 ? secondTrack(g.track) : g.track;
const atLink = (q = p) => g.finale && q.leg === 1 && q.id === "F";
function finaleProgress(q) {
  const first = board({ leg: 1 }).band("F");
  const total = first + board({ leg: 2 }).band("F");
  if (q.leg === 2 && q.id === "F" && q.lap) return total * q.lap;
  return total * q.lap + (q.leg === 2 ? first : 0) + q.line;
}
function enterLeg(leg) {
  p.leg = leg;
  p.id = "S";
  p.pos = board().grid.S;
  p.line = 0;
  p.effects = [];
  mode = "";
}
function linkTracks() {
  if (!atLink() || !canMove()) return;
  if (p.instant) p.instant--;
  else spendSteps(1);
  if (finishedRace(p)) p.beyond++;
  p.hasMoved = true;
  enterLeg(2);
  finishFeather();
  log("Spent 1 step · entered " + tracksList[runnerTrack()]);
}
function linkControl() {
  if (!atLink()) return "";
  return (
    '<div class="course-note"><b>Finish of track 1</b>' +
    note(
      "You can stop here or spend one step to reach Start on " +
        tracksList[secondTrack(g.track)] +
        ".",
    ) +
    action("Enter track 2 · 1 step", "linkTracks()", "go", !canMove()) +
    "</div>"
  );
}
function finaleStatus() {
  return (
    courseName(g.track) +
    " · Track " +
    p.leg +
    " of 2 · " +
    raceProgress(p) +
    " red lines overall. " +
    (atLink()
      ? "The next step takes you to the second track."
      : p.leg === 2
        ? g.track === 1
          ? "Finish at the bottom centre."
          : "Finish at the top left."
        : "Head to the top right, then spend one step to change tracks.")
  );
}
function runnerPins(index) {
  return g.ps
    .map((q, j) => {
      if (runnerTrack(q) !== index) return "";
      const sharing = g.ps.filter(
        (other) => runnerTrack(other) === index && other.id === q.id,
      );
      const offset = sharing.indexOf(q) - (sharing.length - 1) / 2;
      const vertical = index === 0 && ["S", "F"].includes(q.id);
      const x = q.pos[0] + (vertical ? 0 : offset * 3.2);
      const y = q.pos[1] + (vertical ? offset * 10 : 0);
      return (
        '<div class="pin runner" aria-label="' +
        names[j] +
        '" style="background:' +
        paint[j] +
        ";left:" +
        x +
        "%;top:" +
        y +
        "%;z-index:" +
        (i === j ? 4 : 1) +
        '">' +
        (j + 1) +
        "</div>"
      );
    })
    .join("");
}
function overview() {
  if (!g.finale) return;
  popup(
    "<h2>" +
      courseName(g.track) +
      "</h2>" +
      [g.track, secondTrack(g.track)]
        .map((index, k) => {
          const entries = g.ps
            .map((q, j) =>
              runnerTrack(q) === index
                ? '<span style="color:' +
                  paint[j] +
                  '">' +
                  (j + 1) +
                  " " +
                  names[j] +
                  " · " +
                  (finishedRace(q)
                    ? "Finish +" + q.beyond
                    : atLink(q)
                      ? "At the crossing"
                      : raceProgress(q) + " lines") +
                  "</span>"
                : "",
            )
            .join("");
          return (
            "<h3>" +
            (k + 1) +
            " · " +
            tracksList[index] +
            "</h3>" +
            '<div class="overview-map"><img alt="' +
            tracksList[index] +
            '" src="' +
            tracks[tracksList[index]] +
            '">' +
            runnerPins(index) +
            "</div>" +
            row(entries || "<small>No runners on this track</small>") +
            (k === 0
              ? note("One step from this Finish to the next Start.")
              : "")
          );
        })
        .join(""),
  );
}

// Dope Cat has two independent Run sections. The bulk action takes all
// available money. An individual action can leave the other section open.
function catValue(d) {
  return (
    (d.catBrown ? 0 : 2 * active("brown")) +
    (d.catGreen ? 0 : 3 * active("green"))
  );
}
function useDopeCat(j, c) {
  const d = p.Active[j];
  if (
    !d ||
    d.used ||
    !has(d, "Dope Cat") ||
    !["brown", "green"].includes(c) ||
    !active(c)
  )
    return;
  const key = c === "brown" ? "catBrown" : "catGreen";
  if (d[key]) return;
  d[key] = true;
  p.coin += c === "brown" ? 2 : 3;
  d.used = !!(d.catBrown && d.catGreen);
  log("Dope Cat · " + c);
}
function catChoices(j, d) {
  return (
    (active("brown") && !d.catBrown
      ? action("Dope Cat · 2 money", "useDopeCat(" + j + ",'brown')")
      : "") +
    (active("green") && !d.catGreen
      ? action("Dope Cat · 3 money", "useDopeCat(" + j + ",'green')")
      : "")
  );
}
