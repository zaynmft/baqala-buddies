const Hero = (() => {
  const INK = '#1d1726', Z = 8, PADX = 6, PADY = 4, cache = {}, TAU = Math.PI * 2;
  const round = (c, x, y, w, h, r) => { const q = Array.isArray(r) ? r : [r, r, r, r]; c.moveTo(x + q[0], y); c.lineTo(x + w - q[1], y); c.quadraticCurveTo(x + w, y, x + w, y + q[1]); c.lineTo(x + w, y + h - q[2]); c.quadraticCurveTo(x + w, y + h, x + w - q[2], y + h); c.lineTo(x + q[3], y + h); c.quadraticCurveTo(x, y + h, x, y + h - q[3]); c.lineTo(x, y + q[0]); c.quadraticCurveTo(x, y, x + q[0], y); c.closePath(); };
  const grad = (c, x0, y0, x1, y1, stops) => { const q = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([a, b]) => q.addColorStop(a, b)); return q; };
  const oval = (c, x, y, a, b, f, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } };
  const tone = (c, x0, x1, dark, mid, light) => grad(c, x0, 0, x1, 0, [[0, dark], [0.1, mid], [0.22, light], [0.34, mid], [0.72, mid], [0.92, dark], [1, dark]]);
  const silver = (c, x0, x1) => grad(c, x0, 0, x1, 0, [[0, '#79828f'], [0.15, '#c9d1da'], [0.28, '#ffffff'], [0.45, '#b4bdc8'], [0.7, '#e6ebf0'], [0.9, '#8d97a5'], [1, '#6b7480']]);
  const ink = (c, w = 0.9) => { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); };

  function chai(c, sl, t) {
    const v = Math.max(-1, Math.min(1, sl)), a = Math.abs(v), d = Math.sign(v);
    c.save(); c.beginPath(); c.ellipse(12, 3.1, 8.5, 2.7, 0, 0, TAU); if (a > 0.45) c.rect(d > 0 ? 12 : 0, -4, 12, 7.1); c.clip();
    oval(c, 12, 3.1, 8.5, 2.7, '#d9cbb6'); oval(c, 12, 2.9, 8.5, 2.7, '#f6f0e6');
    c.translate(12, 3.75); c.rotate(v * -0.2); const top = (z, f) => { c.beginPath(); c.ellipse(v * 0.9, 0, 8.3 - z, 2.35 - z * 0.5, 0, 0, TAU); c.fillStyle = f; c.fill(); };
    if (a > 0.45) { const h = (a - 0.45) * 5.4; c.beginPath(); c.moveTo(d * 3.4, 0.4); c.bezierCurveTo(d * 5.2, -0.6, d * 5.8, -2 - h, d * 8, -1.7 - h); c.bezierCurveTo(d * 9.8, -1.2 - h, d * 9.4, 0.6, d * 8.4, 1.2); c.closePath(); ink(c, 1.1); c.fillStyle = '#b8693a'; c.fill(); oval(c, d * 7.4, -0.8 - h * 0.7, 0.9, 0.5, '#f0c592'); }
    top(0, '#e3ae76'); top(0.7, '#b8693a'); c.beginPath(); c.ellipse(v * 0.9 - 1.4, -0.35, 4.6, 1, 0.1, 0, TAU); c.fillStyle = '#cd8350'; c.fill();
    for (let k = 0; k < 7; k++) { const q = k * 0.9 + Math.sin(t * 0.03 + k) * 0.12, r = k % 3 ? 0.28 : 0.45; oval(c, v * 0.9 + Math.cos(q) * 6.7, Math.sin(q) * 1.5, r, r * 0.7, '#f6d3a4'); }
    c.restore();
  }
  function drip(c, q) {
    if (q.s) { const z = Math.min(1, q.s / 4), o = Math.min(1, q.l / 18); c.globalAlpha = o * 0.9; oval(c, q.x, q.y, q.r * (1 + z * 1.3), q.r * 0.5, '#6e3717'); oval(c, q.x - q.r * 0.3, q.y - 0.3, q.r * (0.5 + z * 0.8), q.r * 0.26, '#cd8350'); c.globalAlpha = 1; return; }
    const v = Math.hypot(q.vx, q.vy), n = 1 + Math.min(0.7, v * 0.16); c.save(); c.translate(q.x, q.y); c.rotate(Math.atan2(q.vy, q.vx)); for (const [w, f] of [[0.7, INK], [0, '#b8693a']]) { c.beginPath(); c.moveTo(-q.r * n * 1.7 - w, 0); c.quadraticCurveTo(-q.r * 0.4, -q.r - w, q.r * 0.3, -q.r - w); c.arc(q.r * 0.3, 0, q.r + w, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(-q.r * 0.4, q.r + w, -q.r * n * 1.7 - w, 0); c.fillStyle = f; c.fill(); } oval(c, q.r * 0.3, -q.r * 0.3, q.r * 0.4, q.r * 0.28, '#f0c592'); c.restore();
  }

  const BODY = [
    c => {
      const cup = () => { c.beginPath(); c.moveTo(2.7, 3.4); c.lineTo(5.3, 23.6); c.bezierCurveTo(6, 26.4, 18, 26.4, 18.7, 23.6); c.lineTo(21.3, 3.4); c.closePath(); };
      cup(); ink(c, 1.8); oval(c, 12, 3.1, 10.2, 4, INK);
      cup(); c.fillStyle = tone(c, 3, 21, '#b9b4ac', '#f2efe9', '#ffffff'); c.fill(); c.save(); cup(); c.clip();
      const band = () => { c.beginPath(); c.moveTo(1, 2); c.lineTo(23, 2); c.lineTo(23, 21); c.quadraticCurveTo(12, 25.6, 1, 21); c.closePath(); };
      band(); c.fillStyle = tone(c, 3, 21, '#8a5f35', '#c4935c', '#dcb27c'); c.fill(); c.save(); band(); c.clip();
      for (let k = 0; k < 13; k++) { const y = 4.2 + k * 1.5; c.lineWidth = 0.62; c.strokeStyle = '#6e4723'; c.beginPath(); c.moveTo(1, y); c.quadraticCurveTo(12, y + 4.9, 23, y); c.stroke(); c.lineWidth = 0.28; c.strokeStyle = '#efcf9f'; c.beginPath(); c.moveTo(1, y + 0.5); c.quadraticCurveTo(12, y + 5.4, 23, y + 0.5); c.stroke(); }
      const q = c.createRadialGradient(12, 14.6, 3, 12, 14.6, 7.4); q.addColorStop(0, '#d3a36b'); q.addColorStop(0.55, '#d3a36bdd'); q.addColorStop(1, '#d3a36b00'); c.save(); c.translate(0, 4.4); c.scale(1, 0.7); c.fillStyle = q; c.fillRect(0, 2, 24, 26); c.restore(); c.restore();
      c.lineWidth = 0.5; c.strokeStyle = '#5a3818'; c.beginPath(); c.moveTo(1, 21); c.quadraticCurveTo(12, 25.6, 23, 21); c.stroke();
      c.fillStyle = grad(c, 3, 0, 21, 0, [[0, '#2a140066'], [0.16, '#0000'], [0.76, '#0000'], [1, '#2a140077']]); c.fillRect(2, 2, 20, 25); c.fillStyle = '#ffffff44'; c.beginPath(); c.moveTo(4.5, 6.4); c.lineTo(5.6, 6.8); c.lineTo(7.5, 22.6); c.lineTo(6.5, 22.2); c.closePath(); c.fill(); c.restore();
      oval(c, 12, 3.1, 9.5, 3.4, '#ffffff'); c.lineWidth = 0.35; c.strokeStyle = '#c9c3b8'; c.beginPath(); c.ellipse(12, 3.1, 9.4, 3.3, 0, 0.15, Math.PI - 0.15); c.stroke(); chai(c, 0, 0);
    },
    c => {
      c.save(); c.beginPath(); c.moveTo(4.4, 14); c.lineTo(4.4, 1.6); c.quadraticCurveTo(4.4, 0.6, 5.4, 0.6); c.lineTo(13.4, 0.6); c.quadraticCurveTo(13.2, 2.4, 14.9, 2.6); c.quadraticCurveTo(15, 4.3, 16.8, 4.2); c.quadraticCurveTo(17.4, 5.8, 19.6, 5.2); c.lineTo(19.6, 14); c.closePath(); ink(c, 1.8); c.fillStyle = '#4b2413'; c.fill(); c.clip();
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const x = 4.8 + a * 5, y = 1 + b * 4.5; c.fillStyle = '#8f5029'; c.fillRect(x, y, 4.5, 4); c.fillStyle = '#c07a45'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4.5, y); c.lineTo(x + 3.7, y + 0.8); c.lineTo(x + 0.8, y + 0.8); c.lineTo(x + 0.8, y + 3.2); c.lineTo(x, y + 4); c.fill(); c.fillStyle = '#5d2f17'; c.beginPath(); c.moveTo(x + 4.5, y); c.lineTo(x + 4.5, y + 4); c.lineTo(x, y + 4); c.lineTo(x + 0.8, y + 3.2); c.lineTo(x + 3.7, y + 3.2); c.lineTo(x + 3.7, y + 0.8); c.fill(); c.fillStyle = '#ffffff44'; c.fillRect(x + 1.1, y + 1.1, 1.3, 0.4); }
      c.restore();
      const foil = () => { c.beginPath(); c.moveTo(3.2, 11.4); [[4.8, 9.4], [6.3, 11.2], [8.2, 8.8], [10, 11], [12.2, 9.2], [14, 11.2], [16.2, 8.6], [17.8, 11], [19.6, 9.2], [20.8, 11.4]].forEach(q => c.lineTo(q[0], q[1])); c.lineTo(20.8, 14.4); c.lineTo(3.2, 14.4); c.closePath(); };
      foil(); ink(c, 1.6); foil(); c.fillStyle = silver(c, 3, 21); c.fill(); c.lineWidth = 0.25; c.strokeStyle = '#8892a0'; for (const x of [6.3, 10, 14, 17.8]) { c.beginPath(); c.moveTo(x, 11.2); c.lineTo(x + 0.8, 14); c.stroke(); }
      const wrap = () => { c.beginPath(); round(c, 3.2, 12.8, 17.6, 12.8, [0.5, 0.5, 1.2, 1.2]); };
      wrap(); ink(c, 1.8); wrap(); c.fillStyle = tone(c, 3.2, 20.8, '#0c5c58', '#19a598', '#7be6d4'); c.fill(); c.save(); wrap(); c.clip();
      c.fillStyle = '#ffe9c4'; c.fillRect(3, 13.6, 18, 0.6); c.fillRect(3, 24.2, 18, 0.5); c.fillStyle = '#f08a5a'; c.fillRect(3, 14.2, 18, 0.35);
      c.globalAlpha = 0.35; c.fillStyle = '#0c5c58'; for (let k = -4; k < 12; k++) { c.beginPath(); c.moveTo(k * 2.6, 26); c.lineTo(k * 2.6 + 1, 26); c.lineTo(k * 2.6 + 5, 14.8); c.lineTo(k * 2.6 + 4, 14.8); c.fill(); } c.globalAlpha = 1;
      oval(c, 16.9, 23, 2.6, 1.35, '#8a4a22', -0.5); oval(c, 16.5, 22.7, 1.7, 0.6, '#d08a4a', -0.5); oval(c, 6.6, 23.2, 1.5, 0.9, '#6b3517', 0.5); oval(c, 6.4, 23, 0.8, 0.35, '#b5703c', 0.5);
      c.fillStyle = '#ffffff55'; c.fillRect(4.6, 13, 1.2, 12); c.restore();
    },
    c => {
      const glass = () => { c.beginPath(); c.moveTo(8.8, 3); c.lineTo(15.2, 3); c.lineTo(15.2, 5.6); c.bezierCurveTo(15.4, 8, 20, 8.2, 20, 12.4); c.lineTo(20, 23.6); c.quadraticCurveTo(20, 25.8, 17.8, 25.8); c.lineTo(6.2, 25.8); c.quadraticCurveTo(4, 25.8, 4, 23.6); c.lineTo(4, 12.4); c.bezierCurveTo(4, 8.2, 8.6, 8, 8.8, 5.6); c.closePath(); };
      glass(); ink(c, 1.8); glass(); c.fillStyle = tone(c, 4, 20, '#4a1f06', '#a8560f', '#f0a83a'); c.fill(); c.save(); glass(); c.clip();
      c.fillStyle = grad(c, 0, 6, 0, 26, [[0, '#ffc85a55'], [0.5, '#ffb03a33'], [1, '#2a0f0288']]); c.fillRect(4, 7.4, 16, 19); c.fillStyle = '#ffd98a99'; c.fillRect(4, 7.2, 16, 0.5);
      for (const [x, y] of [[10.4, 9], [13.4, 10.4], [12, 8.2], [14.8, 9.4], [9, 10.8]]) oval(c, x, y, 0.4, 0.4, '#ffe9b0');
      c.fillStyle = '#fff6cf'; c.fillRect(3, 12, 18, 11.6); c.fillStyle = '#ffce2e'; c.fillRect(3, 12, 18, 0.9); c.fillRect(3, 22.6, 18, 1);
      c.save(); c.beginPath(); c.rect(3, 12.9, 18, 9.7); c.clip(); c.fillStyle = '#ffe27a'; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(16.6, 23); c.arc(16.6, 23, 14, Math.PI + k * 0.36, Math.PI + k * 0.36 + 0.18); c.fill(); }
      oval(c, 16.6, 23, 4.3, 4.3, '#ff8a1f'); oval(c, 16.6, 23, 3.6, 3.6, '#fff0c9'); for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(16.6, 23); c.arc(16.6, 23, 3.1, Math.PI + k * 0.4 + 0.07, Math.PI + k * 0.4 + 0.36); c.fillStyle = '#ffb02e'; c.fill(); } c.restore();
      c.fillStyle = grad(c, 4, 0, 20, 0, [[0, '#3a1402aa'], [0.14, '#0000'], [0.8, '#0000'], [1, '#3a1402aa']]); c.fillRect(4, 3, 16, 24);
      c.fillStyle = '#ffffff77'; c.beginPath(); c.moveTo(6, 25); c.lineTo(6, 12.4); c.quadraticCurveTo(6.4, 9.6, 9, 8); c.lineTo(9.6, 8.6); c.quadraticCurveTo(7.4, 10.4, 7.2, 12.8); c.lineTo(7.2, 25); c.fill(); c.restore();
      const cap = () => { c.beginPath(); c.moveTo(8.6, 0.6); c.quadraticCurveTo(12, -0.2, 15.4, 0.6); c.lineTo(16.6, 3.2); for (let k = 0; k < 6; k++) c.quadraticCurveTo(15.83 - k * 1.53, 4.4, 15.07 - k * 1.53, 3.3); c.lineTo(7.4, 3.2); c.closePath(); };
      cap(); ink(c, 1.6); cap(); c.fillStyle = grad(c, 7, 0, 17, 0, [[0, '#123c86'], [0.25, '#7fb4ff'], [0.4, '#2f6fd8'], [1, '#123c86']]); c.fill();
    },
    c => {
      const sack = () => { c.beginPath(); c.moveTo(3.4, 1); for (let k = 0; k < 9; k++) { c.lineTo(4.35 + k * 1.91, k % 2 ? 1 : 0.1); } c.lineTo(20.6, 1); c.lineTo(20.4, 3.2); c.bezierCurveTo(22.9, 7, 22.9, 19, 20.6, 23); c.lineTo(20.8, 25); for (let k = 8; k >= 0; k--) c.lineTo(4.35 + k * 1.91, k % 2 ? 25 : 25.9); c.lineTo(3.2, 25); c.lineTo(3.4, 23); c.bezierCurveTo(1.1, 19, 1.1, 7, 3.6, 3.2); c.closePath(); };
      sack(); ink(c, 1.8); sack(); c.fillStyle = tone(c, 1.6, 22.4, '#0f4f86', '#2b9be0', '#a6e2ff'); c.fill(); c.save(); sack(); c.clip();
      c.fillStyle = '#ffffff30'; for (const [a, b] of [[2, 6], [16, 18]]) { c.beginPath(); c.moveTo(a, 3); c.lineTo(b, 3); c.lineTo(b - 4, 23); c.lineTo(a - 4.6, 23); c.fill(); }
      oval(c, 12, 11, 7.8, 6.6, '#fff5d6'); c.lineWidth = 0.5; c.strokeStyle = '#ff8a3c'; c.stroke();
      c.save(); c.translate(6.6, 20.2); c.rotate(0.5); c.beginPath(); c.moveTo(-1.5, -3); c.quadraticCurveTo(0, -3.8, 1.5, -3); c.lineTo(0.2, 3.6); c.closePath(); c.fillStyle = grad(c, -1.5, 0, 1.5, 0, [[0, '#ffb35e'], [1, '#f06a12']]); c.fill(); c.strokeStyle = '#c24e08'; c.lineWidth = 0.25; for (const y of [-1.8, -0.3, 1.2]) { c.beginPath(); c.moveTo(-0.9, y); c.lineTo(0.3, y + 0.2); c.stroke(); } for (const r of [-0.6, 0, 0.6]) { c.save(); c.translate(0, -3.2); c.rotate(r); oval(c, 0, -1.2, 0.45, 1.4, '#4fbf54'); c.restore(); } c.restore();
      oval(c, 17.4, 20.4, 2.5, 2.4, '#8f1f5e'); oval(c, 17.4, 20.4, 1.8, 1.7, '#c93a86'); oval(c, 17.4, 20.4, 1.1, 1, '#8f1f5e'); oval(c, 17.4, 20.4, 0.5, 0.5, '#e878b4');
      for (const [x, y, r] of [[10.6, 21.4, -0.3], [13.4, 20.6, 0.4], [12.2, 22.4, 0]]) { c.save(); c.translate(x, y); c.rotate(r); oval(c, 0, 0, 2.3, 1.35, '#c9821e'); oval(c, -0.1, -0.2, 2, 1.1, '#ffd25a'); c.strokeStyle = '#e0a02e'; c.lineWidth = 0.3; for (const q of [-0.9, 0, 0.9]) { c.beginPath(); c.moveTo(q - 0.2, -1); c.quadraticCurveTo(q + 0.4, 0, q - 0.2, 0.7); c.stroke(); } c.restore(); }
      c.fillStyle = grad(c, 1, 0, 23, 0, [[0, '#08305588'], [0.12, '#0000'], [0.82, '#0000'], [1, '#08305599']]); c.fillRect(1, 0, 22, 26);
      c.fillStyle = silver(c, 3, 21); c.fillRect(3, 0, 18, 2.4); c.fillRect(3, 23.4, 18, 3); c.fillStyle = '#6b748055'; for (let x = 3.4; x < 21; x += 0.95) { c.fillRect(x, 0.6, 0.35, 1.8); c.fillRect(x, 23.6, 0.35, 1.8); }
      c.fillStyle = '#ffffff66'; c.beginPath(); c.moveTo(3.6, 5); c.quadraticCurveTo(2.5, 12, 3.7, 19); c.lineTo(4.6, 19); c.quadraticCurveTo(3.6, 12, 4.7, 5); c.fill(); c.restore();
    }
  ];
  const EYE = [[12, 13], [12, 17.6], [12, 16], [12, 10.4]];
  function body(k) {
    if (cache[k]) return cache[k];
    const v = document.createElement('canvas'); v.width = (24 + PADX * 2) * Z; v.height = (26 + PADY * 2) * Z; const c = v.getContext('2d'); c.scale(Z, Z); c.translate(PADX, PADY); BODY[k](c); return (cache[k] = v);
  }
  function face(c, k, mood, blink, x, y, z = 1) {
    c.save(); c.translate(x, y); c.scale(z, z); const eyes = f => { f(-3.1); f(3.1); };
    oval(c, -5.2, 2.6, 1.1, 0.7, '#ff7a9a99'); oval(c, 5.2, 2.6, 1.1, 0.7, '#ff7a9a99'); c.lineCap = 'round'; c.strokeStyle = INK; c.fillStyle = INK;
    const halo = k === 0 || k === 1; if (halo) { c.lineWidth = 0.7; eyes(q => { c.beginPath(); c.ellipse(q, 0, 1.7, 2.1, 0, 0, TAU); c.fillStyle = '#fff4e6'; c.fill(); }); c.fillStyle = INK; }
    const smile = (a, b, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, a, b, 0.25, Math.PI - 0.25); c.stroke(); };
    if (mood === 'happy') { c.lineWidth = 0.95; eyes(q => { c.beginPath(); c.arc(q, 0.8, 1.35, Math.PI, 0); c.stroke(); }); c.beginPath(); c.arc(0, 2.3, 1.9, 0, Math.PI); c.closePath(); c.fillStyle = '#7a1626'; c.fill(); c.lineWidth = 0.5; c.stroke(); oval(c, 0, 3.6, 1, 0.55, '#ff7a8c'); }
    else if (mood === 'scared') { eyes(q => { oval(c, q, 0, 1.75, 2.1, '#fff'); c.lineWidth = 0.5; c.strokeStyle = INK; c.stroke(); oval(c, q, 0.2, 0.55, 0.65, INK); }); oval(c, 0, 3.6, 0.95, 1.25, '#7a1626'); c.lineWidth = 0.45; c.stroke(); }
    else if (mood === 'effort' || mood === 'rage') { eyes(q => { oval(c, q, 0.4, 1.1, 1.2, INK); oval(c, q - 0.3, 0, 0.35, 0.35, mood === 'rage' ? '#ffe14d' : '#fff'); }); c.lineWidth = 1.05; c.strokeStyle = INK; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 5, -2.5); c.lineTo(d * 1.4, -0.9); c.stroke(); } c.beginPath(); round(c, -1.9, 2.4, 3.8, 1.9, 0.5); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 0.5; c.stroke(); c.lineWidth = 0.3; for (const q of [-0.8, 0.4]) { c.beginPath(); c.moveTo(q, 2.4); c.lineTo(q, 4.3); c.stroke(); } }
    else { if (blink) { c.lineWidth = 0.8; eyes(q => { c.beginPath(); c.moveTo(q - 1.1, 0.3); c.lineTo(q + 1.1, 0.3); c.stroke(); }); } else eyes(q => { oval(c, q, 0, 1.15, 1.6, INK); oval(c, q - 0.35, -0.6, 0.42, 0.5, '#fff'); oval(c, q + 0.4, 0.6, 0.2, 0.22, '#fff'); }); c.strokeStyle = INK; smile(1.9, 1.5, 0.65); }
    c.restore();
  }
  function steam(c, t) { for (let k = 0; k < 3; k++) { c.beginPath(); const u = (t * 0.016 + k / 3) % 1, X = 8 + k * 4; for (let q = 0; q <= 8; q++) { const Y = 0 - u * 9 - q * 0.95, V = X + Math.sin(q * 0.75 + t * 0.07 + k * 2) * 1.5; q ? c.lineTo(V, Y) : c.moveTo(V, Y); } c.lineWidth = 1.5; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.globalAlpha = Math.sin(u * Math.PI) * 0.5; c.stroke(); } c.globalAlpha = 1; }
  function limb(c, pts, w, f, lo) { for (const [z, q] of [[w + 1.8, INK], [w, lo], [w * 0.62, f]]) { c.lineWidth = z; c.strokeStyle = q; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] - (z === w * 0.62 ? w * 0.12 : 0)) : c.moveTo(p[0], p[1] - (z === w * 0.62 ? w * 0.12 : 0))); c.stroke(); } }
  function arm(c, pts, HI, LO, z = 1) {
    const [a, b, d] = pts, seg = (p, q, w1, u) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]) / 2 + u, w1, Math.atan2(q[1] - p[1], q[0] - p[0])], U = seg(a, b, 5.9 * z, 3.4), W = seg(b, d, 4.5 * z, 2.6);
    for (const q of [U, W]) oval(c, q[0], q[1], q[2] + 0.95, q[3] + 0.95, INK, q[4]); oval(c, a[0], a[1], 6.4 * z, 6.2 * z, INK);
    for (const q of [W, U]) { oval(c, q[0], q[1], q[2], q[3], LO, q[4]); oval(c, q[0] - 0.4, q[1] - 0.9, q[2] * 0.88, q[3] * 0.76, HI, q[4]); }
    oval(c, a[0], a[1], 5.5 * z, 5.3 * z, LO); oval(c, a[0] - 0.4, a[1] - 0.7, 4.8 * z, 4.4 * z, HI); oval(c, a[0] - 1.2, a[1] - 2.2, 2 * z, 1.2 * z, '#ffe0a0');
    oval(c, U[0], U[1] - 2.4, 3 * z, 1.5 * z, '#ffd98a', U[4]); c.lineWidth = 0.6; c.strokeStyle = LO; c.beginPath(); c.moveTo(U[0] - 2, U[1] + 2); c.quadraticCurveTo(U[0] + 0.5, U[1] + 0.4, U[0] + 2.4, U[1] + 2.2); c.stroke();
  }
  function fist(c, x, y, r, f = '#f2a02e', lo = '#b5600f') { oval(c, x, y, r + 0.9, r + 0.7, INK); oval(c, x, y, r, r * 0.95, lo); oval(c, x - r * 0.12, y - r * 0.16, r * 0.82, r * 0.74, f); c.lineWidth = Math.max(0.35, r * 0.12); c.strokeStyle = lo; for (const q of [-0.35, 0.05, 0.42]) { c.beginPath(); c.moveTo(x + r * 0.35, y + r * q); c.lineTo(x + r * 0.95, y + r * q); c.stroke(); } oval(c, x - r * 0.3, y - r * 0.4, r * 0.25, r * 0.15, '#ffe6a8'); }
  function sq(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = INK; c.fillRect(-s / 2 - 0.7, -s / 2 - 0.7, s + 1.4, s + 1.4); c.fillStyle = '#5d2f17'; c.fillRect(-s / 2, -s / 2, s, s); c.fillStyle = '#c07a45'; c.fillRect(-s / 2, -s / 2, s * 0.8, s * 0.8); c.fillStyle = '#8f5029'; c.fillRect(-s * 0.32, -s * 0.32, s * 0.64, s * 0.64); c.fillStyle = '#ffffff66'; c.fillRect(-s * 0.24, -s * 0.24, s * 0.26, s * 0.1); c.restore(); }
  function muscle(c, o) {
    const { x, y, f = 1, t = 0, run = 0, air = 0, punch = 0, mood = 'rage' } = o, HI = '#f5a83a', LO = '#a8560f';
    c.save(); c.translate(x, y); if (f < 0) c.scale(-1, 1); const bob = run ? Math.abs(Math.sin(run)) * 1.5 : Math.sin(t * 0.09) * 0.8, st = run ? Math.sin(run) * 5 : 0, up = air ? 3 : 0;
    limb(c, [[-5, -13], [-7 - st * 0.4 - up * 0.4, -7 - up], [-6 + st, -2 - up * 0.6]], 5.4, HI, LO); limb(c, [[5, -13], [7 + st * 0.2, -7 - up], [6 - st, -2 - up]], 5.4, HI, LO);
    for (const q of [-5 + st, 7 - st]) { oval(c, q, -2 - up * 0.8, 4.4, 2.6, INK); oval(c, q, -2.2 - up * 0.8, 3.6, 1.8, '#2f6fd8'); }
    c.translate(0, -bob);
    const back = punch ? [[-13, -31], [-21, -25], [-15, -19]] : air ? [[-13, -31], [-22, -36], [-20, -46]] : [[-13, -31], [-23, -25], [-19 - st * 0.4, -15]];
    arm(c, back, HI, LO); fist(c, back[2][0], back[2][1], 5.4);
    c.save(); c.translate(-12 * 1.32, -47); c.scale(1.32, 1.5); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(o.wear ? Wear.body(2, o.wear.skin) : body(2), -PADX, -PADY, 24 + PADX * 2, 26 + PADY * 2); c.restore();
    oval(c, -6.2, -31.6, 4.6, 3, '#ffd98a55'); oval(c, 6.2, -31.6, 4.6, 3, '#ffd98a55');
    face(c, 2, mood, 0, 1, -23.4, 1.36); if (o.wear) { c.save(); c.translate(-12 * 1.36, -23.4 - 16 * 1.36); c.scale(1.36, 1.36); Wear.front(c, 2, o.wear, t, 0); c.restore(); }
    if (punch) { for (let k = 0; k < 7; k++) { const h = Math.sin((t * 0.9 + k * 2.4) * 1.7), v = Math.sin(t * 1.3 + k * 4.1), L = 22 + h * 16, Y = -24 + v * 13; c.globalAlpha = 0.35 + 0.65 * ((k + (t >> 1)) % 3 === 0 ? 1 : 0.4); arm(c, [[12, -29], [L * 0.62 + 4, Y - 2], [L + 4, Y]], HI, LO, 0.9); fist(c, L + 9, Y, 6); } c.globalAlpha = 1; }
    else { const a = air ? [[13, -31], [22, -36], [21, -46]] : [[13, -31], [23, -25], [20 + st * 0.4, -15]]; arm(c, a, HI, LO, 1.06); fist(c, a[2][0], a[2][1], 5.8); }
    c.restore();
  }
  const MINI = [['#9fdcf5', '#e2f7ff', '#3f8fc0'], ['#e2472b', '#ff9a6b', '#8f1f14'], ['#8cc94a', '#d8f59a', '#467a1c'], ['#f0c04a', '#fff0a8', '#a8701a'], ['#c05ad8', '#f0b0ff', '#6a2484'], ['#ff6aa8', '#ffc2dc', '#a82a64']];
  function mini(c, o) {
    const { x, y, t = 0, d = 1, st = 0, air = 0, flat = 0, w = 0, hot = 0, mad = 0 } = o, P = hot ? ['#fff', '#fff', '#ffd98a'] : MINI[w % 6]; c.save(); c.translate(x, y); if (d < 0) c.scale(-1, 1); const s = flat ? [1.5, 0.35] : air ? [0.9, 1.14] : [1 + Math.sin(t * 0.25) * 0.06, 1 - Math.sin(t * 0.25) * 0.06]; c.scale(s[0], s[1]); const a = Math.sin(t * 0.3) * 1.2;
    oval(c, -2.6 + a, -0.9, 2, 1.3, INK); oval(c, 2.8 - a, -0.9, 2, 1.3, INK);
    c.beginPath(); if (w % 3 === 0) round(c, -6, -11.6, 12, 10.6, 2); else if (w % 3 === 1) { c.moveTo(-6, -4); c.bezierCurveTo(-7, -10, -2, -12.4, 1, -12); c.quadraticCurveTo(2, -14.6, 5.4, -15); c.quadraticCurveTo(4, -13, 4, -11); c.bezierCurveTo(7, -8, 6.6, -1, 0, -1); c.quadraticCurveTo(-5, -1, -6, -4); } else { for (let k = 0; k < 18; k++) { const q = k * TAU / 18, r = k % 2 ? 6.6 : 5.2; c.lineTo(Math.cos(q) * r, -6.2 + Math.sin(q) * r); } c.closePath(); }
    ink(c, 1.7); c.fillStyle = P[0]; c.fill(); oval(c, -2.4, -8.8, 1.9, 1.2, P[1]); c.fillStyle = P[2] + '66'; c.fillRect(-4.4, -2.6, 9, 1.2);
    if (st || flat) { c.lineWidth = 0.8; for (const q of [-0.6, 3.4]) { c.beginPath(); c.moveTo(q - 1, -7.4); c.lineTo(q + 1, -5.4); c.moveTo(q + 1, -7.4); c.lineTo(q - 1, -5.4); c.stroke(); } }
    else { for (const q of [-0.8, 3.4]) { oval(c, q, -6.2, 1.7, 1.8, '#fff'); oval(c, q + 0.5, -6, 0.85, 1, mad ? '#e2231a' : INK); } c.lineWidth = 0.9; c.beginPath(); c.moveTo(-2.8, -8.9); c.lineTo(0.2, -7.9); c.moveTo(5.4, -8.9); c.lineTo(2.6, -7.9); c.stroke(); }
    c.lineWidth = 0.7; c.beginPath(); c.arc(1.3, -2.9, 1, Math.PI, 0); c.stroke(); c.restore();
  }
  return { body, face, steam, chai, drip, muscle, mini, fist, arm, sq, oval, limb, EYE, PADX, PADY, INK, MINI };
})();
