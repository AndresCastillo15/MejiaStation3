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

