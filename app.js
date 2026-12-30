const $ = s => document.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("nd." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("nd." + k, JSON.stringify(v)); } catch {} } };
const wait = ms => new Promise(r => setTimeout(r, ms)), rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = s => norm(s.artist) + "|" + bare(s.title), THIS_YEAR = new Date().getFullYear();
let decks = store.get("decks", {}), stats = store.get("stats", {}), sel = store.get("sel", ["All-time classics", "Dutch hits"]);
let view = "home", G = null, run = 0, lib = { cat: "", q: "", dec: "", sort: "title", max: 150 }, rows = [];
const saveDecks = () => store.set("decks", decks);
const deckSongs = n => decks[n] || SONGS.filter(s => s.pack === n);
const names = () => [...Object.keys(decks), ...Object.keys(PACKS)];
const pool = () => { const m = new Map(); sel.flatMap(deckSongs).filter(s => s.year).forEach(s => m.set(key(s), s)); return [...m.values()]; };

/* ---------- clips and covers ---------- */
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = "cb" + Math.random().toString(36).slice(2), el = document.createElement("script");
    const end = (f, v) => { clearTimeout(t); el.remove(); window[cb] = () => {}; f(v); };
    const t = setTimeout(() => end(rej, Error("timeout")), 8000);
    window[cb] = d => end(res, d); el.onerror = () => end(rej, Error("network"));
    el.src = url + "&callback=" + cb; document.head.append(el);
  });
}
let netFail = false;
async function findClip(s) {
  const q = encodeURIComponent(s.artist + " " + s.title); let fails = 0;
  try {
    const d = await jsonp(`https://api.deezer.com/search?limit=15&output=jsonp&q=${q}`);
    const m = bestMatch(s, (d.data || []).map(x => ({ artist: x.artist.name, title: x.title, preview: x.preview, cover: x.album.cover_big, album: x.album.title })));
    if (m) { netFail = false; return m; }
  } catch { fails++; }
  try {
    const d = await jsonp(`https://itunes.apple.com/search?entity=song&country=NL&limit=15&term=${q}`);
    const m = bestMatch(s, (d.results || []).map(x => ({ artist: x.artistName, title: x.trackName, preview: x.previewUrl, cover: (x.artworkUrl100 || "").replace("100x100", "600x600"), album: x.collectionName })));
    if (m) { netFail = false; return m; }
  } catch { fails++; }
  netFail = fails === 2; return null;
}
const audio = new Audio();
const sync = () => { document.body.classList.toggle("playing", !audio.paused); document.querySelectorAll("[data-act=toggle] span").forEach(e => e.textContent = audio.paused ? "Play" : "Pause"); document.querySelectorAll(".pb.on").forEach(e => e.innerHTML = audio.paused ? IC.play : IC.pause); };
["play", "pause", "ended"].forEach(e => audio.addEventListener(e, sync));
const play = url => { audio.src = url; audio.play().catch(() => sync()); };
// iPhones only allow sound that starts inside a tap, so the first tap plays a silent clip to unlock the player.
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
let unlocked = false;
document.addEventListener("click", () => { if (unlocked) return; unlocked = true; if (!audio.src) { audio.src = SILENCE; audio.play().catch(() => {}); } }, true);
const DIAL = `<div class="dial"><svg class="prog" viewBox="0 0 294 294" aria-hidden="true"><circle cx="147" cy="147" r="144" pathLength="100"/></svg><span>Seconds left</span><b id="left">30</b></div>`;
audio.addEventListener("timeupdate", () => {
  const n = $("#left"), d = audio.duration; if (!n || !d || !isFinite(d)) return;
  n.textContent = Math.max(0, Math.ceil(d - audio.currentTime)); $(".prog circle").style.strokeDashoffset = 100 - 100 * audio.currentTime / d;
});
const stop = () => { audio.pause(); audio.removeAttribute("src"); };
const backdrop = u => { const i = $("#backimg"); if (u) i.src = u; i.classList.toggle("on", !!u); };

