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
      { label: 'Noches en Pizza Mejía', icon: ico.moon, g: FNAF, locked: !S.fnaf, desc: () => S.fnaf ? 'Sobrevive 3 noches.' : 'Contiene anuncios.' },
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

