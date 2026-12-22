// Head Count: your year in faces. Everything runs in this tab; no photo, face or name leaves the device.
// Pass 1 reads EXIF (date, place, front camera). Pass 2 finds faces, turns each into a 128-number fingerprint
// (face-api.js), and groups fingerprints that sit close together into people. Then: review, story, share card.
import { setup, t, lang, onLang } from "/game/lang.js";

setup({ langs: ["en", "de"], original: "en", titles: { en: "Head Count · Eros University", de: "Head Count · Eros University" } });

const FA = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/dist/face-api.esm.js";
const MODELS = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model/";
const EXIFR = "https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/full.esm.mjs";
const HEIC = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";

const Q = new URLSearchParams(location.search);
const JOIN = +Q.get("join") || 0.55;    // face to group-centre distance that counts as the same person
const MERGE = +Q.get("merge") || 0.48;   // group-centre distance at which two groups get merged afterwards
const SIDE = 800;     // longest side a photo is scaled to before looking for faces

const $ = (id) => document.getElementById(id);
const L = () => lang();
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (n) => Number(n).toLocaleString(L());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const show = (id) => { for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== id; scrollTo(0, 0); };

// ------------------------------------------------------------------ state
let photos = [];   // { file, date, selfie (true/false/null), lat, lon, done }
let people = [];   // { photos:Set, happies:[], crop, q, name, me, off }
let year = null, scanned = [], stopFlag = false, demo = false;

// ------------------------------------------------------------------ picking
const isImg = (f) => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name);
const isHeic = (f) => /heic|heif/i.test(f.type) || /\.(heic|heif)$/i.test(f.name);

$("pick").onclick = () => $("files").click();
$("pickdir").onclick = () => $("dir").click();
$("files").onchange = (e) => start([...e.target.files]);
$("dir").onchange = (e) => start([...e.target.files]);
$("demo").onclick = runDemo;
const drop = $("drop");
addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) drop.classList.remove("over"); });
addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); if (!$("s-start").hidden) start([...e.dataTransfer.files]); });

// ------------------------------------------------------------------ pass 1: metadata
let exifr = null;
async function readMeta(file) {
  let m = null;
  try { m = await exifr.parse(file, { tiff: true, exif: true, gps: true, ifd1: false, xmp: false, icc: false, iptc: false, jfif: false, ihdr: false }); } catch {}
  const d = m && (m.DateTimeOriginal || m.CreateDate || m.DateTime);
  const fromExif = d instanceof Date && !isNaN(d);
  const date = fromExif ? d : new Date(file.lastModified);
  const lens = m && m.LensModel ? String(m.LensModel) : "";
  const lat = m && typeof m.latitude === "number" && isFinite(m.latitude) ? m.latitude : null;
  const lon = m && typeof m.longitude === "number" && isFinite(m.longitude) ? m.longitude : null;
  return { file, date, fromExif, selfie: lens ? /front/i.test(lens) : null, lat: lat && lon ? lat : null, lon: lat && lon ? lon : null };
}

async function start(files) {
  files = files.filter(isImg);
  if (!files.length) return;
  show("s-read");
  phase(t({ en: "Reading dates", de: "Lese Daten" }));
  status(t({ en: "Checking when and where each photo was taken.", de: "Schaue, wann und wo jedes Foto entstand." }));
  try { const m = await import(EXIFR); exifr = m.default || m; }
  catch { return fail(t({ en: "Could not load the photo reader. Check your connection and try again.", de: "Konnte den Foto-Leser nicht laden. Verbindung prüfen und nochmal." })); }
  const out = [], seen = new Set();
  let i = 0;
  const worker = async () => {
    while (i < files.length) {
      const f = files[i++];
      const p = await readMeta(f);
      if (p.fromExif) {                                   // same moment twice (HEIC + JPG copy, duplicates): keep one
        const base = f.name.replace(/\.[^.]+$/, "").toLowerCase();
        const k1 = p.date.getTime() + "|" + base, k2 = p.date.getTime() + "|" + f.size;
        if (seen.has(k1) || seen.has(k2)) continue;
        seen.add(k1); seen.add(k2);
      }
      out.push(p);
      if (out.length % 25 === 0) { count(out.length); bar(i / files.length); }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  count(out.length); bar(1);
  photos = out.sort((a, b) => a.date - b.date);
  pickYear();
}

function pickYear() {
  const by = new Map();
  for (const p of photos) by.set(p.date.getFullYear(), (by.get(p.date.getFullYear()) || 0) + 1);
  const ys = [...by.keys()].sort((a, b) => b - a);
  const now = new Date().getFullYear();
  year = by.get(now) >= 10 ? now : ys.reduce((a, b) => (by.get(b) > by.get(a) ? b : a), ys[0]);
  if (ys.length === 1) return scan();
  const box = $("years");
  box.innerHTML = ys.map((y) => `<button data-y="${y}" aria-pressed="${y === year}">${y}<small>${num(by.get(y))}</small></button>`).join("");
  const note = () => { $("yearnote").textContent = t({ en: `${num(by.get(year))} photos from ${year}. Only these get scanned.`, de: `${num(by.get(year))} Fotos aus ${year}. Nur die werden gescannt.` }); };
  box.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    year = +b.dataset.y; for (const x of box.children) x.setAttribute("aria-pressed", String(+x.dataset.y === year)); note();
  };
  note(); show("s-year");
  $("go").onclick = scan;
}

// ------------------------------------------------------------------ pass 2: faces
let fa = null;
async function loadFaces() {
  if (fa) return;
  phase(t({ en: "Waking the face finder", de: "Gesichtsfinder wacht auf" }));
  status(t({ en: "Loading about 7 MB of face models. Once.", de: "Lade etwa 7 MB Gesichtsmodelle. Einmal." }));
  const m = await import(FA);
  fa = m.nets ? m : m.default;
  try { await fa.tf.setBackend("webgl"); } catch {}
  await fa.tf.ready();
  await Promise.all([
    fa.nets.tinyFaceDetector.loadFromUri(MODELS),
    fa.nets.faceLandmark68Net.loadFromUri(MODELS),
    fa.nets.faceRecognitionNet.loadFromUri(MODELS),
    fa.nets.faceExpressionNet.loadFromUri(MODELS),
  ]);
}

let heicLoaded = null;
function loadHeic() {
  return heicLoaded ||= new Promise((res, rej) => { const s = document.createElement("script"); s.src = HEIC; s.onload = res; s.onerror = rej; document.head.append(s); });
}
async function decode(file) {
  try { return await createImageBitmap(file); } catch {}
  if (isHeic(file)) {
    await loadHeic();
    const blob = await window.heic2any({ blob: file, toType: "image/jpeg", quality: 0.8 });
    return createImageBitmap(Array.isArray(blob) ? blob[0] : blob);
  }
  return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); });
}

