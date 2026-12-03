// Fuegos artificiales en canvas: la mitad explota con forma de cara de gato.
window.V = window.V || {};
(() => {
  const colors = ['#ffd15c', '#e23d4a', '#1e9e6a', '#e0457b', '#2f86d6', '#f26b2e', '#fff3dc'];
  let cv, cx, W = 0, H = 0, parts = [], running = false, last = 0, nextBurst = 0, raf = 0;

  // Contorno de cabeza de gato (círculo + dos orejas) como lista de vectores unitarios
  const catShape = (() => {
    const pts = [];
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2;
      const ang = ((a * 180 / Math.PI) + 360) % 360;
      const ear = (ang > 215 && ang < 255) || (ang > 285 && ang < 325); // orejas arriba (eje y hacia abajo)
      const c = ang < 270 ? 235 : 305;
      const r = ear ? 1 + .55 * (1 - Math.abs(ang - c) / 20) : 1;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    // ojos y nariz
    for (const [ex, ey] of [[-.38, -.1], [.38, -.1]]) for (let k = 0; k < 5; k++) pts.push([ex + (Math.random() - .5) * .12, ey + (Math.random() - .5) * .18]);
    pts.push([0, .22], [-.06, .2], [.06, .2]);
    return pts;
  })();

  const resize = () => {
    const r = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0);
  };

  const burst = () => {
    const x = W * (.15 + Math.random() * .7), y = H * (.12 + Math.random() * .35);
    const col = colors[Math.floor(Math.random() * colors.length)];
    const cat = Math.random() < .55, sp = (Math.min(W, H) / 7) * (.8 + Math.random() * .5);
    const list = cat ? catShape : Array.from({ length: 70 }, (_, i) => { const a = i / 70 * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
    for (const [ux, uy] of list) {
      const j = cat ? 1 : .6 + Math.random() * .5;
      parts.push({ x, y, vx: ux * sp * j, vy: uy * sp * j, life: 1.6 + Math.random() * .4, age: 0, col: cat && Math.random() < .25 ? '#fff3dc' : col, cat });
    }
    V.pop && V.pop();
  };

  const tick = t => {
    if (!running) return;
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (t > nextBurst) { burst(); nextBurst = t + 900 + Math.random() * 900; }
    cx.globalCompositeOperation = 'destination-out';
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.fillRect(0, 0, W, H); // estela que se desvanece sin tapar el fondo
    cx.globalCompositeOperation = 'lighter';
    parts = parts.filter(p => (p.age += dt) < p.life);
    for (const p of parts) {
      const drag = p.cat ? 2.2 : 1.4;
      p.vx *= Math.exp(-drag * dt); p.vy *= Math.exp(-drag * dt); p.vy += (p.cat ? 18 : 40) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = 1 - p.age / p.life;
      cx.globalAlpha = k; cx.fillStyle = p.col;
      cx.beginPath(); cx.arc(p.x, p.y, 1.2 + 1.8 * k, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  };

  V.fxStart = canvas => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cv = canvas; cx = cv.getContext('2d'); resize();
    if (!V._fxObs) { V._fxObs = new ResizeObserver(resize); V._fxObs.observe(cv); }
    running = true; parts = []; last = performance.now(); nextBurst = last + 600;
    cx.clearRect(0, 0, W, H); raf = requestAnimationFrame(tick);
  };
  V.fxStop = () => { running = false; cancelAnimationFrame(raf); parts = []; if (cx) cx.clearRect(0, 0, W, H); };
})();