/* ---------- year lookup for imported songs ---------- */
let looking = false;
async function appleYears(s) {
  const d = await jsonp(`https://itunes.apple.com/search?entity=song&country=NL&limit=50&term=${encodeURIComponent(s.artist + " " + s.title)}`);
  return d.results.filter(x => x.releaseDate && bestMatch(s, [{ artist: x.artistName, title: x.trackName, preview: 1 }])).map(x => +x.releaseDate.slice(0, 4));
}
async function brainzYears(s) {
  const artist = s.artist.split(/,|;| feat/)[0].trim().replace(/["\\]/g, "");
  const r = await fetch("https://musicbrainz.org/ws/2/recording?fmt=json&limit=100&query=" + encodeURIComponent(`recording:"${bare(s.title)}" AND artist:"${artist}"`));
  if (!r.ok) throw Error(r.status);
  return ((await r.json()).recordings || []).filter(x => x["first-release-date"] && ` ${norm(x.title)} `.includes(` ${bare(s.title)} `)).map(x => +x["first-release-date"].slice(0, 4));
}
async function lookupYears() {
  if (looking) return; looking = true;
  for (;;) {
    const s = Object.values(decks).flat().find(x => !x.year && !x.tried); if (!s) break;
    const known = SONGS.find(x => key(x) === key(s)); let ok = true;
    if (known) s.year = known.year;
    else {
      const ys = s.hint ? [s.hint] : [];
      try { ys.push(...await appleYears(s)); } catch { ok = false; }
      if (!ys.length) try { ys.push(...await brainzYears(s)); } catch { ok = false; }
      if (ys.length) { s.year = Math.min(...ys); s.auto = true; }
      await wait(3000); // Apple allows about 20 searches a minute
      if (!s.year && !ok && (s.fails = (s.fails || 0) + 1) < 4) { await wait(5000); continue; }
    }
    s.tried = ok || !!s.year ? true : "net"; delete s.fails; saveDecks();
    if (view === "library" && s.year) document.querySelectorAll("[data-k]").forEach(e => { if (e.dataset.k === key(s) && !e.value) { e.value = s.year; rows[e.dataset.year].year = s.year; } });
    if (view === "home") document.querySelectorAll("[data-count]").forEach(e => e.textContent = countText(e.dataset.count));
  }
  looking = false; if (view === "home") home();
}
const countText = n => { const d = deckSongs(n), r = d.filter(s => s.year).length, todo = d.filter(s => !s.year && !s.tried).length; return todo ? `${r} of ${d.length} years found` : r < d.length ? `${r} songs, ${d.length - r} need a year` : `${r} songs`; };

/* ---------- import ---------- */
function parseCSV(t) {
  const first = t.split("\n")[0], sep = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = [[""]]; let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i], r = rows[rows.length - 1];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { r[r.length - 1] += c; i++; } else q = false; } else r[r.length - 1] += c; }
    else if (c === '"') q = true; else if (c === sep) r.push(""); else if (c === "\n") rows.push([""]); else if (c !== "\r") r[r.length - 1] += c;
  }
  return rows;
}
function parseSongs(text) {
  text = text.replace(/^\uFEFF/, "").trim(); if (!text) return [];
  const clean = t => t.replace(/\s[-–]\s[^-–]*(remaster|version|mix|edit|mono|stereo|live)[^-–]*$/i, "").trim();
  const rows = parseCSV(text), h = rows[0].map(x => x.trim().toLowerCase());
  const col = re => h.findIndex(x => re.test(x)), ti = col(/^(track ?name|title|song|track|name)$/), ai = col(/^artist/), yi = col(/^(year|jaar)$/), di = col(/release/), ii = col(/spotify.*id|track (uri|id)/), pi = col(/^playlist/);
  let out;
  if (ti >= 0 && ai >= 0) out = rows.slice(1).map(r => ({ artist: (r[ai] || "").trim(), title: clean(r[ti] || ""), year: +(r[yi] || "").slice(0, 4) || null, hint: +(r[di] || "").slice(0, 4) || undefined, sp: ((r[ii] || "").match(/[A-Za-z0-9]{22}$/) || [])[0], from: (r[pi] || "").trim() || undefined }));
  else out = text.split("\n").map(l => {
    let p = l.trim().split(/\s*[|\t]\s*|\s+[-–]\s+/), y = null;
    if (p.length > 2 && /^\d{4}$/.test(p[p.length - 1])) y = +p.pop();
    return { artist: p[0], title: clean(p.slice(1).join(" - ")), year: y };
  });
  const seen = new Set();
  return out.filter(s => s.artist && s.title && !seen.has(s.from + key(s)) && seen.add(s.from + key(s)));
}
const deckName = n => {
  n = n.replace(/^hitster\s*[-:]*\s*/i, "").replace(/\b(nederlands|netherlands|nederland|expansion)\b/gi, "").replace(/\s+/g, " ").trim() || "Original";
  return Object.keys(PACKS).some(p => p.toLowerCase() === n.toLowerCase()) ? n + " edition" : n;
};
async function doImport() {
  const files = [...$("#impfile").files], typed = $("#impname").value.trim(), msg = $("#impmsg"), found = {};
  const texts = files.length ? await Promise.all(files.map(async f => [f.name.replace(/\.\w+$/, ""), await f.text()])) : [["", $("#imptext").value]];
  for (const [file, text] of texts) for (const { from, ...s } of parseSongs(text)) (found[deckName(typed || from || file || "My songs")] ??= []).push(s);
  const added = Object.keys(found);
  if (!added.length) return msg.textContent = "No songs found. The file needs an artist and a title column, or paste lines like: Toto - Africa - 1982.";
  for (const n of added) {
    const old = new Map((decks[n] || []).map(s => [key(s), s])), m = new Map(found[n].map(s => [key(s), s]));
    decks[n] = [...m].map(([k, s]) => (!s.year && old.get(k)) || s);
  }
  saveDecks(); sel = added; store.set("sel", sel); $("#impfile").value = ""; $("#imptext").value = ""; $("#impname").value = ""; msg.textContent = "";
  $("#imp").close(); lib.cat = added.length === 1 ? added[0] : ""; go("library"); lookupYears();
}

