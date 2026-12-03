// Fondo navideño: árbol grande y vivo, ventana con nieve y sombras que pasan (Papá Noel o el gato ladrón).
window.V = window.V || {};
(() => {
  const $ = id => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- árbol ---------- */
  const LUCES = ['#ff3b4e', '#ffd15c', '#3fd17f', '#4aa3ff', '#ff8a3d', '#ff6ad5'];
  const tierPath = (top, bottom, hw, n) => {
    // triángulo con borde de abajo festoneado (como ramas)
    let d = `M100 ${top} L${100 + hw} ${bottom}`;
    const step = (hw * 2) / n;
    for (let i = 0; i < n; i++) { const x0 = 100 + hw - i * step, x1 = x0 - step; d += ` Q${(x0 + x1) / 2} ${bottom + 9} ${x1} ${bottom}`; }
    return d + ' Z';
  };
  const along = (x0, y0, cx, cy, x1, y1, n) => Array.from({ length: n }, (_, i) => {
    const t = (i + .5) / n; return [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  });
  const treeSVG = () => {
    const tiers = [[34, 98, 44, 5], [70, 150, 62, 6], [112, 206, 80, 7], [160, 262, 96, 8]];
    const swags = [[70, 84, 100, 104, 136, 80], [52, 132, 100, 160, 152, 126], [36, 182, 100, 214, 168, 176], [20, 236, 100, 268, 184, 228]];
    let lights = '', k = 0;
    swags.forEach(([x0, y0, cx, cy, x1, y1], s) => along(x0, y0, cx, cy, x1, y1, 6 + s * 2).forEach(([x, y]) => {
      lights += `<circle class="lz l${k % 4}" cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="3.6" fill="${LUCES[k % LUCES.length]}" style="--i:${k}"/>`; k++;
    }));
    const balls = [[78, 120, '#c8102e'], [128, 112, '#f5c542'], [62, 172, '#4aa3ff'], [112, 186, '#c8102e'], [146, 170, '#f5c542'], [46, 230, '#f5c542'], [96, 240, '#4aa3ff'], [150, 236, '#c8102e'], [100, 74, '#4aa3ff']];
    const ballSVG = balls.map(([x, y, c], i) => `<g class="ball" style="transform-origin:${x}px ${y - 8}px;animation-delay:${(-i * .37).toFixed(2)}s">
      <path d="M${x} ${y - 8}v3" stroke="#d9b24a" stroke-width="1"/><rect x="${x - 2.5}" y="${y - 6}" width="5" height="3" rx="1" fill="#d9b24a"/>
      <circle cx="${x}" cy="${y + 2}" r="7" fill="${c}"/><circle cx="${x - 2.4}" cy="${y - .4}" r="2.2" fill="#fff" opacity=".55"/></g>`).join('');
    const rays = Array.from({ length: 10 }, (_, i) => `<path d="M100 26 L${100 + Math.cos(i * .628) * 46} ${26 + Math.sin(i * .628) * 46} L${100 + Math.cos(i * .628 + .1) * 46} ${26 + Math.sin(i * .628 + .1) * 46} Z" fill="#ffe08a"/>`).join('');
    return `<svg viewBox="0 0 200 300" aria-hidden="true">
      <ellipse cx="100" cy="292" rx="92" ry="7" fill="rgba(0,0,0,.35)"/>
      <rect x="88" y="258" width="24" height="26" rx="3" fill="#6b3b1f"/>
      <g class="rays">${rays}</g>
      ${tiers.map(([t, b, hw, n], i) => `<path d="${tierPath(t, b, hw, n)}" fill="${['#2fa864', '#27965a', '#1f854f', '#1a7444'][i]}"/>
        <path d="M100 ${t} L${100 + hw} ${b} Q${100 + hw * .5} ${b + 9} 100 ${b} Z" fill="rgba(0,0,0,.14)"/>`).join('')}
      ${swags.map(([x0, y0, cx, cy, x1, y1]) => `<path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" fill="none" stroke="#f5c542" stroke-width="2.4" stroke-dasharray="1 4.5" stroke-linecap="round"/>`).join('')}
      ${ballSVG}${lights}
      <g class="gifts">
        <rect x="20" y="262" width="40" height="28" rx="3" fill="#c8102e"/><rect x="37" y="262" width="6" height="28" fill="#f5c542"/><rect x="20" y="272" width="40" height="5" fill="#f5c542"/>
        <path d="M40 262 q-10 -12 -14 -2 q6 4 14 2 q10 -12 14 -2 q-6 4 -14 2z" fill="#f5c542"/>
        <rect x="134" y="270" width="46" height="20" rx="3" fill="#3a8ee6"/><rect x="154" y="270" width="6" height="20" fill="#fff6e5"/>
        <rect x="66" y="276" width="26" height="14" rx="2" fill="#2fa864"/><rect x="77" y="276" width="4" height="14" fill="#c8102e"/>
      </g>
      <path class="star" d="M100 6 l6.5 13.3 14.7 2.1-10.6 10.4 2.5 14.6L100 39.5l-13.1 6.9 2.5-14.6-10.6-10.4 14.7-2.1z" fill="#ffd15c" stroke="#fff3c4" stroke-width="1.2"/>
    </svg>`;
  };
  const MODOS = ['chase', 'blink', 'rainbow'];
  document.querySelectorAll('.tree').forEach(t => {
    t.innerHTML = treeSVG(); t.dataset.mode = 'chase';
    const cambiar = () => {
      t.dataset.mode = MODOS[(MODOS.indexOf(t.dataset.mode) + 1) % MODOS.length];
      V.chime && V.chime();
      t.classList.remove('wiggle'); void t.offsetWidth; t.classList.add('wiggle');
    };
    t.addEventListener('click', cambiar);
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cambiar(); } });
  });

  /* ---------- nieve en la ventana ---------- */
  const cv = $('snow'), cx = cv.getContext('2d');
  let W = 0, H = 0, flakes = [];
  const resize = () => {
    const r = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0);
    flakes = Array.from({ length: Math.round(W * H / 2200) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.4, s: 14 + Math.random() * 30, p: Math.random() * 6.28 }));
    if (reduce) draw(0);
  };
  const snowObs = new ResizeObserver(resize); snowObs.observe(cv);
  const draw = dt => {
    cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.s * dt; f.p += dt; f.x += Math.sin(f.p) * .3 + .15;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      if (f.x > W + 4) f.x = -4;
      cx.globalAlpha = .55 + f.r / 6; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    cx.globalAlpha = 1;
  };
  let last = performance.now();
  const loop = t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden) draw(dt); requestAnimationFrame(loop); };
  if (!reduce) requestAnimationFrame(loop);

  /* ---------- sombras que pasan por la ventana ---------- */
  const fly = $('flyby');
  const santa = `<svg viewBox="0 0 240 70" aria-hidden="true"><g fill="#081510">
    ${[0, 52].map(o => `<g transform="translate(${o} 0)"><ellipse cx="26" cy="36" rx="17" ry="8"/><path d="M10 38l-6 14M16 40l-2 15M34 40l4 14M40 38l8 13" stroke="#081510" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 32l8-12 6 2-4 6 5 3" /><circle cx="49" cy="22" r="5"/><path d="M47 18l-4-9M43 12l-5-2M47 15l3-8M50 10l5-2" stroke="#081510" stroke-width="2" fill="none" stroke-linecap="round"/></g>`).join('')}
    <path d="M100 34 L140 42" stroke="#081510" stroke-width="1.5"/>
    <path d="M140 30 h52 q14 0 16 -14 l6 2 q-2 26 -24 30 h-44 q-10 0 -10 -10z"/><path d="M134 56 h70 q8 0 10 -6" stroke="#081510" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="170" cy="20" r="11"/><path d="M160 14 q8 -18 22 -6 l6 -4 2 5z"/><path d="M176 24 l18 -6 4 6 -16 8z"/></g></svg>`;
  const ladron = `<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="#081510">
    <path d="M14 40 q-12 -6 -6 -22" stroke="#081510" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="38" cy="46" rx="22" ry="11"/><circle cx="62" cy="34" r="13"/><path d="M52 26l2-14 8 9zM66 21l8-10 2 13z"/>
    <path d="M22 54v12M30 55v11M46 55v11M54 54v12" stroke="#081510" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 36 q6 -30 34 -26" stroke="#081510" stroke-width="3" fill="none"/><path d="M10 6 q16 -10 26 2 q10 14 -4 28 q-24 8 -28 -8 q-2 -14 6 -22z"/>
    <rect x="55" y="30" width="18" height="5" rx="2" fill="#2b5c49"/></g></svg>`;
  const pass = () => {
    const busy = document.body.classList.contains('landing') || document.hidden;
    if (!busy && fly.clientWidth) {
      const isSanta = Math.random() < .65, el = document.createElement('div');
      el.className = 'shadow ' + (isSanta ? 'santa' : 'thief'); el.innerHTML = isSanta ? santa : ladron;
      fly.appendChild(el);
      const w = el.offsetWidth, fw = fly.clientWidth, fh = fly.clientHeight;
      if (isSanta) {
        const y = fh * (.12 + Math.random() * .2), frames = [];
        for (let i = 0; i <= 10; i++) frames.push({ transform: `translate(${fw + 10 - (fw + w + 20) * i / 10}px, ${y + Math.sin(i * 1.1) * 8 - i * 2}px) rotate(-4deg)` });
        el.animate(frames, { duration: 7000, easing: 'linear' }).onfinish = () => el.remove();
      } else {
        const y = fh - el.offsetHeight - 4;
        el.animate([{ transform: `translate(${-w}px, ${y}px)` }, { transform: `translate(${fw * .45}px, ${y}px)`, offset: .45 }, { transform: `translate(${fw * .45}px, ${y - 4}px)`, offset: .55 }, { transform: `translate(${fw + 10}px, ${y}px)` }],
          { duration: 6500, easing: 'linear' }).onfinish = () => el.remove();
      }
    }
    setTimeout(pass, 12000 + Math.random() * 12000);
  };
  if (!reduce) setTimeout(pass, 3500);
  V.passNow = pass;
})();
