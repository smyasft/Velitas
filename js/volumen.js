// Volumen general: baja a la vez todos los videos y todos los sonidos de la página.
window.V = window.V || {};
(() => {
  const $ = id => document.getElementById(id);
  const range = $('volRange'), btn = $('volBtn'), pct = $('volPct'), tip = $('volTip');
  let saved = null;
  try { saved = localStorage.getItem('velitas-vol'); } catch (e) {}
  let vol = saved !== null && !isNaN(+saved) ? +saved : .6, before = vol || .6;
  V.vol = vol;

  const icon = v => {
    const waves = v === 0 ? '<path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      : (v < .5 ? '<path d="M16 9.5a4 4 0 0 1 0 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
        : '<path d="M16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>');
    return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>${waves}</svg>`;
  };

  const apply = () => {
    V.vol = vol;
    document.querySelectorAll('video').forEach(v => { v.volume = vol; if (vol === 0) v.muted = true; });
    V.setSfxVolume && V.setSfxVolume(vol);
    range.value = Math.round(vol * 100); pct.textContent = Math.round(vol * 100) + '%';
    range.style.setProperty('--p', Math.round(vol * 100) + '%');
    btn.innerHTML = icon(vol);
    btn.setAttribute('aria-label', vol === 0 ? 'Activar el sonido' : 'Silenciar todo');
    try { localStorage.setItem('velitas-vol', vol); } catch (e) {}
  };

  // Cada video que arranca toma el volumen actual (iPhone solo permite silenciar o no)
  document.addEventListener('play', e => {
    if (e.target.tagName !== 'VIDEO') return;
    e.target.volume = vol; if (vol === 0) e.target.muted = true;
  }, true);

  const hideTip = () => tip.classList.remove('show');
  range.addEventListener('input', () => { vol = +range.value / 100; if (vol > 0) before = vol; apply(); hideTip(); });
  btn.addEventListener('click', () => { vol = vol === 0 ? before : 0; apply(); hideTip(); });
  $('volTipX').addEventListener('click', hideTip);

  apply();
  setTimeout(() => tip.classList.add('show'), 900);
  setTimeout(hideTip, 9000);
})();