/* ---------- screens ---------- */
function go(v) { run++; stop(); backdrop(); G = null; view = v; document.body.classList.remove("ingame"); document.querySelectorAll("nav [data-go]").forEach(b => b.classList.toggle("on", b.dataset.go === v)); v === "library" ? library() : home(); FX.enter(); scrollTo(0, 0); }
const missing = () => ["Flying Mic", "Bingo"].filter(n => !decks[n]).map(n => `<button class="deck glass empty" data-act="import">${n}<small>Not added yet, import it</small></button>`).join("");
function home() {
  const n = pool().length;
  app.innerHTML = `<h1>Hear it. Catch it. Name the year.</h1>
  <section><h2>${n} songs ready</h2><div class="modes">
  <button class="mode glass" data-mode="catch">${IC.mic}<b>Catch the mic</b><span class="mut">Grab the flying mic when you know the song. Its light sets your question. Collect 8 cards.</span></button>
  <button class="mode glass" data-mode="timeline">${IC.timeline}<b>Timeline</b><span class="mut">Place each song before or after the others. Reach 10 cards with 3 lives.</span></button>
  <button class="mode glass" data-mode="cards">${IC.cards}<b>Flashcards</b><span class="mut">Listen, reveal, and mark what you knew. Missed songs return more often.</span></button></div>
  <p id="msg" role="status" style="margin-top:14px">${n < 12 ? "Pick decks with at least 12 songs in total to play." : ""}</p></section>
  <section><h2>Decks</h2><div class="decks">${missing()}
  ${names().map(d => `<button class="deck glass" data-deck="${esc(d)}" aria-pressed="${sel.includes(d)}">${esc(d)}<small data-count="${esc(d)}">${countText(d)}</small></button>`).join("")}</div></section>`;
}
function library() {
  if (lib.cat && !names().includes(lib.cat)) lib.cat = "";
  const mine = !!decks[lib.cat], decs = [...new Set(names().flatMap(deckSongs).filter(s => s.year).map(s => Math.floor(s.year / 10) * 10))].sort();
  const opt = (v, t, cur) => `<option value="${v}"${String(v) === String(cur) ? " selected" : ""}>${t}</option>`;
  app.innerHTML = `<h1>All songs</h1>
  <section><div class="cats" role="group" aria-label="Category">${["", ...names()].map(d => `<button class="deck glass" data-cat="${esc(d)}" aria-pressed="${d === lib.cat}">${esc(d || "All categories")}</button>`).join("")}${missing()}</div>
  <div class="filters"><input type="search" id="q" placeholder="Search title or artist" aria-label="Search title or artist" value="${esc(lib.q)}">
  <select id="dec" aria-label="Decade">${opt("", "All years", lib.dec)}${decs.map(d => opt(d, d + "s", lib.dec)).join("")}</select>
  <select id="sort" aria-label="Sort by">${opt("title", "Sort by title", lib.sort)}${opt("artist", "Sort by artist", lib.sort)}${opt("year", "Sort by year", lib.sort)}</select></div>
  <div class="row"><p class="mut" id="cnt" role="status"></p>${mine ? `<button class="ghost" data-act="copydeck">Copy deck for another device</button><button class="ghost" data-act="deldeck">Remove deck</button>` : ""}<button class="ghost" data-act="import">Add a Hitster edition</button></div></section>
  <div class="glass list" id="list"></div>`;
  listSongs();
}
function listSongs() {
  const m = new Map();
  for (const n of lib.cat ? [lib.cat] : names()) for (const s of deckSongs(n)) {
    const k = key(s), e = m.get(k); if (e) { e.cats.push(n); e.year ||= s.year; } else m.set(k, { ...s, cats: [n], k });
  }
  const q = norm(lib.q);
  rows = [...m.values()].filter(s => (!q || norm(s.title + " " + s.artist).includes(q)) && (!lib.dec || Math.floor(s.year / 10) * 10 === +lib.dec))
    .sort((a, b) => (lib.sort === "year" ? (a.year || 9999) - (b.year || 9999) : a[lib.sort].localeCompare(b[lib.sort], "nl")) || a.title.localeCompare(b.title, "nl"));
  $("#cnt").textContent = `${rows.length} ${rows.length === 1 ? "song" : "songs"}`;
  $("#list").innerHTML = rows.slice(0, lib.max).map((s, i) => { const mine = s.cats.some(c => decks[c]);
    return `<div class="song"><button class="pb" data-listen="${i}" aria-label="Play preview of ${esc(s.title)}">${IC.play}</button><div><b>${esc(s.title)}</b><br><span class="mut">${esc(s.artist)}</span></div><span class="score">${esc(s.cats.join(", "))}</span>${mine ? `<input type="number" min="1900" max="${THIS_YEAR}" value="${s.year || ""}" placeholder="Year" data-year="${i}" data-k="${esc(s.k)}" aria-label="Year of ${esc(s.title)}">` : `<b>${s.year}</b>`}</div>`; }).join("")
    + (rows.length > lib.max ? `<button class="ghost" style="margin:14px 0" data-act="more">Show more songs</button>` : "") || `<p style="padding:20px 0">No songs match these filters.</p>`;
}
async function listen(b) {
  if (b.classList.contains("on")) return ACT.toggle();
  const id = ++run; stop(); document.querySelectorAll(".pb.on").forEach(x => { x.classList.remove("on"); x.innerHTML = IC.play; });
  b.innerHTML = IC.wait; const c = await findClip(rows[b.dataset.listen]);
  if (id !== run) { b.innerHTML = IC.play; return; }
  if (!c) { b.innerHTML = IC.none; b.title = "No preview found"; b.setAttribute("aria-label", "No preview found"); return; }
  b.style.backgroundImage = `linear-gradient(#0006,#0006),url("${c.cover}")`; b.classList.add("on"); play(c.preview);
}

