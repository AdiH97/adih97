// Genera el «bicho del día» (assets/bicho.svg) y actualiza su nombre en el README.
// Misma fábrica que en la web. La semilla sale de la fecha (UTC), así que cada día toca uno distinto.
// Uso: node scripts/bicho.mjs [AAAA-MM-DD]
import { readFileSync, writeFileSync } from 'node:fs';

const INK = '#0E1014', GRAPHITE = '#1A1D24', LINE = '#2A2E37';
const BODY = ['#C8F135', '#8B7BFF', '#4DD7FF', '#FF8A4C', '#F1F1EC', '#FF6FAE'];
const SYL = ['zor', 'bli', 'ka', 'mo', 'tri', 'pix', 'gle', 'nu', 'vex', 'lo', 'ra', 'dun', 'qui', 'bo', 'zz', 'fen', 'ko', 'mil'];

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function makeBug(seed) {
  const r = rng(seed);
  const main = BODY[r() * BODY.length | 0];
  let alt = BODY[r() * BODY.length | 0]; if (alt === main) alt = INK;
  const g = Array.from({ length: 12 }, () => new Array(12).fill(null));
  for (let y = 0; y < 12; y++) for (let x = 0; x < 6; x++) {
    const inner = x >= 3, mid = y >= 2 && y <= 9;
    let p = 0.24 + (inner ? 0.34 : 0) + (mid ? 0.2 : -0.14) - (x === 0 ? 0.12 : 0);
    if (x >= 4 && y >= 3 && y <= 8) p = 0.95;
    if (r() < p) { const c = r() < 0.18 ? alt : main; g[y][x] = c; g[y][11 - x] = c; }
  }
  const ey = 3 + (r() * 3 | 0), ex = 3 + (r() * 2 | 0);
  for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
    const yy = ey + dy, xx = ex + dx;
    if (yy >= 0 && yy < 12 && xx >= 0 && xx < 6 && !g[yy][xx]) { g[yy][xx] = main; g[yy][11 - xx] = main; }
  }
  for (let pass = 0; pass < 2; pass++) for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    if (!g[y][x]) continue;
    const n = (y > 0 && g[y - 1][x] ? 1 : 0) + (y < 11 && g[y + 1][x] ? 1 : 0) + (x > 0 && g[y][x - 1] ? 1 : 0) + (x < 11 && g[y][x + 1] ? 1 : 0);
    if (n === 0) g[y][x] = null;
  }
  g[ey][ex] = '#FFFFFF'; g[ey][11 - ex] = '#FFFFFF';
  g[ey + 1][ex] = INK; g[ey + 1][11 - ex] = INK;
  const n = 2 + (r() * 2 | 0); let name = '';
  for (let i = 0; i < n; i++) name += SYL[r() * SYL.length | 0];
  return { grid: g, name: name[0].toUpperCase() + name.slice(1) };
}

const day = process.argv[2] || new Date().toISOString().slice(0, 10);
const seed = hash('bicho:' + day);
const bug = makeBug(seed);

// Dos fotogramas (rebote), como en la web. Se detiene si el lector prefiere menos movimiento.
const U = 16, OFF = 16;
const frame = (bob) => {
  let out = '';
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    const c = bug.grid[y][x]; if (!c) continue;
    out += `<rect x="${OFF + x * U}" y="${OFF + (y + (bob && y < 10 ? 1 : 0)) * U}" width="${U}" height="${U}" fill="${c}"/>`;
  }
  return out;
};
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 224" width="224" height="224" role="img" aria-label="Bicho del día: ${bug.name}">
<style>.f{animation:b .84s steps(1,end) infinite}.f1{animation-delay:-.42s}@keyframes b{0%{opacity:1}50%{opacity:0}}@media (prefers-reduced-motion: reduce){.f{animation:none}.f1{opacity:0}}</style>
<rect width="224" height="224" rx="20" fill="${INK}" stroke="${LINE}" stroke-width="2"/>
<g shape-rendering="crispEdges"><g class="f f0">${frame(0)}</g><g class="f f1">${frame(1)}</g></g>
</svg>
`;
writeFileSync('assets/bicho.svg', svg);

const readme = readFileSync('README.md', 'utf8');
const line = `<!--bicho:inicio-->**${bug.name}** · semilla \`#${seed}\` · ${day}<!--bicho:fin-->`;
writeFileSync('README.md', readme.replace(/<!--bicho:inicio-->[\s\S]*?<!--bicho:fin-->/, line));
console.log(`${day}: ${bug.name} (#${seed})`);
