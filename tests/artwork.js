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
}
function launch(a) {
  validate(a);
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
      msg.textContent = "Choose the original Cubitos-Artwork.json file.";
    }
    packInput.value = "";
  };
}