/* ---------- game ---------- */
function start(mode) {
  const p = pool(); if (p.length < 12) return $("#msg").textContent = "Pick decks with at least 12 songs in total to play.";
  G = { mode, pool: p, used: new Set(), n: 0, right: 0, cards: [], lives: 3, times: [] }; view = "game"; document.body.classList.add("ingame");
  document.querySelectorAll("nav button").forEach(b => b.classList.remove("on"));
  next();
}
function pick() {
  let c = G.pool.filter(s => !G.used.has(key(s))); if (!c.length) { G.used.clear(); c = G.pool; }
  const w = c.map(s => { const t = stats[key(s)] || [0, 0]; return Math.max(.3, 1 + 1.5 * t[1] - .4 * t[0]); });
  let r = Math.random() * w.reduce((a, b) => a + b); const s = c.find((_, i) => (r -= w[i]) <= 0) || c[0];
  G.used.add(key(s)); return s;
}
async function next() {
  const id = ++run; stop(); backdrop(); app.innerHTML = `<div class="glass stage"><div><div class="vinyl load"><div class="platter"></div></div><p role="status" style="margin-top:22px">Finding a song</p></div></div>`;
  const load = async () => { for (let i = 0; i < 6; i++) { const s = pick(), clip = await findClip(s); if (id !== run) return; if (clip) return { ...s, clip }; if (netFail) break; } };
  if (G.mode === "timeline" && !G.cards.length) { const f = await load(); if (id !== run) return; if (!f) return offline(); G.cards.push(f); }
  const s = await load(); if (id !== run) return; if (!s) return offline();
  G.song = s; G.n++; G.done = false; play(s.clip.preview); scrollTo(0, 0);
  ({ catch: catchView, timeline: timelineView, cards: cardView })[G.mode](); FX.enter(); sync();
}
const offline = () => app.innerHTML = `<div class="glass task"><h2>No clip could be loaded</h2><p class="mut" style="margin:8px 0 20px">Check your internet connection, and allow deezer.com if you use a content blocker.</p><button class="pri" data-act="next">Try again</button></div>`;
const bar = () => `<div class="bar"><span>Song ${G.n}</span>${G.mode === "catch" ? `<span class="row">${G.cards.length} of 8 cards <span class="pips" aria-hidden="true">${[...Array(8)].map((_, i) => `<i class="${i < G.cards.length ? "on" : ""}"></i>`).join("")}</span></span>` : G.mode === "timeline" ? `<span>${G.cards.length} of 10 cards, ${G.lives} ${G.lives === 1 ? "life" : "lives"} left</span>` : `<span>${G.right} known</span>`}<button class="ghost" data-go="home">Stop</button></div>`;
const toggle = `<button class="ghost" data-act="toggle">${IC.wave}<span>Pause</span></button>`;

