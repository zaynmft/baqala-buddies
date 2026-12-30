(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Rooms = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const T = 16, F = 20, ROWS = 30, FY = F * T;
  return function (X) {
    const A = X.api, { put, gate, pit, LV, UPL, near } = X;
    const rnd = (a, b = 0) => { let h = Math.imul(a ^ Math.imul(b + 17, 0x9e3779b1), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 13), 0x297a2d39); return (h ^ (h >>> 15)) >>> 0; };
    const shuf = (n, sd) => { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd(sd, i) % (i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
    const tri = u => { u = u - Math.floor(u); return u < 0.5 ? u * 2 : 2 - u * 2; };
    const box = p => ({ x: p.x + 3, y: p.y + 3, w: p.w - 6, h: p.h - 4 });
    const cut = (b, x, y, w, h) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) b.d.tiles.delete(i + ',' + j); };

    function back(s, D, i, z) {
      if (s.P[i].dead || s.P[i].out || s.P[i].wait) return;
      let l = [i]; D.puz.forEach((q, k) => { if (q.cp === s.cp && (q.t === 'tied' || q.t === 'body') && s.pz[k].on) { l = UPL(s); s.pz[k].on = 0; } });
      for (const j of l) { const p = s.P[j]; p.md = -1; p.ld = 0; A.spawn(s, D, j); if (z && z.c) z.c[j] = 50; }
    }
    const all = (s, D, z) => { for (const i of UPL(s)) back(s, D, i, z); };
    const ready = (s, x) => { const l = LV(s); return l.length && l.every(i => !s.P[i].dead && s.P[i].g && A.cx(s.P[i]) > x * T); };

    const course = (b, q, l) => {
      for (const k of l) {
        if (k === 'f') { b.ground(q, 7); q += 7; }
        if (k === 'p') { pit(b, q, 3); b.ground(q + 3, 6); q += 9; }
        if (k === 'P') { pit(b, q, 4); b.ground(q + 4, 5); q += 9; }
        if (k === 's') { b.ground(q, 8); b.fill(q + 3, F - 1, 1, 1, 3); q += 8; }
        if (k === 'u') { b.ground(q, 4); b.ground(q + 4, 5, 1, F - 2); b.ground(q + 9, 2); q += 11; }
        if (k === 'i') { pit(b, q, 3); b.ground(q + 3, 2); pit(b, q + 5, 3); b.ground(q + 8, 5); q += 13; }
      }
      return q;
    };

    const SEC = {
      guide(b, x, o, one) {
        let q = x + 13; b.ground(x, 13); const legs = [];
        o.legs.forEach((L, k) => { b.ground(q, L.w); legs.push({ x0: q, x1: q + L.w, b: L.b.map(v => ({ k: v[0], x: q + v[1], w: v[2] || 0, per: v[3] || 0, on: v[4] || 0, ph: v[5] || 0 })) }); q += L.w; if (k < o.legs.length - 1) { b.ground(q, 8); q += 8; } });
        b.ground(q, 9); put(b, { t: 'guide', legs, solo: one ? 1 : 0 }); return q + 9 - x;
      },
      bomb(b, x, o, one) {
        b.ground(x, 12); let q = course(b, x + 12, o.course); b.ground(q, 14);
        gate(b, q + 8, [put(b, { t: 'bomb', at: { x: x + 8, y: F }, goal: q + 7, f: one ? Math.round(o.f * 3.2) : o.f, sh: o.sh || 0 })]); return q + 14 - x;
      },
      shade(b, x, o) {
        b.ground(x, 11); let q = course(b, x + 11, o.course); b.ground(q, 10);
        put(b, { t: 'shade', at: x + 8, w: o.w || 4, w2: o.w2 || o.w || 4, way: o.way.map(v => [v[0] < 0 ? q + 4 : x + v[0], v[1], v[2] || 0]), x0: x + 9, x1: q + 2 }); return q + 10 - x;
      },
      disco(b, x, o) {
        const st = []; let q = x + 10;
        for (const k of o.floor) { const c = { R: 0, B: 1, W: 2, X: 3 }[k[0]], w = +k[1]; st.push({ x: q, w, c }); q += w; }
        b.ground(x, q - x + 9); put(b, { t: 'disco', st, per: o.per || 220, x0: x + 10, x1: q }); return q + 9 - x;
      },
      defuse(b, x, o, one) {
        b.ground(x, 38);
        gate(b, x + 32, [put(b, { t: 'defuse', look: { x: x + 6, y: F }, dev: { x: x + 24, y: F }, items: [[18, 14], [21, 12], [27, 12], [30, 14]].map(v => ({ x: x + v[0], y: v[1] })), n: o.n || 3, tm: one ? 1500 : o.tm || 720, x0: x + 11 })]); return 38;
      },
      photo(b, x, o) {
        b.ground(x, 38); for (const v of o.pl || []) b.fill(x + v[0], v[1], v[2], 1, 9);
        gate(b, x + 32, [put(b, { t: 'photo', x0: x + 9, x1: x + 30, shots: o.shots.map(l => l.map(v => [x + v[0], v[1]])), per: o.per || 210, dr: o.dr || 0 })]); return 38;
      },
      crane(b, x, o, one) {
        const L = 14, G = o.gap || 26; b.ground(x, L); pit(b, x + L, G); b.ground(x + L + G, 10);
        const r = b.add('rails', { x0: x + L - 1, y0: 12, x1: x + L + G - 2, y1: 12, sp: one ? 1.1 : 0 });
        put(b, { t: 'crane', cl: x + 4, cr: x + 9, r, x0: x + L, x1: x + L + G, btn: { x: x + L + G + 4, y: F }, rv: o.rv || 0, solo: one ? 1 : 0, pil: o.pil.map(v => ({ x: x + L + v[0], y: v[1] })) }); return L + G + 10;
      },
      maze(b, x, o) {
        b.ground(x, 38);
        gate(b, x + 32, [put(b, { t: 'maze', pads: [6, 10, 23, 27].map(v => x + v), bx: x + 10, by: 8, W: 9, H: 5, hunt: o.hunt || 0, x0: x + 4 })]); return 38;
      },
      beat(b, x, o) {
        b.ground(x, 36);
        gate(b, x + 30, [put(b, { t: 'beat', l: [9, 13, 17, 21, 25].map(v => x + v), ch: o.ch, bt: o.bt || 64, hp: o.hp || 3, x0: x + 6 })]); return 36;
      },
      doors(b, x, o) {
        b.ground(x, 40);
        gate(b, x + 34, [put(b, { t: 'doors', at: [9, 14, 19, 24, 29].map(v => x + v), n: o.n || 4, sw: o.sw || 0, tm: o.tm || 600, x0: x + 5 })]); return 40;
      },
      siege(b, x, o, one) {
        b.ground(x, 44); for (const v of [[12, 18, 3], [30, 18, 3]]) b.fill(x + v[0], v[1], v[2], 1, 9);
        const P = one ? [22] : o.pl || [22]; gate(b, x + 38, [put(b, { t: 'siege', pl: P.map(v => ({ x: x + v, y: F })), goal: one ? 700 : o.goal || 1100, ev: (o.ev || 74) + (one ? 26 : 0), x0: x + 9, x1: x + 36 })]); return 44;
      },
      twins(b, x, o, one) {
        const L = 15; let q = x + L; b.ground(x, L); b.fill(x + 6, 18, 2, 1, 9); b.fill(x + 9, 16, 2, 1, 9); b.fill(x + 11, 14, 4, 1);
        for (const k of o.course) {
          b.ground(q, 7); b.fill(q, 14, 7, 1);
          if (k[0] === 'p') pit2(b, q + 2, 3); if (k[0] === 's') b.fill(q + 3, F - 1, 1, 1, 3); if (k[0] === 'j') b.add('jets', { x: q + 3, y: F, h: 3, per: 120, on: 50, ph: (q * 31) % 120 });
          if (k[1] === 'p') cut(b, q + 2, 14, 3, 1); if (k[1] === 's') b.fill(q + 3, 13, 1, 1, 3); if (k[1] === 'j') b.add('jets', { x: q + 3, y: 14, h: 3, per: 120, on: 50, ph: (q * 31 + 60) % 120 });
          q += 7;
        }
        b.fill(q, 14, 2, 1); b.ground(q, 10); put(b, { t: 'twins', x0: x + 12, x1: q + 1, lim: o.lim || 84, solo: one ? 1 : 0 }); return q + 10 - x;
      },
      secret(b, x, o) {
        const w = 34, W = 14, H = 6; b.ground(x, w); let rx, ry, dr, cv;
        if (o.hide === 'down') { rx = x + 8; ry = 22; cut(b, rx, ry, W, H); for (const v of [rx, rx + W - 2]) { cut(b, v, F, 2, 2); b.fill(v, F, 2, 1, 9); } b.add('pads', { x: rx + W - 2, y: 28, v: 9 }); dr = [rx + 1, F]; cv = { x: rx - 1, y: F, w: W + 2, h: 9 }; }
        else {
          const R = o.hide === 'right', sx = x + 9; b.fill(sx, 0, W + 2, 14); rx = sx + 1; ry = 7; cut(b, rx, ry, W, H); const e = R ? sx + W + 1 : sx; b.fill(e, 9, 1, 4, 11); b.hook(R ? e + 3 : e - 3, 9); dr = [e, 11]; cv = { x: sx, y: 0, w: W + 2, h: 14 };
        }
        const R = { x: rx, y: ry, w: W, h: H }, f = ry + H, side = o.hide === 'right' ? 1 : -1, at = v => side < 0 ? rx + v : rx + W - 1 - v, chest = { x: at(o.hide === 'down' ? 9 : 12), y: f };
        b.d.hidden = { cover: cv, door: dr, kind: o.kind };
        if (o.kind === 'shapes') put(b, { t: 'order', hid: 1, items: [[3, 2], [5, 4], [7, 2], [9, 4]].map((v, i) => ({ x: at(v[0]), y: ry + v[1], id: i })), seqs: [o.seq], look: null, tm: 0, chest, room: R });
        else put(b, { t: 'hid', hid: 1, k: o.kind, chest, room: R, f, side });
        return w;
      }
    };
    const pit2 = (b, x, w) => { cut(b, x, F, w, ROWS - F - 1); pit(b, x, w); };

    const quad = () => [0, 0, 0, 0];
    const INIT = {
      guide: () => ({ ok: 0, k: 0, last: -1, c: quad(), no: 0, sp: null }),
      bomb: q => ({ ok: 0, st: 0, by: -1, o: -1, x: q.at.x * T + 8, y: FY - 18, vx: 0, vy: 0, f: q.f, n: 0, t: 0, c: quad() }),
      shade: q => ({ ok: 0, on: 0, x: q.at * T + 8, k: 0, w: 0, b: quad(), c: quad() }),
      disco: () => ({ ok: 0, c: quad() }),
      defuse: () => ({ ok: 0, k: 0, sd: 0, lit: quad(), w: 0, tm: 0, on: 0, c: quad() }),
      photo: () => ({ ok: 0, k: 0, t: 0, on: 0, fl: 0, w: 0 }),
      crane: () => ({ ok: 0, v: 0, l: 0, r: 0, rv: 0 }),
      maze: () => ({ ok: 0, x: 0, y: 0, mv: 0, hd: -1, sd: 0, w: 0, hx: 0, hy: 0, ht: 0, on: 0, d: quad(), n: 0 }),
      beat: q => ({ ok: 0, on: 0, t: 0, hp: q.hp, w: 0, g: 0 }),
      doors: () => ({ ok: 0, r: 0, t: 0, sd: 0, on: 0, w: 0, h: 0 }),
      siege: () => ({ ok: 0, g: 0, on: 0, t: 0, h: [], c: quad(), d: 0, id: 0 }),
      haz: () => ({ ok: 0, t: 0, h: [], c: quad(), id: 0 }),
      twins: q => ({ ok: 0, on: 0, px: q.x0 * T, c: quad(), z: 0 }),
      race: q => ({ ok: 0, on: 0, x: q.x0 * T, w: 0, c: quad() }),
      tandem: () => ({ ok: 0, on: 0, ld: -1, t: 0, c: quad() }),
      wild: () => ({ ok: 0, t: 0 }),
      joust: () => ({ ok: 0, n: 0, r: [], on: 0 }),
      hid: q => ({ ok: q.k === 'lasers' || q.k === 'jump' || q.k === 'path' ? 1 : 0, t: 0, on: 0, a: 0, b: 0, x: 0, y: 0, vx: 0, vy: 0, l: q.k === 'slots' ? [-1, -1, -1] : quad().concat(quad()), sd: 0, w: 0, c: quad() })
    };

    const rects = (q, z, t) => {
      const o = []; q.legs.forEach((L, k) => {
        if (k < z.k || z.ok) return; for (const v of L.b) {
          if (v.k === 'v') { const u = (t + v.ph) % v.per; o.push({ x: v.x * T + 6, y: 0, w: 4, h: FY, k: 'v', on: u < v.on, wn: u > v.per - 24, g: k }); }
          if (v.k === 'l') o.push({ x: v.x * T, y: FY - 9, w: v.w * T, h: 3, k: 'l', on: 1, g: k });
          if (v.k === 'h') o.push({ x: v.x * T, y: FY - 40, w: v.w * T, h: 3, k: 'h', on: 1, g: k });
          if (v.k === 'm') o.push({ x: Math.round((v.x + v.w * tri((t + v.ph) / v.per)) * T), y: FY - 15, w: 4, h: 15, k: 'm', on: 1, g: k });
        }
      }); return o;
    };
    const cloud = (q, z, n) => { const u = Math.min(1, z.k / q.way.length); return (q.w + (q.w2 - q.w) * u) * 8 + (n - 1) * 6; };
    const team = (s, i) => LV(s).indexOf(i) % 2;
    const hue = (q, t, c) => c.c < 2 ? c.c ^ Math.floor(t / q.per) & 1 : c.c;
    const wire = (z, k = z.k) => { const a = rnd(z.sd, k) % 5, b = rnd(z.sd, k + 20) % 3; return { a, b, w: cell(z, a, b) }; };
    const cell = (z, a, b) => rnd(z.sd, 100 + a * 3 + b) % 4;
    const poses = (s, q, z) => (q.shots[z.k] || []).slice(0, Math.max(1, LV(s).length)).map((v, i) => [v[0] * T + 8 + (q.dr ? Math.round(Math.sin(s.t * 0.035 + i * 2) * q.dr) : 0), FY - v[1]]);
    const fits = (p, v) => Math.abs(A.cx(p) - v[0]) < 12 && Math.abs(p.y + p.h - v[1]) < 13;
    const match = (l, v, k = 0, m = 0) => k >= v.length || l.some((p, i) => !(m >> i & 1) && fits(p, v[k]) && match(l, v, k + 1, m | 1 << i));

    const mz = new Map();
    function mazeOf(sd, W, H) {
      const key = sd + ':' + W + ':' + H; if (mz.has(key)) return mz.get(key); if (mz.size > 20) mz.clear();
      const r = Array(W * H).fill(0), d = Array(W * H).fill(0), seen = Array(W * H).fill(0), st = [0]; seen[0] = 1; let n = 0;
      while (st.length) { const c = st[st.length - 1], x = c % W, y = c / W | 0, o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && !seen[(y + b) * W + x + a]); if (!o.length) { st.pop(); continue; } const [a, b] = o[rnd(sd, ++n) % o.length], e = (y + b) * W + x + a; if (a) r[a > 0 ? c : e] = 1; else d[b > 0 ? c : e] = 1; seen[e] = 1; st.push(e); }
      for (let k = 0; k < 5; k++) { const c = rnd(sd, 500 + k) % (W * H); if (c % W < W - 1) r[c] = 1; }
      const m = { r, d }; mz.set(key, m); return m;
    }
    const DIR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const open = (m, W, H, x, y, k) => { const [a, b] = DIR[k]; if (x + a < 0 || x + a >= W || y + b < 0 || y + b >= H) return 0; return k === 0 ? m.r[y * W + x - 1] : k === 1 ? m.r[y * W + x] : k === 2 ? m.d[(y - 1) * W + x] : m.d[y * W + x]; };
    function route(m, W, H, x, y, gx, gy) {
      const from = Array(W * H).fill(-1), qu = [gy * W + gx]; from[gy * W + gx] = 9; while (qu.length) { const c = qu.shift(); if (c === y * W + x) break; for (let k = 0; k < 4; k++) if (open(m, W, H, c % W, c / W | 0, k)) { const e = c + DIR[k][0] + DIR[k][1] * W; if (from[e] < 0) { from[e] = k ^ 1; qu.push(e); } } }
      const v = from[y * W + x]; return v === 9 ? -1 : v;
    }
    const half = (x, y, k) => (x * 3 + y * 5 + k) % 2;

    const notes = (s, q, j) => { const c = q.ch[j] || [], n = Math.min(LV(s).length || 1, 3); return { need: c.filter(v => v >= 0).slice(0, n), bad: c.filter(v => v < 0).map(v => -1 - v) }; };
    const land = (q, j) => 130 + j * q.bt;

    function deal(s, q, z) {
      const n = Math.max(1, LV(s).length), solo = n === 1, g = shuf(5, z.sd + 7), wr = shuf(5, z.sd + 3), ans = wr.pop(), sw = q.sw || solo ? (solo ? 3 : q.sw) + z.r : 0, l = [], at = [0, 1, 2, 3, 4];
      for (let k = 0; k < sw; k++) { const a = rnd(z.sd, 40 + k) % 5, b = (a + 1 + rnd(z.sd, 60 + k) % 4) % 5; l.push([a, b]); }
      const step = Math.max(20, 34 - z.r * 3), t0 = 150, end = t0 + sw * step, pos = at.map(v => q.at[v] * T + 8), lift = [0, 0, 0, 0, 0];
      l.forEach(([a, b], k) => { const u = Math.max(0, Math.min(1, (z.t - t0 - k * step) / step)); if (u <= 0) return; const i = at.indexOf(a), j = at.indexOf(b), xa = q.at[a] * T + 8, xb = q.at[b] * T + 8; at[i] = b; at[j] = a; pos[i] = xa + (xb - xa) * u; pos[j] = xb + (xa - xb) * u; lift[i] = Math.sin(u * Math.PI) * 26; lift[j] = -Math.sin(u * Math.PI) * 10; });
      return { g, ans, own: wr, n, sw, end, at, pos, lift, solo };
    }

    function hazard(s, D, q, z, ev, x0, x1, X0, X1) {
      z.t++; const u = UPL(s).filter(i => A.cx(s.P[i]) > x0 && A.cx(s.P[i]) < x1);
      if (u.length && z.t % ev === 0) {
        const k = rnd(z.t, s.t), id = ++z.id; if (k % 5 < 3) z.h.push({ k: 0, x: Math.round(A.cx(s.P[u[(k >>> 6) % u.length]])), y: 60, v: 0, t: 0, id }); else { const l = k >>> 9 & 1; z.h.push({ k: 1, x: l ? X0 : X1, y: FY - 8, v: l ? 1.9 : -1.9, t: 0, id }); }
      }
      z.h = z.h.filter(h => {
        h.t++; if (h.k === 0) { if (h.t > 46) { h.v = Math.min(7, h.v + 0.4); h.y += h.v; } if (h.y > FY - 10) return h.gone = 0; } else { h.x += h.v; if (h.x < X0 - 4 || h.x > X1 + 4) return false; }
        for (const i of UPL(s)) { const p = s.P[i]; if (p.inv > 0) continue; if (Math.abs(h.x - A.cx(p)) < (h.k ? 12 : 15) && Math.abs(h.y - A.cy(p)) < (h.k ? 18 : 20)) { if (h.k && p.ds > 0) return false; back(s, D, i, z); return h.k === 1; } }
        return true;
      });
    }

    const TICK = {
      guide(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.no) z.no--; if (z.ok) return; const L = q.legs[z.k], rs = rects(q, z, s.t).filter(r => r.on);
        for (const i of UPL(s)) {
          const p = s.P[i], x = A.cx(p); if (x < L.x0 * T) continue;
          if (x < L.x1 * T && z.last === i && s.n > 1) { p.x = L.x0 * T - 28; p.vx = 0; z.no = 80; z.wh = i; continue; }
          if (rs.some(r => A.over(box(p), r))) { back(s, D, i, z); continue; }
          if (x > (L.x1 + 1) * T && p.g) { z.k++; z.last = i; if (z.k >= q.legs.length) z.ok = 1; else z.sp = [(L.x1 + 1) * T, FY]; z.up = s.t; return; }
        }
      },
      bomb(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.ok) return; z.t++; if (z.st === 3) { if (z.t > 60) Object.assign(z, INIT.bomb(q), { c: z.c }); return; }
        const u = UPL(s), full = () => Math.round(q.f * (q.sh ? Math.max(0.7, 1 - z.n * 0.06) : 1)), boom = () => { z.st = 3; z.t = 0; z.by = -1; all(s, D, z); };
        const grab = i => { if (z.o >= 0 && i !== z.o) { z.n++; z.f = full(); } z.st = 1; z.by = i; z.o = i; z.t = 0; };
        if (z.st === 0) { const i = u.find(i => Math.abs(A.cx(s.P[i]) - z.x) < 14 && s.P[i].y + s.P[i].h > FY - 30); if (i !== undefined) { z.f = full(); grab(i); } return; }
        if (z.st === 1) { const p = s.P[z.by]; if (p.dead || p.out || p.wait) { boom(); return; } z.x = A.cx(p); z.y = p.y - 8; }
        else {
          for (let k = 0; k < 3; k++) { z.vy = Math.min(7, z.vy + 0.055); const nx = z.x + z.vx / 3, ny = z.y + z.vy / 3, S = (a, b) => A.SOLID[A.tile(D, Math.floor(a / T), Math.floor(b / T))] || D.doors.some((d, j) => a > d.x * T && a < (d.x + d.w) * T && b > d.y * T && b < (d.y + d.h) * T - s.D[j]); if (S(nx + Math.sign(z.vx) * 6, z.y)) z.vx *= -0.4; else z.x = nx; if (S(z.x, ny + 7)) { z.vy = 0; z.vx *= 0.8; } else z.y = ny; }
          if (z.y > (F + 3) * T) { boom(); return; }
          const i = u.find(i => { const p = s.P[i]; return !(z.o === i && z.t < 18) && Math.abs(z.x - A.cx(p)) < 18 && z.y > p.y - 20 && z.y < p.y + p.h + 4; }); if (i !== undefined) grab(i);
        }
        if (--z.f <= 0) { boom(); return; } if (Math.abs(z.x - q.goal * T - 8) < 20 && z.y > FY - 90) { z.ok = 1; z.st = 3; z.by = -1; z.bang = s.t; }
      },
      shade(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.ok) return; const h = cloud(q, z, s.n), u = UPL(s), l = LV(s);
        if (!z.on) { z.b = quad(); if (l.length && u.length === l.length && u.every(i => Math.abs(A.cx(s.P[i]) - z.x) < h && s.P[i].g)) z.on = 1; return; }
        const w = q.way[z.k]; if (!w) { if (u.length === l.length && u.every(i => A.cx(s.P[i]) > (q.x1 - 2) * T)) z.ok = 1; } else if (z.w > 0) z.w--; else { const gx = w[0] * T + 8, d = gx - z.x; if (Math.abs(d) <= w[1]) { z.x = gx; z.w = w[2]; z.k++; } else z.x += Math.sign(d) * w[1]; }
        for (const i of u) { const p = s.P[i]; if (Math.abs(A.cx(p) - z.x) > h + 5 && A.cx(p) < (q.x1 + 3) * T) z.b[i]++; else z.b[i] = Math.max(0, z.b[i] - 2); if (z.b[i] > 44) { const c = z.c; all(s, D, z); Object.assign(z, INIT.shade(q), { c }); return; } }
        if (u.length < l.length) { const c = z.c; all(s, D, z); Object.assign(z, INIT.shade(q), { c }); }
      },
      disco(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (s.t % q.per < 10) return;
        for (const i of UPL(s)) { const p = s.P[i], x = A.cx(p); if (!p.g || p.y + p.h !== FY || x < q.x0 * T || x >= q.x1 * T || p.md >= 0) continue; const c = q.st.find(v => x >= v.x * T && x < (v.x + v.w) * T); if (!c) continue; const h = hue(q, s.t, c); if (h === 3 || h < 2 && h !== team(s, i)) back(s, D, i, z); }
      },
      defuse(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); z.lit = z.lit.map(v => Math.max(0, v - 1)); if (z.w) z.w--; if (z.ok) return;
        if (!z.sd) z.sd = (s.t * 7 + s.wipes * 131 + s.falls * 17) | 1; if (!z.on) { if (UPL(s).some(i => A.cx(s.P[i]) > q.x0 * T)) { z.on = 1; z.tm = q.tm; } return; }
        if (--z.tm <= 0) blow(s, D, q, z);
      },
      photo(s, D, q, z) {
        if (z.fl) z.fl--; if (z.w) z.w--; if (z.ok) return; if (!z.on) { if (ready(s, q.x0)) { z.on = 1; z.t = 0; } return; }
        if (!UPL(s).length) { Object.assign(z, INIT.photo(q)); return; } if (++z.t < q.per) return; z.t = 0; z.fl = 22;
        if (match(UPL(s).map(i => s.P[i]), poses(s, q, z))) { if (++z.k >= q.shots.length) z.ok = 1; } else { z.k = Math.max(0, z.k - 1); z.w = 50; }
      },
      crane(s, D, q, z) {
        const m = s.M[q.r], u = UPL(s); if (z.ok) return; for (const i of u) { const p = s.P[i]; if (q.pil.some(c => Math.abs(A.cx(p) - c.x * T - 8) < 13 && p.y + p.h > (c.y - 1) * T + 5)) A.kill(s, D, i, 'spike'); } if (q.rv) z.rv = Math.floor(s.t / q.rv) & 1;
        if (!q.solo) {
          const dn = c => u.some(i => s.P[i].g && near(s.P[i], { x: c, y: F }, 22, 4)) ? 1 : 0; z.l = dn(q.cl); z.r = dn(q.cr); const L = (D.rails[q.r].x1 - D.rails[q.r].x0) * T, d = (z.r - z.l) * (z.rv ? -1 : 1);
          z.v = d ? Math.max(-1.7, Math.min(1.7, z.v + d * 0.07)) : Math.abs(z.v) < 0.09 ? 0 : z.v - Math.sign(z.v) * 0.09; const p0 = m.p; m.p = Math.max(0, Math.min(1, m.p + z.v / L)); if (m.p === p0) z.v = 0; m.vx = (m.p - p0) * L; m.vy = 0; m.w = 0;
        }
        if (u.some(i => s.P[i].g && near(s.P[i], q.btn, 20, 4))) z.ok = 1;
      },
      maze(s, D, q, z) {
        if (z.w) z.w--; if (z.ok) return; if (!z.sd) z.sd = (s.t * 13 + s.falls * 7 + s.wipes) | 1; const u = UPL(s), m = mazeOf(z.sd, q.W, q.H), reset = () => { z.x = z.y = z.hx = z.hy = z.ht = 0; z.w = 50; z.mv = 40; z.hd = -1; if (++z.n % 6 === 0) z.sd += 2; };
        z.d = q.pads.map(c => u.some(i => s.P[i].g && Math.abs(s.P[i].vx) < 0.9 && near(s.P[i], { x: c, y: F }, 20, 4)) ? 1 : 0); if (!z.on) { if (z.d.some(Boolean)) z.on = 1; else return; }
        const n = z.d.reduce((a, b) => a + b, 0), k = n === 1 ? z.d.indexOf(1) : -1; if (z.mv) z.mv--; if (k < 0) z.hd = -1;
        else if (z.hd !== k ? z.mv < 14 || !z.mv : !z.mv) { const same = z.hd === k; z.hd = k; z.mv = same ? 17 : 30; if (!open(m, q.W, q.H, z.x, z.y, k)) { reset(); return; } z.x += DIR[k][0]; z.y += DIR[k][1]; z.st = s.t; }
        if (z.x === q.W - 1 && z.y === q.H - 1) { z.ok = 1; return; }
        if (q.hunt) { z.ht++; if (z.ht > 300 && z.ht % q.hunt === 0) { const v = route(m, q.W, q.H, z.hx, z.hy, z.x, z.y); if (v >= 0) { z.hx += DIR[v][0]; z.hy += DIR[v][1]; } } if (z.ht > 300 && z.hx === z.x && z.hy === z.y) reset(); }
      },
      beat(s, D, q, z) {
        if (z.w) z.w--; if (z.g) z.g--; if (z.ok) return; if (!z.on) { if (ready(s, q.x0)) { z.on = 1; z.t = 0; z.hp = q.hp; } return; } z.t++;
        const j = (z.t - 130) / q.bt; if (j < 0 || j % 1) return; const { need, bad } = notes(s, q, j), on = l => UPL(s).some(i => Math.abs(A.cx(s.P[i]) - q.l[l] * T - 8) < 18);
        const miss = need.filter(l => !on(l)).length + bad.filter(on).length; if (miss) { z.hp--; z.w = 30; if (z.hp <= 0) { Object.assign(z, INIT.beat(q), { w: 60 }); return; } } else z.g = 14; if (j >= q.ch.length - 1) z.ok = 1;
      },
      doors(s, D, q, z) {
        if (z.w) z.w--; if (z.g) z.g--; if (z.ok) return; if (!z.on) { if (ready(s, q.x0)) { z.on = 1; z.t = 0; z.sd = (s.t * 11 + s.wipes) | 1; } return; }
        z.t++; const d = deal(s, q, z), u = UPL(s), at = q.at.findIndex(c => u.length && u.length === LV(s).length && u.every(i => Math.abs(A.cx(s.P[i]) - c * T - 8) < 24)); z.h = at >= 0 && z.t > d.end + 20 ? z.h + 1 : 0;
        if (z.h > 80 || z.t >= q.tm + d.end - 150) { if (at >= 0 && d.at[d.ans] === at) { z.r++; z.g = 40; if (z.r >= q.n) { z.ok = 1; return; } } else { z.r = 0; z.w = 60; } z.t = 0; z.h = 0; z.sd = (s.t * 11 + s.wipes) | 1; }
      },
      siege(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.ok) { z.h = []; return; } const u = UPL(s); if (!z.on) { if (!u.some(i => A.cx(s.P[i]) > (q.x0 + 4) * T)) return; z.on = 1; }
        const n = q.pl.filter(c => u.some(i => s.P[i].g && near(s.P[i], c, 24, 4))).length; z.d = n >= Math.min(q.pl.length, Math.max(1, LV(s).length)) ? 1 : 0; z.g = Math.max(0, z.g + (z.d ? 1 : -0.25)); if (z.g >= q.goal) { z.ok = 1; return; }
        hazard(s, D, q, z, Math.max(34, q.ev - s.n * 7 - Math.floor(z.g / q.goal * 14)), q.x0 * T, q.x1 * T, q.x0 * T, q.x1 * T);
      },
      haz(s, D, q, z) { z.c = z.c.map(v => Math.max(0, v - 1)); if (D.puz.every((v, i) => v === q || v.cp !== q.cp || s.pz[i].ok)) { z.h = []; z.ok = 1; return; } hazard(s, D, q, z, q.ev || 110, q.x0 * T, q.x1 * T, q.x0 * T, q.x1 * T); },
      twins(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.z) z.z--; if (z.ok) return; const l = LV(s), u = UPL(s), up = p => p.y + p.h <= 15 * T, zap = () => { all(s, D, z); z.on = 0; z.px = q.x0 * T; z.z = 40; };
        if (q.solo) { const p = s.P[0]; if (p.dead) { z.on = 0; z.px = q.x0 * T; return; } if (!z.on) { if (A.cx(p) > q.x0 * T && up(p) && p.g) z.on = 1; return; } z.px += 1.15; if (z.px > q.x1 * T) { z.ok = 1; return; } if (Math.abs(A.cx(p) - z.px) > q.lim || !up(p)) zap(); return; }
        if (!z.on) { if (l.length > 1 && u.length === l.length && u.every(i => A.cx(s.P[i]) > q.x0 * T && s.P[i].g) && u.some(i => up(s.P[i])) && u.some(i => !up(s.P[i]))) z.on = 1; else if (u.some(i => A.cx(s.P[i]) > (q.x0 + 4) * T)) zap(); return; }
        const xs = u.map(i => A.cx(s.P[i])), a = Math.min(...xs), b = Math.max(...xs); if (a > q.x1 * T) { z.ok = 1; z.on = 0; return; }
        z.f = (b - a) / (q.lim + (s.n - 2) * 14); if (u.length < l.length || z.f > 1 || !u.some(i => up(s.P[i])) || !u.some(i => !up(s.P[i]))) zap();
      },
      race(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); if (z.w) z.w--; if (z.ok) return; if (!z.on) { if (s.P.some(p => p.mt >= 0 && A.cx(p) > q.x0 * T)) z.on = 1; return; }
        if (UPL(s).some(i => A.cx(s.P[i]) > q.x1 * T)) { z.ok = 1; return; } z.x += q.sp * (s.n === 1 ? 0.94 : 1); if (z.x > q.x1 * T) { all(s, D, z); s.E.forEach(e => { if (e.k === 5 && !e.dead) { e.dead = 1; e.how = 'poof'; } }); Object.assign(z, INIT.race(q), { w: 90, c: z.c }); }
      },
      tandem(s, D, q, z) {
        z.c = z.c.map(v => Math.max(0, v - 1)); const l = LV(s), u = UPL(s); if (l.length < 2 || z.ok) return;
        if (!z.on) { const j = s.E.findIndex(e => e.k === 5 && !e.dead && e.rd < 0 && e.x > q.x0 * T && e.x < q.x1 * T); if (j < 0 || u.length < l.length || !u.every(i => s.P[i].g && s.P[i].ca < 0 && s.P[i].by < 0 && Math.abs(A.cx(s.P[i]) - A.cx(s.E[j])) < 30)) return; z.on = 1; z.t = 0; z.ld = u[0]; for (const i of u) { A.release(s, s.P[i]); s.P[i].R.m = 0; if (i !== z.ld) s.P[i].md = z.ld; } const e = s.E[j]; e.rd = z.ld; e.st = 0; e.d = 1; e.vx = 0; e.bk = 0; s.P[z.ld].mt = j; return; }
        z.t++; const p = s.P[z.ld], done = A.cx(p) > q.x1 * T && !p.dead; if (!done && !p.dead && p.mt >= 0) return; z.on = 0; for (const i of l) { const o = s.P[i]; if (i !== z.ld) { o.md = -1; if (done) { o.x = p.x; o.y = p.y; o.vx = 0; o.vy = -3; o.g = 0; o.inv = 30; } } if (!done && !o.dead) { A.spawn(s, D, i); z.c[i] = 50; } } if (done) z.ok = 1;
      },
      wild(s, D, q, z) { z.t = s.t % q.per; if (z.t) return; for (const e of s.E) if (e.k === 5 && e.rd >= 0 && e.g && e.x > q.x0 * T && e.x < q.x1 * T) { e.d = -e.d; e.vy = -2; e.g = 0; } },
      joust(s, D, q, z) {
        if (z.ok) return; const u = UPL(s); if (!z.on) { if (!s.P.some(p => p.mt >= 0)) return; z.on = 1; } const need = q.need + s.n, on = Math.min(s.n > 2 ? 3 : 2, need - z.n);
        while (z.r.length < on) { const k = z.r.length + z.n; z.r.push({ x: q.x1 * T - 30, y: 0, vy: 0, d: -1, t: k * 47, st: 0, w: 60 + k * 20 }); }
        z.r = z.r.filter(r => {
          r.t++; if (r.w) { r.w--; return true; } if (r.st) return ++r.st < 40; r.x += r.d * 2.1; if (r.x < (q.x0 + 1) * T) r.d = 1; if (r.x > (q.x1 - 1) * T) r.d = -1; r.y += r.vy; r.vy -= 0.24; if (r.y <= 0) { r.y = 0; r.vy = 0; if (r.t % 110 === 0) r.vy = 4.1; }
          for (const i of u) {
            const p = s.P[i], e = p.mt >= 0 ? s.E[p.mt] : p; if (Math.abs(A.cx(p) - r.x) > 22) continue; const h = FY - e.y - e.h, d = h - r.y; if (Math.abs(d) > 34) continue;
            if (p.mt >= 0 && d > 7) { r.st = 1; r.vy = 0; z.n++; z.hit = s.t; e.vy = -4; e.g = 0; if (z.n >= need) z.ok = 1; return true; }
            if (p.mt >= 0 && d > -8) { r.d = -r.d; r.x += r.d * 6; e.vx = -e.vx * 0.8; e.d = -e.d; z.cl = s.t; continue; } if (!p.bp && !(p.inv > 0)) A.bump(s, i, r.d, undefined);
          }
          return true;
        });
      },
      hid(s, D, q, z) { z.c = z.c.map(v => Math.max(0, v - 1)); const R = q.room, u = UPL(s).filter(i => inside(s.P[i], q)); if (z.ok && !s.sec) for (const i of u) if (near(s.P[i], q.chest, 20, 12)) { s.sec = 1; s.secAt = s.t; } if (s.sec) return; if (z.w) z.w--; if (!z.sd) z.sd = (s.t * 3 + 5) | 1; HID[q.k](s, D, q, z, u, R); }
    };
    function blow(s, D, q, z) { const c = z.c; all(s, D, z); Object.assign(z, INIT.defuse(q), { w: 70, sd: (s.t * 7 + s.falls * 17) | 1, c }); }
    const inside = (p, q) => { const x = A.cx(p), R = q.room; return x > R.x * T && x < (R.x + R.w) * T && p.y > (R.y - 1) * T && p.y + p.h < (R.y + R.h + 1) * T; };

    const hx = (q, v) => (q.side < 0 ? q.room.x + v : q.room.x + q.room.w - v) * T;
    const reel = (z, k, t) => z.l[k] >= 0 ? z.l[k] : Math.floor((t + k * 7) / Math.max(7, 13 - k * 2)) % 5;
    const odd = z => { const a = rnd(z.sd, z.a) % 5, b = (a + 1 + rnd(z.sd, z.a + 9) % 4) % 5, k = rnd(z.sd, z.a + 30) % 5; return { a, b, k }; };
    const SAY = ['JUMP!', 'RUN LEFT!', 'RUN RIGHT!', 'DO NOT MOVE!', 'THROW ROPE!'];
    const PATH = [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0];
    const PLAT = [[3, 4.4], [5.2, 3.4], [7.6, 4.6], [9.8, 3.6]];
    const stars = [[3, 4.6], [5, 2.4], [6.5, 4.6], [8, 2.6], [9.5, 4.6], [11, 2.4], [4, 3.4], [10, 3.4]];
    const spot5 = (q, k) => [(q.room.x + 2 + k * 2.2) * T + 8, (q.f - 1 - (k % 2) * 1.6) * T];
    const HID = {
      lasers(s, D, q, z, u) { for (const i of u) if (hidBeams(q, s.t).some(r => r.on && A.over(box(s.P[i]), r))) back(s, D, i, z); },
      jump(s, D, q, z, u) { z.l = z.l.map((v, k) => k < PLAT.length ? v ? v > 420 ? 0 : v + 1 : u.some(i => { const p = s.P[i], r = plat(q, k); return p.g && p.y + p.h === r.y && p.x + p.w > r.x && p.x < r.x + r.w; }) ? 1 : 0 : 0); for (const i of u) { const p = s.P[i], x = A.cx(p), a = Math.min(hx(q, 2.8), hx(q, 11.6)), b = Math.max(hx(q, 2.8), hx(q, 11.6)); if (x > a && x < b && p.y + p.h > q.f * T - 7) back(s, D, i, z); } },
      path(s, D, q, z, u) { if (u.length && !z.on) z.on = s.t; if (!u.length && z.on && s.t - z.on > 200) z.on = 0; for (const i of u) { const p = s.P[i]; if (!p.g || p.y + p.h !== q.f * T) continue; const v = q.side < 0 ? (A.cx(p) / T - q.room.x) : q.room.x + q.room.w - A.cx(p) / T, k = Math.floor(v - 1.5); if (k >= 0 && k < PATH.length && !PATH[k]) { z.on = 0; back(s, D, i, z); } } },
      goat(s, D, q, z, u) {
        if (!u.length) { z.a = 0; z.x = hx(q, 9); z.b = 0; return; } if (!z.x) z.x = hx(q, 9); z.t++; const p = u.map(i => s.P[i]).sort((a, b) => Math.abs(A.cx(a) - z.x) - Math.abs(A.cx(b) - z.x))[0], d = z.x - A.cx(p), a = (q.room.x + 1) * T, b = (q.room.x + q.room.w - 1) * T;
        z.vy = Math.min(5, z.vy + 0.24); z.y = Math.min(0, z.y + z.vy); if (z.y === 0) z.vy = 0; if (z.x < a + 8 || z.x > b - 8) { if (Math.abs(d) < 56 && z.y === 0) { z.vy = -4.4; z.vx = z.x < a + 8 ? 2.6 : -2.6; } } else if (z.y === 0) z.vx = Math.sign(d || 1) * (1.2 + z.a * 0.1); z.x = Math.max(a, Math.min(b, z.x + z.vx));
        if (z.b) z.b--; else if (u.some(i => Math.abs(A.cx(s.P[i]) - z.x) < 14 && Math.abs(s.P[i].y + 26 - q.f * T - z.y) < 22)) { z.a++; z.b = 50; z.vy = -4; if (z.a >= 5) z.ok = 1; } if (z.t > 1200) { z.t = 0; z.a = 0; }
      },
      king(s, D, q, z, u) {
        const a = (q.room.x + 1.4) * T, b = (q.room.x + q.room.w - 1.4) * T; if (!z.on || !u.length) { z.on = u.length ? 1 : 0; z.a = 6; z.x = hx(q, 9); z.vx = 0; z.t = 0; return; } if (z.ok) return; z.t++; if (z.b) z.b--; const p = s.P[u[0]];
        const v = z.t % 130; if (v === 60) z.vx = Math.sign(A.cx(p) - z.x || 1) * 2.7; if (v < 60) z.vx *= 0.9; z.x += z.vx; if (z.x < a || z.x > b) { z.x = Math.max(a, Math.min(b, z.x)); z.vx *= -0.6; }
        for (const i of u) { const o = s.P[i], dx = Math.abs(A.cx(o) - z.x), f = q.f * T - o.y - o.h; if (dx < 20 && f < 28) { if (o.vy > 0 && f > 12 && !z.b) { z.a--; z.b = 26; o.vy = -5; o.bn = 1; } else if (f < 16 && !z.b && !(o.inv > 0)) back(s, D, i, z); } } if (z.a <= 0) z.ok = 1;
      },
      flip(s, D, q, z, u) { HID.rush(s, D, q, z, u); },
      rush(s, D, q, z, u) { for (const i of u) stars.forEach((v, k) => { const p = s.P[i]; if (!z.l[k] && Math.abs(A.cx(p) - (q.room.x + v[0]) * T) < 15 && Math.abs(A.cy(p) - (q.room.y + v[1]) * T) < 17) { z.l[k] = 1; z.a++; if (!z.on) { z.on = 1; z.t = q.k === 'flip' ? 900 : 400; } z.g = s.t; } }); if (z.a >= stars.length) { z.ok = 1; return; } if (z.on && --z.t <= 0) { z.on = 0; z.a = 0; z.l = z.l.map(() => 0); z.w = 40; } },
      moles(s, D, q, z, u) { if (!u.length) { z.on = 0; return; } if (!z.on) { z.on = 1; z.a = 0; z.b = 0; z.t = 0; } if (++z.t > Math.max(46, 84 - z.a * 5)) { z.t = 0; z.x = (z.x + 1 + rnd(s.t) % 4) % 5; if (++z.b > 5) { z.a = 0; z.b = 0; z.w = 40; } } },
      blind(s, D, q, z, u) { if (!z.x) z.x = (q.room.x + 2 + rnd(z.sd) % 100 / 10) * T; if (!u.length) { z.a = 0; z.y = 0; } },
      targets(s, D, q, z, u) { if (!z.on) return; if (--z.t <= 0) { z.on = 0; z.l = z.l.map(() => 0); z.a = 0; z.w = 40; } },
      odd(s, D, q, z, u) { if (!u.length) { z.a = 0; return; } if (z.on && --z.t <= 0) { z.on = 0; z.a = 0; z.w = 40; z.sd += 2; } },
      slots() { },
      balloon(s, D, q, z, u) {
        if (!u.length || !z.on) { z.on = u.length ? 1 : 0; z.x = hx(q, 7); z.y = (q.room.y + 1.6) * T; z.vx = 0; z.vy = 0; z.t = 0; return; } z.vy = Math.min(1.7, z.vy + 0.035); z.x += z.vx; z.y += z.vy; const a = q.room.x * T + 12, b = (q.room.x + q.room.w) * T - 12; if (z.x < a || z.x > b) { z.x = Math.max(a, Math.min(b, z.x)); z.vx *= -0.8; } if (z.y < q.room.y * T + 10) { z.y = q.room.y * T + 10; z.vy = 0.3; } if (z.b) z.b--;
        else for (const i of u) { const p = s.P[i], d = z.x - A.cx(p); if (Math.abs(d) < 20 && z.y > p.y - 12 && z.y < p.y + 16) { z.vy = -1.9; z.vx = Math.max(-2, Math.min(2, d * 0.09 + p.vx * 0.5 + (rnd(s.t) % 9 - 4) * 0.12)); z.b = 14; z.hb = s.t; } } if (++z.t > 900) z.ok = 1; if (z.y > q.f * T - 10) { z.on = 0; z.w = 40; }
      },
      simon(s, D, q, z, u) {
        if (!u.length) { z.on = 0; z.a = 0; return; } if (!z.on) { z.on = 1; z.t = 0; z.a = 0; } const p = s.P[u[0]], k = rnd(z.sd, z.a) % 5, len = Math.max(52, 88 - z.a * 5); if (z.t === 0) z.b = 0; if (z.t > 24) z.b |= (p.vy < -2 ? 1 : 0) | (p.vx < -1 ? 2 : 0) | (p.vx > 1 ? 4 : 0) | (Math.abs(p.vx) > 0.35 || !p.g || p.R.m ? 8 : 0) | (p.R.m ? 16 : 0);
        if (++z.t < len) return; z.t = 0; const good = k === 3 ? !(z.b & 8) : z.b >> k & 1; if (good) { if (++z.a >= 9) z.ok = 1; } else { z.a = 0; z.w = 40; z.sd += 2; }
      }
    };
    const plat = (q, k) => ({ x: Math.round(q.side < 0 ? (q.room.x + PLAT[k][0]) * T : (q.room.x + q.room.w - PLAT[k][0]) * T - 22), y: Math.round((q.room.y + PLAT[k][1]) * T), w: 22, h: 7 });
    const hidBeams = (q, t) => [4, 6.4, 8.8, 11].map((v, k) => { const per = 96 - k * 8, u = (t + k * 31) % per; return { x: hx(q, v) - 2, y: q.room.y * T, w: 4, h: q.room.h * T, on: u < per * 0.5, wn: u > per - 16 }; });
    const hidSpots = (s, q, z) => {
      if (z.ok) return []; if (q.k === 'moles') return z.on ? [[...spot5(q, z.x), z.x]] : [];
      if (q.k === 'targets') return [0, 1, 2, 3, 4].filter(k => !z.l[k]).map(k => [Math.round((q.room.x + 7 + Math.sin(s.t * (0.018 + k * 0.004) + k * 1.4) * 5.4) * T), Math.round((q.room.y + 1 + (k % 3) * 1.3) * T), k]);
      if (q.k === 'odd') return [0, 1, 2, 3, 4].map(k => [(q.room.x + 2.4 + k * 2.2) * T, (q.room.y + 2) * T, k]); return [];
    };
    function hidPoke(s, q, z, j) {
      if (z.w) return; if (q.k === 'moles') { if (z.l[7]) { z.l[7] = 0; } z.a++; z.b = Math.max(0, z.b - 1); z.g = s.t; z.t = 0; z.x = (z.x + 1 + rnd(s.t) % 4) % 5; if (z.a >= 10) z.ok = 1; }
      if (q.k === 'targets') { if (!z.on) { z.on = 1; z.t = 680; } z.l[j] = 1; z.g = s.t; if (++z.a >= 5) z.ok = 1; }
      if (q.k === 'odd') { if (s.t - (z.g || -99) < 30) return; z.g = s.t; if (j === odd(z).k) { z.on = 1; z.t = Math.max(130, 260 - z.a * 22); if (++z.a >= 6) z.ok = 1; } else { z.a = 0; z.on = 0; z.w = 40; z.sd += 2; } }
    }

    function spots(s, D, q, z) {
      if (q.t === 'defuse') return z.ok || !z.on ? [] : q.items.map((c, j) => ({ x: c.x * T + 8, y: c.y * T + 8, j, q, z }));
      if (q.t === 'hid') return hidSpots(s, q, z).map(v => ({ x: v[0], y: v[1], j: v[2], q, z, mv: q.k === 'targets' })); return [];
    }
    function poke(s, D, v, i) {
      const { q, z, j } = v; if (q.t === 'hid') { hidPoke(s, q, z, j); return; }
      if (z.ok || z.lit[j] || z.w > 20) return; z.lit[j] = 30; if (j === wire(z).w) { z.k++; z.tm = q.tm; z.hit = s.t; if (z.k >= q.n) z.ok = 1; } else blow(s, D, q, z);
    }
    function use(s, D, q, z, i, ax, ay) {
      const p = s.P[i];
      if (q.t === 'bomb' && z.st === 1 && z.by === i) { const L = Math.hypot(ax, ay) || 1; Object.assign(z, { st: 2, by: -1, o: i, t: 0, x: A.cx(p), y: p.y - 6, vx: ax / L * 6 + p.vx * 0.3, vy: ay / L * 6 - 0.8 }); return true; }
      if (q.t === 'hid' && inside(p, q) && !z.ok) {
        if (q.k === 'slots') { const k = z.l.indexOf(-1); if (k < 0 || z.w) return true; z.l[k] = reel(z, k, s.t); z.g = s.t; if (k === 2) { if (z.l.every(v => v === z.l[0])) z.ok = 1; else { z.w = 50; z.rs = 1; } } return true; }
        if (q.k === 'blind') { const d = Math.abs(A.cx(p) - z.x); z.g = s.t; z.y = d < 14 ? 0 : d; if (d < 14) z.ok = 1; else if (++z.a >= 8) { z.a = 0; z.sd += 2; z.x = 0; z.w = 40; } return true; }
      }
      return false;
    }
    const pre = (s, D, q, z) => { if (q.t === 'hid' && q.k === 'slots' && z.rs && z.w === 1) { z.l = [-1, -1, -1]; z.rs = 0; } };
    function solid(s, D, q, z, i, out) {
      if (q.t === 'crane' && z.ok) out.push({ x: q.x0 * T, y: FY, w: (q.x1 - q.x0) * T, h: 8, k: 'bridge', i }); if (q.t === 'crane' && !z.ok) for (const c of q.pil) out.push({ x: c.x * T, y: c.y * T, w: T, h: (ROWS - c.y) * T, k: 'pil', i });
      if (q.t === 'hid' && q.k === 'jump') PLAT.forEach((_, k) => { if (!(z.l[k] > 34)) { const r = plat(q, k); out.push({ ...r, k: 'hop', i: k }); } });
    }
    const RD = { 2: [[3, 'STEER'], [4, 'JUMP']], 3: [[1, 'LEFT'], [2, 'RIGHT'], [4, 'JUMP']], 4: [[1, 'LEFT'], [2, 'RIGHT'], [4, 'JUMP'], [4, 'JUMP']] };
    const jobs = (s, z) => { const l = LV(s), t = RD[l.length] || [[7, 'EVERYTHING']], o = []; l.forEach((i, k) => { const v = t[(k + Math.floor(z.t / 480)) % l.length]; o[i] = { m: v[0], n: v[1] }; }); return o; };
    function blend(s, D, inp) { const k = D.puz.findIndex((q, i) => q.t === 'tandem' && s.pz[i].on && s.cp === q.cp); if (k < 0) return inp; const z = s.pz[k], r = jobs(s, z), o = inp.map(() => [0, 1, -1]); let m = 0; inp.forEach((v, i) => { if (r[i]) m |= v[0] & r[i].m; }); o[z.ld] = [m, 1, -1]; return o; }
    const mirror = (s, D, e) => D.puz.some(q => q.t === 'wild' && s.cp === q.cp && e.x > q.x0 * T && e.x < q.x1 * T);

    const KEEP = { guide: [], bomb: ['x', 'y', 'vx', 'vy'], shade: ['x'], hid: ['x', 'y', 'vx', 'vy'], race: ['x'], twins: ['px'], crane: ['v'] };
    const rd = v => Math.round(v * 256) / 256;
    const round = (q, z) => { for (const k of KEEP[q.t] || []) z[k] = rd(z[k]); if (z.h && z.h.length) for (const h of z.h) { h.x = rd(h.x); h.y = rd(h.y); } if (q.t === 'joust') for (const r of z.r) { r.x = rd(r.x); r.y = rd(r.y); r.vy = rd(r.vy); } };
    return { SEC, INIT, TICK, spots, poke, use, solid, blend, jobs, mirror, back, round, pre, rects, cloud, team, hue, wire, cell, poses, fits, mazeOf, route, open, half, notes, land, deal, inside, hidBeams, hidSpots, plat, reel, odd, stars, SAY, PATH, spot5, hx, rnd, DIR };
  };
});
