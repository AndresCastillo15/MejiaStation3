// ================= CONFIGURA AQUÍ =================
const NOMBRE = 'Nicolás';
const MENSAJE = `Nico, que este año esté lleno de buenos juegos, buena música y gente que te quiere.

Gracias por ser buen amigo.
¡Feliz cumpleaños!`;
const MENSAJES_ANUNCIO = ['Feliz cumpleaños, ' + NOMBRE, 'Eres el mejor', 'Hoy es tu día', 'Gracias por ser tan buen amigo', 'Eres un crack', 'Otro año más de buenas partidas', 'Nunca cambies', 'Te lo mereces todo'];
const PRECIO_PREMIUM = 2500;
const FOTOS = [
    'FOTOS/foto1.jpg',
    'FOTOS/foto2.jpg'
];

const BIBLIOTECA = [
    {
        nombre: 'Mosca - NSQK',
        url: 'https://open.spotify.com/album/5CIFqAiWMZ4ZxS9BvUBC6Q'
    },
    {
        nombre: 'OMAKASE - Alvaro Dias',
        url: 'https://open.spotify.com/album/79TuXcubVSnQDvvvzEbIY2?si=l0cKrA2uS1mpfTJMETR2lw'
    },
    {
        nombre: 'Mi tercer álbum',
        url: 'PEGA_AQUI_EL_ENLACE'
    }
];
const GIFT_SONG = 'MUSICA/MARGOT - Nsqk.mp3';
const AD_MUSIC = 'SONIDOS/anuncios.mp3';
const SONIDOS = {};    // reemplaza sonidos: boot welcome tick ok back trophy hit scare door win. ej: { susto: 'sonidos/susto.mp3' }
// ==================================================

const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- progreso guardado ----------
const DEF = { best: 0, dev: 0, fnaf: 0, night: 1, fnafDone: 0, utkll: 0, utDone: 0, tloz: 0, zelda: 0, final: 0, tr: {}, money: 0, paid: {}, premium: 0, owned: {}, theme: '' };
const S = structuredClone(DEF);
try { Object.assign(S, JSON.parse(localStorage.getItem('ms3') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('ms3', JSON.stringify(S)); } catch (e) {} };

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
  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .5, 'triangle', .07, i * .12))
};
Object.keys(sfx).forEach(k => { const f = sfx[k]; sfx[k] = () => SONIDOS[k] ? new Audio(SONIDOS[k]).play().catch(() => {}) : f(); });

// ---------- trofeos y avisos ----------
const peso = n => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const toastQ = []; let toastBusy = false;
async function toast(title, sub, snd) {            // avisos en cola, uno tras otro
  toastQ.push([title, sub, snd]); if (toastBusy) return; toastBusy = true;
  while (toastQ.length) {
    const [a, b, s] = toastQ.shift(), t = $('#toast');
    t.innerHTML = `<b>${a}</b><span>${b}</span>`; t.classList.add('on'); if (s) s();
    await sleep(3400); t.classList.remove('on'); await sleep(500);
  }
  toastBusy = false;
}
function trophy(id, txt) { if (S.tr[id]) return; S.tr[id] = 1; save(); updInfo(); toast('Trofeo desbloqueado', txt, sfx.trophy); }
function reward(id, amt, txt) {                      // dinero por pasarte un juego (solo la primera vez)
  if (S.paid[id]) return; S.paid[id] = 1; S.money += amt; save(); updInfo(); toast('Ganaste ' + peso(amt), txt, sfx.ok);
}
let modalOpen = false;
function modal(title, body, cmd, alert) {
  return new Promise(res => {
    $('#mt').textContent = title; $('#mb').innerHTML = body;
    const c = $('#mc'); c.textContent = cmd || ''; c.style.display = cmd ? 'block' : 'none';
    $('#modal').classList.toggle('alert', !!alert);
    $('#modal').classList.add('on'); modalOpen = true;
    $('#mok').onclick = () => {
      if (!modalOpen) return;
      modalOpen = false; $('#modal').classList.remove('on'); sfx.ok(); res();
    };
    $('#mok').focus();
  });
}

// ---------- fondo animado de ondas ----------
const bg = $('#bg'), bx = bg.getContext('2d');
let W, H, hue = 275, hueT = 275, bgOn = true;
const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(.4, 1.8), p: rnd(0, 6) }));
function rs() { W = bg.width = innerWidth; H = bg.height = innerHeight; }
addEventListener('resize', rs); rs();
function drawBg(t) {
  requestAnimationFrame(drawBg);
  if (!bgOn) return;
  hue += (hueT - hue) * .03;
  const g = bx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(${hue},65%,36%)`); g.addColorStop(1, `hsl(${hue + 15},80%,9%)`);
  bx.fillStyle = g; bx.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) {
    const base = H * (.55 + k * .035), amp = H * (.07 + k * .014), sp = t * .0004 * (1 + k * .3);
    bx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = base + Math.sin(x * .003 + sp + k * 1.7) * amp + Math.sin(x * .007 - t * .0006 + k) * amp * .4;
      x ? bx.lineTo(x, y) : bx.moveTo(x, y);
    }
    for (let x = W; x >= 0; x -= 24) {
      bx.lineTo(x, base + H * .05 + Math.sin(x * .003 + sp + k * 1.7 + .6) * amp * 1.1 + Math.sin(x * .007 - t * .0006 + k + .4) * amp * .4);
    }
    bx.closePath(); bx.fillStyle = `rgba(255,255,255,${.055 - k * .01})`; bx.fill();
  }
  stars.forEach(s => {
    bx.fillStyle = `rgba(255,255,255,${.25 + .35 * Math.sin(t * .002 + s.p)})`;
    bx.fillRect(s.x * W, s.y * H, s.s, s.s);
  });
}
requestAnimationFrame(drawBg);

// ---------- utilidades de juego ----------
function loop(fn) {                         // bucle de animación; devuelve la función que lo detiene
  let id, last = performance.now();
  const f = ts => { id = requestAnimationFrame(f); fn(Math.max(0, Math.min((ts - last) / 1000, .05)), ts / 1000); last = ts; };
  id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
}
function pxCanvas(el, w, h, hint) {
  el.innerHTML = `<canvas class="px" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}"></canvas><div class="hint">${hint}</div>`;
  return { c: el.firstChild, g: el.firstChild.getContext('2d'), hint: el.lastChild };
}
function spr(g, s, cx, cy, pal, flip) {     // sprite en texto, centrado. pal: color único o mapa letra -> color
  const ox = Math.round(cx - s[0].length / 2), oy = Math.round(cy - s.length / 2);
  s.forEach((row, y) => { for (let x = 0; x < row.length; x++) {
    const ch = row[flip ? row.length - 1 - x : x]; if (ch === '.') continue;
    g.fillStyle = typeof pal === 'string' ? pal : pal[ch]; g.fillRect(ox + x, oy + y, 1, 1);
  } });
}

