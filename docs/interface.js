// Display state is local to this tab. Never put layout preferences into a race export.
const signs = {
  turn: "M4 12h16m-6-6 6 6-6 6",
  flag: "M5 21V4m0 1c5-5 9 4 15-1v10c-6 5-10-4-15 1",
  track: "M9 5 3 8v13l6-3 6 3 6-3V5l-6 3-6-3Zm0 0v13m6-10v13",
  dice: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Zm1.5 4.5h.2M12 12h.2m4.3 4.5h.2",
  shop: "M4 10v10h16V10M2 9l2-6h16l2 6q-2 5-5 1-3 4-5 0-3 4-5 0-3 4-5-1ZM9 20v-5h6v5",
  undo: "M9 4 3 10l6 6m-6-6h11q7 0 7 9",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3h.1",
  export: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  setup: "M3 7h3m5 0h10M3 17h10m5 0h3M6 5h5v4H6zm7 10h5v4h-5z",
  centre:
    "M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM12 2v5m0 10v5M2 12h5m10 0h5M12 12h.1",
  expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
  shrink: "M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6",
  sword: "M4 3l4 1 12 16M3 3l1 5 16 12m-6-2 4-4M4 20 20 4l1 4-6 5M6 14l4 4",
  steps:
    "M8 3c-3 0-4 4-4 7l1 3h5l1-5q0-5-3-5Zm-3 13v2q3 3 5 0v-2Zm12-9q-4 0-4 6l1 3h5l1-3q0-6-3-6Zm-3 12v1q3 3 5 0v-1Z",
  money: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7l4 5-4 5-4-5Z",
  credit: "M3 5h18v14H3zm0 5h18M7 15h3",
  line: "M3 18 9 6m0 12 6-12m0 12 6-12",
  log: "M9 5h12M9 12h12M9 19h12M3 5h.2M3 12h.2M3 19h.2",
  left: "M15 5 8 12l7 7",
  right: "M9 5l7 7-7 7",
  close: "M5 5l14 14M5 19 19 5",
};
function glyph(key) {
  return (
    '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (key === "dice" ? 2.7 : 2) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    signs[key] +
    '"/></svg>'
  );
}
function brand() {
  return '<span class="brand"><svg viewBox="0 0 40 42" aria-hidden="true"><path fill="#ffe49a" d="M20 1 38 10 20 20 2 10Z"/><path fill="#ffb747" d="M2 13 19 23V41L2 31Z"/><path fill="#ff784c" d="M38 13 22 23V41L38 31Z"/><g fill="#132a35"><ellipse cx="20" cy="10" rx="4" ry="2.6"/><circle cx="7" cy="21" r="2.2"/><circle cx="14" cy="32" r="2.2"/><circle cx="26" cy="33" r="2"/><circle cx="30" cy="27" r="2"/><circle cx="34" cy="21" r="2"/></g></svg>CUBITOS</span>';
}
function tool(label, key, code, cls = "", disabled = false) {
  return btn(
    glyph(key) + "<span>" + label + "</span>",
    code,
    "tool " + cls,
    disabled,
  );
}
function iconOnly(label, key, code) {
  return (
    '<button aria-label="' +
    label +
    '" title="' +
    label +
    '" onclick="' +
    code +
    '">' +
    glyph(key) +
    "</button>"
  );
}
function masthead(playing) {
  return (
    "<header>" +
    brand() +
    (playing ? '<span class="round-no">Round ' + g.round + "</span>" : "") +
    '<div class="row utilities">' +
    (!playing && g ? btn("Resume", "render()", "go") : "") +
    tool("Help", "help", "guide()") +
    (playing
      ? tool("Export", "export", "exportSave()") +
        tool("Setup", "setup", "lobby()")
      : btn("Load save", "file.click()")) +
    "</div></header>"
  );
}
function raceBar() {
  const tabs = g.ps
    .map((q, j) => {
      const label = lapLabel(q).replace("<br>", ""),
        tally = g.swordTotals?.[j] ?? swords(q);
      return (
        '<button aria-pressed="' +
        (j === i) +
        '" style="--colour:' +
        paint[j] +
        "\" onclick=\"mode='';select(" +
        j +
        ');render();window.scrollTo(0,0)" ' +
        (g.stage === "Finished" ? "disabled" : "") +
        ">" +
        '<span class="number">' +
        (extras
          ? '<span class="seat-no">' +
            (j + 1) +
            "</span>" +
            figure(names[j], "")
          : j + 1) +
        '</span><span class="hand"><b>' +
        names[j] +
        (j === g.first
          ? '<span title="Start player" aria-label="Start player">' +
            glyph("flag") +
            "</span>"
          : "") +
        "</b><small>" +
        q.state +
        (label ? ' <span class="lap">' + label + "</span>" : "") +
        "</small></span>" +
        '<span class="tally" aria-label="' +
        tally +
        ' swords">' +
        glyph("sword") +
        tally +
        "</span></button>"
      );
    })
    .join("");
  const data = [
    ["Steps", p.step, "steps"],
    ["Money", p.coin, "money"],
    ["Credits", p.credit, "credit"],
    ["Fans", p.fan, "flag"],
    ["Red lines", p.line, "line"],
  ];
  return (
    '<div class="hud"><div class="tabs" aria-label="Runners">' +
    tabs +
    '</div><div class="stats">' +
    data
      .map(
        ([label, value, key]) =>
          '<div class="stat">' +
          glyph(key) +
          "<b>" +
          value +
          "</b><span>" +
          label +
          "</span></div>",
      )
      .join("") +
    '</div><nav aria-label="Race shortcuts">' +
    [
      ["Turn", "turn", "decision"],
      ["Track", "track", "course"],
      ["Dice", "dice", "trays"],
      ["Market", "shop", "store"],
    ]
      .map(([label, key, id]) =>
        tool(label, key, "jumpTo('" + id + "')", "jump"),
      )
      .join("") +
    tool("Undo", "undo", "undo()", "undo", !historyList.length) +
    "</nav></div>"
  );
}
function jumpTo(id) {
  const target = $("#" + id);
  if (!target) return;
  target.scrollIntoView({ block: "start" });
  target.focus({ preventScroll: true });
}
function phaseTitle() {
  if (g.stage === "Finished") return "Race result";
  if (reviewing()) return "Review";
  if (g.stage === "Compare") return "Compare swords";
  if (p.instant) return "Move now";
  if (p.state === "Buy" && !buyWindow()) return "After movement";
  return (
    {
      Draw: "Draw & roll",
      Push: hasImmediate(p) ? "Resolve effects" : "Push or pass",
      Abilities: "Run abilities",
      Move: "Move",
      Ready: "Waiting",
      Cull: "Choose misses",
      Locked: "Swords locked",
      "Bust?": "Bust check",
    }[p.state] || p.state
  );
}
function turnTitle() {
  return (
    '<div class="panel-heading"><h2>' +
    phaseTitle() +
    '</h2><span class="tag" style="color:' +
    paint[i] +
    '">' +
    names[i] +
    " · R" +
    g.round +
    "</span></div>"
  );
}
function riskPanel(chance) {
  const unsafe = risk() && !p.protectedNext && p.Roll.length;
  const odds = unsafe ? (chance * 100).toFixed(1) : "0";
  const title = !p.Roll.length
    ? "No dice left to push"
    : p.protectedNext
      ? "PiNOWple · protected push"
      : unsafe
        ? "Bust risk on next push"
        : "Safe to push";
  return (
    '<div class="risk ' +
    (unsafe ? "danger" : "") +
    '"><b>' +
    title +
    "</b>" +
    (p.Roll.length
      ? "<strong>" +
        odds +
        '%</strong><span><i style="width:' +
        odds +
        '%"></i></span>'
      : "") +
    "</div>"
  );
}
function dicePanel(open) {
  return (
    '<section id="trays" tabindex="-1">' +
    ["Active", "Roll"]
      .map(
        (z) =>
          '<div data-zone="' +
          z +
          '"><div class="tray-label">' +
          z +
          " <b>" +
          p[z].length +
          "</b></div>" +
          tray(z) +
          "</div>",
      )
      .join("") +
    greySupply() +
    '<details id="zones" ' +
    (open ? "open" : "") +
    "><summary>Draw " +
    p.Draw.length +
    " · Discard " +
    p.Discard.length +
    " · Tokens " +
    p.hand +
    "</summary><h3>Draw</h3>" +
    tray("Draw") +
    "<h3>Discard</h3>" +
    tray("Discard") +
    "</details></section>"
  );
}
function marketView(buy) {
  const entries = keys(g.set)
    .sort((a, b) => cost(a) - cost(b))
    .map((c) => {
      const name = g.set[c],
        paid = p.bought.includes(c),
        stock = g.stock[c],
        guidedCard =
          initial.includes(name) ||
          secondSet.includes(name) ||
          newCard(name) ||
          guided(name);
      const state = paid ? "Bought" : !stock ? "Sold out" : "Buy " + cost(c);
      return (
        '<div class="offer ' +
        (paid ? "paid" : "") +
        '" style="--colour:' +
        palette[c] +
        '">' +
        card(name) +
        '<div class="item"><b>' +
        cardTitle(name) +
        "</b><small><i></i>" +
        c +
        " · " +
        stock +
        " left" +
        (guidedCard ? "" : " · Manual") +
        "</small></div>" +
        (buy
          ? action(state, "gain('" + c + "',true)", "go", !canBuy(c))
          : '<span class="price">' + glyph("money") + cost(c) + "</span>") +
        "</div>"
      );
    })
    .join("");
  return (
    '<section id="store" tabindex="-1" class="' +
    (buy ? "buying" : "") +
    '"><div class="panel-heading"><h2>' +
    glyph("shop") +
    "Market</h2>" +
    (buy
      ? '<span class="budget">' +
        glyph("money") +
        (p.coin + p.credit) +
        " available</span><b>" +
        p.bought.length +
        " / 2 bought</b>"
      : "<small>Tap a card to inspect</small>") +
    "</div>" +
    (buy
      ? note(
          "Buy two different colours at most. Spend money first and keep unused credits.",
        )
      : "") +
    '<div class="market">' +
    entries +
    "</div>" +
    (buy
      ? '<div class="checkout"><span>' +
        (p.bought.length
          ? p.bought.map((c) => cardTitle(g.set[c])).join(" · ")
          : "No dice bought") +
        "</span>" +
        btn("Discard & finish", "act(done)", "go") +
        "</div>"
      : "") +
    "</section>"
  );
}

