// The Uncounted: the game across all Eros pages.
// One save in the browser, seven words to earn, a short code in Greek letters to carry it to another device.
//   import { game } from "/game/uncounted.js";
//   game.earn("AMORES"); game.has("PRO"); game.set("gold", 12); game.get("name");

import { t, onLang } from "./lang.js";

export const WORDS = ["EROS", "GRATIA", "AMORES", "ET", "SCIENTIA", "PRO", "DEVOTIS"];    // the password, in order
const STORIES = WORDS.filter((w) => w !== "EROS");                                         // six on the map; EROS is guessed at the gate
const KEY = "eros.uncounted";
const GREEK = "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ"; // 24 letters
const listeners = new Set();

function blank() { return { v: 1, started: false, words: {}, gold: 0, name: "", data: {} }; }
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...blank(), ...s }; } catch {}
  return blank();
}
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  for (const f of listeners) f(state);
}
addEventListener("storage", (e) => { if (e.key === KEY) { state = load(); for (const f of listeners) f(state); } });

// --- save code: 7 word bits + 10 bits gold + 5 bits check = 22 bits -> 5 Greek letters ---------
function check(n) { let c = 0x1b; for (let i = 0; i < 17; i++) c = ((c << 1) ^ ((n >> i) & 1) * 0x25) & 31; return c; }
function toCode() {
  let bits = 0;
  WORDS.forEach((w, i) => { if (state.words[w]) bits |= 1 << i; });
  const n = bits | (Math.min(1023, state.gold | 0) << 7);
  let v = n * 32 + check(n), s = "";
  for (let i = 0; i < 5; i++) { s = GREEK[v % 24] + s; v = Math.floor(v / 24); }
  return s;
}
function fromCode(code) {
  const clean = [...String(code).toUpperCase().replace(/\s/g, "")].map((ch) => GREEK.indexOf(LATIN[ch] || ch));
  if (clean.length !== 5 || clean.some((x) => x < 0)) return null;
  let v = 0; for (const x of clean) v = v * 24 + x;
  const n = Math.floor(v / 32);
  if (v % 32 !== check(n) || n >= 1 << 17) return null;
  const words = {}; WORDS.forEach((w, i) => { if (n & (1 << i)) words[w] = true; });
  return { words, gold: n >> 7 };
}
// people without a Greek keyboard can type the look-alike Latin letters
const LATIN = { A: "Α", B: "Β", G: "Γ", D: "Δ", E: "Ε", Z: "Ζ", H: "Η", I: "Ι", K: "Κ", L: "Λ", M: "Μ", N: "Ν", O: "Ο", P: "Ρ", T: "Τ", Y: "Υ", X: "Χ" };

export const game = {
  get started() { return state.started; },
  start() { if (!state.started) { state.started = true; save(); } },
  has: (w) => !!state.words[w],
  // earn a word; the map opens and shows it. { quiet: true } keeps the map closed (the page shows it itself later)
  earn(w, o = {}) {
    if (!WORDS.includes(w) || state.words[w]) return false;
    state.started = true; state.words[w] = true; save(); if (!o.quiet) showMap({ reveal: w }); return true;
  },
  stories: () => STORIES.filter((w) => state.words[w]).length,
  showMap: (o) => showMap(o),
  count: () => WORDS.filter((w) => state.words[w]).length,
  get gold() { return state.gold; },
  set gold(n) { state.gold = Math.max(0, Math.min(1023, Math.round(n))); save(); },
  get name() { return state.name; },
  set name(n) { state.name = String(n).slice(0, 40); save(); },
  get: (k) => state.data[k],
  set(k, v) { state.data[k] = v; save(); },
  code: toCode,
  restore(code) {
    const r = fromCode(code); if (!r) return false;
    state = { ...state, started: true, words: r.words, gold: r.gold }; save(); return true;
  },
  forget() { state = blank(); save(); },
  on(f) { listeners.add(f); return () => listeners.delete(f); },
};
if (new URLSearchParams(location.search).has("uncounted")) game.start();