// ---------- estado global, teclas ----------
let mode = 'boot', game = null, busy = false;
const keys = {};
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range') {
    if (e.key === 'Escape' && mode === 'game') closeScreen();
    return;
  }
  if (modalOpen) { if (e.key === 'Enter' || e.key === ' ') $('#mok').click(); e.preventDefault(); return; }
  keys[e.code] = 1;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (mode === 'boot') return bootKey();
  if (mode === 'ads') { if (e.key === 'Escape') closeAds(); return; }
  if (mode === 'game') {
    if (e.key === 'Escape') { sfx.back(); closeScreen(); return; }
    if (game && game.onkey) game.onkey(e);
    return;
  }
  if (mode === 'menu') menuKey(e);
});
addEventListener('keyup', e => { keys[e.code] = 0; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
$('#sexit').onclick = () => { sfx.back(); closeScreen(); };

// ---------- arranque: MejiaStation 3 ----------
let bootStage = 0, skipBoot = false;
const w = ms => skipBoot ? 0 : sleep(ms);
function bootKey() { if (bootStage >= 2) skipBoot = true; else if (!bootStage) boot(); }
$('#boot').onclick = bootKey;
async function boot() {
  bootStage = 1;
  try { ac().resume(); } catch (e) {}
  $('#bhint').style.display = 'none';
  $('#b1').classList.add('on'); await sleep(2300);
  $('#b1').classList.remove('on'); await sleep(900);
  bootStage = 2; sfx.boot();
  $('#boot').classList.add('clear'); hueT = 275;
  $('#b2').classList.add('on'); await w(3800);
  $('#b2').classList.remove('on');
  $('#boot').classList.remove('on'); await w(500);
  hueT = menuHue();
  $('#xmb').classList.add('on'); mode = 'menu'; buildMenu(); sfx.welcome();
}

const menuHue = () => THEMES[S.theme] ?? 215 + Math.sin(new Date().getHours() / 24 * 6.28) * 35;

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

// ---------- menú tipo XMB ----------
const ico = {
  pad: '<svg viewBox="0 0 48 48"><path d="M12 18h24a8 8 0 0 1 8 9l-1.5 8a4 4 0 0 1-7 1.5L32 32H16l-3.5 4.500a4 4 0 0 1-7-1.500L4 27a8 8 0 0 1 8-9z"/><path d="M14 22v6M11 25h6"/><circle cx="32" cy="23" r="1.500"/><circle cx="36" cy="26" r="1.500"/></svg>',
  note: '<svg viewBox="0 0 48 48"><path d="M18 36V10l20-4v26"/><circle cx="12" cy="36" r="6"/><circle cx="32" cy="32" r="6"/></svg>',
  term: '<svg viewBox="0 0 48 48"><rect x="5" y="8" width="38" height="32" rx="4"/><path d="M13 20l7 6-7 6M24 33h10"/></svg>',
  gift: '<svg viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="22" rx="2"/><path d="M4 12h40v6H4zM24 12v28M24 12c-6-8-14-2-8 0M24 12c6-8 14-2 8 0"/></svg>',
  bolt: '<svg viewBox="0 0 48 48"><path d="M28 4L10 28h12l-4 16 20-26H26z"/></svg>',
  bag: '<svg viewBox="0 0 48 48"><path d="M10 16h28l-2 25H12z"/><path d="M17 20v-4a7 7 0 0 1 14 0v4"/></svg>',
  heart: '<svg viewBox="0 0 48 48"><path d="M24 40C8 28 6 18 12 13c5-4 10-1 12 4 2-5 7-8 12-4 6 5 4 15-12 27z"/></svg>',
  moon: '<svg viewBox="0 0 48 48"><path d="M32 6a18 18 0 1 0 10 28A15 15 0 0 1 32 6z"/><path d="M16 22h.1M22 30h.1"/></svg>',
  shovel: '<svg viewBox="0 0 48 48"><path d="M30 6l12 12M34 10L18 26M18 26l-8 4-4 10 10-4 4-8z"/></svg>'
};
let ci = 0, ii = 0, CATS = [];
function cats() {
  const c = [
    { name: 'Juegos', icon: ico.pad, items: [
      { label: 'Alma Roja', icon: ico.heart, g: DODGE, desc: () => 'Esquiva todo. ¿Llegarás a 500 puntos?' },
      { label: 'Noches en Pizza Mejía', icon: ico.moon, g: FNAF, locked: !S.fnaf, desc: () => S.fnaf ? 'Sobrevive 2 noches.' : 'Contiene anuncios.' },
      { label: 'Ultrakill Mini', icon: ico.bolt, g: ULTRA, locked: !S.utkll, desc: () => S.utkll ? 'Mata, esquiva y mantén el estilo.' : 'Contiene anuncios.' },
      { label: 'La Pradera Enterrada', icon: ico.shovel, g: ZELDA, locked: !S.tloz, desc: () => S.tloz ? 'Hay un tesoro bajo tus pies. Y algo más.' : 'Contiene anuncios.' }
    ] },
    { name: 'Música', icon: ico.note, items: [{ label: 'Spotify', g: MUSIC, fast: 1, desc: () => S.premium ? 'Premium: sin anuncios.' : 'Plan Free: con anuncios.' }] },
    { name: 'Tienda', icon: ico.bag, items: [{ label: 'Tienda de objetos', g: SHOPUI, fast: 1, desc: () => 'Temas y coleccionables para tu consola.' }] }
  ];
  if (S.dev) c.push({ name: 'Consola', icon: ico.term, items: [{ label: 'Terminal de desarrollador', g: TERM, fast: 1, desc: () => 'Introduce comandos de liberación.' }] });
  if (S.final) c.push({ name: 'Regalo', icon: ico.gift, items: [{ label: 'Para ' + NOMBRE, g: GIFT, desc: () => 'Un último mensaje.' }] });
  return c;
}
function buildMenu() {
  CATS = cats();
  ci = Math.min(ci, CATS.length - 1);
  $('#cats').innerHTML = CATS.map((c, i) => `<div class="cat" data-i="${i}"><div class="ci">${c.icon}</div><div class="cn">${c.name}</div></div>`).join('');
  buildItems(); updInfo(); renderShelf();
}
function buildItems() {
  const c = CATS[ci]; ii = Math.min(ii, c.items.length - 1);
  $('#items').innerHTML = c.items.map((it, j) =>
    `<div class="it" data-j="${j}"><div class="ic">${it.icon || c.icon}</div><div><div class="lb">${it.label}</div><div class="ds">${it.desc()}</div></div></div>`).join('');
  updMenu();
}
function updMenu() {
  [...$('#cats').children].forEach((el, i) => {
    const d = i - ci; el.style.transform = `translateX(${d * 130}px) scale(${d ? 1 : 1.2})`; el.classList.toggle('sel', !d);
  });
  [...$('#items').children].forEach((el, j) => {
    const d = j - ii; el.style.transform = `translateY(${d < 0 ? d * 76 - 6 : d > 0 ? d * 76 + 40 : 0}px) scale(${d ? .9 : 1})`; el.classList.toggle('sel', !d);
  });
}
function selCat(i) { if (i < 0 || i >= CATS.length || i === ci) return; ci = i; ii = 0; sfx.tick(); updMenu(); buildItems(); }
function selItem(j) { if (j < 0 || j >= CATS[ci].items.length || j === ii) return; ii = j; sfx.tick(); updMenu(); }
function menuKey(e) {
  if (e.key === 'ArrowRight') selCat(ci + 1);
  else if (e.key === 'ArrowLeft') selCat(ci - 1);
  else if (e.key === 'ArrowDown') selItem(ii + 1);
  else if (e.key === 'ArrowUp') selItem(ii - 1);
  else if (e.key === 'Enter' || e.key === ' ') launch(CATS[ci].items[ii]);
}
$('#cats').onclick = e => { const d = e.target.closest('.cat'); if (d && mode === 'menu') selCat(+d.dataset.i); };
$('#items').onclick = e => {
  const d = e.target.closest('.it'); if (!d || mode !== 'menu') return;
  +d.dataset.j === ii ? launch(CATS[ci].items[ii]) : selItem(+d.dataset.j);
};
function updInfo() {
  $('#clock').textContent = new Date().toLocaleString('es-CO', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  $('#trophies').textContent = 'Trofeos ' + Object.keys(S.tr).length;
  $('#money').textContent = peso(S.money);
}
setInterval(updInfo, 15000);

// ================= JUEGO 1: ALMA ROJA (estilo Deltarune, pixel art) =================
const SPR = {
  heart: ['.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'],
  dot: ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'],
  dia: ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..'],
  star: ['..X..', '..X..', 'XXXXX', '.XXX.', '.X.X.']
};
const DODGE = {
  title: 'Alma Roja',
  start(el) {
    const { c, g } = pxCanvas(el, 320, 200, 'Flechas o WASD, o arrastra con el dedo. Esc para salir');
    const BX = 85, BY = 38, BW = 150, BH = 104;           // caja de combate
    let hx, hy, hp, inv, t, bl, over, paused, tm, ptr;
    const lvl = () => 1 + Math.floor(t / 8);              // sube cada 8 s
    const score = () => Math.floor(t * 10);

    function reset() {
      hx = BX + BW / 2; hy = BY + BH / 2; hp = 20; inv = 0; t = 0; bl = []; over = false; paused = false;
      tm = { aim: 1, ring: 4, wall: 6, home: 8, rain: 10 };
    }
    const push = (x, y, a, v, k, home) => bl.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k, home });
    const edge = () => {
      const s = Math.random() * 4 | 0, u = Math.random();
      return s === 0 ? [BX - 8, BY + u * BH] : s === 1 ? [BX + BW + 8, BY + u * BH] : s === 2 ? [BX + u * BW, BY - 8] : [BX + u * BW, BY + BH + 8];
    };
    const spawn = {
      aim() { const [x, y] = edge(); push(x, y, Math.atan2(hy - y, hx - x) + rnd(-.25, .25), 38 + lvl() * 6, 0); },
      ring() {
        const [x, y] = edge(), n = 8 + lvl(), o = Math.random() * 6;
        for (let i = 0; i < n; i++) push(x, y, o + i / n * 6.283, 30 + lvl() * 3, 2);
      },
      wall() {
        const gap = Math.floor(rnd(1, 8)), v = 32 + lvl() * 3, side = Math.random() < .5;
        for (let i = 0; i < 9; i++) if (Math.abs(i - gap) > 1) {
          if (side) push(BX + 8 + i * (BW - 16) / 8, BY - 8, 1.5708, v, 1);
          else push(BX - 8, BY + 8 + i * (BH - 16) / 8, 0, v, 1);
        }
      },
      home() { const [x, y] = edge(); push(x, y, Math.atan2(hy - y, hx - x), 26, 3, 3.2); },
      rain() { for (let i = 0; i < 5; i++) push(BX + rnd(4, BW - 4), BY - 6 - i * 14, 1.5708, 50 + lvl() * 3, 0); }
    };
    const every = { aim: () => Math.max(.3, 1.1 - lvl() * .08), ring: () => 4.2, wall: () => 4.8, home: () => 5.5, rain: () => 6 };
    const from = { ring: 2, wall: 3, home: 4, rain: 5 };

    function update(dt) {
      t += dt;
      for (const k in tm) {
        if ((from[k] || 1) > lvl()) continue;
        tm[k] -= dt; if (tm[k] <= 0) { spawn[k](); tm[k] = every[k](); }
      }
      let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
      let dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
      if (dx && dy) { dx *= .707; dy *= .707; }
      hx += dx * 72 * dt; hy += dy * 72 * dt;
      if (ptr) { hx += (ptr.x - hx) * Math.min(1, dt * 14); hy += (ptr.y - hy) * Math.min(1, dt * 14); }
      hx = Math.max(BX + 4, Math.min(BX + BW - 4, hx)); hy = Math.max(BY + 4, Math.min(BY + BH - 4, hy));
      bl.forEach(b => {
        if (b.home > 0) {
          b.home -= dt; const a = Math.atan2(hy - b.y, hx - b.x), v = Math.hypot(b.vx, b.vy);
          b.vx += (Math.cos(a) * v - b.vx) * dt * 2; b.vy += (Math.sin(a) * v - b.vy) * dt * 2;
        }
        b.x += b.vx * dt; b.y += b.vy * dt;
      });
      bl = bl.filter(b => b.x > BX - 30 && b.x < BX + BW + 30 && b.y > BY - 30 && b.y < BY + BH + 30);
      inv = Math.max(0, inv - dt);
      if (!inv && bl.some(b => Math.hypot(b.x - hx, b.y - hy) < 4.2)) {
        hp -= 5; inv = 1.2; sfx.hit();
        if (hp <= 0) { over = true; if (score() > S.best) { S.best = score(); save(); } }
      }
      if (score() >= 500 && !S.dev) unlock();
    }
    async function unlock() {
      S.dev = 1; save(); paused = true;
      trophy('dev', '500 puntos en Alma Roja'); reward('dodge', 1000, 'Alma Roja');
      await modal('Consola de desarrollador', 'Alcanzaste 500 puntos y ganaste $1.000. Se desbloqueó la <b>Consola</b> en el menú principal.<br>Para quitar los anuncios de <i>Noches en Pizza Mejía</i>, escribe este comando:', 'debloat -fnaf.exe');
      paused = false;
    }

    function draw() {
      g.fillStyle = '#0a0412'; g.fillRect(0, 0, 320, 200);
      g.fillStyle = '#1c0a2e';
      const o = (t * 12) % 20;
      for (let x = -o; x < 320; x += 20) g.fillRect(Math.round(x), 0, 1, 200);
      for (let y = o; y < 200; y += 20) g.fillRect(0, Math.round(y), 320, 1);
      g.fillStyle = '#000'; g.fillRect(BX, BY, BW, BH);
      bl.forEach(b => spr(g, b.k === 1 ? SPR.dia : b.k === 3 ? SPR.star : SPR.dot, b.x, b.y, b.k === 1 ? '#4df' : b.k === 3 ? '#fd4' : '#fff'));
      if (!over && (inv <= 0 || Math.floor(inv * 14) % 2)) spr(g, SPR.heart, hx, hy, '#ff2a2a');
      g.fillStyle = '#fff';
      g.fillRect(BX - 2, BY - 2, BW + 4, 2); g.fillRect(BX - 2, BY + BH, BW + 4, 2);
      g.fillRect(BX - 2, BY - 2, 2, BH + 4); g.fillRect(BX + BW, BY - 2, 2, BH + 4);
      g.font = 'bold 10px monospace'; g.textBaseline = 'top'; g.textAlign = 'left';
      g.fillText('PTS ' + score(), 8, 8); g.fillText('NIV ' + lvl(), 8, 22);
      g.textAlign = 'right'; g.fillText('MEJOR ' + Math.max(S.best, score()), 312, 8);
      g.textAlign = 'left'; g.fillText('HP', 100, 158);
      g.fillStyle = '#a00'; g.fillRect(118, 158, 60, 9);
      g.fillStyle = '#ff0'; g.fillRect(118, 158, Math.max(0, hp) * 3, 9);
      g.fillStyle = '#fff'; g.fillText(Math.max(0, hp) + ' / 20', 184, 158);
      if (over) {
        g.fillStyle = '#000c'; g.fillRect(BX, BY, BW, BH);
        g.fillStyle = '#fff'; g.textAlign = 'center';
        g.font = 'bold 16px monospace'; g.fillText('GAME OVER', 160, 74);
        g.font = 'bold 10px monospace'; g.fillText('PTS ' + score(), 160, 98); g.fillText('Enter: reintentar', 160, 116);
      }
    }
    const pt = e => { const r = c.getBoundingClientRect(); ptr = { x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 200 / r.height }; };
    c.onpointerdown = e => { if (over) reset(); pt(e); };
    c.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') pt(e); };
    c.onpointerup = () => { ptr = null; };
    this.onkey = e => { if (over && (e.key === 'Enter' || e.key === 'r')) reset(); };
    reset();
    return loop(dt => { if (!over && !paused) update(dt); draw(); });
  }
};

// ================= JUEGO 2: NOCHES EN PIZZA MEJIA (mecánica tipo FNAF 1) =================
// Personajes originales: Conejo y Gallina (puertas), Zorro (cala, corre por la izquierda), Oso (el más lento, solo avanza si no lo miras).
const CAMS = ['Escenario', 'Comedor', 'Cocina', 'Cala del zorro', 'Pasillo izq.', 'Pasillo der.', 'Baños', 'Almacén'];
const ROUTES = { r: [1, 2, 8, 5, 'D'], h: [1, 2, 3, 7, 6, 'D'], o: [1, 2, 3, 6, 'D'] };   // cámaras por las que pasa; D = puerta
const SIDE = { r: 'L', h: 'R', o: 'R' };
const INTERVAL = { r: 4.97, h: 5.01, o: 3.5 };
const CFG = {
  1: { r: 5, h: 5, z: 3, o: 0, len: 90, dr: .28 },
  2: { r: 8, h: 8, z: 5, o: 3, len: 105, dr: .32 },
  3: { r: 10, h: 10, z: 6, o: 12, len: 120, dr: .36 }
};
const BASE = { r: '#5b6fb8', h: '#d8b032', z: '#b5622c', o: '#7a5232' };
const MAPC = { 4: [0, 0, 1], 1: [1, 0, 2], 3: [3, 0, 1], 8: [0, 1, 1], 2: [1, 1, 2], 7: [3, 1, 1], 5: [0, 2, 1], 6: [3, 2, 1] };   // col, fila, ancho en el minimapa
const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'];

const FNAF = {
  title: 'Noches en Pizza Mejía',
  start(el) {
    el.innerHTML = `<canvas class="hd" id="fc" width="640" height="360"></canvas>
      <div class="row"><button class="fb" id="bq">Puerta izq [Q]</button><button class="fb" id="ba">Luz izq [A]</button>
      <button class="fb" id="bs">Cámaras [Espacio]</button><button class="fb" id="bd">Luz der [D]</button><button class="fb" id="be">Puerta der [E]</button></div>
      <div class="row" id="fb2" style="visibility:hidden">${CAMS.map((n, i) => `<button class="fb" id="c${i + 1}" title="${n}">CAM ${i + 1}</button>`).join('')}</div>`;
    const c = $('#fc'), g = c.getContext('2d');
    let night, cfg, t, power, dL, dR, lL, lR, cam, sel, A, phase, phT, kind, pOut, pOutT, dAL, dAR, dead = false;

    // ---------- primitivas ----------
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
    const tri = (a, b, c2, d, e, f, col) => poly([[a, b], [c2, d], [e, f]], col);
    const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const ell = (x, y, rx, ry, col, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
    const sh = (col, f) => { const n = parseInt(col.slice(1), 16); return `rgb(${(n >> 16 & 255) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; };

    // ---------- animatrónicos ----------
    function critter(x, y, s, k, mode) {              // mode: office (silueta oscura), cam, scare
      const f = mode === 'scare' ? 1 : mode === 'cam' ? .6 : .3, col = sh(BASE[k], f), dk = sh(BASE[k], f * .55), lt = sh('#efe3c8', f), red = sh('#cc2222', f);
      g.save(); g.translate(x, y); g.scale(s, s);
      ell(0, 40, 28, 40, col); ell(-32, 38, 8, 26, col, .15); ell(32, 38, 8, 26, col, -.15);   // torso y brazos
      if (k !== 'z') ell(0, 50, 17, 22, k === 'h' ? sh('#e8a0b8', f) : lt);                     // panza (babero en la gallina)
      if (k === 'r') { R(-19, -78, 11, 44, col); R(8, -78, 11, 44, col); R(-16, -72, 5, 32, sh('#e8a0b8', f)); R(11, -72, 5, 32, sh('#e8a0b8', f)); }
      if (k === 'h') { tri(-12, -36, -4, -36, -8, -56, red); tri(-4, -38, 4, -38, 0, -60, red); tri(4, -36, 12, -36, 8, -56, red); }
      if (k === 'z') { tri(-24, -30, -17, -64, -3, -38, col); tri(24, -30, 17, -64, 3, -38, col); tri(-19, -36, -16, -56, -9, -40, dk); tri(19, -36, 16, -56, 9, -40, dk); }
      if (k === 'o') { circ(-19, -36, 9, col); circ(19, -36, 9, col); circ(-19, -36, 4, dk); circ(19, -36, 4, dk); }
      circ(0, -18, 22, col);                                                                    // cabeza
      if (k === 'z') { R(-22, -40, 44, 7, red); circ(-9, -22, 9, sh('#111111', f)); ell(0, -8, 12, 9, lt); }
      if (k === 'o') { ell(0, -8, 13, 10, lt); circ(0, -12, 3, '#000'); tri(-14, -36, 14, -36, 0, -76, sh('#dd3344', f)); circ(0, -76, 4, sh('#ffdd44', f)); }
      if (k === 'h') tri(-9, -16, 9, -16, 0, 0, sh('#e8801a', f));
      if (k === 'r') { circ(-15, -12, 5, dk); circ(15, -12, 5, dk); }
      if (k === 'r' || k === 'o') { tri(-14, 12, 0, 18, -14, 24, red); tri(14, 12, 0, 18, 14, 24, red); circ(0, 18, 3, sh('#771111', f)); }   // moño
      const eye = mode === 'scare' ? '#ff3030' : '#ffffff';
      [-9, 9].forEach(ex => { if (k === 'z' && ex < 0) return; circ(ex, -22, mode === 'scare' ? 6.5 : 5, eye); if (mode !== 'scare') circ(ex, -22, 2, '#000'); });
      if (mode === 'scare') {
        R(-16, -9, 32, 17, '#100000');
        for (let i = 0; i < 5; i++) { tri(-16 + i * 6.4, -9, -9.6 + i * 6.4, -9, -12.8 + i * 6.4, 0, '#fff'); tri(-16 + i * 6.4, 8, -9.6 + i * 6.4, 8, -12.8 + i * 6.4, -1, '#ddd'); }
      } else if (k !== 'h') R(-8, -5, 16, 2, dk);
      g.restore();
    }

    // ---------- control ----------
    function fresh(n) {
      night = n; cfg = CFG[n]; t = 0; power = 100; dL = dR = lL = lR = cam = false; sel = 1; dAL = dAR = 0; pOut = false;
      A = { r: { pos: 0, tm: 4.97, atk: 0 }, h: { pos: 0, tm: 5.01, atk: 0 }, o: { pos: 0, tm: 3.5, atk: 0 }, z: { st: 0, tm: 5.5, run: 0 } };
      phase = 'intro'; phT = 2.8; sync();
    }
    function sync() {
      [['bq', dL], ['ba', lL], ['bs', cam], ['bd', lR], ['be', dR]].forEach(([id, v]) => $('#' + id).classList.toggle('on', v));
      $('#fb2').style.visibility = cam ? 'visible' : 'hidden';
      for (let i = 1; i <= 8; i++) $('#c' + i).classList.toggle('on', sel === i);
    }
    const ok = () => phase === 'play' && !pOut;
    const act = {
      dl() { if (ok()) { dL = !dL; sfx.door(); sync(); } },
      dr() { if (ok()) { dR = !dR; sfx.door(); sync(); } },
      ll() { if (ok() && !cam) { lL = !lL; if (lL) lR = false; tone(120, .1, 'square', .05); sync(); } },
      lr() { if (ok() && !cam) { lR = !lR; if (lR) lL = false; tone(120, .1, 'square', .05); sync(); } },
      cam() { if (ok()) { cam = !cam; if (cam) lL = lR = false; sfx.tick(); sync(); } },
      sel(i) { if (ok() && cam) { sel = i; sfx.tick(); sync(); } }
    };
    $('#bq').onclick = act.dl; $('#be').onclick = act.dr; $('#ba').onclick = act.ll; $('#bd').onclick = act.lr; $('#bs').onclick = act.cam;
    for (let i = 1; i <= 8; i++) $('#c' + i).onclick = () => act.sel(i);
    const map = { KeyQ: 'dl', KeyE: 'dr', KeyA: 'll', KeyD: 'lr', Space: 'cam' };
    this.onkey = e => {
      if (map[e.code]) act[map[e.code]]();
      else if (/^Digit[1-8]$/.test(e.code)) act.sel(+e.code[5]);
      else if (phase === 'dead' && e.key === 'Enter') fresh(night);
    };
    c.onclick = () => { if (phase === 'dead') fresh(night); };

    const atDoor = k => ROUTES[k][A[k].pos] === 'D';
    const doorOcc = side => ['r', 'h', 'o'].find(k => SIDE[k] === side && atDoor(k));
    function scare(k) { phase = 'scare'; phT = 1.4; kind = k; cam = false; sfx.scare(); sync(); }
    function update(dt) {
      dAL += ((dL ? 1 : 0) - dAL) * Math.min(1, dt * 9); dAR += ((dR ? 1 : 0) - dAR) * Math.min(1, dt * 9);
      if (phase === 'intro') { phT -= dt; if (phT <= 0) phase = 'play'; return; }
      if (phase === 'scare') { phT -= dt; if (phT <= 0) phase = 'dead'; return; }
      if (phase !== 'play') return;
      t += dt;
      if (t >= cfg.len) return won();
      power -= (1 + dL + dR + lL + lR + cam) * cfg.dr * dt;
      if (power <= 0 && !pOut) { power = 0; pOut = true; pOutT = rnd(6, 10); dL = dR = lL = lR = cam = false; tone(60, 1.5, 'sawtooth', .15, 0, 30); sync(); }
      if (pOut) { pOutT -= dt; if (pOutT <= 0) scare('o'); return; }
      ['r', 'h', 'o'].forEach(k => {
        const ai = cfg[k], o = A[k], route = ROUTES[k], closed = SIDE[k] === 'L' ? dL : dR;
        if (!ai) return;
        if (atDoor(k)) {                              // en la puerta: ataca o se retira
          if ((o.atk -= dt) <= 0) { if (closed) { o.pos = route.length - 2; noise(.1, .1); } else scare(k); }
        } else if ((o.tm -= dt) <= 0) {
          o.tm = INTERVAL[k];
          const watched = k === 'o' && cam && sel === route[o.pos];   // el Oso se queda quieto si lo miras
          const next = route[o.pos + 1];
          if (!watched && Math.random() * 20 < ai && !(next === 'D' && doorOcc(SIDE[k]))) { o.pos++; noise(.12, .06); if (atDoor(k)) o.atk = rnd(4, 8); }
        }
      });
      const z = A.z;
      if (z.st < 3) {
        if ((z.tm -= dt) <= 0) { z.tm = 5.5; if (!(cam && sel === 4) && Math.random() * 20 < cfg.z && ++z.st === 3) z.run = rnd(4, 12); }
      } else if ((z.run -= dt) <= 0) {                // el zorro corre por el pasillo izquierdo
        if (dL) { z.st = 1; power = Math.max(0, power - 5); noise(.4, .3); tone(80, .3, 'square', .2); } else scare('z');
      }
    }
    async function won() {
      phase = 'win'; sfx.win();
      await sleep(3300); if (dead) return;
      if (night === 1) { S.night = 2; save(); fresh(2); return; }
      if (night === 2) {
        const first = !S.fnafDone; S.fnafDone = 1; S.night = 3; save();
        if (first) {
          trophy('fnaf2', 'Sobreviviste 2 noches');
          await modal('ALERTA DE SEGURIDAD', 'Se detectó actividad no autorizada en el sistema. Para parchear la vulnerabilidad y eliminar los anuncios de <i>utkll.bat</i>, ejecuta en la consola. Puedes seguir con la noche 3 después:', 'debloat -utkll.bat', true);
        }
        if (!dead) fresh(3);
        return;
      }
      reward('fnaf', 1500, 'Noches en Pizza Mejía'); trophy('fnaf3', 'Sobreviviste 3 noches');
      if (!dead) closeScreen();
    }

    // ---------- escenas ----------
    const vig = g.createRadialGradient(320, 180, 110, 320, 180, 430);
    vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.78)');
    function win(x, y, w, h, light, occ, dn) {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      R(x, y, w, h, light ? '#9db8de' : '#040404');
      if (light) { R(x, y + h - 40, w, 40, '#7d97bd'); R(x + w / 2 - 2, y, 4, h, '#8aa4cc'); }
      if (light && occ) critter(x + w / 2, y + h / 2 + 12, 1.1, occ, 'office');
      const dh = h * dn; R(x, y, w, dh, '#3b3f46');
      for (let yy = y + 8; yy < y + dh; yy += 14) R(x, yy, w, 3, '#2b2f35');
      g.restore(); g.strokeStyle = '#4a3b30'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
    }
    function office(now) {
      R(0, 0, 640, 250, '#1a1513'); R(0, 250, 640, 110, '#0d0b0a');
      for (let i = 0; i < 8; i++) R(0, 262 + i * 14, 640, 1, '#161210');
      for (let i = 0; i < 16; i++) tri(i * 42, 0, i * 42 + 42, 0, i * 42 + 21, 24, i % 2 ? '#7a2230' : '#2a5a6a');   // banderines
      R(230, 60, 180, 120, '#2a1f19'); R(240, 70, 160, 100, '#3d2c21'); circ(290, 120, 18, '#5a4636'); circ(350, 120, 18, '#5a4636');
      R(190, 76, 34, 44, '#3a2f2a'); circ(207, 90, 6, '#c9a06a'); R(204, 96, 6, 14, '#c9a06a'); R(196, 100, 22, 2, '#c9a06a');      // dibujo infantil
      R(416, 76, 34, 44, '#2f3a3a'); circ(433, 92, 8, '#d8b032'); R(420, 108, 26, 6, '#3a7a3a');
      const hr = Math.min(5, Math.floor(t / cfg.len * 6)), ang = hr * Math.PI / 6 - Math.PI / 2;           // reloj de pared
      circ(320, 40, 15, '#d8d0c0'); g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(320, 40); g.lineTo(320 + Math.cos(ang) * 8, 40 + Math.sin(ang) * 8); g.moveTo(320, 40); g.lineTo(320, 28); g.stroke();
      win(20, 60, 130, 190, lL, doorOcc('L'), dAL); win(490, 60, 130, 190, lR, doorOcc('R'), dAR);
      R(170, 250, 300, 60, '#2b211b'); R(170, 250, 300, 6, '#3b2d24');
      R(275, 212, 90, 42, '#0a0a0c'); R(280, 217, 80, 32, '#12301a'); for (let i = 0; i < 5; i++) R(284 + i * 14, 244 - ((i * 7 + now * 3 | 0) % 18), 8, 3, '#2f7a46');
      g.save(); g.translate(196, 232); g.rotate(now * 18); R(-14, -2, 28, 4, '#888'); R(-2, -14, 4, 28, '#888'); g.restore(); circ(196, 232, 3, '#444');
      R(222, 238, 30, 12, '#d8d0c0'); R(226, 241, 22, 1, '#999'); R(226, 244, 18, 1, '#999'); R(258, 240, 12, 10, '#222');          // papeles y teléfono
      R(382, 244, 14, 8, '#a5603a'); ell(389, 242, 9, 6, '#f0a0c0'); R(388, 230, 2, 10, '#ffe08a'); circ(389, 228, 2 + Math.sin(now * 12) * .6, '#ffb030');   // pastelito
      circ(436, 240, 10, '#6a4a2a'); circ(430, 231, 4, '#6a4a2a'); circ(442, 231, 4, '#6a4a2a');                                   // peluche
      circ(30, 296, 18, '#a22'); R(30, 314, 1, 40, '#777'); circ(612, 292, 18, '#27a'); R(612, 310, 1, 44, '#777');                // globos
      if (pOut) { R(0, 0, 640, 360, 'rgba(0,0,0,.94)'); if (Math.random() < .6) { circ(300, 190, 4, '#fff'); circ(340, 190, 4, '#fff'); } }
      else { g.fillStyle = vig; g.fillRect(0, 0, 640, 360); }
    }
    function hall(flip) {
      g.save(); if (flip) { g.translate(640, 0); g.scale(-1, 1); }
      R(40, 44, 560, 292, '#0c120e');
      poly([[40, 44], [240, 130], [240, 250], [40, 336]], '#17261e'); poly([[600, 44], [400, 130], [400, 250], [600, 336]], '#142018');
      poly([[40, 336], [240, 250], [400, 250], [600, 336]], '#101812'); R(240, 130, 160, 120, '#070b08');
      poly([[70, 120], [130, 142], [130, 222], [70, 246]], '#3a3a58'); poly([[150, 150], [200, 170], [200, 214], [150, 230]], '#58423a');
      poly([[570, 120], [510, 142], [510, 222], [570, 246]], '#2a4a3a');
      for (let i = 0; i < 5; i++) tri(70 + i * 24, 70 + i * 6, 90 + i * 24, 74 + i * 6, 78 + i * 24, 90 + i * 6, i % 2 ? '#7a2230' : '#2a5a6a');   // banderines en perspectiva
      circ(320, 60, 6, '#cfc'); g.restore();
    }
    function room(id) {            // fondo de cada cámara, dentro del recuadro (40,44)-(600,336)
      if (id === 1) {
        R(40, 44, 560, 292, '#241f33'); R(40, 250, 560, 86, '#171320'); R(40, 44, 70, 206, '#5e1a34'); R(530, 44, 70, 206, '#5e1a34');
        for (let i = 0; i < 5; i++) { R(48 + i * 13, 44, 2, 206, '#44122a'); R(534 + i * 13, 44, 2, 206, '#44122a'); }
        R(130, 196, 380, 56, '#43365e'); R(130, 246, 380, 8, '#2c2342');
        g.save(); g.globalAlpha = .07; [230, 320, 410].forEach(x => poly([[x - 8, 44], [x + 8, 44], [x + 60, 196], [x - 60, 196]], '#fff')); g.restore();
        g.fillStyle = '#e8c14a'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText('FELIZ CUMPLE, ' + NOMBRE.toUpperCase(), 320, 92);
        for (let i = 0; i < 9; i++) tri(150 + i * 42, 102, 172 + i * 42, 102, 161 + i * 42, 122, i % 2 ? '#d33' : '#3a8');
        [[160, 170], [480, 176], [200, 150]].forEach(([x, y]) => circ(x, y, 3, '#ffd24a'));
      } else if (id === 2) {
        R(40, 44, 560, 292, '#1d2622');
        for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) R(40 + i * 40, 220 + j * 29, 40, 29, (i + j) % 2 ? '#222c27' : '#18201c');
        for (let i = 0; i < 14; i++) tri(40 + i * 40, 44, 80 + i * 40, 44, 60 + i * 40, 68, i % 2 ? '#7a2230' : '#2a5a6a');
        [[100, 100, '#d33'], [152, 90, '#38d'], [500, 96, '#3b5'], [552, 108, '#dc3']].forEach(([x, y, col]) => { circ(x, y, 16, col); R(x, y + 16, 1, 44, '#999'); });
        R(250, 84, 140, 70, '#2a3a52'); R(258, 92, 124, 54, '#35496a'); circ(320, 119, 14, '#d8b032');
        [110, 270, 430].forEach(x => {
          R(x, 252, 100, 12, '#6b4a2a'); R(x + 10, 264, 8, 44, '#4a321c'); R(x + 82, 264, 8, 44, '#4a321c');
          tri(x + 38, 252, x + 62, 252, x + 50, 220, '#d33'); circ(x + 50, 220, 3, '#fd4'); ell(x + 18, 252, 12, 3, '#ddd'); circ(x + 82, 247, 5, '#e8a0b8');
        });
      } else if (id === 3) {
        R(40, 44, 560, 292, '#0d110e'); R(60, 230, 480, 14, '#2a302b'); R(60, 244, 480, 92, '#151a16');
        R(80, 110, 200, 6, '#2a302b'); R(80, 160, 200, 6, '#2a302b'); [110, 160, 210, 250].forEach(x => { ell(x, 102, 14, 8, '#3a413b'); ell(x, 152, 12, 8, '#343a35'); });
        R(360, 170, 130, 60, '#1a1f1b'); circ(390, 168, 10, '#222'); circ(440, 168, 10, '#222'); circ(475, 168, 8, '#222');
        for (let i = 0; i < 6; i++) { R(300 + i * 18, 60, 1, 50 + (i % 3) * 14, '#444'); R(296 + i * 18, 110 + (i % 3) * 14, 9, 14, '#3a3f3b'); }
        R(500, 250, 60, 70, '#1e2420');
      } else if (id === 4) {
        const gap = [0, 36, 96, 200][A.z.st], px = 220;
        R(40, 44, 560, 292, '#1a1a24'); R(40, 260, 560, 76, '#11111a'); R(px - 14, 80, 228, 260, '#2a2a38');
        R(px, 90, 200, 250, '#05050a');
        if (A.z.st === 1) { circ(310, 200, 4, '#fff'); circ(330, 200, 4, '#fff'); }
        if (A.z.st === 2) critter(320, 230, .9, 'z', 'cam');
        R(px, 90, (200 - gap) / 2, 250, '#5a1f2e'); R(px + 200 - (200 - gap) / 2, 90, (200 - gap) / 2, 250, '#5a1f2e');
        [0, 1, 2].forEach(i => { R(px + 20 + i * 4, 120 + i * 50, 2, 40, '#7a2f40'); R(px + 160 - i * 4, 120 + i * 50, 2, 40, '#7a2f40'); });
        R(270, 52, 100, 22, '#d8c8a0'); g.fillStyle = '#222'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText('FUERA DE SERVICIO', 320, 67);
        [[90, 120], [520, 150], [110, 220]].forEach(([x, y]) => circ(x, y, 3, '#ffd24a'));
      } else if (id === 5 || id === 6) hall(id === 6);
      else if (id === 7) {
        R(40, 44, 560, 292, '#1b2a2e'); for (let i = 0; i < 20; i++) R(40 + i * 28, 44, 1, 292, '#16222a'); for (let j = 0; j < 11; j++) R(40, 44 + j * 28, 560, 1, '#16222a');
        [0, 1, 2].forEach(i => { R(120 + i * 110, 110, 86, 160, '#2c3f45'); R(120 + i * 110, 258, 86, 12, '#121c20'); circ(196 + i * 110 - 12, 190, 3, '#9ab'); });
        R(470, 150, 90, 70, '#6a8890'); R(472, 152, 86, 66, '#3a5058'); R(474, 224, 86, 22, '#aab'); R(500, 246, 10, 50, '#778');
        R(100, 58, 80, 20, '#d8c8a0'); g.fillStyle = '#222'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('BAÑOS', 140, 73);
      } else if (id === 8) {
        R(40, 44, 560, 292, '#1a1712'); R(40, 270, 560, 66, '#120f0b');
        [120, 190, 260].forEach((y, j) => { R(60, y, 300, 6, '#4a3a28'); [0, 1, 2, 3, 4].forEach(i => R(70 + i * 56, y - 34 + (i % 2) * 6, 44, 34 - (i % 2) * 6, ['#7a5a2a', '#5a3a1e', '#8a6a3a', '#6a4a24', '#4a2e18'][(i + j) % 5])); });
        R(450, 230, 50, 64, '#2a3a4a'); R(455, 222, 40, 8, '#556'); R(520, 120, 6, 170, '#6a5a44'); R(500, 124, 46, 4, '#8a7a60');
        circ(320, 70, 8, '#fd8'); g.save(); g.globalAlpha = .1; poly([[316, 78], [324, 78], [380, 330], [260, 330]], '#ffd'); g.restore();
      }
    }
    function minimap() {
      const X = 468, Y = 246; R(X - 4, Y - 4, 136, 80, 'rgba(0,0,0,.8)'); g.font = 'bold 11px monospace'; g.textAlign = 'center';
      for (const id in MAPC) {
        const [cc, rr, s] = MAPC[id], x = X + cc * 32, y = Y + rr * 24, w = s * 32 - 2;
        R(x, y, w, 22, +id === sel ? '#c9a227' : '#2a3a2f'); g.fillStyle = +id === sel ? '#000' : '#cfc'; g.fillText(id, x + w / 2, y + 15);
      }
      R(X + 32, Y + 48, 62, 22, '#555'); g.fillStyle = '#fff'; g.fillText('TU', X + 63, Y + 63);
    }
    function camView(now) {
      R(30, 14, 580, 332, '#050805'); g.save(); g.beginPath(); g.rect(40, 44, 560, 292); g.clip();
      room(sel);
      const here = ['r', 'h', 'o'].filter(k => ROUTES[k][A[k].pos] === sel), hall2 = sel === 5 || sel === 6;
      here.forEach((k, i) => critter(320 + (i - (here.length - 1) / 2) * 120, hall2 ? 190 : 170, hall2 ? .8 : .95, k, 'cam'));
      R(40, 44, 560, 292, 'rgba(10,50,25,.22)'); g.restore();
      for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.02, .12)})`; g.fillRect(rnd(40, 600), rnd(44, 336), rnd(2, 40), 1); }
      g.fillStyle = '#fff'; g.font = 'bold 17px monospace'; g.textAlign = 'left'; g.fillText('CAM ' + sel + ' · ' + CAMS[sel - 1], 50, 36);
      if (Math.floor(now * 2) % 2) circ(585, 30, 6, '#e22');
      minimap();
    }
    function hud() {
      g.fillStyle = '#fff'; g.font = 'bold 20px monospace'; g.textAlign = 'right';
      g.fillText(HOURS[Math.min(5, Math.floor(t / cfg.len * 6))], 626, 28);
      g.font = '14px monospace'; g.fillText('Noche ' + night, 626, 48);
      g.textAlign = 'left'; g.font = 'bold 16px monospace'; g.fillText('Energía: ' + Math.ceil(power) + '%', 14, 340);
      const u = Math.min(6, 1 + dL + dR + lL + lR + cam);
      for (let i = 0; i < u; i++) R(14 + i * 14, 346, 10, 10, i < 2 ? '#3d3' : i < 4 ? '#dd3' : '#d33');
    }
    function big(txt, sub, col) {
      R(0, 0, 640, 360, '#000'); g.fillStyle = col || '#fff'; g.textAlign = 'center';
      g.font = '300 56px sans-serif'; g.fillText(txt, 320, 190); g.font = '18px sans-serif'; g.fillStyle = '#aaa'; g.fillText(sub, 320, 230);
    }
    function draw(now) {
      if (phase === 'intro') return big('12:00 AM', 'Noche ' + night);
      if (phase === 'win') return big('6:00 AM', 'Noche ' + night + ' superada', '#fc4');
      if (phase === 'dead') return big('GAME OVER', 'Enter o clic para reintentar la noche ' + night, '#e33');
      if (phase === 'scare') { R(0, 0, 640, 360, '#100'); g.save(); g.translate(rnd(-12, 12), rnd(-12, 12)); critter(320, 250, 3.4, kind, 'scare'); g.restore(); return; }
      office(now); if (cam) camView(now); hud();
    }
    fresh(S.night);
    const stop = loop((dt, tt) => { update(dt); draw(tt); });
    return () => { dead = true; stop(); };
  }
};

// ================= JUEGO 3: ULTRAKILL MINI (arena desde arriba, estilo sangre y estilo) =================
const UPAL = { r: '#e03030', c: '#6ff', f: '#7a5a3a', y: '#ff0', d: '#778', e: '#f33' };
const U_PLAYER = ['..rrrr..', '.rrrrrr.', 'rrccccrr', 'rrrrrrrr', 'rrrrrrrr', '.rr..rr.', '.rr..rr.'];
const U_FILTH = ['.fffff.', 'fyfffyf', 'fffffff', 'fffffff', '.fffff.', '.f.f.f.'];
const U_DRONE = ['.ddddd.', 'dd.e.dd', 'ddddddd', '.d...d.'];

const ULTRA = {
  title: 'Ultrakill Mini',
  start(el) {
    const { c, g } = pxCanvas(el, 320, 200, 'WASD mover. Mouse apuntar. Clic disparar. Espacio esquivar. Elimina 25 enemigos. Esc salir.');
    c.style.cursor = 'none';
    const GOAL = 25, RANKS = ['D', 'C', 'B', 'A', 'S'], RCOL = ['#888', '#4af', '#4f4', '#fa0', '#f33'];
    let p, bl, en, eb, pt, kills, style, hp, inv, spawnT, shake, over, won, fire, dashT, dashCd, dir, down = false, aim = { x: 160, y: 100 };

    function reset() {
      p = { x: 160, y: 100 }; bl = []; en = []; eb = []; pt = []; kills = 0; style = 0; hp = 100; inv = 0;
      spawnT = .5; shake = 0; over = won = false; fire = 0; dashT = 0; dashCd = 0; dir = { x: 1, y: 0 };
    }
    const burst = (x, y, n, col) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(20, 90); pt.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.3, .7), col }); } };
    function hit(d) {
      if (inv > 0 || dashT > 0) return;
      hp -= d; inv = .6; shake = 4; style = Math.max(0, style - 30); sfx.hit(); burst(p.x, p.y, 8, '#e03030');
      if (hp <= 0) over = true;
    }
    function dash() {
      if (dashCd > 0 || over || won) return;
      dashT = .16; dashCd = .9; tone(300, .15, 'sawtooth', .05, 0, 900);
    }
    async function win() {
      won = true; sfx.win(); reward('ut', 1000, 'Ultrakill Mini');
      if (S.utDone) return;
      S.utDone = 1; save(); trophy('ut', 'Nivel completado en Ultrakill Mini');
      await modal('Nivel completado', 'Eliminaste a todos y ganaste $1.000. Para quitar los anuncios de <i>tloz.bat</i>, escribe este comando en la consola:', 'debloat -tloz.bat');
    }
    function update(dt) {
      if (over || won) return;
      inv = Math.max(0, inv - dt); dashCd = Math.max(0, dashCd - dt); shake = Math.max(0, shake - dt * 12);
      style = Math.max(0, style - 9 * dt);
      let dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      let dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
      if (dx || dy) { const l = Math.hypot(dx, dy); dir = { x: dx / l, y: dy / l }; }
      const sp = dashT > 0 ? 240 : (dx || dy) ? 70 : 0;
      if (dashT > 0) dashT -= dt;
      p.x = Math.max(8, Math.min(312, p.x + dir.x * sp * dt)); p.y = Math.max(8, Math.min(192, p.y + dir.y * sp * dt));
      fire -= dt;
      if (down && fire <= 0) {                      // revólver: una bala rápida hacia el mouse
        fire = .22; const a = Math.atan2(aim.y - p.y, aim.x - p.x);
        bl.push({ x: p.x, y: p.y, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280 }); tone(700, .06, 'square', .04, 0, 200);
      }
      spawnT -= dt;
      if (spawnT <= 0 && en.length < 4 + Math.floor(kills / 6)) {
        const s = Math.random() * 4 | 0, u = Math.random();
        en.push({ x: s === 0 ? 4 : s === 1 ? 316 : u * 320, y: s === 2 ? 4 : s === 3 ? 196 : u * 200, drone: kills >= 5 && Math.random() < .4, hp: 0, sh: 1.5 });
        const e = en[en.length - 1]; e.hp = e.drone ? 3 : 2; spawnT = Math.max(.5, 1.6 - kills * .04);
      }
      en.forEach(e => {
        const d = Math.hypot(p.x - e.x, p.y - e.y) || 1, ux = (p.x - e.x) / d, uy = (p.y - e.y) / d;
        const sp2 = e.drone ? (d > 90 ? 30 : d < 60 ? -30 : 0) : 34 + kills * .6;
        e.x += ux * sp2 * dt; e.y += uy * sp2 * dt;
        if (!e.drone && d < 8) hit(15);
        if (e.drone && (e.sh -= dt) <= 0) { e.sh = 1.8; eb.push({ x: e.x, y: e.y, vx: ux * 75, vy: uy * 75 }); }
      });
      bl.forEach(b => {
        b.x += b.vx * dt; b.y += b.vy * dt;
        const e = en.find(e => Math.hypot(e.x - b.x, e.y - b.y) < 7);
        if (e) { e.hp--; b.dead = true; burst(b.x, b.y, 3, '#c22'); }
      });
      const dead = en.filter(e => e.hp <= 0);
      dead.forEach(e => {                            // la sangre cura y sube el estilo
        kills++; style = Math.min(100, style + 22); hp = Math.min(100, hp + 8); shake = 3; burst(e.x, e.y, 12, '#c22'); noise(.12, .15); tone(180, .15, 'square', .06, 0, 60);
      });
      en = en.filter(e => e.hp > 0);
      bl = bl.filter(b => !b.dead && b.x > 0 && b.x < 320 && b.y > 0 && b.y < 200);
      eb.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - p.x, b.y - p.y) < 4.5) { hit(10); b.dead = true; } });
      eb = eb.filter(b => !b.dead && b.x > -5 && b.x < 325 && b.y > -5 && b.y < 205);
      pt.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; }); pt = pt.filter(q => q.life > 0);
      if (kills >= GOAL) win();
    }
    function draw() {
      g.save(); g.translate(rnd(-shake, shake), rnd(-shake, shake));
      g.fillStyle = '#120405'; g.fillRect(-8, -8, 336, 216);
      g.fillStyle = '#2a0b0e'; for (let x = 20; x < 320; x += 20) g.fillRect(x, 0, 1, 200); for (let y = 20; y < 200; y += 20) g.fillRect(0, y, 320, 1);
      g.fillStyle = '#5a1a1a'; g.fillRect(0, 0, 320, 4); g.fillRect(0, 196, 320, 4); g.fillRect(0, 0, 4, 200); g.fillRect(316, 0, 4, 200);
      pt.forEach(q => { g.fillStyle = q.col; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); });
      en.forEach(e => spr(g, e.drone ? U_DRONE : U_FILTH, e.x, e.y, UPAL));
      g.fillStyle = '#ff6'; bl.forEach(b => g.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3));
      g.fillStyle = '#f80'; eb.forEach(b => g.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3));
      if (!over && (inv <= 0 || Math.floor(inv * 20) % 2)) {
        if (dashT > 0) { g.globalAlpha = .4; spr(g, U_PLAYER, p.x - dir.x * 8, p.y - dir.y * 8, UPAL); g.globalAlpha = 1; }
        spr(g, U_PLAYER, p.x, p.y, UPAL);
      }
      g.fillStyle = '#fff'; g.fillRect(Math.round(aim.x) - 4, Math.round(aim.y), 9, 1); g.fillRect(Math.round(aim.x), Math.round(aim.y) - 4, 1, 9);
      g.restore();
      const r = Math.min(4, Math.floor(style / 20));
      g.font = 'bold 10px monospace'; g.textBaseline = 'top'; g.textAlign = 'left';
      g.fillStyle = '#400'; g.fillRect(8, 8, 80, 8); g.fillStyle = '#e33'; g.fillRect(8, 8, Math.max(0, hp) * .8, 8);
      g.fillStyle = '#fff'; g.fillText('ELIMINADOS ' + kills + '/' + GOAL, 8, 20);
      g.font = 'bold 26px monospace'; g.textAlign = 'right'; g.fillStyle = RCOL[r]; g.fillText(RANKS[r], 312, 8);
      g.fillStyle = '#333'; g.fillRect(272, 38, 40, 3); g.fillStyle = RCOL[r]; g.fillRect(272, 38, 40 * (style % 20) / 20 + (r === 4 ? 40 : 0), 3);
      if (over || won) {
        g.fillStyle = '#000c'; g.fillRect(60, 70, 200, 60); g.fillStyle = '#fff'; g.textAlign = 'center';
        g.font = 'bold 14px monospace'; g.fillText(over ? 'HAS MUERTO' : 'NIVEL COMPLETADO', 160, 82);
        g.font = 'bold 9px monospace'; g.fillText('Enter: ' + (over ? 'reintentar' : 'jugar de nuevo'), 160, 106);
      }
    }
    const pt2 = e => { const r = c.getBoundingClientRect(); aim = { x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 200 / r.height }; };
    c.onpointermove = pt2; c.onpointerdown = e => { pt2(e); down = true; }; c.onpointerup = c.onpointerleave = () => { down = false; };
    this.onkey = e => { if (e.code === 'Space') dash(); else if ((over || won) && e.key === 'Enter') reset(); };
    reset();
    return loop(dt => { update(dt); draw(); });
  }
};

