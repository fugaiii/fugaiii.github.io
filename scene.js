'use strict';
/* The night lookout, drawn in text: one grid of characters, one <pre> per colour. */
(() => {
const art = document.querySelector('.art');
const COLOURS = {
  star: '#6d8296', bright: '#dbe4e6', halo: '#4d5a63', moon: '#e3e8ea', rim: '#b4c0c8', crater: '#b9b3a0', sea: '#71828f', sea2: '#93a3ae', shade: '#46525c',
  far: '#2b4456', far2: '#39586a', pine: '#2f5f5e', pine2: '#4b8478', house: '#8a7566', roof: '#6f86a0', lit: '#ffd06b',
  bark: '#7d6358', bloom: '#8e4f69', bloom2: '#cf7f9b', bloom3: '#f6bfcf', path: '#6e6a5c', earth: '#54493f', stone: '#7d7568', grass: '#4d7f63', grass2: '#83b27c', flower: '#f2d98a',
};
const pres = Object.fromEntries(Object.entries(COLOURS).map(([k, c]) => { const p = document.createElement('pre'); p.style.color = c; art.append(p); return [k, p]; }));
const HOUSE = String.raw`
        _
   ____| |__
  /~~~~~~~~~\
 /~~~~~~~~~~~\
/_____________\
 |~##~~_~~##~|
 |~##~| |~##~|
 |____|_|____| `.slice(1).split('\n');

const EARTH = 4;   // rows below the grass, as tall as the footer
let W, H, cw, lh, grid, blades = [], gust = 0, petals = [], source = null;
const put = (x, y, c, l) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = c === null ? null : [c, l]; };
const h01 = (a, b = 0) => { let h = Math.imul(a ^ 0x9e3779b9, 2654435761) ^ Math.imul(b + 77, 2246822519); h ^= h >>> 15; h = Math.imul(h, 3266489917); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const wave = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h01(i, s) * (1 - u) + h01(i + 1, s) * u; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

// today's real moon: 0 new, .5 full
const phase = () => (((Date.now() / 864e5 - 10962.76) / 29.530589) % 1 + 1) % 1;

const SEAS = [[-.3, -.42, .38, .32], [.18, -.36, .25, .22], [.42, -.08, .32, .24], [-.62, -.02, .3, .5], [-.22, .34, .32, .24], [-.52, .42, .17, .17], [.62, .2, .17, .24], [.72, -.34, .13, .12]];
const blur = (x, y, s) => { const i = Math.floor(y), f = y - i, u = f * f * (3 - 2 * f); return wave(x + 50, s * 97 + i) * (1 - u) + wave(x + 50, s * 97 + i + 1) * u; };
function moon(cx, cy, R) {
  window.moonAt = cx * cw;   // Clawd looks at it
  const a = lh / cw, p = phase(), k = Math.cos(p * 2 * Math.PI);
  for (let y = -R * 2.4; y <= R * 2.4; y++) for (let x = -R * 2.4 * a; x <= R * 2.4 * a; x++) {
    const X = Math.round(cx + x), Y = Math.round(cy + y), dx = (X - cx) / a / R, dy = (Y - cy) / R, d = Math.hypot(dx, dy);
    if (d > 1.04) { if (BAYER[(Y & 3) << 2 | X & 3] < (2.3 - d) * .42) put(X, Y, '.', 'halo'); continue; }
    const edge = Math.sqrt(Math.max(0, 1 - dy * dy)), lit = p < .5 ? dx > k * edge - .02 : dx < -k * edge + .02;
    // the real seas, roughly where they are, with ragged edges: Imbrium, Serenitatis, Tranquillitatis, Procellarum, Nubium, Humorum, Fecunditatis, Crisium
    const u = dx + (blur(dx * 5, dy * 5, 1) - .5) * .3, v = dy + (blur(dx * 5, dy * 5, 2) - .5) * .3;
    const sea = Math.max(...SEAS.map(([a, b, w, h]) => 1 - Math.hypot((u - a) / w, (v - b) / h))) + (h01(X, Y) - .5) * .16;
    if (!lit) put(X, Y, sea > .1 ? ' ' : '.', 'shade');
    else if (sea > .3) put(X, Y, ':;'[+(h01(Y, X) < .4)], 'sea');
    else if (sea > .02) put(X, Y, '+='[+(h01(Y, X) < .5)], 'sea2');
    else put(X, Y, '#%&8'[Math.floor(h01(Y, X) * 4)], d > .86 ? 'rim' : 'moon');
  }
}

function cherry(x0, y0, h) {
  const a = lh / cw, limbs = [[-.62, .5, .15], [-.4, .66, .2], [-.14, .8, .2], [.14, .84, .19], [.4, .7, .2], [.58, .52, .15], [-.08, .6, .19], [.2, .56, .17]];
  const line = (ax, ay, bx, by, w0, w1) => { const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2) || 1;
    for (let i = 0; i <= n; i++) { const t = i / n, w = w0 + (w1 - w0) * t, X = ax + (bx - ax) * t, Y = ay + (by - ay) * t; for (let k = -w / 2; k <= w / 2; k++) put(X + k, Y, k < -w / 4 ? '(' : k > w / 4 ? ')' : '|/;|\\!'[Math.floor(h01(Math.round(X + k), Math.round(Y)) * 6)], 'bark'); } };
  const fork = [x0 - h * .05 * a, y0 - h * .34], w = h * .12;
  line(x0, y0, x0 + h * .03 * a, y0 - h * .16, w * 1.5, w); line(x0 + h * .03 * a, y0 - h * .16, ...fork, w, w * .8);
  for (const [dx, dy] of limbs) line(...fork, x0 + dx * h * a * .85, y0 - dy * h * .92, w * .5, 1);
  for (let y = Math.floor(y0 - h * 1.06); y < y0 - h * .3; y++) for (let x = Math.floor(x0 - h * a * .82); x < x0 + h * a * .8; x++) {
    let light = -1;
    limbs.forEach(([dx, dy, r], i) => { const u = (x - x0 - dx * h * a) / (r * h * a), v = (y - y0 + dy * h) / (r * h), d = u * u + v * v; if (d < .72 + wave(x / 2.4 + y * 1.7, i) * .5) light = Math.max(light, .5 - u * .22 - v * .42 + (h01(x, y) - .5) * .4); });
    if (light < 0 || h01(x, y + 999) < .06) continue;
    put(x, y, light < .34 ? '.:;,'[Math.floor(h01(y, x) * 4)] : light < .68 ? 'o%*c'[Math.floor(h01(y, x) * 4)] : '@&8%'[Math.floor(h01(y, x) * 4)], light < .34 ? 'bloom' : light < .68 ? 'bloom2' : 'bloom3');
  }
  source = { x: x0, y: y0 - h * .5, w: h * a * .7, h: h * .3, ground: y0 };
}

function pine(x, y, h) {
  put(x, y, '|', 'bark');
  for (let j = 0; j < h; j++) { const w = Math.floor((j % 3 + j * .75) * .8); for (let i = -w; i <= w; i++) put(x + i, y - h + j, i === -w && w ? '/' : i === w && w ? '\\' : w ? '^*;:'[Math.floor(h01(x + i, y + j) * 4)] : '^', i < 0 || !w ? 'pine2' : 'pine'); }
}

function draw() {
  const probe = document.createElement('span'); probe.textContent = '0'.repeat(100); pres.star.replaceChildren(probe);
  cw = probe.getBoundingClientRect().width / 100; lh = parseFloat(getComputedStyle(pres.star).lineHeight);
  const height = document.querySelector('.scene').offsetHeight; W = Math.ceil(document.documentElement.clientWidth / cw); H = Math.floor(height / lh);
  art.style.top = height - H * lh + 'px';
  grid = Array.from({ length: H }, () => Array(W).fill(null)); blades = [];
  const top = height - H * lh, wide = W > 145, floor = H - 1 - EARTH, ground = floor - 6, a = lh / cw;

  // stars, never behind the words
  const boxes = [...document.querySelectorAll('main img, h1, .bio, .find a, h2, .tabs, .panels')].map(e => e.getBoundingClientRect())
    .map(b => [b.left / cw - 2, (b.top + scrollY - top) / lh - 1, b.right / cw + 2, (b.bottom + scrollY - top) / lh + 1]);
  const free = (x, y) => !boxes.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
  for (let i = 0; i < W * H / 42; i++) { const x = Math.floor(h01(i, 1) * W), y = Math.floor(h01(i, 2) * H), k = h01(i, 3); if (free(x, y)) put(x, y, k < .62 ? '.' : k < .82 ? "'" : k < .94 ? '+' : '*', k < .8 ? 'star' : 'bright'); }

  const roomTop = Math.ceil((document.querySelector('.room').getBoundingClientRect().top + scrollY - top) / lh);
  if (wide) moon(W * .63, H * .25, Math.min(10, H * .16, W * .05)); else moon(W * .24, roomTop + 4, 5);

  // mountains far away, then a hill with pines and a house
  const ridge = x => 9 + wave(x / 26, 5) * 9 + wave(x / 7, 6) * 2.5;
  for (let x = 0; x < W; x++) { const r = Math.round(ridge(x)), up = ridge(x + 1) - ridge(x - 1); for (let y = ground - r; y <= ground; y++) { const d = y - ground + r; put(x, y, d === 0 ? (up > .35 ? '/' : up < -.35 ? '\\' : '-') : h01(x, y) < .5 - d * .03 ? (d < 4 ? "'" : '.') : ' ', d < 4 ? 'far2' : 'far'); } }
  const hill = x => 2 + wave(x / 34, 9) * 4;
  for (let x = 0; x < W; x++) for (let y = Math.round(ground - hill(x)); y <= ground; y++) put(x, y, h01(x, y) < .4 ? ':' : h01(y, x) < .3 ? ',' : ' ', 'pine');
  const hx = Math.floor(W * (wide ? .36 : .04)), hy = Math.round(ground - 2);
  for (let i = 0; i < W / 7; i++) { const x = Math.floor((i + h01(i, 20) * .9) * 7), h = 5 + Math.floor(h01(i, 21) * (wide ? 9 : 5)); if (Math.abs(x - hx - 7) > 13 && h01(i, 22) < .8 && x < W * (wide ? .72 : .5)) pine(x, Math.round(ground - hill(x) * .5 + h01(i, 23) * 2), h); }
  HOUSE.forEach((l, j) => [...l].forEach((c, i) => { if (c !== ' ') put(hx + i, hy - HOUSE.length + 1 + j, c === '~' ? ' ' : c, c === '#' ? 'lit' : j < 5 ? 'roof' : 'house'); }));

  // the ground: grass, a path, grass
  for (let x = 0; x < W; x++) {
    for (let y = ground; y <= floor; y++) {
      const path = y > ground + 1 && y < floor - 1; put(x, y, path ? (h01(x, y) < .22 ? '.' : h01(x, y) < .3 ? '-' : ' ') : ' ', 'path');
      if (!path && (y !== ground || h01(x, 31) < .6)) { put(x, y, '|', h01(x, y) < .3 ? 'grass2' : 'grass'); blades.push([x, y, h01(x, y + 50)]); }
    }
    if (h01(x, 40) < .05) put(x, floor - 1, '*', 'flower'); if (h01(x, 41) < .04) put(x, ground, 'o', 'flower');
  }
  cherry(W * (wide ? .87 : .76), ground + 1, wide ? Math.min(38, H * .6, W * .155) : 20);
  // under the grass: earth, pebbles, roots, and somebody who's been down there for a very long time
  const link = document.querySelector('.credits a').getBoundingClientRect(), bare = (x, y) => x > link.left / cw - 3 && x < link.right / cw + 2 && y > (link.top + scrollY - top) / lh - 1 && y < (link.bottom + scrollY - top) / lh;
  const bury = (x, y, s, l) => [...s].forEach((c, i) => { if (!bare(x + i, y)) put(x + i, y, c, l); });
  for (let x = 0; x < W; x++) for (let y = floor + 1; y < H; y++) { const k = h01(x, y + 7), deep = y - floor; if (!bare(x, y)) put(x, y, k < .3 ? '.' : k < .46 ? ':' : k < .56 ? ',' : k < .6 ? '~' : deep === 1 && k < .85 ? '"' : ' ', 'earth'); }
  for (let i = 0; i < W / 9; i++) bury(Math.floor((i + h01(i, 60)) * 9), floor + 2 + Math.floor(h01(i, 61) * 3), ['o', '()', 'O', '(_)', 'o.'][Math.floor(h01(i, 62) * 5)], 'stone');
  bury(Math.floor(W * (wide ? .52 : .5)), H - 1, '><((((*>', 'crater');
  const rx = Math.round(W * (wide ? .87 : .76)); [[-9, 2, '_.-~'], [-3, 1, '/(|)\\'], [2, 2, '\\~-._'], [-2, 3, '/ |'], [6, 3, "'~-."]].forEach(([a, b, s]) => bury(rx + a, floor + b, s, 'bark'));
  // the tree must not cover the words either
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] && !free(x, y) && y < roomTop) grid[y][x] = null;
  sway(); Object.keys(pres).forEach(paint); scatter(wide);
}

