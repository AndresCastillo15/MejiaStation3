// ---------- audio sintético ----------
let AC;
const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
function tone(f, d = .15, type = 'sine', v = .08, at = 0, f2) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) {}
}
function noise(d = .3, v = .15, at = 0) {
  try {
    const a = ac(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v;
    s.connect(g).connect(a.destination); s.start(a.currentTime + at);
  } catch (e) {}
}
const sfx = {
  tick: () => tone(900, .05, 'triangle', .05),
  ok: () => { tone(600, .08, 'triangle'); tone(900, .12, 'triangle', .06, .07); },
  back: () => tone(500, .1, 'triangle', .05, 0, 300),
  boot: () => [261, 392, 523, 784].forEach((f, i) => tone(f, 2.4, 'sine', .05, i * .3)),
  welcome: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'sine', .06, i * .1)),
  trophy: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .35, 'triangle', .07, i * .09)),
  hit: () => { noise(.25, .25); tone(140, .25, 'square', .1, 0, 50); },
  scare: () => { noise(1, .5); tone(90, 1, 'sawtooth', .2, 0, 40); tone(1400, .8, 'square', .08, 0, 300); },
  door: () => { noise(.15, .3); tone(70, .2, 'square', .15, 0, 40); },

  chest: () => {},
  sinluz: () => {},

  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'triangle', .07, i * .12))
};
// Control de efectos de sonido activos
const sonidosActivos = new Set();

function reproducirArchivoSonido(ruta) {
  const audio = new Audio(ruta);
  sonidosActivos.add(audio);

  audio.addEventListener('ended', () => sonidosActivos.delete(audio), { once: true });
  audio.addEventListener('error', () => sonidosActivos.delete(audio), { once: true });

  audio.play().catch(error => {
    console.warn('No se pudo reproducir el sonido:', ruta, error);
    sonidosActivos.delete(audio);
  });

  return audio;
}

function detenerSonidos() {
  sonidosActivos.forEach(audio => {
    audio.pause();
    audio.currentTime = 0;
  });

  sonidosActivos.clear();
}

// Conecta los sonidos configurados con sus archivos MP3
Object.keys(sfx).forEach(k => {
  const f = sfx[k];

  sfx[k] = () => {
    if (SONIDOS[k]) {
      return reproducirArchivoSonido(SONIDOS[k]);
    }

    return f();
  };
});

