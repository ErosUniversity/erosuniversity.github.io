// The map of The Uncounted: Kekulé's dream. A snake biting its own tail around a ring of six story points.
// Each C is a page; it turns gold when its word is earned. With all six, back at the gate, the snake lets go of its tail: EROS.
//   drawMap({ has: (w) => bool, open: 0..1 }) -> SVG string

const PAPER = "#efe5d0", INK = "#201a16", SOFT = "#8a7d6a", GOLD = "#c19a45", GOLD_D = "#8c6a24";
export const POINTS = [
  // angle (deg, 0 = right, 90 = down), word, page, link. The snake's head (the gate) is at the top, so The Walk Down sits right under it
  { a: 270, word: "PRO",      name: ["The Walk Down"],              href: "/wu-shi/walk/" },
  { a: 210, word: "GRATIA",   name: ["Дедъ Лада"],                  href: "/ded-lada/" },
  { a: 150, word: "SCIENTIA", name: ["Zehn Sätze"],                 href: "/10rules/" },
  { a: 90,  word: "AMORES",   name: ["Pronoia"],                    href: "/pronoia/" },
  { a: 30,  word: "DEVOTIS",  name: ["WHO THE FUCK", "ARE YOU?"],   href: "/who-the-fuck-are-you/" },
  { a: 330, word: "ET",       name: ["Zwischen", "zwei Himmeln"],   href: "/zwischen-zwei-himmeln/" },
];
// Kekulé's alternating bonds: doubles between these neighbours
const DOUBLE = new Set(["270-330", "150-210", "30-90"]);

const C = 500, R = 420;
let HEX = 200;
const rad = (d) => (d * Math.PI) / 180;
const at = (d, r) => [C + r * Math.cos(rad(d)), C + r * Math.sin(rad(d))];
const f = (n) => n.toFixed(1);
function arc(a0, a1, r) {
  const [x0, y0] = at(a0, r), [x1, y1] = at(a1, r), big = a1 - a0 > 180 ? 1 : 0;
  return `M${f(x0)},${f(y0)} A${r},${r} 0 ${big} 1 ${f(x1)},${f(y1)}`;
}

