// One language choice for every Eros page.
//   import { setup, t, lang, onLang } from "/game/lang.js";
//   setup({ langs: ["de", "en", "hu", "ru"], original: "de" });
// Static text: write one block per language and mark it, <p data-l="de">…</p><p data-l="en">…</p>.
// Only the block for the current language shows. Strings in scripts: t({ de: "…", en: "…" }).
// The choice is remembered across pages; a page that lacks it falls back to the browser's languages.

export const NAMES = { en: "English", de: "Deutsch", hu: "Magyar", ru: "Русский", zh: "中文", la: "Latina" };
export const SHORT = { en: "EN", de: "DE", hu: "HU", ru: "RU", zh: "中文", la: "LA" };
const KEY = "eros.lang";
const listeners = new Set();
let langs = ["en"], current = "en", original = "en", titles = null;

const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
function choose() {
  const q = new URLSearchParams(location.search).get("lang");
  const nav = (navigator.languages || [navigator.language || "en"]).map((l) => String(l).slice(0, 2).toLowerCase());
  for (const l of [q, stored(), ...nav, "en", original]) if (l && langs.includes(l)) return l;
  return langs[0];
}

export const lang = () => current;
export function t(o) {
  if (o == null || typeof o !== "object") return o;
  return o[current] ?? o.en ?? o[original] ?? Object.values(o)[0];
}
export function onLang(f) { listeners.add(f); return () => listeners.delete(f); }

export function setLang(l, remember = true) {
  if (!langs.includes(l)) return;
  current = l;
  if (remember) try { localStorage.setItem(KEY, l); } catch {}
  document.documentElement.lang = l;
  for (const el of document.querySelectorAll("[data-l]")) el.hidden = el.dataset.l !== l;
  for (const el of document.querySelectorAll("[data-lt]")) {           // attributes: data-lt='{"aria-label":{"de":"…","en":"…"}}'
    try { const m = JSON.parse(el.dataset.lt); for (const a in m) el.setAttribute(a, t(m[a])); } catch {}
  }
  if (titles) document.title = t(titles);
  render();
  for (const f of listeners) f(l);
}

// --- the switch: one small word top right, opens the list -----------------------------------------
const css = `
[data-l][hidden] { display: none !important; }
.lang-sw { position: fixed; top: max(14px, env(safe-area-inset-top)); right: max(14px, env(safe-area-inset-right)); z-index: 55;
  font: 500 10px/1 Cinzel, "Times New Roman", serif; letter-spacing: .24em; }
.lang-sw.inline { position: relative; top: auto; right: auto; }
.lang-sw > button { all: unset; cursor: pointer; display: block; padding: 8px 10px; color: var(--lang-ink, #b9ab95); border-radius: 2px;
  background: var(--lang-bg, rgba(12,9,8,.45)); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.lang-sw > button:hover, .lang-sw > button:focus-visible { color: var(--lang-on, #E8DCC8); }
.lang-sw ul { position: absolute; right: 0; top: calc(100% + 6px); margin: 0; padding: 6px 0; list-style: none; display: none; min-width: 130px;
  background: rgba(16,12,10,.96); border: 1px solid rgba(201,180,126,.3); box-shadow: 0 14px 30px rgba(0,0,0,.45); }
.lang-sw.open ul { display: block; }
.lang-sw li button { all: unset; cursor: pointer; display: block; width: 100%; box-sizing: border-box; padding: 9px 16px; color: #b9ab95;
  font: 500 15px/1.2 "EB Garamond", Georgia, serif; letter-spacing: .02em; text-align: left; }
.lang-sw li button:hover, .lang-sw li button:focus-visible { color: #E8DCC8; background: rgba(201,180,126,.08); }
.lang-sw li button[aria-current="true"] { color: #C9B47E; }
`;
let root;
function render() {
  if (!root) return;
  root.querySelector(":scope > button").textContent = SHORT[current] || current.toUpperCase();
  root.querySelector(":scope > button").setAttribute("aria-label", `Language: ${NAMES[current] || current}`);
  for (const b of root.querySelectorAll("li button")) b.setAttribute("aria-current", String(b.dataset.pick === current));
}
function mount(into) {
  const st = document.createElement("style"); st.textContent = css; document.head.append(st);
  if (langs.length < 2) return;
  root = document.createElement("nav"); root.className = "lang-sw" + (into ? " inline" : ""); root.setAttribute("aria-label", "Language");
  root.innerHTML = `<button type="button" aria-haspopup="true" aria-expanded="false"></button><ul>${langs.map((l) =>
    `<li><button type="button" data-pick="${l}" lang="${l}">${NAMES[l] || l}</button></li>`).join("")}</ul>`;
  (into || document.body).append(root);
  const btn = root.querySelector(":scope > button");
  btn.addEventListener("click", () => { const o = root.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o)); });
  root.addEventListener("click", (e) => {
    const b = e.target.closest("li button"); if (!b) return;
    setLang(b.dataset.pick); root.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus();
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape") root.classList.remove("open"); });
  document.addEventListener("pointerdown", (e) => { if (!root.contains(e.target)) root.classList.remove("open"); });
}

export function setup(opts = {}) {
  langs = opts.langs || ["en"]; original = opts.original || langs[0]; titles = opts.titles || null;
  current = choose();
  const go = () => { if (opts.switch !== false) mount(opts.into ? document.querySelector(opts.into) : null); else { const st = document.createElement("style"); st.textContent = "[data-l][hidden]{display:none!important}"; document.head.append(st); } setLang(current, false); };
  addEventListener("storage", (e) => { if (e.key === KEY && e.newValue && langs.includes(e.newValue) && e.newValue !== current) setLang(e.newValue, false); });
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
  return current;
}
