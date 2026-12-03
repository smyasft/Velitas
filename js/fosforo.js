// El fósforo: sacarlo de la caja, rasparlo, llevarlo a un farol. Se consume solo.
window.V = window.V || {};
(() => {
  const box = document.getElementById('box'), m = document.getElementById('match'), scene = document.querySelector('.scene');
  const LIFE = 15; // segundos que dura encendido
  let x = 0, y = 0, rub = 0, life = LIFE, lastT = 0, raf = 0, lastScratch = 0, touch = false;
  V.holding = false; V.matchLit = false;

  const place = () => { m.style.transform = `translate(${x}px, ${y}px) rotate(-18deg)`; };
  const tip = () => [x, y];

  const pick = e => {
    V.holding = true; V.matchLit = false; rub = 0; life = LIFE;
    m.classList.remove('lit', 'out', 'gone'); m.style.setProperty('--b', 0); m.hidden = false;
    document.body.classList.add('holding');
    setPos(e); V.toast('Ahora ráspalo contra la caja.');
  };
  const setPos = e => {
    touch = e.pointerType === 'touch';
    x = e.clientX; y = e.clientY - (touch ? 56 : 0); // con el dedo, la cabeza queda arriba para que se vea
    place(); V.lookAt(x, y);
  };
  const inRect = (r, px, py, pad = 0) => px > r.left - pad && px < r.right + pad && py > r.top - pad && py < r.bottom + pad;

  const ignite = () => {
    V.matchLit = true; life = LIFE; V.matchesUsed++;
    m.classList.add('lit'); V.strike(); sparks(x, y);
    V.toast('Ya prendió. Dale clic a un farol antes de que se consuma.');
    lastT = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(burn);
  };
  const sparks = (sx, sy) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('i'); s.className = 'spark'; document.body.appendChild(s);
      const a = Math.random() * 6.28, d = 20 + Math.random() * 40;
      s.animate([{ transform: `translate(${sx}px,${sy}px) scale(1)`, opacity: 1 }, { transform: `translate(${sx + Math.cos(a) * d}px,${sy + Math.sin(a) * d}px) scale(.2)`, opacity: 0 }],
        { duration: 380 + Math.random() * 200, easing: 'ease-out' }).onfinish = () => s.remove();
    }
  };

  const burn = t => {
    const dt = Math.min(.1, (t - lastT) / 1000); lastT = t;
    if (V.holding && V.matchLit) { // se consume también mientras ves el video
      life -= dt; m.style.setProperty('--b', (1 - life / LIFE).toFixed(3));
      if (life < 4) m.classList.add('low');
      if (life <= 0) { goOut(); return; }
    }
    if (V.holding && V.matchLit) raf = requestAnimationFrame(burn);
  };
  const goOut = () => {
    V.matchLit = false; m.classList.remove('lit', 'low'); m.classList.add('out'); V.fizz();
    V.toast('Se te consumió el fósforo. Saca otro de la caja.');
    setTimeout(() => V.dropMatch(), 700);
  };
  V.dropMatch = (silent) => {
    cancelAnimationFrame(raf); V.holding = false; V.matchLit = false;
    document.body.classList.remove('holding');
    m.classList.remove('lit', 'low'); m.classList.add('gone');
    setTimeout(() => { if (!V.holding) m.hidden = true; }, 400);
  };

  const tryLight = (px, py) => {
    if (!V.matchLit || V.modalOpen || Date.now() < (V.cool || 0)) return;
    V.faroles.forEach((f, i) => {
      if (V.isLit(i)) return;
      const r = f.querySelector('svg').getBoundingClientRect();
      if (inRect(r, px, py, 4)) V.light(i);
    });
  };

  box.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!V.holding) pick(e);
    else if (!V.matchLit) setPos(e);
  });
  box.addEventListener('click', e => {
    if (e.detail === 0) V.toast('Con teclado: ve a un farol con Tab y presiona Enter para prenderlo.');
  });

  addEventListener('pointerdown', e => {
    if (!V.holding || e.target.closest('#box') || V.modalOpen) return;
    setPos(e); tryLight(e.clientX, e.clientY); tryLight(x, y);
  });
  addEventListener('pointermove', e => {
    if (!V.holding || V.modalOpen) return;
    const ox = x, oy = y; setPos(e);
    if (!V.matchLit) {
      const r = box.getBoundingClientRect();
      if (inRect(r, x, y, 6) || inRect(r, e.clientX, e.clientY, 0)) {
        rub += Math.hypot(x - ox, y - oy);
        const now = performance.now();
        if (now - lastScratch > 90) { V.scratch(); lastScratch = now; box.classList.remove('rub'); void box.offsetWidth; box.classList.add('rub'); }
        if (rub > 70) ignite();
      }
    }
    // con el fósforo prendido solo se prende un farol al darle clic, no al pasar por encima
  }, { passive: true });

  // Mientras lo cargas en el celular, la pantalla no hace scroll
  scene.addEventListener('touchmove', e => { if (V.holding) e.preventDefault(); }, { passive: false });
})();