// ================= JUEGO 4: LA PRADERA ENTERRADA (aventura estilo Zelda con combate) =================
const ZPAL = { h: '#c88a3c', s: '#f2c79a', k: '#222', t: '#2a6fd6', p: '#8a5a2b', b: '#5a3a1e', d: '#8a5a1a', g: '#ffd23c', w: '#c9a06a', v: '#8a3fd0', V: '#c08cff', S: '#dfe8ff' };
const ZBODY = ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '..ssssss..', '..skssks..', '..ssssss..', '.tttttttt.', 'stttttttts', '.tttttttt.'];
const ZLEGS = [['..pp..pp..', '..pp..pp..', '..bb..bb..'], ['...pp.pp..', '..pp...pp.', '..bb...bb.']];
const ZPLAYER = ZLEGS.map(l => [...ZBODY, ...l]);
const ZSLIME = [['...vvvv...', '..vvvvvv..', '.vvvvvvvv.', 'vkvvvvvkvv', 'vVvvvvvVvv', '.vvvvvvvv.', '.vv.vv.vv.'], ['..........', '...vvvv...', '.vvvvvvvv.', 'vkvvvvvkvv', 'vvvvvvvvvv', 'vvvvvvvvvv', 'vvv.vv.vvv']];
const ZCHEST = ['.dddddddd.', 'dwwwwwwwwd', 'dwwwwwwwwd', 'dddddgdddd', 'dwwwggwwwd', 'dwwwwwwwwd', 'dddddddddd'];