// --- the corner (bottom left) and the gold (top) -------------------------------------------------------
const css = `
.unc { position: fixed; left: max(14px, env(safe-area-inset-left)); bottom: max(12px, env(safe-area-inset-bottom)); z-index: 50;
  font: 500 10px/1 Cinzel, "Times New Roman", serif; letter-spacing: .22em; color: #C9B47E; }
.unc > button { all: unset; cursor: pointer; position: relative; display: flex; gap: 8px; align-items: center; padding: 8px 12px 8px 9px; border-radius: 2px;
  border: 1px solid rgba(201,180,126,.55); box-shadow: inset 0 0 0 3px rgba(12,9,8,.55), inset 0 0 0 4px rgba(201,180,126,.22);
  background: rgba(12,9,8,.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); transition: border-color .3s, box-shadow .3s; }
.unc > button:hover, .unc > button:focus-visible { border-color: #E3C374; outline: none; }
.unc .ring { width: 18px; height: 18px; flex: none; color: #C9B47E; }
.unc .w { opacity: .9; } .unc .w.off { opacity: .5; letter-spacing: .1em; }
/* a word just unlocked: it rises in gold and the frame flashes */
.unc .w.new { display: inline-block; color: #fff3c4; animation: unc-new 2.2s cubic-bezier(.2,.8,.2,1); }
@keyframes unc-new { 0% { transform: translateY(-22px) scale(2.2); opacity: 0; text-shadow: 0 0 18px #f0c45a; }
  35% { transform: translateY(0) scale(1.35); opacity: 1; text-shadow: 0 0 14px #f0c45a; } 100% { transform: none; text-shadow: none; } }
.unc.flash > button { animation: unc-flash 1.6s ease-out; }
@keyframes unc-flash { 0% { box-shadow: 0 0 0 0 rgba(240,196,90,.9), inset 0 0 0 3px rgba(12,9,8,.55); border-color: #fff3c4; }
  100% { box-shadow: 0 0 0 18px rgba(240,196,90,0), inset 0 0 0 3px rgba(12,9,8,.55); } }
/* not looked at for a while: it breathes until opened */
.unc.nudge > button { animation: unc-nudge 1.8s ease-in-out infinite; }
.unc.nudge > button::after { content: ""; position: absolute; top: -4px; right: -4px; width: 8px; height: 8px; border-radius: 50%; background: #E3C374; box-shadow: 0 0 8px #f0c45a; }
@keyframes unc-nudge { 50% { border-color: #fff3c4; box-shadow: 0 0 14px 2px rgba(240,196,90,.55), inset 0 0 0 3px rgba(12,9,8,.55); } }
@media (prefers-reduced-motion: reduce) { .unc .w.new, .unc.flash > button, .unc.nudge > button { animation: none; } }
.unc-back { position: fixed; top: max(16px, env(safe-area-inset-top)); left: max(16px, env(safe-area-inset-left)); z-index: 55; padding: 7px 10px;
  border-radius: 2px; background: rgba(12,9,8,.45); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  font: 500 10px/1 Cinzel, "Times New Roman", serif; letter-spacing: .24em; text-transform: uppercase; color: #b9ab95; text-decoration: none; }
.unc-back:hover, .unc-back:focus-visible { color: #E8DCC8; }
body.unc-open .unc-back, body.unc-open .unc { visibility: hidden; }
.unc-gold { position: fixed; top: max(14px, env(safe-area-inset-top)); right: max(64px, calc(env(safe-area-inset-right) + 50px)); z-index: 55;
  display: flex; align-items: center; gap: 7px; padding: 6px 10px 6px 7px; border-radius: 2px; background: rgba(12,9,8,.45);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); font: 600 12px/1 Cinzel, serif; letter-spacing: .12em; color: #E3C374; }
.unc-gold i { width: 13px; height: 13px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff3c4, #e0b552 40%, #8c6420 100%); box-shadow: 0 0 8px rgba(224,181,82,.5); }
.unc-gold.bump i { animation: unc-bump .5s; } @keyframes unc-bump { 50% { transform: scale(1.5); } }
.unc-map { position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; background: rgba(10,7,6,.82); opacity: 0; pointer-events: none; transition: opacity .7s; }
.unc-map.on { opacity: 1; pointer-events: auto; }
.unc-map .sheet { width: min(94vw, 680px); max-height: 100vh; overflow-y: auto; padding: 14px 0; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.unc-map .board { position: relative; width: min(94vw, 640px, calc(100vh - 260px)); aspect-ratio: 1; background: #efe5d0; border-radius: 3px; box-shadow: 0 30px 60px rgba(0,0,0,.55); overflow: hidden; }
.unc-map .cap { text-align: center; color: #E8DCC8; min-height: 64px; }
.unc-map .cap b { display: block; font: 600 clamp(24px, 4vw, 36px)/1 Cinzel, serif; letter-spacing: .25em; color: #E3C374; margin-bottom: 8px; }
.unc-map .cap span { font: italic 500 18px/1.35 "EB Garamond", Georgia, serif; color: #d8cbb2; }
.unc-map .slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; font: 500 11px/1 Cinzel, serif; letter-spacing: .2em; color: #C9B47E; }
.unc-map .slots .off { color: #6f6352; }
.unc-map .row { display: flex; gap: 18px; justify-content: center; flex-wrap: wrap; align-items: center; }
.unc-map .row button, .unc-map .row a { all: unset; cursor: pointer; font: 500 11px/1 Cinzel, serif; letter-spacing: .3em; color: #C9B47E; padding: 10px 14px; border: 1px solid rgba(201,180,126,.5); }
.unc-map .row button:hover, .unc-map .row a:hover, .unc-map .row button:focus-visible, .unc-map .row a:focus-visible { color: #fff3dc; border-color: #E3C374; }
.unc-map .row .plain { border-color: transparent; color: #8E8274; }
.unc-map details { color: #b9ab95; font: italic 500 15px/1.35 "EB Garamond", serif; text-align: center; }
.unc-map summary { cursor: pointer; font: 500 10px/1 Cinzel, serif; letter-spacing: .3em; color: #8E8274; list-style: none; }
.unc-map .code { font: 600 22px/1 Cinzel, serif; letter-spacing: .3em; color: #E8DCC8; margin: 10px 0; user-select: all; -webkit-user-select: all; }
.unc-map input { background: transparent; border: 0; border-bottom: 1px solid rgba(201,180,126,.4); color: #E8DCC8; width: 9em; text-align: center;
  font: 600 16px/1.4 Cinzel, serif; letter-spacing: .25em; padding: 4px 2px; outline: none; text-transform: uppercase; }
.unc-map .msg { min-height: 18px; margin: 6px 0 0; }
.unc-map .x { all: unset; position: fixed; top: max(14px, env(safe-area-inset-top)); left: max(14px, env(safe-area-inset-left)); cursor: pointer; z-index: 2;
  font: 500 11px/1 Cinzel, serif; letter-spacing: .3em; color: #8E8274; padding: 10px; }
.unc-flash { position: fixed; inset: 0; z-index: 69; pointer-events: none; background: radial-gradient(circle, #fff6d8 0%, #e3b960 45%, #8c6420 100%); opacity: 0; transition: opacity .5s; }
.unc-flash.on { opacity: 1; }
`;
let root, goldEl, mapEl, mapApi = null, mapBusy = null;
function mount() {
  if (root || !document.body) return;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  root = document.createElement("div"); root.className = "unc"; root.hidden = true;
  root.innerHTML = `<button type="button"></button>`;
  goldEl = document.createElement("div"); goldEl.className = "unc-gold"; goldEl.hidden = true; goldEl.innerHTML = `<i></i><span></span>`;
  document.body.append(root, goldEl);
  root.querySelector("button").addEventListener("click", () => showMap());
  backLink();
  goldEl.addEventListener("click", () => showMap());
  render();
}
// every page but the gate gets a way back to it, top left
function backLink() {
  if (location.pathname === "/" || location.pathname === "/index.html") return;
  for (const m of document.querySelectorAll("a.mark")) m.style.display = "none";     // the old "Eros University" corner link: this one replaces it
  const a = document.createElement("a"); a.className = "unc-back"; a.href = "/"; document.body.append(a);
  const paint = () => { a.textContent = "← " + t(U.back); };
  paint(); onLang(paint);
}
let lastGold = null, lastWords = null, nudgeTimer = 0;
const RING = `<svg class="ring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="44 6.3" transform="rotate(-70 12 12)"/><circle cx="16.4" cy="5.6" r="2.2" fill="currentColor"/></svg>`;
// words earned but the map not opened since: the corner nudges after a while
const unseen = () => game.count() > (state.data.seen || 0);
function nudgeLater() {
  clearTimeout(nudgeTimer); root.classList.remove("nudge");
  if (unseen()) nudgeTimer = setTimeout(() => { if (unseen()) root.classList.add("nudge"); }, 12000);
}
function render() {
  if (!root) return;
  root.hidden = !state.started;
  const btn = root.querySelector("button");
  btn.setAttribute("aria-label", t(U.map));
  const fresh = lastWords ? WORDS.filter((w) => state.words[w] && !lastWords[w]) : [];
  btn.innerHTML = RING + WORDS.map((w) => state.words[w] ? `<span class="w${fresh.includes(w) ? " new" : ""}">${w}</span>` : `<span class="w off">${"·".repeat(Math.min(w.length, 4))}</span>`).join("");
  if (fresh.length) { root.classList.remove("flash"); void root.offsetWidth; root.classList.add("flash"); }
  lastWords = { ...state.words };
  nudgeLater();
  goldEl.hidden = !state.words.PRO && !state.gold;
  goldEl.querySelector("span").textContent = state.gold;
  goldEl.setAttribute("aria-label", `${t(U.gold)}: ${state.gold}`);
  if (lastGold !== null && state.gold !== lastGold) { goldEl.classList.remove("bump"); void goldEl.offsetWidth; goldEl.classList.add("bump"); }
  lastGold = state.gold;
  if (mapEl) paintSheet();
}
listeners.add(render);
onLang(render);

