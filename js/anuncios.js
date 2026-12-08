// ================= FOTOS (anuncios y regalo) =================
function foto(i) {
  if (FOTOS.length) return FOTOS[i % FOTOS.length];
  const c = document.createElement('canvas'); c.width = 240; c.height = 180; const g = c.getContext('2d');
  g.fillStyle = `hsl(${(i * 67) % 360},60%,40%)`; g.fillRect(0, 0, 240, 180);
  g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center';
  g.fillText('FOTO DE ' + NOMBRE.toUpperCase(), 120, 90); g.fillText('#' + (i % 8 + 1), 120, 124);
  return c.toDataURL();
}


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
