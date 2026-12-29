(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./levels.js'), require('./puzzles.js'));
  else root.Sim = make(root.Levels, root.Puz);
})(typeof self !== 'undefined' ? self : this, function (Levels, Puz) {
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
  const FOOT = { ice: 60, gold: 44, melon: 44, fish: 44, scorp: 40, claw: 52 };
  const FOE = [{ w: 18, h: 15 }, { w: 15, h: 15 }, { w: 18, h: 13 }, { w: 20, h: 15 }, { w: 22, h: 17 }, { w: 24, h: 17 }, { w: 12, h: 11 }];
  const GA = { idle: 0.1, hold: 0.55, hit: 20, coin: 30, ready: 24, form: 480, beam: 84, wind: 30, storm: 112, far: 168, sip: 40, team: 118 };
  const PICK = [1, 2, 3, 5, 10], lives = lv => lv >= 15 ? 5 : 3, HEARTS = 5, OVER = 170, CREW = [1, 1.8, 2.5, 3.1];
  const MINI = { hp: [2, 3, 3, 4], run: [1, 1.5, 1.6, 1.7], see: [112, 240, 250, 260] };
  const REACH = 124, FRAG = 42;

  const CHAOS = {
    moon: ['MOON GRAVITY', 'Everyone floats'], heavy: ['HEAVY LUNCH', 'Too much machboos. Jumps are short'], giant: ['GIANT SNACKS', 'Family size'],
    back: ['BACKWARDS', 'Left is right and right is left'], tied: ['TIED TOGETHER', 'Where one goes, everyone goes'], ice: ['SLIPPERY FLOOR', 'Somebody spilled the laban'],
    rain: ['FALAFEL RAIN', 'Find a roof'], quake: ['EARTHQUAKE', 'Hold on to something'], dark: ['LIGHTS OUT', 'Who forgot to pay the bill?'],
    wind: ['SHAMAL', 'Strong wind, changing its mind'], turbo: ['TURBO KARAK', 'Way too much sugar'], bounce: ['BOUNCY FLOOR', 'Every landing bounces'], chairs: ['MUSICAL CHAIRS', 'You swap places when it rings']
  };
  const CKEYS = Object.keys(CHAOS), CLASH = { moon: 'heavy', heavy: 'moon', tied: 'chairs', chairs: 'tied', back: 'dark', dark: 'back' };
  const CL = { lead: 270, warn: 180, ring: 270 }, HOT = 1320, BIG = { w: 26, h: 42 };

  const cx = p => p.x + p.w / 2, cy = p => p.y + p.h / 2;
  const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  const rope0 = () => ({ m: 0, x: 0, y: 0, vx: 0, vy: 0, k: 0, i: -1, len: 0, w: 0 });

  const mix = a => { a = Math.imul(a ^ (a >>> 15), 0x2c1b3c6d); a = Math.imul(a ^ (a >>> 12), 0x297a2d39); return (a ^ (a >>> 15)) >>> 0; };
  function bag(sd, one) {
    const l = CKEYS.filter(k => !(one && (k === 'tied' || k === 'chairs')));
    for (let i = l.length - 1; i > 0; i--) { const j = mix(sd * 31 + i * 7919) % (i + 1), t = l[i]; l[i] = l[j]; l[j] = t; }
    return l;
  }
  function chaosAt(c, D, so) {
    let z = c.t - CL.lead, k = 0; if (z < 0) return { on: [], next: [], left: -z, len: 1, k: -1 };
    const l = bag(c.sd, so), k0 = q => mix(c.sd * 17 + q * 7919);
    for (;; k++) {
      const v = k0(k), calm = k ? 1500 + v % 2400 : 120 + v % 1500, len = 720 + (v >>> 12) % 420;
      if (z < calm) return { on: [], next: [], left: 0, len: 1, k };
      z -= calm; if (z >= CL.warn + len) { z -= CL.warn + len; continue; }
      const e = [l[k % l.length]]; if (k && (v >>> 5) % 4 === 0) { let q = k + 6; while (e.includes(l[q % l.length]) || CLASH[e[0]] === l[q % l.length]) q++; e.push(l[q % l.length]); }
      return z < CL.warn ? { on: [], next: e, left: CL.warn - z, len, k } : { on: e, next: [], left: CL.warn + len - z, len, k };
    }
  }

  function create(lv, n, ep, kinds, sd) {
    const D = Levels.def(lv, n === 1), P = [];
    for (let i = 0; i < n; i++) {
      P.push({
        x: 0, y: 0, w: PW, h: PH, vx: 0, vy: 0, rx: 0, ry: 0, k: kinds[i] | 0, g: 0, ice: 0, f: 1, co: 0, bu: 0, pr: 0,
        R: rope0(), ch: 0, fu: 1, ds: 0, pf: 0, ca: -1, by: -1, dead: 0, lv: lives(lv), wait: 0, out: 0, sup: -1, dx: 0, bn: 0, inv: 0, hp: 3, wp: 0, rd: 0, wc: 0, bq: 0,
        st: { falls: 0, grap: 0, catch: 0, drop: 0, squash: 0, prank: 0, ride: 0, spill: 0 }, tp: 0, mt: -1, mi: 0, gj: 0, bp: 0, why: '', by2: -1,
        md: -1, ld: 0, ga: 0, cg: 0, am: 0, an: 0, aq: -99, ux: 1, uy: 0, mu: 0, sm: 0, sj: 0, cd: 0, sq: 0
      });
    }
    const s = { lv, n, ep, t: 0, win: 0, P, cp: 0, cm: 0, coins: D.coins.map(() => 0), falls: 0, grap: 0, seen: 0, over: 0, wipes: 0, T: 0, sec: 0, tm: null, pz: [], cz: sd ? { sd, t: 0, e: [], pr: [], tl: 0, ring: -99, k: 0 } : null, ck: null };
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
    s.T = 0; s.LV = D.levers.map(() => 0); s.Q = D.frags.map(() => 0); s.U = D.scales.map(() => 0); s.W = D.winds.map(() => 0);
    s.E = D.foes.map((f, i) => foe(f.k, f.x * T, f.y * T - FOE[f.k].h, i, f.g, s.n));
    s.V = D.lavas.map(l => ({ y: l.y0 * T, on: 0 }));
    if (D.boss) {
      const max = Math.round(D.boss.hp * CREW[s.n - 1]);
      s.bo = { st: 0, t: 0, hp: max, max, x: (D.boss.x0 + 15) * T, y: 20 * T - FOOT[D.boss.type], vx: 0, a: '', at: 0, n: 0, gap: 60, ph: 0, pr: [], sh: [], rain: [], wk: 0, wh: [-99, -99], wo: [-1, -1], bal: 0, down: 0, dcd: 300, bc: 420, hurt: 0, stun: 0, sg: 0, ch: 0, wipe: 0, big: 0, hid: 0, gw: 0, lz: null, rs: 1, bang: -99, sd: 0, sp: 0 };
      for (const p of s.P) p.rd = 0;
    } else s.bo = null;
    Puz.fresh(s, D); s.tm = null;
    s.cm = 0; if (s.cz) s.cz.pr = []; s.ck = D.karak ? { x: 0, y: 0, vx: 0, vy: 0, by: -1, ht: 0, st: 0, lp: -1, t: 0, boom: -99 } : null; if (s.ck) home(s, D);
    for (let i = 0; i < s.P.length; i++) spawn(s, D, i);
  }

  function foe(k, x, y, i, gr, n) {
    return { k, x, y, w: FOE[k].w, h: FOE[k].h, vx: 0, vy: 0, rx: 0, ry: 0, d: 1, dead: 0, hb: -1, thr: 0, by: -1, st: 0, ch: 0, t: 0, rd: -1, bk: 0, aw: 0, hp: k === 6 ? MINI.hp[n - 1] : 1, iv: 0, hu: -1, hx: 0, go: 0, i, gr: gr === undefined ? -1 : gr, g: 0, o: -1 };
  }
  function spawn(s, D, i) {
    const p = s.P[i], c = D.cps[s.cp]; if (p.wait) { p.dead = 99; return; }
    release(s, p); off(s, p); p.w = PW; p.h = PH; p.mi = 0; p.bp = 0;
    p.x = c.x * T + i * 18; p.y = c.y * T - PH; { const q = Puz.place(s, D, i); if (q) { p.x = Math.round(q.x); p.y = q.y; } }
    if (s.bo && s.bo.st === 3) p.x = D.boss.x0 * T + 56 + i * 14;
    p.hp = HEARTS; p.wc = 0; p.bq = 0; p.vx = p.vy = p.rx = p.ry = 0;
    p.dead = 0; p.ch = 0; p.ds = 0; p.pf = 0; p.fu = 1; p.out = 0; p.sup = -1; p.inv = 50; p.tp = 0; p.cg = p.am = p.mu = p.sm = p.sj = p.cd = 0;
    if (p.ca >= 0) body(s, p.ca).by = -1;
    p.ca = -1;
    if (p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; }
  }
  const body = (s, id) => id >= 100 ? s.P[id - 100] : s.C[id];

  function release(s, p) { if (p.R.m) { p.R.m = p.R.m === 1 || p.R.m === 2 ? 3 : p.R.m; } }

  function off(s, p) { if (p.mt >= 0) { const e = s.E[p.mt]; if (e) { e.rd = -1; e.aw = 0; } p.mt = -1; p.mi = 34; } }
  function fling(s, p, vx, vy) { off(s, p); p.vx = vx; p.vy = vy; p.bn = 1; p.g = 0; p.co = 0; p.bb = s.t; }
  function bump(s, i, dir, who) {
    const p = s.P[i]; if (p.inv > 0 || p.bp > 0 || p.dead || p.out || p.by >= 0) return;
    off(s, p); release(s, p); p.vx = dir * 3.1; p.vy = -3.4; p.bn = 1; p.g = 0; p.co = 0; p.ds = 0; p.bp = 45; p.bb = s.t; p.by2 = who === undefined ? -1 : who;
    if (s.ck && s.ck.by === i && s.n > 1) loose(s, i, dir * 1.6, -3.6);
  }
  function home(s, D) { const c = D.cps[s.cp], k = s.ck, q = Puz.place(s, D, -1); k.x = q ? q.x + PW / 2 : (c.x + 4) * T; k.y = q ? q.y + PH - 6 : c.y * T - 6; k.vx = k.vy = 0; k.by = -1; k.st = 0; k.ht = 0; k.lp = -1; k.t = 0; }
  function loose(s, i, vx, vy) { const k = s.ck; k.by = -1; k.st = 1; k.vx = vx; k.vy = vy; k.lp = i; k.t = 0; }
  function smash(s) { const k = s.ck; if (k.st === 2) return; if (k.lp >= 0) s.P[k.lp].st.spill++; k.by = -1; k.st = 2; k.t = 0; k.vx = k.vy = 0; }

  function kill(s, D, i, why, who) {
    const p = s.P[i];
    if (p.dead || p.out || p.inv > 0) return;
    off(s, p); p.why = why || 'fall'; p.who = who === undefined ? -1 : who;
    if (s.ck && s.ck.by === i) { s.ck.lp = i; smash(s); }
    p.st.falls++; s.falls++;
    release(s, p);
    for (const q of s.P) if (q.R.m === 2 && q.R.k === 3 && q.R.i === i) q.R.m = 3;
    if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; }
    if (p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; }
    p.dead = 55; p.vx = p.vy = 0; p.ds = 0; p.pf = 0; p.cg = p.am = p.mu = p.sm = p.sj = 0;
    s.cm &= ~(1 << i);
    if (s.bo && s.bo.st === 3) {
      p.dead = 170;
      if (s.n === 1) { p.dead = 110; calm(s.bo); s.bo.gap = 130; s.bo.pr = []; }
    }
    spend(s, p);
    if (s.V.some(v => v.on)) for (const q of s.P) if (!q.dead) { q.dead = 55; q.why = 'lava'; q.who = -1; off(s, q); release(s, q); if (s.ck && s.ck.by === s.P.indexOf(q)) smash(s); }
  }

  function spend(s, p) {
    if (s.n < 2 || p.wait) return;
    if (p.lv > 0) p.lv--; else { p.wait = 1; p.dead = 99; s.cm &= ~(1 << s.P.indexOf(p)); }
    if (s.P.every(q => q.wait)) s.over = OVER;
  }
  function full(s) { for (const p of s.P) { p.lv = lives(s.lv); if (p.wait) { p.wait = 0; p.dead = 0; } } }
  const atBoss = (s, D) => !!D.boss && s.cp >= D.boss.cp;
  function restart(s, D) { s.over = 0; s.wipes++; if (!atBoss(s, D)) s.cp = 0; full(s); s.V.forEach(v => { v.on = 0; }); fresh(s, D); }
  function giveUp(s, D) {
    if (s.over) return 2; if (s.n < 2 || s.bo && s.bo.st > 0 && s.bo.st !== 3) { fresh(s, D); return 0; }
    if (atBoss(s, D)) { if (s.bo.st === 3) { restart(s, D); return 3; } fresh(s, D); return 0; }
    if (s.P.some(p => p.wait)) { restart(s, D); return 2; }
    for (const p of s.P) if (!p.out) spend(s, p); if (!s.over) fresh(s, D); return 1;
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
    D.blocks.forEach((c, i) => { if (c.c === s.T) out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T, k: 'block', i }); });
    D.frags.forEach((c, i) => { if (s.Q[i] < FRAG) out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: 10, k: 'frag', i }); });
    D.scales.forEach((c, i) => { for (const q of pans(s, c, i)) out.push(q); });
    D.ices.forEach((c, i) => { if (!s.I[i]) out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T, k: 'ice', i }); });
    Puz.solids(s, D, out);
    return out;
  }

  function pans(s, c, i) {
    const u = s.U[i], y = v => Math.round(c.y * T + (v > 0 ? v * c.down : v * c.up));
    return [{ x: c.xa * T, y: y(u), w: c.w * T, h: 8, k: 'pan', i }, { x: c.xb * T, y: y(-u), w: c.w * T, h: 8, k: 'pan', i }];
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
    s.P.forEach((p, i) => { if (!p.dead && !p.out && p.md < 0) out.push([100 + i, p]); });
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

  const ringOk = s => s.bo.dcd <= 0 && !s.bo.down && !s.bo.hid;
  function bellOk(s, D, j) {
    if (!D.boss) return true;
    const ph = D.boss.phases.findIndex(q => q.includes(j));
    return ph < 0 || s.bo.st === 3 && ph === s.bo.ph && s.bo.bc <= 0;
  }
  const leverOk = (s, l) => !l.solo || s.n === 1;
  const chime = (D, j) => D.cords[j].tm || 150;
  function pullLever(s, j) { if (!s.LV[j]) { s.T ^= 1; s.LV = s.LV.map(() => 14); } }
  function targets(s, D, i) {
    const p = s.P[i], out = [];
    for (const h of D.hooks) if (h.c === 4 || h.c - 5 === p.k) out.push({ x: h.x * T + 8, y: h.y * T + 8 });
    D.crumbles.forEach((c, j) => { if (s.X[j] < CRUMBLE) out.push({ x: c.x * T + 8, y: c.y * T + 8 }); });
    D.rails.forEach((r, j) => out.push(railPos(D, s, j)));
    D.cords.forEach((c, j) => { if (bellOk(s, D, j)) out.push({ x: c.x * T + 8, y: c.y * T + 8 }); });
    if (s.bo && s.bo.st === 3 && ringOk(s)) for (const r of RING) out.push({ x: s.bo.x + r[0], y: s.bo.y + r[1], b: 1 });
    s.P.forEach((q, j) => { if (j !== i && !q.dead && !q.out && q.md < 0) out.push({ x: cx(q), y: cy(q), p: 1 }); });
    s.C.forEach(c => out.push({ x: cx(c), y: cy(c), c: 1 }));
    s.E.forEach((e, j) => { if (!e.dead) out.push({ x: cx(e), y: cy(e), e: 1, j, m: e.k === 6 ? 1 : 0 }); });
    D.levers.forEach((l, j) => { if (leverOk(s, l)) out.push({ x: l.x * T + 8, y: l.y * T + 8, l: 1 }); });
    Puz.targets(s, D, out);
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
      const score = q.z ? (1 - c) * 1200 + L * 0.12 + 8 : (1 - c) * 400 + L * 0.35 + (q.c ? 12 : q.m ? 34 : 0);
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
    if (R.k === 8) { const e = s.E[R.i]; return { x: cx(e), y: cy(e), vx: e.vx, vy: e.vy }; }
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
        if (Math.abs(R.x - x) < 12 && Math.abs(R.y - y) < 12) return at(6, j, x, y);
      }
      if (s.bo && s.bo.st === 3 && ringOk(s)) for (let j = 0; j < 2; j++) {
        const x = s.bo.x + RING[j][0], y = s.bo.y + RING[j][1];
        if (Math.abs(R.x - x) < 11 && Math.abs(R.y - y) < 11) return at(7, j, x, y);
      }
      for (let j = 0; j < D.rails.length; j++) {
        const a = railPos(D, s, j);
        if (Math.abs(R.x - a.x) < 10 && Math.abs(R.y - a.y) < 10) return at(5, j, a.x, a.y);
      }
      if (R.zx === undefined) for (let j = 0; j < s.P.length; j++) {
        const q = s.P[j];
        if (j !== i && !q.dead && !q.out && q.md < 0 && Math.abs(R.x - cx(q)) < 12 && Math.abs(R.y - cy(q)) < 16) return at(3, j, 0, 0);
      }
      for (let j = 0; j < s.E.length; j++) {
        const e = s.E[j];
        if (!e.dead && (e.k !== 6 || R.mk === j || !R.mn) && Math.abs(R.x - cx(e)) < 14 && Math.abs(R.y - cy(e)) < 13) return at(8, j, cx(e), cy(e));
      }
      for (let j = 0; j < D.levers.length; j++) {
        const l = D.levers[j], x = l.x * T + 8, y = l.y * T + 8;
        if (R.tl && leverOk(s, l) && Math.abs(R.x - x) < 10 && Math.abs(R.y - y) < 10) { pullLever(s, j); R.m = 3; R.w = s.t; return; }
      }
      if (Puz.tip(s, D, p, i, R)) { R.m = 3; R.w = s.t; return; }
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
      if (p.R.m !== 2 || p.R.k === 8 || p.dead || p.by >= 0 || p.mt >= 0) return;
      const a = anchor(s, D, p.R), b = a.b;
      const reel = inp[i][0] & B.UP, hold = q => q.g && !(q.ice && q.k !== STRONG);
      let wa = p.by >= 0 ? 0 : hold(p) ? 0 : p.g ? 0.4 : 1, wb = 0;
      if (b) {
        if (p.R.k === 4) wb = 1;
        else wb = b.by >= 0 || b.mt >= 0 ? 0 : hold(b) ? 0 : b.g ? 0.4 : 1;
        if (p.g && b.g && p.R.k === 3) { if (reel) { wa = 0; wb = 1; } else { wa = wb = 1; } }
        if (wa + wb === 0) wa = 1;
        if (b.sup === 100 + i || p.sup === 100 + p.R.i) return;
      } else if (wa === 0) wa = 1;
      if (wa + wb === 0) return;
      const dx = cx(p) - a.x, dy = cy(p) - 2 - a.y, L = Math.sqrt(dx * dx + dy * dy);
      if (L < 1) return;
      const C = L - p.R.len, lim = C < 0 ? -C : -Math.min(C * 0.35, 3);
      list.push({ p, b, a, wa, wb, nx: dx / L, ny: dy / L, lim });
    });
    if (has(s, 'tied')) for (let i = 1; i < s.P.length; i++) {
      const p = s.P[i], b = s.P[i - 1]; if (p.dead || b.dead || p.out || b.out || p.by >= 0 || b.by >= 0) { s.cz.tl &= ~(1 << i); continue; }
      const dx = cx(p) - cx(b), dy = cy(p) - cy(b), L = Math.sqrt(dx * dx + dy * dy) || 1; if (L < 100) s.cz.tl |= 1 << i; if (!(s.cz.tl & (1 << i)) || L < 2) continue;
      const C = L - 104; let wa = p.g ? 0 : 1, wb = b.g ? 0 : 1; if (wa + wb === 0) wa = wb = 1;
      list.push({ p, b, a: b, wa, wb, nx: dx / L, ny: dy / L, lim: C < 0 ? -C : -Math.min(C * 0.3, 2.6) });
    }
    const tie = Puz.links(s, D); if (tie) tie.l.forEach(([i, j], q) => {
      const p = s.P[j], b = s.P[i], dx = cx(p) - cx(b), dy = cy(p) - cy(b), L = Math.sqrt(dx * dx + dy * dy) || 1, z = tie.z; if (L < tie.len) z.tl |= 1 << q; if (!(z.tl >> q & 1) || L < 2) return;
      const up = !p.g && b.g && inp[j][0] & B.UP || !b.g && p.g && inp[i][0] & B.UP, C = L - (up ? Math.max(20, L - 2.2) : tie.len); let wa = p.g ? 0 : 1, wb = b.g ? 0 : 1; if (wa + wb === 0) wa = wb = 1;
      list.push({ p, b, a: b, wa, wb, nx: dx / L, ny: dy / L, lim: C < 0 ? -C : -Math.min(C * (up ? 1 : 0.3), 2.6) });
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
  const has = (s, k) => !!s.cz && s.cz.e.includes(k);
  const CALM = ['heist', 'tied', 'body', 'dark', 'boat', 'echo', 'mag', 'tetra', 'red', 'chase'];
  function chaos(s, D) {
    const c = s.cz; if (!c) return;
    const quiet = CALM.includes((D.secs[s.cp] || {}).type) || (D.secs[s.cp] || {}).type === 'mix' && D.secs[s.cp].parts.some(q => CALM.includes(q.type));
    if (quiet) { for (let k = 0, v = chaosAt(c, D, s.n === 1); k < 60 && (v.on.length || v.next.length); k++, v = chaosAt(c, D, s.n === 1)) c.t += v.left; } else c.t++;
    const now = chaosAt(c, D, s.n === 1); c.e = now.on; c.k = now.k;
    if (!c.e.includes('tied')) c.tl = 0;
  }
  function sizes(s, D) {
    for (const p of s.P) {
      if (p.dead || p.out) continue;
      const big = has(s, 'giant') || p.mu > 0 || p.ld;
      if (big && p.w === PW && p.by < 0) { const ny = p.y + PH - BIG.h; for (const d of [-5, 0, -10]) if (!hit(D, solids(s, D), { x: -99, y: -99, w: BIG.w, h: BIG.h }, p.x + d, ny)) { p.x += d; p.y = ny; p.w = BIG.w; p.h = BIG.h; break; } }
      else if (!big && p.w !== PW) { p.x += 5; p.y += BIG.h - PH; p.w = PW; p.h = PH; }
    }
  }
  function pranks(s, D) {
    const c = s.cz; if (!c) return; const now = chaosAt(c, D, s.n === 1);
    if (has(s, 'rain') && c.t % 11 === 0) {
      const live = s.P.filter(p => !p.dead && !p.out), h = mix(c.sd + c.t);
      if (live.length && c.pr.length < 26) { const q = live[h % live.length]; c.pr.push({ x: cx(q) + (h >> 4) % 300 - 150, y: Math.min(0, q.y - 230), vy: 3.6 + (h >> 13) % 20 / 14 }); }
    }
    c.pr = c.pr.filter(q => {
      q.y += q.vy; if (q.y > H || q.y > -8 && SOLID[tile(D, Math.floor(q.x / T), Math.floor((q.y + 6) / T))]) return false;
      for (let i = 0; i < s.P.length; i++) { const p = s.P[i]; if (!p.dead && !p.out && q.x > p.x - 6 && q.x < p.x + p.w + 6 && q.y > p.y - 4 && q.y < p.y + p.h) { bump(s, i, q.x < cx(p) ? 1 : -1); return false; } }
      return true;
    });
    if (has(s, 'quake') && c.t % 150 === 0) s.P.forEach((p, i) => { if (!p.dead && !p.out && p.g && p.by < 0) { off(s, p); p.vy = -3.1; p.vx += (mix(c.sd + c.t + i) % 2 ? 1 : -1) * 1.3; p.bn = 1; p.g = 0; p.co = 0; } });
    if (has(s, 'chairs') && now.left % CL.ring === 0 && now.left < now.len) {
      const live = s.P.filter(p => !p.dead && !p.out && p.by < 0 && p.mt < 0);
      if (live.length > 1) {
        const at = live.map(p => ({ x: cx(p), y: p.y + p.h, vx: p.vx, vy: p.vy, g: p.g })); c.ring = s.t;
        live.forEach((p, i) => { const q = at[(i + 1) % at.length]; if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } p.w = PW; p.h = PH; p.x = Math.round(q.x - PW / 2); p.y = q.y - PH; p.vx = q.vx; p.vy = q.vy; p.g = q.g; p.rx = p.ry = 0; p.ds = 0; });
        for (const p of s.P) release(s, p);
      }
    }
  }
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));

  function machines(s, D, inp) {
    const bs = bodies(s);
    for (const e of s.E) if (!e.dead) bs.push([-1, e]);
    D.plates.forEach((pl, i) => {
      const r = { x: pl.x * T, y: pl.y * T - 3, w: pl.w * T, h: 4 };
      const c = bs.filter(([, b]) => b.by < 0 && b.y + b.h <= pl.y * T && over({ x: b.x, y: b.y, w: b.w, h: b.h + 1 }, r)).length;
      const need = pl.all ? s.n : 1;
      s.S[i] = c >= need || (pl.latch && s.S[i]) ? pl.tm || 1 : Math.max(0, s.S[i] - 1);
    });
    const pull = D.cords.map(() => 0);
    s.P.forEach((p, i) => { if (p.R.m === 2 && p.R.k === 6 || !p.dead && !p.out && (p.ds > 0 || p.sm)) D.cords.forEach((c, j) => { if (p.R.m === 2 && p.R.k === 6 ? p.R.i === j : bellOk(s, D, j) && Math.abs(c.x * T + 8 - cx(p)) < 22 && Math.abs(c.y * T + 8 - cy(p)) < 26) pull[j] = 1; }); });
    s.K = s.K.map((v, i) => pull[i] ? 15 + chime(D, i) : v > 15 ? v - 1 : 0);
    const one = q => { const n = +q.slice(1); return q[0] === 'Z' ? s.pz[n].ok : q[0] === 'P' ? s.S[n] : q[0] === 'E' ? s.E.every(e => e.gr !== n || e.dead) : s.K[n] >= 15; };
    const on = src => src.some(one), all = src => src.every(one);
    s.LV = s.LV.map(v => Math.max(0, v - 1));
    s.W = D.winds.map(w => (w.src ? on(w.src) : w.per ? (s.t + (w.ph || 0)) % w.per < w.on : true) ? 1 : 0);
    D.frags.forEach((c, i) => {
      const r = { x: c.x * T, y: c.y * T - 1, w: c.w * T, h: 10 };
      if (s.Q[i] || s.P.some(p => !p.dead && p.g && p.y + p.h === c.y * T && over({ x: p.x, y: p.y, w: p.w, h: p.h + 1 }, r))) s.Q[i]++;
      if (s.Q[i] >= FRAG + 170 && !bs.some(([, b]) => over(b, r))) s.Q[i] = 0;
    });
    D.scales.forEach((c, i) => {
      const old = pans(s, c, i), w = r => bs.filter(([, b]) => b.by < 0 && b.y + b.h === Math.round(r.y) && b.x < r.x + r.w && b.x + b.w > r.x);
      const A = w(old[0]), Z = w(old[1]), sum = l => l.reduce((a, [, b]) => a + 1 + (b.ca >= 0 ? 1 : 0), 0);
      const goal = Math.sign(sum(A) - sum(Z)), step = 0.011, dy = solids(s, D).filter(q => q.k !== 'pan');
      let u = s.U[i]; if (A.length + Z.length) u = goal > u ? Math.min(goal, u + step) : Math.max(goal, u - step); else u = toward(u, 0, 0.012);
      s.U[i] = Math.round(u * 4096) / 4096;
      const now = pans(s, c, i);
      [A, Z].forEach((l, k) => {
        const d = now[k].y - old[k].y;
        for (const [, b] of l) if (d && !hit(D, dy, b, b.x, b.y + d)) b.y += d;
        if (d < 0) for (const [, b] of bs) if (b.by < 0 && b.x < now[k].x + now[k].w && b.x + b.w > now[k].x && b.y + b.h > now[k].y && b.y + b.h <= old[k].y + 7 && !hit(D, dy, b, b.x, now[k].y - b.h)) { b.y = now[k].y - b.h; b.vy = Math.min(b.vy, 0); }
      });
    });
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
      if (!s.I[i] || c.crack) return;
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
      if (v.on) { v.y = Math.max(l.y1 * T, v.y - l.sp * (s.n === 1 ? 0.7 : 1) * (s.cz && s.cz.e.length ? 0.4 : 1)); if (s.cp !== l.cp) { v.on = 0; v.y = l.y0 * T; } }
      else v.y = l.y0 * T;
    });
  }

  const snap = v => Math.round(v * 16) / 16;
  const PLAN = {
    ice: [['lob', 'slam', 'lob', 'rain'], ['slam', 'ring', 'rain', 'lob', 'flood'], ['slam', 'flood', 'ring', 'slam', 'rain', 'lob']],
    melon: [['roll', 'lob', 'slam'], ['roll', 'ring', 'slam', 'lob'], ['roll', 'slam', 'rain', 'roll', 'ring']],
    fish: [['dive', 'lob', 'flood'], ['dive', 'ring', 'flood', 'lob'], ['dive', 'flood', 'ring', 'dive', 'lob']],
    scorp: [['gust', 'burrow', 'lob'], ['burrow', 'gust', 'ring', 'slam'], ['burrow', 'gust', 'rain', 'burrow', 'ring']],
    claw: [['claw', 'sweep', 'lob'], ['sweep', 'claw', 'ring', 'slam'], ['claw', 'sweep', 'flood', 'claw', 'ring']],
    gold: [['lob', 'rain', 'slam', 'flood'], ['flood', 'ring', 'slam', 'lob', 'rain'], ['slam', 'ring', 'flood', 'rain', 'slam', 'lob']]
  };
  const LEN = { roll: 215, dive: 170, burrow: 175, gust: 150, claw: 190, sweep: 225, lob: 110, slam: 130, rain: 130, ring: 90, flood: 250 };
  const DIRS = Array.from({ length: 14 }, (_, i) => [snap(Math.cos(i / 14 * 6.28319) * 2), snap(Math.sin(i / 14 * 6.28319) * 2)]);

  function harm(s, v, kind) {
    const b = s.bo;
    if (b.st !== 3 || b.hp <= 0 || b.hid) return;
    if (b.sd) { b.tink = s.t; return; }
    b.hp = Math.max(0, b.hp - (b.down && kind !== 'big' ? v * 2 : v));
    b.hurt = 6;
    if (kind === 'big') { b.big = s.t; b.stun = 70; calm(b); b.gap = 60; }
  }
  function calm(b) { b.a = ''; b.sg = 0; b.rain = []; b.hid = 0; b.gw = 0; b.lz = null; b.vx = 0; }
  function struck(s, w, sh, v) {
    const b = s.bo, open = b.wk > 400;
    if (open) for (let k = 0; k < 2; k++) {
      const dx = sh.x - b.x - WEAK[k][0], dy = sh.y - b.y - WEAK[k][1];
      if (dx * dx + dy * dy < 17 * 17) {
        b.wh[k] = s.t; b.wo[k] = sh.o;
        if (s.t - b.wh[1 - k] < 40 && (b.wo[1 - k] !== sh.o || s.n === 1)) { b.wk = 0; b.wh = [-99, -99]; harm(s, b.max * 0.06, 'big'); return; }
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
    if (p.inv > 0 || p.dead || p.out) return;
    if (--p.hp <= 0) { kill(s, D, i, 'boss'); return; }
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
  function enter(s, D) { s.E = []; s.P.forEach((p, i) => { spawn(s, D, i); p.R.m = 0; }); }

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
    if (b.hp <= 0) { b.st = 4; b.t = 0; b.pr = []; b.sh = []; calm(b); b.down = 0; b.y = floor; s.E = []; for (const p of s.P) { p.R.m = 0; p.vx = p.vy = 0; p.lv = lives(s.lv); p.wait = 0; if (p.dead) spawn(s, D, s.P.indexOf(p)); } return; }
    if (!b.sp && b.hp <= b.max * 0.5 && D.puz.some(q => q.boss)) { b.sp = 1; b.sd = 1; b.st0 = s.t; calm(b); b.gap = 150; b.pr = []; b.down = b.stun = 0; }
    if (b.sd && D.puz.every((q, i) => !q.boss || s.pz[i].ok)) { b.sd = 0; b.brk = s.t; b.down = 300; b.big = s.t; calm(b); b.pr = []; for (const p of s.P) if (p.R.m === 2 && p.R.k === 7) p.R.m = 3; }
    const ph = b.hp < b.max * 0.33 ? 2 : b.hp < b.max * 0.66 ? 1 : 0;
    if (ph > b.ph) { b.ph = ph; calm(b); b.gap = 70; b.n = 0; b.bc = 500; s.K = s.K.map(() => 0); DIRS.forEach(q => b.pr.push({ x: b.x, y: b.y, vx: q[0], vy: q[1], k: 3, l: 160 })); }

    if (b.down) { b.down--; b.vx = 0; b.y = toward(b.y, floor, 6); if (!b.down) { b.dcd = 780; b.gap = 40; } return; }
    const pull = b.sd ? 0 : s.P.filter((p, i) => p.R.m === 2 && p.R.k === 7 && !p.dead && (inp[i][0] & B.UP)).length;
    b.bal = pull >= Math.min(2, s.n) ? b.bal + 0.7 + pull * 0.35 : Math.max(0, b.bal - 0.35);
    if (b.bal >= 100) { b.bal = 0; b.down = 330; calm(b); b.pr = []; for (const p of s.P) if (p.R.m === 2 && p.R.k === 7) p.R.m = 3; return; }
    if (!b.sd && d.phases[b.ph].every(k => s.K[k] >= 15) && b.bc <= 0) { if (++b.ch >= 35) { b.ch = 0; b.bc = 1300; harm(s, b.max * 0.07, 'big'); for (const p of s.P) if (p.R.m === 2 && p.R.k === 6) p.R.m = 3; } } else b.ch = 0;
    if (b.stun) { b.stun--; b.vx = 0; b.y = toward(b.y, floor, 5); return; }
    b.wk = (b.wk + 1) % 640;

    if (!b.a) {
      b.vx = 0; b.y = toward(b.y, floor, 5);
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
    } else if (b.a === 'roll') {
      if (at === 0) b.rs = b.x < (d.x0 + 15) * T ? 1 : -1;
      if (at >= 45) {
        b.vx = b.rs * (2.6 + b.ph * 0.5); b.x = snap(b.x + b.vx);
        if (b.x > (d.x1 - 2.5) * T) { b.x = (d.x1 - 2.5) * T; b.rs = -1; b.bang = s.t; } else if (b.x < (d.x0 + 2.5) * T) { b.x = (d.x0 + 2.5) * T; b.rs = 1; b.bang = s.t; }
      }
    } else if (b.a === 'dive') {
      if (at < 40) { b.hid = at > 12 ? 1 : 0; b.y = floor + at * 3; }
      if (at === 40) { b.rs = tgt && cx(tgt) < (d.x0 + 15) * T ? 1 : -1; b.x = (d.x0 + (b.rs > 0 ? 3 : 27)) * T; for (const p of s.P) if (p.R.m === 2 && p.R.k === 7) p.R.m = 3; }
      if (at >= 85 && at <= 149) { b.hid = 0; const u = (at - 85) / 64; b.vx = b.rs * 6; b.x = snap(b.x + b.vx); b.y = floor + 40 * (1 - Math.min(1, u * 6)) - 4 * u * (1 - u) * 150; }
      if (at === 150) { b.y = floor; b.vx = 0; b.bang = s.t; for (const sd of [-1, 1]) b.pr.push({ x: b.x + sd * 20, y: 20 * T - 7, vx: sd * 2.4, vy: 0, k: 1 }); }
    } else if (b.a === 'burrow') {
      if (at < 40) { b.hid = at > 12 ? 1 : 0; b.y = floor + at * 3; }
      if (at === 40) for (const p of s.P) if (p.R.m === 2 && p.R.k === 7) p.R.m = 3;
      if (at >= 40 && at < 95 && tgt) b.x = snap(b.x + clamp(Math.max((d.x0 + 3) * T, Math.min((d.x1 - 3) * T, cx(tgt))) - b.x, 4));
      if (at >= 118 && at <= 158) { b.hid = 0; const u = (at - 118) / 40; b.y = floor + 70 * (1 - Math.min(1, u * 5)) - 4 * u * (1 - u) * 70; }
      if (at === 118) { b.bang = s.t; for (const v of [-2.2, -1.1, 1.1, 2.2]) b.pr.push({ x: b.x, y: 19 * T, vx: v, vy: -4.2, k: 0 }); }
      if (at === 159) b.y = floor;
    } else if (b.a === 'gust') {
      if (at === 0) b.rs = b.n % 2 ? 1 : -1;
      b.gw = at > 34 && at < 140 ? b.rs * 0.11 : 0;
      if (at === 50 || at === 78 || at === 106) b.pr.push({ x: (b.rs > 0 ? d.x0 + 1 : d.x1 - 1) * T, y: (at === 78 ? 17.4 : 19) * T, vx: b.rs * 3.2, vy: 0, k: 3, l: 160 });
    } else if (b.a === 'claw') {
      const z = at % 60;
      if (at < 180 && z === 8 && tgt) { const q = live[(b.n + (at / 60 | 0)) % live.length]; b.rain = [snap(cx(q))]; }
      if (at < 180 && z === 46 && b.rain.length) { for (const o of [-13, 0, 13]) b.pr.push({ x: b.rain[0] + o, y: -20, vx: 0, vy: 8, k: 4 }); b.rain = []; }
    } else if (b.a === 'sweep') {
      const z = at % 75, hi = ((at / 75 | 0) + b.n) % 2;
      b.lz = at < 225 && z < 66 ? [hi ? 13.2 * T : 19.2 * T, z < 48 ? 0 : 1] : null;
    } else if (b.a === 'flood') b.sg = at < 80 ? 1 : at < 220 ? 2 : 0;
    if (b.at >= LEN[b.a]) { calm(b); b.gap = b.sd ? 210 : 84 - b.ph * 16; }
  }

  function act(s, p, n) { p.an = n; p.aq = s.t; }
  function strike(s, D, p, i, test, pow, dmg, shove) {
    let n = 0;
    for (const e of s.E) if (!e.dead && e.k !== 5 && e.rd < 0 && (pow || e.k !== 3 || e.st || e.hb >= 0) && test(cx(e), cy(e), e.w / 2)) { if (wound(s, e, 'power', pow ? 9 : 1, i, Math.sign(cx(e) - cx(p)) || p.f)) p.st.squash++; n++; }
    const b = s.bo;
    if (b && b.st === 3 && dmg && test(b.x, b.y, BR)) { harm(s, dmg); b.hu = i; b.hw = s.t; n++; }
    if (shove) s.P.forEach((q, j) => { if (j !== i && !q.dead && !q.out && q.by < 0 && test(cx(q), cy(q), 8)) shove(q, j); });
    D.cords.forEach((c, j) => { if (bellOk(s, D, j) && test(c.x * T + 8, c.y * T + 8, 10)) s.K[j] = 15 + chime(D, j); });
    Puz.struck(s, D, test, pow, i);
    if (pow) D.ices.forEach((c, j) => { if (!s.I[j] && !c.crack && test((c.x + c.w / 2) * T, Math.max(c.y * T, Math.min((c.y + c.h) * T, cy(p))), c.w * 8)) s.I[j] = MELT; });
    return n;
  }
  const ball = (x, y, R) => (a, b, w) => (a - x) * (a - x) + (b - y) * (b - y) < (R + w) * (R + w);
  const ray = (x, y, ux, uy, L, R) => (a, b, w) => { const u = (a - x) * ux + (b - y) * uy, v = (a - x) * uy - (b - y) * ux; return u > -8 && u < L + w && Math.abs(v) < R + w; };
  const front = (p, L, R) => (a, b, w) => { const u = (a - cx(p)) * p.f; return u > -10 && u < L + w && Math.abs(b - cy(p)) < R + w; };
  function shock(s, D, p, i, R, dmg, pow) { return strike(s, D, p, i, ball(cx(p), p.y + p.h - 8, R), pow, dmg, pow ? (q, j) => { if (q.g) { fling(s, q, (cx(q) < cx(p) ? -1 : 1) * 1.6, -6); q.by2 = i; } } : null); }
  function reach(s, D, dy, x, y, ux, uy, L) {
    let q = 0; for (; q < L; q += 6) { const X = x + ux * q, Y = y + uy * q; if (SOLID[tile(D, Math.floor(X / T), Math.floor(Y / T))]) break; if (dy.some(z => z.k !== 'ice' && z.k !== 'crumble' && X > z.x && X < z.x + z.w && Y > z.y && Y < z.y + z.h)) break; }
    return q;
  }
  function point(p, inp) {
    const L = Math.sqrt(inp[1] * inp[1] + inp[2] * inp[2]) || 1, d = inp[0] & B.DN;
    p.ux = d ? 0 : snap(inp[1] / L); p.uy = d ? 1 : snap(inp[2] / L); if (Math.abs(p.ux) > 0.25) p.f = p.ux > 0 ? 1 : -1;
  }
  function power(s, D, dy, p, i, inp) {
    const m = inp[0], down = m & B.AB, was = p.pr & B.AB;
    if (p.by >= 0) { p.cg = p.ch = 0; return; }
    if (p.mu) {
      p.cg = 0;
      if (down && p.ca >= 0 && !was) toss(s, p, inp);
      else if (down && !(p.cd > 0)) { if (Math.abs(inp[1]) > 12) p.f = inp[1] > 0 ? 1 : -1; p.cd = 4; act(s, p, 7); strike(s, D, p, i, front(p, 46, 18), 1, 4.5, (q, j) => bump(s, j, p.f, i)); }
      return;
    }
    if (down) {
      if (!was) p.cg = 0; p.cg++;
      if (p.k === FIZZ) p.ch = Math.min(40, p.ch + 1);
      if (p.k === GLIDE) {
        if (p.cg === 1) { p.sm = 0; p.ch = p.g; }
        p.pf = 1;
        if (!p.g && p.ga >= 100 && p.cg >= GA.ready && p.cg < GA.ready + 50) { p.vy = Math.min(p.vy, -1.1); p.bn = 1; }
      }
      return;
    }
    const c = p.cg; if (!c) return;
    p.cg = 0; const full = p.ga >= 100 && c >= GA.ready && p.ca < 0 && !(p.k === GLIDE && p.g && !p.ch);
    point(p, inp);
    if (full && duo(s, p, i)) return;
    if (full) {
      p.ga = 0; p.ch = 0;
      if (p.k === GLIDE) { if (p.g) { p.vy = -6.6; p.bn = 1; p.g = 0; p.co = 0; } else p.vy = Math.min(p.vy, 1); p.sm = 2; act(s, p, 9); return; }
      if (p.R.m) release(s, p);
      p.am = p.k === FIZZ ? GA.beam : p.k === DASH ? GA.storm : GA.sip; p.vx = p.vy = 0; p.ds = 0; act(s, p, p.k === FIZZ ? 2 : p.k === DASH ? 4 : 6); return;
    }
    if (p.k === FIZZ) {
      const h = p.ch; p.ch = 0;
      if (p.cd > 0 && !p.fu) return;
      act(s, p, 1); p.cd = 18;
      const x = cx(p), y = cy(p), L = reach(s, D, dy, x, y, p.ux, p.uy, 84 + h); p.len = L;
      strike(s, D, p, i, ray(x, y, p.ux, p.uy, L, 9), 0, 12, (q) => { q.vx += p.ux * 2; });
      if (p.uy > 0.35 && p.fu) { p.vy = -(4.2 + h / 40 * 3); p.bn = 1; p.fu = 0; p.g = 0; p.co = 0; }
      else if (!p.g) p.vx -= p.ux * 1.3;
    } else if (p.k === DASH) {
      if (p.fu) { p.f = m & B.R ? 1 : m & B.L ? -1 : p.f; p.ds = 9; p.fu = 0; p.co = 0; act(s, p, 3); }
    } else if (p.k === STRONG) {
      if (p.ca >= 0) { toss(s, p, inp); return; }
      let best = -1, bd = 26;
      for (const [id, o] of bodies(s)) {
        if (o === p || o.by >= 0 || o.ca >= 0 || o.mt >= 0 || o.am > 0) continue;
        const d = Math.max(Math.abs(cx(o) - cx(p)), Math.abs(cy(o) - cy(p)));
        if (d < bd) { bd = d; best = id; }
      }
      if (best >= 0) { const o = body(s, best); p.ca = best; o.by = i; o.vx = o.vy = 0; if (o.st) release(s, o); return; }
      if (p.cd > 0) return;
      p.cd = 14; act(s, p, 5); strike(s, D, p, i, front(p, 32, 15), 0, 15, (q, j) => bump(s, j, p.f, i));
    } else if (c < 10 && (!p.g || p.ch)) {
      if (p.g) { if (!p.cd) { p.cd = 20; act(s, p, 10); shock(s, D, p, i, 36, 14, 0); } }
      else if (p.R.m !== 2) { p.sm = 1; p.vy = Math.max(p.vy, 3); act(s, p, 8); }
    }
  }
  const able = (p, o) => o !== p && !o.dead && !o.out && !o.wait && o.by < 0 && o.ca < 0 && !o.am && !o.mu && o.md < 0 && o.mt < 0 && o.ga >= 100 && o.cg >= GA.ready / 2 && Math.abs(cx(o) - cx(p)) < 110 && Math.abs(cy(o) - cy(p)) < 90;
  function duo(s, p, i) {
    if (s.tm || p.md >= 0) return false; const j = s.P.findIndex(o => able(p, o)); if (j < 0) return false;
    const o = s.P[j], a = p.k < o.k ? i : j, b = a === i ? j : i;
    s.tm = { a, b, k: s.P[a].k * 4 + s.P[b].k, t: 0, f: p.f, x: Math.round((cx(p) + cx(o)) / 2), y: Math.round(Math.max(p.y + p.h, o.y + o.h)) - 13, h: 0 };
    for (const q of [p, o]) { q.ga = q.cg = q.ch = q.ds = q.pf = q.sm = 0; release(s, q); q.vx = q.vy = 0; act(s, q, 17); } p.st.duo = (p.st.duo || 0) + 1; return true;
  }
  const RAIN = t => ((t * 97) % 440) - 220;
  function combo(s, D) {
    const m = s.tm; if (!m) return; const p = s.P[m.a], o = s.P[m.b]; if (++m.t > GA.team || p.dead || o.dead) { s.tm = null; return; }
    const t = m.t, x = m.x, y = m.y, hit = (test, d) => { const b = s.bo ? s.bo.hp : 0, n = strike(s, D, p, m.a, test, 1, d, null); if (n || s.bo && s.bo.hp < b) m.h = t; };
    if (t < 30 || t > 104) return;
    if (m.k === 1) { if (t % 6 === 0) hit(ball(x, y - 10, 60 + (t - 30) * 1.7), 19); }
    else if (m.k === 2) { if (t % 5 === 0) hit(ball(x + m.f * (t - 26) * 4.6, y - 4, 48), 34); }
    else if (m.k === 3) { if (t % 5 === 0) hit((a, b, w) => Math.abs(a - x) < 232 + w && b < y + 40 && b > y - 260, 16); }
    else if (m.k === 6) { if (t === 52 || t === 70 || t === 88) hit((a, b, w) => { const u = (a - x) * m.f; return u > -20 && u < 270 + w && Math.abs(b - y + 20) < 74 + w; }, 80); }
    else if (m.k === 7) { if (t % 5 === 0) { const r = 24 + (t - 30) * 2.6; hit((a, b, w) => b < y + 30 && b > y - 170 && Math.min(Math.abs(a - x - r), Math.abs(a - x + r)) < 44 + w, 22); } }
    else if (t === 40 || t === 62 || t === 84) { const n = (t - 18) / 22 | 0; hit((a, b, w) => Math.abs(a - x) < 100 * n + w && Math.abs(b - y) < 84 + w, 80); }
  }
  function toss(s, p, v) {
    const o = body(s, p.ca), m = v[0]; o.by = -1; p.ca = -1;
    if (m & B.DN) { o.vx = p.f * 1.2; o.vy = -1; return; }
    const L = Math.sqrt(v[1] * v[1] + v[2] * v[2]) || 1, pw = o.st ? 6.4 : 5.4;
    o.vx = v[1] / L * pw; o.vy = Math.min(v[2] / L * pw, 1) - 0.6; if (o.st) { o.bn = 1; o.g = 0; o.co = 0; }
  }
  const scatter = a => a < 15 ? 0 : a < 34 ? GA.far * (1 - Math.pow(1 - (a - 15) / 19, 3)) : a < 78 ? GA.far * (1 + Math.sin((a - 34) * 0.14) * 0.06) : a < 104 ? GA.far * (1 - Math.pow((a - 78) / 26, 2.4)) : 0;
  function ult(s, D, dy, p, i, inp) {
    const m = inp[0], dir = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0); p.inv = Math.max(p.inv, 3); p.g = 0; p.sup = -1; p.pf = 0; p.am--;
    if (p.k === FIZZ) {
      const a = GA.beam - p.am;
      if (a <= GA.wind) { p.vx = p.vy = 0; return true; }
      const x = cx(p), y = cy(p), up = p.uy > 0.35;
      p.len = reach(s, D, dy, x, y, p.ux, p.uy, 250);
      strike(s, D, p, i, ray(x, y, p.ux, p.uy, p.len, 17), 1, a % 2 ? 3.4 : 0, (q, j) => { q.vx += p.ux * 0.9; q.vy += p.uy * 0.5 - 0.1; q.bb = s.t; q.by2 = i; if (q.g) q.vy = -1.2; q.bn = 1; });
      if (up && a <= GA.wind + 18) { p.vy = -4.7; p.vx = dir * RUN; }
      else if (up) { p.vy += GRAV; p.vx = toward(p.vx, dir * RUN, 0.2); }
      else { p.vx = -p.ux * 0.35; p.vy = 0; }
      return true;
    }
    if (p.k === DASH) {
      const a = GA.storm - p.am, x = cx(p), y = cy(p), R = scatter(a);
      p.vy = 0; p.vx = a < 14 || a > 100 ? 0 : toward(p.vx, dir * 1.3, 0.12);
      const see = (q, v, w) => (q - x) * (q - x) + (v - y) * (v - y) < (R + w) * (R + w) && clear(D, dy, x, y, q, v, 3);
      if (a === 15) act(s, p, 16);
      if (a > 15 && a < 102 && a % 6 === 0) strike(s, D, p, i, see, 1, 6.5, a === 18 ? (q, j) => bump(s, j, cx(q) < x ? -1 : 1, i) : null);
      if (p.am === 0) { act(s, p, 14); p.fu = 1; p.inv = Math.max(p.inv, 24); strike(s, D, p, i, ball(x, y, 74), 1, 38); }
      return true;
    }
    p.vx = 0; p.vy = 0;
    if (p.am === 8) { act(s, p, 15); const x = cx(p), y = cy(p); strike(s, D, p, i, (a, b, w) => { const u = (a - x) * p.f; return u > -14 && u < 170 + w && Math.abs(b - y) < 26 + u * 0.35 + w; }, 1, 70, (q, j) => { fling(s, q, p.f * 6.5, -5); q.by2 = i; }); }
    if (p.am === 0) { p.mu = GA.form; p.ga = 0; }
    return true;
  }
  function control(s, D, dy, i, inp) {
    const p = s.P[i], [m, ax, ay] = inp, press = b => (m & b) && !(p.pr & b), was = p.pr;
    if (p.inv) p.inv--;
    if (p.wait) { p.pr = m; p.dead = 99; return; }
    if (p.dead) { p.pr = m; if (--p.dead === 0) { if (s.V.some(v => v.on)) { s.V.forEach(v => { v.on = 0; }); fresh(s, D); } else if (s.bo && s.bo.wipe) fresh(s, D); else spawn(s, D, i); } return; }
    if (p.out) { p.pr = m; return; }
    if (s.tm && (s.tm.a === i || s.tm.b === i)) { p.inv = Math.max(p.inv, 20); p.vx = p.vy = 0; p.pr = m; p.cg = 0; const f = i === s.tm.a ? -1 : 1, X = s.tm.x + f * 13 - p.w / 2; if (!hit(D, dy, p, X, p.y)) p.x = Math.round(toward(p.x, X, 2)); return; }
    if (press(B.QUIT)) { p.inv = 0; p.pr = m; kill(s, D, i, 'quit'); return; }
    if (p.mi) p.mi--; if (p.bp) p.bp--; if (p.cd) p.cd--; if (p.mu && --p.mu === 0) act(s, p, 13);
    if (p.st.squash > p.sq) { p.ga += GA.hit * (p.st.squash - p.sq); } p.sq = p.st.squash;
    if (!p.am && !p.mu) p.ga += GA.idle + (p.cg > 5 ? GA.hold : 0);
    p.ga = p.ga > 100 ? 100 : snap(p.ga);
    if (p.mt >= 0) {
      p.st.ride++; p.bu = p.co = p.ch = p.pf = p.cg = 0; p.ds = 0;
      const hop = press(B.ACT) || press(B.J) && (m & B.DN);
      p.gj = press(B.J) && !hop ? 9 : Math.max(0, p.gj - 1);
      if (hop || press(B.G)) { const e = s.E[p.mt]; fling(s, p, e.vx * 0.6, hop ? -4.2 : -3); }
      else { p.pr = m; return; }
    }
    if (p.am > 0 && ult(s, D, dy, p, i, inp)) { p.pr = m; return; }
    const run = RUN * (has(s, 'turbo') ? 1.6 : 1) * (p.mu ? 1.3 : 1), cup = s.ck && s.ck.by === i;
    const roped = p.R.m === 2 || s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i);
    const dir = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0);
    if (dir) p.f = dir;
    const f = p.vy >= 0 && p.by < 0 ? floorUnder(s, D, dy, p, m & B.DN) : null;
    p.g = f ? 1 : 0; p.ice = f && (f.h === 2 || has(s, 'ice')) ? 1 : 0; p.sup = f ? f.sup : -1;
    if (p.g) { p.co = 6; p.fu = 1; } else p.co = Math.max(0, p.co - 1);
    if (p.ds > 0) {
      if (s.bo && s.bo.st === 3 && Math.abs(s.bo.x - cx(p)) < 46 && Math.abs(s.bo.y - cy(p)) < 44) { harm(s, 18); p.ds = 1; p.f = cx(p) < s.bo.x ? -1 : 1; p.inv = Math.max(p.inv, 14); }
      Puz.struck(s, D, (x, y, r) => Math.abs(x - cx(p)) < 20 + r && Math.abs(y - cy(p)) < 18 + r, 0, i); p.ds--; p.vx = p.f * 5.8; p.vy = 0;
      if (!p.ds) p.vx = p.f * 2.4;
    } else if (p.g) p.vx = toward(p.vx, dir * run, p.ice ? 0.055 : 0.38);
    else if (dir && (Math.abs(p.vx) < run || Math.sign(p.vx) !== dir)) p.vx += dir * (roped ? 0.1 : 0.17);
    else if (!roped) p.vx = toward(p.vx, dir * run, 0.02);
    else if (!dir) p.vx *= 0.985;

    p.bu = press(B.J) ? 7 : Math.max(0, p.bu - 1);
    if (p.bu && p.by >= 0) { s.P[p.by].ca = -1; p.by = -1; p.vy = -JUMPV; p.bu = 0; }
    else if (p.bu && p.co && !(p.ds > 0)) { p.vy = -JUMPV; p.bu = p.co = 0; p.g = 0; p.sup = -1; p.sj = p.mu ? 1 : 0; }
    else if (press(B.J) && roped && !p.g) {
      if (p.R.m === 2) { p.R.m = 3; drops(s, i); }
      for (const q of s.P) if (q.R.m === 2 && q.R.k === 3 && q.R.i === i && q.g) q.R.m = 3;
      p.vy = Math.min(p.vy - 1.4, -4.3); p.bu = 0; p.bn = 1;
    } else if ((was & B.J) && !(m & B.J) && p.vy < -2 && !p.bn && !roped) p.vy *= 0.55;
    if (p.sj) { if (!(m & B.J)) p.sj = 0; else if (++p.sj > 7) { p.sj = 0; p.vy = -8.4; p.bn = 1; act(s, p, 12); } }
    if (p.vy >= 0) p.bn = 0;
    if (p.sm) { if (p.g) { const z = p.sm; p.sm = 0; act(s, p, z === 2 ? 11 : 10); shock(s, D, p, i, z === 2 ? 120 : 42, z === 2 ? 90 : 18, z === 2); p.vy = 0; } else if (p.vy > -1) { p.vy = Math.min(MAXV, p.vy + 0.9); p.vx *= 0.9; if (p.sm === 2) p.inv = Math.max(p.inv, 2); } }

    if (press(B.ACT) && !Puz.use(s, D, i, ax, ay)) {
      const l = D.levers.findIndex(q => leverOk(s, q) && !q.solo && Math.abs(cx(p) - q.x * T - 8) < 24 && Math.abs(cy(p) - q.y * T - 8) < 26);
      if (l >= 0) pullLever(s, l);
      const v = D.vends.findIndex(v => Math.abs(cx(p) - (v.x * T + 16)) < 24 && Math.abs(p.y + p.h - v.y * T) < 20);
      if (v >= 0) { p.k = (p.k + 1) % 4; p.ch = 0; p.cg = 0; p.mu = 0; p.sm = 0; p.pf = 0; if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } }
    }

    if (s.bo && s.bo.st === 3) {
      if (press(B.ACT) && Math.abs(cx(p) - (D.boss.rack * T + 16)) < 26 && p.g) { p.wp = PICK[(PICK.indexOf(p.wp) + 1) % PICK.length]; p.wc = 20; }
      if (p.wc) p.wc--;
      const W = WEAPONS[p.wp];
      if (W && p.bq > 0 && --p.bq % 4 === 0) fire(s, i, ax, ay);
      if (W && (m & B.FIRE) && !p.wc && p.by < 0) { fire(s, i, ax, ay); p.wc = W.cd; if (W.burst) p.bq = (W.burst - 1) * 4 + 1; }
    }

    p.pf = 0;
    if (cup && !(p.k === GLIDE && !p.g && p.co === 0)) {
      p.ch = p.cg = 0;
      if (press(B.AB)) {
        if ((m & B.DN) && p.g) { const k = s.ck; k.by = -1; k.st = 0; k.x = cx(p); k.y = p.y + p.h - 6; k.vx = k.vy = 0; k.lp = i; k.t = 0; }
        else { const L = Math.sqrt(ax * ax + ay * ay) || 1; loose(s, i, ax / L * 5.4 + p.vx * 0.3, ay / L * 5.4 - 0.9); }
      }
    } else power(s, D, dy, p, i, inp);

    if ((m & B.G) && !(was & B.G) && p.R.m !== 2) {
      const R = p.R, q = aim(s, D, i, ax, ay, 0.93);
      let dx = ax, d2 = ay;
      if (q) { dx = q.x - cx(p); d2 = q.y - cy(p) + 2; }
      const L = Math.sqrt(dx * dx + d2 * d2) || 1;
      R.m = 1; R.x = cx(p); R.y = cy(p) - 2; R.vx = dx / L; R.vy = d2 / L; R.k = 0; R.i = -1; R.lk = q && (q.p || q.c) ? 1 : 0; R.tl = q && q.l ? 1 : 0; R.mn = q ? 1 : 0; R.mk = q && q.m ? q.j : -1; if (q && q.z) { R.zx = q.x; R.zy = q.y; } else delete R.zx;
      p.st.grap++; s.grap++;
    }
    if (!(m & B.G) && (p.R.m === 1 || p.R.m === 2)) { if (p.R.m === 2) drops(s, i); p.R.m = 3; }
    if (p.R.m === 2 && p.R.k !== 6 && p.R.k !== 8) {
      if (m & B.UP) p.R.len = Math.max(24, p.R.len - 1.9);
      if ((m & B.DN) && !p.g) p.R.len = Math.min(RANGE, p.R.len + 1.9);
    }
    if (p.g && p.by < 0) for (const q of D.pads) if (p.y + p.h === q.y * T && cx(p) > q.x * T - 4 && cx(p) < (q.x + 2) * T + 4) { p.vy = -q.v; p.bn = 1; p.g = 0; p.co = 0; p.fu = 1; p.pd = s.t; }
    D.winds.forEach((w, j) => {
      if (!s.W[j] || cx(p) < w.x * T || cx(p) > (w.x + w.w) * T || cy(p) < w.y * T || cy(p) > (w.y + w.h) * T) return;
      const z = p.pf ? 1.5 : 1;
      if (w.ay) p.vy = Math.max(-3.1, p.vy + w.ay * z);
      if (w.ax) { p.vx += w.ax * (p.g ? 2.2 : 1) * z; }
    });
    if (s.bo && s.bo.st === 3 && s.bo.gw) p.vx += s.bo.gw * (p.g ? 2.2 : 0.6);
    if (has(s, 'wind')) { const z = s.cz.t % 420; p.vx += (Math.floor(s.cz.t / 420) % 2 ? -1 : 1) * Math.min(1, z / 40) * (p.g ? 0.26 : 0.075); }
    if (p.tp) p.tp--;
    if (!(p.ds > 0) && p.by < 0) p.vy += GRAV * (has(s, 'moon') ? 0.52 : has(s, 'heavy') ? 1.3 : 1);
    p.pr = m;
  }
  function drops(s, i) {
    const p = s.P[i];
    if (!p.g && s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i && !q.g)) p.st.drop++;
  }

  function step(s, D, inp) {
    s.t++;
    s.inp = inp;
    if (has(s, 'back')) inp = inp.map(([m, x, y]) => [m & ~3 | (m & 1 ? 2 : 0) | (m & 2 ? 1 : 0), x, y]);
    if (s.win) { s.win++; return s; }
    if (s.over) { s.P.forEach((p, i) => { p.pr = inp[i][0]; }); if (--s.over <= 0) restart(s, D); return s; }
    inp = Puz.blend(s, D, inp); machines(s, D, inp); Puz.tick(s, D); Puz.follow(s); combo(s, D);
    if (scene(s, D)) { s.P.forEach((p, i) => { p.pr = inp[i][0]; }); return s; }
    boss(s, D, inp); chaos(s, D); sizes(s, D); pranks(s, D);
    const dy = solids(s, D);
    if (s.bo && s.bo.st === 3) shots(s, D, dy);
    for (let i = 0; i < s.n; i++) if (s.P[i].md < 0) control(s, D, dy, i, inp[i]); else s.P[i].pr = inp[i][0];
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
      if (p.dead || p.out || p.by >= 0 || p.mt >= 0 || p.md >= 0) { p.dx = 0; return; }
      p.vx = clamp(p.vx, MAXV); p.vy = clamp(p.vy, MAXV);
      if (p.sup >= 0) { const o = body(s, p.sup); if (o && o.dx) { const r = p.rx; moveX(s, D, dy, p, o.dx); p.rx = r; } }
      const pre = p.y + p.h, ds = p.ds, pvx = p.vx, pvy = p.vy; p.pre = pre; p.fall = pvy;
      const h = moveX(s, D, dy, p, p.vx);
      if (ds) D.ices.forEach((c, j) => { if (!s.I[j] && !c.crack && over({ x: p.x - 4, y: p.y + 1, w: p.w + 8, h: p.h - 2 }, { x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T })) s.I[j] = MELT; });
      if (h) { p.vx = p.R.m === 2 && !p.g ? -p.vx * 0.2 : 0; }
      const f = moveY(s, D, dy, p, p.vy, inp[i][0] & B.DN);
      if (f) {
        if (p.vy > 0 && f.sup >= 100 && s.P[f.sup - 100].pf) { p.vy = -7.2; p.bn = 1; p.fu = 1; }
        else if (p.vy > 2.3 && has(s, 'bounce')) { p.vy *= -0.78; p.bn = 1; }
        else p.vy = 0;
      }
      if (D.portals.length) warp(s, D, p, i, pvx, pvy);
      if (p.vy > 0.5) for (const a of s.P) {
        if (a.R.m !== 2 || a.R.k !== 3 || a === p || a.R.i === i || a.dead) continue;
        const b = s.P[a.R.i], x = cx(p), dx = cx(b) - cx(a), q = (x - cx(a)) / (dx || 1);
        if (Math.abs(dx) < 26 || q < 0.12 || q > 0.88) continue;
        const ly = cy(a) - 2 + (cy(b) - cy(a)) * q, L = Math.sqrt(dx * dx + (cy(b) - cy(a)) ** 2);
        if (L > a.R.len - 14 && pre <= ly + 3 && p.y + p.h >= ly) { p.vy = -8.4; p.bn = 1; p.fu = 1; a.R.w = s.t; }
      }
    });
    foes(s, D, dy, inp);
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
    if (s.ck) cup(s, D, dy);

    s.C.forEach((c, i) => {
      const w = D.waters.some(w => c.x + 8 > w.x * T && c.x + 8 < (w.x + w.w) * T && c.y + 8 > w.y * T);
      if (w || c.y > H) { const h = D.crates[i]; c.x = h.x * T; c.y = h.y * T - T; c.vx = c.vy = 0; if (c.by >= 0) { s.P[c.by].ca = -1; c.by = -1; } }
    });

    Puz.follow(s);
    s.P.forEach((p, i) => {
      if (p.dead || p.out || p.md >= 0) return;
      const bx = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
      let die = p.y > H - 20 ? 'fall' : '';
      for (const w of D.waters) if (cx(p) > w.x * T && cx(p) < (w.x + w.w) * T && p.y + p.h > w.y * T + 5) die = 'water';
      for (let a = Math.floor(bx.x / T); a <= Math.floor((bx.x + bx.w - 1) / T); a++) for (let b = Math.floor(bx.y / T); b <= Math.floor((bx.y + bx.h - 1) / T); b++) {
        const c = tile(D, a, b);
        if (c === 3 && p.y + p.h > b * T + 6 || c === 10 && p.y < b * T + 10) die = 'spike';
      }
      for (const j of D.jets) if (jetOn(j, s.t) && over(bx, { x: j.x * T + 3, y: (j.y - j.h) * T, w: 10, h: j.h * T })) die = 'jet';
      for (const l of D.lasers) { const e = beam(s, D, dy, l); if (e && over({ x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 6 }, e)) die = 'laser'; }
      D.lavas.forEach((l, j) => { if (p.x > l.x0 * T && p.x < l.x1 * T && p.y + p.h > s.V[j].y + 4) die = 'lava'; });
      if (s.bo && s.bo.st === 3) {
        const b = s.bo;
        for (const q of b.pr) if (Math.abs(q.x - cx(p)) < (q.k === 1 ? 8 : 9) && Math.abs(q.y - cy(p)) < (q.k === 1 ? 15 : 12)) { hurt(s, D, i, q.x); break; }
        if (b.lz && b.lz[1] && p.y + 3 < b.lz[0] + 3 && p.y + p.h > b.lz[0] - 3) hurt(s, D, i, b.x);
        if (b.sg === 2 && p.y + p.h > D.boss.flood * T + 3) hurt(s, D, i, cx(p));
        if (!b.down && !b.stun && Math.abs(b.x - cx(p)) < 25 && Math.abs(b.y - cy(p)) < 34) hurt(s, D, i, b.x);
      }
      if (s.E.length && p.by < 0 && p.mt < 0) { const v = p.vy; if (p.fall > 0 && p.vy === 0) p.vy = 0.01; touch(s, D, p, i, p.pre); if (p.vy === 0.01) p.vy = v; if (p.dead) return; }
      if (die === 'fall' || die === 'water') p.inv = 0;
      if (die) { kill(s, D, i, die); return; }
      D.coins.forEach((c, j) => { if (!s.coins[j] && Math.abs(cx(p) - c.x * T - 8) < 15 && Math.abs(cy(p) - c.y * T - 8) < 19) { s.coins[j] = 1; p.ga = Math.min(100, p.ga + GA.coin); } });
      const nx = D.cps[s.cp + 1];
      if (nx && p.g && p.x > nx.x * T - 8 && p.x < (nx.x + 5) * T && Math.abs(p.y + p.h - nx.y * T) < 40) s.cm |= 1 << i;
      const e = D.exit;
      if (p.g && Math.abs(cx(p) - e.x * T - 16) < 14 && Math.abs(p.y + p.h - e.y * T) < 6 && s.cp === D.cps.length - 1 && (!s.ck || s.ck.by === i || s.ck.st === 3)) { if (s.ck && s.ck.by === i) { s.ck.st = 3; s.ck.by = -1; } p.out = s.t; release(s, p); if (p.ca >= 0) { body(s, p.ca).by = -1; p.ca = -1; } }
    });
    const need = s.P.reduce((a, p, i) => p.wait ? a : a | 1 << i, 0);
    if (need && (s.cm & need) === need && (!s.ck || s.ck.by >= 0 && s.P[s.ck.by].x > D.cps[s.cp + 1].x * T - 8 || s.ck.st === 0 && s.ck.x > D.cps[s.cp + 1].x * T)) { s.cp++; s.cm = 0; s.P.forEach((p, i) => { p.lv = lives(s.lv); if (p.wait) { p.wait = 0; p.dead = 0; spawn(s, D, i); } }); }
    if (s.P.some(p => p.out) && s.P.every(p => p.out || p.wait)) s.win = 1;
    return s;
  }

  function cup(s, D, dy) {
    const k = s.ck; if (k.st === 3) return;
    const solidAt = (x, y) => SOLID[tile(D, Math.floor(x / T), Math.floor(y / T))] || dy.some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h);
    if (k.st === 2) { if (++k.t > 75) home(s, D); return; }
    if (k.by >= 0) {
      const p = s.P[k.by]; k.x = cx(p); k.y = p.y - 7; k.vx = k.vy = 0; k.lp = k.by;
      k.ht += s.n === 1 ? 0.5 : 1;
      if (k.ht >= HOT) {
        const by = k.by; k.boom = s.t; smash(s);
        s.P.forEach((q, i) => { if (Math.abs(cx(q) - k.x) < 46 && Math.abs(cy(q) - k.y) < 46) { q.inv = 0; kill(s, D, i, 'boom', i === by ? -1 : by); } });
      }
      return;
    }
    k.t++;
    if (k.st === 0) {
      k.ht = Math.max(0, k.ht - 5);
      for (let q = 0; q < 4 && solidAt(k.x, k.y + 5); q++) k.y--;
      if (!solidAt(k.x, k.y + 6) && !(Math.floor(k.y + 6) % T < 4 && tile(D, Math.floor(k.x / T), Math.floor((k.y + 6) / T)) === 9)) { k.vy = Math.min(4, k.vy + 0.16); k.y += k.vy; if (k.vy > 3.2) k.st = 1; } else k.vy = 0;
    } else {
      k.vy = Math.min(8, k.vy + 0.17);
      for (let q = 0; q < 4; q++) { k.x += k.vx / 4; k.y += k.vy / 4; if (solidAt(k.x, k.y + 3) || solidAt(k.x, k.y - 3)) { smash(s); return; } }
    }
    if (k.y > H - 20 || D.waters.some(w => k.x > w.x * T && k.x < (w.x + w.w) * T && k.y > w.y * T)) { smash(s); return; }
    if (D.lavas.some((l, j) => k.x > l.x0 * T && k.x < l.x1 * T && k.y > s.V[j].y)) { smash(s); return; }
    let near = false;
    for (let i = 0; i < s.P.length; i++) {
      const p = s.P[i]; if (p.dead || p.out || p.by >= 0) continue;
      const in2 = k.x > p.x - 9 && k.x < p.x + p.w + 9 && k.y > p.y - 12 && k.y < p.y + p.h + 4;
      if (i === k.lp) { if (in2) near = true; if (in2 || k.st === 1 && k.t < 14) continue; }
      if (in2) { if (k.st === 1) { if (k.lp !== i) p.st.catch++; k.ht = 0; } else if (k.lp !== i) k.ht = 0; k.by = i; k.st = 0; k.lp = i; k.t = 0; p.ch = 0; return; }
    }
    if (!near && k.st === 0 && k.t > 20) k.lp = -1;
  }

  function beam(s, D, dy, l) {
    if (l.per && (s.t + (l.ph || 0)) % l.per >= l.on) return null;
    if (l.src && l.src.some(q => s.S[+q.slice(1)])) return null;
    const x = l.x * T + 8, y = l.y * T + 8, block = s.C.concat(s.E.filter(e => !e.dead));
    let n = 0;
    for (; n < 40 * T; n += 2) {
      const a = x + l.dx * n, b = y + l.dy * n;
      if (SOLID[tile(D, Math.floor(a / T), Math.floor(b / T))] && n > 8) break;
      if (dy.some(r => a >= r.x && a < r.x + r.w && b >= r.y && b < r.y + r.h)) break;
      if (block.some(r => a >= r.x - 2 && a < r.x + r.w + 2 && b >= r.y && b < r.y + r.h)) break;
      if (b > H || a > D.W * T || a < 0) break;
    }
    return l.dx ? { x: Math.min(x, x + l.dx * n), y: y - 2, w: n, h: 4 } : { x: x - 2, y: Math.min(y, y + l.dy * n), w: 4, h: n };
  }

  function warp(s, D, p, i, vx, vy) {
    if (p.tp) return;
    for (const q of D.portals) for (const [a, b] of [[q.a, q.b], [q.b, q.a]]) {
      const r = a.nx ? { x: a.x * T + (a.nx > 0 ? T - 3 : -5), y: a.y * T, w: 8, h: 3 * T } : { x: a.x * T, y: a.y * T + (a.ny < 0 ? -5 : T - 3), w: 2 * T, h: 8 };
      const into = -(vx * a.nx + vy * a.ny);
      if (into <= 0.2 || !over(p, r) || (a.nx ? cy(p) < r.y || cy(p) > r.y + r.h : cx(p) < r.x || cx(p) > r.x + r.w)) continue;
      const sp = Math.max(2.4, into);
      if (b.nx) { p.x = b.nx > 0 ? (b.x + 1) * T + 1 : b.x * T - p.w - 1; p.y = Math.round((b.y + 1.5) * T - p.h / 2); }
      else { p.x = (b.x + 1) * T - p.w / 2; p.y = b.ny < 0 ? b.y * T - p.h - 1 : (b.y + 1) * T + 1; }
      p.vx = b.nx * sp; p.vy = b.ny * sp; p.rx = p.ry = 0; p.tp = 14; p.bn = 1; p.g = 0; p.co = 0; p.wp2 = s.t;
      if (p.R && p.R.m === 2) p.R.m = 3;
      for (const z of s.P) if (z.R.m === 2 && z.R.k === 3 && s.P[z.R.i] === p) z.R.m = 3;
      return;
    }
  }

  function slay(s, e, how) { if (!e.dead) { if (e.rd >= 0) { const p = s.P[e.rd]; off(s, p); } e.dead = 1; e.how = how; e.hb = -1; for (const p of s.P) if (p.R.m === 2 && p.R.k === 8 && s.E[p.R.i] === e) p.R.m = 3; } }
  function wound(s, e, how, v, i, d) {
    if (e.dead) return 0; e.hu = i; e.hx = d;
    if (e.k !== 6) { slay(s, e, how); return 1; }
    if (e.iv > 0 && v < 9) return 0;
    e.hp -= v; if (e.hp <= 0) { slay(s, e, how); return 1; }
    e.iv = 16; e.st = 22; e.vx = d * 2.7; e.vy = -2.5; e.g = 0; return 0;
  }
  function prey(s, e, f) {
    const R = MINI.see[s.n - 1]; let best = null, bd = R;
    for (const p of s.P) { if (p.dead || p.out || p.mt >= 0) continue; const d = Math.abs(cx(p) - cx(e)), v = p.y + p.h - e.y - e.h; if (d < bd && v > -110 && v < 40 && (!f || cx(p) > f.a0 * T - 30 && cx(p) < f.a1 * T + 30)) { bd = d; best = p; } }
    return best;
  }
  function foes(s, D, dy, inp) {
    s.E.forEach((e, j) => {
      const f = D.foes[e.i];
      if (e.dead) {
        e.dead++;
        if (f && f.re && e.dead > f.re && !(f.till !== undefined && s.I[f.till])) { const n = foe(f.k, f.x * T, f.y * T - FOE[f.k].h, e.i, f.g, s.n); if (!s.P.some(p => !p.dead && Math.abs(cx(p) - n.x) < (f.k === 6 ? 110 : 30) && Math.abs(cy(p) - n.y) < (f.k === 6 ? 90 : 34))) Object.assign(e, n, { how: '' }); }
        return;
      }
      e.t++; const J = e.rd >= 0 ? s.P[e.rd] : null; if (e.k === 5 && !J && f) { e.aw = e.x < f.x0 * T - 24 || e.x + e.w > f.x1 * T + 24 ? e.aw + 1 : 0; if (e.aw > 150) { slay(s, e, 'poof'); return; } }
      const hold = s.P.findIndex(p => !p.dead && p.R.m === 2 && p.R.k === 8 && p.R.i === j);
      if (hold >= 0) {
        const p = s.P[hold]; let ax = inp[hold][1], ay = inp[hold][2]; const L = Math.sqrt(ax * ax + ay * ay) || 1;
        if (L > REACH - 8) { ax *= (REACH - 8) / L; ay *= (REACH - 8) / L; }
        const gx = cx(p) + ax, gy = cy(p) + ay, dx = cx(e) - cx(p), d2 = cy(e) - cy(p);
        e.vx = clamp((gx - cx(e)) * 0.16, 5.5); e.vy = clamp((gy - cy(e)) * 0.16, 5.5); e.hb = hold; e.o = hold; e.thr = 0; e.ch = 0; e.st = 0;
        if (Math.sqrt(dx * dx + d2 * d2) > REACH + 46) p.R.m = 3;
      } else if (J) {
        const m = inp[e.rd][0], dir = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0);
        e.hb = -1; e.thr = 0; e.st = 0;
         if (dir && dir !== e.d) { e.vx = toward(e.vx, 0, e.g ? 0.1 : 0.04); if (Math.abs(e.vx) < 0.2) e.d = dir; }
        else e.vx = toward(e.vx, e.d * 3.3, e.g ? 0.075 : 0.03);
        e.vy = Math.min(8, e.vy + GRAV); e.g = e.vy >= 0 && floorUnder(s, D, dy, e) ? 1 : 0; e.co = e.g ? 7 : Math.max(0, (e.co || 0) - 1);
        if (e.g) e.bk++;
        if (J.gj && e.co) { e.vy = -5.75; e.g = 0; e.co = 0; e.bk = 0; J.gj = 0; } else if (e.bk > 150 && e.g) { e.vy = -3.5; e.g = 0; e.bk = 0; }
      } else {
        if (e.hb >= 0) { e.d = cx(e) > cx(s.P[e.hb]) ? 1 : -1; e.hb = -1; e.g = 0; if (Math.abs(e.vx) + Math.abs(e.vy) < 1.6) { e.thr = 34; e.vx = e.vy = 0; } else { e.thr = 70; e.vx *= 1.25; e.vy *= 1.25; } }
        if (e.thr) e.thr--;
        if (e.st) e.st--; if (e.iv) e.iv--;
        const hunt = e.k === 6 && !e.thr && !e.st ? prey(s, e, f) : null, fly = e.k === 2 && !e.thr, x0 = f ? (hunt ? f.a0 : f.x0) * T : -1e9, x1 = f ? (hunt ? f.a1 : f.x1) * T : 1e9; e.go = hunt ? Math.min(40, e.go + 1) : 0;
        if (fly) {
          const hy = f ? f.y * T - e.h : e.y, z = e.t % 120; e.vy = clamp(hy + (z < 60 ? z : 120 - z) / 60 * 6 - e.y, 1.2);
          e.vx = f && f.x0 === f.x1 ? clamp(f.x * T - e.x, 1.5) : e.d * 0.9;
        } else {
          e.vy = Math.min(8, e.vy + GRAV);
          e.g = e.vy >= 0 && floorUnder(s, D, dy, e) ? 1 : 0;
          if (e.g && !e.thr) {
            if (e.k === 6 && hunt) {
              const dx = cx(hunt) - cx(e), v = MINI.run[s.n - 1], far = q => hit(D, dy, e, e.x + e.d * q, e.y + 4); if (Math.abs(dx) > 5) e.d = dx > 0 ? 1 : -1;
              e.vx = e.go < 14 ? 0 : Math.abs(dx) > 5 ? e.d * v : 0; if (!far(13) || e.d < 0 && e.x < x0 || e.d > 0 && e.x + e.w > x1) e.vx = 0;
              if (e.go === 1) { e.vy = -1.8; e.g = 0; e.vx = 0; } else if (e.vx && far(48) && e.x + e.d * 48 > x0 && e.x + e.w + e.d * 48 < x1 && (e.t + j * 17) % (s.n > 1 ? 34 : 46) === 0) { e.vy = hunt.y + hunt.h < e.y - 8 ? -3.7 : -2.8; e.g = 0; }
            } else if (e.k === 6) { if (e.st) e.vx = 0; else { e.vx = e.d * 0.7; if ((e.t + j * 17) % 46 === 0) { e.vy = -2.6; e.g = 0; } } }
            else if (e.k === 1) { e.vx = 0; if (++e.ch > 46) { e.ch = 0; e.vy = -4.3; e.vx = e.d * 1.25; e.g = 0; } }
            else if (e.k === 5) { const z = (e.t + j * 60) % 200; if (e.st) e.vx = 0; else { if (z === 0) e.d = -e.d; e.vx = z > 110 ? e.d * 0.4 : 0; } }
            else if (e.k === 4) {
              if (e.st) e.vx = 0;
              else if (e.ch > 0) { e.ch++; e.vx = e.ch < 26 ? 0 : e.d * 3; if (e.ch > 130 || f && e.d < 0 && e.x < x0 - 64) { e.ch = 0; e.d = -e.d; } }
              else {
                e.vx = e.d * 0.55;
                if (s.P.some(p => !p.dead && !p.out && Math.abs(p.y + p.h - e.y - e.h) < 26 && (cx(p) - cx(e)) * e.d > 0 && Math.abs(cx(p) - cx(e)) < 136)) e.ch = 1;
              }
            } else e.vx = e.d * (e.k === 3 ? 0.4 : 0.6);
          } else if (e.thr) { if (e.g) { e.vx *= 0.86; if (Math.abs(e.vx) < 0.3) e.thr = 0; } }
        }
        if (!e.thr && !hunt && !(e.k === 4 && e.ch) && f) { if (e.x < x0 && e.d < 0) e.d = 1; if (e.x + e.w > x1 && e.d > 0) e.d = -1; }
        if (e.g && !e.thr && !hunt && e.vx && !(e.k === 4 && e.ch > 25) && !hit(D, dy, e, e.x + e.d * 12, e.y + 4) && !hit(D, dy, e, e.x + e.d * 6, e.y)) e.d = -e.d;
      }
      const pvx = e.vx, pvy = e.vy, h = moveX(s, D, dy, e, e.vx);
      if (J && e.rd >= 0) {
        if (h) {
          let broke = false; D.ices.forEach((c, q) => { if (c.crack && !s.I[q] && over({ x: e.x - 5, y: e.y, w: e.w + 10, h: e.h }, { x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T })) { s.I[q] = 1; broke = true; } });
          if (broke) e.vx = pvx * 0.75; else if (Math.abs(pvx) > 1.6) { e.vx = 0; e.st = 100; fling(s, J, -Math.sign(pvx) * 2.2, -4.6); } else e.vx = 0;
        } else if (f && (e.x + e.w > f.lim1 * T && e.vx > 0 || e.x < f.lim0 * T && e.vx < 0)) { const z = Math.sign(e.vx); e.vx = 0; e.st = 110; fling(s, J, z * 3.2, -4.4); }
      } else if (h) {
        if (e.k === 4 && e.ch > 25 && e.hb < 0) {
          D.ices.forEach((c, q) => { if (c.crack && !s.I[q] && over({ x: e.x - 5, y: e.y, w: e.w + 10, h: e.h }, { x: c.x * T, y: c.y * T, w: c.w * T, h: c.h * T })) s.I[q] = 1; });
          e.ch = 0; e.st = 170; e.vx = 0;
        } else if (e.thr) e.vx *= -0.4; else if (e.hb < 0) { e.d = -e.d; e.vx = 0; }
      }
      if (moveY(s, D, dy, e, e.vy)) e.vy = 0;
      if (e.rd >= 0) {
        const p = s.P[e.rd], nx = Math.round(cx(e) - p.w / 2), ny = e.y - p.h + 4;
        if (hit(D, dy, { x: -99, y: -99, w: p.w, h: p.h - 8 }, nx, ny)) { if (hit(D, dy, { x: -99, y: -99, w: p.w, h: p.h }, p.x, p.y)) p.y -= 4; e.st = 60; fling(s, p, -e.d * 1.5, -1); }
        else { p.x = nx; p.y = ny; p.vx = e.vx; p.vy = e.vy; p.g = e.g; p.f = e.d; p.sup = -1; p.dx = 0; p.rx = p.ry = 0; }
        if (Math.abs(e.vx) > 1.2) {
          s.E.forEach((z, q) => { if (q !== j && !z.dead && z.k !== 5 && (over(e, z) || over(p, z))) { wound(s, z, 'ram', 9, e.rd, e.d); p.st.squash++; } });
          s.P.forEach((z, q) => { if (z !== p && z.mt < 0 && over(e, z)) { if (!z.bp && !(z.inv > 0) && !z.dead && !z.out) p.st.prank++; bump(s, q, Math.sign(e.vx), e.rd); } });
        }
      }
      if (D.portals.length && e.hb < 0) { e.tp = Math.max(0, (e.tp || 0) - 1); warp(s, D, e, -1, pvx, pvy); }
      if (e.hb >= 0 || e.thr) s.E.forEach((z, q) => { if (q !== j && !e.dead && !z.dead && !(z.iv > 0) && !(e.k === 6 && z.k === 5) && over(e, z)) { const k = wound(s, z, 'bump', 2, e.o, Math.sign(e.vx) || 1); if (e.k === 6) { if (e.hb < 0) wound(s, e, 'bump', 1, e.o, -Math.sign(e.vx) || 1); } else if (z.k !== 6) slay(s, e, 'bump'); if (k && e.o >= 0) s.P[e.o].st.squash += 2; } });
      if (s.bo && s.bo.st === 3 && (e.hb >= 0 || e.thr) && !s.bo.hid) { const dx = cx(e) - s.bo.x, d2 = (cy(e) - s.bo.y) * 0.72; if (dx * dx + d2 * d2 < (BR + 6) * (BR + 6)) { harm(s, s.bo.max * 0.025); s.bo.hurt = 8; slay(s, e, 'boss'); } }
      if (D.waters.some(w => cx(e) > w.x * T && cx(e) < (w.x + w.w) * T && e.y + e.h > w.y * T + 5) || e.y > H - 24) slay(s, e, 'water');
      if (D.jets.some(q => jetOn(q, s.t) && over(e, { x: q.x * T + 3, y: (q.y - q.h) * T, w: 10, h: q.h * T }))) slay(s, e, 'jet');
    });
  }
  function touch(s, D, p, i, pre) {
    for (const e of s.E) {
      if (e.dead || e.hb === i || !over({ x: p.x + 2, y: p.y + 2, w: p.w - 4, h: p.h - 1 }, e)) continue;
      if (e.k === 5) {
        if (e.rd < 0 && e.hb < 0 && !p.mi && p.ca < 0 && p.vy >= 0 && pre <= e.y + 11) { e.rd = i; e.st = 0; e.bk = 0; e.aw = 0; e.d = p.f; e.vx = p.vx; p.mt = s.E.indexOf(e); p.gj = 0; release(s, p); p.ds = 0; p.ch = 0; return; }
        continue;
      }
      const soft = e.k === 6 && s.bo && s.bo.st === 3;
      if (p.vy >= 0 && pre <= e.y + 11 && (e.k !== 3 || e.hb >= 0 || e.st || p.w > PW)) {
        if (wound(s, e, 'stomp', 1, i, cx(e) < cx(p) ? -1 : 1)) p.st.squash++; p.vy = (p.pr & B.J) ? -6.4 : -5.5; p.bn = 1; p.fu = 1; p.g = 0;
        continue;
      }
      if (p.ds > 0 && (e.k !== 3 || p.mu)) { if (wound(s, e, 'dash', p.mu ? 9 : 1, i, p.f)) p.st.squash++; continue; }
      if (p.inv > 0) continue;
      if (e.k === 6 && (e.iv > 0 || e.st > 0 && e.hb < 0 && !e.thr || e.o === i && e.thr > 40)) continue;
      if (soft) { bump(s, i, cx(p) < cx(e) ? -1 : 1, e.o >= 0 && e.o !== i && (e.hb >= 0 || e.thr) ? e.o : undefined); e.st = Math.max(e.st, 30); continue; }
      if (e.o >= 0 && e.o !== i && (e.hb >= 0 || e.thr)) { s.P[e.o].st.prank++; }
      if (s.bo && s.bo.st === 3) hurt(s, D, i, cx(e)); else { const pr = e.o >= 0 && e.o !== i && (e.hb >= 0 || e.thr); kill(s, D, i, pr ? 'prank' : 'foe' + e.k, pr ? e.o : -1); return; }
    }
  }

  Puz.bind({ cx, cy, over, kill, spawn, release, clear, solids, tile, SOLID, PH });

  const jetOn = (j, t) => (t + j.ph) % j.per < j.on;
  function retry(s, D) { s.over = 0; full(s); fresh(s, D); }

  const solidsOf = (s, D) => solids(s, D), hitAt = (s, D, dy, p, dx) => hit(D, dy, p, p.x + dx, p.y), pointAt = (s, D, dy, x, y) => hit(D, dy, { x: -99, y: -99, w: 1, h: 1 }, Math.floor(x), Math.floor(y));
  return { solidsOf, hitAt, pointAt, GA, PICK, lives, HEARTS, atBoss, giveUp, scatter, MINI, CHAOS, CL, HOT, chaosAt, has, FOE, REACH, FRAG, pans, beam, leverOk, WEAPONS, WEAK, RING, FOOT, ringOk, bellOk, T, ROWS, H, B, PW, PH, RANGE, MELT, CRUMBLE, REGROW, cx, cy, create, step, retry, aim, targets, anchor, railPos, jetOn, solids, SOLID, tile };
});
