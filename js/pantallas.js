// ---------- pantallas de carga y de juego ----------
async function loadScreen(txt, ms = 1600) {
  $('#ltext').textContent = txt;
  const b = $('#lbar i'); b.style.transition = 'none'; b.style.width = '0';
  $('#loading').classList.add('on'); await sleep(60);
  b.style.transition = 'width ' + ms + 'ms cubic-bezier(.3,.6,.4,1)'; b.style.width = '100%';
  await sleep(ms + 250);
}
let stopFn = null;
function openScreen(g) {
  game = g; mode = 'game'; bgOn = false;
  $('#stitle').textContent = g.title; $('#sbody').innerHTML = '';
  $('#screen').classList.add('on'); stopFn = g.start($('#sbody')) || null;   // start devuelve su limpieza
}
function closeScreen() {
  if (stopFn) stopFn(); stopFn = null;
  if (game) game.onkey = null;
  game = null; $('#sbody').innerHTML = '';
  $('#screen').classList.remove('on'); mode = 'menu'; bgOn = true; buildMenu();
}
async function reopen(g) {                           // como cerrar y volver a abrir el juego
  if (busy) return; busy = true;
  if (stopFn) stopFn(); stopFn = null; if (game) game.onkey = null;
  await loadScreen('Cargando ' + g.title + '...', 1000);
  $('#sbody').innerHTML = ''; game = g; stopFn = g.start($('#sbody')) || null;
  $('#loading').classList.remove('on'); busy = false;
}
async function launch(it) {
  if (busy || mode !== 'menu') return;
  busy = true; sfx.ok();
  await loadScreen('Cargando ' + it.label + '…', it.g.fast ? 700 : 1700);
  if (it.locked) showAds(it.label + ' contiene anuncios'); else openScreen(it.g);
  $('#loading').classList.remove('on'); busy = false;
}