function snake(open) {
  // the body runs clockwise from the neck (just left of the bottom) all the way round to the tail
  const neck = 99, tail = 448 - open * 40;        // open: the tail slips out and back
  const body = `<path d="${arc(neck, tail - 29, R)}" stroke="${INK}" stroke-width="50" fill="none"/>
    <path d="${arc(neck, tail - 29, R)}" stroke="${PAPER}" stroke-width="38" fill="none"/>
    <path d="${arc(neck, tail - 29, R)}" stroke="${INK}" stroke-width="2" fill="none" opacity=".5"/>`;
  // the tail tapers to a point
  const tp = [], tq = [], a0 = tail - 33;
  for (let k = 0; k <= 24; k++) { const u = k / 24, a = a0 + 33 * u, w = 22 * (1 - u) + 2 * u; tp.push(at(a, R + w)); tq.unshift(at(a, R - w)); }
  const pl = (ps) => ps.map(([x, y]) => f(x) + "," + f(y)).join(" L");
  const tip = `<path d="M${pl([...tp, ...tq])} Z" fill="${PAPER}"/><path d="M${pl(tp)} L${pl(tq)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  // the head: at the bottom, pointing right, the jaws around the tail; open, they part and the head lifts away
  const [hx, hy] = at(neck - 1, R), lift = 0, jaw = open * 13;
  const head = `<g transform="translate(${f(hx)},${f(hy + lift)}) rotate(${f(-open * 4)}) scale(1.5)">
      ${open > 0 ? `<path d="M-30,2 L${f(-30 + 142 * Math.cos(rad(-jaw)))},${f(2 + 142 * Math.sin(rad(-jaw)))} L${f(-30 + 140 * Math.cos(rad(jaw)))},${f(2 + 140 * Math.sin(rad(jaw)))} Z" fill="${INK}"/>` : ""}
      <g transform="rotate(${-jaw} -30 2)"><path d="M-62,2 L-62,-24 C-20,-34 50,-38 96,-20 C116,-12 118,-2 110,2 Z" fill="${PAPER}"/><path d="M-62,-24 C-20,-34 50,-38 96,-20 C116,-12 118,-2 110,2 L20,2" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M30,-16 C40,-25 56,-24 62,-15 C54,-9 40,-9 30,-16 Z" fill="${INK}"/><circle cx="102" cy="-11" r="2.6" fill="${INK}"/>
        <path d="M-30,-10 C0,-16 20,-17 34,-15" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".55"/></g>
      <g transform="rotate(${jaw} -30 2)"><path d="M-62,2 L-62,24 C-20,32 50,32 92,16 C106,10 110,6 110,2 Z" fill="${PAPER}"/><path d="M-62,24 C-20,32 50,32 92,16 C106,10 110,6 110,2" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/></g>
    </g>`;
  return body + tip + head;
}

export function drawMap({ has = () => false, open = 0, snake: withSnake = true, paper = true, hex = 200 } = {}) {
  HEX = hex;
  const pts = POINTS.map((p) => ({ ...p, xy: at(p.a, HEX), done: has(p.word) }));
  let bonds = "", nodes = "", labels = "";
  for (let i = 0; i < 6; i++) {
    const p = pts[i], q = pts[(i + 1) % 6];
    const key = [p.a, q.a].sort((a, b) => a - b).join("-");
    const both = p.done && q.done, col = both ? GOLD : INK, w = both ? 7 : 5;
    // shorten so bonds stop at the circles
    const dx = q.xy[0] - p.xy[0], dy = q.xy[1] - p.xy[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, s = 62;
    const x0 = p.xy[0] + ux * s, y0 = p.xy[1] + uy * s, x1 = q.xy[0] - ux * s, y1 = q.xy[1] - uy * s;
    bonds += `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (DOUBLE.has(key)) {   // the second line sits on the inside
      const nx = -uy, ny = ux, side = (C - (x0 + x1) / 2) * nx + (C - (y0 + y1) / 2) * ny > 0 ? 1 : -1, o = 16 * side;
      bonds += `<line x1="${f(x0 + ux * 14 + nx * o)}" y1="${f(y0 + uy * 14 + ny * o)}" x2="${f(x1 - ux * 14 + nx * o)}" y2="${f(y1 - uy * 14 + ny * o)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    }
  }
  for (const p of pts) {
    const [x, y] = p.xy;
    nodes += `<a href="${p.href}"><circle cx="${f(x)}" cy="${f(y)}" r="50" fill="${p.done ? GOLD : PAPER}" stroke="${p.done ? GOLD_D : INK}" stroke-width="5"/>
      ${p.done
        ? `<text x="${f(x)}" y="${f(y + 6)}" text-anchor="middle" font-family="Cinzel, serif" font-weight="600" font-size="${p.word.length > 6 ? 15 : 19}" letter-spacing="1.5" fill="${INK}">${p.word}</text>`
        : `<text x="${f(x)}" y="${f(y + 17)}" text-anchor="middle" font-family="EB Garamond, serif" font-size="50" fill="${INK}">C</text>`}</a>`;
    // the hydrogen: a short bond outward and the page's name where the H would be
    const [sx, sy] = at(p.a, HEX + 58), [ex, ey] = at(p.a, HEX + 74), [tx, ty] = at(p.a, HEX + (Math.abs(Math.sin(rad(p.a))) > .9 ? 116 : 108));
    labels += `<line x1="${f(sx)}" y1="${f(sy)}" x2="${f(ex)}" y2="${f(ey)}" stroke="${p.done ? GOLD : INK}" stroke-width="4" stroke-linecap="round"/>`;
    const lh = 22, y0 = ty - ((p.name.length - 1) * lh) / 2 + 8;
    labels += `<text text-anchor="middle" font-family="EB Garamond, serif" font-style="italic" font-size="22" fill="${p.done ? INK : "#5e5244"}" stroke="${PAPER}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${p.name.map((n, i) => `<tspan x="${f(tx)}" y="${f(y0 + i * lh)}">${n}</tspan>`).join("")}</text>`;
  }
  const eros = open > 0
    ? `<text x="${C}" y="${C + 22}" text-anchor="middle" font-family="Cinzel, serif" font-weight="600" font-size="64" letter-spacing="10" fill="${GOLD}" opacity="${open}">EROS</text>`
    : "";
  return `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Map of the Uncounted">
    ${paper ? `<rect width="1000" height="1000" fill="${PAPER}"/>` : ""}
    ${withSnake ? snake(open) : ""}${bonds}${labels}${nodes}${eros}
  </svg>`;
}