const ZELDA = {
  title: 'La Pradera Enterrada',
  start(el) {
    const { g, hint } = pxCanvas(el, 256, 160, 'Flechas o WASD: mover. Espacio: cavar. X: espada. Los slimes no te dejarán trabajar en paz.');
    const CW = 16, CH = 10;
    // mapa: 0 pasto, 1 árbol (borde), 2 arbusto, 3 roca
    const map = Array.from({ length: CH }, (_, y) => Array.from({ length: CW }, (_, x) => {
      if (x === 0 || y === 0 || x === CW - 1 || y === CH - 1) return 1;
      if (x < 3 && y > CH - 4) return 0;
      const r = Math.random(); return r < .1 ? 2 : r < .15 ? 3 : 0;
    }));
    // el tesoro va en una casilla alcanzable y lejos del inicio (búsqueda en anchura)
    const dist = { '1,8': 0 }, q = [[1, 8]];
    for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (map[ny] && map[ny][nx] === 0 && !(k in dist)) { dist[k] = dist[x + ',' + y] + 1; q.push([nx, ny]); }
    }
    const keysFar = Object.keys(dist), far = keysFar.filter(k => dist[k] >= 9), pool = far.length ? far : keysFar;
    const [tx, ty] = pool[Math.random() * pool.length | 0].split(',').map(Number);
    const dug = new Set(), en = [];
    let px = 24, py = 136, fx = 1, fy = 0, hp = 3, inv = 0, swing = 0, down = 0, walk = 0, digs = 0, found = false, closed = false, eT = 1.5, parts = [];
    const blocked = (x, y) => (map[y >> 4] || [])[x >> 4] !== 0;
    const free = (x, y, r = 5) => ![[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]].some(([a, b]) => blocked(a, b));
    const puff = (x, y, col) => { for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28); parts.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, life: .4, col }); } };
    hint.textContent = 'Hay un tesoro enterrado en la pradera. Cava con Espacio y defiéndete con X. Te avisaré si estás cerca.';

    async function dig() {
      const tx0 = px >> 4, ty0 = py >> 4, k = tx0 + ',' + ty0;
      if (found || down) return;
      if (dug.has(k)) { hint.textContent = 'Ya cavaste aquí.'; return; }
      dug.add(k); digs++; noise(.12, .12); tone(150, .12, 'square', .06, 0, 80);
      if (tx0 === tx && ty0 === ty) {
        found = true; sfx.win(); hint.textContent = 'Encontraste un cofre.';
        S.zelda = 1; save(); trophy('zelda', 'Tesoro desenterrado'); reward('zelda', 1000, 'La Pradera Enterrada');
        await sleep(1400); if (closed) return;
        await modal('Tesoro encontrado', 'Ganaste $1.000. Dentro del cofre había un papel con el último comando. Escríbelo en la consola:', 'abrir -regalo.exe');
        return;
      }
      const d = Math.abs(tx0 - tx) + Math.abs(ty0 - ty);
      hint.textContent = `Cavaste ${digs} ${digs === 1 ? 'vez' : 'veces'}. ` + (d <= 1 ? 'Muy caliente.' : d <= 3 ? 'Caliente.' : d <= 6 ? 'Tibio.' : 'Frío.');
    }
    function slash() {
      if (swing > 0 || found || down) return;
      swing = .22; noise(.08, .1); tone(500, .1, 'sawtooth', .04, 0, 900);
      en.forEach(e => {
        const vx = e.x - px, vy = e.y - py, d = Math.hypot(vx, vy);
        if (d < 22 && vx * fx + vy * fy > 0) {
          e.hp--; e.hit = .25; sfx.hit();
          const nx = e.x + vx / d * 10, ny = e.y + vy / d * 10; if (free(nx, ny, 4)) { e.x = nx; e.y = ny; }
          if (e.hp <= 0) puff(e.x, e.y, '#c08cff');
        }
      });
      en.splice(0, en.length, ...en.filter(e => e.hp > 0));
    }
    this.onkey = e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ') dig(); else if (e.code === 'KeyX' || e.code === 'KeyJ') slash(); };

    function spawn() {
      for (let i = 0; i < 30; i++) {
        const x = 1 + Math.random() * 14 | 0, y = 1 + Math.random() * 8 | 0;
        if (map[y][x] === 0 && Math.hypot(x * 16 + 8 - px, y * 16 + 8 - py) > 80) { en.push({ x: x * 16 + 8, y: y * 16 + 8, hp: 2, hit: 0, wt: 0, a: 0, ph: rnd(0, 6) }); return; }
      }
    }
    function update(dt) {
      inv = Math.max(0, inv - dt); swing = Math.max(0, swing - dt); parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
      if (down > 0) { down -= dt; if (down <= 0 && !closed) { closed = true; reopen(ZELDA); } return; }
      if (found) return;
      let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
      let dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
      if (dx || dy) {
        const l = Math.hypot(dx, dy); dx /= l; dy /= l; walk += dt * 9;
        if (free(px + dx * 58 * dt, py)) px += dx * 58 * dt;
        if (free(px, py + dy * 58 * dt)) py += dy * 58 * dt;
        if (Math.abs(dx) >= Math.abs(dy)) { fx = Math.sign(dx); fy = 0; } else { fx = 0; fy = Math.sign(dy); }
      }
      if ((eT -= dt) <= 0 && en.length < 3) { spawn(); eT = 3.5; }
      en.forEach(e => {
        e.hit = Math.max(0, e.hit - dt); e.ph += dt * 6;
        const d = Math.hypot(px - e.x, py - e.y) || 1;
        if (d < 85) e.a = Math.atan2(py - e.y, px - e.x); else if ((e.wt -= dt) <= 0) { e.a = rnd(0, 6.28); e.wt = rnd(.8, 2); }
        const sp = d < 85 ? 26 : 12, nx = e.x + Math.cos(e.a) * sp * dt, ny = e.y + Math.sin(e.a) * sp * dt;
        if (free(nx, e.y, 4)) e.x = nx; else e.wt = 0;
        if (free(e.x, ny, 4)) e.y = ny; else e.wt = 0;
        if (d < 9 && !inv) {
          hp--; inv = 1.2; sfx.hit();
          const k = 9 / d, nx2 = px + (px - e.x) * k, ny2 = py + (py - e.y) * k;
          if (free(nx2, py)) px = nx2; if (free(px, ny2)) py = ny2;
          if (hp <= 0) down = 1.6;
        }
      });
    }
    function draw(t) {
      for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
        const X = i * 16, Y = j * 16, m = map[j][i];
        g.fillStyle = (i + j) % 2 ? '#54a038' : '#5aa63c'; g.fillRect(X, Y, 16, 16);
        if ((i * 7 + j * 13) % 5 === 0) { g.fillStyle = '#fff'; g.fillRect(X + 4, Y + 5, 1, 1); g.fillStyle = '#f6c'; g.fillRect(X + 11, Y + 10, 1, 1); }
        if (m === 1) { g.fillStyle = '#5a3a1e'; g.fillRect(X + 6, Y + 10, 4, 6); g.fillStyle = '#1f6b2a'; g.fillRect(X + 1, Y + 1, 14, 11); g.fillStyle = '#2d8a3a'; g.fillRect(X + 3, Y + 3, 6, 4); }
        if (m === 2) { g.fillStyle = '#2f8a34'; g.fillRect(X + 2, Y + 4, 12, 10); g.fillStyle = '#4cb552'; g.fillRect(X + 4, Y + 5, 5, 4); }
        if (m === 3) { g.fillStyle = '#777'; g.fillRect(X + 2, Y + 5, 12, 9); g.fillStyle = '#999'; g.fillRect(X + 4, Y + 6, 5, 3); }
        if (dug.has(i + ',' + j)) { g.fillStyle = '#4a2f12'; g.fillRect(X + 3, Y + 6, 10, 7); g.fillStyle = '#2b1a08'; g.fillRect(X + 4, Y + 8, 8, 4); }
      }
      if (found) { spr(g, ZCHEST, tx * 16 + 8, ty * 16 + 8 + Math.round(Math.sin(t * 6)), ZPAL); g.fillStyle = '#ff8'; g.fillRect(tx * 16 + 7, ty * 16 - 2 + ((t * 20) % 6 | 0), 2, 2); }
      en.forEach(e => {
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(e.x) - 5, Math.round(e.y) + 4, 10, 2);
        spr(g, ZSLIME[Math.sin(e.ph) > 0 ? 0 : 1], e.x, e.y, e.hit > 0 ? '#fff' : ZPAL);
      });
      if (!down) {
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(px) - 5, Math.round(py) + 6, 10, 2);
        if (!inv || Math.floor(inv * 16) % 2) spr(g, ZPLAYER[Math.floor(walk) % 2], px, py - 1, ZPAL, fx < 0);
        if (swing > 0) {                           // espada: arco de 100 grados
          g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(Math.atan2(fy, fx) + (.22 - swing) / .22 * 1.8 - .9);
          g.fillStyle = '#8a5a2b'; g.fillRect(5, -2, 3, 4); g.fillStyle = ZPAL.S; g.fillRect(8, -1, 11, 3); g.restore();
        }
      }
      parts.forEach(p => { g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
      for (let i = 0; i < 3; i++) spr(g, SPR.heart, 14 + i * 11, 10, i < hp ? '#e22' : '#522');
      if (down > 0) { g.fillStyle = '#000a'; g.fillRect(0, 62, 256, 36); g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('Caíste. Reiniciando el juego...', 128, 84); }
    }
    const stop = loop((dt, t) => { update(dt); draw(t); });
    return () => { closed = true; stop(); };
  }
};

