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
  const W = 58, H = 40;

  // Gato de lado mirando a la derecha; los pies tocan el borde de abajo
  const catSVG = p => `<svg viewBox="0 0 60 40" width="${W}" height="${H}" aria-hidden="true">
    <path class="tail" d="M12 24 Q2 20 4 8" stroke="${p.body}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <rect x="16" y="28" width="5" height="12" rx="2.5" fill="${p.dark}"/><rect x="36" y="28" width="5" height="12" rx="2.5" fill="${p.dark}"/>
    <ellipse cx="28" cy="26" rx="18" ry="10" fill="${p.body}"/>
    <rect x="21" y="29" width="5" height="11" rx="2.5" fill="${p.body}"/><rect x="41" y="29" width="5" height="11" rx="2.5" fill="${p.body}"/>
    <path d="M39 9 L41 0 L46 7 Z M49 7 L54 0 L55 10 Z" fill="${p.body}"/>
    <path d="M41 4 L42.5 8 L44.5 7 Z M53 3 L53.5 8 L51.5 7.5 Z" fill="#f3a3b8"/>
    <circle cx="47" cy="15" r="9.5" fill="${p.body}"/>
    <ellipse cx="50.5" cy="13.5" rx="2" ry="2.6" fill="${p.eye}"/><ellipse cx="51" cy="13.6" rx=".7" ry="2" fill="#111"/>
    <path d="M55.5 17.5 l1.5 1 -1.5 1z" fill="#f3a3b8"/>
    <path d="M53 19 l7 -1 M53 20 l7 1" stroke="${p.dark}" stroke-width=".7"/>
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
    el.innerHTML = catSVG(PELAJES[Math.floor(Math.random() * PELAJES.length)]);
    layer.appendChild(el); active++;
    const anim = el.animate(frames, { duration: total, easing: 'linear', fill: 'forwards' });
    anim.onfinish = () => { el.remove(); active--; };
  };

  setTimeout(spawn, 2500);
  V.kittyNow = run; // para probar
})();
