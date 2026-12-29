// Group presentation only. Calls still refer to the first eligible original
// index. Selection, loans, paid powers and all other per-die flags matter.
// Remember first appearance for each live zone. Removing the first of
// several interleaved copies must not reorder the remaining choices.
// A new pile gets its own order, and no display state enters a save.
const choiceOrders = new WeakMap();
function decisionMap(dice, renderOption, zone = "Active") {
  const choices = new Map();
  if (!choiceOrders.has(dice)) choiceOrders.set(dice, new Map());
  const order = choiceOrders.get(dice);
  dice.forEach((die, j) => {
    const html = renderOption(die, j);
    if (!html || !html.length) return;
    // Old, hidden faces in Draw/Discard have no effect when choosing a die.
    const hidden = zone === "Draw" || zone === "Discard";
    // Previous-round flags are stale in the two face-down zones. Keep
    // selected and borrowed dice distinct even there.
    const key = hidden
      ? JSON.stringify([die.c, !!die.picked, !!die.borrowed])
      : JSON.stringify(
          Object.keys(die)
            .sort()
            .map((k) => [k, die[k]]),
        );
    if (!order.has(key)) order.set(key, order.size);
    const previous = choices.get(key);
    if (previous) previous.count++;
    else
      choices.set(key, {
        html: Array.isArray(html) ? html.join("") : html,
        count: 1,
        rank: order.get(key),
      });
  });
  return [...choices.values()]
    .sort((a, b) => a.rank - b.rank)
    .map(({ html, count }) => {
      const badge =
        count === 1
          ? ""
          : '<span class="quantity" title="' +
            count +
            ' identical dice">×' +
            count +
            "</span>";
      if (
        html.startsWith("<button") &&
        html.indexOf("</button>") === html.length - 9
      )
        return '<span class="stack">' + html + badge + "</span>";
      if (count === 1) return html;
      return (
        '<div class="same"><div class="group-count">' +
        count +
        " identical dice · resolve one</div>" +
        html +
        "</div>"
      );
    });
}
function unusedRun() {
  return g.ps
    .map((q, j) => {
      const options = new Map();
      function add(title, n = 1) {
        options.set(title, (options.get(title) || 0) + n);
      }
      q.Active.forEach((d, k) => {
        if (pendingRun(d, k, q.Active)) add(cardTitle(g.set[d.c]));
        else if (g.guidedSeven) {
          const choice = cheeseOptions(q, d);
          if (choice.steps || choice.loss) add("Cheese Boy");
          if (!d.used && has(d, "Chilly Mc Chillster"))
            add("Chilly McChillster");
        }
      });
      if (cowPairs(q)) add("Broken Cow (pair)", cowPairs(q));
      if (punkAvailable(q)) add("Punk Fruit");
      if (!options.size) return "";
      return (
        '<div class="outstanding"><div><b style="color:' +
        paint[j] +
        '">' +
        names[j] +
        "</b><p>" +
        [...options].map(([n, k]) => n + (k > 1 ? " ×" + k : "")).join(" · ") +
        "</p></div>" +
        btn(
          "Review " + names[j],
          "dlg.close();select(" + j + ");render();jumpTo('decision')",
        ) +
        "</div>"
      );
    })
    .join("");
}
// A monotonic receipt identifies fresh rolls even when all faces repeat.
// Deliberately separate from the seeded race and undo history.
let rollBatch = null,
  rollSerial = 0,
  receiptTimer;
function recordRoll(d) {
  if (!rollBatch) return;
  rollBatch.push({ die: d, runner: i, hit: d.f !== "Blank" });
}
function showRoll() {
  const rolls = rollBatch;
  rollBatch = null;
  if (!rolls?.length) return;
  const receipt = $("#roll-receipt");
  const players = new Set(rolls.map((x) => x.runner)),
    hits = rolls.filter((x) => x.hit).length;
  const who = players.size === 1 ? names[rolls[0].runner] : "All runners";
  const noun = hits === 1 ? "hit" : "hits";
  receipt.textContent =
    who +
    " · Roll " +
    ++rollSerial +
    " · " +
    hits +
    " " +
    noun +
    " from " +
    rolls.length;
  receipt.hidden = false;
  clearTimeout(receiptTimer);
  receiptTimer = setTimeout(() => {
    receipt.hidden = true;
  }, 2600);
  const rolled = new Set(rolls.map((x) => x.die));
  for (const z of ["Active", "Roll"]) {
    const dice = document.querySelectorAll(
      '#trays [data-zone="' + z + '"] .die',
    );
    p[z].forEach((d, j) => {
      if (rolled.has(d)) dice[j]?.classList.add("rolled");
    });
  }
}
function clearReceipt() {
  clearTimeout(receiptTimer);
  $("#roll-receipt").hidden = true;
}