// ================= TIENDA DE OBJETOS (temas y coleccionables para la consola) =================
const THEMES = { alma: 340, fnaf: 28, ultra: 0, zelda: 130 };      // tono del fondo de ondas
const CUPCAKE = ['....y....', '...yyy...', '....w....', '..ppppp..', '.ppppppp.', '.bbbbbbb.', '.bbbbbbb.', '..bbbbb..'];
const HEN = ['..rrr....', '.yyyyy...', 'yykyyyooo', 'yyyyyy.o.', '.yyyyyy..', '.yyyyyyy.', '.yyyyyyy.', '..yyyyy..', '...o.o...'];
const SHOP = [
  { id: 't_alma', name: 'Tema Alma Roja', game: 'Alma Roja', price: 700, theme: 'alma' },
  { id: 't_fnaf', name: 'Tema Pizzería', game: 'Noches en Pizza Mejía', price: 700, theme: 'fnaf' },
  { id: 't_ut', name: 'Tema Arena', game: 'Ultrakill Mini', price: 700, theme: 'ultra' },
  { id: 't_zelda', name: 'Tema Pradera', game: 'La Pradera Enterrada', price: 700, theme: 'zelda' },
  { id: 'd_heart', name: 'Alma de cristal', game: 'Alma Roja', price: 400, spr: SPR.heart, pal: '#ff2a2a' },
  { id: 'd_dia', name: 'Rombo helado', game: 'Alma Roja', price: 300, spr: SPR.dia, pal: '#44ddff' },
  { id: 'd_cup', name: 'Pastelito de cumple', game: 'Noches en Pizza Mejía', price: 500, spr: CUPCAKE, pal: { y: '#ffcc44', w: '#eeeeee', p: '#f0a0c0', b: '#a5603a' } },
  { id: 'd_hen', name: 'Gallina de peluche', game: 'Noches en Pizza Mejía', price: 500, spr: HEN, pal: { r: '#dd3333', y: '#e8c030', k: '#111111', o: '#e87a20' } },
  { id: 'd_filth', name: 'Filth embalsamado', game: 'Ultrakill Mini', price: 500, spr: U_FILTH, pal: UPAL },
  { id: 'd_drone', name: 'Drone de bolsillo', game: 'Ultrakill Mini', price: 500, spr: U_DRONE, pal: UPAL },
  { id: 'd_chest', name: 'Cofre de bolsillo', game: 'La Pradera Enterrada', price: 600, spr: ZCHEST, pal: ZPAL },
  { id: 'd_slime', name: 'Slime de peluche', game: 'La Pradera Enterrada', price: 400, spr: ZSLIME[0], pal: ZPAL }
];
function spriteCanvas(it, scale) {
  const c = document.createElement('canvas'), w = it.spr[0].length, h = it.spr.length;
  c.width = w; c.height = h; spr(c.getContext('2d'), it.spr, w / 2, h / 2, it.pal);
  c.style.cssText = `image-rendering:pixelated;width:${w * scale}px;height:${h * scale}px`; return c;
}
function renderShelf() {             // vitrina del menú principal: los coleccionables que compraste
  const s = $('#shelf'); s.innerHTML = '';
  SHOP.filter(it => it.spr && S.owned[it.id]).forEach(it => { const c = spriteCanvas(it, 4); c.title = it.name; s.appendChild(c); });
}
const SHOPUI = {
  title: 'Tienda de objetos', fast: 1,
  start(el) {
    let msg = '';
    const draw = () => {
      el.innerHTML = `<div id="shop"><div class="shead"><b>Saldo: ${peso(S.money)}</b><span>${msg}</span>${S.theme ? '<button class="fb" id="notheme">Quitar tema</button>' : ''}</div><div class="sgrid"></div></div>`;
      const grid = el.querySelector('.sgrid');
      if (S.theme) $('#notheme').onclick = () => { S.theme = ''; save(); hueT = menuHue(); draw(); };
      SHOP.forEach(it => {
        const own = S.owned[it.id], card = document.createElement('div'); card.className = 'sc';
        if (it.spr) card.appendChild(spriteCanvas(it, Math.floor(56 / it.spr.length) || 1));
        else { const sw = document.createElement('div'); sw.className = 'sw'; sw.style.background = `linear-gradient(hsl(${THEMES[it.theme]},65%,36%),hsl(${THEMES[it.theme] + 15},80%,9%))`; card.appendChild(sw); }
        card.insertAdjacentHTML('beforeend', `<div class="sn">${it.name}</div><div class="sg">${it.game}</div>`);
        const b = document.createElement('button'); b.className = 'fb';
        b.textContent = !own ? 'Comprar ' + peso(it.price) : it.theme ? (S.theme === it.theme ? 'Equipado' : 'Equipar') : 'En tu vitrina';
        b.onclick = () => {
          if (!own) {
            if (S.money < it.price) { msg = 'Te faltan ' + peso(it.price - S.money); sfx.back(); return draw(); }
            S.money -= it.price; S.owned[it.id] = 1; msg = 'Compraste ' + it.name; sfx.trophy();
          } else if (it.theme) { S.theme = it.theme; hueT = menuHue(); sfx.ok(); msg = ''; } else return;
          save(); updInfo(); draw();
        };
        card.appendChild(b); grid.appendChild(card);
      });
    };
    draw();
  }
};

