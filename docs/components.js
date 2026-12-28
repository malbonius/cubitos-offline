// Display-only resources. A race stores character indices, never artwork.
const characters = [
  ["Fox", "#ff943c"],
  ["Turtle", "#74d082"],
  ["Lion", "#ffdf42"],
  ["Elephant", "#79bef7"],
  ["Monkey", "#ff7167"],
  ["Octopus", "#ada8ed"],
  ["Pig", "#ff81d6"],
  ["Sheep", "#ffffff"],
];
let seats = [0, 1, 2],
  extras = null,
  fanOpen = false;
function validSeats(a, n) {
  return (
    Array.isArray(a) &&
    a.length === n &&
    new Set(a).size === n &&
    a.every((k) => Number.isInteger(k) && k >= 0 && k < characters.length)
  );
}
function syncSeats() {
  const current = g.characters || [0, 1, 2];
  current.forEach((k, j) => {
    [names[j], paint[j]] = characters[k];
  });
}
function figure(name, fallback) {
  return extras
    ? '<img class="figure" draggable="false" alt="" src="' +
        extras.pieces[name] +
        '">'
    : fallback;
}
function characterSetup() {
  return (
    '<section class="crew"><h2>Runners</h2><div class="seats">' +
    seats
      .slice(0, count)
      .map((id, j) => {
        const [name, colour] = characters[id];
        return (
          '<button aria-label="Choose runner ' +
          (j + 1) +
          " · " +
          name +
          '" style="--colour:' +
          colour +
          '" onclick="pickSeat(' +
          j +
          ')">' +
          figure(name, "<b>" + (j + 1) + "</b>") +
          "<span>" +
          name +
          "</span></button>"
        );
      })
      .join("") +
    "</div></section>"
  );
}
function pickSeat(j) {
  popup(
    "<h2>Choose runner " +
      (j + 1) +
      "</h2>" +
      note("Choose another runner’s character to swap places.") +
      '<div class="cast">' +
      characters
        .map(([name, colour], id) => {
          const taken = seats.slice(0, count).indexOf(id);
          return (
            '<button style="--colour:' +
            colour +
            '" class="' +
            (seats[j] === id ? "on" : "") +
            '" onclick="assignSeat(' +
            j +
            "," +
            id +
            ')">' +
            figure(name, "") +
            "<b>" +
            name +
            "</b><small>" +
            (taken < 0
              ? "Available"
              : taken === j
                ? "Selected"
                : "Swap with " + (taken + 1)) +
            "</small></button>"
          );
        })
        .join("") +
      "</div>",
  );
}
function assignSeat(j, id) {
  const k = seats.indexOf(id);
  if (k !== -1) seats[k] = seats[j];
  seats[j] = id;
  dlg.close();
  lobby();
}
function trackChoices() {
  const group = (title, indices) =>
    "<h3>" +
    title +
    '</h3><div class="grid tracks">' +
    indices
      .map((j) => {
        const t = tracksList[j],
          selected = track === j || (plannedFinale && j === secondTrack(track));
        return (
          '<button class="' +
          (selected ? "on" : "") +
          '" onclick="chooseTrack(' +
          j +
          ')"><img alt="" src="' +
          tracks[t] +
          '">' +
          t +
          (plannedFinale && selected
            ? "<small>Track " + (j === track ? 1 : 2) + " of 2</small>"
            : "") +
          "</button>"
        );
      })
      .join("") +
    "</div>";
  // Keep catalogue and pack indices stable for existing saves.
  return group("Base game", [2, 0, 5, 4]) + group("Fowl Play", [3, 1]);
}
const fanCells = [
  [11, 51],
  [27, 22],
  [39, 22],
  [51.5, 22],
  [64, 22],
  [75, 22],
  [83, 30],
  [86, 50],
  [83, 70],
  [75, 79],
  [64, 79],
  [51.5, 79],
  [39, 79],
  [27, 79],
];
function fanTrack() {
  const markers = g.ps
    .map((q, j) => {
      const sharing = g.ps.filter((other) => other.fan === q.fan),
        offset = sharing.indexOf(q) - (sharing.length - 1) / 2;
      const [x, y] = fanCells[Math.min(13, q.fan)] || fanCells[0];
      return (
        '<span class="fan-piece" style="--colour:' +
        paint[j] +
        ";left:" +
        (x + (q.fan ? offset * 4.25 : 0)) +
        "%;top:" +
        (y + (q.fan ? 0 : offset * 16)) +
        '%" aria-label="' +
        names[j] +
        " · " +
        q.fan +
        ' fans">' +
        figure(names[j], j + 1) +
        "</span>"
      );
    })
    .join("");
  return (
    '<details id="fan-track" ' +
    (fanOpen ? "open" : "") +
    ' ontoggle="if(this.isConnected)fanOpen=this.open"><summary>Fan track</summary>' +
    (extras
      ? '<div class="stadium"><img alt="Fan track from the stands to space 13" width="4953" height="2084" src="' +
        extras.fans +
        '">' +
        markers +
        "</div>"
      : note(
          "Load Cubitos-Artwork-v2.json in Setup to see the printed track.",
        )) +
    '<div class="fan-key">' +
    g.ps
      .map(
        (q, j) =>
          '<b style="color:' +
          paint[j] +
          '">' +
          names[j] +
          " · " +
          q.fan +
          "</b>",
      )
      .join("") +
    "</div></details>"
  );
}
function clarification(n) {
  const entry = extras?.notes[n];
  if (!entry) return "";
  return (
    '<details class="clarification"><summary>Rulebook clarification</summary><p>' +
    (entry.page === 4 ? "Fowl Play" : "Base game") +
    " · page " +
    entry.page +
    "</p>" +
    entry.parts
      .map(
        (src) =>
          '<img alt="' + cardTitle(n) + ' clarification" src="' + src + '">',
      )
      .join("") +
    "</details>"
  );
}
function greySupply() {
  return (
    '<div class="supply" aria-label="Grey dice available"><b>Grey supply</b><span>Light <b>' +
    g.stock.light +
    "</b></span><span>Dark <b>" +
    g.stock.dark +
    "</b></span></div>"
  );
}
function catOptions(index) {
  return (
    '<div class="cat-list">' +
    keys(g.stock)
      .filter((c) => g.stock[c] > 0 && cost(c) <= p.fan)
      .sort((a, b) => cost(a) - cost(b))
      .map((c) => {
        const name = g.set[c],
          title = name
            ? cardTitle(name)
            : c === "light"
              ? "Light grey"
              : "Dark grey";
        return (
          '<div class="cat-item" style="--colour:' +
          palette[c] +
          '"><button onclick="act(()=>useChoice(' +
          index +
          ",'" +
          c +
          "'))\"><b>" +
          title +
          "</b><small>" +
          c +
          " · cost " +
          cost(c) +
          " · " +
          g.stock[c] +
          " left</small></button>" +
          '<button aria-expanded="false" aria-label="View ' +
          title +
          '" onclick="catView(\'' +
          c +
          '\',this)">View</button></div><div class="cat-info" hidden></div>'
        );
      })
      .join("") +
    "</div>"
  );
}
function catView(c, button) {
  const panel = button.parentElement.nextElementSibling;
  const show = panel.hidden;
  panel.hidden = !show;
  button.setAttribute("aria-expanded", show);
  button.textContent = show ? "Hide" : "View";
  button.setAttribute(
    "aria-label",
    button.textContent +
      " " +
      button.previousElementSibling.querySelector("b").textContent,
  );
  if (!show) return;
  const name = g.set[c];
  panel.innerHTML = name
    ? '<div class="card-frame">' + card(name) + "</div>" + clarification(name)
    : note(
        c === "light"
          ? "One money face and five blanks."
          : "One money face, one step face and four blanks.",
      );
  // Keep the choice list open while inspecting the card.
  const art = panel.querySelector(".card");
  if (art) {
    art.removeAttribute("onclick");
    art.removeAttribute("onkeydown");
    art.removeAttribute("tabindex");
    art.removeAttribute("role");
  }
  button.parentElement.scrollIntoView({ block: "start" });
}
