const packInput = document.querySelector("#pack"),
  msg = document.querySelector("#message");
function database() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(
      "cubitos-art-" + new URL("./", location.href).pathname,
      1,
    );
    r.onupgradeneeded = () => r.result.createObjectStore("art");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function artwork(data, key = "v1") {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("art", data ? "readwrite" : "readonly"),
      store = tx.objectStore("art");
    const req = data ? store.put(data, key) : store.get(key);
    tx.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error);
    };
  });
}
function validate(a) {
  const valid = (s) =>
    typeof s === "string" &&
    /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/.test(s);
  if (
    a.cards.length !== 86 ||
    a.tracks.length !== 6 ||
    !a.tracks.every(valid) ||
    !a.cards.every((s, i) =>
      [73, 74, 75, 76, 77, 78, 80, 81, 82, 83, 84, 85].includes(i)
        ? s === ""
        : valid(s),
    )
  )
    throw Error("Incorrect artwork");
  validateExtras(a, valid);
}
function launch(a) {
  validate(a);
  loadExtras(a);
  Object.values(cards).forEach((c, j) => (c[2] = a.cards[j]));
  Object.keys(tracks).forEach((k, j) => (tracks[k] = a.tracks[j]));
  const script = document.createElement("script");
  script.src = "./game.js";
  script.onload = () => (document.querySelector("#art").hidden = true);
  script.onerror = () =>
    (msg.textContent = "Game unavailable. Reconnect and reload.");
  document.body.append(script);
}
function initArtwork() {
  packInput.disabled = true;
  artwork()
    .then((a) => {
      if (a) launch(a);
    })
    .catch(() => (msg.textContent = "Please reload your local artwork."))
    .finally(() => (packInput.disabled = false));
  packInput.onchange = async () => {
    try {
      const a = JSON.parse(await packInput.files[0].text());
      validate(a);
      try {
        await artwork(a);
      } catch {
        alert("Artwork storage unavailable. Import again next session.");
      }
      launch(a);
    } catch {
      msg.textContent =
        "Choose Cubitos-Artwork-v2.json or the original Cubitos-Artwork.json.";
    }
    packInput.value = "";
  };
}

// Both editions share the existing private IndexedDB slot. Tables and saves
// remain usable with the first pack, including after a worker upgrade.
function validateExtras(a, valid) {
  if (!a.pieces && !a.fans && !a.notes) return;
  if (
    !valid(a.fans) ||
    !characters.every(([name]) => valid(a.pieces?.[name])) ||
    Object.keys(a.notes || {}).length !== 68 ||
    !Object.entries(a.notes).every(
      ([n, e]) =>
        Object.hasOwn(cards, n) &&
        [4, 14, 15, 16, 17].includes(e.page) &&
        Array.isArray(e.parts) &&
        e.parts.length === (n === "Batter Beaver" ? 2 : 1) &&
        e.parts.every(valid),
    )
  )
    throw Error("Incomplete artwork");
}
function loadExtras(a) {
  if (!a.pieces) return;
  const url = (src) =>
    URL.createObjectURL(
      new Blob(
        [Uint8Array.from(atob(src.split(",")[1]), (c) => c.charCodeAt(0))],
        { type: "image/webp" },
      ),
    );
  extras = {
    fans: url(a.fans),
    pieces: Object.fromEntries(
      characters.map(([name]) => [name, url(a.pieces[name])]),
    ),
    notes: {},
  };
  for (const [name, e] of Object.entries(a.notes))
    extras.notes[name] = { page: e.page, parts: e.parts.map(url) };
}
function upgradeArt() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async () => {
    if (!input.files.length) return;
    try {
      const a = JSON.parse(await input.files[0].text());
      validate(a);
      if (!a.pieces) throw Error();
      try {
        await artwork(a);
      } catch {
        alert("Storage unavailable. Import the pack again next time.");
      }
      loadExtras(a);
      lobby();
    } catch {
      alert(
        "Choose Cubitos-Artwork-v2.json. Your existing pack has been kept.",
      );
    }
  };
  input.click();
}
