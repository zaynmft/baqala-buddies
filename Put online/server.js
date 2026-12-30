const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const Sim = require('./public/sim.js');
const Levels = require('./public/levels.js');

const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 4, MIN_PLAYERS = 1, MAX_ROOMS = 150, GRACE_MS = 12000;
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const JS = 'text/javascript; charset=utf-8';
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/levels.js': ['levels.js', JS], '/puzzles.js': ['puzzles.js', JS], '/rooms.js': ['rooms.js', JS], '/roomdraw.js': ['roomdraw.js', JS], '/puzdraw.js': ['puzdraw.js', JS], '/fx.js': ['fx.js', JS], '/fx.png': ['fx.png', 'image/png'], '/sim.js': ['sim.js', JS], '/art.js': ['art.js', JS], '/hero.js': ['hero.js', JS], '/power.js': ['power.js', JS], '/wear.js': ['wear.js', JS],
  '/fonts/bungee.woff2': ['fonts/bungee.woff2', 'font/woff2'], '/fonts/pressstart.woff2': ['fonts/pressstart.woff2', 'font/woff2'], '/fonts/jersey.woff2': ['fonts/jersey.woff2', 'font/woff2'],
  '/sound.js': ['sound.js', JS], '/client.js': ['client.js', JS]
};

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') { res.writeHead(200); res.end('ok'); return; }
  const file = Object.hasOwn(FILES, url) ? FILES[url] : null;
  if (!file) { res.writeHead(404); res.end('Not found'); return; }
  fs.readFile(path.join(__dirname, 'public', file[0]), (err, data) => {
    if (err) { res.writeHead(500); res.end('Error'); return; }
    res.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 2048, perMessageDeflate: { threshold: 400, zlibDeflateOptions: { level: 1 } } });
const rooms = new Map();

const send = (p, text) => { if (p.ws && p.ws.readyState === 1) p.ws.send(text); };
function broadcast(room, msg) { const t = JSON.stringify(msg); for (const p of room.players) send(p, t); }
function info(room) {
  return {
    t: 'room', pub: process.env.PUBLIC_URL || '', code: room.code, phase: room.phase, lv: room.lv, host: room.host, res: room.res, next: room.next, go: !!room.timer,
    players: room.players.map(p => ({ id: p.id, name: p.name, k: p.k, look: p.look, sel: p.sel, on: !!p.ws }))
  };
}
function makeCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += LETTERS[crypto.randomInt(LETTERS.length)];
    if (!rooms.has(c)) return c;
  }
}
function roll(room, lv) {
  if (Levels.LEVELS[lv].twist !== 'chaos') return 0;
  if (room.calm > 0 || Math.random() > 0.25) { room.calm = Math.max(0, (room.calm || 0) - 1); return 0; }
  room.calm = 2; return crypto.randomInt(1, 1 << 30);
}
const BEFORE = 190, AFTER = 80, SCORE = { prank: 70, boom: 60, rammed: 44, thrown: 30, foe4: 28, lava: 24, spill: 24, jet: 22, laser: 22, foe0: 18, foe1: 18, foe2: 18, foe3: 18, water: 16, spike: 15, fall: 12, boss: 8, catch: 5, squash: 4 };
function close(room) { const c = room.rec && room.rec.open; if (c) { room.rec.open = null; if (c.inp.length - c.at > 25 && (!room.rec.best || c.score > room.rec.best.score)) room.rec.best = c; } }
function judge(room, before, inp) {
  const s = room.state, rec = room.rec, D = defOf(s), ev = [];
  s.P.forEach((p, i) => {
    const b = before[i], flung = p.bb && s.t - p.bb < 90;
    if (p.dead && !b.dead && p.why !== 'quit') {
      let n = SCORE[p.why] || 10; const nx = D.cps[s.cp + 1];
      if (flung) n += 26; if (b.mt >= 0) n += 24; if (b.tow) n += 14; if (s.cz && s.cz.e.length) n += 22; if (s.cz && s.t - s.cz.ring < 90) n += 22; if (nx && nx.x * 16 - p.x < 90 && nx.x * 16 > p.x) n += 18; if (Math.abs(b.vx) + Math.abs(b.vy) > 8) n += 8;
      ev.push({ why: p.why, i, who: p.who, n, d: 1, mt: b.mt >= 0 ? 1 : 0, fl: flung ? 1 : 0 });
    } else if (p.bp === 45 && b.bp !== 45 && p.by2 >= 0) ev.push({ why: 'rammed', i, who: p.by2, n: SCORE.rammed });
    else if (b.mt >= 0 && p.mt < 0 && !p.dead && s.E[b.mt] && s.E[b.mt].st >= 98) ev.push({ why: 'thrown', i, who: -1, n: SCORE.thrown });
    for (const k of ['spill', 'catch', 'squash']) if (p.st[k] > b[k] && !p.dead) ev.push({ why: k, i, who: -1, n: SCORE[k] });
  });
  if (rec.open) { rec.open.inp.push(inp); for (const e of ev) if (e.n >= 10) { rec.open.score += e.why === 'lava' ? 4 : 30; if (e.d && e.i !== rec.open.e.i && rec.open.more < s.P.length - 1) rec.open.more++; } if (rec.open.inp.length - rec.open.at > AFTER) close(room); }
  rec.inp.push(inp); if (rec.inp.length > 600) rec.inp.splice(0, 300);
  if (ev.length && rec.snaps.length) {
    const e = ev.sort((a, b) => b.n - a.n)[0], score = e.n + Math.random() * 8 + (ev.filter(q => q.n >= 10).length - 1) * (e.why === 'lava' ? 6 : 30);
    if (!(rec.open && rec.open.score >= score) && !(rec.best && rec.best.score >= score)) {
      const from = [...rec.snaps].reverse().find(q => q.t <= s.t - BEFORE) || rec.snaps[0], len = s.t - from.t;
      if (len > 40 && len <= rec.inp.length) { if (rec.open && rec.open.inp.length - rec.open.at > 25) close(room); rec.open = { score, body: from.body, inp: rec.inp.slice(-len), at: len, e, more: ev.filter(q => q.d && q !== e).length, cz: s.cz ? s.cz.e.slice() : [], pl: room.players.map(p => ({ name: p.name, look: p.look })) }; }
    }
  }
  if (s.t % 20 === 0) { rec.snaps.push({ t: s.t, body: JSON.stringify(s) }); if (rec.snaps.length > 14) rec.snaps.shift(); }
}