const paint = l => { pres[l].textContent = grid.map(row => row.map(c => c && c[1] === l ? c[0] : ' ').join('')).join('\n'); };
function sway() {
  for (const [x, y, k] of blades) { const c = grid[y][x]; if (!c || (c[1] !== 'grass' && c[1] !== 'grass2')) continue; const lean = Math.sin(x / 9 - gust / 5 + k * 5); c[0] = lean > .6 ? '/' : lean < -.8 ? '\\' : k < .3 ? ',' : k < .5 ? ';' : k < .7 ? "'" : '|'; }
}

// petals let go of the tree and drift to the left
function scatter(wide) {
  petals.forEach(p => p.el.remove());
  petals = Array.from({ length: wide ? 22 : 9 }, (_, i) => { const el = document.createElement('i'); el.textContent = "*',"[i % 3]; el.style.color = COLOURS[i % 2 ? 'bloom3' : 'bloom2']; art.append(el); const p = { el, i }; drop(p); p.life = Math.random(); return p; });
}
const drop = p => { p.x0 = source.x + (Math.random() * 2 - 1.2) * source.w; p.y0 = source.y + (Math.random() - .5) * source.h; p.life = 0; p.v = .006 + Math.random() * .005; p.far = 14 + Math.random() * 46; };
function drift() {
  for (const p of petals) { p.life += p.v; if (p.life >= 1) drop(p); const y = p.y0 + (source.ground + 3 - p.y0) * p.life, x = p.x0 - p.far * p.life + Math.sin(p.life * 14 + p.i) * 2.5; p.el.style.transform = `translate(${Math.round(x) * cw}px, ${Math.round(y) * lh}px)`; p.el.style.opacity = x < 0 || x >= W ? 0 : Math.min(1, p.life * 8, (1 - p.life) * 8); }
}

document.fonts.load('14px "DM Mono"').catch(() => {}).then(() => {
  draw(); drift(); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { draw(); drift(); }, 80); }).observe(document.body);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (document.hidden) return; gust++; drift(); if (gust % 2) { sway(); paint('grass'); paint('grass2'); } }, 130);
});
})();