// --- the map: the ouroboros and the ring of six -------------------------------------------------
function sheetHtml() {
  return `<button type="button" class="x" data-a="close">✕ ${t(U.close)}</button>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${t(U.map)}">
      <div class="board"></div>
      <div class="cap" aria-live="polite"></div>
      <div class="slots"></div>
      <div class="row"></div>
      <details><summary>${t(U.save)}</summary><div>${t(U.saveText)}</div><div class="code"></div>
        <div><input maxlength="7" placeholder="ΑΒΓΔΕ" aria-label="${t(U.save)}" autocomplete="off" spellcheck="false"> <button type="button" data-a="load" style="all:unset;cursor:pointer;font:500 10px Cinzel,serif;letter-spacing:.25em;color:#C9B47E;padding:6px">${t(U.restore)}</button></div>
        <p class="msg"></p><button type="button" data-a="forget" style="all:unset;cursor:pointer;font:500 10px Cinzel,serif;letter-spacing:.25em;color:#6f6352;padding:6px">${t(U.forget)}</button></details>
    </div>`;
}
let capWord = null;
function paintSheet() {
  if (!mapEl.querySelector(".slots")) return;          // the sheet is not built yet
  mapEl.querySelector(".slots").innerHTML = WORDS.map((w) => `<span class="${state.words[w] ? "" : "off"}">${state.words[w] ? w : "· · ·"}</span>`).join("");
  mapEl.querySelector(".code").textContent = toCode();
  const n = game.stories(), cap = mapEl.querySelector(".cap"), row = mapEl.querySelector(".row");
  if (n === 6 && !state.words.EROS) {
    cap.innerHTML = `<b>${t(U.sixTitle)}</b><span>${t(U.six)}</span>`;
    row.innerHTML = `<a href="/">${t(U.toGate)}</a><button type="button" class="plain" data-a="close">${t(U.stay)}</button>`;
  } else if (capWord) {
    cap.innerHTML = `<b>${capWord}</b><span>${capWord === "PRO" ? t(U.pro) + " " : ""}${t(U.left)(6 - n)}</span>`;
    row.innerHTML = `<button type="button" data-a="close">${t(U.on)}</button>`;
  } else {
    cap.innerHTML = n ? `<span>${t(U.left)(6 - n)}</span>` : `<span>${t(U.none)}</span>`;
    row.innerHTML = `<button type="button" data-a="close">${t(U.close)}</button>`;
  }
}
// open the map; o.reveal: a word just earned (its gold, its sixth of the snake); o.intro: the first gold ball
async function showMap(o = {}) {
  mount();
  if (!mapEl) {
    mapEl = document.createElement("div"); mapEl.className = "unc-map"; document.body.append(mapEl);
    mapEl.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "close") closeMap();
      if (a === "load") { const ok = game.restore(mapEl.querySelector("input").value); mapEl.querySelector(".msg").textContent = ok ? t(U.restored) : t(U.bad); mapApi?.refresh(); }
      if (a === "forget") { if (e.target.dataset.sure) { game.forget(); closeMap(); } else { e.target.dataset.sure = 1; e.target.textContent = t(U.really); } }
    });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && mapEl.classList.contains("on")) closeMap(); });
  }
  capWord = o.reveal || (o.intro ? "PRO" : null);
  if (unseen()) { state.data.seen = game.count(); save(); }
  mapEl.innerHTML = sheetHtml(); paintSheet();
  requestAnimationFrame(() => mapEl.classList.add("on")); document.body.classList.add("unc-open");
  const board = mapEl.querySelector(".board");
  if (mapApi) { mapApi.destroy(); mapApi = null; }
  mapBusy = (async () => {
    const { mountMap3d } = await import("./map3d.js");
    const hold = o.reveal && !o.intro ? o.reveal : null;       // show the board without the new word first, then reveal it
    let shown = !hold;
    const api = await mountMap3d(board, { has: (w) => !!state.words[w] && (shown || w !== hold) });
    mapApi = api;
    if (o.intro) { shown = true; api.intro(); }
    else if (hold) setTimeout(() => { shown = true; api.reveal(hold); }, 700);
    if (game.stories() === 6) setTimeout(() => api.letGo(), o.reveal ? 2600 : 600);
  })().catch((e) => { console.warn("map", e); board.innerHTML = `<p style="padding:40px;text-align:center;font:italic 18px 'EB Garamond',serif;color:#5e5244">${t(U.noMap)}</p>`; });
  mapEl.querySelector("[data-a=close]").focus({ preventScroll: true });
}
function closeMap() { mapEl.classList.remove("on"); document.body.classList.remove("unc-open"); setTimeout(() => { if (!mapEl.classList.contains("on") && mapApi) { mapApi.destroy(); mapApi = null; } }, 800); }
// a page's own way into the map: fade to gold, then open it (the Walk Down uses this after the jump)
export function throughGold(o = {}) {
  mount();
  const f = document.createElement("div"); f.className = "unc-flash"; document.body.append(f);
  requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add("on")));
  setTimeout(() => { showMap(o); f.classList.remove("on"); setTimeout(() => f.remove(), 700); }, 650);
}

