const Art = (() => {
  const T = 16, INK = '#1d1b1a';
  const SNACKS = [
    { name: 'KARAK', kind: 'Cup of karak chai', col: '#d2603a', dark: '#6b2f12', light: '#f0c48a', rope: '#e8794a', power: 'Karak Cannon', move: 'KARAK CANNON', tip: 'Shoots boiling chai where you aim. Aim down to launch yourself up on steam. Full gauge: a giant chai beam.' },
    { name: 'KAKAW', kind: 'Chocolate bar', col: '#19a598', dark: '#5d2f17', light: '#7be6d4', rope: '#2fd0be', power: 'Thousand Squares', move: 'THOUSAND SQUARES', tip: 'A quick punch dash, even in mid-air. Breaks ice. Full gauge: shatters into flying squares all around him, then snaps back together.' },
    { name: 'ZINGO', kind: 'Vitamin drink bottle', col: '#f2a416', dark: '#a8560f', light: '#ffd97a', rope: '#ffc02e', power: 'One Sip Punch', move: 'ONE SIP PUNCH', tip: 'Punches, or lifts and throws crates and friends. Full gauge: grows huge arms for 8 seconds.' },
    { name: 'BATATA', kind: 'Veggie crisps bag', col: '#2b9be0', dark: '#0f4f86', light: '#a6e2ff', rope: '#4cc3f5', power: 'Crisp Meteor', move: 'CRISP METEOR', tip: 'Hold to float, tap in the air to slam. Friends can bounce on you. Full gauge: a meteor.' }
  ];
  const SKIN = ['Classic', 'Classic'];
  const SKIN2 = ['Falooda cup', 'Samosa', 'Takeaway coffee', 'Candyfloss'];
  const HATS = [
    { name: 'No hat', need: 0 },
    { name: 'Sun cap', need: 2, rows: ['...rrrrr...', '..rrrwwrr..', '..rrrwwrr..', '..dddddddrr'] },
    { name: 'Chef hat', need: 4, rows: ['..wwwwwww..', '.wwwwwwwww.', '.wwsswwsww.', '..wwwwwww..', '..sssssss..'] },
    { name: 'Party cone', need: 8, rows: ['.....y.....', '....bbb....', '....bpb....', '...bbbbb...', '...pbbbp...', '..bbbpbbb..'] },
    { name: 'Wool beanie', need: 12, rows: ['.....w.....', '...ggggg...', '..gggwggg..', '..wwwwwww..', '..sssssss..'] },
    { name: 'Shades', need: 16, low: 1, rows: ['kkkkkkkkkkk', '.kkkk.kkkk.', '..kk...kk..'] },
    { name: 'Gold crown', need: 24, rows: ['.y...y...y.', '.yy.yyy.yy.', '.yyyyryyyy.', '.ooooooooo.'] },
    { name: 'Goat horns', need: 34, rows: ['ww.......ww', 'sw.......ws', '.sw.....ws.', '..swwwwws..'] },
    { name: 'Snorkel', need: 46, low: 1, rows: ['.bbbbbbbbbr', 'bwwwbbwwwbr', 'bwwwbbwwwbr', '.bbb..bbb.r'] },
    { name: 'Ghutra', need: 58, rows: ['...wwwww...', '..wrwrwrw..', '.wwrwrwrww.', '.kkkkkkkkk.', '.wrwrwrwrw.'] },
    { name: 'Neon mohawk', need: 72, rows: ['.....p.....', '....ppp....', '....pyp....', '...ppypp...', '...pyyyp...'] },
    { name: 'Sleuth hat', need: 0, sec: 3, rows: ['...ooooo...', '..osososo..', '..kkkkkkk..', '.ooooooooo.', 'oo.......oo'] },
    { name: 'Pilot goggles', need: 0, sec: 6, rows: ['..ooooooo..', '.obbooobbo.', '.obwooobwo.', '..ooooooo..'] },
    { name: 'Genie turban', need: 0, sec: 10, rows: ['.....y.....', '...bbrbb...', '..bbbybbb..', '.bbwbbbwbb.', '..bbbbbbb..'] },
    { name: 'Pet falcon', need: 0, sec: 15, rows: ['....oo.....', '...owko....', '...oooy....', '..oooo.....', '..oowo.....', '...yy......'] }
  ];
  const HPAL = { r: '#e23d3d', w: '#fff6e2', d: '#8f2020', s: '#d8c9a5', y: '#ffd23f', b: '#5b6ee1', p: '#ff9ad5', g: '#3c9d3a', k: INK, o: '#d08a1a' };
  const ROPES = [{ name: 'Plain', need: 0 }, { name: 'Candy twist', need: 3 }, { name: 'Beads', need: 6 }, { name: 'Party lights', need: 10 }, { name: 'Gold chain', need: 20 }, { name: 'Sausages', need: 40 }, { name: 'Rainbow', need: 64 }];
  const SKIN_NEED = [14, 5, 9, 18];

  const SW = 24, SH = 26, cacheS = {};
  const DRAW = [
    [
      r => {
        r(9, 0, 6, 1, '#fff0a8'); r(8, 1, 8, 2, '#ffd23f'); for (let i = 8; i < 16; i += 2) r(i, 3, 1, 1, '#b8791a'); r(9, 3, 6, 1, '#e0a52a');
        r(10, 4, 4, 4, '#ffb3dc'); r(10, 5, 4, 3, '#e8409a'); r(10, 4, 1, 4, '#ffe1f2');
        for (let i = 0; i < 4; i++) r(9 - i, 8 + i, 6 + i * 2, 1, '#e8409a');
        r(5, 12, 14, 13, '#e8409a'); r(17, 11, 2, 14, '#a3206a'); r(5, 12, 2, 13, '#ff9fd0'); r(8, 9, 1, 3, '#ffe1f2');
        r(14, 9, 1, 1, '#ffd0e8'); r(12, 10, 1, 1, '#ffd0e8'); r(15, 23, 1, 1, '#ffd0e8'); r(8, 24, 1, 1, '#ffd0e8');
        r(5, 12, 14, 1, '#6a2fb0'); r(5, 13, 14, 8, '#fff4dc'); r(5, 21, 14, 1, '#6a2fb0');
        for (const [x, y] of [[9, 22], [12, 22], [10, 23], [13, 23]]) { r(x, y, 2, 2, '#6a2fb0'); r(x, y, 1, 1, '#b58cf0'); }
      },
      r => {
        r(15, 0, 2, 7, '#fff4dc'); r(15, 1, 2, 1, '#e23d3d'); r(15, 4, 2, 1, '#e23d3d'); r(7, 2, 8, 6, '#fff0f6'); r(6, 4, 11, 4, '#ffc9e2'); r(8, 1, 3, 2, '#e23d3d'); r(8, 3, 2, 2, '#fff');
        for (const [x, c] of [[12, '#8ee36b'], [10, '#ffd23f'], [14, '#8ee36b']]) r(x, 5, 1, 1, c); r(4, 8, 16, 2, '#dff4ff');
        for (let y = 10; y < 25; y++) { const i = Math.floor((y - 10) / 6); r(5 + i, y, 14 - i * 2, 1, y < 12 ? '#ff9fd0' : y < 20 ? '#fff4dc' : y < 23 ? '#e8409a' : '#a3206a'); } for (let x = 8; x < 16; x += 2) r(x, 22, 1, 2, '#ffe9c0'); r(5, 10, 1, 8, '#fff'); r(17, 11, 1, 8, '#d6b9a4');
      }
    ],
    [
      r => {
        r(2, 0, 20, 3, '#ffd23f'); for (let i = 2; i < 22; i += 2) { r(i, 0, 1, 1, '#b8791a'); r(i, 2, 1, 1, '#b8791a'); } r(3, 3, 18, 19, '#e6332a'); r(2, 5, 1, 4, '#e6332a'); r(21, 14, 1, 5, '#e6332a'); r(19, 3, 2, 19, '#9c1a1a'); r(3, 3, 2, 19, '#ff6a52');
        r(7, 5, 3, 2, '#ff9a3c'); r(6, 7, 6, 3, '#ff9a3c'); r(8, 4, 1, 1, '#ff9a3c'); r(12, 4, 2, 2, '#ff9a3c'); r(11, 5, 2, 4, '#ff9a3c'); r(7, 8, 4, 2, '#ffe27a');
        r(13, 5, 3, 2, '#3fae49'); r(16, 4, 1, 1, '#3fae49'); r(12, 7, 5, 2, '#ff2415'); r(11, 8, 4, 2, '#ff2415'); r(9, 9, 4, 1, '#ff2415'); r(13, 7, 2, 1, '#ffb3a3');
        r(4, 11, 16, 8, '#fff4dc'); r(4, 10, 16, 1, '#ffd23f'); r(4, 19, 16, 1, '#ffd23f');
        r(6, 20, 4, 2, '#ffb52e'); r(11, 20, 4, 2, '#ffb52e'); r(15, 21, 3, 1, '#ffb52e'); r(7, 20, 1, 1, '#c9501a'); r(13, 21, 1, 1, '#c9501a');
        r(2, 22, 20, 3, '#ffd23f'); for (let i = 3; i < 22; i += 2) { r(i, 22, 1, 1, '#b8791a'); r(i, 24, 1, 1, '#b8791a'); }
      },
      r => {
        for (let y = 1; y < 23; y++) { const w = Math.round(2 + y * 0.92); r(12 - w / 2, y, w, 1, '#e8a94f'); r(12 - w / 2, y, 2, 1, '#ffd58a'); r(12 + w / 2 - 2, y, 2, 1, '#b5702a'); } r(1, 22, 22, 3, '#d08a3a'); for (let x = 2; x < 22; x += 3) r(x, 23, 1, 2, '#9c6422');
        r(11, 5, 2, 2, '#c9803a'); r(9, 9, 1, 1, '#b5702a'); r(14, 8, 1, 1, '#b5702a'); r(6, 20, 1, 1, '#b5702a'); r(17, 20, 1, 1, '#b5702a'); r(6, 12, 12, 8, '#fff4dc'); r(2, 24, 6, 1, '#e6332a'); r(9, 24, 5, 1, '#3fae49'); r(15, 24, 6, 1, '#e6332a');
      }
    ],
    [
      r => {
        r(7, 0, 10, 4, '#f7f7f7'); r(7, 0, 10, 1, '#fff'); for (let i = 8; i < 17; i += 2) r(i, 1, 1, 3, '#b9c9d6'); r(7, 4, 10, 1, '#2f6fc0'); r(9, 5, 6, 2, '#c9690f');
        for (let i = 0; i < 3; i++) r(7 - i, 7 + i, 10 + i * 2, 1, '#d9780f'); r(4, 10, 16, 15, '#d9780f'); r(4, 10, 2, 15, '#ffc05c'); r(18, 9, 2, 16, '#8f4a08'); r(7, 8, 1, 2, '#ffdf9c');
        r(4, 11, 16, 2, '#2f6fc0'); r(4, 13, 16, 8, '#fff8c9'); r(4, 21, 16, 2, '#ffd21f');
        r(13, 19, 6, 6, '#fff8c9'); r(14, 18, 4, 8, '#ffe14d'); r(12, 20, 8, 4, '#ffe14d'); r(13, 19, 6, 6, '#ffe14d'); r(14, 20, 4, 4, '#fffbe0'); r(15, 20, 1, 4, '#ffe14d'); r(14, 21, 4, 1, '#ffe14d');
      },
      r => {
        for (const x of [7, 11, 15]) { r(x, 0, 1, 2, '#ffffffcc'); r(x + 1, 2, 1, 2, '#ffffffcc'); } r(4, 5, 15, 2, '#e9f7ff'); r(4, 7, 15, 3, '#c9853f'); r(4, 7, 15, 1, '#e8b983'); r(4, 10, 15, 8, '#fff4dc'); r(5, 18, 13, 4, '#c9853f'); r(6, 22, 11, 1, '#a8652a');
        r(4, 7, 1, 11, '#ffe3b8'); r(17, 8, 1, 13, '#8f5520'); r(19, 9, 3, 2, '#dff4ff'); r(21, 10, 2, 6, '#dff4ff'); r(19, 15, 3, 2, '#dff4ff'); r(2, 23, 19, 2, '#f7f7f7'); r(2, 24, 19, 1, '#f2a416');
      }
    ],
    [
      r => {
        r(3, 0, 18, 2, '#fff4dc'); for (let i = 3; i < 21; i += 2) r(i, 0, 1, 2, '#17608f'); r(2, 2, 20, 2, '#2a9fd8'); r(1, 4, 22, 17, '#2a9fd8'); r(2, 21, 20, 2, '#2a9fd8'); r(1, 5, 2, 14, '#9be2ff'); r(20, 4, 3, 17, '#17608f');
        r(5, 4, 8, 5, '#ffd23f'); r(4, 5, 10, 3, '#ffd23f'); r(5, 5, 7, 1, '#fff0a8'); r(6, 7, 1, 1, '#d99a1f'); r(10, 6, 1, 1, '#d99a1f'); r(12, 5, 8, 5, '#f2b83a'); r(11, 6, 10, 3, '#f2b83a'); r(13, 6, 6, 1, '#ffe27a'); r(14, 8, 1, 1, '#b8791a'); r(17, 7, 1, 1, '#b8791a');
        r(3, 11, 18, 8, '#fff4dc'); r(3, 10, 18, 1, '#e23d3d'); r(3, 19, 18, 1, '#e23d3d'); r(6, 20, 5, 3, '#c98a4a'); r(7, 20, 2, 1, '#e8b983'); r(13, 20, 5, 3, '#c98a4a'); r(14, 20, 2, 1, '#e8b983'); r(9, 22, 1, 1, '#8a5230');
        r(3, 23, 18, 2, '#fff4dc'); for (let i = 4; i < 21; i += 2) r(i, 23, 1, 2, '#17608f');
      },
      r => {
        r(6, 0, 12, 2, '#9be2ff'); r(3, 2, 18, 3, '#9be2ff'); r(1, 5, 22, 10, '#9be2ff'); r(2, 15, 20, 3, '#9be2ff'); r(5, 18, 14, 2, '#6cc4ee'); r(7, 1, 5, 2, '#dff6ff'); r(3, 4, 4, 3, '#dff6ff'); r(15, 3, 4, 2, '#6cc4ee'); r(19, 8, 3, 5, '#4aa9dc'); r(2, 11, 2, 3, '#6cc4ee'); r(9, 4, 5, 1, '#6cc4ee');
        r(4, 8, 16, 8, '#e9f9ff'); r(11, 20, 3, 5, '#fff4dc'); r(11, 21, 3, 1, '#e23d3d'); r(11, 23, 3, 1, '#e23d3d');
      }
    ]
  ];
  function sprite(k, skin) {
    const id = k + '/' + skin;
    if (cacheS[id]) return cacheS[id];
    const c = document.createElement('canvas'); c.width = SW + 2; c.height = SH + 2;
    const g = c.getContext('2d', { willReadFrequently: true });
    DRAW[k][skin]((x, y, w, h, q) => { g.fillStyle = q; g.fillRect(Math.round(x) + 1, y + 1, Math.round(w), h); });
    const d = g.getImageData(0, 0, SW + 2, SH + 2).data, on = (x, y) => x >= 0 && y >= 0 && x < SW + 2 && y < SH + 2 && d[(y * (SW + 2) + x) * 4 + 3] > 220;
    g.fillStyle = INK;
    for (let y = 0; y < SH + 2; y++) for (let x = 0; x < SW + 2; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
    return (cacheS[id] = c);
  }
  const FACE_Y = [[10, 13], [16, 13], [15, 11], [9, 9]], FACE_X = [[12, 12], [12, 12], [12, 11], [12, 12]], HEAD = [[0, 1], [0, 1], [0, 5], [0, 0]];

  function face(g, k, skin, mood, blink, look) {
    const y = FACE_Y[k][skin], c = FACE_X[k][skin] + look, r = (x, yy, w, h, q) => { g.fillStyle = q; g.fillRect(x, yy, w, h); }, eyes = f => { f(c - 5); f(c + 2); };
    if (mood === 'happy') { eyes(x => { r(x, y + 1, 1, 2, INK); r(x + 1, y, 1, 1, INK); r(x + 2, y + 1, 1, 2, INK); }); r(c - 2, y + 3, 4, 1, INK); r(c - 2, y + 4, 4, 2, '#c8323a'); r(c - 1, y + 5, 2, 1, '#ff8fa3'); }
    else if (mood === 'scared') { eyes(x => { r(x - 1, y - 1, 4, 4, INK); r(x, y, 2, 2, '#fff'); r(x + 1, y, 1, 1, INK); }); r(c - 1, y + 4, 2, 2, INK); }
    else if (mood === 'effort') { eyes(x => { r(x, y + 1, 3, 2, INK); }); r(c - 5, y - 1, 2, 1, INK); r(c - 3, y, 1, 1, INK); r(c + 3, y - 1, 2, 1, INK); r(c + 2, y, 1, 1, INK); r(c - 2, y + 4, 5, 2, INK); r(c - 1, y + 4, 1, 1, '#fff'); r(c + 1, y + 4, 1, 1, '#fff'); }
    else { if (blink) eyes(x => r(x, y + 2, 3, 1, INK)); else eyes(x => { r(x, y, 2, 3, INK); r(x, y, 1, 1, '#fff'); }); r(c - 2, y + 4, 1, 1, INK); r(c - 1, y + 5, 2, 1, INK); r(c + 1, y + 4, 1, 1, INK); }
    r(c - 7, y + 3, 2, 2, '#ff9fb0'); r(c + 5, y + 3, 2, 2, '#ff9fb0');
  }

  function character(g, o) {
    const { k, skin = 0, hat = 0, x, y, f = 1, sx = 1, sy = 1, rot = 0, mood = 'normal', t = 0, run = 0, air = false, sl = Math.sin((o.t || 0) * 0.07) * 0.3 } = o;
    g.save();
    g.translate(x, y); if (rot) { g.translate(0, -13); g.rotate(rot); g.translate(0, 13); }
    g.scale(sx, sy);
    const a = Math.sin(run), l1 = air ? -1 : Math.round(Math.max(0, a) * 3), l2 = air ? 0 : Math.round(Math.max(0, -a) * 3);
    const o1 = air ? -1 : Math.round(Math.cos(run) * 2), o2 = air ? 1 : -o1, bob = run ? Math.round(Math.abs(Math.cos(run))) : 0;
    const foot = (fx, up) => { g.fillStyle = INK; g.fillRect(fx, -5 - up, 6, 5); g.fillStyle = SNACKS[k].dark; g.fillRect(fx + 1, -5 - up, 4, 4); g.fillStyle = '#fff4dc'; g.fillRect(fx + 1, -2 - up, 4, 1); };
    foot(-7 + (run ? o1 : 0), l1); foot(1 + (run ? o2 : 0), l2);
    g.translate(0, -bob);
    g.save(); if (f < 0) g.scale(-1, 1);
    g.translate(-12, -28);
    if (k === 0 && skin === 0) Hero.steam(g, t);
    if (skin === 0) { const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(Hero.body(k), -Hero.PADX, -Hero.PADY, 24 + Hero.PADX * 2, 26 + Hero.PADY * 2); if (k === 0) Hero.chai(g, sl * (f < 0 ? -1 : 1), t); g.imageSmoothingEnabled = sm; Hero.face(g, k, mood, (t + k * 70) % 190 < 6, Hero.EYE[k][0] + 0.8, Hero.EYE[k][1]); }
    else { g.drawImage(sprite(k, skin), -1, -1); face(g, k, skin, mood, (t + k * 70) % 190 < 6, 1); }
    const H = HATS[hat];
    if (H && H.rows) {
      const z = 1.4, top = H.low ? FACE_Y[k][skin] - 1 : HEAD[k][skin] + 2 - Math.round(H.rows.length * z), left = FACE_X[k][skin] + (H.low ? 1 : 0) - Math.round(5.5 * z);
      H.rows.forEach((row, yy) => [...row].forEach((c, xx) => { if (c !== '.') { g.fillStyle = HPAL[c]; const X = Math.round(xx * z), Y = Math.round(yy * z); g.fillRect(left + X, top + Y, Math.round((xx + 1) * z) - X, Math.round((yy + 1) * z) - Y); } }));
    }
    g.restore(); g.restore();
  }

  const FONT = { A: '757555', B: 0 };
  const GL = 'A:25755,B:65656,C:34443,D:65556,E:74647,F:74644,G:34553,H:55755,I:72227,J:11152,K:55655,L:44447,M:57755,N:65555,O:25552,P:65644,Q:25563,R:65655,S:34216,T:72222,U:55557,V:55552,W:55775,X:55255,Y:55222,Z:71247,0:75557,1:26227,2:61247,3:61216,4:55711,5:74616,6:34652,7:71222,8:25252,9:25316,%:51245,!:22202,&:25356'.split(',').reduce((m, q) => { const i = q.lastIndexOf(':'); m[q.slice(0, i)] = q.slice(i + 1); return m; }, {});
  function text(g, s, x, y, c, k = 1) {
    g.fillStyle = c;
    [...s].forEach((ch, i) => { const q = GL[ch]; if (q) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+q[r] & (4 >> b)) g.fillRect(x + (i * 4 + b) * k, y + r * k, k, k); });
  }
  function disc(g, x, y, r, c) { g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.7)); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } }
  function rng(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  const WORLDS = [
    { sky: ['#101b3d', '#1a2d5c', '#27457d', '#3c669f', '#6493bf'], far: '#2c4a7d', far2: '#213a66', top: '#f4fbff', top2: '#bfe3f2', rock: '#4a6f96', rock2: '#3c5c80', line: '#2c4663', haz: '#d9f3ff', liquid: ['#4fb8dd', '#2b7fb0', '#d9f6ff'], hot: 0, name: 'The Big Freeze', trim: '#2a9fd8', base: '#142440', tint: '#12234a', orb: '#eaf6ff', win: '#9ad0f0', plank: '#a9c9dd', jet: ['#7fc9e6', '#c9f4ff', '#fff'], pipe: '#7d92a5' },
    { sky: ['#2a0f24', '#4d1830', '#8a2c34', '#c9502f', '#f08a3a'], far: '#6e2433', far2: '#521a2b', top: '#ffb347', top2: '#e2662b', rock: '#7a4a35', rock2: '#63392b', line: '#42251f', haz: '#ffe0a3', liquid: ['#ff7a1f', '#c9330f', '#ffe27a'], hot: 1, name: 'The Big Grill', trim: '#e2662b', base: '#2a1218', tint: '#31101c', orb: '#ffe27a', win: '#ffb45e', plank: '#b5763c', jet: ['#e23d1f', '#ff9a3c', '#ffe27a'], pipe: '#8a5230' },
    { sky: ['#0f3b3a', '#1c5a4c', '#37835b', '#74b066', '#cfd983'], far: '#2b6349', far2: '#21503e', top: '#9ad94f', top2: '#4f9a3a', rock: '#7d5d40', rock2: '#664a31', line: '#3c2a1b', haz: '#e3f5b8', liquid: ['#6ba83a', '#3f7a2a', '#d4f08a'], hot: 0, name: 'The Big Overgrowth', trim: '#3c9d3a', base: '#173326', tint: '#0f3326', orb: '#fff6c9', win: '#ffe9a0', plank: '#a8743c', jet: ['#5fae3a', '#b9e86a', '#f5ffd0'], pipe: '#5c7a3a' },
    { sky: ['#0b2a4a', '#114b73', '#1a7699', '#3fa8bb', '#a0ddda'], far: '#17567a', far2: '#114463', top: '#ffe2a0', top2: '#d9ab5c', rock: '#3f7a8f', rock2: '#326576', line: '#1f4452', haz: '#e0fbff', liquid: ['#1fa3c9', '#14789e', '#c9fbff'], hot: 0, name: 'The Big Flood', trim: '#1f8fb0', base: '#0d3450', tint: '#0b2d49', orb: '#fff6c9', win: '#ffe0a3', plank: '#b5763c', jet: ['#2f9fd0', '#8fe0f5', '#fff'], pipe: '#5f7fa8' },
    { sky: ['#5a2f4f', '#93484c', '#cc7d4a', '#ecab5c', '#f9dc9a'], far: '#a8604a', far2: '#8a4a48', top: '#f7d98a', top2: '#d19a48', rock: '#b07a44', rock2: '#946434', line: '#6b4420', haz: '#fff0c9', liquid: ['#d9a04a', '#b07c36', '#ffeab0'], hot: 1, name: 'The Big Sandstorm', trim: '#c9803a', base: '#5c3a24', tint: '#4a2730', orb: '#fff0c0', win: '#ffd98a', plank: '#8a5a30', jet: ['#c9924a', '#f0c987', '#fff0cf'], pipe: '#8a5230' },
    { sky: ['#0a0618', '#150a30', '#271152', '#431d76', '#652c96'], far: '#241046', far2: '#1b0c36', top: '#3ff0d0', top2: '#1c8f88', rock: '#3a2d5c', rock2: '#2d2249', line: '#1b1330', haz: '#ffd23f', liquid: ['#ff3fa4', '#a01f78', '#ffc9ec'], hot: 0, name: 'The Big Blackout', trim: '#b02fd0', base: '#120a24', tint: '#0d0722', orb: '#d9c9ff', win: '#3ff0d0', plank: '#8a5fd0', jet: ['#b02fd0', '#ff7ae0', '#fff'], pipe: '#5b4a8a' }
  ];

  function tiles(D) {
    const W = WORLDS[D.world], c = document.createElement('canvas'); c.width = D.W * T; c.height = 30 * T;
    const g = c.getContext('2d'), r = rng(D.W * 7), at = (x, y) => x < 0 || x >= D.W ? 1 : y < 0 || y >= 30 ? 0 : D.g[y * D.W + x];
    const sol = v => v === 1 || v === 2;
    const px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
    for (let y = 0; y < 30; y++) for (let x = 0; x < D.W; x++) {
      const v = at(x, y), X = x * T, Y = y * T;
      if (sol(v)) {
        px(X, Y, T, T, W.rock);
        const o = (y % 2) * 8;
        px(X, Y + 15, T, 1, W.rock2); px(X + (o + 7) % 16, Y, 1, T, W.rock2); px(X, Y + 7, T, 1, W.rock2); px(X + (o + 15) % 16, Y + 8, 1, 7, W.rock2);
        if (r() < 0.18) px(X + 2 + r() * 8, Y + 2 + r() * 8, 3, 2, W.rock2);
        if (r() < 0.1) px(X + 2 + r() * 9, Y + 9, 2, 2, W.top2 + '55');
        if (y && !sol(at(x, y - 1))) {
          if (v === 2) { px(X, Y, T, 5, '#c9f4ff'); px(X, Y, T, 1, '#fff'); px(X, Y + 5, T, 1, '#6fc4e0'); px(X + 3 + r() * 6, Y + 2, 4, 1, '#fff'); }
          else {
            px(X, Y, T, 4, W.top); px(X, Y + 4, T, 1, W.top2);
            for (let i = 0; i < T; i += 4) { const h = Math.floor(r() * 4); px(X + i, Y + 4, 4, h, W.top); px(X + i, Y + 4 + h, 4, 1, W.top2); }
          }
          px(X, Y - 1, T, 1, INK);
        }
        if (!sol(at(x, y + 1))) { px(X, Y + 15, T, 1, INK); if (D.world === 0 && y < 18 && r() < 0.45) { const h = 4 + r() * 7 | 0, q = X + 3 + r() * 8; px(q, Y + 16, 3, h * 0.6 | 0, '#d9f6ff'); px(q + 1, Y + 16, 1, h, '#fff'); } }
        if (!sol(at(x - 1, y))) px(X, Y, 1, T, INK);
        if (!sol(at(x + 1, y))) px(X + 15, Y, 1, T, INK);
      } else if (v === 3 || v === 10) {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) {
          const w = v === 3 ? j + 1 : 8 - j, yy = v === 3 ? Y + 8 + j : Y + j;
          px(X + i * 8 + 4 - (w >> 1) - 1, yy, w + 2 > 8 ? 8 : w + 1, 1, INK); if (w > 2) px(X + i * 8 + 4 - (w >> 1), yy, w - 1, 1, W.haz);
        }
      } else if (v === 4) hook(g, X, Y, '#ffd23f', '#b8791a');
      else if (v >= 5 && v <= 8) { hook(g, X, Y, SNACKS[v - 5].col, SNACKS[v - 5].dark); px(X + 2, Y + 2, 3, 3, '#fff4dc'); }
      else if (v === 9) { px(X, Y - 1, T, 6, INK); px(X, Y, T, 4, W.plank); px(X, Y, T, 1, '#fff6'); px(X + 7, Y, 1, 4, INK + '66'); }
    }
    return c;
  }
  function hook(g, X, Y, c, d) {
    const px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(X + x, Y + y, w, h); };
    px(0, 0, 16, 16, INK); px(1, 1, 14, 14, c); px(1, 12, 14, 3, d); px(13, 1, 2, 14, d); px(1, 1, 12, 1, '#fff8');
    px(4, 4, 8, 8, INK); px(5, 5, 6, 6, '#fff4dc'); px(6, 6, 4, 4, INK); px(7, 7, 2, 2, c);
  }

  function layer(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn((x, y, ww, hh, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g, w, h); return c; }

  function skyline(world) {
    const W = WORLDS[world];
    return layer(640, 170, (px, g, w, h) => {
      const r = rng(31 + world);
      for (let x = 0; x < w; x += 18 + r() * 16) {
        const bw = 12 + r() * 18, bh = 24 + r() * 62;
        px(x, h - bh, bw, bh, W.far2);
        if (r() < 0.4) px(x + bw / 2 - 1, h - bh - 8, 2, 8, W.far2);
        for (let i = 0; i < bh / 9; i++) for (let j = 2; j < bw - 3; j += 5) if (r() < 0.35) px(x + j, h - bh + 4 + i * 9, 2, 3, W.win);
      }
      const tower = (x, H) => { for (let i = 0; i < 9; i++) { const ww = 26 - i * 3, yy = h - H * (i / 9); px(x - ww / 2 + (i % 2 ? 1 : -1), h - H * ((i + 1) / 9), ww, yy - h + H * ((i + 1) / 9) + 1, W.far); } px(x - 1, h - H - 22, 2, 24, W.far); for (let i = 0; i < 14; i++) px(x - 3 + (i % 3) * 3, h - H * 0.85 + i * 8, 1, 2, W.win); };
      tower(410, 128);
      for (let i = 0; i < 2; i++) { const x = 190 + i * 34, H = 84 - i * 16; for (let j = 0; j < H; j += 2) { const ww = Math.min(20, 2 + j * 0.45); px(x - ww / 2, h - H + j, ww, 2, W.far); } }
      for (let j = 0; j < 70; j++) { const q = Math.sin(j / 70 * Math.PI * 0.5) * 26; px(540 - q * 0.2, h - 70 + j, q + 4, 1, W.far); }
      const m = 60; px(m - 18, h - 30, 36, 30, W.far); disc(g, m, h - 32, 12, W.far); px(m - 1, h - 50, 2, 8, W.far); px(m - 30, h - 66, 5, 66, W.far); px(m + 25, h - 66, 5, 66, W.far); px(m - 31, h - 48, 7, 2, W.far); px(m + 24, h - 48, 7, 2, W.far);
    });
  }

  const sign = (px, g, x, y, w, s, bg, fg, k = 2) => { px(x, y, w, k * 5 + 8, INK); px(x + 1, y + 1, w - 2, k * 5 + 6, bg); px(x + 1, y + 1, w - 2, 1, '#fff6'); text(g, s, x + Math.floor((w - s.length * 4 * k + k) / 2), y + 4, fg, k); };
  const palm = (px, x, y, c, d) => { for (let i = 0; i < 44; i++) px(x + Math.sin(i * 0.05) * 4, y - i, 3, 1, i % 5 ? d : INK); for (const s of [-1, 1]) for (let q = 0; q < 3; q++) for (let i = 0; i < 18; i++) px(x + 4 + s * i, y - 46 - q * 4 + (i * i) * (0.035 + q * 0.012) - i * 0.25, 3, 2, c); };
  const awn = (px, x, y, w, a, b) => { for (let i = 0; i < w; i += 8) { px(x + i, y, 8, 10, (i / 8) % 2 ? a : b); px(x + i + 1, y + 10, 6, 2, (i / 8) % 2 ? a : b); } px(x - 1, y - 1, w + 2, 1, INK); };

  const FL = [['#ff5d8f', '#ff9fc4'], ['#ffd23f', '#ff9a3c'], ['#b06fe0', '#e0b0ff'], ['#ff7a59', '#ffd23f']];
  const hills = (px, w, h, y0, a, c) => { for (let x = 0; x < w; x += 2) { const y = y0 + Math.sin(x / w * 12.566 + y0) * a + Math.sin(x / w * 31.416) * a * 0.3; px(x, y, 2, h - y, c); } };
  const tree = (px, g, x, y, R, c) => { px(x - 3, y - R, 6, R, '#5c3a28'); disc(g, x, y - R - 8, R, INK); disc(g, x, y - R - 8, R - 1, c); disc(g, x - R * 0.3 | 0, y - R * 1.5 - 6 | 0, R * 0.4 | 0, '#ffffff1c'); };
  const beds = (px, w, y, n) => { for (let j = 0; j < n; j++) for (let x = 0; x < w; x += 5) { const c = FL[(j + (x >> 6)) % 4]; px(x + (j % 2) * 2, y + j * 6, 4, 4, (x / 5 + j) % 3 ? c[0] : c[1]); px(x + (j % 2) * 2 + 1, y + j * 6 + 1, 2, 2, '#fff4dc'); } };
  const SCENES = {
    baqala: (px, g, w, h) => {
      px(0, 60, w, h, '#24406a');
      for (let s = 0; s < 4; s++) {
        const x = 10 + s * 160;
        px(x, 70, 120, h - 70, INK); px(x + 2, 72, 116, h - 74, '#33588a');
        const r = rng(5 + s);
        for (let k = 0; k < 4; k++) { const y = 112 + k * 34; px(x + 2, y, 116, 4, '#7fb4d6'); px(x + 2, y + 4, 116, 1, INK);
          for (let i = 0; i < 9; i++) { const c = ['#e8409a', '#ffd23f', '#e6332a', '#2a9fd8', '#3c9d3a', '#f2a416', '#9b4fd6'][r() * 7 | 0], t = r() * 3 | 0, X = x + 6 + i * 12.5;
            if (t === 0) { px(X, y - 18, 9, 18, INK); px(X + 1, y - 17, 7, 16, c); px(X + 2, y - 12, 5, 5, '#fff4dc'); }
            else if (t === 1) { px(X + 2, y - 22, 4, 6, INK); px(X, y - 16, 8, 16, INK); px(X + 1, y - 15, 6, 14, c); px(X + 1, y - 10, 6, 4, '#fff4dc'); }
            else { px(X, y - 11, 10, 11, INK); px(X + 1, y - 10, 8, 9, c); px(X + 1, y - 10, 8, 2, '#fff8'); } } }
        awn(px, x - 4, 66, 128, '#fff4dc', s % 2 ? '#e23d3d' : '#29a99b');
      }
      sign(px, g, 180, 36, 104, 'BAQALA', '#e23d3d', '#ffd23f', 3); sign(px, g, 350, 42, 74, 'ICE 1 DH', '#fff4dc', '#2a6fb0', 2);
    },
    rink: (px, g, w, h) => {
      px(0, 90, w, h, '#2a3f78');
      for (let i = 0; i < 6; i++) { px(0, 100 + i * 14, w, 8, i % 2 ? '#33508c' : '#3b5c9c'); const r = rng(i + 3); for (let x = 0; x < w; x += 13) if (r() < 0.7) { const c = ['#ff8fa3', '#ffd23f', '#9be2ff', '#c9b0ff'][r() * 4 | 0]; px(x + 3, 92 + i * 14, 6, 8, c); px(x + 4, 88 + i * 14, 4, 4, '#e8b48a'); } }
      px(0, 188, w, 22, '#fff4dc'); px(0, 188, w, 2, INK); px(0, 206, w, 4, '#e23d3d'); px(0, 194, w, 5, '#29a99b');
      for (let x = 0; x < w; x += 160) { px(x + 20, 20, 60, 3, INK); for (let i = 0; i < 4; i++) { px(x + 24 + i * 15, 23, 8, 6, INK); px(x + 25 + i * 15, 29, 6, 3, ['#ff5db0', '#ffd23f', '#4cc3f5', '#8ee36b'][i]); } disc(g, x + 125, 48, 11, INK); disc(g, x + 125, 48, 10, '#bcd2ea'); px(x + 118, 44, 3, 3, '#fff'); px(x + 126, 50, 3, 3, '#ff9fd0'); px(x + 124, 41, 3, 3, '#9be2ff'); px(x + 125, 0, 1, 38, INK); }
      sign(px, g, 190, 60, 112, 'SKATE NIGHT', '#1d1b1a', '#ff5db0', 2); sign(px, g, 470, 60, 84, 'SKATES 5', '#ffd23f', INK, 2);
      px(0, 210, w, h, '#a9d8ea'); for (let x = 0; x < w; x += 22) px(x, 216 + (x % 3) * 8, 12, 1, '#fff');
    },
    plaza: (px, g, w, h) => {
      px(0, 60, w, h, '#50709c');
      for (let f = 0; f < 3; f++) { const y = 84 + f * 52; px(0, y, w, 44, '#3b557c'); for (let x = 0; x < w; x += 64) { px(x + 8, y + 6, 48, 38, INK); px(x + 9, y + 7, 46, 36, ['#ffe9b0', '#ffc9d8', '#c9f0e4'][(x / 64 + f) % 3]); awn(px, x + 9, y + 8, 46, ['#e23d3d', '#2a9fd8', '#9b4fd6'][(x / 64 + f * 2) % 3], '#fff4dc'); px(x + 16, y + 26, 8, 17, '#8a6a9c'); px(x + 34, y + 24, 12, 19, '#b5763c'); } px(0, y + 44, w, 4, '#dfe9f5'); for (let x = 0; x < w; x += 6) px(x, y + 38, 1, 7, '#dfe9f5'); }
      for (const X of [140, 460]) { px(X, 40, 30, 200, INK); px(X + 1, 41, 28, 200, '#c9a36a'); px(X - 4, 30, 38, 12, INK); px(X - 3, 31, 36, 10, '#e0bd85'); for (let i = 0; i < 14; i++) px(X + 15 - i, 16 + i, i * 2 + 1, 1, '#5f7fa8'); px(X + 10, 58, 10, 22, INK); px(X + 11, 59, 8, 20, '#7fb4d6'); px(X + 10, 100, 10, 22, INK); px(X + 11, 101, 8, 20, '#7fb4d6'); }
      px(170, 112, 290, 8, INK); px(170, 113, 290, 6, '#e0bd85'); for (let i = 0; i < 290; i += 2) px(170 + i, 60 + Math.pow((i - 145) / 145, 2) * -40 + 50, 2, 2, '#d9e6f2');
      sign(px, g, 258, 74, 108, 'BIG SALE', '#e23d3d', '#fff4dc', 3); sign(px, g, 30, 64, 70, 'ARCADE', '#9b4fd6', '#ffd23f', 2);
    },
    mall: (px, g, w, h) => {
      px(0, 40, w, h, '#2f4f86');
      px(40, 60, 250, 150, INK); px(43, 63, 244, 144, '#1c86b8'); const r = rng(9);
      for (let i = 0; i < 12; i++) px(43 + i * 20, 63, 6, 144, '#2f9fd0'); for (let i = 0; i < 16; i++) { const x = 52 + r() * 216, y = 72 + r() * 116, c = ['#ffd23f', '#ff7a59', '#ff9fd0', '#fff4dc'][r() * 4 | 0]; px(x, y, 9, 5, c); px(x - 3, y - 1, 3, 7, c); px(x + 6, y + 1, 1, 1, INK); } for (let i = 0; i < 20; i++) px(80 + i, 120 - Math.abs(10 - i) * 0.6, 2, 8 + (10 - Math.abs(10 - i)), '#8fb4c8'); px(96, 106, 4, 8, '#8fb4c8');
      for (let x = 310; x < 640; x += 82) { px(x, 66, 70, 144, INK); px(x + 2, 68, 66, 140, '#fff0c9'); px(x + 2, 68, 66, 20, ['#1d1b1a', '#9b1f4a', '#0f5f57', '#5b3a8c'][(x - 310) / 82 % 4]); text(g, ['WATCHES', 'PERFUME', 'ABAYAS', 'DATES'][(x - 310) / 82 % 4], x + 6, 72, '#ffd98a', 2); px(x + 10, 130, 16, 60, '#c9a36a'); px(x + 12, 120, 12, 10, '#8a6a4a'); px(x + 40, 150, 20, 40, '#b9d8e8'); px(x + 44, 142, 12, 8, '#ffd23f'); }
      for (let x = 0; x < w; x += 106) { px(x, 0, 12, h, INK); px(x + 1, 0, 10, h, '#dfeaf5'); px(x + 3, 0, 2, h, '#fff'); px(x + 8, 0, 2, h, '#a9c0d8'); }
      px(0, 40, w, 8, '#e9f2fa'); px(0, 48, w, 1, INK); for (let x = 20; x < w; x += 53) { px(x, 49, 10, 4, '#fff6c9'); }
    },
    ski: (px, g, w, h) => {
      px(0, 0, w, h, '#8fb7d8'); for (let x = 0; x < w; x += 40) { px(x, 0, 3, 50, '#6d94b8'); for (let i = 0; i < 40; i++) px(x + i, 20 + Math.abs(20 - i) * 0.8, 2, 2, '#6d94b8'); } px(0, 46, w, 4, '#5c81a6');
      for (let x = 0; x < w; x += 2) { const y = 120 + Math.sin(x / 640 * 6.283) * 34; px(x, y, 2, h - y, '#e9f5fc'); px(x, y, 2, 3, '#fff'); const y2 = 170 + Math.cos(x / 640 * 6.283) * 20; px(x, y2, 2, h - y2, '#cfe6f4'); }
      const tree = (x, y, s) => { px(x - 1, y, 3, 5, '#6b4630'); for (let k = 0; k < 3; k++) for (let i = 0; i < 7 * s; i++) px(x - i * 0.8, y - 7 * s * (k + 1) * 0.75 + i, i * 1.6 + 1, 1, i < 2 ? '#fff' : k % 2 ? '#2f7a5c' : '#276a50'); };
      for (let x = 24; x < w; x += 74) tree(x, 165 + Math.sin(x) * 14, 2.4);
      for (let x = 0; x < w; x++) px(x, 74 + Math.sin(x / 640 * 6.283) * 12, 1, 1, INK);
      for (let x = 40; x < w; x += 128) { const y = 74 + Math.sin(x / 640 * 6.283) * 12; px(x, y, 2, 14, INK); px(x - 9, y + 14, 20, 12, INK); px(x - 8, y + 15, 18, 5, '#e23d3d'); px(x - 8, y + 20, 18, 4, '#a8242a'); px(x - 5, y + 8, 5, 7, '#ffd23f'); px(x + 3, y + 8, 5, 7, '#29a99b'); }
      for (let x = 100; x < w; x += 210) { px(x, 186, 10, 14, INK); px(x + 2, 190, 6, 9, '#fff'); px(x + 3, 188, 1, 1, '#fff'); px(x + 6, 188, 1, 1, '#fff'); px(x + 4, 190, 3, 2, '#ff9a3c'); }
      sign(px, g, 280, 56, 92, 'SKI DUNE', '#1d3f78', '#fff', 2);
    },
    shawarma: (px, g, w, h) => {
      px(0, 80, w, h, '#4a2233');
      for (let i = 0; i < 4; i++) { const x = i * 160; px(x + 6, 50 + (i % 2) * 14, 148, h, INK); px(x + 7, 51 + (i % 2) * 14, 146, h, ['#7a3b3f', '#8c5238', '#6a3450', '#7d4a30'][i]);
        for (let a = 0; a < 5; a++) { px(x + 16 + a * 28, 66 + (i % 2) * 14, 16, 18, INK); px(x + 17 + a * 28, 67 + (i % 2) * 14, 14, 16, (a + i) % 3 ? '#ffcf7a' : '#3a2030'); px(x + 18 + a * 28, 88 + (i % 2) * 14, 12, 7, '#b9a59a'); }
        px(x + 14, 134, 132, 90, INK); px(x + 15, 135, 130, 88, '#ffdc94'); awn(px, x + 10, 128, 136, i % 2 ? '#3c9d3a' : '#e23d3d', '#fff4dc');
        px(x + 36, 148, 3, 60, '#9a9a9a'); for (let q = 0; q < 34; q++) px(x + 38 - (16 - q * 0.28), 154 + q, 2 * (16 - q * 0.28), 1, q % 4 < 2 ? '#a8562a' : '#c9773a'); px(x + 62, 152, 8, 42, INK); px(x + 63, 154, 6, 38, '#ff7a1f'); px(x + 64, 158, 3, 30, '#ffe27a');
        px(x + 86, 180, 50, 28, '#b5763c'); px(x + 86, 180, 50, 3, '#e0a860'); for (let q = 0; q < 4; q++) { px(x + 90 + q * 11, 172, 8, 8, ['#e8409a', '#f2a416', '#3c9d3a', '#e6332a'][q]); }
      }
      sign(px, g, 24, 104, 112, 'SHAWARMA', '#1d1b1a', '#ff8a3c', 3); sign(px, g, 190, 108, 92, 'JUICE 3 DH', '#3c9d3a', '#ffd23f', 2); sign(px, g, 350, 106, 96, 'OPEN LATE', '#1d1b1a', '#ff5db0', 2); sign(px, g, 516, 108, 80, 'GARLIC!', '#ffd23f', '#a8242a', 2);
      palm(px, 160, 206, '#2f5f3a', '#5c3a28'); palm(px, 476, 206, '#2f5f3a', '#5c3a28');
      px(250, 204, 54, 12, INK); px(251, 205, 52, 10, '#f5e6c4'); px(262, 194, 30, 11, INK); px(263, 195, 28, 9, '#9ecbe0'); px(251, 205, 52, 2, '#e23d3d'); disc(g, 262, 217, 4, INK); disc(g, 293, 217, 4, INK);
    },
    spice: (px, g, w, h) => {
      px(0, 60, w, h, '#5b2f28'); for (let x = 0; x < w; x += 128) { px(x, 64, 128, 8, '#3a1d18'); px(x + 4, 72, 10, h, '#8a5230'); px(x + 4, 72, 2, h, '#b5763c'); for (let i = 0; i < 100; i += 2) { const y = 110 - Math.sqrt(Math.max(0, 2500 - (i - 50) * (i - 50))) * 0.6; px(x + 18 + i, 72, 2, y - 72, '#8a5230'); px(x + 18 + i, y - 2, 2, 2, '#d99a52'); }
        const cs = ['#e6332a', '#ffc02e', '#b5561f', '#6b8f3a', '#f08a3a', '#8c2f5b'];
        for (let i = 0; i < 3; i++) { const X = x + 22 + i * 34, c = cs[(i + x / 128 * 2) % 6]; for (let q = 0; q < 18; q++) px(X + 14 - q * 0.75, 160 + q, q * 1.5 + 1, 1, c); px(X, 178, 28, 30, INK); px(X + 1, 179, 26, 28, '#c9a36a'); px(X + 1, 179, 26, 3, '#e6c48c'); px(X + 8, 190, 12, 8, '#fff4dc'); }
        const L = x + 68; px(L, 72, 1, 22, INK); px(L - 6, 94, 13, 16, INK); px(L - 5, 95, 11, 14, '#ffb347'); px(L - 2, 97, 5, 10, '#fff0a8'); }
      for (let i = 0; i < 12; i++) px(20 + i * 54, 72, 2, 10 + (i % 3) * 4, '#c8323a');
      sign(px, g, 160, 44, 100, 'SAFFRON', '#8c2f1a', '#ffd23f', 3); sign(px, g, 430, 48, 84, 'LOOMI 2 DH', '#3a1d18', '#ffcf7a', 2);
    },
    karama: (px, g, w, h) => {
      px(0, 70, w, h, '#5a2a3a'); for (let i = 0; i < 5; i++) { const x = i * 128, H = 46 + (i % 3) * 12; px(x, H, 124, h, INK); px(x + 1, H + 1, 122, h, ['#a86a4a', '#94584a', '#b5825a', '#8a5560', '#a3703f'][i]); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { px(x + 12 + a * 28, H + 12 + b * 28, 16, 16, INK); px(x + 13 + a * 28, H + 13 + b * 28, 14, 14, (a * 3 + b + i) % 4 ? '#4a2838' : '#ffcf7a'); px(x + 10 + a * 28, H + 29 + b * 28, 20, 2, '#d9b08a'); } disc(g, x + 100, H - 5, 6, '#d9d2c5'); px(x + 99, H - 3, 2, 6, INK);
        px(x + 6, 146, 112, 80, '#ffe2a3'); awn(px, x + 4, 138, 120, ['#2a9fd8', '#e23d3d', '#9b4fd6', '#3c9d3a', '#f2a416'][i], '#fff4dc'); for (let q = 0; q < 6; q++) { const X = x + 12 + q * 18, c = ['#e8409a', '#1d1b1a', '#b5763c', '#2a9fd8', '#e6332a', '#ffd23f'][(q + i) % 6]; px(X + 3, 158, 6, 6, INK); px(X + 4, 160, 4, 4, '#ffe2a3'); px(X, 163, 13, 12, INK); px(X + 1, 164, 11, 10, c); } for (let q = 0; q < 5; q++) { const X = x + 14 + q * 21; px(X, 186, 14, 18, ['#fff4dc', '#ff9fd0', '#9be2ff', '#ffd98a', '#8ee36b'][(q + i) % 5]); px(X - 3, 186, 20, 6, ['#fff4dc', '#ff9fd0', '#9be2ff', '#ffd98a', '#8ee36b'][(q + i) % 5]); } }
      sign(px, g, 20, 120, 88, 'GOOD PRICE', '#e23d3d', '#fff4dc', 2); sign(px, g, 276, 120, 84, '3 FOR 10', '#ffd23f', '#a8242a', 2); sign(px, g, 530, 120, 92, 'COPY WATCH', '#1d1b1a', '#8ee36b', 2);
    },
    village: (px, g, w, h) => {
      const X = 320, Y = 104; for (let a = 0; a < 360; a += 2) { const q = a * Math.PI / 180; px(X + Math.cos(q) * 78, Y + Math.sin(q) * 78, 3, 3, '#ff9fd0'); px(X + Math.cos(q) * 70, Y + Math.sin(q) * 70, 2, 2, '#7a3f6a'); } for (let a = 0; a < 12; a++) { const q = a * Math.PI / 6; for (let r = 0; r < 78; r += 2) px(X + Math.cos(q) * r, Y + Math.sin(q) * r, 1, 1, '#c97aa5'); const gx = X + Math.cos(q) * 78, gy = Y + Math.sin(q) * 78; px(gx - 6, gy, 13, 11, INK); px(gx - 5, gy + 1, 11, 9, ['#ffd23f', '#4cc3f5', '#8ee36b', '#ff7a59'][a % 4]); px(gx - 4, gy + 2, 9, 3, '#fff8'); } for (let i = 0; i < 120; i++) { px(X - i * 0.45, Y + i, 4, 1, '#c9a36a'); px(X + i * 0.45, Y + i, 4, 1, '#c9a36a'); } disc(g, X, Y, 8, '#ffd23f');
      const dome = (x, ww, c, d) => { px(x, 150, ww, 80, INK); px(x + 1, 151, ww - 2, 80, c); disc(g, x + ww / 2, 148, ww / 4 | 0, INK); disc(g, x + ww / 2, 148, (ww / 4 | 0) - 1, d); px(x + ww / 2, 148 - ww / 4 - 10, 1, 10, INK); for (let i = 8; i < ww - 14; i += 20) { px(x + i, 176, 12, 34, INK); px(x + i + 1, 178, 10, 32, '#ffcf7a'); px(x + i + 3, 174, 6, 3, INK); } };
      dome(10, 90, '#b5554a', '#29a99b'); dome(120, 84, '#c98a3a', '#e8409a'); dome(440, 88, '#7a4a8c', '#ffd23f'); dome(545, 84, '#3f7a6a', '#ff7a59');
      for (let x = 0; x < w; x += 8) { px(x, 136 + Math.sin(x / 80 * 3.14) * 6, 2, 2, ['#ffd23f', '#ff5db0', '#4cc3f5', '#8ee36b'][x / 8 % 4]); }
      sign(px, g, 20, 122, 68, 'PEARLS', '#1d1b1a', '#9be2ff', 2); sign(px, g, 450, 122, 68, 'HONEY', '#1d1b1a', '#ffd23f', 2);
    },
    gold: (px, g, w, h) => {
      px(0, 50, w, h, '#4a2420'); for (let x = 0; x < w; x += 16) { px(x, 50, 3, 16, '#8a5230'); } px(0, 50, w, 4, '#b5763c'); px(0, 64, w, 3, '#b5763c');
      for (let i = 0; i < 5; i++) { const x = i * 128 + 6; px(x, 84, 114, 130, INK); px(x + 2, 86, 110, 126, '#2c1216'); px(x + 2, 86, 110, 4, '#fff0a8'); for (let r = 0; r < 3; r++) { const y = 98 + r * 36; px(x + 6, y + 26, 102, 3, '#b5763c'); for (let q = 0; q < 4; q++) { const X = x + 18 + q * 25; px(X - 8, y, 17, 24, '#7a1f2c'); for (let a = 0; a < 14; a++) { const t = a / 13 * Math.PI; px(X - Math.cos(t) * 6, y + 4 + Math.sin(t) * (8 + (q + r) % 3 * 2), 2, 2, '#ffd23f'); } px(X - 1, y + 13 + (q + r) % 3 * 2, 3, 4, (q + i) % 3 ? '#fff0a8' : '#8ee3d0'); } } }
      for (let x = 64; x < w; x += 128) { px(x, 67, 1, 10, INK); px(x - 5, 76, 11, 13, INK); px(x - 4, 77, 9, 11, '#ffd23f'); px(x - 1, 79, 3, 7, '#fff'); }
      sign(px, g, 132, 24, 116, 'GOLD 22K', '#1d1b1a', '#ffd23f', 3); sign(px, g, 400, 28, 92, 'NO BARGAIN', '#8c1f2c', '#fff0a8', 2);
    },
    garden: (px, g, w, h) => {
      hills(px, w, h, 120, 26, '#2f6f4c'); hills(px, w, h, 160, 14, '#3f8a52');
      for (let i = 0; i < 4; i++) { const x = 20 + i * 160, c = FL[i]; for (let a = 0; a <= 60; a++) { const t = a / 60 * Math.PI; for (let k = 0; k < 3; k++) px(x + 55 - Math.cos(t) * (46 + k * 5), 190 - Math.sin(t) * (92 + k * 5), 5, 5, k === 1 ? '#fff4dc' : c[(a + k) % 2]); } }
      const heart = (x, y, z, c, d) => { for (let j = -z; j < z; j++) for (let i = -z; i < z; i += 3) { const u = i / z * 1.25, v = -j / z * 1.25 + 0.2, q = u * u + v * v - 1; if (q * q * q - u * u * v * v * v < 0) px(x + i, y + j, 3, 1, (i + j * 2) % 5 ? c : d); } }; heart(110, 100, 30, '#ff5d8f', '#ffc9de'); heart(430, 104, 26, '#ffd23f', '#fff0a8');
      px(250, 130, 70, 60, '#8a5a3a'); for (let i = 0; i < 36; i++) px(250 - 8 + i, 130 - i, 86 - i * 2, 1, i % 4 ? '#e8409a' : '#fff4dc'); px(276, 158, 18, 32, INK); px(277, 159, 16, 31, '#ffe9a0'); px(258, 142, 12, 12, '#ffe9a0'); px(300, 142, 12, 12, '#ffe9a0');
      beds(px, w, 196, 7); sign(px, g, 520, 120, 84, 'SMELL ME', '#3c9d3a', '#fff4dc', 2);
    },
    park: (px, g, w, h) => {
      hills(px, w, h, 130, 12, '#2f6f4c'); for (let i = 0; i < 7; i++) tree(px, g, 40 + i * 96, 196, 24 + (i % 3) * 5, ['#3f8a4a', '#2f7a44', '#559c4a'][i % 3]);
      px(0, 190, w, 80, '#6fae4f'); px(0, 204, w, 14, '#d9c08a'); px(0, 204, w, 1, '#b59a64');
      const X = 180; px(X, 130, 3, 66, '#e23d3d'); px(X + 70, 130, 3, 66, '#e23d3d'); px(X, 128, 73, 4, '#ffd23f'); for (const k of [18, 46]) { px(X + k, 132, 1, 42, '#dfeaf5'); px(X + k + 10, 132, 1, 42, '#dfeaf5'); px(X + k - 2, 174, 15, 3, '#2a9fd8'); }
      for (let i = 0; i < 46; i++) px(400 + i, 136 + i * 1.2, 12, 4, '#ff9a3c'); px(396, 130, 4, 64, '#2a9fd8'); px(386, 130, 4, 64, '#2a9fd8'); for (let i = 0; i < 8; i++) px(386, 138 + i * 7, 14, 2, '#2a9fd8');
      px(500, 152, 74, 40, INK); px(501, 153, 72, 39, '#e23d3d'); for (let i = 0; i < 4; i++) { px(506 + i * 17, 158, 13, 14, '#bfeaff'); } disc(g, 516, 193, 7, INK); disc(g, 558, 193, 7, INK); px(566, 138, 6, 15, INK); sign(px, g, 60, 150, 76, 'NO BALLS', '#3c9d3a', '#fff4dc', 2);
    },
    cable: (px, g, w, h) => {
      px(0, 176, w, 90, '#2f8a9c'); for (let i = 0; i < 60; i++) px((i * 53) % w, 180 + (i * 17) % 60, 14, 1, '#7fd0d4'); for (let x = 0; x < w; x += 30) { const H = 24 + (x * 7) % 44; px(x, 176 - H, 24, H, '#3f7a6a'); for (let k = 0; k < H / 8 - 1; k++) px(x + 4 + (k % 2) * 9, 180 - H + k * 8, 4, 4, '#ffe9a0'); }
      for (const X of [90, 330, 570]) { px(X - 4, 50, 9, 150, INK); px(X - 3, 50, 7, 150, '#dfeaf5'); for (let i = 0; i < 18; i++) px(X - 3, 54 + i * 8, 7, 2, '#8fa3b5'); px(X - 22, 46, 45, 7, INK); px(X - 21, 47, 43, 5, '#e23d3d'); }
      for (let x = 0; x < w; x++) { const u = ((x - 90) / 240 % 1 + 1) % 1, y = 52 + Math.sin(u * Math.PI) * 16; px(x, y, 1, 1, INK); }
      for (let i = 0; i < 5; i++) { const x = 36 + i * 128, u = ((x - 90) / 240 % 1 + 1) % 1, y = 52 + Math.sin(u * Math.PI) * 16; px(x, y, 2, 14, INK); px(x - 15, y + 14, 32, 24, INK); px(x - 14, y + 15, 30, 22, ['#e23d3d', '#ffd23f', '#2a9fd8', '#3c9d3a', '#ff8a3c'][i]); px(x - 11, y + 18, 24, 9, '#bfeaff'); }
      for (let i = 0; i < 6; i++) palm(px, 20 + i * 112, 206, '#3f8a4a', '#5c3a28'); px(0, 202, w, 60, '#5f9c4a');
    },
    wetland: (px, g, w, h) => {
      for (let x = 0; x < w; x += 36) { const H = 30 + (x * 13) % 60; px(x, 130 - H, 22, H + 10, '#3f7d68'); if (x % 72) px(x + 9, 118 - H, 3, 14, '#3f7d68'); } px(0, 138, w, 12, '#2a6146'); for (let x = 0; x < w; x += 9) disc(g, x, 138, 6 + (x % 4), '#2f6f4c');
      px(0, 150, w, 110, '#6fb0a8'); for (let i = 0; i < 70; i++) px((i * 71) % w, 154 + (i * 29) % 90, 18, 1, '#a9d8cc');
      for (let i = 0; i < 11; i++) { const x = 24 + i * 58, y = 184 + (i % 3) * 12, f = i % 2 ? 1 : -1; px(x - 1, y, 1, 18, '#d9527a'); px(x + 4, y, 1, 18, '#d9527a'); disc(g, x + 2, y - 4, 6, '#ff8fb0'); px(x - 4, y - 8, 11, 4, '#ff6f9a'); for (let k = 0; k < 16; k++) px(x + 2 + f * (6 + Math.sin(k * 0.4) * 3), y - 8 - k, 2, 1, '#ff8fb0'); px(x + 2 + f * 5, y - 27, 5, 4, '#ff8fb0'); px(x + 2 + f * 10, y - 25, 3, 3, INK); }
      for (let i = 0; i < 40; i++) { const x = (i * 37) % w; for (let k = 0; k < 14; k++) px(x + k * 0.2 * (i % 3 - 1), 216 - k, 1, 1, '#3c7a44'); } px(470, 92, 60, 6, '#8a5a3a'); px(478, 98, 4, 60, '#8a5a3a'); px(518, 98, 4, 60, '#8a5a3a'); px(474, 72, 52, 20, '#a8743c'); for (let i = 0; i < 12; i++) px(468 + i, 72 - i, 64 - i * 2, 1, '#c99a54'); px(480, 78, 40, 6, INK);
    },
    melon: (px, g, w, h) => {
      hills(px, w, h, 110, 18, '#1f5240'); for (let i = 0; i < 9; i++) tree(px, g, 10 + i * 78, 190, 30 + (i % 2) * 8, i % 2 ? '#24604a' : '#2c6f4a'); px(0, 186, w, 80, '#4a7a3a');
      for (let i = 0; i < 12; i++) { const x = 20 + i * 54, y = 196 + (i % 3) * 8, R = 9 + i % 4; disc(g, x, y, R, INK); disc(g, x, y, R - 1, '#3c8a3a'); for (let k = -1; k < 2; k++) px(x + k * 5 - 1, y - R + 3, 2, R * 2 - 6, '#1f5a2a'); if (i % 4 === 0) { px(x - 5, y - 4, 10, 8, '#e23d4d'); px(x - 2, y - 2, 1, 2, INK); px(x + 2, y, 1, 2, INK); } }
      for (let i = 0; i < 3; i++) { const x = 90 + i * 210; px(x, 120, 100, 3, '#5c3a28'); px(x + 4, 120, 4, 76, '#5c3a28'); px(x + 92, 120, 4, 76, '#5c3a28'); awn(px, x, 110, 100, '#3c9d3a', '#e23d4d'); px(x + 10, 160, 80, 5, '#a8743c'); } sign(px, g, 300, 88, 100, 'PICNIC AREA', '#5c3a28', '#ffe9a0', 2);
    },
    creek: (px, g, w, h) => {
      for (let i = 0; i < 7; i++) { const x = i * 94, H = 60 + (i * 31) % 40; px(x, 160 - H, 90, H, ['#c9a36a', '#b58a55', '#d9b880'][i % 3]); px(x, 160 - H, 90, 3, '#8a6238'); for (let a = 0; a < 5; a++) for (let b = 0; b < H / 22 - 1; b++) { px(x + 8 + a * 17, 168 - H + b * 20, 8, 11, '#5c4030'); px(x + 9 + a * 17, 166 - H + b * 20, 6, 2, '#5c4030'); } if (i % 3 === 1) { const X = x + 34; px(X, 112 - H, 20, 48, '#c99a5c'); for (let k = 0; k < 3; k++) px(X + 3 + k * 5, 118 - H, 3, 22, '#5c4030'); } }
      px(0, 160, w, 100, '#1c86a3'); for (let i = 0; i < 80; i++) px((i * 61) % w, 164 + (i * 23) % 90, 16, 1, '#5fc4d4');
      for (let i = 0; i < 4; i++) { const x = 30 + i * 160, y = 188 + (i % 2) * 14; for (let k = 0; k < 10; k++) px(x - 8 + k * 2, y + k, 96 - k * 4, 1, k < 2 ? '#fff4dc' : '#6b4226'); px(x + 8, y - 22, 60, 4, ['#2a9fd8', '#e23d3d', '#3c9d3a', '#ffd23f'][i]); px(x + 12, y - 18, 2, 18, INK); px(x + 62, y - 18, 2, 18, INK); for (let k = 0; k < 4; k++) { px(x + 18 + k * 11, y - 12, 6, 6, '#c98a6a'); px(x + 17 + k * 11, y - 6, 8, 7, ['#fff4dc', '#9be2ff', '#ffd98a', '#ff9fd0'][k]); } } sign(px, g, 270, 120, 90, 'ABRA 1 DH', '#2a6fb0', '#fff4dc', 2);
    },
    beach: (px, g, w, h) => {
      for (let x = 0; x < w; x += 40) { const H = 30 + (x * 11) % 50; px(x, 130 - H, 28, H, '#2f86a0'); } px(0, 130, w, 50, '#2aa3bd'); for (let i = 0; i < 50; i++) px((i * 67) % w, 133 + (i * 13) % 44, 20, 1, '#9fe8e4'); for (let x = 0; x < w; x += 4) px(x, 178 + Math.sin(x * 0.06) * 3, 4, 5, '#e9fbf7'); px(0, 183, w, 80, '#f2d28a');
      for (let i = 0; i < 5; i++) { const x = 40 + i * 130, c = ['#e23d3d', '#ffd23f', '#2a9fd8', '#ff5db0', '#3c9d3a'][i]; px(x + 20, 150, 2, 50, '#8a5a3a'); for (let k = 0; k < 16; k++) { const ww = Math.sqrt(256 - (16 - k) * (16 - k)) * 1.7; for (let q = -3; q < 3; q++) px(x + 21 + q * ww / 3, 138 + k, ww / 3, 1, (q + 4) % 2 ? c : '#fff4dc'); } px(x + 32, 196, 34, 4, '#fff4dc'); px(x + 60, 186, 4, 12, '#fff4dc'); }
      for (let i = 0; i < 3; i++) { const x = 100 + i * 200; px(x, 184, 26, 14, INK); px(x + 1, 185, 24, 12, '#4a4a52'); px(x + 3, 182, 20, 3, '#ff7a1f'); for (let k = 0; k < 4; k++) px(x + 4 + k * 5, 179, 4, 3, '#a8562a'); for (let k = 0; k < 10; k++) disc(g, x + 12 + Math.sin(k) * 4, 172 - k * 8, 3 + k * 0.5 | 0, '#ffffff22'); } for (let i = 0; i < 5; i++) palm(px, 4 + i * 148, 196, '#3f8a5a', '#8a5a3a');
    },
    slides: (px, g, w, h) => {
      hills(px, w, h, 100, 20, '#17648a'); const cs = ['#ffd23f', '#ff5d8f', '#4ce0c0', '#ff9a3c'];
      for (let i = 0; i < 4; i++) { const x = 40 + i * 160; px(x, 40, 34, 8, INK); for (const k of [2, 28]) { px(x + k, 48, 4, 170, '#8a5a3a'); } for (let k = 0; k < 10; k++) px(x + 4, 58 + k * 16, 26, 2, '#a8743c'); for (let k = 0; k < 14; k++) px(x - 2 + k, 40 - k, 38 - k * 2, 1, '#c99a54'); for (let q = 0; q < 150; q++) { const X = x + 34 + q * 0.75 + Math.sin(q * 0.1) * 14, Y = 50 + q * 0.95; px(X, Y, 14, 4, cs[i]); px(X + 2, Y, 10, 1, '#c9fbff'); } }
      px(0, 196, w, 60, '#2fc0dc'); for (let i = 0; i < 40; i++) px((i * 47) % w, 200 + (i * 11) % 50, 14, 1, '#c9fbff'); for (let i = 0; i < 7; i++) { const x = 40 + i * 90; disc(g, x, 206, 9, INK); disc(g, x, 206, 8, cs[i % 4]); disc(g, x, 206, 4, '#2fc0dc'); }
      for (let j = 0; j < 90; j++) { const q = Math.sin(j / 90 * Math.PI * 0.5) * 34; px(566 - q * 0.2, 100 + j, q + 4, 1, '#dff3f7'); if (j % 8 === 0) px(566, 100 + j, q * 0.8, 1, '#9fc9d4'); }
    },
    harbour: (px, g, w, h) => {
      px(0, 150, w, 110, '#1b7f9c'); for (let i = 0; i < 70; i++) px((i * 59) % w, 154 + (i * 19) % 90, 16, 1, '#57bcd0'); for (let x = 0; x < w; x += 70) { px(x, 110, 60, 40, '#d9c4a0'); px(x, 108, 60, 4, '#b5763c'); px(x + 8, 122, 14, 28, '#5c4030'); px(x + 32, 122, 18, 12, '#8fd4ea'); }
      for (let i = 0; i < 4; i++) { const x = 20 + i * 158; for (let k = 0; k < 22; k++) px(x + k * 1.2, 166 + k, 120 - k * 2.6, 1, k < 3 ? '#e23d3d' : k < 5 ? '#fff4dc' : '#7a4a2a'); px(x + 50, 86, 4, 80, '#5c3a28'); for (let k = 0; k < 60; k++) px(x + 54 + k * 0.6, 92 + k, 1, 1, INK); px(x + 14, 148, 28, 18, '#fff4dc'); px(x + 18, 152, 8, 7, '#8fd4ea'); px(x + 30, 152, 8, 7, '#8fd4ea'); px(x + 52, 86, 18, 10, '#3c9d3a'); }
      for (let i = 0; i < 9; i++) { const x = 16 + i * 72; px(x, 200, 28, 18, INK); for (let a = 0; a < 5; a++) px(x + 2 + a * 5, 202, 3, 14, '#8a8a92'); px(x + 2, 206, 24, 1, '#c9c9d2'); if (i % 2) { px(x + 34, 208, 18, 7, '#9fc9d4'); px(x + 50, 205, 5, 12, '#9fc9d4'); px(x + 37, 210, 2, 2, INK); } } sign(px, g, 240, 92, 98, 'FRESH FISH', '#1d3f78', '#fff4dc', 2);
    },
    aquarium: (px, g, w, h) => {
      px(0, 30, w, h, '#0d3a5c'); px(20, 44, w - 40, 168, INK); px(24, 48, w - 48, 160, '#1276a3'); for (let i = 0; i < 20; i++) { g.globalAlpha = 0.12; for (let k = 0; k < 160; k += 2) px(30 + i * 30 + k * 0.4, 48 + k, 9, 2, '#bff3ff'); } g.globalAlpha = 1;
      const fish = (x, y, z, c, d) => { for (let k = -z; k <= z; k++) { const q = Math.cos(k / z * 1.5) * z * 0.5; px(x + k, y - q, 1, q * 2, c); px(x + k, y, 1, q, d); } for (let k = 0; k < z * 0.7; k++) px(x - z - k, y - k * 0.7, 1, k * 1.4 + 1, c); px(x + z * 0.6, y - 2, 2, 2, INK); }; for (let i = 0; i < 26; i++) fish(50 + (i * 83) % 540, 66 + (i * 37) % 128, 5 + i % 5, ['#ffd23f', '#ff7a59', '#9be2ff', '#ff9fd0', '#8ee36b'][i % 5], '#fff6');
      fish(190, 110, 38, '#6f93a8', '#b9d0dc'); px(186, 84, 10, 14, '#6f93a8'); fish(460, 150, 30, '#6f93a8', '#b9d0dc'); const ry = 96; for (let k = -26; k <= 26; k++) px(360 + k, ry - (26 - Math.abs(k)) * 0.35, 1, (26 - Math.abs(k)) * 0.8 + 1, '#4a6a86');
      px(0, 208, w, 60, '#14486b'); for (let i = 0; i < 14; i++) { const x = 20 + i * 46, H = 22 + (i * 7) % 12; disc(g, x, 208 - H, 5, '#081c2e'); px(x - 6, 212 - H, 13, H, '#081c2e'); } for (let x = 0; x < w; x += 160) { px(x + 6, 30, 10, 190, '#dfeaf5'); px(x + 13, 30, 3, 190, '#8fa3b5'); } sign(px, g, 258, 26, 124, 'DO NOT TAP', '#1d1b1a', '#9be2ff', 2);
    },
    towers: (px, g, w, h) => {
      for (let i = 0; i < 6; i++) { const x = i * 110, c = ['#d9a566', '#c98f52', '#e0b57a'][i % 3], H = 70 + (i % 3) * 16; px(x, 200 - H, 106, H + 60, INK); px(x + 1, 201 - H, 104, H + 60, c); for (let a = 0; a < 13; a++) px(x + 1 + a * 8, 196 - H, 5, 5, c); for (let a = 0; a < 3; a++) { px(x + 10 + a * 32, 222 - H, 16, 22, '#5c3426'); px(x + 12 + a * 32, 219 - H, 12, 3, '#5c3426'); for (let k = 0; k < 4; k++) px(x + 11 + a * 32, 226 - H + k * 5, 14, 1, '#a86a3c'); } px(x + 40, 180, 22, 40, '#5c3426'); px(x + 42, 182, 18, 38, '#8a5230'); px(x + 50, 182, 2, 38, '#5c3426');
        if (i % 2 === 0) { const X = x + 60, Y = 124 - H; px(X, Y, 38, 78, INK); px(X + 1, Y + 1, 36, 76, '#e6bd84'); for (let k = 0; k < 3; k++) { px(X + 5 + k * 11, Y + 8, 7, 40, '#6b3f2a'); px(X + 5 + k * 11, Y + 5, 7, 3, '#6b3f2a'); } for (let k = 0; k < 4; k++) { px(X - 4, Y + 14 + k * 14, 46, 2, '#8a5230'); } for (let k = 0; k < 5; k++) px(X + 1 + k * 8, Y - 4, 4, 5, '#e6bd84'); } }
      for (let i = 0; i < 5; i++) { const x = 70 + i * 128; for (let k = 0; k < 60; k++) px(x + k, 150 + Math.sin(k / 60 * Math.PI) * 8, 1, 1, INK); for (let k = 0; k < 5; k++) { px(x + 8 + k * 11, 156 + (k % 2) * 2, 5, 7, ['#ffd23f', '#ff8a3c'][k % 2]); } } px(0, 214, w, 50, '#b5824a');
    },
    hatta: (px, g, w, h) => {
      const mt = (b, a, c, d, q) => { for (let x = 0; x < w; x += 4) { const y = b - Math.abs(((x * q + 40) % 160) - 80) * a - Math.sin(x * 0.15) * 4; px(x, y, 4, h - y, c); px(x, y, 4, 3, d); if ((x * 7) % 12 === 0) px(x, y + 12, 3, 20, d); } }; mt(150, 1, '#a05a48', '#c27a58', 0.5); mt(176, 0.8, '#8a4a3c', '#b0684a', 1);
      px(0, 196, w, 70, '#3fa8a0'); for (let i = 0; i < 40; i++) px((i * 53) % w, 199 + (i * 9) % 50, 16, 1, '#8fe0d0'); px(230, 120, 170, 80, '#d9c4a0'); for (let i = 0; i < 10; i++) px(234 + i * 17, 120, 8, 80, '#c2aa82'); px(226, 114, 178, 8, '#efe0c0');
      const goat = (x, y) => { px(x, y, 14, 8, '#fff4dc'); px(x + 12, y - 6, 7, 7, '#fff4dc'); px(x + 11, y - 10, 2, 5, '#8a5a3a'); px(x + 15, y - 10, 2, 5, '#8a5a3a'); px(x + 16, y - 4, 1, 1, INK); for (const k of [1, 5, 9, 12]) px(x + k, y + 8, 2, 6, '#d9c4a0'); px(x + 16, y + 1, 2, 4, '#c9b48a'); }; goat(60, 130); goat(140, 154); goat(470, 138); goat(560, 120); for (let i = 0; i < 4; i++) { const x = 60 + i * 150; for (let k = 0; k < 8; k++) px(x + k, 206 + k * 0.6, 40 - k * 2, 1, ['#ff5d3c', '#ffd23f', '#2a9fd8', '#ff9fd0'][i]); px(x + 16, 196, 7, 10, '#5c4030'); px(x + 10, 200, 26, 1, INK); } sign(px, g, 262, 144, 106, 'GOAT XING', '#ffd23f', INK, 2);
    },
    camp: (px, g, w, h) => {
      for (let k = 0; k < 4; k++) for (let x = 0; x < w; x += 2) { const y = 110 + k * 28 + Math.sin(x / 640 * 6.283 * (k + 1) + k * 2) * 16; px(x, y, 2, h - y, ['#d98f56', '#dea05f', '#e6b06c', '#eec07a'][k]); px(x, y, 2, 2, '#f9dc9a'); }
      for (let i = 0; i < 3; i++) { const x = 30 + i * 214; for (let k = 0; k < 40; k++) { const ww = 20 + k * 2.4; for (let q = 0; q < 6; q++) px(x + 60 - ww / 2 + q * ww / 6, 150 + k, ww / 6 + 1, 1, q % 2 ? '#4a2430' : '#7a3040'); } px(x + 59, 140, 2, 12, INK); px(x + 48, 168, 24, 22, '#ffcf7a'); px(x + 8, 190, 104, 4, '#e23d3d'); for (let q = 0; q < 13; q++) px(x + 8 + q * 8, 190, 4, 4, '#fff4dc'); }
      const camel = (x, y) => { px(x, y, 26, 10, '#a86a3c'); disc(g, x + 12, y - 1, 7, '#a86a3c'); for (let k = 0; k < 14; k++) px(x + 24 + k * 0.5, y + 2 - k, 4, 2, '#a86a3c'); px(x + 30, y - 14, 10, 5, '#a86a3c'); px(x + 36, y - 13, 1, 1, INK); for (const k of [2, 7, 18, 23]) px(x + k, y + 9, 3, 16, '#8a5230'); px(x + 6, y - 4, 13, 5, '#e23d3d'); }; camel(170, 176); camel(390, 180); camel(440, 176); px(304, 198, 24, 5, '#5c3426'); for (let k = 0; k < 12; k++) px(310 + k % 6 * 2, 198 - k, 4, 2, k < 6 ? '#ff7a1f' : '#ffe27a'); for (let i = 0; i < 50; i++) px((i * 97) % w, 8 + (i * 31) % 80, 1, 1, '#fff6d0');
    },
    dragon: (px, g, w, h) => {
      px(0, 60, w, h, '#8a3a3a'); for (let f = 0; f < 3; f++) { const y = 74 + f * 46; for (let i = 0; i < 8; i++) { const x = i * 82; px(x + 2, y, 76, 42, INK); px(x + 3, y + 1, 74, 40, ['#ffe2a3', '#fff0c9', '#ffd0b0'][(i + f) % 3]); px(x + 3, y + 1, 74, 9, ['#e23d3d', '#2a9fd8', '#3c9d3a', '#f2a416', '#9b4fd6'][(i * 2 + f) % 5]); text(g, ['2 DH', 'LAMPS', 'TOYS', 'PHONES', 'SOCKS', 'TILES', 'DRONES', 'WIGS'][(i + f * 3) % 8], x + 10, y + 3, '#fff'); const rr = rng(i * 5 + f); for (let k = 0; k < 12; k++) { const c = ['#e23d3d', '#ffd23f', '#2a9fd8', '#3c9d3a', '#ff9fd0', '#1d1b1a'][rr() * 6 | 0]; px(x + 6 + (k % 6) * 12, y + 14 + (k / 6 | 0) * 14, 8, 10, c); px(x + 7 + (k % 6) * 12, y + 15 + (k / 6 | 0) * 14, 3, 3, '#fff8'); } } }
      for (let i = 0; i < 9; i++) { const x = 30 + i * 72; px(x, 40, 1, 22, INK); disc(g, x, 68, 10, INK); disc(g, x, 68, 9, '#e23d3d'); px(x - 4, 60, 2, 16, '#ff8a6b'); px(x - 4, 57, 9, 3, '#ffd23f'); px(x - 1, 78, 3, 8, '#ffd23f'); }
      for (let k = 0; k < 600; k += 3) { const y = 30 + Math.sin(k * 0.035) * 9; px(20 + k, y, 4, 11, k % 12 ? '#3c9d3a' : '#8ee36b'); if (k % 15 === 0) px(20 + k, y - 4, 3, 4, '#ffd23f'); } px(608, 18, 22, 18, '#3c9d3a'); px(622, 22, 4, 4, '#fff'); px(624, 23, 2, 2, INK); px(612, 12, 3, 7, '#ffd23f'); px(0, 212, w, 50, '#c9a36a');
    },
    airport: (px, g, w, h) => {
      px(0, 40, w, h, '#c98f5c'); px(0, 70, w, 130, '#8fb8c9'); for (let x = 0; x < w; x += 46) px(x, 70, 3, 130, '#6b4a3a'); px(0, 190, w, 12, '#b5a488');
      const plane = (x, y, c) => { px(x, y, 130, 18, '#fff4dc'); px(x + 130, y + 3, 10, 13, '#fff4dc'); px(x + 138, y + 6, 5, 8, '#fff4dc'); for (let k = 0; k < 14; k++) px(x + 14 + k * 8, y + 6, 4, 4, '#2a4a6b'); for (let k = 0; k < 26; k++) px(x - 8 + k * 0.5, y - 26 + k, 14 + k * 0.3, 1, c); for (let k = 0; k < 18; k++) px(x + 44 - k, y + 12 + k, 34, 1, '#d9d0bd'); px(x + 50, y + 20, 18, 8, '#8fa3b5'); px(x + 30, y + 18, 3, 14, INK); px(x + 110, y + 18, 3, 14, INK); }; plane(60, 150, '#e23d3d'); plane(380, 146, '#3c9d3a');
      for (const X of [10, 300, 590]) { px(X, 40, 16, 170, '#efe0c0'); for (let k = 0; k < 24; k++) px(X + 8 - k, 64 - k, k * 2, 1, '#efe0c0'); } px(210, 78, 150, 44, INK); for (let r = 0; r < 4; r++) { text(g, ['GATE 1   DELAYED', 'GATE 2   DELAYED', 'GATE 3   BOARDING', 'YOUR BAG MISSING'][r], 216, 84 + r * 9, r === 2 ? '#8ee36b' : '#ffd23f'); }
      px(0, 206, w, 10, '#4a4a52'); for (let i = 0; i < 12; i++) { const x = 10 + i * 54, c = ['#e23d3d', '#2a9fd8', '#8a5230', '#ff5db0', '#1d1b1a'][i % 5]; px(x, 190, 24, 16, INK); px(x + 1, 191, 22, 14, c); px(x + 8, 187, 8, 4, INK); px(x + 4, 191, 2, 14, '#fff6'); }
    },
    arcade: (px, g, w, h) => {
      px(0, 30, w, h, '#1b0f38'); for (let i = 0; i < 90; i++) { const c = ['#ff3fa4', '#3ff0d0', '#ffd23f', '#8a5fff'][i % 4]; px((i * 73) % w, 212 + (i * 13) % 46, 6, 2, c); } for (let i = 0; i < 9; i++) { const x = 6 + i * 72, c = ['#ff3fa4', '#3ff0d0', '#ffd23f', '#5b7fff', '#ff7a3c'][i % 5]; px(x, 104, 52, 108, INK); px(x + 2, 106, 48, 104, '#33205f'); px(x + 2, 106, 4, 104, c); px(x + 46, 106, 4, 104, c); px(x + 8, 108, 36, 12, c); text(g, ['JUMP', 'ZOOM', 'PUNCH', 'SOUK', 'DRIFT', 'MELON', 'GOAT', 'SNAKE', 'ROCKS'][i], x + 12, 111, INK); px(x + 9, 124, 34, 28, '#081020'); const rr = rng(i + 4); for (let k = 0; k < 14; k++) px(x + 11 + rr() * 28, 126 + rr() * 22, 3, 3, ['#3ff0d0', '#ffd23f', '#ff3fa4', '#fff'][rr() * 4 | 0]); px(x + 6, 156, 40, 8, '#4a3580'); px(x + 14, 150, 2, 8, '#d9c9ff'); disc(g, x + 15, 149, 3, '#e23d3d'); for (let k = 0; k < 3; k++) px(x + 26 + k * 6, 158, 4, 3, ['#ffd23f', '#3ff0d0', '#ff3fa4'][k]); px(x + 18, 176, 16, 14, INK); px(x + 25, 179, 2, 7, '#ffd23f'); }
      const neon = (x0, y0, ww, hh, c) => { px(x0, y0, ww, 2, c); px(x0, y0 + hh, ww, 2, c); px(x0, y0, 2, hh, c); px(x0 + ww - 2, y0, 2, hh + 2, c); g.globalAlpha = 0.15; px(x0 - 4, y0 - 4, ww + 8, hh + 10, c); g.globalAlpha = 1; }; neon(200, 42, 150, 34, '#ff3fa4'); text(g, 'INSERT COIN', 210, 52, '#ffd23f', 3); neon(430, 46, 106, 26, '#3ff0d0'); text(g, 'HI SCORE 99', 440, 55, '#3ff0d0', 2); for (let x = 0; x < w; x += 14) px(x, 32, 7, 4, (x / 14) % 2 ? '#ff3fa4' : '#3ff0d0');
    },
    courts: (px, g, w, h) => {
      const C = [['#1f4a6b', '#3ff0d0'], ['#5c2a3c', '#ff7a59'], ['#2f5c3c', '#ffd23f'], ['#4a2f6b', '#ff9fd0'], ['#6b3f22', '#ffd98a'], ['#22406b', '#9be2ff']]; for (let i = 0; i < 6; i++) { const x = i * 107; px(x, 30, 107, h, C[i][0]); for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { px(x + 4 + a * 13, 46 + b * 11, 7, 7, C[i][1] + '44'); px(x + 6 + a * 13, 48 + b * 11, 3, 3, C[i][1]); } px(x + 10, 96, 87, 110, INK); for (let k = 0; k < 44; k += 2) { const y = 130 - Math.sqrt(1936 - (k - 22) * (k - 22) * 4) * 0.7; px(x + 31 + k, y, 2, 206 - y, '#ffe9b0'); } px(x + 22, 140, 6, 66, C[i][1]); px(x + 79, 140, 6, 66, C[i][1]); px(x + 45, 160, 18, 46, '#8a5a3a'); px(x, 30, 3, h, INK); }
      const X = 300; for (let k = 0; k < 24; k++) px(X + k, 190 + k * 0.5, 80 - k * 2, 1, '#8a5230'); px(X + 38, 110, 4, 80, '#5c3a28'); for (let k = 0; k < 56; k++) px(X + 42, 116 + k, Math.sin(k / 56 * 3.1) * 30, 1, k % 8 < 4 ? '#e23d3d' : '#ffd98a'); for (let k = 0; k < 44; k++) px(X + 38 - Math.sin(k / 44 * 3.1) * 24, 126 + k, Math.sin(k / 44 * 3.1) * 24, 1, k % 8 < 4 ? '#e23d3d' : '#ffd98a'); for (let i = 0; i < 6; i++) { const x = 52 + i * 107; px(x, 30, 1, 20, INK); px(x - 8, 50, 17, 14, INK); px(x - 6, 52, 13, 10, '#ffd23f'); } px(0, 206, w, 60, '#4a3a6b'); for (let x = 0; x < w; x += 20) px(x, 206, 10, 5, '#d9c9ff');
    },
    metro: (px, g, w, h) => {
      for (let x = 0; x < w; x += 44) { const H = 60 + (x * 17) % 90; px(x, 170 - H, 34, H, '#20103f'); for (let a = 0; a < 4; a++) for (let b = 0; b < H / 10 - 1; b++) if ((a * 3 + b * 5 + x) % 4) px(x + 4 + a * 7, 176 - H + b * 10, 4, 5, ['#3ff0d0', '#ffd23f', '#ff3fa4'][(a + b + x) % 3] + '88'); }
      px(0, 150, w, 12, '#8a8fb5'); px(0, 150, w, 2, '#d9dcf5'); for (let x = 20; x < w; x += 150) px(x, 162, 16, 60, '#6f74a0');
      for (const X of [30, 350]) { px(X, 116, 250, 34, INK); px(X + 1, 117, 248, 32, '#dfe6f5'); px(X + 1, 138, 248, 6, '#2a6fd0'); px(X + 1, 144, 248, 2, '#e23d3d'); for (let k = 0; k < 9; k++) { px(X + 14 + k * 26, 121, 19, 14, '#1b2a4a'); px(X + 16 + k * 26, 123, 15, 10, '#ffe9a0'); if (k % 2) { disc(g, X + 23 + k * 26, 128, 3, '#1b2a4a'); px(X + 20 + k * 26, 130, 7, 3, '#1b2a4a'); } } }
      for (let k = 0; k < 110; k++) { const a = k / 110 * Math.PI; px(250 - Math.cos(a) * 110, 112 - Math.sin(a) * 64, 4, 3, '#ffd98a'); } for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI; for (let k = 0; k < 10; k++) px(250 - Math.cos(a) * k * 11, 112 - Math.sin(a) * k * 6.4, 2, 1, '#b5824a'); } sign(px, g, 212, 88, 78, 'RED LINE', '#e23d3d', '#fff', 2); px(0, 206, w, 60, '#2a1f4a'); for (let i = 0; i < 16; i++) { px(i * 42, 222, 20, 2, '#ffd23f'); px(i * 42 + 8, 212, 16, 6, ['#ff3f3f', '#fff6c9'][i % 2]); }
    },
    roof: (px, g, w, h) => {
      for (let i = 0; i < 15; i++) { const x = i * 44 - 6, H = 90 + (i * 53) % 110, c = ['#20103f', '#2a1652', '#341c63'][i % 3]; px(x, 220 - H, 38, H + 40, c); px(x, 220 - H, 38, 2, '#ff3fa4'); if (i % 4 === 0) { for (let k = 0; k < 18; k++) px(x + 19 - k, 202 - H + k, k * 2, 1, c); px(x + 18, 182 - H, 2, 20, c); px(x + 17, 180 - H, 4, 3, '#e23d3d'); } for (let a = 0; a < 5; a++) for (let b = 0; b < H / 9 - 1; b++) if ((a * 7 + b * 3 + i) % 5 < 2) px(x + 4 + a * 7, 226 - H + b * 9, 4, 4, ['#ffe9a0', '#3ff0d0', '#ff9fd0'][(a + b) % 3]); }
      for (let i = 0; i < 9; i++) { const ww = 34 - i * 4; px(330 - ww / 2 + (i % 2), 220 - (i + 1) * 22, ww, 22, '#4a2a86'); for (let k = 0; k < 5; k++) px(330 - ww / 2 + 3 + k * 6, 226 - (i + 1) * 22 + (k % 2) * 8, 2, 4, '#d9c9ff'); } px(329, -6, 3, 30, '#4a2a86'); for (let i = 0; i < 70; i++) px((i * 89) % w, (i * 23) % 90, 1, 1, '#fff'); px(40, 60, 90, 24, INK); px(42, 62, 86, 20, '#ff3fa4'); text(g, 'VERY TALL', 49, 67, '#fff', 2); px(500, 74, 84, 24, INK); px(502, 76, 80, 20, '#3ff0d0'); text(g, 'FOR RENT', 510, 81, INK, 2); px(80, 84, 2, 30, INK); px(540, 98, 2, 30, INK);
    },
    claw: (px, g, w, h) => {
      px(0, 20, w, h, '#150a2c'); for (let x = 0; x < w; x += 20) for (let y = 30; y < 210; y += 20) px(x + (y / 20 % 2) * 10, y, 2, 2, '#3a2370'); for (let i = 0; i < 5; i++) { const x = 14 + i * 128, c = ['#ff3fa4', '#3ff0d0', '#ffd23f', '#8a5fff', '#ff7a3c'][i]; px(x, 60, 98, 152, INK); px(x + 2, 62, 94, 148, c); px(x + 8, 84, 82, 84, '#12304a'); px(x + 8, 84, 82, 3, '#fff6'); const rr = rng(i * 3 + 2); for (let k = 0; k < 13; k++) { const X = x + 16 + (k % 7) * 11 + rr() * 4, Y = 160 - (k / 7 | 0) * 11, q = ['#e8409a', '#ffd23f', '#e6332a', '#2a9fd8', '#8ee36b', '#fff4dc'][rr() * 6 | 0]; disc(g, X, Y, 6, INK); disc(g, X, Y, 5, q); px(X - 2, Y - 1, 1, 2, INK); px(X + 2, Y - 1, 1, 2, INK); } const cx = x + 30 + (i * 17) % 40; px(cx, 84, 2, 24, '#d9dcf5'); px(cx - 6, 108, 14, 4, '#d9dcf5'); px(cx - 8, 112, 3, 10, '#d9dcf5'); px(cx + 7, 112, 3, 10, '#d9dcf5'); sign(px, g, x + 12, 65, 74, ['WIN BIG', '1 DH', 'TRY ME', 'LUCKY', 'AGAIN'][i], '#1d1b1a', c, 2); px(x + 10, 174, 30, 10, INK); px(x + 22, 168, 3, 8, '#fff'); px(x + 58, 174, 28, 26, INK); }
      px(0, 212, w, 50, '#24124a'); for (let x = 0; x < w; x += 32) px(x, 214, 16, 3, '#ff3fa4'); for (let x = 0; x < w; x += 16) { px(x, 22, 8, 8, (x / 16) % 2 ? '#ffd23f' : '#ff3fa4'); }
    }
  };
  function scene(D) { return layer(640, 260, (px, g, w, h) => SCENES[D.scene](px, g, w, h)); }

  function boss(g, type, x, y, t, o) {
    const px = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    const hurt = o.hurt > 0, flash = hurt && (t >> 2) % 2, bob = Math.round(Math.sin(t * 0.05) * 2), sh = hurt ? Math.round(Math.sin(t * 1.3) * 3) : 0;
    g.save(); g.translate(sh, 0);
    const D = (a, b, r, c) => disc(g, x + a, y + b, r, c);
    const eyes = (yy, w) => {
      if (hurt) { for (const s of [-1, 1]) { px(s * w - 3, yy - 2, 2, 2, INK); px(s * w + 2, yy - 2, 2, 2, INK); px(s * w - 1, yy, 3, 2, INK); px(s * w - 3, yy + 2, 2, 2, INK); px(s * w + 2, yy + 2, 2, 2, INK); } px(-4, yy + 9, 9, 6, INK); px(-2, yy + 11, 5, 3, '#e23d3d'); }
      else { for (const s of [-1, 1]) { px(s * w - 4, yy - 4, 9, 9, INK); px(s * w - 3, yy - 3, 7, 7, '#fff'); px(s * w - 1 + o.look * 2, yy - 1, 3, 4, INK); for (let i = 0; i < 8; i++) px(s * w - 4 + i, yy - 7 + (s < 0 ? i * 0.5 : 3.5 - i * 0.5), 2, 2, INK); } px(-7, yy + 9, 15, 5, INK); for (let i = 0; i < 4; i++) px(-6 + i * 4, yy + 9, 2, 2, '#fff'); }
    };
    if (type === 'ice') {
      for (let i = 0; i < 30; i++) { const w = 44 - i * 0.5; px(-w / 2, 30 + i, w, 1, INK); px(-w / 2 + 1, 30 + i, w - 2, 1, (i >> 2) % 2 ? '#e0a860' : '#c9853f'); }
      const S = [['#ff9fc4', '#ffc9de'], ['#9be2c9', '#cff7e6'], ['#fff0c9', '#fffbe9']];
      if (o.hp > 2) { D(0, -42 + bob, 18, INK); D(0, -42 + bob, 17, flash ? '#fff' : S[2][0]); D(-5, -48 + bob, 5, S[2][1]); D(0, -62 + bob, 5, INK); D(0, -62 + bob, 4, '#e23d3d'); px(1, -74 + bob, 2, 9, '#3c9d3a'); }
      if (o.hp > 1) { D(0, -16 + bob, 23, INK); D(0, -16 + bob, 22, flash ? '#fff' : S[1][0]); D(-8, -24 + bob, 6, S[1][1]); }
      D(0, 14, 29, INK); D(0, 14, 28, flash ? '#fff' : S[0][0]); D(-11, 3, 7, S[0][1]); for (let i = 0; i < 6; i++) { const X = -24 + i * 9; px(X, 34, 7, 5 + (i % 3) * 4, S[0][0]); }
      eyes(10, 11);
    } else if (type === 'melon') {
      const c = flash ? '#fff' : '#4f9a3a', d = '#1f5a2a', spin = o.spin || 0;
      D(0, 10, 35, INK); D(0, 10, 34, c); for (let k = -2; k <= 2; k++) for (let j = -32; j <= 32; j += 2) { const ww = Math.sqrt(1100 - j * j), q = Math.sin((k * 0.55 + spin) % 1.5) * ww * 0.95; px(q - 3 + Math.sin(j * 0.4) * 2, 10 + j, 6, 2, d); }
      D(-16, -8, 8, '#a6d96a'); D(17, 24, 13, INK); D(17, 24, 12, '#ff5d6b'); D(17, 24, 8, '#d93a4d'); for (const q of [[12, 20], [20, 22], [15, 29], [23, 28]]) px(q[0], q[1], 2, 4, INK); for (let i = 0; i < 5; i++) px(8 + i * 5, 34 + (i % 2) * 3, 3, 6, '#ff5d6b');
      px(-3, -38 + bob, 6, 14, INK); px(-2, -38 + bob, 4, 13, '#8a5a3a'); for (let i = 0; i < 16; i++) px(2 + i, -38 + bob - Math.sin(i / 5) * 6, 3, 2, '#5f8a3a'); for (let i = 0; i < 4; i++) { const a = t * 0.07 + i * 1.6; px(Math.cos(a) * 42, -16 + Math.sin(a * 1.7) * 20, 3, 2, INK); px(Math.cos(a) * 42 + (t % 4 < 2 ? 0 : 2), -18 + Math.sin(a * 1.7) * 20, 2, 2, '#d9f3ff'); }
      for (const s of [-1, 1]) { px(s * 14 - 6, 40, 13, 5, INK); px(s * 14 - 5, 40, 11, 3, d); } eyes(2, 11);
    } else if (type === 'fish') {
      const c = flash ? '#fff' : '#b5764a', d = '#8a5230', l = '#f0cfa0', f = o.look < 0 ? -1 : 1; g.save(); g.translate(x, 0); g.scale(f, 1); g.translate(-x, 0);
      for (let k = 0; k < 24; k++) { px(-34 - k, 4 - k * 0.8 + bob, 2, k * 1.6 + 6, INK); if (k < 23) px(-34 - k, 5 - k * 0.8 + bob, 2, k * 1.6 + 4, k % 5 ? d : c); }
      for (let k = -38; k <= 38; k++) { const q = Math.sqrt(Math.max(0, 1 - k * k / 1480)) * 33; px(k, 8 - q, 1, q * 2 + 2, INK); px(k, 9 - q, 1, q * 2, c); px(k, 9 + q * 0.35, 1, q * 0.65, l); } for (let i = 0; i < 16; i++) D(-28 + (i * 17) % 50, -14 + (i * 11) % 30, 2 + i % 2, d);
      for (let k = 0; k < 40; k++) { const H = 10 + Math.sin(k * 0.9) * 4; px(-24 + k, -24 - H + Math.abs(k - 18) * 0.25 + bob, 1, H + 8, k % 4 ? d : INK); } for (let k = 0; k < 14; k++) px(-8 - k * 0.6, 18 + k, 16 - k * 0.5, 1, k % 3 ? d : INK);
      g.restore(); for (const s of [-1, 1]) { px(s * 13 - 7, 40, 15, 5, INK); px(s * 13 - 6, 40, 13, 3, d); } eyes(-4, 12); px(-20, 8, 41, 17, INK); px(-18, 10, 37, 13, '#7a1f2c'); px(-8, 17, 17, 6, '#e2607a'); for (let i = 0; i < 7; i++) { px(-17 + i * 5, 10, 3, 4, '#fff'); px(-15 + i * 5, 20, 3, 3, '#fff'); }
    } else if (type === 'scorp') {
      const c = flash ? '#fff' : '#d98a3a', d = '#a85a22', l = '#ffd98a';
      for (let i = 0; i < 7; i++) { const a = i / 6 * 2.5, X = -20 - Math.sin(a) * 20 + i * 2, Y = 8 - i * 11 + bob * i / 4; D(X, Y, 11 - i, INK); D(X, Y, 10 - i, i % 2 ? d : c); } { const X = 2, Y = -72 + bob; D(X - 8, Y + 6, 8, INK); D(X - 8, Y + 6, 7, c); for (let k = 0; k < 14; k++) { px(X - 4 + k, Y + 2 + k * k * 0.07, 5 - k * 0.3, 4, INK); px(X - 4 + k, Y + 3 + k * k * 0.07, 4 - k * 0.3, 2, '#e23d3d'); } }
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const b = Math.sin(t * 0.2 + i * 2) * 2; for (let k = 0; k < 14; k++) px(s * (16 + k + i * 3) - 2, 18 + i * 4 + (k < 7 ? -k * 0.6 : (k - 10) * 2) + b * (k / 14), 4, 4, k % 3 ? d : INK); } const py = -2 + Math.sin(t * 0.08 + s) * 3; for (let k = 0; k < 18; k++) px(s * (20 + k) - 3, 8 + py - Math.sin(k / 6) * 8, 7, 7, k % 4 ? c : INK); D(s * 44, -8 + py, 13, INK); D(s * 44, -8 + py, 12, c); D(s * 41, -12 + py, 4, l); for (let k = 0; k < 14; k++) px(s * 44 - 2 + s * k * 0.3, -24 + py + k, 4, 1, INK); }
      for (let k = -30; k <= 30; k++) { const q = Math.sqrt(1 - k * k / 930) * 24; px(k, 14 - q, 1, q * 2 + 2, INK); px(k, 15 - q, 1, q * 2, c); px(k, 15 + q * 0.5, 1, q * 0.5, d); } for (let i = 0; i < 4; i++) px(-20 + i * 11, -6, 8, 3, l); px(-30, 36, 61, 4, d); eyes(10, 10);
    } else if (type === 'claw') {
      const c = flash ? '#fff' : '#e8409a', d = '#8a1f5c', l = '#3ff0d0', sw = Math.round(Math.sin(t * 0.06) * 10);
      px(-36, -42, 73, 90, INK); px(-35, -41, 71, 88, c); px(-35, -41, 5, 88, '#ff9fd0'); px(31, -41, 5, 88, d); px(-29, -28, 59, 46, INK); px(-28, -27, 57, 44, '#12304a'); for (let i = 0; i < 9; i++) { const X = -24 + (i % 5) * 12, Y = 12 - (i / 5 | 0) * 9; D(X, Y, 6, INK); D(X, Y, 5, ['#ffd23f', '#e6332a', '#2a9fd8', '#8ee36b', '#ff9a3c'][i % 5]); } px(-28, -27, 57, 2, '#fff8'); px(-24, -24, 3, 36, '#ffffff33');
      px(-33, -56, 67, 15, INK); px(-32, -55, 65, 13, '#1d1b1a'); for (let i = 0; i < 11; i++) D(-28 + i * 6, -49, 2, (i + (t >> 3)) % 3 ? '#5c3a6b' : ['#ffd23f', l, '#ff3fa4'][i % 3]);
      px(sw - 1, -72, 3, 18, INK); px(sw - 12, -76 + bob, 25, 8, INK); px(sw - 11, -75 + bob, 23, 6, '#d9dcf5'); for (const s of [-1, 0, 1]) { for (let k = 0; k < 14; k++) px(sw + s * (8 + Math.sin(k / 4) * 5) - 1, -70 + k + bob, 3, 1, INK); }
      px(-30, 22, 61, 3, d); px(-26, 28, 18, 9, INK); px(-22, 26 - 4, 3, 10, '#d9dcf5'); D(-21, 21, 4, '#e23d3d'); px(4, 28, 24, 14, INK); px(6, 30, 20, 10, '#33205f'); for (const s of [-1, 1]) { px(s * 22 - 8, 47, 17, 6, INK); px(s * 22 - 7, 47, 15, 4, '#33205f'); } eyes(-8, 13);
    } else {
      const c = flash ? '#fff' : '#f2b21d', d = '#b5740d', l = '#fff0a8';
      D(0, 22, 31, INK); D(0, 22, 30, d); D(-2, 20, 27, c); D(-12, 10, 7, l);
      px(-12, -30 + bob, 25, 26, INK); px(-11, -30 + bob, 23, 26, c); px(-11, -30 + bob, 4, 26, l); px(8, -30 + bob, 4, 26, d);
      px(-16, -36 + bob, 33, 7, INK); px(-15, -35 + bob, 31, 5, d); for (let i = 0; i < 16; i++) { px(-i * 0.8 - 1, -52 + bob + i, i * 1.6 + 3, 1, INK); if (i > 1) px(-i * 0.8, -52 + bob + i, i * 1.6 + 1, 1, c); } D(0, -55 + bob, 3, INK); D(0, -55 + bob, 2, '#e23d3d');
      for (const q of [0, 1]) for (let i = 0; i < 30; i++) { const X = -26 - i * 0.8, Y = 10 - i * 1.1 + bob * (i / 30), w = 11 - i * 0.16; px(X + q, Y + q, w - q * 2, 7 - q * 2, q ? (i > 25 ? l : c) : INK); }
      for (const q of [0, 1]) for (let i = 0; i < 26; i++) { const z = i / 25 * Math.PI; px(26 + Math.sin(z) * 16 + q, -14 + i * 1.6 + q, 7 - q * 2, 5 - q * 2, q ? c : INK); }
      px(-30, 40, 61, 4, INK); for (let i = 0; i < 9; i++) px(-26 + i * 6, 36, 3, 3, i % 2 ? '#e23d3d' : l);
      eyes(14, 11);
    }
    g.restore();
  }

  function foe(g, k, x, y, o) {
    if (k === 6) return Hero.mini(g, { x, y, ...o });
    const { t = 0, d = 1, st = 0, ch = 0, held = 0, air = 0, flat = 0 } = o, q = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); }, C = (a, b, r, c) => disc(g, a, b, r, c);
    g.save(); g.translate(Math.round(x), Math.round(y)); if (held) g.rotate(Math.sin(t * 0.5) * 0.22); if (d < 0) g.scale(-1, 1); if (flat) { g.scale(1 + flat * 0.5, 1 - flat * 0.75); }
    const st2 = Math.sin(t * 0.22), a = air || held ? -2 : Math.round(Math.max(0, st2) * 2), b = air || held ? -1 : Math.round(Math.max(0, -st2) * 2), dz = st > 0 || held;
    const eye = (ax, ay, gap) => { for (const z of [ax, ax + gap]) { if (dz) { q(z, ay, 1, 1, INK); q(z + 2, ay, 1, 1, INK); q(z + 1, ay + 1, 1, 1, INK); q(z, ay + 2, 1, 1, INK); q(z + 2, ay + 2, 1, 1, INK); } else { q(z, ay, 3, 3, '#fff'); q(z + 1, ay + 1, 2, 2, INK); } } if (!dz) { q(ax - 1, ay - 2, 3, 1, INK); q(ax + 1, ay - 1, 2, 1, INK); q(ax + gap + 1, ay - 2, 3, 1, INK); q(ax + gap, ay - 1, 2, 1, INK); } };
    if (k === 0) { q(-7, -3 - a, 6, 3, INK); q(2, -3 - b, 6, 3, INK); C(0, -10, 8, INK); C(0, -10, 7, '#a8642a'); C(-2, -12, 4, '#c98544'); for (const z of [[-5, -8], [3, -14], [-2, -15], [4, -7], [-4, -12]]) q(z[0], z[1], 2, 1, '#5f9a3a'); eye(-3, -12, 6); q(-1, -6, 6, 2, INK); q(0, -6, 1, 1, '#fff'); q(3, -6, 1, 1, '#fff'); }
    else if (k === 1) { const sq = air ? -2 : ch > 30 ? 3 : 0; q(-5, -2, 10, 2, INK); for (let i = 0; i < 3; i++) q(-4 + (i % 2), -4 - i * 1, 8, 1, i % 2 ? '#d9dcf5' : INK); C(0, -10 + sq, 6, INK); C(0, -10 + sq, 5, '#fff8e8'); q(-4, -12 + sq, 1, 5, '#e6d9b8'); q(3, -13 + sq, 1, 6, '#e6d9b8'); for (const z of [-3, 0, 3]) for (let i = 0; i < 7; i++) q(z + (z / 3) * i * 0.5, -16 + sq - i, 2, 1, i < 3 ? '#8ee36b' : '#3c9d3a'); eye(-3, -12 + sq, 5); q(-1, -7 + sq, 4, 1, INK); }
    else if (k === 2) { const w = t % 6 < 3 ? -7 : -2; for (const z of [-1, 1]) { q(z * 7 - 4, -13 + w * 0.6, 8, 5 - w * 0.2, '#ffffffcc'); q(z * 7 - 4, -13 + w * 0.6, 8, 1, INK); } C(0, -7, 7, INK); C(0, -7, 6, '#4a5a8a'); q(-5, -5, 10, 2, '#2f3c66'); q(-4, -2, 8, 1, '#2f3c66'); C(3, -9, 3, '#e23d3d'); C(-2, -9, 3, '#e23d3d'); q(3, -11, 1, 1, '#fff'); q(-2, -11, 1, 1, '#fff'); if (dz) { q(-3, -9, 3, 1, INK); q(2, -9, 3, 1, INK); } q(4, -5, 3, 2, INK); for (const z of [-3, 0, 3]) q(z, -1, 1, 3, INK); }
    else if (k === 3) { q(-7, -2 - a, 5, 2, INK); q(2, -2 - b, 5, 2, INK); for (let i = -4; i <= 4; i++) { const h = 17 - Math.abs(i) * 1.5; q(i * 2.4 - 1, -h - 2, 3, 5, INK); q(i * 2.4, -h - 1, 1, 4, '#e8f0a0'); } for (const z of [-1, 1]) for (let i = 0; i < 3; i++) { q(z * 10 - 2, -12 + i * 4, 4, 3, INK); q(z * 10 - 1, -11 + i * 4, 2, 1, '#e8f0a0'); } C(0, -8, 8, INK); C(0, -8, 7, '#8aa83a'); C(-2, -10, 4, '#b5cf5c'); for (let i = 0; i < 5; i++) q(-6 + i * 3, -4 - (i % 2) * 8, 1, 2, '#5f7a26'); eye(-3, -10, 6); q(-1, -4, 5, 2, INK); q(0, -4, 1, 1, '#fff'); q(2, -4, 1, 1, '#fff'); }
    else { const pet = k === 5, run = ch > 25, lg = run ? Math.round(Math.sin(t * 0.9) * 3) : Math.round(st2 * 1.5); for (const [z, m] of [[-9, 1], [-5, -1], [2, 1], [6, -1]]) { q(z + lg * m, -5, 4, 5, INK); q(z + 1 + lg * m, -5, 2, 4, '#e6dcc4'); } q(-11, -14, 18, 10, INK); q(-10, -13, 16, 8, '#fff8ea'); q(-10, -7, 16, 2, '#d9ccb0'); q(-13, -14, 4, 4, INK); q(-12, -13, 2, 2, '#fff8ea'); const hy = ch > 0 && ch < 26 ? 3 : run ? 2 : 0; q(3, -19 + hy, 11, 11, INK); q(4, -18 + hy, 9, 9, '#fff8ea'); q(10, -13 + hy, 4, 4, INK); q(10, -12 + hy, 3, 2, '#ffb0a0'); for (let i = 0; i < 6; i++) { q(4 - i * 0.8, -20 + hy - i, 3, 2, INK); q(4 - i * 0.8, -20 + hy - i, 2, 1, '#b58a55'); q(9 - i * 0.6, -20 + hy - i, 3, 2, INK); q(9 - i * 0.6, -20 + hy - i, 2, 1, '#d9b07a'); } if (dz) { q(8, -16 + hy, 3, 1, INK); } else { q(7, -16 + hy, 3, 3, ch && !pet ? '#e23d3d' : '#fff'); q(8, -15 + hy, 2, 2, INK); if (!pet) q(6, -18 + hy, 4, 1, INK); } if (pet) { q(-8, -16, 12, 8, INK); q(-7, -15, 10, 6, '#e23d3d'); for (let i = 0; i < 5; i++) q(-7 + i * 2, -10, 1, 2, '#ffd23f'); q(-7, -15, 10, 1, '#ffd23f'); q(-3, -13, 2, 2, '#ffd23f'); q(5, -9 + hy, 4, 3, '#ffd23f'); } q(8, -8 + hy, 3, 4, '#d9ccb0'); if (ch > 0 && ch < 26 && t % 4 < 2) { q(15, -13 + hy, 3, 2, '#fff'); q(17, -15 + hy, 2, 2, '#fff'); } }
    g.restore(); if (st > 0) for (let i = 0; i < 3; i++) { const an = t * 0.12 + i * 2.1; q(Math.round(x + Math.cos(an) * 10) - 1, Math.round(y - 24 + Math.sin(an) * 3) - 1, 4, 4, INK); q(Math.round(x + Math.cos(an) * 10), Math.round(y - 24 + Math.sin(an) * 3), 2, 2, '#ffd23f'); }
  }

  function cup(g, x, y, ht, t) {
    const q = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); }, hot = ht > 0.7;
    q(-6, -7, 12, 14, INK); q(-5, -6, 10, 12, '#fff4dc'); q(-5, -2, 10, 5, hot && (t >> 2) % 2 ? '#e23d3d' : '#29a99b'); q(-4, 5, 8, 1, '#d9c4a0'); q(-5, -6, 2, 12, '#ffffff'); q(-7, -9, 14, 3, INK); q(-6, -8, 12, 2, hot ? '#ff7a1f' : '#8a5230'); q(-2, -1, 1, 1, INK); q(2, -1, 1, 1, INK); q(-1, 1, 3, 1, INK);
    for (let i = 0; i < 3; i++) { const u = ((t * (0.5 + ht) + i * 9) % 26) / 26; g.globalAlpha = (1 - u) * (0.5 + ht * 0.5); q(-4 + i * 4 + Math.round(Math.sin(t * 0.1 + i * 2 + u * 5) * 2), -11 - Math.round(u * 13), 2, 3, hot ? '#ff9a3c' : '#fff'); } g.globalAlpha = 1;
  }
  function falafel(g, x, y, t) { disc(g, x, y, 6, INK); disc(g, x, y, 5, '#a8642a'); disc(g, x - 1, y - 1, 3, '#c98544'); g.fillStyle = '#5f9a3a'; for (const z of [[-2, 1], [2, -2], [1, 2]]) g.fillRect(x + z[0], y + z[1], 1, 1); g.fillStyle = '#ffffff88'; g.fillRect(x - 3, y - 18, 1, 9); g.fillRect(x + 2, y - 22, 1, 12); }

  const GUN = {
    soda: ['................', '....kkkkkk......', '...krrrrrrkkkk..', '..krwwwwwwrsssk.', '..krwrrrrwrsssk.', '..krwwwwwwrkkkk.', '...krrrrrrk.....', '....kkddkk......', '.....kddk.......', '.....kkkk.......'],
    chilli: ['.............kk.', '...........kkggk', '..kkkkkkkkkrrgk.', '.kddddddddrrrrk.', 'kdoooooooodrrk..', 'kdddddddddddk...', '.kkkkddkkkkk....', '....kddk........', '....kddk........', '.....kk.........'],
    peas: ['................', '.kkkkkkkkkkkkkk.', 'kggggggggggssssk', 'kgwggwgggggkkkkk', 'kggggggggggssssk', '.kkkkkgkkkkkkkk.', '....kbbk........', '...kbbk.........', '...kkk..........', '................'],
    khubz: ['.....kkkkkk.....', '...kkyyyyyykk...', '..kyysyyyysyyk..', '.kyyyyysyyyyyyk.', '.kysyyyyyyysyyk.', '.kyyyysyyyyyyyk.', '..kyyyyyysyyyk..', '...kkyyyyyykk...', '.....kkkkkk.....', '................'],
    straw: ['................', '................', '.kk..........kk.', 'krrkkkkkkkkkkwwk', 'krwrwwrrwwrrwwrk', 'krrkkkkkkkkkkwwk', '.kkbbk.......kk.', '..kbbk..........', '..kkk...........', '................'],
    gum: ['......kkkk......', '....kkppppkk....', '...kppwwppppk...', '..kppwwpppyppk..', '..kpppppppyyyk..', '..kppyypppppyk..', '..kppppyppppdk..', '...kppppppddk...', '....kkddddkk....', '......kkkk......'],
    garlic: ['...kk...........', '..kwwk..........', '..kwwkkkkkkk....', '.kwwwwkssssskk..', 'kwwswwwkkkkssk..', 'kwwswwwk..kkkk..', 'kwwswwwk........', '.kwwwwk.........', '.kkkkkk.........', '................'],
    popcorn: ['..kk.kkk.kk.....', '.kwykwywkywk....', '.kywwykwwywk....', '.krwrwrwrwrkkkk.', '.krwrwrwrwrsssk.', '.krwrwrwrwrsssk.', '..kwrwrwrwkkkkk.', '..krwrwrwrk.....', '..kkkkkkkkk.....', '................'],
    skewer: ['................', '................', '...kk.kkk.kk....', '..krrkgggkook...', 'kkkrrkgggkookkkk', 'sssrrkgggkoossss', 'kkkrrkgggkookkkk', '..krrkgggkook...', '...kk.kkk.kk....', '................'],
    loomi: ['..kkk......kkk..', '.kssskkkkkksssk.', '..kkkbbbbbbkkk..', '...kbbobbobbk...', '...kboobbbbbk...', '...kbbbbbobbk...', '...kbbobbbbdk...', '....kbbbbddk....', '.....kkkkkk.....', '................'],
    rocket: ['................', '.oo.kkkkkkkkk...', 'oyokrrwwrrwwrkk.', 'yyykrrwwrrwwrrrk', 'yyykrrwwrrwwrrrk', 'oyokrrwwrrwwrkk.', '.oo.kkkkkkkkk...', '...kbbk.........', '...kkkk.........', '................'],
    dates: ['................', '..kkkkk.........', '.kbbbbbkkkkkkk..', 'kbbobbbbksssssk.', 'kbbbbbobksssssk.', 'kbobbbbbkkkkkk..', '.kbbbbbkddk.....', '..kkkkkkddk.....', '.......kkkk.....', '................']
  };
  const GPAL = { k: INK, r: '#e23d3d', w: '#fff4dc', d: '#8f2020', s: '#b9c9d6', g: '#4caf50', o: '#ff9a3c', b: '#8a5230', y: '#f2cf8a', p: '#ff7ab8' };
  function weapon(g, id, x, y, f = 1) { g.save(); g.translate(x, y); if (f < 0) g.scale(-1, 1); GUN[id].forEach((r, yy) => [...r].forEach((c, xx) => { if (c !== '.') { g.fillStyle = GPAL[c]; g.fillRect(xx - 8, yy - 5, 1, 1); } })); g.restore(); }

  return { cup, falafel, foe, weapon, T, INK, SNACKS, HATS, ROPES, SKIN2, SKIN_NEED, WORLDS, sprite, character, tiles, hook, skyline, scene, boss, text, disc, rng };
})();