const defOf = s => Levels.def(s.lv, s.n === 1);
function start(room, lv, keep) {
  const old = room.state;
  room.lv = lv; room.phase = 'play'; room.res = null; room.ep++;
  const used = [];
  for (const p of room.players) { if (used.includes(p.k)) p.k = [0, 1, 2, 3].find(k => !used.includes(k)); used.push(p.k); }
  const s = Sim.create(lv, room.players.length, room.ep, room.players.map(p => p.k), keep && old && old.lv === lv ? 0 : roll(room, lv));
  if (keep && old && old.lv === lv) {
    s.cp = old.cp; s.coins = old.coins; s.t = old.t; s.falls = old.falls; s.grap = old.grap; s.seen = old.seen; s.cz = old.cz;
    Sim.retry(s, defOf(s));
  }
  s.inp = room.players.map(() => [0, 1, -1]);
  room.state = s; if (!keep || !room.rec || room.rec.lv !== lv) room.rec = { lv, best: null }; close(room); room.rec.snaps = []; room.rec.inp = [];
  for (const p of room.players) { p.queue = []; p.inp = [0, 1, -1]; }
  broadcast(room, info(room));
  sendState(room);
}
function select(room, lv) {
  stopCount(room);
  room.phase = 'select'; room.next = lv; room.state = null; room.res = null;
  for (const p of room.players) { p.sel = false; }
  broadcast(room, info(room));
}
function stopCount(room) { clearTimeout(room.timer); room.timer = null; }
function checkSelect(room) {
  stopCount(room);
  if (room.phase === 'select' && room.players.length >= MIN_PLAYERS && room.players.every(p => p.sel)) {
    room.timer = setTimeout(() => { room.timer = null; if (room.phase === 'select') start(room, room.next, false); }, 3200);
  }
  broadcast(room, info(room));
}
function lobby(room) {
  stopCount(room); room.phase = 'lobby'; room.state = null; room.res = null; broadcast(room, info(room)); }
