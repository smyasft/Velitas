// Gatitos que aparecen de vez en cuando y cruzan saltando de farol en farol.
window.V = window.V || {};
(() => {
  const layer = document.getElementById('cats');
  if (!layer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const PELAJES = [
    { body: '#2a2a2e', dark: '#141416', eye: '#ffd15c' },   // negro
    { body: '#e8892b', dark: '#b8611a', eye: '#7cd36b' },   // naranja
    { body: '#9aa0aa', dark: '#6d727c', eye: '#ffd15c' },   // gris
    { body: '#f3ede2', dark: '#c9bfae', eye: '#3a8ee6' },   // blanco
    { body: '#7a5a43', dark: '#4e3829', eye: '#ffd15c' }    // café
  ];
  const W = 70, H = 56;
  const ACCESORIOS = ['gorro', 'bufanda', 'cascabel', '', ''];

  // Gatito chibi de lado mirando a la derecha: cabeza grande, ojos con brillo, cachetes rosados.
  // Las patas, la cola, la cabeza y los ojos se animan con CSS.
  const catSVG = (p, acc) => `<svg viewBox="0 0 70 56" width="${W}" height="${H}" aria-hidden="true">
    <path class="tail" d="M17 41 C5 40 3 26 11 22" stroke="${p.body}" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    <g class="legB"><rect x="19" y="42" width="6.5" height="13" rx="3.2" fill="${p.dark}"/><rect x="41" y="42" width="6.5" height="13" rx="3.2" fill="${p.dark}"/></g>
    <ellipse cx="31" cy="41" rx="17" ry="10.5" fill="${p.body}"/>
    <ellipse cx="33" cy="45" rx="10" ry="5" fill="#fff" opacity=".22"/>
    <g class="legA"><rect x="25" y="43" width="6.5" height="12.5" rx="3.2" fill="${p.body}"/><rect x="46" y="43" width="6.5" height="12.5" rx="3.2" fill="${p.body}"/></g>
    ${acc === 'bufanda' ? '<path d="M38 36 q9 5 17 -1 l1 5 q-9 5 -18 1z" fill="#c8102e"/><path d="M41 38 l-3 11 5 0 2-10z" fill="#c8102e"/>' : ''}
    <g class="head">
      <path d="M35 21 L36 4 L46 13 Z M53 12 L62 3 L62 20 Z" fill="${p.body}"/>
      <path d="M37.5 9 L38.5 17 L43 14 Z M60 8 L60 16 L56 13 Z" fill="#f7a8bd"/>
      <circle cx="48" cy="26" r="15" fill="${p.body}"/>
      <g class="eyes"><ellipse cx="44" cy="26" rx="3.3" ry="4.3" fill="#1b1b1f"/><ellipse cx="55" cy="26" rx="3.3" ry="4.3" fill="#1b1b1f"/>
        <circle cx="45.2" cy="24.2" r="1.4" fill="#fff"/><circle cx="56.2" cy="24.2" r="1.4" fill="#fff"/><circle cx="43.3" cy="27.8" r=".6" fill="#fff"/><circle cx="54.3" cy="27.8" r=".6" fill="#fff"/></g>
      <ellipse cx="40" cy="32" rx="3.4" ry="2" fill="#ff8fab" opacity=".6"/><ellipse cx="59.5" cy="32" rx="3.4" ry="2" fill="#ff8fab" opacity=".6"/>
      <path d="M48.3 30.5 l2.4 0 -1.2 1.6z" fill="#f47c9a"/>
      <path d="M46.6 33 q1.4 1.8 2.9 0 q1.5 1.8 2.9 0" stroke="#3a2a2a" stroke-width=".9" fill="none" stroke-linecap="round"/>
      <path d="M60 30 l8 -1.5 M60 32 l8 1" stroke="${p.dark}" stroke-width=".7"/>
      ${acc === 'gorro' ? '<path d="M34 16 Q44 -8 63 10 Q50 4 34 16z" fill="#c8102e"/><path d="M33 15 q15 -9 31 -4" stroke="#fff6e5" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="64" cy="6" r="3.6" fill="#fff6e5"/>' : ''}
    </g>
    ${acc === 'cascabel' ? '<path d="M39 37 q9 4 17 -1" stroke="#c8102e" stroke-width="2.4" fill="none"/><circle cx="48" cy="40" r="2.8" fill="#f5c542"/><path d="M46.6 40.6h2.8" stroke="#a87a12" stroke-width=".7"/>' : ''}
  </svg>`;

  // Agrupa los faroles por fila (en celular hay varias filas)
  const rows = () => {
    const lr = layer.getBoundingClientRect(), map = new Map();
    for (const f of V.faroles || []) {
      const r = f.querySelector(':scope > svg').getBoundingClientRect();
      const key = Math.round(r.top / 20);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push({ x: r.left - lr.left + r.width / 2, top: r.top - lr.top + r.height * .16, ground: r.top - lr.top + r.height * .93, w: r.width });
    }
    return [...map.values()].filter(r => r.length);
  };

  let active = 0;
  const spawn = () => {
    const busy = document.body.classList.contains('landing') || document.body.classList.contains('modal') || document.hidden;
    if (!busy && active < 2) run();
    setTimeout(spawn, 5000 + Math.random() * 7000);
  };

  const run = () => {
    const all = rows(); if (!all.length) return;
    let row = all[Math.floor(Math.random() * all.length)].slice().sort((a, b) => a.x - b.x);
    const dir = Math.random() < .5 ? 1 : -1;
    if (dir < 0) row.reverse();
    const ground = row[0].ground, lw = layer.clientWidth;
    const startX = dir > 0 ? -W : lw + W, endX = dir > 0 ? lw + W : -W;

    // Puntos donde aterriza: piso → techo de cada farol → piso
    const pts = [{ x: startX, y: ground }, { x: row[0].x - dir * row[0].w * .9, y: ground }, ...row.map(r => ({ x: r.x, y: r.top })), { x: row[row.length - 1].x + dir * row[0].w * .9, y: ground }, { x: endX, y: ground }];
    const frames = [], times = [];
    let t = 0;
    const push = (x, y, rot, squash = 1) => {
      frames.push({ transform: `translate(${(x - W / 2).toFixed(1)}px, ${(y - H).toFixed(1)}px) scaleX(${dir}) rotate(${rot.toFixed(1)}deg) scaleY(${squash})` });
      times.push(t);
    };
    push(pts[0].x, pts[0].y, 0);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const walk = a.y === b.y && (i === 1 || i === pts.length - 1);
      if (walk) { t += Math.abs(b.x - a.x) * 2.2; push(b.x, b.y, 0); continue; }   // caminando por el piso
      const hop = 46 + Math.abs(b.y - a.y) * .35, dur = 560 + Math.abs(b.y - a.y) * .8;
      push(a.x, a.y, 0, .82);                              // se agacha para tomar impulso
      t += 90; push(a.x, a.y, 0, .82);
      for (let k = 1; k <= 8; k++) {
        const u = k / 8, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - hop * 4 * u * (1 - u);
        const rot = (b.y < a.y ? -16 : 12) * (1 - u) + (b.y < a.y ? 8 : -10) * u;
        t += dur / 8; push(x, y, k === 8 ? 0 : rot, 1);
      }
      t += 70; push(b.x, b.y, 0, .86);                      // aterriza
      t += 90; push(b.x, b.y, 0, 1);
      if (b.y !== ground) { t += 200 + Math.random() * 600; push(b.x, b.y, 0, 1); } // se sienta un ratico
      if (b.y !== ground && Math.random() < .12 && V.meow) setTimeout(() => V.meow(1.5 + Math.random() * .5), t);
    }
    const total = t;
    frames.forEach((f, i) => f.offset = times[i] / total);

    const el = document.createElement('div');
    el.className = 'kitty';
    el.innerHTML = catSVG(PELAJES[Math.floor(Math.random() * PELAJES.length)], ACCESORIOS[Math.floor(Math.random() * ACCESORIOS.length)]);
    el.style.setProperty('--blink', (Math.random() * 3).toFixed(2) + 's');
    layer.appendChild(el); active++;
    const anim = el.animate(frames, { duration: total, easing: 'linear', fill: 'forwards' });
    anim.onfinish = () => { el.remove(); active--; };
  };

  setTimeout(spawn, 2500);
  V.kittyNow = run; // para probar
})();
