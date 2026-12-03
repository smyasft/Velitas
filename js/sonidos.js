// Sonidos sintetizados con WebAudio: nada de archivos extra.
window.V = window.V || {};
(() => {
  let ac = null, master = null;
  const ctx = () => {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = V.vol ?? 1; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume(); return ac;
    } catch (e) { return null; }
  };
  // Todos los sonidos pasan por aquí, así el control de volumen los baja también
  const out = () => master;
  V.setSfxVolume = v => { if (master) master.gain.value = v; };

  // Ruido filtrado: base del fósforo y del "fsss" al apagarse
  const noise = (dur, freq, q, vol, shape) => {
    const a = ctx(); if (!a) return;
    const b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const t = i / d.length; d[i] = (Math.random() * 2 - 1) * shape(t); }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.buffer = b; s.connect(f).connect(g).connect(out()); s.start();
  };

  V.scratch = () => noise(.09, 3200, 1.2, .25, t => 1 - t);
  V.strike = () => {
    noise(.35, 2400, .8, .55, t => Math.pow(1 - t, 2) * (t < .12 ? t / .12 : 1));
    setTimeout(() => noise(.6, 900, .6, .25, t => (1 - t) * .8), 120); // la llama que agarra
  };
  V.fizz = () => noise(.5, 5200, .7, .18, t => Math.pow(1 - t, 1.5));

  // Maullido: sierra con barrido de tono y filtro que "abre la boca"
  V.meow = (pitch = 1, delay = 0) => {
    const a = ctx(); if (!a) return;
    const t0 = a.currentTime + delay, d = .55 + Math.random() * .2;
    const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sawtooth'; f.type = 'lowpass'; f.Q.value = 6;
    o.frequency.setValueAtTime(420 * pitch, t0);
    o.frequency.linearRampToValueAtTime(780 * pitch, t0 + d * .35);
    o.frequency.linearRampToValueAtTime(380 * pitch, t0 + d);
    f.frequency.setValueAtTime(600, t0);
    f.frequency.linearRampToValueAtTime(2600, t0 + d * .3);
    f.frequency.linearRampToValueAtTime(700, t0 + d);
    lfo.frequency.value = 7; lg.gain.value = 12 * pitch; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.16, t0 + .05);
    g.gain.setValueAtTime(.16, t0 + d * .7); g.gain.linearRampToValueAtTime(0, t0 + d);
    o.connect(f).connect(g).connect(out());
    o.start(t0); lfo.start(t0); o.stop(t0 + d + .05); lfo.stop(t0 + d + .05);
  };

  // Clic corto de ruleta
  V.tick = (high = false) => {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'square'; o.frequency.value = high ? 1400 : 950;
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .05);
    o.connect(g).connect(out()); o.start(t); o.stop(t + .06);
  };

  // Campanitas para el resultado de la ruleta
  V.chime = () => {
    const a = ctx(); if (!a) return;
    [1318.5, 1568, 2093].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .09;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .6);
      o.connect(g).connect(out()); o.start(t); o.stop(t + .62);
    });
  };

  V.pop = () => {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.frequency.setValueAtTime(180 + Math.random() * 120, t); o.frequency.exponentialRampToValueAtTime(40, t + .3);
    g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
    o.connect(g).connect(out()); o.start(t); o.stop(t + .36);
    noise(.4, 1800, .5, .08, x => Math.pow(1 - x, 3));
  };
})();