function remove(room, p) {
  const i = room.players.indexOf(p);
  if (i < 0) return;
  clearTimeout(p.timer);
  room.players.splice(i, 1);
  if (!room.players.length) { stopCount(room); rooms.delete(room.code); return; }
  if (room.host === p.id) room.host = room.players[0].id;
  if (room.phase === 'select') { if (room.players.length < MIN_PLAYERS) lobby(room); else checkSelect(room); return; }
  if (room.phase === 'play') {
    broadcast(room, { t: 'note', text: p.name + ' left' });
    if (room.players.length < MIN_PLAYERS) lobby(room); else start(room, room.lv, true);
  } else broadcast(room, info(room));
}
function sendState(room) {
  const body = JSON.stringify(room.state);
  for (const p of room.players) send(p, '{"t":"s","ack":' + p.ack + ',"s":' + body + '}');
}
function finish(room) {
  close(room); let c = room.rec && room.rec.best;
  if (!c && room.rec && room.rec.snaps.length) { const t = room.state.t, f = [...room.rec.snaps].reverse().find(q => q.t <= t - 200) || room.rec.snaps[0], len = Math.min(room.rec.inp.length, t - f.t - 1); if (len > 90) c = { body: f.body, inp: room.rec.inp.slice(-len), at: len - 70, e: { why: 'clean', i: 0, who: -1 }, more: 0, cz: [], pl: room.players.map(p => ({ name: p.name, look: p.look })) }; }
  if (c) broadcast(room, { t: 'clip', lv: room.lv, s: JSON.parse(c.body), inp: c.inp, at: c.at, e: c.e, more: c.more, cz: c.cz, pl: c.pl }); room.rec = null;
  const s = room.state, L = Levels.LEVELS[room.lv];
  room.res = {
    lv: room.lv, secs: Math.round(s.t / 60), falls: s.falls, grap: s.grap, coins: s.coins,
    medals: [s.t / 60 <= L.par[0] * 2, s.falls <= L.par[1], s.grap <= L.par[2]],
    stats: s.n === 1 ? [] : s.P.map((p, i) => ({ id: room.players[i].id, ...p.st }))
  };
  room.phase = 'result'; room.state = null;
  broadcast(room, info(room));
}
function tick(room) {
  const inp = room.players.map(p => {
    while (p.queue.length > 7) {
      const q = p.queue.shift();
      p.queue[0].v[0] |= q.v[0] & (Sim.B.J | Sim.B.ACT | Sim.B.AB | Sim.B.QUIT);
    }
    const q = p.queue.shift();
    if (q) { p.inp = q.v; p.ack = q.n; }
    return p.inp;
  });
  const s = room.state, before = s.P.map((p, i) => ({ dead: p.dead, mt: p.mt, bp: p.bp, vx: p.vx, vy: p.vy, tow: s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i) || p.R.m === 2 && p.R.k === 3, spill: p.st.spill, catch: p.st.catch, squash: p.st.squash })), t0 = s.t;
  Sim.step(s, defOf(s), inp);
  if (s.t !== t0 && !s.win) judge(room, before, inp.map(v => v.slice()));
  if (s.win > 110) finish(room);
  else if (s.t % 3 === 0 || s.win === 1) sendState(room);
}
let last = performance.now(), acc = 0;
setInterval(() => {
  const now = performance.now();
  acc = Math.min(acc + now - last, 250); last = now;
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60;
    for (const room of rooms.values()) if (room.phase === 'play') tick(room);
  }
}, 4);

const int = (v, lo, hi) => Number.isInteger(v) ? Math.max(lo, Math.min(hi, v)) : lo;
const cleanName = v => String(v || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 12) || 'Snack';
const cleanLook = l => { l = l && typeof l === 'object' ? l : {}; return { skin: int(l.skin, 0, 30), hat: int(l.hat, 0, 30), face: int(l.face, 0, 30), neck: int(l.neck, 0, 30), rope: int(l.rope, 0, 30) }; };