const dist = (a, b) => { let s = 0; for (let i = 0; i < 128; i++) { const d = a[i] - b[i]; s += d * d; } return Math.sqrt(s); };
const avg = (pts) => pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });

async function crop(canvas, box) {
  const c = document.createElement("canvas"); c.width = c.height = 160;
  const s = box.width * 1.75, cx = box.x + box.width / 2, cy = box.y + box.height * 0.46;
  c.getContext("2d").drawImage(canvas, cx - s / 2, cy - s / 2, s, s, 0, 0, 160, 160);
  const b = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  return URL.createObjectURL(b);
}

async function scan() {
  scanned = photos.filter((p) => p.date.getFullYear() === year);
  show("s-read"); $("peek").innerHTML = ""; count(0); bar(0);
  try { await loadFaces(); }
  catch { return fail(t({ en: "Could not load the face models. Check your connection and try again.", de: "Konnte die Gesichtsmodelle nicht laden. Verbindung prüfen und nochmal." })); }
  phase(t({ en: "Counting heads", de: "Zähle Köpfe" }));
  $("stop").hidden = false; stopFlag = false;
  $("stop").onclick = () => { stopFlag = true; };
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
  const opts = new fa.TinyFaceDetectorOptions({ inputSize: 512, scoreThreshold: 0.5 });
  const groups = [];   // { sum, mean, n, photos:Set, happies, crop, q }
  const t0 = performance.now(); let faces = 0, errors = 0, shown = 0;
  for (let i = 0; i < scanned.length && !stopFlag; i++) {
    const p = scanned[i];
    let img;
    try { img = await decode(p.file); } catch { errors++; continue; }
    const w = img.width, h = img.height, k = Math.min(1, SIDE / Math.max(w, h));
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    if (img.close) img.close();
    let dets = [];
    try { dets = await fa.detectAllFaces(canvas, opts).withFaceLandmarks().withFaceExpressions().withFaceDescriptors(); } catch { errors++; }
    const minW = Math.max(26, 0.045 * Math.max(canvas.width, canvas.height));   // tiny background faces are strangers
    const used = new Set();
    for (const d of dets) {
      const box = d.detection.box, score = d.detection.score;
      if (box.width < minW || score < 0.6) continue;
      const desc = d.descriptor, happy = d.expressions.happy || 0;
      const le = avg(d.landmarks.getLeftEye()), re = avg(d.landmarks.getRightEye()), nose = d.landmarks.getNose()[3];
      const yaw = Math.abs(nose.x - (le.x + re.x) / 2) / Math.max(1, Math.abs(re.x - le.x));
      const q = score * Math.min(box.width, 180) * (0.3 + Math.max(0, 1 - 2 * yaw)) * (1 + 0.3 * happy);
      let best = -1, bd = JOIN;                          // nearest group not already in this photo
      for (let g = 0; g < groups.length; g++) {
        if (used.has(g)) continue;
        const dd = dist(desc, groups[g].mean);
        if (dd < bd) { bd = dd; best = g; }
      }
      if (best < 0) { groups.push({ sum: new Float32Array(128), mean: new Float32Array(128), n: 0, photos: new Set(), happies: [], crop: null, q: -1 }); best = groups.length - 1; }
      const g = groups[best]; used.add(best);
      for (let j = 0; j < 128; j++) { g.sum[j] += desc[j]; g.mean[j] = g.sum[j] / (g.n + 1); }
      g.n++; g.photos.add(i); g.happies.push(happy); faces++;
      if (q > g.q) { const old = g.crop; g.crop = await crop(canvas, box); g.q = q; if (old) URL.revokeObjectURL(old); }
      if (g.photos.size === 3 && shown < 28) { shown++; const im = new Image(); im.src = g.crop; im.alt = ""; $("peek").append(im); }
    }
    p.done = true;
    if (i % 3 === 0 || i === scanned.length - 1) {
      count(i + 1); bar((i + 1) / scanned.length);
      const per = (performance.now() - t0) / (i + 1), left = Math.round(per * (scanned.length - i - 1) / 1000);
      status(t({ en: `${num(i + 1)} of ${num(scanned.length)} photos. ${num(faces)} faces so far.`, de: `${num(i + 1)} von ${num(scanned.length)} Fotos. Bisher ${num(faces)} Gesichter.` })
        + "<br>" + (left > 5 ? t({ en: `About ${clock(left)} left.`, de: `Noch etwa ${clock(left)}.` }) : ""));
    }
    if (i % 2 === 0) await sleep(0);
  }
  $("stop").hidden = true;
  scanned = scanned.filter((p) => p.done);
  // tidy up: join groups whose centres ended up close and that never share a photo
  for (let again = true; again;) {
    again = false;
    for (let a = 0; a < groups.length && !again; a++) for (let b = a + 1; b < groups.length; b++) {
      const A = groups[a], B = groups[b];
      if (dist(A.mean, B.mean) >= MERGE) continue;
      let shared = false; for (const x of B.photos) if (A.photos.has(x)) { shared = true; break; }
      if (shared) continue;
      for (let j = 0; j < 128; j++) { A.sum[j] += B.sum[j]; A.mean[j] = A.sum[j] / (A.n + B.n); }
      A.n += B.n; for (const x of B.photos) A.photos.add(x); A.happies.push(...B.happies);
      if (B.q > A.q) { A.crop = B.crop; A.q = B.q; }
      groups.splice(b, 1); again = true; break;
    }
  }
  const min = scanned.length > 300 ? 3 : 2;
  people = groups.filter((g) => g.photos.size >= min).map((g) => ({ photos: g.photos, happies: g.happies, crop: g.crop, q: g.q, name: "", me: false, off: false }));
  sortPeople();
  // you are probably the face in most of your front-camera shots
  const selfies = new Set(scanned.map((p, i) => (p.selfie ? i : -1)).filter((i) => i >= 0));
  if (selfies.size >= 3) {
    let best = null, bo = 0;
    for (const p of people.slice(0, 20)) { let o = 0; for (const x of p.photos) if (selfies.has(x)) o++; if (o > bo) { bo = o; best = p; } }
    if (best && bo >= Math.max(3, selfies.size * 0.3)) best.me = true;
  }
  if (!scanned.length) return fail(t({ en: "None of these photos could be opened.", de: "Keins dieser Fotos ließ sich öffnen." }));
  review();
}

