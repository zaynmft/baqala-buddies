const Sound = (() => {
  let ac = null, muted = false, bus = null, timer = null, beat = 0, song = -1, at = 0;
  try { muted = localStorage.getItem('bbMuted') === '1'; } catch (e) {}
  const ctx = () => {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createGain(); const cmp = ac.createDynamicsCompressor(); bus.connect(cmp); cmp.connect(ac.destination);
      const cv = ac.createConvolver(), wet = ac.createGain(), L = Math.floor(ac.sampleRate * 1.3), ir = ac.createBuffer(2, L, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
      cv.buffer = ir; wet.gain.value = 0.2; bus.connect(cv); cv.connect(wet); wet.connect(cmp); bus.gain.value = muted ? 0 : 1; } catch (e) {} }
    return ac;
  };
  function tone(f, dur, type = 'square', vol = 0.05, when = 0, slide) {
    const a = ctx(); if (!a || muted || a.state !== 'running') return;
    const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 0.08, when = 0, freq = 1200) {
    const a = ctx(); if (!a || muted || a.state !== 'running') return;
    const t = a.currentTime + when, b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(bus); s.start(t);
  }
  const fx = {
    jump: () => tone(300, 0.13, 'square', 0.035, 0, 560),
    land: () => noise(0.07, 0.05, 0, 400),
    shoot: () => { tone(900, 0.1, 'triangle', 0.06, 0, 1700); noise(0.08, 0.04, 0, 3000); },
    stick: () => { noise(0.05, 0.12, 0, 900); tone(220, 0.16, 'triangle', 0.1, 0, 440); },
    friend: () => { tone(520, 0.08, 'square', 0.04); tone(780, 0.12, 'square', 0.04, 0.07); },
    clink: () => tone(2100, 0.06, 'square', 0.025, 0, 1500),
    die: () => { noise(0.35, 0.12, 0, 900); tone(420, 0.35, 'square', 0.05, 0, 70); },
    coin: () => { tone(988, 0.08, 'square', 0.05); tone(1319, 0.3, 'square', 0.05, 0.08); },
    check: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'square', 0.045, i * 0.08)),
    door: () => tone(110, 0.2, 'sawtooth', 0.03, 0, 160),
    fizz: () => { noise(0.4, 0.12, 0, 2600); tone(180, 0.35, 'triangle', 0.08, 0, 900); },
    dash: () => { noise(0.2, 0.13, 0, 700); tone(700, 0.16, 'sawtooth', 0.04, 0, 180); },
    throw: () => tone(200, 0.18, 'square', 0.05, 0, 620),
    bounce: () => tone(260, 0.2, 'sine', 0.12, 0, 760),
    melt: () => noise(0.4, 0.1, 0, 1800),
    swap: () => { tone(660, 0.06, 'triangle', 0.07); tone(990, 0.1, 'triangle', 0.07, 0.06); },
    hit: () => { noise(0.4, 0.2, 0, 250); tone(90, 0.4, 'sine', 0.2, 0, 40); },
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.05, i * 0.1)),
    stamp: () => { noise(0.12, 0.2, 0, 300); tone(90, 0.15, 'sine', 0.15); },
    print: () => noise(0.05, 0.05, 0, 2400),
    emote: () => { tone(700, 0.06, 'triangle', 0.07); tone(930, 0.08, 'triangle', 0.07, 0.05); },
    ping: () => { tone(1200, 0.09, 'sine', 0.08); tone(1600, 0.16, 'sine', 0.08, 0.1); },
    click: () => tone(500, 0.04, 'square', 0.03)
  };
  function growl(f0, f1, dur, vol = 0.2) {
    const a = ctx(); if (!a || muted || a.state !== 'running') return;
    const t = a.currentTime, g = a.createGain(), lp = a.createBiquadFilter(), sh = a.createWaveShaper(), k = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; k[i] = Math.tanh(x * 5); } sh.curve = k;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.35); lp.frequency.linearRampToValueAtTime(200, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const m of [1, 1.013, 0.5]) { const o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * m, t); o.frequency.exponentialRampToValueAtTime(f1 * m, t + dur); l.frequency.value = 23; lg.gain.value = f0 * 0.16; l.connect(lg); lg.connect(o.frequency); o.connect(sh); o.start(t); l.start(t); o.stop(t + dur); l.stop(t + dur); }
    sh.connect(lp); lp.connect(g); g.connect(bus); noise(dur, vol * 0.35, 0, 420);
  }
  const boom = (v = 1) => { noise(0.5, 0.3 * v, 0, 180); noise(0.18, 0.22 * v, 0, 1400); tone(130, 0.55, 'sine', 0.32 * v, 0, 28); };
  Object.assign(fx, {
    hit: () => { noise(0.07, 0.26, 0, 900); tone(210, 0.12, 'square', 0.1, 0, 60); tone(90, 0.16, 'sine', 0.2, 0, 40); }, impact: () => { noise(0.05, 0.34, 0, 5200); tone(64, 0.55, 'sine', 0.34, 0.04, 30); noise(0.4, 0.26, 0.04, 420); tone(1900, 0.3, 'sawtooth', 0.04, 0, 240); },
    mega: () => { noise(0.06, 0.36, 0, 6400); tone(52, 1.1, 'sine', 0.38, 0.07, 24); noise(0.9, 0.3, 0.07, 320); tone(2600, 0.5, 'sawtooth', 0.045, 0, 160); for (let i = 0; i < 7; i++) noise(0.03, 0.14, 0.1 + i * 0.045, 3600 + i * 500); },
    crackle: () => { for (let i = 0; i < 5; i++) noise(0.025, 0.2, i * 0.03, 2200 + i * 700); }, shatter: () => { noise(0.08, 0.36, 0, 5800); tone(58, 0.8, 'sine', 0.34, 0.03, 28); for (let i = 0; i < 14; i++) tone(700 + (i * 431) % 1900, 0.05, 'square', 0.035, 0.04 + i * 0.028, 300); }, swirl: () => { noise(0.22, 0.13, 0, 1500); tone(340, 0.2, 'triangle', 0.04, 0, 620); },
    suck: () => { for (let i = 0; i < 8; i++) noise(0.08, 0.03 + i * 0.016, i * 0.05, 700 + i * 420); tone(90, 0.48, 'sawtooth', 0.06, 0, 520); }, click: () => { noise(0.018, 0.2, 0, 3800); tone(1250, 0.035, 'square', 0.05, 0, 900); }, snapin: () => { noise(0.06, 0.34, 0, 4600); tone(70, 0.6, 'sine', 0.34, 0.02, 30); [988, 1319, 1976].forEach((f, i) => tone(f, 0.16, 'square', 0.045, 0.06 + i * 0.05)); },
    squash: () => { noise(0.14, 0.2, 0, 500); tone(260, 0.14, 'square', 0.07, 0, 70); tone(520, 0.12, 'square', 0.05, 0.07, 1040); }, squeak: () => { tone(700, 0.08, 'square', 0.05, 0, 1300); tone(1100, 0.08, 'square', 0.04, 0.08, 800); }, spawn: () => tone(200, 0.16, 'triangle', 0.08, 0, 500),
    bleat: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 420 : 470, 0.07, 'sawtooth', 0.05, i * 0.06, i % 2 ? 400 : 450); }, warp: () => { tone(300, 0.3, 'sine', 0.12, 0, 1400); tone(900, 0.25, 'triangle', 0.06, 0.05, 250); }, laugh: () => [880, 740, 880, 740, 660].forEach((f, i) => tone(f, 0.07, 'square', 0.045, i * 0.08)),
    flip: () => { tone(440, 0.07, 'square', 0.06); tone(660, 0.1, 'square', 0.06, 0.06); noise(0.05, 0.1, 0, 1500); }, creak: () => tone(140, 0.2, 'sawtooth', 0.04, 0, 90), wind: () => noise(1.6, 0.14, 0, 800), zap: () => { tone(1600, 0.28, 'sawtooth', 0.07, 0, 90); noise(0.25, 0.16, 0, 3200); }, charge: () => tone(200, 0.6, 'square', 0.025, 0, 1200),
    charge: (v = 0.6) => { tone(110 + v * 380, 0.16, 'sawtooth', 0.018 + v * 0.02, 0, 150 + v * 560); if (v > 0.6) noise(0.1, 0.03, 0, 900 + v * 1600); },
    ready: () => [784, 1047, 1568].forEach((f, i) => tone(f, 0.12, 'square', 0.045, i * 0.05)), slash: () => { noise(0.18, 0.2, 0, 5200); tone(1400, 0.22, 'sawtooth', 0.05, 0, 180); tone(98, 0.5, 'sawtooth', 0.09, 0.05, 60); },
    cannon: () => { noise(1.0, 0.3, 0, 900); noise(0.9, 0.2, 0.05, 3600); tone(300, 0.95, 'sawtooth', 0.1, 0, 70); tone(75, 1.0, 'sine', 0.26, 0, 42); for (let i = 0; i < 9; i++) tone(700 + i * 90, 0.06, 'triangle', 0.03, i * 0.09, 1300); },
    spray: () => { noise(0.16, 0.14, 0, 2800); tone(520, 0.12, 'triangle', 0.06, 0, 240); }, jab: () => { noise(0.05, 0.16, 0, 500); tone(160, 0.08, 'square', 0.07, 0, 60); }, whiff: () => noise(0.08, 0.09, 0, 1900),
    crush: () => { tone(120, 0.5, 'sine', 0.32, 0, 28); noise(0.45, 0.32, 0, 260); noise(0.2, 0.2, 0, 2400); }, hush: () => { tone(1200, 0.5, 'sine', 0.05, 0, 90); noise(0.35, 0.05, 0, 7000); },
    grow: () => { for (let i = 0; i < 6; i++) tone(110 + i * 45, 0.16, 'sawtooth', 0.06, i * 0.06, 160 + i * 70); tone(60, 0.6, 'sine', 0.22, 0, 120); }, shrink: () => tone(500, 0.4, 'triangle', 0.08, 0, 110), leap: () => { noise(0.25, 0.2, 0, 700); tone(140, 0.4, 'sawtooth', 0.08, 0, 720); }, drop: () => { tone(1100, 0.55, 'sawtooth', 0.06, 0, 120); noise(0.5, 0.12, 0, 1500); },
    alarm: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 830, 0.16, 'square', 0.05, i * 0.17); growl(70, 1.1, 0.12); }, tick3: () => tone(880, 0.07, 'square', 0.05), chaosOn: () => { tone(160, 0.5, 'sawtooth', 0.09, 0, 900); noise(0.4, 0.18, 0, 1500); [392, 523, 622].forEach((f, i) => tone(f, 0.16, 'square', 0.045, 0.1 + i * 0.07)); }, chaosOff: () => [622, 523, 392].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, i * 0.08)),
    boing: () => tone(180, 0.22, 'sine', 0.16, 0, 620), gallop: () => { noise(0.04, 0.08, 0, 300); noise(0.04, 0.06, 0.07, 260); }, sip: () => { tone(600, 0.08, 'triangle', 0.08, 0, 900); tone(900, 0.1, 'triangle', 0.07, 0.07, 1200); }, smash: () => { noise(0.25, 0.2, 0, 3400); tone(1800, 0.1, 'square', 0.04, 0, 600); noise(0.3, 0.1, 0.08, 500); }, whistle: () => { tone(1900, 0.12, 'square', 0.04); tone(2100, 0.3, 'square', 0.045, 0.13, 1700); },
    rewind: () => { for (let i = 0; i < 9; i++) tone(500 + i * 130, 0.05, 'square', 0.03, i * 0.045, 900 + i * 160); noise(0.45, 0.08, 0, 4200); }, slow: () => { tone(220, 1.3, 'sawtooth', 0.06, 0, 45); tone(110, 1.5, 'sine', 0.14, 0, 34); }, punch: () => { tone(90, 0.5, 'sine', 0.22, 0, 32); noise(0.2, 0.2, 0, 900); [330, 277, 233, 196].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, 0.25 + i * 0.2)); },
    roar: () => growl(120, 48, 1.7, 0.3), growl: () => growl(90, 60, 0.55, 0.14), boom: () => boom(1), smallboom: () => boom(0.45),
    riser: () => { tone(60, 2.2, 'sawtooth', 0.05, 0, 480); noise(2.2, 0.05, 0, 700); }, drum: () => { tone(90, 0.3, 'sine', 0.3, 0, 40); noise(0.08, 0.14, 0, 200); },
    sting: () => [[0, 110], [0, 165], [0, 220], [0.16, 104], [0.16, 156], [0.16, 208]].forEach(q => tone(q[1], 0.9, 'sawtooth', 0.06, q[0])),
    hurt: () => { noise(0.16, 0.16, 0, 700); tone(330, 0.25, 'square', 0.07, 0, 110); }, dink: () => { tone(340 + Math.random() * 120, 0.05, 'triangle', 0.07, 0, 180); noise(0.03, 0.05, 0, 1600); },
    weak: () => { tone(880, 0.09, 'square', 0.06, 0, 1400); noise(0.08, 0.1, 0, 2600); }, team: () => { boom(0.9); [523, 784, 1047, 1568].forEach((f, i) => tone(f, 0.28, 'square', 0.06, i * 0.05)); },
    open: () => [659, 831, 988].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.06)), topple: () => { tone(500, 0.7, 'square', 0.06, 0, 60); setTimeout(() => boom(1.2), 450); }, strain: () => tone(70 + Math.random() * 30, 0.12, 'sawtooth', 0.04),
    slam: () => boom(0.8), warn: () => { tone(740, 0.12, 'square', 0.05); tone(740, 0.12, 'square', 0.05, 0.18); }, drop: () => noise(0.2, 0.07, 0, 2000), lob: () => tone(180, 0.25, 'triangle', 0.12, 0, 520), flood: () => { noise(1.2, 0.2, 0, 380); tone(50, 1.2, 'sine', 0.2, 0, 80); }, bell: () => { for (const f of [523, 1318, 2093]) tone(f, 1.2, 'sine', 0.07); },
    soda: () => { noise(0.06, 0.06, 0, 3200); tone(620, 0.06, 'triangle', 0.05, 0, 340); }, chilli: () => { noise(0.16, 0.13, 0, 350); tone(150, 0.2, 'square', 0.07, 0, 60); }, peas: () => { noise(0.2, 0.22, 0, 900); tone(110, 0.14, 'square', 0.08, 0, 50); },
    khubz: () => [0, 0.08, 0.16].forEach(w => tone(420, 0.07, 'triangle', 0.07, w, 640)), straw: () => { tone(1800, 0.2, 'sawtooth', 0.06, 0, 200); noise(0.1, 0.16, 0, 2400); }, gum: () => tone(240, 0.16, 'sine', 0.14, 0, 620), garlic: () => noise(0.07, 0.05, 0, 1500), popcorn: () => [0, 0.05].forEach(w => tone(900 + Math.random() * 500, 0.04, 'square', 0.05, w, 300)),
    skewer: () => { noise(0.12, 0.16, 0, 4200); tone(1300, 0.1, 'sawtooth', 0.04, 0, 500); }, loomi: () => tone(300, 0.2, 'sawtooth', 0.035, 0, 420), rocket: () => { noise(0.45, 0.12, 0, 1900); tone(200, 0.45, 'sawtooth', 0.04, 0, 900); }, dates: () => [0, 0.065, 0.13].forEach(w => { noise(0.05, 0.1, w, 1100); tone(260, 0.06, 'square', 0.05, w, 130); }), equip: () => { noise(0.05, 0.12, 0, 2800); tone(330, 0.08, 'square', 0.05, 0.06); tone(494, 0.12, 'square', 0.05, 0.12); }
  });
  const SONGS = [
    { bpm: 104, lead: [76, 0, 79, 0, 83, 0, 81, 79, 76, 0, 74, 0, 71, 0, 0, 0, 72, 0, 76, 0, 79, 0, 78, 76, 74, 0, 71, 0, 67, 0, 0, 0], bass: [40, 47, 45, 43], type: 'triangle' },
    { bpm: 122, lead: [62, 0, 63, 66, 67, 0, 66, 63, 62, 0, 62, 63, 66, 0, 0, 0, 69, 0, 67, 66, 67, 0, 66, 63, 62, 63, 66, 63, 62, 0, 0, 0], bass: [38, 38, 43, 38], type: 'square' },
    { bpm: 158, boss: 1, lead: [62, 0, 62, 65, 62, 0, 68, 67, 62, 0, 62, 65, 70, 69, 65, 0, 61, 0, 61, 65, 61, 0, 68, 67, 60, 63, 67, 72, 70, 67, 63, 61], bass: [26, 26, 25, 24], type: 'sawtooth' },
    { bpm: 112, perc: 1, lead: [67, 0, 69, 71, 0, 74, 0, 71, 69, 0, 67, 0, 64, 0, 0, 0, 65, 0, 67, 69, 0, 72, 0, 69, 67, 0, 64, 0, 62, 0, 0, 0], bass: [43, 43, 41, 38], type: 'triangle' },
    { bpm: 98, perc: 1, lead: [74, 0, 0, 77, 76, 0, 74, 0, 72, 0, 69, 0, 0, 0, 72, 0, 70, 0, 0, 74, 72, 0, 70, 0, 69, 0, 65, 0, 0, 0, 0, 0], bass: [38, 45, 46, 41], type: 'triangle' },
    { bpm: 126, perc: 2, lead: [64, 65, 68, 0, 69, 68, 65, 0, 64, 0, 65, 64, 62, 0, 0, 0, 71, 0, 69, 68, 69, 0, 68, 65, 64, 65, 68, 65, 64, 0, 0, 0], bass: [40, 40, 41, 40], type: 'square' },
    { bpm: 132, perc: 3, lead: [69, 0, 72, 0, 76, 0, 72, 79, 0, 76, 0, 72, 74, 0, 71, 0, 65, 0, 69, 0, 72, 0, 69, 76, 0, 74, 0, 71, 67, 0, 0, 0], bass: [33, 33, 29, 31], type: 'square' }
  ];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function music(i) {
    if (i === song) return;
    song = i; clearInterval(timer); beat = 0;
    if (i < 0) return;
    at = 0;
    timer = setInterval(() => {
      const a = ac; if (!a || muted || a.state !== 'running' || document.hidden) { at = 0; return; }
      const S = SONGS[song], st = 60 / S.bpm / 2;
      if (at < a.currentTime) at = a.currentTime + 0.05;
      while (at < a.currentTime + 0.3) {
        const w = at - a.currentTime, k = beat % S.lead.length, b = S.bass[Math.floor(beat / 8) % S.bass.length];
        if (S.lead[k]) tone(hz(S.lead[k]), st * 1.7, S.type, S.boss ? 0.016 : S.type === 'square' ? 0.011 : 0.028, w);
        if (S.boss) { tone(hz(b + (beat % 2 ? 12 : 0)), st * 0.9, 'sawtooth', 0.04, w); if (beat % 4 === 0) { tone(120, 0.16, 'sine', 0.2, w, 40); } if (beat % 8 === 4) noise(0.1, 0.07, w, 1800); if (beat % 2) noise(0.03, 0.02, w, 7000); } else if (beat % 4 === 0) tone(hz(b), st * 2.2, 'triangle', 0.045, w);
        if (song === 1 && [0, 3, 6].includes(beat % 8)) noise(0.06, beat % 8 === 3 ? 0.02 : 0.035, w, beat % 8 === 3 ? 900 : 220);
        else if (song === 0 && beat % 8 === 4) noise(0.04, 0.012, w, 5000);
        if (S.perc === 1 && beat % 4 === 2) noise(0.04, 0.016, w, 4200); if (S.perc === 2 && [0, 3, 4, 6].includes(beat % 8)) noise(0.06, beat % 8 === 4 ? 0.02 : 0.035, w, beat % 8 === 4 ? 1000 : 200); if (S.perc === 3) { if (beat % 4 === 0) tone(110, 0.12, 'sine', 0.1, w, 45); if (beat % 2) noise(0.03, 0.014, w, 7000); tone(hz(b + 12 * (beat % 2)), st * 0.7, 'square', 0.009, w); }
        beat++; at += st;
      }
    }, 100);
  }
  return {
    play(n, v) { if (fx[n]) fx[n](v); }, music,
    speak(text) {
      growl(150, 70, 0.45, 0.16); if (muted || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      try { const v = speechSynthesis.getVoices().filter(q => /^ar/i.test(q.lang)); if (!v.length) return; const u = new SpeechSynthesisUtterance(text); u.voice = v.find(q => /male|hamdan|hamed|shakir|maged|majed|naayf|fahed/i.test(q.name) && !/female/i.test(q.name)) || v[0]; u.lang = u.voice.lang; u.pitch = 0.2; u.rate = 1.15; u.volume = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
    },
    toggle() { muted = !muted; if (muted && window.speechSynthesis) speechSynthesis.cancel(); if (bus) bus.gain.value = muted ? 0 : 1; try { localStorage.setItem('bbMuted', muted ? '1' : '0'); } catch (e) {} return muted; },
    get muted() { return muted; },
    unlock() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} const a = ctx(); if (a && a.state !== 'running') a.resume(); }
  };
})();
