/* =========================================================
   HIER ANPASSEN  ✏️
   ========================================================= */
const CONFIG = {
  // Eure Namen (erscheint groß oben)
  namen: "Ommo &amp; Lisa",

  // Widmung / kleiner Text unter den Namen
  widmung:
    "Hab dich lieb. 💕<br>Unsere letzten 2 Jahre – und ab jetzt im Monatstakt …",

  // Euer Jahrestag / Beginn (JAHR, MONAT, TAG)
  // 20. Juli 2024
  start: { jahr: 2024, monat: 7, tag: 20 },
};
/* ========================================================= */

// Bild-Endungen, die automatisch probiert werden
const ENDUNGEN = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];

const MONATSNAMEN = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

/* ---------- Texte & Zähler setzen ---------- */
function zweistellig(n) {
  return String(n).padStart(2, "0");
}

function setzeTexte() {
  document.getElementById("names").innerHTML = CONFIG.namen;
  document.getElementById("dedication").innerHTML = CONFIG.widmung;
  document.title = CONFIG.namen + " 💕";
}

function setzeZaehler() {
  const start = new Date(CONFIG.start.jahr, CONFIG.start.monat - 1, CONFIG.start.tag);
  const jetzt = new Date();

  const tageGesamt = Math.max(0, Math.floor((jetzt - start) / 86400000));

  let monate =
    (jetzt.getFullYear() - start.getFullYear()) * 12 +
    (jetzt.getMonth() - start.getMonth());
  if (jetzt.getDate() < start.getDate()) monate--;
  monate = Math.max(0, monate);

  const jahre = Math.floor(monate / 12);

  animiereZahl("years", jahre);
  animiereZahl("months", monate);
  animiereZahl("days", tageGesamt);
}

function animiereZahl(id, ziel) {
  const el = document.getElementById(id);
  const dauer = 1200;
  const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / dauer);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(ziel * eased).toLocaleString("de-DE");
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------- Ein Bild mit mehreren Endungen probieren ---------- */
function ladeBild(basis) {
  return new Promise((resolve) => {
    let i = 0;
    const img = new Image();
    img.onload = () => resolve(img.src);
    img.onerror = () => {
      i++;
      if (i < ENDUNGEN.length) {
        img.src = `images/${basis}.${ENDUNGEN[i]}?v=${Date.now()}`;
      } else {
        resolve(null);
      }
    };
    img.src = `images/${basis}.${ENDUNGEN[0]}?v=${Date.now()}`;
  });
}

/* ---------- Alle Monate vom Start bis heute durchgehen ---------- */
async function baueGalerie() {
  const gallery = document.getElementById("gallery");
  const start = new Date(CONFIG.start.jahr, CONFIG.start.monat - 1, 1);
  const jetzt = new Date();

  const monate = [];
  let cursor = new Date(start);
  while (cursor <= jetzt) {
    monate.push(new Date(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }

  let nummer = 0;
  for (const datum of monate) {
    const jahr = datum.getFullYear();
    const monat = datum.getMonth() + 1;
    const basis = `${jahr}-${zweistellig(monat)}`;

    const src = await ladeBild(basis);
    if (!src) continue; // für diesen Monat gibt es (noch) kein Bild

    nummer++;
    const label = `${MONATSNAMEN[datum.getMonth()]} ${jahr}`;

    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${nummer * 0.08}s`;
    card.innerHTML = `
      <img class="card-img" src="${src}" alt="${label}" loading="lazy" />
      <div class="card-caption">
        <span class="card-month">${label}</span>
        <span class="card-index">Monat ${nummer}</span>
      </div>`;
    card.addEventListener("click", () => oeffneLightbox(src, label));
    gallery.appendChild(card);
  }

  if (nummer === 0) {
    document.getElementById("emptyHint").hidden = false;
  }
}

/* ---------- Lightbox (Bild groß anzeigen) ---------- */
function oeffneLightbox(src, label) {
  let box = document.querySelector(".lightbox");
  if (!box) {
    box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = `<img alt="" /><div class="lightbox-caption"></div>`;
    box.addEventListener("click", () => box.classList.remove("open"));
    document.body.appendChild(box);
  }
  box.querySelector("img").src = src;
  box.querySelector(".lightbox-caption").textContent = label;
  box.classList.add("open");
}

/* ---------- Deko-Herzen ---------- */
function baueHerzen() {
  const container = document.getElementById("hearts");
  const emojis = ["💕", "💗", "💖", "🌸", "❤️"];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.textContent = emojis[i % emojis.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDuration = 8 + Math.random() * 10 + "s";
    s.style.animationDelay = Math.random() * 10 + "s";
    s.style.fontSize = 0.9 + Math.random() * 1.4 + "rem";
    container.appendChild(s);
  }
}

/* ---------- Start ---------- */
setzeTexte();
setzeZaehler();
baueHerzen();
baueGalerie();