const clock = (s) => (s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`);
const phase = (s) => { $("phase").textContent = s; };
const status = (s) => { $("status").innerHTML = s; };
const count = (n) => { $("count").textContent = num(n); };
const bar = (f) => { $("bar").style.transform = `scaleX(${f})`; };
function fail(msg) { show("s-read"); phase(t({ en: "Something went wrong", de: "Etwas ging schief" })); status(`<span class="err">${esc(msg)}</span>`); $("stop").hidden = true; $("peek").innerHTML = `<button class="btn ghost" onclick="location.reload()">${t({ en: "Start over", de: "Neu starten" })}</button>`; }

// ------------------------------------------------------------------ review
const sortPeople = () => people.sort((a, b) => b.photos.size - a.photos.size || b.q - a.q);
const friends = () => people.filter((p) => !p.me && !p.off);
function label(p) {
  if (p.name) return p.name;
  if (p.me) return t({ en: "You", de: "Du" });
  const r = friends().indexOf(p);
  return r >= 0 ? `${t({ en: "Person", de: "Person" })} ${r + 1}` : t({ en: "Hidden", de: "Versteckt" });
}
let sel = [];
function review() {
  if (!people.length) {
    show("s-review");
    $("grid").innerHTML = ""; $("tools").hidden = true; $("play").hidden = true;
    $("more").innerHTML = t({ en: "No faces turned up more than once. Try more photos, or photos with people in them.", de: "Kein Gesicht tauchte mehr als einmal auf. Versuch mehr Fotos, oder Fotos mit Menschen drauf." })
      + `<br><br><button class="btn ghost" onclick="location.reload()">${t({ en: "Start over", de: "Neu starten" })}</button>`;
    return;
  }
  sel = []; show("s-review"); renderGrid();
}
function renderGrid() {
  const list = people.slice(0, 24);
  $("grid").innerHTML = list.map((p, i) => `<button class="face${p.me ? " me" : ""}${p.off ? " off" : ""}${sel.includes(p) ? " sel" : ""}" data-i="${i}" data-me="${t({ en: "YOU", de: "DU" })}">
    <img src="${p.crop}" alt=""><span><b>${esc(label(p))}</b> · ${p.photos.size}</span></button>`).join("");
  const rest = people.length - list.length;
  $("more").textContent = rest > 0 ? t({ en: `Plus ${rest} more faces that turned up a few times.`, de: `Dazu ${rest} weitere Gesichter, die ein paar Mal auftauchten.` }) : "";
  const one = sel.length === 1;
  $("t-me").textContent = one && sel[0].me ? t({ en: "Not me", de: "Nicht ich" }) : t({ en: "That's me", de: "Das bin ich" });
  $("t-name").textContent = t({ en: "Name", de: "Name" });
  $("t-hide").textContent = sel.length && sel.every((p) => p.off) ? t({ en: "Show", de: "Zeigen" }) : t({ en: "Hide", de: "Ausblenden" });
  $("t-merge").textContent = t({ en: "Same person", de: "Dieselbe Person" });
  $("t-me").disabled = !one; $("t-name").disabled = !one; $("t-hide").disabled = !sel.length; $("t-merge").disabled = sel.length < 2;
}
$("grid").onclick = (e) => {
  const b = e.target.closest(".face"); if (!b) return;
  const p = people[+b.dataset.i];
  sel = sel.includes(p) ? sel.filter((x) => x !== p) : [...sel, p];
  renderGrid();
};
$("t-me").onclick = () => { const p = sel[0], was = p.me; for (const x of people) x.me = false; p.me = !was; p.off = false; sel = []; renderGrid(); };
$("t-hide").onclick = () => { const off = !sel.every((p) => p.off); for (const p of sel) p.off = off; sel = []; renderGrid(); };
$("t-name").onclick = () => {
  const p = sel[0], v = prompt(t({ en: "Name (stays on this device)", de: "Name (bleibt auf diesem Gerät)" }), p.name);
  if (v !== null) p.name = v.trim().slice(0, 24);
  sel = []; renderGrid();
};
$("t-merge").onclick = () => {
  const [a, ...rest] = [...sel].sort((x, y) => y.photos.size - x.photos.size);
  for (const b of rest) {
    for (const x of b.photos) a.photos.add(x); a.happies.push(...b.happies);
    if (b.q > a.q) { a.crop = b.crop; a.q = b.q; }
    a.name ||= b.name; a.me ||= b.me;
    people.splice(people.indexOf(b), 1);
  }
  sel = []; sortPeople(); renderGrid();
};
$("play").onclick = () => playStory(buildCards());
onLang(() => { if (!$("s-review").hidden && people.length) renderGrid(); });

// ------------------------------------------------------------------ stats
const DAY = 864e5;
const dayKey = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / DAY);
const fmtDate = (d, o = { day: "numeric", month: "long" }) => new Intl.DateTimeFormat(L(), o).format(d);
const monthName = (m) => new Intl.DateTimeFormat(L(), { month: "long" }).format(new Date(2000, m, 1));
const hourName = (h) => new Intl.DateTimeFormat(L(), { hour: "numeric" }).format(new Date(2000, 0, 1, h));
function km(a, b) {
  const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lon - a.lon) * r;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function stats() {
  const P = scanned, F = friends(), me = people.find((p) => p.me);
  const s = { year, photos: P.length, people: F.length, top: F.slice(0, 5) };
  const withFace = new Set(); for (const p of people) if (!p.off) for (const x of p.photos) withFace.add(x);
  s.faced = withFace.size;
  // number one
  const one = F[0];
  if (one) {
    const ds = [...one.photos].map((i) => P[i].date).sort((a, b) => a - b);
    const months = Array(12).fill(0); for (const d of ds) months[d.getMonth()]++;
    const bm = months.indexOf(Math.max(...months));
    const days = [...new Set(ds.map(dayKey))].sort((a, b) => a - b);
    let run = 1, best = 1; for (let i = 1; i < days.length; i++) { run = days[i] === days[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); }
    s.one = { p: one, n: one.photos.size, month: bm, monthN: months[bm], first: ds[0], last: ds[ds.length - 1], streak: best, days: days.length };
  }
  // duo
  const top = F.slice(0, 15), pair = new Map();
  const inPhoto = new Map(); top.forEach((p, k) => { for (const x of p.photos) { if (!inPhoto.has(x)) inPhoto.set(x, []); inPhoto.get(x).push(k); } });
  for (const ks of inPhoto.values()) for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) { const key = ks[a] + "," + ks[b]; pair.set(key, (pair.get(key) || 0) + 1); }
  let bp = null, bn = 1; for (const [k, n] of pair) if (n > bn) { bn = n; bp = k; }
  if (bp) { const [a, b] = bp.split(",").map(Number); s.duo = { a: top[a], b: top[b], n: bn }; }
  // smiles
  let sm = null, sr = 0;
  for (const p of F) { if (p.happies.length < 4) continue; const r = p.happies.filter((h) => h > 0.6).length / p.happies.length; if (r > sr) { sr = r; sm = p; } }
  if (sm && sr > 0) s.smile = { p: sm, pct: Math.round(sr * 100) };
  // hours + selfies
  s.hours = Array(24).fill(0); s.selfHours = Array(24).fill(0);
  for (const p of P) { s.hours[p.date.getHours()]++; if (p.selfie) s.selfHours[p.date.getHours()]++; }
  s.peak = s.hours.indexOf(Math.max(...s.hours));
  s.hasLens = P.some((p) => p.selfie !== null);
  s.selfies = P.filter((p) => p.selfie).length;
  if (me) s.me = { p: me, n: me.photos.size };
  // busiest day
  const byDay = new Map(); P.forEach((p, i) => { const k = dayKey(p.date); if (!byDay.has(k)) byDay.set(k, []); byDay.get(k).push(i); });
  let bd = null; for (const [k, v] of byDay) if (!bd || v.length > bd.v.length) bd = { k, v };
  if (bd) {
    const set = new Set(bd.v);
    s.busy = { date: P[bd.v[0]].date, n: bd.v.length, faces: F.filter((p) => [...p.photos].some((x) => set.has(x))).slice(0, 8) };
  }
  s.activeDays = byDay.size;
  // places
  const geo = P.filter((p) => p.lat !== null);
  if (geo.length >= Math.max(8, P.length * 0.1)) {
    const cells = new Map();
    for (const g of geo) { const k = Math.round(g.lat * 5) + "," + Math.round(g.lon * 5); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(g); }
    let home = null; for (const v of cells.values()) if (!home || v.length > home.length) home = v;
    const hc = { lat: home.reduce((a, g) => a + g.lat, 0) / home.length, lon: home.reduce((a, g) => a + g.lon, 0) / home.length };
    let far = null, fk = 0; for (const g of geo) { const d = km(hc, g); if (d > fk) { fk = d; far = g; } }
    s.places = { n: cells.size, home: hc, far, km: Math.round(fk), pts: [...cells.values()].map((v) => ({ lat: v[0].lat, lon: v[0].lon, n: v.length })) };
  }
  // new faces: first seen after midsummer, in a year that started before spring
  if (P.length && P[0].date.getMonth() <= 2) {
    s.fresh = F.filter((p) => p.photos.size >= 3 && P[Math.min(...p.photos)].date.getMonth() >= 6).slice(0, 8);
  }
  return s;
}

// ------------------------------------------------------------------ cards
const img = (p, cls = "") => `<img class="${cls}" src="${p.crop}" alt="">`;
function buildCards() {
  const s = stats(), C = [];
  const ex = demo ? t({ en: "Example · ", de: "Beispiel · " }) : "";
  C.push(`<div class="k">${ex}Head Count ${s.year}</div>
    <div class="n">${num(s.photos)}</div>
    <div class="l">${t({ en: "photos this year.", de: "Fotos dieses Jahr." })}</div>
    <div class="s">${t({ en: `<b>${num(s.faced)}</b> of them have someone in them. <b>${num(s.people)}</b> people kept coming back.`, de: `Auf <b>${num(s.faced)}</b> davon ist jemand drauf. <b>${num(s.people)}</b> Menschen kamen immer wieder.` })}</div>`);
  if (s.top.length >= 2) {
    C.push(`<div class="k">${t({ en: "Your top faces", de: "Deine Top-Gesichter" })}</div>
      <ol class="top5">${s.top.map((p, i) => `<li><i>${i + 1}</i>${img(p)}<span>${esc(label(p))}</span><em>${num(p.photos.size)}</em></li>`).join("")}</ol>
      <div class="s">${t({ en: "Counted in photos, not in feelings.", de: "Gezählt in Fotos, nicht in Gefühlen." })}</div>`);
  }
  if (s.one) {
    const o = s.one;
    C.push(`<div class="k">${t({ en: "Number one", de: "Nummer eins" })}</div>
      ${img(o.p, "hero")}
      <div class="l">${t({ en: `<b>${esc(label(o.p))}</b> was in <b>${num(o.n)}</b> of your photos.`, de: `<b>${esc(label(o.p))}</b> war auf <b>${num(o.n)}</b> deiner Fotos.` })}</div>
      <div class="s">${t({ en: `Most of all in <b>${monthName(o.month)}</b>. First on <b>${fmtDate(o.first)}</b>, last on <b>${fmtDate(o.last)}</b>.`, de: `Am meisten im <b>${monthName(o.month)}</b>. Zuerst am <b>${fmtDate(o.first)}</b>, zuletzt am <b>${fmtDate(o.last)}</b>.` })}
      ${o.streak >= 2 ? "<br>" + t({ en: `Longest run: <b>${o.streak} days</b> in a row.`, de: `Längste Serie: <b>${o.streak} Tage</b> am Stück.` }) : ""}</div>`);
  }
  if (s.duo && s.duo.n >= 2) {
    C.push(`<div class="k">${t({ en: "The duo", de: "Das Duo" })}</div>
      <div class="pair">${img(s.duo.a)}${img(s.duo.b)}</div>
      <div class="l">${t({ en: `<b>${esc(label(s.duo.a))}</b> and <b>${esc(label(s.duo.b))}</b>, together in <b>${num(s.duo.n)}</b> photos.`, de: `<b>${esc(label(s.duo.a))}</b> und <b>${esc(label(s.duo.b))}</b>, zusammen auf <b>${num(s.duo.n)}</b> Fotos.` })}</div>
      <div class="s">${t({ en: "Where one went, the other was in frame.", de: "Wo eine Person war, war die andere im Bild." })}</div>`);
  }
  if (s.smile) {
    C.push(`<div class="k">${t({ en: "Biggest smile", de: "Größtes Lächeln" })}</div>
      ${img(s.smile.p, "hero")}
      <div class="l">${t({ en: `<b>${esc(label(s.smile.p))}</b> smiled in <b>${s.smile.pct}%</b> of their photos.`, de: `<b>${esc(label(s.smile.p))}</b> lächelt auf <b>${s.smile.pct}%</b> der Fotos.` })}</div>
      <div class="s">${t({ en: "Something about you, probably.", de: "Liegt wahrscheinlich an dir." })}</div>`);
  }
  {
    const mx = Math.max(...s.hours, 1);
    const bars = s.hours.map((n, h) => `<i class="${h === s.peak ? "pk" : ""}" style="height:${Math.max(2, (n / mx) * 100)}%"></i>`).join("");
    const self = s.hasLens ? t({ en: `<b>${num(s.selfies)}</b> selfies.`, de: `<b>${num(s.selfies)}</b> Selfies.` }) + " " : "";
    const meLine = s.me ? t({ en: `You are in <b>${num(s.me.n)}</b> photos yourself.`, de: `Du selbst bist auf <b>${num(s.me.n)}</b> Fotos.` }) : "";
    C.push(`<div class="k">${t({ en: "When you shoot", de: "Wann du fotografierst" })}</div>
      <div class="l">${t({ en: `Your camera peaks around <b>${hourName(s.peak)}</b>.`, de: `Am meisten fotografierst du um <b>${hourName(s.peak)}</b>.` })}</div>
      <div class="hours">${bars}</div><div class="hlab"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
      <div class="s">${self}${meLine}</div>`);
  }
  if (s.busy && s.busy.n >= 3) {
    C.push(`<div class="k">${t({ en: "Busiest day", de: "Vollster Tag" })}</div>
      <div class="n" style="font-size:clamp(54px,17vw,80px)">${fmtDate(s.busy.date)}</div>
      <div class="l">${t({ en: `<b>${num(s.busy.n)}</b> photos in one day.`, de: `<b>${num(s.busy.n)}</b> Fotos an einem Tag.` })}</div>
      ${s.busy.faces.length ? `<div class="rowf">${s.busy.faces.map((p) => img(p)).join("")}</div><div class="s">${t({ en: "Who was there.", de: "Wer dabei war." })}</div>` : ""}`);
  }
  if (s.places) {
    const pl = s.places;
    C.push(`<div class="k">${t({ en: "Where", de: "Wo" })}</div>
      ${sky(pl)}
      <div class="l">${t({ en: `<b>${num(pl.n)}</b> places.`, de: `<b>${num(pl.n)}</b> Orte.` })}</div>
      <div class="s">${pl.km >= 20 ? t({ en: `Farthest from home: <b>${num(pl.km)} km</b>, on ${fmtDate(pl.far.date)}.`, de: `Am weitesten weg von zu Hause: <b>${num(pl.km)} km</b>, am ${fmtDate(pl.far.date)}.` }) : t({ en: "You stayed close to home.", de: "Du bist nah an zu Hause geblieben." })}</div>`);
  }
  if (s.fresh && s.fresh.length) {
    C.push(`<div class="k">${t({ en: "New faces", de: "Neue Gesichter" })}</div>
      <div class="rowf">${s.fresh.map((p) => img(p)).join("")}</div>
      <div class="l">${t({ en: `<b>${s.fresh.length}</b> ${s.fresh.length === 1 ? "person" : "people"} showed up only after summer began.`, de: `<b>${s.fresh.length}</b> ${s.fresh.length === 1 ? "Person tauchte" : "Menschen tauchten"} erst nach Sommeranfang auf.` })}</div>
      <div class="s">${t({ en: "Not bad for half a year.", de: "Nicht schlecht für ein halbes Jahr." })}</div>`);
  }
  C.push({ share: s });
  return C;
}

function sky(pl) {
  const r = Math.PI / 180, cos = Math.cos(pl.home.lat * r);
  const xy = (g) => [(g.lon - pl.home.lon) * cos, -(g.lat - pl.home.lat)];
  const pts = pl.pts.map((g) => ({ ...g, p: xy(g) }));
  let ext = 0.02; for (const g of pts) ext = Math.max(ext, Math.abs(g.p[0]) / 1.3, Math.abs(g.p[1]));
  const W = 260, H = 200, sc = (H / 2 - 14) / ext;
  const X = (p) => (W / 2 + p[0] * sc).toFixed(1), Y = (p) => (H / 2 + p[1] * sc).toFixed(1);
  const far = pl.far ? xy(pl.far) : null;
  return `<svg class="sky" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    ${far && pl.km >= 20 ? `<line x1="${W / 2}" y1="${H / 2}" x2="${X(far)}" y2="${Y(far)}" stroke="#8C7C55" stroke-width=".8" stroke-dasharray="2 3"/>` : ""}
    ${pts.map((g) => `<circle cx="${X(g.p)}" cy="${Y(g.p)}" r="${Math.min(5, 1.4 + Math.sqrt(g.n) * 0.5).toFixed(1)}" fill="#E8E0D0" opacity=".75"/>`).join("")}
    <circle cx="${W / 2}" cy="${H / 2}" r="6" fill="none" stroke="#C9B47E" stroke-width="1.5"/>
    ${far && pl.km >= 20 ? `<circle cx="${X(far)}" cy="${Y(far)}" r="5" fill="#C9B47E"/>` : ""}
  </svg>`;
}

// ------------------------------------------------------------------ story player
let cards = [], at = 0, t0 = 0, raf = 0, paused = false, pauseAt = 0;
const DUR = 7000;
function playStory(list) {
  cards = list; at = 0;
  $("segs").innerHTML = cards.map(() => "<i><b></b></i>").join("");
  $("story").hidden = false; document.body.style.overflow = "hidden";
  go(0);
}
function go(n) {
  if (n < 0) n = 0;
  if (n >= cards.length) return;
  at = n;
  [...$("segs").children].forEach((s, i) => { s.classList.toggle("done", i < at); s.firstChild.style.transform = i < at ? "scaleX(1)" : "scaleX(0)"; });
  const c = cards[at];
  const el = document.createElement("div"); el.className = "card in";
  if (typeof c === "string") el.innerHTML = c; else shareCard(el, c.share);
  $("cards").replaceChildren(el);
  t0 = performance.now(); paused = false;
  cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function tick(now) {
  if (!paused) {
    const f = Math.min(1, (now - t0) / DUR);
    const seg = $("segs").children[at]; if (seg) seg.firstChild.style.transform = `scaleX(${at === cards.length - 1 ? 1 : f})`;
    if (f >= 1 && at < cards.length - 1) return go(at + 1);
  }
  raf = requestAnimationFrame(tick);
}
function closeStory() { cancelAnimationFrame(raf); $("story").hidden = true; document.body.style.overflow = ""; }
let downAt = 0;
for (const [id, dir] of [["tapl", -1], ["tapr", 1]]) {
  const el = $(id);
  el.addEventListener("pointerdown", () => { downAt = performance.now(); paused = true; pauseAt = downAt; });
  el.addEventListener("pointerup", () => {
    const held = performance.now() - downAt; t0 += performance.now() - pauseAt; paused = false;
    if (held < 300) go(at + dir);
  });
  el.addEventListener("pointerleave", () => { if (paused) { t0 += performance.now() - pauseAt; paused = false; } });
}
$("close").onclick = closeStory;
addEventListener("keydown", (e) => {
  if ($("story").hidden) return;
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(at + 1); }
  else if (e.key === "ArrowLeft") go(at - 1);
  else if (e.key === "Escape") closeStory();
});

// ------------------------------------------------------------------ share card
const loadImg = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
async function drawShare(s) {
  await Promise.all(['600 italic 120px "Cormorant Garamond"', '500 40px "Cinzel"', '400 40px "EB Garamond"'].map((f) => document.fonts.load(f).catch(() => {})));
  const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(W / 2, 360, 0, W / 2, 360, 1300); g.addColorStop(0, "#241d18"); g.addColorStop(1, "#0c0a0b");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  const caps = (t, y, size = 30, col = "#9A9185", sp = 12) => { x.font = `500 ${size}px Cinzel, Georgia, serif`; x.fillStyle = col; x.letterSpacing = sp + "px"; x.fillText(t.toUpperCase(), W / 2 + sp / 2, y); x.letterSpacing = "0px"; };
  caps("Head Count", 190, 34);
  x.font = '600 italic 220px "Cormorant Garamond", Georgia, serif'; x.fillStyle = "#C9B47E"; x.fillText(String(s.year), W / 2, 400);
  const circle = async (p, cx, cy, r, ring) => {
    const im = await loadImg(p.crop); if (!im) return;
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip(); x.drawImage(im, cx - r, cy - r, r * 2, r * 2); x.restore();
    x.beginPath(); x.arc(cx, cy, r + 4, 0, Math.PI * 2); x.strokeStyle = ring; x.lineWidth = 4; x.stroke();
  };
  const top = s.top;
  if (top[0]) {
    await circle(top[0], W / 2, 720, 210, "#C9B47E");
    x.font = '600 italic 64px "Cormorant Garamond", Georgia, serif'; x.fillStyle = "#E8E0D0"; x.fillText(label(top[0]), W / 2, 1015);
    caps(t({ en: `${top[0].photos.size} photos together`, de: `${top[0].photos.size} Fotos zusammen` }), 1068, 24, "#9A9185", 8);
  }
  const rest = top.slice(1, 5), gap = W / (rest.length + 1);
  for (let i = 0; i < rest.length; i++) {
    const cx = gap * (i + 1);
    await circle(rest[i], cx, 1230, 92, "#3a322b");
    x.font = '600 40px "Cormorant Garamond", Georgia, serif'; x.fillStyle = "#C9B47E"; x.fillText(String(i + 2), cx, 1375);
  }
  const lines = [
    t({ en: `${num(s.photos)} photos`, de: `${num(s.photos)} Fotos` }) + "   ·   " + t({ en: `${num(s.people)} people`, de: `${num(s.people)} Menschen` }),
    s.busy && s.busy.n >= 3 ? t({ en: `Busiest day: ${fmtDate(s.busy.date)}`, de: `Vollster Tag: ${fmtDate(s.busy.date)}` }) : "",
    s.hasLens ? t({ en: `${num(s.selfies)} selfies`, de: `${num(s.selfies)} Selfies` }) + (s.places ? "   ·   " + t({ en: `${num(s.places.n)} places`, de: `${num(s.places.n)} Orte` }) : "")
      : s.places ? t({ en: `${num(s.places.n)} places`, de: `${num(s.places.n)} Orte` }) : "",
  ].filter(Boolean);
  x.font = '400 46px "EB Garamond", Georgia, serif'; x.fillStyle = "#E8E0D0";
  lines.forEach((l, i) => x.fillText(l, W / 2, 1520 + i * 72));
  x.fillStyle = "#8C7C55"; x.fillRect(W / 2 - 30, 1760, 60, 2);
  caps("erosuniversity.eu/wrapped", 1830, 24, "#9A9185", 6);
  return new Promise((r) => c.toBlob(r, "image/png"));
}
async function shareCard(el, s) {
  el.classList.add("share");
  el.innerHTML = `<div class="k">${t({ en: "Your card", de: "Deine Karte" })}</div><div class="s">${t({ en: "Drawing it…", de: "Wird gezeichnet…" })}</div>`;
  const blob = await drawShare(s), url = URL.createObjectURL(blob);
  const file = new File([blob], `head-count-${s.year}.png`, { type: "image/png" });
  const canShare = navigator.canShare && navigator.canShare({ files: [file] });
  el.innerHTML = `<img src="${url}" alt="">
    <div class="btns">
      ${canShare ? `<button class="btn" id="sh">${t({ en: "Share", de: "Teilen" })}</button>` : ""}
      <a class="btn ${canShare ? "ghost" : ""}" href="${url}" download="head-count-${s.year}.png">${t({ en: "Save image", de: "Bild speichern" })}</a>
      <div class="row2"><button class="btn ghost" id="again">${t({ en: "Replay", de: "Nochmal" })}</button><button class="btn ghost" id="fix">${t({ en: "Edit faces", de: "Gesichter" })}</button></div>
    </div>
    <div class="s">${t({ en: "Make your own at erosuniversity.eu/wrapped", de: "Mach deine eigene auf erosuniversity.eu/wrapped" })}</div>`;
  const sh = el.querySelector("#sh");
  if (sh) sh.onclick = () => navigator.share({ files: [file], title: "Head Count", text: "erosuniversity.eu/wrapped" }).catch(() => {});
  el.querySelector("#again").onclick = () => go(0);
  el.querySelector("#fix").onclick = () => { closeStory(); if (demo) location.reload(); };
}

// ------------------------------------------------------------------ example year (no photos needed)
function avatar(seed) {
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d");
  const hue = 20 + rnd() * 30, bg = `hsl(${hue}, ${15 + rnd() * 15}%, ${16 + rnd() * 10}%)`;
  x.fillStyle = bg; x.fillRect(0, 0, 160, 160);
  const skin = `hsl(${18 + rnd() * 18}, ${30 + rnd() * 30}%, ${35 + rnd() * 40}%)`, hair = `hsl(${20 + rnd() * 25}, ${20 + rnd() * 40}%, ${8 + rnd() * 45}%)`;
  x.fillStyle = skin; x.beginPath(); x.ellipse(80, 175, 62, 40, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(80, 82, 34, 42, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = hair; x.beginPath(); const long = rnd() > 0.5;
  x.ellipse(80, 62, 38, 30, 0, Math.PI, Math.PI * 2); if (long) x.rect(42, 60, 14, 60), x.rect(104, 60, 14, 60); x.fill();
  x.fillStyle = "#1a1412"; x.beginPath(); x.arc(67, 84, 3, 0, 7); x.arc(93, 84, 3, 0, 7); x.fill();
  x.strokeStyle = "#1a1412"; x.lineWidth = 2.5; x.beginPath(); const sm = rnd(); x.arc(80, 98 - sm * 4, 10, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
  return c.toDataURL("image/jpeg", 0.85);
}
function runDemo() {
  demo = true; year = new Date().getFullYear();
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const places = [[52.52, 13.405, 0.72], [48.21, 16.37, 0.08], [47.5, 19.04, 0.08], [38.72, -9.14, 0.07], [52.37, 4.9, 0.05]];
  scanned = [];
  for (let i = 0; i < 1460; i++) {
    const doy = Math.floor(Math.pow(rnd(), 0.9) * 355), h = Math.floor(rnd() < 0.15 ? rnd() * 5 : 9 + rnd() * 14);
    const d = new Date(year, 0, 1 + doy, h, Math.floor(rnd() * 60));
    let r = rnd(), pl = places[0]; for (const p of places) { if (r < p[2]) { pl = p; break; } r -= p[2]; }
    const geo = rnd() < 0.8;
    scanned.push({ date: d, selfie: rnd() < 0.12, lat: geo ? pl[0] + (rnd() - 0.5) * 0.12 : null, lon: geo ? pl[1] + (rnd() - 0.5) * 0.2 : null, done: true });
  }
  scanned.sort((a, b) => a.date - b.date);
  const n = 16;
  people = Array.from({ length: n }, (_, k) => ({ photos: new Set(), happies: [], crop: avatar(k + 3), q: 1, name: "", me: k === 0, off: false }));
  scanned.forEach((p, i) => {
    if (p.selfie) people[0].photos.add(i);
    const late = p.date.getMonth() >= 7;
    for (let k = 1; k < n; k++) {
      let w = 0.32 / Math.pow(k, 0.85);
      if (k >= 12 && !late) w = 0; if (k >= 12 && late) w *= 3;
      if ((k === 2 || k === 3) && rnd() < 0.5 && people[k === 2 ? 3 : 2].photos.has(i)) w = 0.9;
      if (rnd() < w) { people[k].photos.add(i); people[k].happies.push(rnd() * (k === 4 ? 1.6 : 1)); }
    }
  });
  people = people.filter((p) => p.photos.size >= 2);
  sortPeople();
  playStory(buildCards());
}
