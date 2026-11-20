// The Uncounted: the game across all Eros pages.
// One save in the browser, seven words to earn, a short code in Greek letters to carry it to another device.
//   import { game } from "/game/uncounted.js";
//   game.earn("AMORES"); game.has("PRO"); game.set("gold", 12); game.get("name");

import { t, onLang } from "./lang.js";

export const WORDS = ["EROS", "GRATIA", "AMORES", "ET", "SCIENTIA", "PRO", "DEVOTIS"];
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
  earn(w) {
    if (!WORDS.includes(w) || state.words[w]) return false;
    state.started = true; state.words[w] = true; save(); announce(w); return true;
  },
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

// --- the corner: the words you hold ------------------------------------------------------------
const css = `
.unc { position: fixed; left: max(14px, env(safe-area-inset-left)); bottom: max(12px, env(safe-area-inset-bottom)); z-index: 50;
  font: 500 10px/1 Cinzel, "Times New Roman", serif; letter-spacing: .22em; color: #C9B47E; }
.unc > button { all: unset; cursor: pointer; display: flex; gap: 7px; align-items: center; padding: 8px 10px; border-radius: 2px;
  background: rgba(12,9,8,.55); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.unc > button:focus-visible { outline: 1px solid #C9B47E; }
.unc .w { opacity: .9; } .unc .w.off { opacity: .5; letter-spacing: .1em; }
.unc .panel { position: absolute; left: 0; bottom: calc(100% + 8px); width: min(320px, calc(100vw - 28px)); padding: 18px 18px 16px; display: none;
  background: rgba(16,12,10,.96); border: 1px solid rgba(201,180,126,.35); color: #E8DCC8; letter-spacing: .08em; box-shadow: 0 20px 40px rgba(0,0,0,.5); }
.unc.open .panel { display: block; }
.unc h3 { margin: 0 0 4px; font: 600 12px/1.3 Cinzel, serif; letter-spacing: .3em; color: #C9B47E; }
.unc p { margin: 0 0 12px; font: italic 400 15px/1.35 "EB Garamond", Georgia, serif; letter-spacing: 0; color: #b9ab95; }
.unc .slots { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px; margin: 10px 0 14px; font-size: 11px; }
.unc .slots span.off { color: #85775f; }
.unc .code { font: 600 22px/1 Cinzel, serif; letter-spacing: .3em; color: #E8DCC8; margin: 2px 0 12px; user-select: all; -webkit-user-select: all; }
.unc .row { display: flex; gap: 6px; }
.unc input { flex: 1; min-width: 0; background: transparent; border: 0; border-bottom: 1px solid rgba(201,180,126,.4); color: #E8DCC8;
  font: 600 16px/1.4 Cinzel, serif; letter-spacing: .25em; padding: 4px 2px; outline: none; text-transform: uppercase; }
.unc .panel button { all: unset; cursor: pointer; font: 500 10px/1 Cinzel, serif; letter-spacing: .25em; color: #C9B47E; padding: 8px 6px; }
.unc .panel button:hover, .unc .panel button:focus-visible { color: #E8DCC8; }
.unc .msg { min-height: 16px; margin: 8px 0 0; font-size: 13px; }
.unc .forget { margin-top: 10px; color: #6f6352 !important; }
.unc-toast { position: fixed; left: 50%; top: 22%; transform: translate(-50%, 10px); z-index: 60; pointer-events: none; text-align: center; opacity: 0;
  transition: opacity 1.2s, transform 1.2s; color: #C9B47E; text-shadow: 0 0 24px #000, 0 0 8px #000; }
.unc-toast.on { opacity: 1; transform: translate(-50%, 0); }
.unc-toast b { display: block; font: 600 clamp(30px, 6vw, 56px)/1 Cinzel, serif; letter-spacing: .2em; }
.unc-toast small { display: block; margin-top: 10px; font: italic 400 17px/1.3 "EB Garamond", serif; color: #d8cbb2; letter-spacing: 0; }
@media (prefers-reduced-motion: reduce) { .unc-toast { transition: opacity .3s; transform: translate(-50%, 0); } }
`;
let root;
function mount() {
  if (root || !document.body) return;
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  root = document.createElement("div"); root.className = "unc"; root.hidden = true;
  root.innerHTML = `<button type="button" aria-expanded="false" aria-label="Your words"></button>
    <div class="panel" role="dialog" aria-label="Your words">
      <h3 data-u="title"></h3><p data-u="intro"></p>
      <div class="slots"></div>
      <h3 data-u="save"></h3><p data-u="saveText"></p>
      <div class="code"></div>
      <div class="row"><input maxlength="7" placeholder="ΑΒΓΔΕ" aria-label="Save letters" autocomplete="off" spellcheck="false"><button type="button" data-a="load" data-u="restore"></button></div>
      <p class="msg" aria-live="polite"></p>
      <button type="button" class="forget" data-a="forget" data-u="forget"></button>
    </div>`;
  document.body.append(root);
  const btn = root.querySelector(":scope > button");
  btn.addEventListener("click", () => { const o = root.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") root.classList.remove("open"); });
  document.addEventListener("pointerdown", (e) => { if (!root.contains(e.target)) root.classList.remove("open"); });
  const msg = root.querySelector(".msg"), inp = root.querySelector("input");
  root.querySelector('[data-a="load"]').addEventListener("click", () => {
    msg.textContent = game.restore(inp.value) ? t(U.restored) : t(U.bad);
  });
  inp.addEventListener("keydown", (e) => { if (e.key === "Enter") root.querySelector('[data-a="load"]').click(); });
  let sure = false;
  root.querySelector('[data-a="forget"]').addEventListener("click", (e) => {
    if (!sure) { sure = true; e.target.textContent = t(U.really); setTimeout(() => { sure = false; e.target.textContent = t(U.forget); }, 3000); return; }
    game.forget(); msg.textContent = t(U.forgotten); root.classList.remove("open");
  });
  render();
}
function render() {
  if (!root) return;
  for (const el of root.querySelectorAll("[data-u]")) el.textContent = t(U[el.dataset.u]);
  root.querySelector(":scope > button").setAttribute("aria-label", t(U.words));
  root.hidden = !state.started;
  root.querySelector(":scope > button").innerHTML = WORDS.map((w) => state.words[w] ? `<span class="w">${w}</span>` : `<span class="w off">${"·".repeat(Math.min(w.length, 4))}</span>`).join("");
  root.querySelector(".slots").innerHTML = WORDS.map((w) => `<span class="${state.words[w] ? "" : "off"}">${state.words[w] ? w : "· · ·"}</span>`).join("") + `<span>${t(U.gold)} ${state.gold}</span>`;
  root.querySelector(".code").textContent = toCode();
}
listeners.add(render);
onLang(render);

const U = {
  title: { en: "The Uncounted", de: "Die Ungezählten", hu: "A megszámlálatlanok", ru: "Несчётные", zh: "未被计数者", la: "Innumerati" },
  intro: { en: "Seven words open the gate. You find them in the faculties.", de: "Sieben Worte öffnen das Tor. Du findest sie in den Fakultäten.", hu: "Hét szó nyitja a kaput. A karokon találod meg őket.", ru: "Семь слов открывают ворота. Ты найдёшь их на факультетах.", zh: "七个词打开大门。你会在各个学院里找到它们。", la: "Septem verba portam aperiunt. In facultatibus ea invenies." },
  save: { en: "Your save", de: "Dein Spielstand", hu: "A mentésed", ru: "Твоё сохранение", zh: "你的存档", la: "Tua memoria" },
  saveText: { en: "Write these five letters down. They carry your words to another device.", de: "Schreib dir diese fünf Buchstaben auf. Sie tragen deine Worte auf ein anderes Gerät.", hu: "Írd fel ezt az öt betűt. Átviszik a szavaidat egy másik eszközre.", ru: "Запиши эти пять букв. Они перенесут твои слова на другое устройство.", zh: "记下这五个字母。它们会把你的词带到另一台设备上。", la: "Has quinque litteras scribe. Verba tua in aliud instrumentum ferunt." },
  restore: { en: "Restore", de: "Laden", hu: "Betöltés", ru: "Загрузить", zh: "恢复", la: "Restitue" },
  restored: { en: "Restored.", de: "Geladen.", hu: "Betöltve.", ru: "Загружено.", zh: "已恢复。", la: "Restitutum." },
  bad: { en: "Those letters don't open anything.", de: "Diese Buchstaben öffnen nichts.", hu: "Ezek a betűk semmit sem nyitnak.", ru: "Эти буквы ничего не открывают.", zh: "这些字母打不开任何东西。", la: "Hae litterae nihil aperiunt." },
  forget: { en: "Forget everything", de: "Alles vergessen", hu: "Mindent elfelejteni", ru: "Забыть всё", zh: "忘记一切", la: "Omnia oblivisci" },
  really: { en: "Really? Click again", de: "Wirklich? Nochmal klicken", hu: "Biztos? Kattints újra", ru: "Точно? Нажми ещё раз", zh: "确定？再点一次", la: "Vere? Iterum preme" },
  forgotten: { en: "Forgotten.", de: "Vergessen.", hu: "Elfelejtve.", ru: "Забыто.", zh: "已忘记。", la: "Oblitum." },
  words: { en: "Your words", de: "Deine Worte", hu: "A szavaid", ru: "Твои слова", zh: "你的词", la: "Verba tua" },
  gold: { en: "GOLD", de: "GOLD", hu: "ARANY", ru: "ЗОЛОТО", zh: "金", la: "AURUM" },
  left: {
    en: (n) => `A word for the gate. ${n === 1 ? "One more" : `${n} more`} to find.`,
    de: (n) => `Ein Wort für das Tor. ${n === 1 ? "Noch eins" : `Noch ${n}`} zu finden.`,
    hu: (n) => `Egy szó a kapuhoz. Még ${n} van hátra.`,
    ru: (n) => `Слово для ворот. Осталось найти ещё ${n}.`,
    zh: (n) => `一个通往大门的词。还剩 ${n} 个。`,
    la: (n) => `Verbum portae. ${n === 1 ? "Unum adhuc inveniendum." : `${n} adhuc invenienda.`}`,
  },
  all: { en: "Seven words. Go back to the gate.", de: "Sieben Worte. Geh zurück zum Tor.", hu: "Hét szó. Menj vissza a kapuhoz.", ru: "Семь слов. Вернись к воротам.", zh: "七个词。回到大门去。", la: "Septem verba. Ad portam redi." },
};

function announce(w) {
  const tr = t;
  const t = document.createElement("div"); t.className = "unc-toast"; t.setAttribute("role", "status");
  const left = WORDS.length - game.count();
  t.innerHTML = `<b>${w}</b><small>${left ? tr(U.left)(left) : tr(U.all)}</small>`;
  document.body.append(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("on")));
  setTimeout(() => t.classList.remove("on"), 3600);
  setTimeout(() => t.remove(), 5000);
}

if (document.readyState === "loading") addEventListener("DOMContentLoaded", mount); else mount();
