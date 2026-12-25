'use strict';
/* Clawd, taken from https://github.com/fugaiii/clawd-endless-adventure (js/core.js, clawd.js, acts.js, moves.js).
   His drawing code is a port of https://github.com/khiqwq/clawd-400, credits and licences are in CREDITS.txt.
   Nothing on his face but two eyes, whole-pixel motion, and he moves into a pose and out of it again. */
const Clawd = (() => {
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mod = (a, n) => ((a % n) + n) % n, fl = Math.floor;
const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex = s => s.length === 4 ? hex('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]) : [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const PAL = {
  O: '#e37e52', o: '#c57047', d: '#a05434', K: '#000000', k: '#403c42', W: '#ffffff', w: '#e2e2ec', L: '#c8c6d6',
  G: '#c3bfb6', g: '#89867d', B: '#6699d0', b: '#383e81', S: '#b0d4f0', C: '#6ec8dc', Y: '#f3b34f', y: '#fad898',
  U: '#ffe25c', R: '#d64040', Z: '#ec5c76', r: '#f4a8b0', P: '#9670c8', p: '#cebaee', E: '#6ab262', e: '#3a7c46',
  N: '#92603e', n: '#623e2a', T: '#f0e0be', M: '#562731', F: '#f89438', H: '#eb6469', V: '#2c5896', m: '#8c1e2d',
  A: '#1e508a', a: '#5590cc',            // the official knit hat blues
  X: '#1c1a24', Q: '#7a4a30', q: '#b98a62', v: '#4b5a8c', x: '#2f6b4f',
};
const _cc = new Map();
function C(c) {
  if (typeof c === 'number') return c;
  let v = _cc.get(c); if (v !== undefined) return v;
  const [r, g, b] = hex(c.length === 1 ? PAL[c] : c); v = pack(r, g, b); _cc.set(c, v); return v;
}
const rowsOf = a => Array.isArray(a) ? a : a.trim().split('\n').map(s => s.trim());
class Spr {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint32Array(w * h); }
  put(x, y, c) { x = fl(x); y = fl(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = C(c); }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c); }
  art(a, x, y, o = {}) { rowsOf(a).forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && ch !== ' ') this.put(x + i, y + j, o.map && o.map[ch] || ch); })); }
}
const ARMS = {
  side: [[-4, 4, 4, 4]], mid: [[-4, 2, 4, 4]], high: [[-4, 0, 4, 4]], low: [[-4, 7, 4, 4]], up: [[-3, -3, 3, 7]],
  wave: [[-4, -3, 3, 4], [-3, 1, 3, 3]], down: [[-3, 5, 3, 6]], short: [[-2, 4, 2, 4]], front: [[1, 6, 6, 3]], none: [],
};
const EYES = {
  normal: [['KK', 'KK'], 2], big: [['KK', 'KK', 'KK'], 1], closed: [['KKK'], 3], blink: [['KK'], 3], happy: [['.K.', 'K.K'], 2],
  down: [['K.K', '.K.'], 2], sad: [['..K', 'KK.'], 2], angry: [['KKKK', '..KK'], 2], worried: [['..KK', 'KKKK'], 2], focus: [['KKKK', '..KK'], 2],
  squint: [['K..', '.K.', 'K..'], 1], x: [['K.K', '.K.', 'K.K'], 1], dot: [['K'], 3], zen: [['K..K', '.KK.'], 2], none: [[], 2],
};
const wid = rows => rows.reduce((m, r) => Math.max(m, r.length), 0);
const BXY = [40, 56];                          // default body corner inside Clawd's own little canvas

