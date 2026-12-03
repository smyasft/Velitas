// La escena: faroles-gato, ojos que siguen la llama, videos, el gato saboteador, la luna y el final.
window.V = window.V || {};
(() => {
  // Para cambiar nombres o colores, edita esta lista. La página se adapta a cualquier cantidad de gatos.
  const cats = [
    { n: 'Bebé dramático', c: '#e23d4a', src: 'gato1.mp4', p: 1.4 },
    { n: 'Blep', c: '#1e9e6a', src: 'gato2.mp4', p: 1.25 },
    { n: 'El vigilante', c: '#f2b01e', src: 'gato3.mp4', p: .75 },
    { n: 'El que se acerca mucho', c: '#e0457b', src: 'gato4.mp4', p: .85 },
    { n: 'La princesa', c: '#2f86d6', src: 'gato5.mp4', p: 1.5 },
    { n: 'El del Nokia', c: '#f26b2e', src: 'gato6.mp4', p: 1.0 },
    { n: 'El que no comparte', c: '#7b4bd6', src: 'gato7.mp4', p: .9 },
    { n: 'El gritón', c: '#129c9c', src: 'gato8.mp4', p: 1.15 },
    { n: 'El sospechoso', c: '#7cb342', src: 'gato9.mp4', p: .8 },
    { n: 'El bailarín', c: '#c2185b', src: 'gato10.mp4', p: 1.1 }
  ];
  const N = cats.length;
  const $ = id => document.getElementById(id);
  const row = $('row'), dots = $('dots'), pop = $('pop'), vid = $('vid'), fin = $('fin'), tree = $('tree');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lit = new Set();
  let lastFocus = null, pranked = false, started = 0;
  V.cats = cats; V.modalOpen = false; V.matchesUsed = 0;

  // Nombre del amigo desde el enlace: ...#Mauro
  const raw = decodeURIComponent((location.hash || '').slice(1)).replace(/[-_]/g, ' ').trim();
  const who = raw && raw.length < 30 ? raw : 'parce';
  $('title').textContent = 'Feliz día de las velitas, ' + who;

  const farol = (c, i) => `<svg viewBox="0 0 100 170" aria-hidden="true">
 <defs><radialGradient id="g${i}" cx="50%" cy="72%" r="60%"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="50" cy="160" rx="38" ry="7" fill="rgba(0,0,0,.35)"/>
 <g class="paper">
  <path d="M20 40 L26 6 L44 30 Z M80 40 L74 6 L56 30 Z" fill="${c}"/>
  <path d="M26 14 L29 30 L37 30 Z M74 14 L71 30 L63 30 Z" fill="rgba(0,0,0,.18)"/>
  <rect x="14" y="26" width="72" height="128" rx="18" fill="${c}"/>
  <path d="M30 30v120M50 28v124M70 30v120" stroke="rgba(0,0,0,.13)" stroke-width="2"/>
  <rect x="14" y="26" width="72" height="128" rx="18" fill="url(#g${i})" class="glow"/>
  <rect x="14" y="26" width="10" height="128" rx="5" fill="rgba(255,255,255,.18)"/>
 </g>
 <g class="lids"><ellipse class="eye" cx="37" cy="66" rx="8" ry="10"/><ellipse class="eye" cx="63" cy="66" rx="8" ry="10"/>
 <g class="pupils"><ellipse cx="37" cy="66" rx="2.2" ry="7" fill="#241024"/><ellipse cx="63" cy="66" rx="2.2" ry="7" fill="#241024"/></g></g>
 <path d="M46 80h8l-4 5z" fill="#241024"/>
 <path d="M8 80l22 3M8 88l22-1M92 80l-22 3M92 88l-22-1" stroke="#241024" stroke-width="1.6" stroke-linecap="round"/>
 <rect x="34" y="96" width="32" height="46" rx="12" fill="#241024"/>
 <rect x="43" y="116" width="14" height="24" rx="3" fill="#fff3dc"/>
 <path d="M50 116v-4" stroke="#241024" stroke-width="1.5"/>
 <path class="flame" d="M50 98c5 6 6 10 3 13a4.5 4.5 0 0 1-6 0c-3-3-2-7 3-13z" fill="#ffd15c" stroke="#ff8a3d" stroke-width="1.2"/>
</svg>`;

  row.innerHTML = cats.map((k, i) => `<button class="farol" data-i="${i}" aria-label="Prender farol: ${k.n}"><span class="halo"></span>${farol(k.c, i)}<span class="name">${k.n}</span></button>`).join('');
  dots.innerHTML = cats.map(() => '<i></i>').join('');
  const faroles = [...row.querySelectorAll('.farol')];
  V.faroles = faroles;

  // Estrellas
  const st = $('stars');
  const drawStars = () => {
    const W = st.clientWidth, H = st.clientHeight; let s = '';
    for (let i = 0; i < 80; i++) {
      const x = Math.random() * W, y = Math.random() * H, r = Math.random() * 1.3 + .3;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff3dc" opacity="${(Math.random() * .6 + .2).toFixed(2)}"/>`;
    }
    st.innerHTML = s;
  };
  const starObs = new ResizeObserver(drawStars); starObs.observe(st);

  // Mensajitos
  let toastT = 0;
  V.toast = msg => { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); };

  const update = () => {
    const n = lit.size; $('cnt').textContent = n + ' de ' + N + ' prendidas';
    [...dots.children].forEach((d, i) => d.classList.toggle('lit', lit.has(i)));
    $('hint').textContent = n === 0 ? 'Saca un fósforo de la caja, ráspalo y acércalo a un farol.' : n < N ? (N - n === 1 ? 'Te falta 1. ¡La última!' : 'Te faltan ' + (N - n) + '. Los gatos esperan.') : 'Todas prendidas.';
  };

  // Ojos que siguen la llama (o el puntero)
  let look = null, eyeRaf = 0;
  V.lookAt = (x, y) => { look = [x, y]; if (!eyeRaf) eyeRaf = requestAnimationFrame(moveEyes); };
  const moveEyes = () => {
    eyeRaf = 0; if (!look) return;
    for (const f of faroles) {
      const r = f.querySelector('svg').getBoundingClientRect();
      const ex = r.left + r.width / 2, ey = r.top + r.height * .39;
      const dx = look[0] - ex, dy = look[1] - ey, d = Math.hypot(dx, dy) || 1, m = Math.min(4.5, d / 40);
      f.querySelector('.pupils').setAttribute('transform', `translate(${(dx / d * m).toFixed(2)} ${(dy / d * m * .6).toFixed(2)})`);
    }
  };
  addEventListener('pointermove', e => { if (!V.holding) V.lookAt(e.clientX, e.clientY); }, { passive: true });

  // Parpadeo aleatorio
  setInterval(() => {
    if (reduce) return;
    const f = faroles[Math.floor(Math.random() * N)];
    f.classList.add('blink'); setTimeout(() => f.classList.remove('blink'), 160);
  }, 1400);

  // Prender / apagar
  V.isLit = i => lit.has(i);
  V.light = i => {
    if (lit.has(i) || V.modalOpen) return false;
    if (!started) started = Date.now();
    lit.add(i); const b = faroles[i]; b.classList.add('on'); b.dataset.t = Date.now();
    b.setAttribute('aria-label', 'Ver otra vez: ' + cats[i].n);
    V.meow(cats[i].p); update();
    setTimeout(() => openCat(i), reduce ? 0 : 650);
    return true;
  };
  const unlight = i => {
    lit.delete(i); const b = faroles[i]; b.classList.remove('on');
    b.setAttribute('aria-label', 'Prender farol: ' + cats[i].n); update();
  };

  // Video del gato
  const openCat = i => {
    lastFocus = document.activeElement; V.modalOpen = true;
    vid.src = cats[i].src; vid.muted = false;
    $('popName').textContent = cats[i].n;
    $('close').textContent = lit.size === N ? 'Ver el final' : 'Seguir prendiendo';
    pop.classList.add('open'); document.body.classList.add('modal');
    vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
    $('close').focus({ preventScroll: true });
  };
  const closeCat = () => {
    if (!pop.classList.contains('open')) return;
    vid.pause(); pop.classList.remove('open'); document.body.classList.remove('modal'); V.modalOpen = false;
    V.cool = Date.now() + 700; // que el fósforo no prenda lo que quedó debajo del botón
    if (lit.size === N && !fin.dataset.seen) setTimeout(openFin, 350);
    else if (lit.size === N - 1 && !pranked) { pranked = true; setTimeout(prank, 900); }
    else if (lastFocus && lastFocus !== document.body) lastFocus.focus({ preventScroll: true });
  };

  // El gato saboteador: una pata entra y apaga una vela
  const prank = () => {
    const on = [...lit]; if (!on.length || V.modalOpen) return;
    const i = on[Math.floor(Math.random() * on.length)], r = faroles[i].querySelector('svg').getBoundingClientRect();
    const paw = $('paw'), y = r.top + r.height * .55, tx = r.left + r.width * .55;
    paw.style.top = (y - 40) + 'px'; paw.hidden = false;
    const from = innerWidth + 40, dist = tx - from;
    const swat = () => { unlight(i); V.fizz(); V.meow(.7); V.toast(cats[i].n + ' se coló y te apagó una. Gato tenía que ser.'); };
    if (reduce) { swat(); paw.hidden = true; return; }
    V.meow(.6);
    const a = paw.animate([
      { transform: `translateX(${from}px) rotate(0deg)` },
      { transform: `translateX(${from + dist * .85}px) rotate(-6deg)`, offset: .4 },
      { transform: `translateX(${from + dist}px) rotate(14deg)`, offset: .52 },
      { transform: `translateX(${from + dist * .95}px) rotate(0deg)`, offset: .7 },
      { transform: `translateX(${from}px) rotate(0deg)` }
    ], { duration: 2200, easing: 'cubic-bezier(.5,0,.3,1)' });
    setTimeout(swat, 2200 * .52);
    a.onfinish = () => { paw.hidden = true; };
  };

  // Final
  const rain = () => {
    fin.querySelectorAll('.drop').forEach(e => e.remove());
    for (let i = 0; i < 22; i++) {
      const d = document.createElement('span'); d.className = 'drop'; d.style.left = Math.random() * 100 + '%';
      d.style.animationDuration = (4 + Math.random() * 5) + 's'; d.style.animationDelay = (-Math.random() * 8) + 's';
      d.style.scale = (.6 + Math.random() * .9).toFixed(2); fin.appendChild(d);
    }
  };
  const openFin = () => {
    fin.dataset.seen = '1'; V.dropMatch && V.dropMatch(true);
    const secs = Math.round((Date.now() - started) / 1000), m = Math.floor(secs / 60), s = secs % 60;
    const t = m ? `${m} min ${s} s` : `${s} segundos`, k = V.matchesUsed;
    $('finP').textContent = `Feliz navidad, ${who}. Gastaste ${k} ${k === 1 ? 'fósforo' : 'fósforos'} y ${t}, pero valió la pena: aquí está tu árbol.`;
    // Foto opcional del amigo como estrella del árbol: basta con poner amigo.jpg junto a index.html
    if (!$('star')) { const im = new Image(); im.id = 'star'; im.alt = who; im.onerror = () => im.remove(); im.src = 'amigo.jpg'; $('tw').appendChild(im); }
    rain(); fin.classList.add('open'); document.body.classList.add('modal');
    V.fxStart($('fx'));
    tree.currentTime = 0; tree.muted = false; $('sound').hidden = true;
    tree.play().catch(() => { tree.muted = true; $('sound').hidden = false; tree.play().catch(() => {}); });
    $('again').focus({ preventScroll: true });
  };

  // Clic en farol: con teclado prende directo; con mouse/dedo necesita fósforo
  row.addEventListener('click', e => {
    const b = e.target.closest('.farol'); if (!b) return;
    const i = +b.dataset.i;
    if (Date.now() - (+b.dataset.t || 0) < 900) return; // recién prendido con el fósforo
    if (lit.has(i)) { openCat(i); return; }
    if (e.detail === 0) { V.matchesUsed = Math.max(V.matchesUsed, 1); V.strike(); V.light(i); return; }
    if (V.holding && V.matchLit) return; // lo maneja el fósforo
    b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
    V.meow(cats[i].p * .8);
    V.toast(V.holding ? 'Primero raspa el fósforo en la caja.' : '¿Con qué lo prendes? Saca un fósforo de la caja.');
  });

  $('close').addEventListener('click', closeCat);
  vid.addEventListener('ended', () => setTimeout(closeCat, 500));
  pop.addEventListener('click', e => { if (e.target === pop) closeCat(); });
  $('sound').addEventListener('click', () => { tree.muted = false; tree.play().catch(() => {}); $('sound').hidden = true; });
  $('again').addEventListener('click', () => {
    tree.pause(); V.fxStop(); fin.classList.remove('open'); document.body.classList.remove('modal'); delete fin.dataset.seen;
    lit.clear(); pranked = false; started = 0; V.matchesUsed = 0;
    faroles.forEach((b, i) => { b.classList.remove('on'); b.setAttribute('aria-label', 'Prender farol: ' + cats[i].n); });
    update(); $('box').focus({ preventScroll: true });
  });

  // La luna-gato: 3 toques o escribir "miau" = coro de maullidos
  const chorus = () => {
    faroles.forEach((f, i) => { V.meow(cats[i].p * (.9 + Math.random() * .2), i * .09); f.classList.remove('sing'); void f.offsetWidth; f.classList.add('sing'); });
    V.toast('Coro gatuno de navidad');
  };
  let taps = 0, tapT = 0;
  $('moon').addEventListener('click', () => {
    const m = $('moon'); m.classList.remove('wink'); void m.offsetWidth; m.classList.add('wink');
    V.meow(.8 + taps * .2); taps++; clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 1200);
    if (taps >= 3) { taps = 0; setTimeout(chorus, 300); }
  });
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (pop.classList.contains('open')) closeCat(); else V.dropMatch && V.dropMatch(); }
    if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'miau') chorus(); }
  });

  update();
})();
