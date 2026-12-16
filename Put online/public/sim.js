(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./levels.js'));
  else root.Sim = make(root.Levels);
})(typeof self !== 'undefined' ? self : this, function (Levels) {
  const T = 16, ROWS = 30, H = ROWS * T;
  const B = { L: 1, R: 2, J: 4, G: 8, UP: 16, DN: 32, AB: 64, ACT: 128, QUIT: 256, FIRE: 512, SW: 1024 };
  const PW = 16, PH = 26;
  const RUN = 1.9, GRAV = 0.28, JUMPV = 4.95, MAXV = 9, RANGE = 128, TIP = 13;
  const FIZZ = 0, DASH = 1, STRONG = 2, GLIDE = 3;
  const MELT = 600, CRUMBLE = 150, REGROW = 200;

  const WEAPONS = [
    null,
    { id: 'soda', name: 'Soda Blaster', desc: 'Rapid fizzy shots. Easy to aim.', cd: 8, dmg: 5, v: 7, life: 60, bars: [2, 5, 4] },
    { id: 'chilli', name: 'Chilli Launcher', desc: 'Lobs a bomb with a big blast.', cd: 55, dmg: 28, v: 6, g: 0.16, life: 130, blast: 34, bars: [5, 2, 3] },
    { id: 'peas', name: 'Frozen Pea Shotgun', desc: 'Huge damage up close.', cd: 38, dmg: 6, v: 6.5, life: 17, count: 6, spread: 0.34, bars: [5, 3, 1] },
    { id: 'khubz', name: 'Khubz Boomerang', desc: 'Flatbread that hits going out and coming back.', cd: 46, dmg: 13, v: 6, life: 76, boom: 1, bars: [3, 3, 3] },
    { id: 'straw', name: 'Straw Sniper', desc: 'One very fast shot. Great on weak spots.', cd: 66, dmg: 32, v: 13, life: 44, bars: [5, 1, 5] },
    { id: 'gum', name: 'Gum Bomb', desc: 'Sticks to anything, then pops.', cd: 48, dmg: 34, v: 6, g: 0.1, life: 150, stick: 55, blast: 38, bars: [5, 2, 3] },
    { id: 'garlic', name: 'Garlic Sprayer', desc: 'A constant close range stream.', cd: 4, dmg: 3, v: 5, life: 16, spread: 0.12, bars: [4, 5, 1] },
    { id: 'popcorn', name: 'Popcorn Cannon', desc: 'Bouncy kernels go everywhere.', cd: 20, dmg: 8, v: 5.6, g: 0.14, life: 120, count: 2, spread: 0.2, bounce: 3, bars: [4, 4, 3] },
    { id: 'skewer', name: 'Shish Skewer', desc: 'Stab it. Strongest of all, if you dare get close.', cd: 34, dmg: 40, v: 0, life: 9, melee: 46, bars: [5, 3, 1] },
    { id: 'loomi', name: 'Loomi Drone', desc: 'Dried limes that chase the boss.', cd: 25, dmg: 13, v: 3.6, life: 150, home: 0.3, bars: [2, 3, 5] },
    { id: 'rocket', name: 'Firework Rocket', desc: 'Starts slow, ends with a bang.', cd: 46, dmg: 25, v: 2.4, life: 110, accel: 1.05, blast: 26, bars: [4, 2, 5] },
    { id: 'dates', name: 'Date Stone Burst', desc: 'Three quick shots at a time.', cd: 34, dmg: 6, v: 8, life: 55, burst: 3, bars: [3, 4, 4] }
  ];
  const BR = 30, WEAK = [[-28, 8], [28, 8]], RING = [[-19, -40], [19, -40]];
  const FOOT = { ice: 60, gold: 44 };

  const cx = p => p.x + p.w / 2, cy = p => p.y + p.h / 2;
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  const rope0 = () => ({ m: 0, x: 0, y: 0, vx: 0, vy: 0, k: 0, i: -1, len: 0, w: 0 });

  function create(lv, n, ep, kinds, solo) {
    const D = Levels.def(lv), P = [];
    for (let i = 0; i < n; i++) {
      P.push({
        x: 0, y: 0, w: PW, h: PH, vx: 0, vy: 0, rx: 0, ry: 0, k: kinds[i] | 0, g: 0, ice: 0, f: 1, co: 0, bu: 0, pr: 0,
        R: rope0(), ch: 0, fu: 1, ds: 0, pf: 0, ca: -1, by: -1, dead: 0, out: 0, sup: -1, dx: 0, bn: 0, inv: 0, hp: 3, wp: 0, rd: 0, wc: 0, bq: 0,
        st: { falls: 0, grap: 0, catch: 0, drop: 0 }
      });
    }
    const s = { lv, n, ep, t: 0, win: 0, P, cp: 0, cm: 0, coins: D.coins.map(() => 0), falls: 0, grap: 0, seen: 0, so: solo ? { a: 0, la: [0, 0], lu: [0, 0], mu: 0, pr: 0 } : null };
    fresh(s, D);
    return s;
  }

  function fresh(s, D) {
    s.C = D.crates.map(c => ({ x: c.x * T, y: c.y * T - T, w: T, h: T, vx: 0, vy: 0, rx: 0, ry: 0, g: 0, by: -1, sup: -1, dx: 0 }));
    s.D = D.doors.map(() => 0);
    s.S = D.plates.map(() => 0);
    s.Z = D.freezes.map(() => 0);
    s.X = D.crumbles.map(() => 0);
    s.I = D.ices.map(() => 0);
    s.M = D.rails.map(() => ({ p: 0, d: 1, vx: 0, vy: 0 }));
    s.K = D.cords.map(() => 0);
    s.V = D.lavas.map(l => ({ y: l.y0 * T, on: 0 }));
    if (D.boss) {
      const max = D.boss.hp * (s.so ? 1.2 : s.n);
      s.bo = { st: 0, t: 0, hp: max, max, x: (D.boss.x0 + 15) * T, y: 20 * T - FOOT[D.boss.type], vx: 0, a: '', at: 0, n: 0, gap: 60, ph: 0, pr: [], sh: [], rain: [], wk: 0, wh: [-99, -99], wo: [-1, -1], bal: 0, down: 0, dcd: 300, bc: 420, hurt: 0, stun: 0, sg: 0, ch: 0, wipe: 0, big: 0 };
      for (const p of s.P) p.rd = 0;
    } else s.bo = null;
    s.cm = 0;
    for (let i = 0; i < s.P.length; i++) spawn(s, D, i);
  }

  function spawn(s, D, i) {
    const p = s.P[i], c = D.cps[s.cp];
    release(s, p);
    p.x = c.x * T + i * 18; p.y = c.y * T - PH;
    if (s.bo && s.bo.st === 3) p.x = D.boss.x0 * T + 26 + i * 18;
    p.hp = 3; p.wc = 0; p.bq = 0; p.vx = p.vy = p.rx = p.ry = 0;
    p.dead = 0; p.ch = 0; p.ds = 0; p.pf = 0; p.fu = 1; p.out = 0; p.sup = -1; p.inv = 50;
    if (p.ca >= 0) body(s, p.ca).by = -1;
    p.ca = -1;
    if (p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; }
  }
  const body = (s, id) => id >= 100 ? s.P[id - 100] : s.C[id];

  function release(s, p) { if (p.R.m) { p.R.m = p.R.m === 1 || p.R.m === 2 ? 3 : p.R.m; } }

  function kill(s, D, i) {
    const p = s.P[i];
    if (p.dead || p.out || p.inv > 0) return;
    p.st.falls++; s.falls++;
    release(s, p);
    for (const q of s.P) if (q.R.m === 2 && q.R.k === 3 && q.R.i === i) q.R.m = 3;
    if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; }
    if (p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; }
    p.dead = 55; p.vx = p.vy = 0; p.ds = 0; p.pf = 0;
    s.cm &= ~(1 << i);
    if (s.bo && s.bo.st === 3) {
      p.dead = 270;
      if (s.P.every(q => q.dead || q.out)) { s.bo.wipe = 1; for (const q of s.P) q.dead = 100; }
    }
    if (s.V.some(v => v.on)) for (const q of s.P) if (!q.dead) { q.dead = 55; release(s, q); }
  }

  const SOLID = [0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0];
  function tile(D, tx, ty) {
    if (tx < 0 || tx >= D.W) return 1;
    if (ty < 0 || ty >= ROWS) return 0;
    return D.g[ty * D.W + tx];
  }

  function solids(s, D) {
    const out = [];
    D.doors.forEach((d, i) => {
      const h = d.h * T - s.D[i];
      if (h > 0) out.push({ x: d.x * T, y: d.y * T, w: d.w * T, h, k: 'door', i });
    });
    D.freezes.forEach((f, i) => { if (s.Z[i] > 0) out.push({ x: f.x * T, y: f.y * T, w: f.w * T, h: 8, k: 'freeze', i }); });
    D.crumbles.forEach((c, i) => { if (s.X[i] < CRUMBLE) out.push({ x: c.x * T, y: c.y * T, w: T, h: T, k: 'crumble', i }); });
    D.ices.forEach((c, i) => { if (!s.I[i]) out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T, k: 'ice', i }); });
    return out;
  }

  function hit(D, dy, e, x, y) {
    const x0 = Math.floor(x / T), x1 = Math.floor((x + e.w - 1) / T), y0 = Math.floor(y / T), y1 = Math.floor((y + e.h - 1) / T);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const c = tile(D, i, j); if (SOLID[c]) return c; }
    for (const r of dy) {
      if (x < r.x + r.w && x + e.w > r.x && y < r.y + r.h && y + e.h > r.y && !over(e, r)) return r.k === 'freeze' ? 2 : r.k;
    }
    return 0;
  }

  function bodies(s) {
    const out = [];
    s.P.forEach((p, i) => { if (!p.dead && !p.out) out.push([100 + i, p]); });
    s.C.forEach((c, i) => out.push([i, c]));
    return out;
  }
  function floorUnder(s, D, dy, e, drop) {
    const h = hit(D, dy, e, e.x, e.y + 1);
    if (h) return { h, sup: -1 };
    const fy = e.y + e.h;
    if (!drop && fy % T === 0) {
      for (let i = Math.floor(e.x / T); i <= Math.floor((e.x + e.w - 1) / T); i++) if (tile(D, i, fy / T) === 9) return { h: 1, sup: -1 };
    }
    for (const [id, o] of bodies(s)) {
      if (o === e || o.by >= 0 && s.P[o.by] === e || e.by >= 0 && s.P[e.by] === o) continue;
      if (o.y === fy && o.x < e.x + e.w && o.x + o.w > e.x) return { h: 1, sup: id };
    }
    return null;
  }

  function moveX(s, D, dy, e, amt) {
    e.rx += amt;
    let k = Math.round(e.rx); e.rx -= k;
    const d = Math.sign(k), x0 = e.x;
    for (; k; k -= d) {
      const h = hit(D, dy, e, e.x + d, e.y);
      if (h) { e.rx = 0; e.dx = e.x - x0; return h; }
      e.x += d;
    }
    e.dx = e.x - x0;
    return 0;
  }
  function moveY(s, D, dy, e, amt, drop) {
    e.ry += amt;
    let k = Math.round(e.ry); e.ry -= k;
    const d = Math.sign(k);
    for (; k; k -= d) {
      if (d > 0) { const f = floorUnder(s, D, dy, e, drop); if (f) { e.ry = 0; return f; } }
      else {
        const h = hit(D, dy, e, e.x, e.y - 1);
        if (h) { e.ry = 0; return { h, sup: -1 }; }
        for (const [, o] of bodies(s)) {
          if (o !== e && o.by < 0 && o.y + o.h === e.y && o.x < e.x + e.w && o.x + o.w > e.x && !hit(D, dy, o, o.x, o.y - 1)) o.y--;
        }
      }
      e.y += d;
    }
    return null;
  }

  const ringOk = s => s.bo.dcd <= 0 && !s.bo.down;
  function bellOk(s, D, j) {
    if (!D.boss) return true;
    const ph = D.boss.phases.findIndex(q => q.includes(j));
    return ph < 0 || s.bo.st === 3 && ph === s.bo.ph && s.bo.bc <= 0;
  }
  function targets(s, D, i) {
    const p = s.P[i], out = [];
    for (const h of D.hooks) if (h.c === 4 || h.c - 5 === p.k) out.push({ x: h.x * T + 8, y: h.y * T + 8 });
    D.crumbles.forEach((c, j) => { if (s.X[j] < CRUMBLE) out.push({ x: c.x * T + 8, y: c.y * T + 8 }); });
    D.rails.forEach((r, j) => out.push(railPos(D, s, j)));
    D.cords.forEach((c, j) => { if (bellOk(s, D, j)) out.push({ x: c.x * T + 8, y: c.y * T + 8 }); });
    if (s.bo && s.bo.st === 3 && ringOk(s)) for (const r of RING) out.push({ x: s.bo.x + r[0], y: s.bo.y + r[1], b: 1 });
    s.P.forEach((q, j) => { if (j !== i && !q.dead && !q.out) out.push({ x: cx(q), y: cy(q), p: 1 }); });
    s.C.forEach(c => out.push({ x: cx(c), y: cy(c), c: 1 }));
    return out;
  }
  function clear(D, dy, x0, y0, x1, y1, slack) {
    const dx = x1 - x0, dyy = y1 - y0, L = Math.sqrt(dx * dx + dyy * dyy), n = Math.floor(L / 5);
    for (let k = 1; k * 5 < L - 13; k++) if (hit(D, dy, { x: -99, y: -99, w: 1, h: 1 }, Math.floor(x0 + dx * k / n), Math.floor(y0 + dyy * k / n)) && slack-- <= 0) return false;
    return true;
  }
  function aim(s, D, i, ax, ay, cone) {
    const p = s.P[i], x0 = cx(p), y0 = cy(p) - 2, dy = solids(s, D);
    const al = Math.sqrt(ax * ax + ay * ay) || 1;
    let best = null, bs = 1e9;
    for (const q of targets(s, D, i)) {
      const dx = q.x - x0, d2 = q.y - y0, L = Math.sqrt(dx * dx + d2 * d2);
      if (L > RANGE + 6 || L < 8) continue;
      const c = (dx * ax + d2 * ay) / (L * al);
      if (c < cone) continue;
      const score = (1 - c) * 400 + L * 0.35 + (q.c ? 12 : 0);
      if (score < bs && clear(D, dy, x0, y0, q.x, q.y, q.p || q.c ? 6 : 0)) { bs = score; best = q; }
    }
    return best;
  }

  function railPos(D, s, j) {
    const r = D.rails[j], p = s.M[j].p;
    return { x: (r.x0 + (r.x1 - r.x0) * p) * T + 8, y: (r.y0 + (r.y1 - r.y0) * p) * T + 8 };
  }
  function anchor(s, D, R) {
    if (R.k === 3) { const q = s.P[R.i]; return { x: cx(q), y: cy(q) - 2, b: q }; }
    if (R.k === 4) { const q = s.C[R.i]; return { x: cx(q), y: cy(q), b: q }; }
    if (R.k === 7) return { x: s.bo.x + RING[R.i][0], y: s.bo.y + RING[R.i][1], vx: s.bo.vx, vy: 0 };
    if (R.k === 5) { const a = railPos(D, s, R.i); a.vx = s.M[R.i].vx; a.vy = s.M[R.i].vy; return a; }
    return { x: R.x, y: R.y, vx: 0, vy: 0 };
  }

  function ropeFly(s, D, dy, i) {
    const p = s.P[i], R = p.R;
    if (R.m === 3) {
      const dx = cx(p) - R.x, d2 = cy(p) - 2 - R.y, L = Math.sqrt(dx * dx + d2 * d2);
      if (L < 18 || p.dead) { R.m = 0; return; }
      R.x += dx / L * 17; R.y += d2 / L * 17;
      return;
    }
    if (R.m === 2) { const a = anchor(s, D, R); R.x = a.x; R.y = a.y; }
    if (R.m !== 1) return;
    for (let k = 0; k < TIP; k += 3) {
      R.x += R.vx * 3; R.y += R.vy * 3;
      const at = (kind, idx, x, y) => {
        R.m = 2; R.k = kind; R.i = idx; R.x = x; R.y = y; R.w = s.t;
        const a = anchor(s, D, R), dx = cx(p) - a.x, d2 = cy(p) - 2 - a.y;
        R.x = a.x; R.y = a.y;
        R.len = Math.max(kind === 3 ? 44 : 24, Math.sqrt(dx * dx + d2 * d2));
        if (kind === 3 && !p.g && p.vy > 1.5) s.P[idx].st.catch++;
      };
      for (let j = 0; j < D.cords.length; j++) {
        const c = D.cords[j], x = c.x * T + 8, y = c.y * T + 8;
        if (!bellOk(s, D, j)) continue;
        if (Math.abs(R.x - x) < 9 && Math.abs(R.y - y) < 9) return at(6, j, x, y);
      }
      if (s.bo && s.bo.st === 3 && ringOk(s)) for (let j = 0; j < 2; j++) {
        const x = s.bo.x + RING[j][0], y = s.bo.y + RING[j][1];
        if (Math.abs(R.x - x) < 11 && Math.abs(R.y - y) < 11) return at(7, j, x, y);
      }
      for (let j = 0; j < D.rails.length; j++) {
        const a = railPos(D, s, j);
        if (Math.abs(R.x - a.x) < 10 && Math.abs(R.y - a.y) < 10) return at(5, j, a.x, a.y);
      }
      for (let j = 0; j < s.P.length; j++) {
        const q = s.P[j];
        if (j !== i && !q.dead && !q.out && Math.abs(R.x - cx(q)) < 12 && Math.abs(R.y - cy(q)) < 16) return at(3, j, 0, 0);
      }
      for (let j = 0; j < s.C.length; j++) {
        const q = s.C[j];
        if (q.by !== i && Math.abs(R.x - cx(q)) < 10 && Math.abs(R.y - cy(q)) < 10) return at(4, j, 0, 0);
      }
      for (const r of dy) {
        if (R.x >= r.x && R.x < r.x + r.w && R.y >= r.y && R.y < r.y + r.h) {
          if (r.k === 'crumble') return at(2, r.i, r.x + 8, r.y + 8);
          if (R.lk) continue;
          R.m = 3; R.w = s.t; return;
        }
      }
      const tx = Math.floor(R.x / T), ty = Math.floor(R.y / T), c = tile(D, tx, ty);
      if (c === 4 || c >= 5 && c <= 8 && c - 5 === p.k) return at(1, 0, tx * T + 8, ty * T + 8);
      if (SOLID[c] && !R.lk) { R.m = 3; R.w = s.t; return; }
      const dx = R.x - cx(p), d2 = R.y - cy(p) + 2;
      if (dx * dx + d2 * d2 > RANGE * RANGE) { R.m = 3; return; }
    }
  }

  function ropeSolve(s, D, inp) {
    const list = [];
    s.P.forEach((p, i) => {
      if (p.R.m !== 2 || p.dead || p.by >= 0) return;
      const a = anchor(s, D, p.R), b = a.b;
      const reel = inp[i][0] & B.UP, hold = q => q.g && !(q.ice && q.k !== STRONG);
      let wa = p.by >= 0 ? 0 : hold(p) ? 0 : p.g ? 0.4 : 1, wb = 0;
      if (b) {
        if (p.R.k === 4) wb = 1;
        else wb = b.by >= 0 ? 0 : hold(b) ? 0 : b.g ? 0.4 : 1;
        if (p.g && b.g && p.R.k === 3) { if (reel) { wa = 0; wb = 1; } else { wa = wb = 1; } }
        if (s.so && p.R.k === 3 && p.R.i !== s.so.a) wb = 0;
        if (wa + wb === 0) wa = 1;
        if (b.sup === 100 + i || p.sup === 100 + p.R.i) return;
      } else if (wa === 0) wa = 1;
      if (wa + wb === 0) return;
      const dx = cx(p) - a.x, dy = cy(p) - 2 - a.y, L = Math.sqrt(dx * dx + dy * dy);
      if (L < 1) return;
      const C = L - p.R.len, lim = C < 0 ? -C : -Math.min(C * 0.35, 3);
      list.push({ p, b, a, wa, wb, nx: dx / L, ny: dy / L, lim });
    });
    for (let k = 0; k < 10; k++) for (const r of list) {
      const bx = r.b ? r.b.vx : r.a.vx, by = r.b ? r.b.vy : r.a.vy;
      const e = (r.p.vx - bx) * r.nx + (r.p.vy - by) * r.ny - r.lim;
      if (e <= 0) continue;
      const f = e / (r.wa + r.wb);
      r.p.vx -= r.nx * f * r.wa; r.p.vy -= r.ny * f * r.wa;
      if (r.b) { r.b.vx += r.nx * f * r.wb; r.b.vy += r.ny * f * r.wb; }
    }
    return list;
  }

  const toward = (v, t, a) => v < t ? Math.min(t, v + a) : Math.max(t, v - a);
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));

  function machines(s, D, inp) {
    const bs = bodies(s);
    D.plates.forEach((pl, i) => {
      const r = { x: pl.x * T, y: pl.y * T - 3, w: pl.w * T, h: 4 };
      const c = bs.filter(([, b]) => b.by < 0 && b.y + b.h <= pl.y * T && over({ x: b.x, y: b.y, w: b.w, h: b.h + 1 }, r)).length;
      const need = pl.all ? s.n : 1;
      s.S[i] = c >= need || (pl.latch && s.S[i]) ? 1 : 0;
    });
    const pull = D.cords.map(() => 0);
    s.P.forEach((p, i) => { if (p.R.m === 2 && p.R.k === 6 && (inp[i][0] & B.UP)) pull[p.R.i] = 1; });
    s.K = s.K.map((v, i) => pull[i] ? Math.min(20, v + 1) : Math.max(0, v - 2));
    const on = src => src.some(q => q[0] === 'P' ? s.S[+q.slice(1)] : s.K[+q.slice(1)] >= 15);
    const all = src => src.every(q => q[0] === 'P' ? s.S[+q.slice(1)] : s.K[+q.slice(1)] >= 15);
    D.doors.forEach((d, i) => {
      const want = d.boss ? s.bo.st === 5 : d.entry ? s.bo.st < 2 || s.bo.st === 5 : d.all ? all(d.src) : on(d.src), old = s.D[i];
      s.D[i] = want ? Math.min(d.h * T, old + 4) : Math.max(0, old - 3);
      if (!want && old && bs.some(([, b]) => over(b, { x: d.x * T, y: d.y * T, w: d.w * T, h: d.h * T - s.D[i] }))) s.D[i] = old;
    });
    D.freezes.forEach((f, i) => { s.Z[i] = on(f.src) ? f.hold : Math.max(0, s.Z[i] - 1); });
    const grabbed = D.crumbles.map(() => 0);
    s.P.forEach(p => { if (p.R.m === 2 && p.R.k === 2) grabbed[p.R.i] = 1; });
    D.crumbles.forEach((c, i) => {
      if (s.X[i] || grabbed[i]) s.X[i]++;
      if (s.X[i] === CRUMBLE) s.P.forEach(p => { if (p.R.m === 2 && p.R.k === 2 && p.R.i === i) p.R.m = 3; });
      if (s.X[i] >= CRUMBLE + REGROW && !bs.some(([, b]) => over(b, { x: c.x * T, y: c.y * T, w: T, h: T }))) s.X[i] = 0;
    });
    D.ices.forEach((c, i) => {
      if (!s.I[i]) return;
      if (s.I[i] > 1) s.I[i]--;
      else if (!bs.some(([, b]) => over(b, { x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T }))) s.I[i] = 0;
    });
    D.rails.forEach((r, i) => {
      const m = s.M[i], a = railPos(D, s, i), L = Math.sqrt((r.x1 - r.x0) ** 2 + (r.y1 - r.y0) ** 2) * T;
      if (m.w > 0) { m.w--; m.vx = m.vy = 0; return; }
      m.p += m.d * r.sp / L;
      if (m.p >= 1) { m.p = 1; m.d = -1; m.w = 50; } else if (m.p <= 0) { m.p = 0; m.d = 1; m.w = 50; }
      const b = railPos(D, s, i); m.vx = b.x - a.x; m.vy = b.y - a.y;
    });
    D.lavas.forEach((l, i) => {
      const v = s.V[i];
      const inside = s.P.some(p => !p.dead && !p.out && p.x > l.trig * T && p.x < l.x1 * T);
      if (!v.on && inside && s.cp === l.cp) v.on = 1;
      if (v.on) { v.y = Math.max(l.y1 * T, v.y - l.sp * (s.so ? 0.6 : 1)); if (s.cp !== l.cp) { v.on = 0; v.y = l.y0 * T; } }
      else v.y = l.y0 * T;
    });
  }

  const snap = v => Math.round(v * 16) / 16;
  const PLAN = {
    ice: [['lob', 'slam', 'lob', 'rain'], ['slam', 'ring', 'rain', 'lob', 'flood'], ['slam', 'flood', 'ring', 'slam', 'rain', 'lob']],
    gold: [['lob', 'rain', 'slam', 'flood'], ['flood', 'ring', 'slam', 'lob', 'rain'], ['slam', 'ring', 'flood', 'rain', 'slam', 'lob']]
  };
  const LEN = { lob: 110, slam: 130, rain: 130, ring: 90, flood: 250 };
  const DIRS = Array.from({ length: 14 }, (_, i) => [snap(Math.cos(i / 14 * 6.28319) * 2), snap(Math.sin(i / 14 * 6.28319) * 2)]);

  function harm(s, v, kind) {
    const b = s.bo;
    if (b.st !== 3 || b.hp <= 0) return;
    b.hp = Math.max(0, b.hp - (b.down && kind !== 'big' ? v * 2 : v));
    b.hurt = 6;
    if (kind === 'big') { b.big = s.t; b.stun = 70; b.a = ''; b.sg = 0; b.gap = 60; b.rain = []; }
  }
  function struck(s, w, sh, v) {
    const b = s.bo, open = b.wk > 400;
    if (open) for (let k = 0; k < 2; k++) {
      const dx = sh.x - b.x - WEAK[k][0], dy = sh.y - b.y - WEAK[k][1];
      if (dx * dx + dy * dy < 17 * 17) {
        b.wh[k] = s.t; b.wo[k] = sh.o;
        if (s.t - b.wh[1 - k] < 40 && b.wo[1 - k] !== sh.o) { b.wk = 0; b.wh = [-99, -99]; harm(s, b.max * 0.06, 'big'); return; }
        harm(s, v * 2.5, 'weak'); return;
      }
    }
    harm(s, v);
  }

  function fire(s, i, ax, ay) {
    const p = s.P[i], W = WEAPONS[p.wp], b = s.bo, L = Math.sqrt(ax * ax + ay * ay) || 1, x = cx(p), y = cy(p) - 1, ux = ax / L, uy = ay / L;
    if (W.melee) {
      b.sh.push({ x: snap(x + ux * 20), y: snap(y + uy * 20), vx: snap(ux), vy: snap(uy), w: p.wp, o: i, l: W.life });
      const dx = b.x - x, dy = b.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < W.melee + BR && (dx * ux + dy * uy) / (d || 1) > 0.3) struck(s, W, { x: x + ux * W.melee, y: y + uy * W.melee, o: i }, W.dmg);
      return;
    }
    for (let k = 0; k < (W.count || 1); k++) {
      const j = W.count ? (k / (W.count - 1) - 0.5) * 2 * W.spread : W.spread ? ((s.t * 7) % 11 / 5 - 1) * W.spread : 0;
      const v = W.v * (W.count ? 1 - (k % 3) * 0.06 : 1);
      b.sh.push({ x: snap(x + ux * 9), y: snap(y + uy * 9), vx: snap((ux - uy * j) * v), vy: snap((uy + ux * j) * v), w: p.wp, o: i, l: W.life, n: W.bounce || 0, h: 0 });
    }
    if (b.sh.length > 64) b.sh.splice(0, b.sh.length - 64);
  }

  function shots(s, D, dy) {
    const b = s.bo;
    b.sh = b.sh.filter(q => {
      const W = WEAPONS[q.w];
      if (--q.l <= 0) { if (W.stick && q.st) boomAt(s, D, q, W); return false; }
      if (W.melee) return true;
      if (q.st) { if (q.st === 2) { q.x = snap(b.x + q.vx); q.y = snap(b.y + q.vy); } return true; }
      if (W.boom && q.l < 40) { const p = s.P[q.o], dx = cx(p) - q.x, d2 = cy(p) - q.y, L = Math.sqrt(dx * dx + d2 * d2) || 1; if (L < 12) return false; q.vx = snap(dx / L * 6.5); q.vy = snap(d2 / L * 6.5); }
      if (W.home) { const dx = b.x - q.x, d2 = b.y - q.y, L = Math.sqrt(dx * dx + d2 * d2) || 1; q.vx += dx / L * W.home; q.vy += d2 / L * W.home; const V = Math.sqrt(q.vx * q.vx + q.vy * q.vy); if (V > 4.6) { q.vx *= 4.6 / V; q.vy *= 4.6 / V; } q.vx = snap(q.vx); q.vy = snap(q.vy); }
      if (W.accel) { q.vx = snap(clamp(q.vx * W.accel, 10)); q.vy = snap(clamp(q.vy * W.accel, 10)); }
      if (W.g) q.vy = snap(q.vy + W.g);
      if (q.h) q.h--;
      for (let k = 0; k < 2; k++) {
        q.x = snap(q.x + q.vx / 2); q.y = snap(q.y + q.vy / 2);
        const dx = q.x - b.x, d2 = (q.y - b.y) * 0.72;
        if (dx * dx + d2 * d2 < BR * BR && b.hp > 0) {
          if (W.boom) { if (!q.h) { struck(s, W, q, W.dmg); q.h = 14; } continue; }
          if (W.stick) { q.st = 2; q.vx = snap(dx); q.vy = snap(q.y - b.y); q.l = W.stick; return true; }
          struck(s, W, q, W.dmg); return false;
        }
        if (SOLID[tile(D, Math.floor(q.x / T), Math.floor(q.y / T))]) {
          if (W.boom) continue;
          if (W.stick) { q.st = 1; q.l = W.stick; q.vx = q.vy = 0; return true; }
          if (q.n > 0) { q.n--; q.y = snap(q.y - q.vy); q.x = snap(q.x - q.vx); if (SOLID[tile(D, Math.floor((q.x + q.vx) / T), Math.floor(q.y / T))]) q.vx = snap(-q.vx * 0.8); else q.vy = snap(-q.vy * 0.85); return true; }
          if (W.blast) boomAt(s, D, q, W);
          return false;
        }
      }
      return q.y < H && q.y > -80;
    });
  }
  function boomAt(s, D, q, W) {
    const b = s.bo, dx = q.x - b.x, dy = (q.y - b.y) * 0.72;
    if (Math.sqrt(dx * dx + dy * dy) < BR + W.blast * 0.6) struck(s, W, q, W.dmg);
  }

  function hurt(s, D, i, from) {
    const p = s.P[i];
    if (s.so && i !== s.so.a) return;
    if (p.inv > 0 || p.dead || p.out) return;
    if (--p.hp <= 0) { kill(s, D, i); return; }
    p.inv = 85; p.vx = cx(p) < from ? -3 : 3; p.vy = -3.4; p.bn = 1; p.ds = 0;
    if (p.R.m === 2 && p.R.k === 7) p.R.m = 3;
  }

  function scene(s, D) {
    const b = s.bo; if (!b) return false;
    if (b.st === 0 && s.cp === D.boss.cp && s.P.every(p => !p.dead)) { b.st = 1; b.t = 0; for (const p of s.P) { p.R.m = 0; p.vx = p.vy = 0; if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } } }
    if (b.st === 1) {
      if (++b.t > 2700) for (const p of s.P) if (!p.rd) { p.wp = p.wp || 1; p.rd = 1; }
      if (s.P.every(p => p.rd)) { b.st = s.seen ? 3 : 2; b.t = 0; if (s.seen) enter(s, D); }
      return true;
    }
    if (b.st === 2) { if (++b.t >= 300) { s.seen = 1; b.st = 3; b.t = 0; enter(s, D); } return true; }
    if (b.st === 4) { if (++b.t >= 330) { b.st = 5; b.t = 0; } return true; }
    return false;
  }
  function enter(s, D) { s.P.forEach((p, i) => { spawn(s, D, i); p.R.m = 0; }); }

  function boss(s, D, inp) {
    const b = s.bo, d = D.boss;
    if (!b || b.st !== 3) return;
    b.t++;
    const floor = 20 * T - FOOT[d.type], live = s.P.filter(p => !p.dead && !p.out);
    if (b.hurt) b.hurt--;
    if (b.dcd > 0) b.dcd--; if (b.bc > 0) b.bc--;
    b.pr = b.pr.filter(q => {
      if (q.k === 0) q.vy = snap(q.vy + 0.12);
      q.x = snap(q.x + q.vx); q.y = snap(q.y + q.vy);
      if (q.k === 3 && --q.l <= 0) return false;
      return q.y < 20 * T + (q.k === 1 ? 0 : 4) && q.x > d.x0 * T + 4 && q.x < d.x1 * T - 4 && q.y > -60;
    });
    if (b.hp <= 0) { b.st = 4; b.t = 0; b.pr = []; b.sh = []; b.rain = []; b.sg = 0; b.down = 0; b.y = floor; for (const p of s.P) { p.R.m = 0; p.vx = p.vy = 0; if (p.dead) spawn(s, D, s.P.indexOf(p)); } return; }
    const ph = b.hp < b.max * 0.33 ? 2 : b.hp < b.max * 0.66 ? 1 : 0;
    if (ph > b.ph) { b.ph = ph; b.a = ''; b.gap = 70; b.n = 0; b.sg = 0; b.rain = []; b.bc = 500; s.K = s.K.map(() => 0); DIRS.forEach(q => b.pr.push({ x: b.x, y: b.y, vx: q[0], vy: q[1], k: 3, l: 160 })); }

    if (b.down) { b.down--; b.vx = 0; if (b.y < floor) b.y = Math.min(floor, b.y + 6); if (!b.down) { b.dcd = 780; b.gap = 40; } return; }
    const pull = s.P.filter((p, i) => p.R.m === 2 && p.R.k === 7 && !p.dead && (inp[i][0] & B.UP)).length;
    b.bal = pull >= 2 ? b.bal + 0.7 + pull * 0.35 : Math.max(0, b.bal - 0.35);
    if (b.bal >= 100) { b.bal = 0; b.down = 330; b.a = ''; b.sg = 0; b.rain = []; b.pr = []; b.vx = 0; for (const p of s.P) if (p.R.m === 2 && p.R.k === 7) p.R.m = 3; return; }
    if (d.phases[b.ph].every(k => s.K[k] >= 15) && b.bc <= 0) { if (++b.ch >= 35) { b.ch = 0; b.bc = 1300; harm(s, b.max * 0.07, 'big'); for (const p of s.P) if (p.R.m === 2 && p.R.k === 6) p.R.m = 3; } } else b.ch = 0;
    if (b.stun) { b.stun--; b.vx = 0; if (b.y < floor) b.y = Math.min(floor, b.y + 5); return; }
    b.wk = (b.wk + 1) % 640;

    if (!b.a) {
      b.vx = 0; if (b.y < floor) b.y = Math.min(floor, b.y + 5);
      if (--b.gap <= 0 && live.length) { const P = PLAN[d.type][b.ph]; b.a = P[b.n % P.length]; b.n++; b.at = 0; }
      return;
    }
    const at = b.at++, tgt = live.length ? live[b.n % live.length] : null;
    if (b.a === 'lob' && tgt) {
      const at2 = b.ph === 0 ? [35, 75] : b.ph === 1 ? [30, 55, 80] : [25, 43, 61, 79];
      if (at2.includes(at)) { const q = live[(b.n + at) % live.length], tt = 62; b.pr.push({ x: snap(b.x), y: snap(b.y - 40), vx: snap((cx(q) + q.vx * 14 - b.x) / tt), vy: snap((cy(q) - b.y + 40 - 0.06 * tt * tt) / tt), k: 0 }); }
    } else if (b.a === 'slam') {
      if (at === 34 && tgt) b.vx = snap(Math.max((d.x0 + 3) * T, Math.min((d.x1 - 3) * T, cx(tgt))) - b.x) / 48;
      if (at >= 35 && at < 83) { const u = (at - 34) / 48; b.x += b.vx; b.y = floor - 4 * u * (1 - u) * 110; }
      if (at === 83) { b.x = snap(b.x); b.y = floor; b.vx = 0; const v = 2.4 + b.ph * 0.4; for (const sd of [-1, 1]) { b.pr.push({ x: b.x + sd * 20, y: 20 * T - 7, vx: sd * v, vy: 0, k: 1 }); if (b.ph === 2) b.pr.push({ x: b.x + sd * 20, y: 20 * T - 7, vx: sd * v * 0.55, vy: 0, k: 1 }); } }
    } else if (b.a === 'rain') {
      if (at === 5) { const n = 6 + b.ph * 2, w = 30 * T / n; b.rain = Array.from({ length: n }, (_, k) => snap(d.x0 * T + w * (k + 0.5) + ((b.n * 37 + k * 53) % 41 - 20) * w / 60)); if (tgt) b.rain[b.n % n] = snap(cx(tgt)); }
      if (at === 60) { for (const x of b.rain) b.pr.push({ x, y: -20, vx: 0, vy: 5, k: 2 }); b.rain = []; }
    } else if (b.a === 'ring') {
      if (at === 40 || (b.ph === 2 && at === 66)) DIRS.forEach((q, k) => { const z = at === 66 ? DIRS[(k + 1) % 14] : q; b.pr.push({ x: snap(b.x), y: snap(b.y), vx: at === 66 ? (q[0] + z[0]) / 2 : q[0], vy: at === 66 ? (q[1] + z[1]) / 2 : q[1], k: 3, l: 150 }); });
    } else if (b.a === 'flood') b.sg = at < 80 ? 1 : at < 220 ? 2 : 0;
    if (b.at >= LEN[b.a]) { b.a = ''; b.sg = 0; b.gap = 62 - b.ph * 16; }
  }

  function control(s, D, dy, i, inp) {
    const p = s.P[i], [m, ax, ay] = inp, press = b => (m & b) && !(p.pr & b), was = p.pr;
    if (p.inv) p.inv--;
    if (p.dead) { p.pr = m; if (--p.dead === 0) { if (s.V.some(v => v.on)) { s.V.forEach(v => { v.on = 0; }); fresh(s, D); } else if (s.bo && s.bo.wipe) fresh(s, D); else spawn(s, D, i); } return; }
    if (p.out) { p.pr = m; return; }
    if (press(B.QUIT)) { p.inv = 0; p.pr = m; kill(s, D, i); return; }
    const roped = p.R.m === 2 || s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i);
    const dir = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0);
    if (dir) p.f = dir;
    const f = p.vy >= 0 && p.by < 0 ? floorUnder(s, D, dy, p, m & B.DN) : null;
    p.g = f ? 1 : 0; p.ice = f && f.h === 2 ? 1 : 0; p.sup = f ? f.sup : -1;
    if (p.g) { p.co = 6; p.fu = 1; } else p.co = Math.max(0, p.co - 1);
    if (p.ds > 0) {
      p.ds--; p.vx = p.f * 5.8; p.vy = 0;
      if (!p.ds) p.vx = p.f * 2.4;
    } else if (p.g) p.vx = toward(p.vx, dir * RUN, p.ice ? 0.055 : 0.38);
    else if (dir && (Math.abs(p.vx) < RUN || Math.sign(p.vx) !== dir)) p.vx += dir * (roped ? 0.1 : 0.17);
    else if (!roped) p.vx = toward(p.vx, dir * RUN, 0.02);
    else if (!dir) p.vx *= s.so && i !== s.so.a ? 0.93 : 0.985;

    p.bu = press(B.J) ? 7 : Math.max(0, p.bu - 1);
    if (p.bu && p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; p.vy = -JUMPV; p.bu = 0; }
    else if (p.bu && p.co && !(p.ds > 0)) { p.vy = -JUMPV; p.bu = p.co = 0; p.g = 0; p.sup = -1; }
    else if (press(B.J) && roped && !p.g) {
      if (p.R.m === 2) { p.R.m = 3; drops(s, i); }
      for (const q of s.P) if (q.R.m === 2 && q.R.k === 3 && q.R.i === i && q.g) q.R.m = 3;
      p.vy = Math.min(p.vy - 1.4, -4.3); p.bu = 0; p.bn = 1;
    } else if ((was & B.J) && !(m & B.J) && p.vy < -2 && !p.bn && !roped) p.vy *= 0.55;
    if (p.vy >= 0) p.bn = 0;

    if (press(B.ACT)) {
      const v = D.vends.findIndex(v => Math.abs(cx(p) - (v.x * T + 16)) < 24 && Math.abs(p.y + p.h - v.y * T) < 20);
      if (v >= 0) { p.k = (p.k + 1) % 4; p.ch = 0; p.pf = 0; if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } }
    }

    if (s.bo && s.bo.st === 3) {
      if (press(B.ACT) && Math.abs(cx(p) - (D.boss.rack * T + 16)) < 26 && p.g) { p.wp = p.wp % 12 + 1; p.wc = 20; }
      if (p.wc) p.wc--;
      const W = WEAPONS[p.wp];
      if (W && p.bq > 0 && --p.bq % 4 === 0) fire(s, i, ax, ay);
      if (W && (m & B.FIRE) && !p.wc && p.by < 0) { fire(s, i, ax, ay); p.wc = W.cd; if (W.burst) p.bq = (W.burst - 1) * 4 + 1; }
    }

    p.pf = 0;
    if (p.k === FIZZ) {
      if (m & B.AB) p.ch = Math.min(40, p.ch + 1);
      else if (p.ch) {
        if (p.fu) { p.vy = -(4.2 + p.ch / 40 * 3); p.bn = 1; p.fu = 0; p.g = 0; p.co = 0; }
        p.ch = 0;
      }
    } else if (p.k === DASH) {
      if (press(B.AB) && p.fu && p.by < 0) { p.ds = 9; p.fu = 0; p.co = 0; }
    } else if (p.k === STRONG) {
      if (press(B.AB)) {
        if (p.ca >= 0) {
          const o = body(s, p.ca); o.by = -1; p.ca = -1;
          if (m & B.DN) { o.vx = p.f * 1.2; o.vy = -1; }
          else {
            const L = Math.sqrt(ax * ax + ay * ay) || 1, pw = o.st ? 6.4 : 5.4;
            o.vx = ax / L * pw; o.vy = Math.min(ay / L * pw, 1) - 0.6; if (o.st) { o.bn = 1; o.g = 0; o.co = 0; }
          }
        } else {
          let best = -1, bd = 26;
          for (const [id, o] of bodies(s)) {
            if (o === p || o.by >= 0 || o.ca >= 0) continue;
            const d = Math.max(Math.abs(cx(o) - cx(p)), Math.abs(cy(o) - cy(p)));
            if (d < bd) { bd = d; best = id; }
          }
          if (best >= 0 && p.by < 0) {
            const o = body(s, best); p.ca = best; o.by = i; o.vx = o.vy = 0;
            if (o.st) release(s, o);
          }
        }
      }
    } else if (m & B.AB) p.pf = 1;

    if ((m & B.G) && !(was & B.G) && p.R.m !== 2) {
      const R = p.R, q = aim(s, D, i, ax, ay, 0.93);
      let dx = ax, d2 = ay;
      if (q) { dx = q.x - cx(p); d2 = q.y - cy(p) + 2; }
      const L = Math.sqrt(dx * dx + d2 * d2) || 1;
      R.m = 1; R.x = cx(p); R.y = cy(p) - 2; R.vx = dx / L; R.vy = d2 / L; R.k = 0; R.i = -1; R.lk = q && (q.p || q.c) ? 1 : 0;
      p.st.grap++; s.grap++;
    }
    if (!(m & B.G) && (p.R.m === 1 || p.R.m === 2)) { if (p.R.m === 2) drops(s, i); p.R.m = 3; }
    if (p.R.m === 2 && p.R.k !== 6) {
      if (m & B.UP) p.R.len = Math.max(24, p.R.len - 1.9);
      if ((m & B.DN) && !p.g) p.R.len = Math.min(RANGE, p.R.len + 1.9);
    }
    if (!(p.ds > 0) && p.by < 0) p.vy += GRAV;
    p.pr = m;
  }
  function drops(s, i) {
    const p = s.P[i];
    if (!p.g && s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i && !q.g)) p.st.drop++;
  }

  function change(s, raw) {
    const q = s.so, a = q.a, b = 1 - a, R = s.P[a].R;
    if (s.P[b].out) return;
    q.la[a] = R.m === 2 ? 1 : 0; q.lu[a] = R.m === 2 && (R.k === 6 || R.k === 7) ? 1 : 0;
    q.lu[b] = 0; q.a = b; q.mu = raw & (B.G | B.J | B.AB | B.ACT);
  }
  function solo(s, v) {
    const q = s.so, raw = v[0];
    if ((raw & B.SW) && !(q.pr & B.SW)) change(s, raw);
    else if (s.P[q.a].out || (s.P[q.a].dead && s.bo && s.bo.st === 3 && !s.P[1 - q.a].dead)) change(s, raw);
    q.pr = raw; q.mu &= raw;
    let m = raw & ~q.mu & ~B.SW;
    const a = q.a, b = 1 - a, p = s.P[b], out = [];
    if (q.la[a]) { if (s.P[a].R.m !== 2 || (m & B.G)) q.la[a] = 0; else m |= B.G; }
    let w = 0, ax = 1, ay = -1;
    if (q.la[b]) { if (p.R.m === 2) w = B.G | (q.lu[b] ? B.UP : 0); else q.la[b] = 0; }
    if (s.bo && s.bo.st === 3 && p.wp) {
      const z = s.bo.wk > 400 ? WEAK[cx(p) < s.bo.x ? 0 : 1] : [0, 0];
      w |= B.FIRE; ax = s.bo.x + z[0] - cx(p); ay = s.bo.y + z[1] - cy(p);
    }
    out[a] = [m, v[1], v[2]]; out[b] = [w, ax, ay];
    return out;
  }

  function step(s, D, inp) {
    s.t++;
    s.inp = inp;
    if (s.so) inp = solo(s, inp[0]);
    if (s.win) { s.win++; return s; }
    machines(s, D, inp);
    if (scene(s, D)) { s.P.forEach((p, i) => { p.pr = inp[i][0]; }); return s; }
    boss(s, D, inp);
    const dy = solids(s, D);
    if (s.bo && s.bo.st === 3) shots(s, D, dy);
    for (let i = 0; i < s.n; i++) control(s, D, dy, i, inp[i]);
    for (const c of s.C) if (c.by < 0) {
      const f = c.vy >= 0 ? floorUnder(s, D, dy, c) : null;
      c.g = f ? 1 : 0; c.sup = f ? f.sup : -1;
      c.vx = toward(c.vx, 0, f ? (f.h === 2 ? 0.03 : 0.25) : 0.01);
      c.vy += GRAV;
    }
    for (let i = 0; i < s.n; i++) ropeFly(s, D, dy, i);
    ropeSolve(s, D, inp);
    for (const p of s.P) if (p.pf && !p.g) {
      const load = s.P.some(q => q.R.m === 2 && q.R.k === 3 && s.P[q.R.i] === p && !q.g);
      p.vy = Math.min(p.vy, load ? 1.15 : 0.85);
    }

    s.P.forEach((p, i) => {
      if (p.dead || p.out || p.by >= 0) { p.dx = 0; return; }
      p.vx = clamp(p.vx, MAXV); p.vy = clamp(p.vy, MAXV);
      if (p.sup >= 0) { const o = body(s, p.sup); if (o && o.dx) { const r = p.rx; moveX(s, D, dy, p, o.dx); p.rx = r; } }
      const pre = p.y + p.h, ds = p.ds;
      const h = moveX(s, D, dy, p, p.vx);
      if (ds) D.ices.forEach((c, j) => { if (!s.I[j] && over({ x: p.x - 4, y: p.y + 1, w: p.w + 8, h: p.h - 2 }, { x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T })) s.I[j] = MELT; });
      if (h) { p.vx = p.R.m === 2 && !p.g ? -p.vx * 0.2 : 0; }
      const f = moveY(s, D, dy, p, p.vy, inp[i][0] & B.DN);
      if (f) {
        if (p.vy > 0 && f.sup >= 100 && s.P[f.sup - 100].pf) { p.vy = -7.2; p.bn = 1; p.fu = 1; }
        else p.vy = 0;
      }
      if (p.vy > 0.5) for (const a of s.P) {
        if (a.R.m !== 2 || a.R.k !== 3 || a === p || a.R.i === i || a.dead) continue;
        const b = s.P[a.R.i], x = cx(p), dx = cx(b) - cx(a), q = (x - cx(a)) / (dx || 1);
        if (Math.abs(dx) < 26 || q < 0.12 || q > 0.88) continue;
        const ly = cy(a) - 2 + (cy(b) - cy(a)) * q, L = Math.sqrt(dx * dx + (cy(b) - cy(a)) ** 2);
        if (L > a.R.len - 14 && pre <= ly + 3 && p.y + p.h >= ly) { p.vy = -8.4; p.bn = 1; p.fu = 1; a.R.w = s.t; }
      }
    });
    for (const c of s.C) if (c.by < 0) {
      if (s.P.some(p => p.R.m === 2 && p.R.k === 4 && s.C[p.R.i] === c)) c.vx = clamp(c.vx, 1.7);
      c.vx = clamp(c.vx, 7); c.vy = clamp(c.vy, MAXV);
      if (moveX(s, D, dy, c, c.vx)) c.vx = 0;
      if (moveY(s, D, dy, c, c.vy)) c.vy = 0;
    }
    s.P.forEach((p, i) => {
      if (p.ca < 0) return;
      const o = body(s, p.ca), nx = Math.round(cx(p) - o.w / 2), ny = p.y - o.h;
      if (hit(D, dy, { x: -99, y: -99, w: o.w, h: o.h }, nx, ny)) {
        if (!hit(D, dy, { x: -99, y: -99, w: o.w, h: o.h }, o.x, o.y) && Math.abs(nx - o.x) < 10 && Math.abs(ny - o.y) < 10) { p.x -= nx - o.x; if (ny < o.y) { p.y += o.y - ny; p.vy = Math.max(0, p.vy); } p.vx = 0; return; }
        o.by = -1; p.ca = -1; return;
      }
      o.x = nx; o.y = ny; o.vx = p.vx; o.vy = 0; o.g = 0;
    });

    s.C.forEach((c, i) => {
      const w = D.waters.some(w => c.x + 8 > w.x * T && c.x + 8 < (w.x + w.w) * T && c.y + 8 > w.y * T);
      if (w || c.y > H) { const h = D.crates[i]; c.x = h.x * T; c.y = h.y * T - T; c.vx = c.vy = 0; if (c.by >= 0) { s.P[c.by].ca = -1; c.by = -1; } }
    });

    s.P.forEach((p, i) => {
      if (p.dead || p.out) return;
      const bx = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
      let die = p.y > H - 20;
      for (const w of D.waters) if (cx(p) > w.x * T && cx(p) < (w.x + w.w) * T && p.y + p.h > w.y * T + 5) die = true;
      for (let a = Math.floor(bx.x / T); a <= Math.floor((bx.x + bx.w - 1) / T); a++) for (let b = Math.floor(bx.y / T); b <= Math.floor((bx.y + bx.h - 1) / T); b++) {
        const c = tile(D, a, b);
        if (c === 3 && p.y + p.h > b * T + 6 || c === 10 && p.y < b * T + 10) die = true;
      }
      for (const j of D.jets) if (jetOn(j, s.t) && over(bx, { x: j.x * T + 3, y: (j.y - j.h) * T, w: 10, h: j.h * T })) die = true;
      D.lavas.forEach((l, j) => { if (p.x > l.x0 * T && p.x < l.x1 * T && p.y + p.h > s.V[j].y + 4) die = true; });
      if (s.bo && s.bo.st === 3) {
        const b = s.bo;
        for (const q of b.pr) if (Math.abs(q.x - cx(p)) < (q.k === 1 ? 8 : 9) && Math.abs(q.y - cy(p)) < (q.k === 1 ? 15 : 12)) { hurt(s, D, i, q.x); break; }
        if (b.sg === 2 && p.y + p.h > D.boss.flood * T + 3) hurt(s, D, i, cx(p));
        if (!b.down && !b.stun && Math.abs(b.x - cx(p)) < 25 && Math.abs(b.y - cy(p)) < 34) hurt(s, D, i, b.x);
      }
      if (die) { kill(s, D, i); return; }
      D.coins.forEach((c, j) => { if (!s.coins[j] && Math.abs(cx(p) - c.x * T - 8) < 15 && Math.abs(cy(p) - c.y * T - 8) < 19) s.coins[j] = 1; });
      const nx = D.cps[s.cp + 1];
      if (nx && p.g && p.x > nx.x * T - 8 && p.x < (nx.x + 5) * T && Math.abs(p.y + p.h - nx.y * T) < 40) s.cm |= 1 << i;
      const e = D.exit;
      if (p.g && Math.abs(cx(p) - e.x * T - 16) < 14 && Math.abs(p.y + p.h - e.y * T) < 6 && s.cp === D.cps.length - 1) { p.out = s.t; release(s, p); if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } }
    });
    if (s.cm === (1 << s.n) - 1) { s.cp++; s.cm = 0; }
    if (s.P.every(p => p.out)) s.win = 1;
    return s;
  }

  const jetOn = (j, t) => (t + j.ph) % j.per < j.on;
  function retry(s, D) { fresh(s, D); }

  return { WEAPONS, WEAK, RING, FOOT, ringOk, bellOk, T, ROWS, H, B, PW, PH, RANGE, MELT, CRUMBLE, REGROW, cx, cy, create, step, retry, aim, targets, anchor, railPos, jetOn, solids, SOLID, tile };
});