function clawd(f, o = {}) {
  const { x = BXY[0], y = BXY[1], w = 16, h = 12, eyes = 'normal', eyesR, look = 0, lookv = 0, la = 'side', ra = 'side', legs = [0, 0, 0, 0],
    dx: ldx = [0, 0, 0, 0], legH = 3, view = 'front', top = false, tilt = 0, body = 'O', shade = 'o' } = o;
  const info = { x, y, w, h, hx: x + w / 2, top: y, view, shade, legs };
  const mapE = { K: 'K' };
  if (view !== 'front' && view !== 'back') return turned();
  [0, 4, w - 6, w - 2].forEach((l, i) => { const n = legH - legs[i]; if (n > 0) f.rect(x + l + ldx[i], y + h, 2, n, body); });
  f.rect(x, y, w, h, body); if (top) f.rect(x, y, w, 1, shade);
  const arm = (st, right) => { for (const [dx, dy, aw, ah] of ARMS[st]) f.rect(right ? x + w - dx - aw : x + dx, y + dy, aw, ah, st === 'front' ? shade : body); };
  if (la !== 'front') arm(la, false); if (ra !== 'front') arm(ra, true);
  info.lh = [x - 4, y + ((ARMS[la][0] || [0, 4])[1]) + 2]; info.rh = [x + w + 4, y + ((ARMS[ra][0] || [0, 4])[1]) + 2];
  if (la === 'up') info.lh = [x - 2, y - 3]; if (ra === 'up') info.rh = [x + w + 2, y - 3];
  if (view === 'back') return info;
  for (const right of [false, true]) {
    let [rows, dy] = EYES[right ? eyesR || eyes : eyes]; if (!rows.length) continue;
    const gw = wid(rows); if (right && (eyesR || eyes) !== 'focus') rows = rows.map(r => r.padEnd(gw, '.').split('').reverse().join(''));
    f.art(rows, (right ? x + w - 3 - (gw - (gw >> 1)) : x + 3 - (gw >> 1)) + look, y + dy + lookv, { map: mapE });
  }
  if (la === 'front') arm(la, false); if (ra === 'front') arm(ra, true);
  return info;

  function turned() {
    const yaw = view.startsWith('q2') ? 2 : view[0] === 'q' ? 1 : 3, left = view.endsWith('l');
    let A = la, B = ra, lg = legs, ld = ldx, lk = look, e1 = eyes, e2 = eyesR || eyes;
    if (left) { A = ra; B = la; lg = [...legs].reverse(); ld = [...ldx].reverse().map(v => -v); lk = -look; e1 = e2; e2 = eyes; }
    const L = left ? new Spr(f.w, f.h) : f, X = left ? 30 : x;   // draw facing right, mirror after
    let lh, rh, bx = X, bw = w;
    if (yaw === 3) {
      const sw = 10, sx = X + ((w - sw) >> 1); bx = sx; bw = sw;
      [[1, lg[0]], [sw - 3, lg[3]]].forEach(([l, up], i) => { const n = legH - up; if (n > 0) { L.rect(sx + l, y + h, 2, n, body); if (!i) L.rect(sx + 1, y + h, 1, n, shade); } });
      L.rect(sx, y, sw, h, body); L.rect(sx, y, 1, h, shade); if (top) L.rect(sx, y, sw, 1, shade);
      if (B === 'up') { L.rect(sx + sw - 4, y - 3, 3, 3, body); L.rect(sx + sw - 4, y - 1, 3, 1, shade); rh = [sx + sw - 2, y - 3]; }
      else if (B !== 'none') { const dy = { high: 1, mid: 2, wave: 0, low: 7, down: 7 }[B] ?? 4; L.rect(sx + sw, y + dy, 1, 4, shade); L.rect(sx + sw + 1, y + dy, 2, 4, body); rh = [sx + sw + 3, y + dy + 2]; }
      else rh = [sx + sw, y + 6];
      lh = [sx, y + 6];
      let [rows, dy] = EYES[e2]; if (rows.length) { const gw = wid(rows); rows = rows.map(r => gw > 2 ? r.slice(gw - 2) : r); L.art(rows, sx + sw - 2 + lk, y + dy + lookv - tilt, { map: mapE }); }
      if (tilt) L.rect(sx + (sw >> 1), y - 1, sw - (sw >> 1), 1, top ? shade : body);
    } else {
      const band = yaw === 1 ? 2 : 3;
      (yaw === 1 ? [1, 5, w - 7, w - 3] : [0, 4, w - 6, w - 2]).forEach((l, i) => { const n = legH - lg[i]; if (n > 0) { L.rect(X + l + ld[i], y + h, 2, n, body); if (!i) L.rect(X + l + ld[i], y + h, yaw === 1 ? 1 : 2, n, shade); } });
      L.rect(X, y, w, h, body); L.rect(X, y, band, h, shade); if (top) L.rect(X, y, w, 1, shade);
      if (tilt) L.rect(X + (w >> 1) - 1, y - 1, w - (w >> 1) + 1, 1, top ? shade : body);
      lh = [X, y + 6];
      if (A !== 'none' && A !== 'front') {
        if (yaw === 2 && ['side', 'mid', 'high', 'low'].includes(A)) { const dy = ARMS[A][0][1]; L.rect(X - 3, y + dy, 3, 4, shade); L.rect(X, y + dy, band, 4, body); lh = [X - 3, y + dy + 2]; }
        else {
          for (const [dx, dy, aw, ah] of ARMS[A]) {
            L.rect(X + dx, y + dy, aw, ah, body);
            if (dx < 0) { const ns = ['up', 'wave', 'down'].includes(A) ? 1 : Math.max(1, Math.min(aw, -dx) - 2); L.rect(X + dx, y + dy, ns, ah, shade); if (dx + aw >= 0 && A !== 'up' && A !== 'wave') L.rect(X, y + dy, band, ah, body); }
          }
          const [dx, dy, aw, ah] = ARMS[A][0]; lh = A === 'up' || A === 'wave' ? [X + dx + aw / 2, y + dy] : [X + dx, y + dy + ah / 2];
        }
      }
      if (B === 'none' || B === 'front') rh = [X + w, y + 6];
      else if (B === 'up' || B === 'wave') { const ax = X + w - 5 + (B === 'wave' ? 1 : 0) - tilt; L.rect(ax, y - 3 - tilt, 4, 3, body); L.rect(ax, y - 1 - tilt, 4, 1, shade); rh = [ax + 2, y - 3 - tilt]; }
      else if (yaw === 1) { const dy = clamp(ARMS[B][0][1], 0, h - 4) + 1; L.rect(X + w, y + dy, 1, 2, body); rh = [X + w + 1, y + dy + 1]; }
      else { const dy = { high: 3, mid: 4, low: 8, down: 8 }[B] ?? 6; L.rect(X + w, y + dy, 3, 3, body); L.rect(X + w + 3, y + dy + 1, 1, 2, shade); rh = [X + w + 4, y + dy + 1]; }
      [[e1, 0], [e2, 1]].forEach(([name, near]) => {
        let [rows, dy] = EYES[name]; if (!rows.length) return; const gw = wid(rows);
        let ox = yaw === 1 ? (near ? X + w - 3 - (gw - (gw >> 1)) + 1 : X + 3 - (gw >> 1) + 2) : (near ? X + w - gw : X + 7 - (gw >> 1)); ox += lk;
        rows = rows.map(r => r.slice(0, Math.max(0, X + w - ox))); L.art(rows, ox, y + dy + lookv - (near ? tilt : 0), { map: mapE });
      });
    }
    if (left) {
      const c2 = 2 * X + w, sh = x - X;
      for (let yy = 0; yy < L.h; yy++) for (let xx = 0; xx < L.w; xx++) { const c = L.px[yy * L.w + xx]; if (c) f.put(c2 - 1 - xx + sh, yy, c); }
      const m = p => [c2 - p[0] + sh, p[1]]; [lh, rh] = [m(rh), m(lh)]; bx = c2 - bx - bw + sh;
    }
    info.lh = lh; info.rh = rh; info.x = bx; info.w = bw; return info;
  }
}

