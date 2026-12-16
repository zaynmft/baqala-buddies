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
  '/levels.js': ['levels.js', JS], '/sim.js': ['sim.js', JS], '/art.js': ['art.js', JS],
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
    players: room.players.map(p => ({ id: p.id, name: p.name, k: p.k, ks: p.ks, look: p.look, sel: p.sel, on: !!p.ws }))
  };
}
function makeCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += LETTERS[crypto.randomInt(LETTERS.length)];
    if (!rooms.has(c)) return c;
  }
}
function start(room, lv, keep) {
  const old = room.state;
  room.lv = lv; room.phase = 'play'; room.res = null; room.ep++;
  const solo = room.players.length === 1, one = room.players[0];
  if (solo && one.ks.length < 2) one.ks = [one.k, [0, 1, 2, 3].find(k => k !== one.k)];
  const used = [];
  if (!solo) for (const p of room.players) { if (used.includes(p.k)) p.k = [0, 1, 2, 3].find(k => !used.includes(k)); used.push(p.k); }
  const s = Sim.create(lv, solo ? 2 : room.players.length, room.ep, solo ? one.ks : room.players.map(p => p.k), solo);
  if (keep && old && old.lv === lv) {
    s.cp = old.cp; s.coins = old.coins; s.t = old.t; s.falls = old.falls; s.grap = old.grap; s.seen = old.seen;
    Sim.retry(s, Levels.def(lv));
  }
  s.inp = room.players.map(() => [0, 1, -1]);
  room.state = s;
  for (const p of room.players) { p.queue = []; p.inp = [0, 1, -1]; }
  broadcast(room, info(room));
  sendState(room);
}
function select(room, lv) {
  stopCount(room);
  room.phase = 'select'; room.next = lv; room.state = null; room.res = null;
  for (const p of room.players) { p.sel = false; p.ks = []; }
  broadcast(room, info(room));
}
function stopCount(room) { clearTimeout(room.timer); room.timer = null; }
function checkSelect(room) {
  stopCount(room);
  const alone = room.players.length === 1;
  for (const p of room.players) { if (!alone) p.ks = []; else { if (p.sel && !p.ks.length) p.ks = [p.k]; p.sel = p.ks.length === 2; } }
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
  const s = room.state, L = Levels.LEVELS[room.lv];
  room.res = {
    lv: room.lv, secs: Math.round(s.t / 60), falls: s.falls, grap: s.grap, coins: s.coins,
    medals: [s.t / 60 <= L.par[0] * 2, s.falls <= L.par[1], s.grap <= L.par[2]],
    stats: s.so ? [] : s.P.map((p, i) => ({ id: room.players[i].id, ...p.st }))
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
  const s = room.state;
  Sim.step(s, Levels.def(s.lv), inp);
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
const cleanLook = l => { l = l && typeof l === 'object' ? l : {}; return { skin: int(l.skin, 0, 1), hat: int(l.hat, 0, 9), rope: int(l.rope, 0, 9) }; };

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
      me = { id: room.nextId++, token: crypto.randomUUID(), name: cleanName(m.name), k: used.includes(want) ? free : want, look: cleanLook(m.look), ws, queue: [], inp: [0, 1, -1], ack: 0, timer: null, chat: 0, sel: false, ks: [] };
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
      if (room.players.length === 1) {
        if (me.ks.includes(k)) me.ks = me.ks.filter(q => q !== k); else if (me.ks.length < 2) me.ks = [...me.ks, k];
        me.sel = false; if (me.ks.length) me.k = me.ks[0];
      } else if (me.sel && me.k === k) me.sel = false;
      else { me.k = k; me.sel = true; }
      me.look = cleanLook(m.look);
      checkSelect(room);
    } else if (m.t === 'weapon' && room.phase === 'play' && room.state.bo && room.state.bo.st === 1) {
      const st = room.state, p = st.so ? st.P.find(q => !q.rd) : st.P[room.players.indexOf(me)];
      if (p) { p.wp = int(m.w, 1, 12); p.rd = 1; sendState(room); }
    } else if (m.t === 'retry' && room.phase === 'play' && !room.state.win) {
      Sim.retry(room.state, Levels.def(room.lv));
      broadcast(room, { t: 'note', text: me.name + ' sent everyone to the checkpoint' });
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