// ================= TERMINAL DE DESARROLLADOR =================
const TERM = {
  title: 'Consola de desarrollador',
  start(el) {
    el.innerHTML = '<div id="term"><div id="tlog"></div><div id="tin"><span>mejia@ms3:~$</span><input id="tcmd" autocomplete="off" spellcheck="false"></div></div>';
    const log = $('#tlog'), inp = $('#tcmd');
    let dead = false, busyCmd = false;
    const print = s => { const d = document.createElement('div'); d.textContent = s; log.appendChild(d); log.scrollTop = 1e9; return d; };
    async function prog(label, done) {          // barra de progreso de mentira
      const d = print(label);
      for (let i = 0; i <= 20; i++) {
        if (dead) return false;
        d.textContent = label + '\n[' + '#'.repeat(i) + '.'.repeat(20 - i) + '] ' + i * 5 + '%'; log.scrollTop = 1e9; tone(300 + i * 25, .04, 'square', .02);
        await sleep(70);
      }
      print(done); return true;
    }
    // archivo con anuncios: requiere el flag `need` (o ninguno) y activa `flag`
    const debloat = (file, flag, need, why) => async () => {
      if (S[flag]) return print(file + ' ya está limpio.');
      if (need && !S[need]) return print(why);
      if (await prog('Eliminando anuncios de ' + file + '...', 'Listo.')) { S[flag] = 1; save(); trophy(flag, 'Anuncios eliminados: ' + file); }
    };
    const cmds = {
      help: () => print('Comandos: help, estado, clear\nAlgunos archivos tienen anuncios. Los desarrolladores saben cómo quitarlos.'),
      estado: () => print([['fnaf.exe', 'fnaf'], ['utkll.bat', 'utkll'], ['tloz.bat', 'tloz']].map(([n, f]) => n.padEnd(11) + (S[f] ? '[limpio]' : '[con anuncios]')).join('\n')),
      clear: () => { log.innerHTML = ''; },
      'debloat -fnaf.exe': debloat('fnaf.exe', 'fnaf'),
      'debloat -utkll.bat': debloat('utkll.bat', 'utkll', 'fnafDone', 'ERROR: acceso denegado. Falta una autorización de seguridad.'),
      'debloat -tloz.bat': debloat('tloz.bat', 'tloz', 'utDone', 'ERROR: acceso denegado. Falta una autorización de seguridad.'),
      'abrir -regalo.exe': async () => {
        if (!S.zelda) return print('ERROR: regalo.exe no encontrado.');
        if (!await prog('Descifrando regalo.exe...', 'Regalo desbloqueado.')) return;
        S.final = 1; save(); await sleep(900);
        if (!dead) { closeScreen(); ci = CATS.length - 1; ii = 0; buildMenu(); }
      },
      'reset -all': () => { Object.assign(S, structuredClone(DEF)); save(); updInfo(); print('Progreso borrado.'); }
    };
    inp.onkeydown = async e => {
      if (e.key !== 'Enter' || busyCmd) return;
      const raw = inp.value, cmd = raw.trim().toLowerCase().replace(/\s+/g, ' '); inp.value = '';
      print('mejia@ms3:~$ ' + raw);
      if (!cmd) return;
      busyCmd = true;
      if (cmds[cmd]) await cmds[cmd](); else print('comando no reconocido: ' + cmd + '. Escribe "help".');
      busyCmd = false;
    };
    print('MejiaOS Developer Console v1.0\nEscribe "help" para ver los comandos.\n');
    setTimeout(() => inp.focus(), 50);
    return () => { dead = true; };
  }
};