function catchView() {
  G.phase = "fly";
  app.innerHTML = bar() + `<div class="glass stage" id="stage"><div class="ring"></div><div class="ring"></div><div class="ring"></div>${DIAL}<button class="mic" data-act="grab" aria-label="Catch the mic">${IC.mic}</button><p class="hint">${matchMedia("(pointer:coarse)").matches ? "Know it? Tap the mic." : "Know it? Catch the mic, or press space."}</p></div><div class="row" style="margin-top:14px">${toggle}<button class="ghost" data-act="pass">I don't know this one</button></div>`;
  const st = $("#stage"), m = st.querySelector(".mic"), id = run, t0 = performance.now(), a = Math.random() * 6; G.t0 = t0;
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  (function fly(now) {
    if (id !== run || G?.phase !== "fly" || !m.isConnected) return;
    const t = still ? 0 : (now - t0) / 1000, w = st.clientWidth - m.offsetWidth, h = st.clientHeight - m.offsetHeight;
    m.style.transform = `translate(${w / 2 + w / 2 * Math.sin(t * 1.15 + (still ? 0 : a))}px,${h / 2 + h / 2 * Math.sin(t * 1.7 + (still ? 0 : a * 2))}px) rotate(${still ? 0 : Math.sin(t * 2) * 25}deg)`;
    if (now - (m.last || 0) > 34) { m.last = now; const b = m.getBoundingClientRect(); FX.trail(b.x + b.width / 2, b.y + b.height / 2); }
    requestAnimationFrame(fly);
  })(t0);
}
audio.addEventListener("ended", () => { if (G?.mode === "catch" && G.phase === "fly") finish(false, "The mic got away"); });
const TASKS = [["title", "Violet", "#b79bff", "What is the title?"], ["artist", "Lime", "#a4ee4c", "Who performs it?"], ["decade", "Orange", "#ff6a3d", "Which decade is it from?"], ["year", "Blue", "#5cc8ff", "Which year? Two years off still counts."]];
function grab() {
  if (G?.phase !== "fly") return; G.phase = "ask"; { const b = $(".mic").getBoundingClientRect(); FX.burst(b.x + b.width / 2, b.y + b.height / 2); } G.secs = (performance.now() - G.t0) / 1000; G.times.push(G.secs);
  const [k, c, col, q] = rnd(TASKS), s = G.song; G.task = k; let body;
  if (k === "year") body = yearInput();
  else {
    const val = x => k === "decade" ? `${Math.floor(x.year / 10) * 10}s` : x[k];
    const near = shuffle(G.pool).sort((a, b) => Math.abs(a.year - s.year) - Math.abs(b.year - s.year));
    const right = val(s), rest = [];
    if (k === "decade") { const d = Math.floor(s.year / 10) * 10, top = Math.floor(THIS_YEAR / 10) * 10; for (let i = 10; rest.length < 3; i += 10) for (const x of [d - i, d + i]) if (x >= 1940 && x <= top && rest.length < 3) rest.push(x + "s"); }
    else for (const x of near) if (rest.length < 3 && ![right, ...rest].some(v => norm(v) === norm(val(x)))) rest.push(val(x));
    G.right1 = right; const o = [right, ...rest]; G.opts = k === "decade" ? o.sort() : shuffle(o);
    body = `<div class="opts">${G.opts.map((v, i) => `<button data-opt="${i}">${esc(v)}</button>`).join("")}</div>`;
  }
  app.innerHTML = bar() + `<div class="glass task" style="--c:${col}"><div class="light"><i></i>${c} light, caught in ${G.secs.toFixed(1)} s</div><h1>${q}</h1>${body}</div><div class="row" style="margin-top:14px">${toggle}</div>`; FX.enter(); sync();
}
const yearInput = () => `<div style="text-align:center;margin-top:16px"><output class="yr" id="yr">1990</output><input type="range" id="yin" min="1940" max="${THIS_YEAR}" value="1990" aria-label="Year"><button class="pri" data-act="year" style="margin-top:12px">Lock in year</button></div>`;
function timelineView() {
  app.innerHTML = bar() + `<div class="glass player">${toggle}<p>Where does this song belong? Pick a gap.</p></div><div class="tl">${slot(0)}${G.cards.map((c, i) => tcard(c) + slot(i + 1)).join("")}</div>`;
}
const slot = i => { const a = G.cards[i - 1], b = G.cards[i]; return `<button class="slot" data-slot="${i}" aria-label="Place ${a ? "after " + a.year : ""}${a && b ? " and " : ""}${b ? "before " + b.year : ""}">+</button>`; };
const tcard = c => `<div class="tc glass"><img src="${esc(c.clip.cover)}" alt=""><b>${c.year}</b><span>${esc(c.title)}</span><span class="mut">${esc(c.artist)}</span></div>`;
function cardView() { app.innerHTML = bar() + `<div class="glass stage"><div class="ring"></div><div class="ring"></div><div class="ring"></div>${DIAL}</div><div class="row" style="margin-top:14px;justify-content:center"><p>Say the title, artist and year out loud, then check.</p>${toggle}<button class="pri" data-act="reveal">Reveal song</button></div>`; }

