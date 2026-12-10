// ---------- pantallas de carga y de juego ----------
async function loadScreen(txt, ms = 1600) {
  $('#ltext').textContent = txt;
  const b = $('#lbar i'); b.style.transition = 'none'; b.style.width = '0';
  $('#loading').classList.add('on'); await sleep(60);
  b.style.transition = 'width ' + ms + 'ms cubic-bezier(.3,.6,.4,1)'; b.style.width = '100%';
  await sleep(ms + 250);
}
const FADE_MS = 900;     // duración del desvanecimiento al cerrar un juego o el regalo
let stopFn = null, songAudio = null;
function stopSong(ms = 0) {                          // ms > 0: la música baja de volumen hasta apagarse
  const a = songAudio; songAudio = null; if (!a) return;
  if (!ms) return a.pause();
  const v0 = a.volume, t0 = performance.now(), id = setInterval(() => {
    const k = (performance.now() - t0) / ms; if (k >= 1) { clearInterval(id); a.pause(); } else a.volume = v0 * (1 - k);
  }, 40);
}
function playSong(key, fallback) {                    // canción de fondo del juego (MUSICA_JUEGOS en config.js)
  stopSong(); const f = MUSICA_JUEGOS[key] || MUSICA_JUEGOS[fallback]; if (!f) return;
  songAudio = new Audio(f); songAudio.loop = true; songAudio.volume = .5; songAudio.play().catch(() => {});
}
function openScreen(g) {
  game = g; mode = 'game'; bgOn = false;
  $('#stitle').textContent = g.title; $('#sbody').innerHTML = '';
  $('#screen').classList.add('on'); playSong(g.song); stopFn = g.start($('#sbody')) || null;   // start devuelve su limpieza
}
let closing = false;
async function closeScreen() {                        // la pantalla se desvanece y la música baja, y recién después se limpia el juego
  if (closing || mode !== 'game') return; closing = true; mode = 'fade'; bgOn = true;
  $('#screen').classList.remove('on'); stopSong(FADE_MS); await sleep(FADE_MS);
  if (stopFn) stopFn(); stopFn = null;
  if (game) game.onkey = null;
  game = null; $('#sbody').innerHTML = ''; mode = 'menu'; buildMenu(); closing = false;
}
async function reopen(g) {                           // como cerrar y volver a abrir el juego
  if (busy) return; busy = true;
  if (stopFn) stopFn(); stopFn = null; if (game) game.onkey = null;
  await loadScreen('Cargando ' + g.title + '...', 1000);
  $('#sbody').innerHTML = ''; game = g; playSong(g.song); stopFn = g.start($('#sbody')) || null;
  $('#loading').classList.remove('on'); busy = false;
}
async function launch(it) {
  if (busy || mode !== 'menu') return;
  busy = true; sfx.ok();
  await loadScreen('Cargando ' + it.label + '…', it.g.fast ? 700 : 1700);
  if (it.locked) showAds(it.label); else openScreen(it.g);
  $('#loading').classList.remove('on'); busy = false;
}