const U = {
  back: { en: "Back to the gate", de: "Zurück zum Tor", hu: "Vissza a kapuhoz", ru: "Назад к воротам", zh: "回到大门", la: "Ad portam" },
  map: { en: "The map", de: "Die Karte", hu: "A térkép", ru: "Карта", zh: "地图", la: "Tabula" },
  close: { en: "Close", de: "Schließen", hu: "Bezárás", ru: "Закрыть", zh: "关闭", la: "Claude" },
  on: { en: "Go on", de: "Weiter", hu: "Tovább", ru: "Дальше", zh: "继续", la: "Perge" },
  gold: { en: "Gold", de: "Gold", hu: "Arany", ru: "Золото", zh: "金", la: "Aurum" },
  none: { en: "Six stories, six words. The seventh you guess at the gate.", de: "Sechs Geschichten, sechs Worte. Das siebte errätst du am Tor.", zh: "六个故事，六个词。第七个在大门前猜。", la: "Sex fabulae, sex verba. Septimum ad portam divinabis." },
  pro: { en: "You accepted that you start at the bottom. The only way is up.", de: "Du hast angenommen, dass du unten anfängst. Der einzige Weg ist nach oben.", zh: "你接受了自己从最底下开始。唯一的路是向上。", la: "Accepisti te ab imo incipere. Sola via sursum est." },
  left: {
    en: (n) => n ? `A word for the gate. ${n === 1 ? "One more story" : `${n} more stories`} to go, in any direction.` : "",
    de: (n) => n ? `Ein Wort für das Tor. ${n === 1 ? "Noch eine Geschichte" : `Noch ${n} Geschichten`}, in jede Richtung.` : "",
    zh: (n) => n ? `一个通往大门的词。还剩 ${n} 个故事，往哪个方向走都行。` : "",
    la: (n) => n ? `Verbum portae. ${n === 1 ? "Una fabula restat" : `${n} fabulae restant`}, quamlibet in partem.` : "",
  },
  sixTitle: { en: "Six words", de: "Sechs Worte", zh: "六个词", la: "Sex verba" },
  six: { en: "One is missing. Do you think you can guess the password now?", de: "Eines fehlt. Glaubst du, du kannst das Passwort jetzt erraten?", zh: "还缺一个。你觉得现在能猜出密码了吗？", la: "Unum deest. Putasne te nunc tesseram divinare posse?" },
  toGate: { en: "Back to the gate", de: "Zurück zum Tor", zh: "回到大门", la: "Ad portam" },
  stay: { en: "Not yet", de: "Noch nicht", zh: "还没", la: "Nondum" },
  noMap: { en: "The map would not unroll just now.", de: "Die Karte wollte sich gerade nicht entrollen.", zh: "地图此刻展不开。", la: "Tabula nunc non explicatur." },
  save: { en: "Your save", de: "Dein Spielstand", hu: "A mentésed", ru: "Твоё сохранение", zh: "你的存档", la: "Tua memoria" },
  saveText: { en: "Write these five letters down. They carry your words and gold to another device.", de: "Schreib dir diese fünf Buchstaben auf. Sie tragen deine Worte und dein Gold auf ein anderes Gerät.", zh: "记下这五个字母。它们会把你的词和金子带到另一台设备上。", la: "Has quinque litteras scribe. Verba et aurum tuum in aliud instrumentum ferunt." },
  restore: { en: "Restore", de: "Laden", hu: "Betöltés", ru: "Загрузить", zh: "恢复", la: "Restitue" },
  restored: { en: "Restored.", de: "Geladen.", hu: "Betöltve.", ru: "Загружено.", zh: "已恢复。", la: "Restitutum." },
  bad: { en: "Those letters don't open anything.", de: "Diese Buchstaben öffnen nichts.", hu: "Ezek a betűk semmit sem nyitnak.", ru: "Эти буквы ничего не открывают.", zh: "这些字母打不开任何东西。", la: "Hae litterae nihil aperiunt." },
  forget: { en: "Forget everything", de: "Alles vergessen", hu: "Mindent elfelejteni", ru: "Забыть всё", zh: "忘记一切", la: "Omnia oblivisci" },
  really: { en: "Really? Click again", de: "Wirklich? Nochmal klicken", hu: "Biztos? Kattints újra", ru: "Точно? Нажми ещё раз", zh: "确定？再点一次", la: "Vere? Iterum preme" },
};

if (document.readyState === "loading") addEventListener("DOMContentLoaded", mount); else mount();