function record(ok) { const k = key(G.song), t = stats[k] || [0, 0]; t[ok ? 0 : 1]++; stats[k] = t; store.set("stats", stats); if (ok) G.right++; }
function finish(ok, text) {
  if (G.done) return; G.done = true; G.phase = "done"; record(ok);
  if (G.mode === "timeline") { if (ok) { G.cards.push(G.song); G.cards.sort((a, b) => a.year - b.year); } else G.lives--; }
  if (G.mode === "catch" && ok) G.cards.push(G.song);
  reveal(ok, text);
}
function reveal(ok, text) {
  const s = G.song, c = s.clip, over = G.mode === "catch" ? G.cards.length >= 8 : G.mode === "timeline" ? G.cards.length >= 10 || !G.lives : false;
  backdrop(c.cover);
  const sp = s.sp ? `https://open.spotify.com/track/${s.sp}` : `https://open.spotify.com/search/${encodeURIComponent(s.artist + " " + s.title)}`;
  const btn = ok === null ? `<button class="pri" data-act="knew">I knew it</button><button class="ghost" data-act="missed">I missed it</button>` : `<button class="pri" data-act="${over ? "end" : "next"}">${over ? "See result" : "Next song"}</button>`;
  app.innerHTML = bar() + `<div class="glass rev"><div class="l"><div><h1>${esc(s.title)}</h1><p style="font-size:20px">by ${esc(s.artist)}</p></div><div class="vinyl"><div class="platter"><img class="cover" src="${esc(c.cover)}" alt="Cover of ${esc(c.album)}"></div></div></div>
  <div class="r">${text ? `<p class="verdict ${ok ? "ok" : "no"}" role="status">${esc(text)}</p>` : ""}<dl><dt>Year</dt><dd class="y">${s.year}</dd><dt>Artist</dt><dd>${esc(s.artist)}</dd><dt>Title</dt><dd>${esc(s.title)}</dd><dt>Cover from</dt><dd>${esc(c.album)}</dd></dl>
  <div class="row">${btn}</div><div class="row" style="margin-top:0">${toggle}<a href="${sp}" target="_blank" rel="noopener">Open in Spotify</a></div></div></div>
  ${G.mode !== "cards" && G.cards.length ? `<div class="tl">${G.cards.map(tcard).join("")}</div>` : ""}`;
  FX.enter(); FX.count(app.querySelector("dd.y"), s.year); if (ok) FX.confetti(over ? 130 : 45);
  sync(); app.querySelector(".r .pri").focus({ preventScroll: true }); scrollTo(0, 0);
}
function end() {
  const won = G.mode === "catch" || G.cards.length >= 10, avg = G.times.length ? G.times.reduce((a, b) => a + b) / G.times.length : 0; run++; stop();
  app.innerHTML = `<div class="glass task"><h1>${won ? "Set complete" : "Out of lives"}</h1><p style="margin:10px 0 22px;font-size:20px">${G.right} of ${G.n} right${avg ? `, average catch ${avg.toFixed(1)} s` : ""}.</p><div class="row"><button class="pri" data-mode="${G.mode}">Play again</button><button class="ghost" data-go="home">Change decks</button></div></div><div class="tl">${G.cards.map(tcard).join("")}</div>`; FX.enter(); if (won) FX.confetti(130);
}