// One camera per hand and board. Use relative coordinates so rotation keeps the same landmark.
let wideTrack = false,
  splitTablet = false,
  views = new Map(),
  activeView = null;
function resetViews() {
  fanOpen = false;
  clearReceipt();
  views.clear();
  activeView = null;
  wideTrack = false;
  splitTablet = false;
  zoom = 1;
}
function rememberView() {
  const sc = $(".scroll");
  if (!sc || !activeView || !sc.scrollWidth || !sc.scrollHeight) return;
  if (activeView.w !== sc.clientWidth || activeView.h !== sc.clientHeight)
    return;
  activeView.x = (sc.scrollLeft + sc.clientWidth / 2) / sc.scrollWidth;
  activeView.y = (sc.scrollTop + sc.clientHeight / 2) / sc.scrollHeight;
}
function restoreView() {
  const sc = $(".scroll");
  if (!sc || !activeView) return;
  sc.classList.toggle("zoomed", zoom > 1);
  activeView.w = sc.clientWidth;
  activeView.h = sc.clientHeight;
  sc.scrollTo(
    activeView.x * sc.scrollWidth - sc.clientWidth / 2,
    activeView.y * sc.scrollHeight - sc.clientHeight / 2,
  );
}
// The lap indicator and wrapped phase names can increase the pinned bar height.
const barResize = new ResizeObserver(([entry]) => {
  if (entry.target.isConnected)
    document.documentElement.style.setProperty(
      "--head",
      entry.target.offsetHeight + 6 + "px",
    );
});
const boardResize = new ResizeObserver(() => restoreView());
function beginView() {
  rememberView();
  boardResize.disconnect();
  const key = i + "/" + runnerTrack();
  if (!views.has(key)) views.set(key, { level: 1, x: 0.5, y: 0.5 });
  activeView = views.get(key);
  zoom = activeView.level;
}
function attachView() {
  barResize.disconnect();
  barResize.observe($(".hud"));
  const sc = $(".scroll");
  restoreView();
  boardResize.observe(sc);
  boardResize.observe($(".map"));
  mousePan(sc, $(".map"));
  sc.addEventListener("scroll", () => {
    if (sc.isConnected) rememberView();
  });
}
// Touch and trackpad scrolling are native. Suppress the click after a mouse drag
// so releasing over a legal space cannot spend movement.
function mousePan(sc, map) {
  let drag,
    moved = false;
  map.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.pointerType !== "mouse" || e.button !== 0 || zoom === 1) return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: sc.scrollLeft,
      top: sc.scrollTop,
    };
    map.setPointerCapture(e.pointerId);
  });
  map.addEventListener("pointermove", (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    sc.scrollTo(drag.left - dx, drag.top - dy);
  });
  map.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  map.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.stopImmediatePropagation();
        moved = false;
      }
    },
    true,
  );
}
function camera(level, follow = false) {
  rememberView();
  const v = activeView;
  if (follow || (zoom === 1 && level > 1)) {
    v.x = p.pos[0] / 100;
    v.y = p.pos[1] / 100;
  }
  v.level = zoom = Math.max(1, Math.min(4, level));
  if (zoom === 1) {
    v.x = 0.5;
    v.y = 0.5;
  }
  $(".map").style.width = zoom * 100 + "%";
  $("#scale").textContent = zoom + "×";
  $("#less").disabled = zoom === 1;
  $("#more").disabled = zoom === 4;
  restoreView();
}
function layoutButtons() {
  const label = wideTrack ? "Restore layout" : "Expand track",
    tablet = splitTablet ? "Stack view" : "Split view";
  return (
    '<span class="layout-options"><button id="expand" title="' +
    label +
    '" aria-label="' +
    label +
    '" onclick="expandTrack(false)">' +
    glyph(wideTrack ? "shrink" : "expand") +
    "</button>" +
    '<button id="split" onclick="expandTrack(true)">' +
    tablet +
    "</button></span>"
  );
}
function expandTrack(tablet) {
  rememberView();
  if (tablet) splitTablet = !splitTablet;
  else wideTrack = !wideTrack;
  $(".table").classList.toggle("wide", wideTrack);
  $(".table").classList.toggle("split", splitTablet);
  $(".layout-options").outerHTML = layoutButtons();
  restoreView();
  jumpTo("course");
}
function trackBar(t) {
  return (
    '<div class="panel-heading"><h2>' +
    glyph("track") +
    t +
    "</h2>" +
    tool("Table controls", "setup", "toolsPanel()", "adjust") +
    "</div>" +
    '<div class="row camera"><button id="less" aria-label="Zoom out" onclick="camera(zoom-1)" ' +
    (zoom === 1 ? "disabled" : "") +
    ">−</button>" +
    '<button id="scale" aria-label="Fit track" title="Fit track" onclick="camera(1)">' +
    zoom +
    "×</button>" +
    '<button id="more" aria-label="Zoom in" onclick="camera(zoom+1)" ' +
    (zoom === 4 ? "disabled" : "") +
    ">+</button>" +
    iconOnly("Find runner", "centre", "camera(Math.max(2,zoom),true)") +
    layoutButtons() +
    (g.finale ? btn("Both tracks", "overview()") : "") +
    (mapped() &&
    !atLink() &&
    !p.pigeonPicking &&
    !reviewing() &&
    (p.state === "Move" || planImmediate(p)) &&
    routeBudget() > 1 &&
    !mode
      ? btn(
          "Plan route<span> · " + routeBudget() + " steps</span>",
          "mode='route';render();jumpTo('course')",
          "go",
        )
      : "") +
    "</div>"
  );
}