// ================= FOTOS (anuncios y regalo) =================
function foto(i) {
  if (FOTOS.length) return FOTOS[i % FOTOS.length];
  const c = document.createElement('canvas'); c.width = 240; c.height = 180; const g = c.getContext('2d');
  g.fillStyle = `hsl(${(i * 67) % 360},60%,40%)`; g.fillRect(0, 0, 240, 180);
  g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center';
  g.fillText('FOTO DE ' + NOMBRE.toUpperCase(), 120, 90); g.fillText('#' + (i % 8 + 1), 120, 124);
  return c.toDataURL();
}

// ================= SPOTIFY (Free con anuncios / Premium) =================
// El reproductor de Spotify vive fuera de la pantalla de juego para que la música siga al volver al menú.
const embed = u => u.split('?')[0].replace(/\/intl-[a-z-]+/, '').replace('open.spotify.com/', 'open.spotify.com/embed/');
let spotCur = -1;
const MUSIC = {
  title: 'Spotify',
  start(el) {
    el.innerHTML = '<div id="spot"><div id="slib"><div id="splan"></div><h3>TU BIBLIOTECA</h3></div><div id="smain"><p class="hint">Elige un álbum de tu biblioteca.</p></div></div>';
    const lib = $('#slib'), main = $('#smain');
    let wrap = $('#spotwrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'spotwrap'; document.body.appendChild(wrap); }
    const place = () => {
      const r = main.getBoundingClientRect();
      Object.assign(wrap.style, { left: r.left + 18 + 'px', top: r.top + 18 + 'px', width: r.width - 36 + 'px', height: r.height - 36 + 'px', visibility: spotCur >= 0 ? 'visible' : 'hidden' });
    };
    const mark = () => [...lib.querySelectorAll('.sl')].forEach((d, i) => d.classList.toggle('on', i === spotCur));
    const pick = i => {
      if (i !== spotCur) { spotCur = i; wrap.innerHTML = `<iframe src="${embed(BIBLIOTECA[i].url)}" allow="autoplay; encrypted-media; clipboard-write; fullscreen"></iframe>`; }
      mark(); requestAnimationFrame(place);
    };
    const plan = () => {
      const p = $('#splan');
      if (S.premium) { p.innerHTML = '<b>Spotify Premium</b><span>Sin anuncios</span>'; return; }
      p.innerHTML = '<b>Spotify Free</b><span>Verás anuncios al poner una canción.</span><button class="fb" id="sbuy"></button><span id="smoney"></span>';
      $('#smoney').textContent = 'Tu saldo: ' + peso(S.money);
      $('#sbuy').textContent = 'Comprar Premium ' + peso(PRECIO_PREMIUM);
      $('#sbuy').onclick = () => {
        if (S.money < PRECIO_PREMIUM) { $('#smoney').textContent = 'Te faltan ' + peso(PRECIO_PREMIUM - S.money) + '. Gana dinero pasándote los juegos.'; sfx.back(); return; }
        S.money -= PRECIO_PREMIUM; S.premium = 1; save(); updInfo(); toast('Spotify Premium', 'Ya no verás anuncios', sfx.win); plan();
      };
    };
    plan();
    if (!BIBLIOTECA.length) main.innerHTML = '<p class="hint">Agrega enlaces de Spotify en BIBLIOTECA, al inicio del código.</p>';
    BIBLIOTECA.forEach((b, i) => {
      const d = document.createElement('div'); d.className = 'sl'; d.textContent = b.nombre;
      d.onclick = () => {
        if (i === spotCur) return; sfx.tick();
        S.premium ? pick(i) : showAds('Spotify Free', () => pick(i), 'Hazte Premium para quitar los anuncios.');
      };
      lib.appendChild(d);
    });
    if (spotCur >= 0) pick(spotCur);
    addEventListener('resize', place);
    return () => { removeEventListener('resize', place); wrap.style.visibility = 'hidden'; };
  }
};

// ================= REGALO FINAL (cinematográfico) =================
const GIFT = {
  title: 'Para ' + NOMBRE,
  start(el) {
    const wrap = $('#spotwrap'); if (wrap) { wrap.innerHTML = ''; spotCur = -1; }   // corta Spotify
    el.innerHTML = `<div id="gift"><div class="gt" id="g1">siempre pensamos en ti...</div><div class="gt" id="g2">aunque no lo creas, siempre estuvimos ahí</div>
      <div id="env"><div class="ef"></div><div class="fl"></div></div><div id="ehint">haz clic en el sobre</div><div id="paper"></div><div id="gend">Esc para volver al menú</div></div>`;
    const root = $('#gift'), on = (id, v = true) => $(id).classList.toggle('on', v);
    let dead = false, audio = null;
    const w = async ms => { await sleep(ms); if (dead) throw 0; };
    if (GIFT_SONG) { audio = new Audio(GIFT_SONG); audio.volume = .7; audio.play().catch(() => {}); }

    function fly(i) {                          // una foto sale de detrás del texto, girando y alejándose, y se desvanece
      const d = document.createElement('div'); d.className = 'gp'; d.innerHTML = '<img alt="">'; d.firstChild.src = foto(i); root.appendChild(d);
      const a = i * 2.4 + rnd(-.4, .4), far = rnd(.65, .95) * Math.max(innerWidth, innerHeight), x = Math.cos(a) * far, y = Math.sin(a) * far * .75, r = rnd(-70, 70);
      const T = (k, s, rot) => `translate(-50%,-50%) translate(${x * k}px,${y * k}px) scale(${s}) rotate(${rot}deg)`;
      d.animate([
        { transform: T(0, .05, 0), opacity: 0, filter: 'blur(0px)' },
        { transform: T(.12, .7, r * .2), opacity: 1, filter: 'blur(0px)', offset: .12 },
        { transform: T(.7, 1.2, r * .8), opacity: .85, filter: 'blur(1px)', offset: .62 },
        { transform: T(1, 1.7, r), opacity: 0, filter: 'blur(8px)' }
      ], { duration: rnd(6500, 8500), easing: 'ease-in', fill: 'forwards' }).onfinish = () => d.remove();
    }
    (async () => {
      try {
        await w(1500); on('#g1'); await w(5500); on('#g1', false); await w(3000);
        on('#g2'); await w(4500);
        for (let i = 0; i < 18; i++) { fly(i); await w(650); }
        await w(5000); on('#g2', false); await w(3000);
        on('#env'); on('#ehint');
      } catch (e) { /* se cerró la pantalla */ }
    })();
    const env = $('#env');
    env.onclick = async () => {
      if (env.classList.contains('open') || !env.classList.contains('on')) return;
      env.classList.add('open'); on('#ehint', false); tone(220, .3, 'triangle', .04, 0, 330);
      try {
        await w(1100); env.classList.add('away');
        $('#paper').textContent = MENSAJE; on('#paper'); trophy('gift', 'Completaste MejiaStation 3');
        await w(7000); on('#gend');
      } catch (e) {}
    };
    return () => { dead = true; if (audio) audio.pause(); };
  }
};

// ================= ANUNCIOS (fotos por toda la pantalla, con mensajes variados) =================
let adTimers = [], adAudio = null, adPrev = 'menu', adAfter = null;
const adMsg = () => MENSAJES_ANUNCIO[Math.random() * MENSAJES_ANUNCIO.length | 0];
function showAds(name, after, sub = 'Los desarrolladores tienen sus trucos...') {
  adPrev = mode; adAfter = after; mode = 'ads'; const L = $('#ads'); let n = 0;
  L.innerHTML = `<div id="adtxt"><span id="adbig"></span><small>${name.toUpperCase()}<br>${sub}</small></div><button id="adx">Cerrar anuncios (Esc)</button>`;
  $('#adx').onclick = closeAds; L.classList.add('on');
  const big = () => { $('#adbig').textContent = adMsg(); };
  big(); adTimers.push(setInterval(big, 1500));
  const add = () => {
    const d = document.createElement('div');
    d.className = 'ad'; d.style.cssText = `width:${rnd(150, 260)}px;left:${rnd(-2, 85)}%;top:${rnd(-2, 78)}%;--r:${rnd(-9, 9)}deg`;
    d.innerHTML = '<div class="adh"><span></span><b>X</b></div><img alt="">';
    d.querySelector('span').textContent = adMsg().toUpperCase(); d.querySelector('img').src = foto(n++);
    d.querySelector('b').onclick = ev => { ev.stopPropagation(); d.remove(); add(); add(); sfx.hit(); };
    L.insertBefore(d, $('#adtxt'));
  };
  adTimers.push(setInterval(() => { if (L.querySelectorAll('.ad').length < 28) add(); }, 320));
  if (AD_MUSIC) { adAudio = new Audio(AD_MUSIC); adAudio.loop = true; adAudio.play().catch(() => {}); }
  else { const notes = [523, 659, 784, 659, 523, 784, 1047, 784]; let i = 0; adTimers.push(setInterval(() => tone(notes[i++ % 8], .18, 'square', .05), 220)); }
  adTimers.push(setTimeout(() => { $('#adx').style.display = 'block'; }, 4000));
}
function closeAds() {
  if ($('#adx').style.display !== 'block') return;   // los anuncios no se cierran de inmediato
  adTimers.forEach(t => { clearInterval(t); clearTimeout(t); }); adTimers = [];
  if (adAudio) { adAudio.pause(); adAudio = null; }
  $('#ads').classList.remove('on'); setTimeout(() => { $('#ads').innerHTML = ''; }, 500);
  mode = adPrev; sfx.back();
  const f = adAfter; adAfter = null; if (f) f();
}
