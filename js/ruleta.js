// Ruleta gatuna: el botón del gato con la lengua afuera baraja fotos y suelta un video.
// 60 % sale el gato que se ríe, 40 % el otro.
window.V = window.V || {};
(() => {
  const $ = id => document.getElementById(id);
  const btn = $('spinBtn'), box = $('ruleta'), img = $('rimg'), vid = $('rvid'), title = $('rtitle'), again = $('ragain'), close = $('rclose');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FOTOS = ['img/ruleta1.jpg', 'img/ruleta2.jpg', 'img/ruleta3.jpg'];
  const PREMIOS = [
    { src: 'ruleta-risa.mp4', prob: .6, msg: '¡Te salió el gato que se ríe!' },
    { src: 'ruleta-otro.mp4', prob: .4, msg: '¡Te tocó el 40 %! Suerte rara.' }
  ];
  FOTOS.forEach(f => { const i = new Image(); i.src = f; }); // precarga para que no parpadee
  let timer = 0, spinning = false, lastFocus = null;

  const pick = () => {
    let r = Math.random(), acc = 0;
    for (const p of PREMIOS) { acc += p.prob; if (r < acc) return p; }
    return PREMIOS[PREMIOS.length - 1];
  };

  const spin = () => {
    if (spinning) return;
    spinning = true; clearTimeout(timer);
    vid.pause(); vid.hidden = true; img.hidden = false; again.hidden = true;
    title.textContent = 'Barajando gatos…';
    let k = Math.floor(Math.random() * FOTOS.length), delay = reduce ? 0 : 55;
    const step = () => {
      k = (k + 1) % FOTOS.length; img.src = FOTOS[k];
      img.classList.remove('bump'); void img.offsetWidth; img.classList.add('bump');
      V.tick(delay > 200);
      delay *= 1.13;
      if (delay < 360 && !reduce) timer = setTimeout(step, delay);
      else timer = setTimeout(reveal, reduce ? 0 : 380);
    };
    step();
  };

  const reveal = () => {
    const p = pick();
    V.chime();
    title.textContent = p.msg;
    img.hidden = true; vid.hidden = false; vid.src = p.src; vid.muted = false;
    box.querySelector('.slot').classList.remove('flash'); void vid.offsetWidth; box.querySelector('.slot').classList.add('flash');
    vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); });
    again.hidden = false; spinning = false;
  };

  const open = () => {
    if (V.modalOpen) return;
    lastFocus = document.activeElement; V.modalOpen = true;
    box.classList.add('open'); document.body.classList.add('modal');
    close.focus({ preventScroll: true });
    spin();
  };
  const shut = () => {
    if (!box.classList.contains('open')) return;
    clearTimeout(timer); spinning = false; vid.pause();
    box.classList.remove('open'); document.body.classList.remove('modal');
    V.modalOpen = false; V.cool = Date.now() + 700;
    if (lastFocus && lastFocus !== document.body) lastFocus.focus({ preventScroll: true });
  };

  btn.addEventListener('click', open);
  again.addEventListener('click', spin);
  close.addEventListener('click', shut);
  box.addEventListener('click', e => { if (e.target === box) shut(); });
  vid.addEventListener('ended', () => { title.textContent += ' ¿Otra vez?'; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) shut(); });
})();