// the cross-legged pose, traced frame by frame from the official zen emoji (24 wide). he folds his legs, sits, closes his eyes, forms the gesture, breathes
const ZENL = ['...OOOoOOOooooOOOoOOO...', '..OOOooOOooooooOOooOOO..', '..OOOOoOOOOooOOOOoOOOO..', '...OOO..OOO..OOO..OOO...'], ZEN = (() => {
  const B = '....OOOOOOOOOOOOOOOO....', W = 'OOOOOOOOOOOOOOOOOOOOOOOO', e1 = '....OKOOKOOOOOOKOOKO....', a1 = '.OOOOKOOKOOOOOOKOOKOOOO.', e2 = '....OOKKOOOOOOOOKKOO....', a2 = '.OOOOOKKOOOOOOOOKKOOOOO.', g = 'O.OOOOOOOOOOOOOOOOOOOO.O', g2 = 'O.OOOOKKOOOOOOOOKKOOOO.O', D = '.OOOOOOOOOOOOOOOOOOOOOO.', L = ZENL;
  return { fold: [B, B, e2, e2, W, W, W, W, B, B, '...OOOoOOOOOOOOOOoOOO...', '...OOooOOooooooOOooOO...', '...OOO.OOO....OOO.OOO...', '....OO..OO....OO..OO....'], sit: [B, B, e1, e2, D, D, D, D, B, B, ...L], h0: [B, B, e1, a2, '..OOOOOOOOOOOOOOOOOOOO..', W, W, B, B, B, ...L], h1: [B, B, a1, g2, W, W, B, B, B, B, ...L],
    rest: [B, B, e1, a2, g, W, W, B, B, B, ...L], up1: [B, B, e1, a2, g, W, W, B, B, B, B, ...L], up2: [B, e1, a2, g, W, W, B, B, B, B, B, ...L], down: [B, e1, a2, g, W, W, B, B, B, B, ...L], slit: [B, B, B, '.OOOOKKKKOOOOOOKKKKOOOO.', g, W, W, B, B, B, ...L], open: [B, B, e2, a2, g, W, W, B, B, B, ...L] };
})();
const ZEN_IN = [[.16, 'fold'], [.18, 'sit'], [.16, 'h0'], [.16, 'h1']], ZEN_BREATH = [[.84, 'rest'], [.26, 'up1'], [.5, 'up2'], [.16, 'down']], ZEN_OUT = [[.08, 'slit'], [.5, 'open'], [.16, 'fold']];   // seconds, as in the original
const zenBreath = t => seqAt(mod(t, 1.76), ZEN_BREATH);
function zenPose(f, x, y, map, k = 'rest') { const a = ZEN[k], top = y + 14 - a.length, e = k === 'up2' || k === 'down' ? 1 : 2, ay = top + e + 3; f.art(a, x - 4, top, { map }); return { x, y: top, w: 16, h: 12, hx: x + 8, top, view: 'front', shade: 'o', lh: [x - 4, ay], rh: [x + 20, ay] }; }
const GAIT = [[1, 0], [0, 0], [-1, 0], [0, 1]];
const fr = (t, ms) => fl(t * 1000 / ms);
const blinkNow = t => mod(t, 3.9) < .13 || mod(t, 11.3) < .12;
const seqAt = (t, seq) => { for (const [d, v] of seq) { if (t < d) return v; t -= d; } return seq[seq.length - 1][1]; };
function walkPose(f, walked, o = {}) { const p = fl(walked / 2) % 4, a = GAIT[p], b = GAIT[(p + 2) % 4], s = p % 2; return clawd(f, { view: 'qr', legs: [a[1], b[1], a[1], b[1]], dx: [a[0], b[0], a[0], b[0]], y: 56 + s, h: 12 - s, ...o }); }
EYES.glad = [['.KK.', 'K..K'], 2];   // the official happy eyes, four wide
function lean(f, s, o = {}) {
  const { x = 40, y = 56, eyes = 'normal', body = 'O', shade = 'o', wig = 0, up = 1 } = o, R = (a, b, w, h, c) => f.rect(s > 0 ? x + a : x + 16 - a - w, b, w, h, c), hat = null;
  for (const l of [0, 4, 10, 14]) R(l, y + 12, 2, 3, body); R(0, y, 16, 12, body); R(8, y - 1, 8, 1, body); R(-4, y + 5, 4, 4, body); const E = (a, b) => { const g = EYES[eyes], w = wid(g[0]), r = g[0]; f.art(r, (s > 0 ? x + a : x + 16 - a - 2) - ((w - 2) >> 1), b + g[1]); }; E(2, y); E(12, y - 1);
  const arm = up ? (hat ? [[17 + wig, y - 5, 4, 8], [16, y + 1, 2, 3]] : [[12 - wig, y - 4, 4, 3]]) : [[16, y + 3, 4, 4]], info = { x, y, w: 16, h: 12, hx: x + 8, top: y - 1, view: 'front', shade, legs: [0, 0, 0, 0] }, ax = arm[0][0] + 2, ay = arm[0][1]; info.hand = [s > 0 ? x + ax : x + 16 - ax, ay]; info.lh = s > 0 ? [x - 4, y + 7] : info.hand; info.rh = s > 0 ? info.hand : [x + 20, y + 7];
  const paint = g => { for (const [a, b, w, h] of arm) g.rect(s > 0 ? x + a : x + 16 - a - w, b, w, h, body); if (up && !hat) g.rect(s > 0 ? x + arm[0][0] : x + 16 - arm[0][0] - 4, y - 2, 4, 1, shade); }; paint(f); info.post = paint; info.arm = paint; return info;
}

