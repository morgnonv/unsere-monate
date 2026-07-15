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

  // Spitznamen – werden als kleine Kärtchen zwischen die Fotos gestreut
  spitznamen: [
    "mein herz",
    "schatzi",
    "mausi",
    "schinken",
    "seckel",
    "prinzessin",
    "landjäger",
  ],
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

/* ---------- Alle Fotos eines Monats sammeln ----------
   Reihenfolge:  2024-08.jpg , 2024-08-2.jpg , 2024-08-3.jpg , ...
   Es wird der Reihe nach gesucht, bis kein Bild mehr da ist.       */
async function ladeMonatsBilder(basis) {
  const bilder = [];
  const erstes = await ladeBild(basis);
  if (!erstes) return bilder;
  bilder.push(erstes);

  let i = 2;
  while (i <= 40) {
    const weiteres = await ladeBild(`${basis}-${i}`);
    if (!weiteres) break; // keine Lücken -> hier ist Schluss
    bilder.push(weiteres);
    i++;
  }
  return bilder;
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

  const spitznamen = CONFIG.spitznamen || [];
  let spitzIndex = 0;

  let nummer = 0;
  for (const datum of monate) {
    const jahr = datum.getFullYear();
    const monat = datum.getMonth() + 1;
    const basis = `${jahr}-${zweistellig(monat)}`;

    const bilder = await ladeMonatsBilder(basis);
    if (bilder.length === 0) continue; // für diesen Monat gibt es (noch) kein Bild

    nummer++;
    const label = `${MONATSNAMEN[datum.getMonth()]} ${jahr}`;
    const cover = bilder[0];

    const badge =
      bilder.length > 1
        ? `<span class="card-badge">📷 ${bilder.length}</span>`
        : "";

    const card = document.createElement("div");
    card.className = "card";
    card.style.animationDelay = `${nummer * 0.08}s`;
    card.innerHTML = `
      <div class="card-imgwrap">
        <img class="card-img" src="${cover}" alt="${label}" loading="lazy" />
        ${badge}
      </div>
      <div class="card-caption">
        <span class="card-month">${label}</span>
        <span class="card-index">Monat ${nummer}${
      bilder.length > 1 ? ` · ${bilder.length} Bilder` : ""
    }</span>
      </div>`;
    card.addEventListener("click", () => oeffneLightbox(bilder, label, 0));
    gallery.appendChild(card);

    // nach je 2 Fotos einen Spitznamen einstreuen
    if (nummer % 2 === 0 && spitzIndex < spitznamen.length) {
      gallery.appendChild(baueSpitznameKarte(spitznamen[spitzIndex++]));
    }
  }

  // übrige Spitznamen hinten anhängen
  while (spitzIndex < spitznamen.length) {
    gallery.appendChild(baueSpitznameKarte(spitznamen[spitzIndex++]));
  }

  if (nummer === 0) {
    document.getElementById("emptyHint").hidden = false;
  }
}

/* ---------- Spitznamen-Kärtchen ---------- */
function baueSpitznameKarte(name) {
  const deko = ["💕", "🥰", "😘", "💗", "🐷", "👑", "💛"];
  const el = document.createElement("div");
  el.className = "nickname-card";
  el.style.setProperty("--tilt", (Math.random() * 6 - 3).toFixed(1) + "deg");
  el.innerHTML = `
    <span class="nickname-deko">${deko[Math.floor(Math.random() * deko.length)]}</span>
    <span class="nickname-text">${name}</span>`;
  return el;
}

/* ---------- Lightbox (Bilder groß, zum Durchklicken) ---------- */
let LB = { bilder: [], index: 0, label: "" };

function baueLightbox() {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.innerHTML = `
    <button class="lb-close" aria-label="Schließen">✕</button>
    <button class="lb-prev" aria-label="Zurück">‹</button>
    <img class="lb-img" alt="" />
    <button class="lb-next" aria-label="Weiter">›</button>
    <div class="lightbox-caption"></div>`;
  document.body.appendChild(box);

  box.querySelector(".lb-close").addEventListener("click", schliesseLightbox);
  box.querySelector(".lb-prev").addEventListener("click", (e) => {
    e.stopPropagation();
    blaettere(-1);
  });
  box.querySelector(".lb-next").addEventListener("click", (e) => {
    e.stopPropagation();
    blaettere(1);
  });
  // Klick auf den dunklen Hintergrund schließt
  box.addEventListener("click", (e) => {
    if (e.target === box) schliesseLightbox();
  });
  return box;
}

function oeffneLightbox(bilder, label, index) {
  LB = { bilder, index, label };
  const box = document.querySelector(".lightbox") || baueLightbox();
  zeigeLightbox();
  box.classList.add("open");
}

function zeigeLightbox() {
  const box = document.querySelector(".lightbox");
  if (!box) return;
  const mehrere = LB.bilder.length > 1;
  box.querySelector(".lb-img").src = LB.bilder[LB.index];
  box.querySelector(".lightbox-caption").textContent = mehrere
    ? `${LB.label} · ${LB.index + 1}/${LB.bilder.length}`
    : LB.label;
  box.querySelector(".lb-prev").style.display = mehrere ? "" : "none";
  box.querySelector(".lb-next").style.display = mehrere ? "" : "none";
}

function blaettere(richtung) {
  const n = LB.bilder.length;
  LB.index = (LB.index + richtung + n) % n;
  zeigeLightbox();
}

function schliesseLightbox() {
  const box = document.querySelector(".lightbox");
  if (box) box.classList.remove("open");
}

// Tastatur: Pfeile blättern, Escape schließt
document.addEventListener("keydown", (e) => {
  const box = document.querySelector(".lightbox.open");
  if (!box) return;
  if (e.key === "ArrowRight") blaettere(1);
  else if (e.key === "ArrowLeft") blaettere(-1);
  else if (e.key === "Escape") schliesseLightbox();
});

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
