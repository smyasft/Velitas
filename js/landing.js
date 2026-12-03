// Portada navideña: el gato en una esfera de navidad, lluvia de fotos de gatos e instalación de luces.
window.V = window.V || {};
(() => {
  const $ = id => document.getElementById(id);
  const land = $('landing'), rain = $('rain'), bauble = $('bauble'), lvid = $('lvid');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FOTOS = 10;

  // Instalación de luces: un cable que cuelga en curvas con bombillos de colores
  const bulbColors = ['#e8243b', '#f5c542', '#2fbf71', '#3a8ee6', '#ff8a3d'];
  V.drawLights = svg => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const seg = W < 600 ? 90 : 130, n = Math.ceil(W / seg);
    let d = `M0 6`, bulbs = '';
    for (let i = 0; i < n; i++) {
      const x0 = i * seg, x1 = x0 + seg, mx = x0 + seg / 2;
      d += ` Q${mx} ${H * .9} ${x1} 6`;
      for (const t of [.25, .5, .75]) {
        const bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1;
        const by = (1 - t) ** 2 * 6 + 2 * (1 - t) * t * H * .9 + t * t * 6;
        const k = (i * 3 + Math.round(t * 4)) % bulbColors.length;
        bulbs += `<g class="bulb b${(i + Math.round(t * 4)) % 3}" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})">
          <rect x="-3" y="-2" width="6" height="6" rx="1" fill="#2b3a33"/>
          <ellipse cx="0" cy="10" rx="5" ry="8" fill="${bulbColors[k]}"/>
          <ellipse cx="-1.6" cy="7" rx="1.4" ry="3" fill="#fff" opacity=".55"/></g>`;
      }
    }
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#1d2a24" stroke-width="2"/>${bulbs}`;
  };
  document.querySelectorAll('svg.lights').forEach(s => { const o = new ResizeObserver(() => V.drawLights(s)); o.observe(s); });

  // Lluvia de gatos: tarjeticas con las fotos, a varias profundidades
  const makeRain = () => {
    const count = innerWidth < 600 ? 16 : 28;
    let html = '';
    for (let i = 0; i < count; i++) {
      const depth = Math.random(), size = Math.round(54 + depth * 78);
      const left = Math.random() * 100, dur = (14 - depth * 7 + Math.random() * 3).toFixed(1);
      const delay = (-Math.random() * 16).toFixed(1), rot = Math.round(Math.random() * 60 - 30), spin = Math.round(Math.random() * 120 - 60);
      const blur = depth < .3 ? 'filter:blur(1.5px);' : '';
      const top = reduce ? `top:${(Math.random() * 90).toFixed(1)}%;` : '';
      html += `<img src="img/foto${(i % FOTOS) + 1}.jpg" alt="" style="left:${left.toFixed(1)}%;${top}width:${size}px;opacity:${(.45 + depth * .55).toFixed(2)};${blur}z-index:${Math.round(depth * 10)};--r:${rot}deg;--s:${spin}deg;animation-duration:${dur}s;animation-delay:${delay}s">`;
    }
    rain.innerHTML = html;
  };
  makeRain();

  // Tocar la esfera: el gato suena
  bauble.addEventListener('click', () => {
    lvid.muted = !lvid.muted; lvid.play().catch(() => {});
    bauble.setAttribute('aria-label', lvid.muted ? 'Ponerle sonido al gato' : 'Quitarle el sonido al gato');
    $('bhint').textContent = lvid.muted ? 'Toca la esfera para oírlo' : 'Toca otra vez para silenciarlo';
  });

  // Entrar a las velitas
  $('enter').addEventListener('click', () => {
    V.meow && V.meow(1.2);
    lvid.muted = true;
    land.classList.add('leave'); document.body.classList.remove('landing');
    setTimeout(() => { land.hidden = true; lvid.pause(); rain.innerHTML = ''; $('box').focus({ preventScroll: true }); }, reduce ? 0 : 900);
  });
})();