const ACT = {
  import() { $("#imp").showModal(); }, doimport: doImport, next, end, grab, more() { lib.max += 300; run++; stop(); listSongs(); },
  toggle() { if (audio.src) audio.paused ? audio.play().catch(() => {}) : audio.pause(); },
  pass() { finish(false, "Now you'll remember it"); }, reveal() { reveal(null); },
  knew() { record(true); next(); }, missed() { record(false); next(); },
  year() { const y = +$("#yin").value, d = Math.abs(y - G.song.year); finish(d <= 2, d === 0 ? "Exactly right" : `${d} ${d === 1 ? "year" : "years"} off: you said ${y}`); },
  async copydeck() {
    const t = decks[lib.cat].map(s => [s.artist, s.title, s.year].filter(Boolean).join(" | ")).join("\n"), b = $("[data-act=copydeck]");
    try { await navigator.clipboard.writeText(t); b.textContent = "Copied. Paste it under Import on the other device"; } catch { b.textContent = "Copying was blocked by the browser"; }
  },
  deldeck() { if (confirm(`Remove the deck "${lib.cat}"?`)) { delete decks[lib.cat]; saveDecks(); sel = sel.filter(x => x !== lib.cat); store.set("sel", sel); library(); } }
};
// A touch on the mic also sends a click, which would land on the answer that just appeared under the finger.
let caughtAt = -1e9;
document.addEventListener("click", async e => {
  if (performance.now() - caughtAt < 400) return;
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.go) go(d.go); else if (d.act) ACT[d.act](); else if (d.mode) start(d.mode);
  else if (d.deck) { sel = sel.includes(d.deck) ? sel.filter(x => x !== d.deck) : [...sel, d.deck]; store.set("sel", sel); home(); }
  else if (d.cat !== undefined) { run++; lib.cat = d.cat; lib.max = 150; stop(); library(); }
  else if (d.opt) { const v = G.opts[d.opt], ok = v === G.right1; finish(ok, ok ? "Right, card won" : `You said ${v}`); }
  else if (d.slot) { const i = +d.slot, y = G.song.year, a = G.cards[i - 1], z = G.cards[i], ok = (!a || a.year <= y) && (!z || y <= z.year); finish(ok, ok ? "Right spot" : "Wrong spot"); }
  else if (d.listen) listen(b);
});
document.addEventListener("pointerdown", e => { if (e.target.closest(".mic")) { e.preventDefault(); caughtAt = performance.now(); grab(); } });
document.addEventListener("input", e => { if (e.target.id === "yin") $("#yr").textContent = e.target.value; if (["q", "dec", "sort"].includes(e.target.id)) { run++; stop(); lib[e.target.id] = e.target.value; lib.max = 150; listSongs(); } });
document.addEventListener("change", e => {
  const k = e.target.dataset.k; if (k === undefined) return; const y = +e.target.value, ok = y >= 1900 && y <= THIS_YEAR;
  Object.values(decks).flat().filter(s => key(s) === k).forEach(s => { s.year = ok ? y : null; s.tried = true; }); saveDecks();
});
document.addEventListener("keydown", e => { if (e.code === "Space" && G?.phase === "fly" && view === "game" && !$("#imp").open) { e.preventDefault(); grab(); } });
// Lookups that failed on the network get another chance each time the app opens.
Object.values(decks).flat().forEach(s => { if (s.tried === "net") delete s.tried; });
go("home"); lookupYears();

document.querySelectorAll("[data-ic]").forEach(b => b.insertAdjacentHTML("afterbegin", IC[b.dataset.ic]));