// ---------------------------------------------------------------- what he does on this page
const heart = ['.HH...HH.', 'HHHH.HHHH', 'HHHHHHHHH', 'HHHHHHHHH', '.HHHHHHH.', '..HHHHH..', '...HHH...', '....H....'];
const z = ['###', '..#', '.#.', '#..', '###'].map(r => r.replace(/#/g, 'L'));
const squash = f => clawd(f, { y: 58, h: 10 });
const face = (f, t, o) => clawd(f, { eyes: blinkNow(t) ? 'blink' : 'normal', ...o });
const DO = {
  hello: { dur: 3.6, draw(f, t) { if (t < .4) return face(f, 1); if (t < .54) return squash(f); if (t < 2.6) { lean(f, -1, { eyes: 'glad', wig: fr(t, 130) % 2 }).post(f); return; } if (t < 2.74) return squash(f); return face(f, t); } },
  // side: where the moon is from here, -1 left, 1 right, 0 right above him
  moon: { dur: 7, draw(f, t, side) {
    const view = side > 0 ? 'qr' : side < 0 ? 'ql' : 'front';
    if (t < .25 || t > 6.8) return face(f, 1); if (t < .6 || t > 6.4) return clawd(f, { view });
    return clawd(f, { view, tilt: side ? 1 : 0, lookv: -1, eyes: blinkNow(t) ? 'blink' : 'normal' });
  } },
  hop: { dur: 1.7, draw(f, t) { const u = (t - .35) % .6; if (t < .35 || t > 1.55) return face(f, 1); if (u < .1) return squash(f); return clawd(f, { y: 56 - Math.round(Math.sin(Math.PI * (u - .1) / .5) * 7), eyes: 'glad', la: 'high', ra: 'high' }); } },
  love: { dur: 4.4, draw(f, t) { if (t < .4 || t > 4) return face(f, 1); clawd(f, { eyes: 'glad', la: 'high', ra: 'high' }); const n = Math.min(8, Math.ceil((t - .4) * 14)); f.art(heart.slice(8 - n), 44, 43 + 8 - n - (fr(t, 500) % 2)); } },
  zen: { dur: 16, draw(f, t) { const q = t - .35, o = 16 - t; if (q < 0 || o < .12) return face(f, 1); zenPose(f, 40, 57, null, o < .86 ? seqAt(.86 - o, ZEN_OUT) : q < .66 ? seqAt(q, ZEN_IN) : zenBreath(q - .66)); } },
  nap: { dur: 15, draw(f, t) {
    if (t < 2 || t > 14) { const nod = t < 2 && fr(t, 420) % 2 ? 2 : 0; return clawd(f, { y: 56 + nod, h: 12 - nod, eyes: t > 14.3 ? 'normal' : nod ? 'closed' : 'blink', la: 'low', ra: 'low' }); }
    const b = fr(t, 1300) % 2; clawd(f, { y: 60 + b, h: 11 - b, legH: 0, eyes: 'closed', la: 'low', ra: 'low' });
    for (const k of [0, 1]) { const p = mod(t / 3 + k / 2, 1); if (p < .85) f.art(z, 58 + p * 8, 54 - p * 18); }
  } },
};
const LIKES = ['hello', 'moon', 'moon', 'hop', 'love', 'zen', 'nap'];

function start(button) {
  const cv = button.querySelector('canvas'), ctx = cv.getContext('2d'), img = ctx.createImageData(96, 80), still = matchMedia('(prefers-reduced-motion: reduce)');
  let scale = 4, wide = 300, x = 60, dir = 1, walked = 0, act = null, t = 0, next = 5, turn = 0, pokes = 0, last = 0, run = 0, lastPoke = 0, side = 0, was = '';
  const size = () => { scale = innerWidth < 640 ? 3 : 4; wide = document.documentElement.clientWidth / scale; x = clamp(x, 14, wide - 14); button.style.setProperty('--s', scale); };
  const begin = n => { act = n; t = 0; const m = (window.moonAt ?? innerWidth / 2) / scale - x; side = Math.abs(m) < 24 ? 0 : Math.sign(m); };
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); if (dt < .03) return; last = now;
    const f = new Spr(96, 80); t += dt;
    if (still.matches) clawd(f, {});
    else if (act) { DO[act].draw(f, t, side); if (t >= DO[act].dur) { act = null; t = 0; next = 7 + Math.random() * 10; } }
    else if (turn > 0) { turn -= dt; clawd(f, { view: 'front' }); }
    else {
      const v = run > 0 ? 58 : 15; run -= dt; walked += v * dt; x += v * dt * dir;
      walkPose(f, walked, { view: dir > 0 ? 'qr' : 'ql', dx: undefined, ...stride(), eyes: run > 0 ? 'big' : blinkNow(now / 1000) ? 'blink' : 'normal' });
      if (x > wide - 14 && dir > 0 || x < 14 && dir < 0) { dir = -dir; turn = .16; run = 0; }
      else if (t > next && run <= 0 && x > 24 && x < wide - 24) begin(LIKES[fl(Math.random() * LIKES.length)]);
    }
    const key = f.px.join(); if (key !== was) { was = key; new Uint32Array(img.data.buffer).set(f.px); ctx.putImageData(img, 0, 0); }
    button.style.transform = `translateX(${Math.round(x) * scale}px)`;
  }
  // his legs swing the way he walks: clawd() mirrors them for the left view
  const stride = () => { const p = fl(walked / 2) % 4, a = GAIT[p], b = GAIT[(p + 2) % 4], d = dir; return { dx: [a[0] * d, b[0] * d, a[0] * d, b[0] * d] }; };
  button.addEventListener('click', () => {
    if (still.matches) return; const now = performance.now(); pokes = now - lastPoke > 15000 ? 1 : pokes + 1; lastPoke = now;
    if (pokes > 5) { pokes = 0; act = null; t = 0; next = 12; run = 5; } else if (act !== 'hop' && act !== 'hello') begin(pokes % 2 ? 'hello' : 'hop');
  });
  addEventListener('resize', size); size(); x = wide * .45; requestAnimationFrame(frame);
  return { play: begin };
}
return { start };
})();