wss.on('connection', ws => {
  let room = null, me = null;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  const fail = text => ws.send(JSON.stringify({ t: 'err', text }));
  const welcome = () => {
    ws.send(JSON.stringify({ t: 'hi', id: me.id, token: me.token, code: room.code, ack: me.ack }));
    broadcast(room, info(room));
  };

  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { ws.send(JSON.stringify({ t: 'pong', at: +m.at || 0 })); return; }

    if (!me) {
      if (m.t !== 'join') return;
      if (m.code) {
        room = rooms.get(String(m.code).toUpperCase());
        if (!room) return fail('That room has closed or the code is wrong. Ask your friend for a fresh link.');
        const old = room.players.find(p => p.token === m.token);
        if (old) {
          clearTimeout(old.timer);
          const prev = old.ws;
          me = old; me.ws = ws; me.queue = []; me.inp = [0, 1, -1]; me.ack = 0;
          if (prev) prev.close();
          return welcome();
        }
        if (room.players.length >= MAX_PLAYERS) { room = null; return fail('That room is full. Four snacks is the limit.'); }
      } else {
        if (rooms.size >= MAX_ROOMS) return fail('The server is full right now. Try again in a few minutes.');
        room = { code: makeCode(), players: [], host: 0, phase: 'lobby', lv: 0, ep: 0, state: null, res: null, next: 0, timer: null, nextId: 1 };
        rooms.set(room.code, room);
      }
      const used = room.players.map(p => p.k);
      const free = [0, 1, 2, 3].find(k => !used.includes(k));
      const want = int(m.k, 0, 3);
      me = { id: room.nextId++, token: crypto.randomUUID(), name: cleanName(m.name), k: used.includes(want) ? free : want, look: cleanLook(m.look), ws, queue: [], inp: [0, 1, -1], ack: 0, timer: null, chat: 0, sel: false };
      room.players.push(me);
      if (!room.host) room.host = me.id;
      welcome();
      if (room.phase === 'select') checkSelect(room);
      if (room.phase === 'play') { broadcast(room, { t: 'note', text: me.name + ' joined' }); start(room, room.lv, true); }
      return;
    }
    if (me.ws !== ws) return;

    if (m.t === 'i' && Array.isArray(m.q)) {
      for (const e of m.q.slice(0, 12)) {
        if (Array.isArray(e) && Number.isSafeInteger(e[0]) && e[0] > me.ack) me.queue.push({ n: e[0], v: [e[1] & 2047, int(e[2], -127, 127), int(e[3], -127, 127)] });
      }
      if (me.queue.length > 60) me.queue.splice(0, me.queue.length - 60);
    } else if (m.t === 'pick' && room.phase !== 'play') {
      me.look = cleanLook(m.look); me.name = cleanName(m.name || me.name);
      broadcast(room, info(room));
    } else if (m.t === 'start' && me.id === room.host && room.phase !== 'play') {
      if (room.players.length < MIN_PLAYERS) return;
      const lv = int(m.lv, 0, Levels.LEVELS.length - 1);
      if (room.phase === 'result') start(room, lv, false); else select(room, lv);
    } else if (m.t === 'claim' && room.phase === 'select') {
      const k = int(m.k, 0, 3), taken = room.players.find(p => p !== me && p.sel && p.k === k);
      if (taken) return fail(taken.name + ' got there first. Pick another snack.');
      if (me.sel && me.k === k) me.sel = false;
      else { me.k = k; me.sel = true; }
      me.look = cleanLook(m.look);
      checkSelect(room);
    } else if (m.t === 'weapon' && room.phase === 'play' && room.state.bo && room.state.bo.st === 1) {
      const st = room.state, p = st.P[room.players.indexOf(me)];
      if (p) { p.wp = Sim.PICK.includes(+m.w) ? +m.w : 1; p.rd = 1; close(room); room.rec.snaps = []; room.rec.inp = []; sendState(room); }
    } else if (m.t === 'snack' && room.phase === 'play' && room.state.bo && room.state.bo.st === 1) {
      const p = room.state.P[room.players.indexOf(me)];
      if (p && !p.rd) { p.k = int(m.k, 0, 3); close(room); room.rec.snaps = []; room.rec.inp = []; sendState(room); }
    } else if (m.t === 'retry' && room.phase === 'play' && !room.state.win) {
      const r = Sim.giveUp(room.state, defOf(room.state)); close(room); room.rec.snaps = []; room.rec.inp = [];
      broadcast(room, { t: 'note', text: room.state.n === 1 ? 'Back to the checkpoint' : me.name + (r === 3 ? ' restarted the boss fight' : r === 2 ? ' restarted the level' : r === 0 ? ' sent everyone to the checkpoint' : ' sent everyone back. That used one respawn each') });
    } else if (m.t === 'lobby' && me.id === room.host && room.phase !== 'lobby') lobby(room);
    else if (m.t === 'e' || m.t === 'p') {
      const now = Date.now();
      if (now - me.chat < 250) return;
      me.chat = now;
      if (m.t === 'e') broadcast(room, { t: 'e', id: me.id, e: int(m.e, 0, 3) });
      else if (Number.isFinite(m.x) && Number.isFinite(m.y)) broadcast(room, { t: 'p', id: me.id, x: Math.round(m.x), y: Math.round(m.y) });
    } else if (m.t === 'leave') {
      const p = me; p.ws = null; remove(room, p); ws.close();
    }
  });

  ws.on('close', () => {
    if (!me || me.ws !== ws) return;
    me.ws = null; me.queue = []; me.inp = [0, 1, -1];
    const p = me, r = room;
    broadcast(r, info(r));
    p.timer = setTimeout(() => remove(r, p), GRACE_MS);
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false; ws.ping();
  }
}, 15000);

server.listen(PORT, () => console.log('Baqala Buddies is running at http://localhost:' + PORT));
