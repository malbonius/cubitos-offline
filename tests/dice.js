// Tile indices in the owner's 3 x 3 sheets, from the top left.
// Negative indices mark symbols printed upside down in the source.
const tiles = {
  light: { "1 coin": -6 },
  dark: { "1 coin": -6, "1 step": 3 },
  start: { "1 step": 7, "1 credit": 3, "2 coins": 5 },
  blue: { Skill: 6, Power: -3, "2 coins": 7 },
  brown: { Skill: -6, "3 coins": 3 },
  green: { Skill: -6, Power: 3, "1 step": 7 },
  orange: { Skill: -6, Power: 3 },
  purple: { Skill: -6 },
  red: { Skill: -6, Power: 3 },
  white: { Skill: -6, "1 step": 3 },
  yellow: { Skill: 6, Power: 3 },
  pink: { Skill: 4, Power: 5, "1 step": 3 },
  aqua: { Skill: 3, "1 credit": 5 },
};
let sheetURLs = {};
function icon(c, f) {
  if (!sheetURLs[c]) return "";
  const tile = tiles[c][f] ?? 0,
    k = Math.abs(tile);
  return (
    '<span class="symbol" aria-hidden="true" style="background-image:url(' +
    sheetURLs[c] +
    ");background-position:" +
    (k % 3) * 50 +
    "% " +
    Math.floor(k / 3) * 50 +
    "%;transform:rotate(" +
    (tile < 0 ? 180 : 0) +
    'deg)"></span>'
  );
}
function dieButton(d, z, j, code) {
  const hidden = z === "Draw" || z === "Discard",
    label =
      d.c +
      (d.picked ? " · selected" : "") +
      (d.borrowed ? " · temporary" : "") +
      (hidden ? "" : " · " + d.f + (d.used ? " · used" : ""));
  const symbol = hidden ? "" : icon(d.c, d.f);
  const ink = ["white", "light", "aqua", "yellow", "pink", "orange"].includes(
    d.c,
  )
    ? "#13282c"
    : "white";
  const click = code || "edit('" + z + "'," + j + ")";
  return (
    '<button class="die ' +
    (symbol ? "pictured" : "") +
    (d.picked ? " selected" : "") +
    (d.borrowed ? " loan" : "") +
    (d.used && !hidden ? " spent" : "") +
    '" title="' +
    label +
    '" aria-label="' +
    label +
    '" style="background:' +
    palette[d.c] +
    ";color:" +
    ink +
    '" onclick="' +
    click +
    '">' +
    (symbol || d.c + "<b>" + (hidden ? "•" : d.used ? "Used" : d.f) + "</b>") +
    "</button>"
  );
}
const diceInput = document.querySelector("#dicePack"),
  dicePrompt = document.querySelector("#dicePrompt");
async function loadSheets(pack, write = false) {
  if (pack.version !== 1) throw Error();
  const urls = {};
  try {
    for (const c of Object.keys(tiles)) {
      const b = pack.dice[c];
      if (typeof b !== "string" || !/^UklGR[A-Za-z0-9+/]+=*$/.test(b))
        throw Error();
      const img = new Image();
      urls[c] = img.src = URL.createObjectURL(
        new Blob([Uint8Array.from(atob(b), (x) => x.charCodeAt(0))], {
          type: "image/webp",
        }),
      );
      await img.decode();
      if (img.naturalWidth !== 456 || img.naturalHeight !== 456) throw Error();
    }
    if (write) await artwork(pack, "dice1");
  } catch (e) {
    Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    throw e;
  }
  Object.values(sheetURLs).forEach((u) => URL.revokeObjectURL(u));
  sheetURLs = urls;
  dicePrompt.hidden = true;
  if (typeof render === "function" && g && document.querySelector(".map"))
    render();
}
artwork(undefined, "dice1")
  .then((pack) => pack && loadSheets(pack))
  .catch(() => (dicePrompt.hidden = false));
diceInput.onchange = async () => {
  try {
    await loadSheets(JSON.parse(await diceInput.files[0].text()), true);
  } catch {
    alert(
      "Could not load the dice. Choose Cubitos-Dice.json and check that site storage is enabled.",
    );
  }
  diceInput.value = "";
};
initArtwork();
