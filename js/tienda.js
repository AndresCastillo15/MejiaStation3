// ================= TIENDA DE OBJETOS (temas y coleccionables para la consola) =================
const THEMES = { alma: 340, fnaf: 28, ultra: 0, zelda: 130 };      // tono del fondo de ondas
const CUPCAKE = ['....y....', '...yyy...', '....w....', '..ppppp..', '.ppppppp.', '.bbbbbbb.', '.bbbbbbb.', '..bbbbb..'];
const HEN = ['..rrr....', '.yyyyy...', 'yykyyyooo', 'yyyyyy.o.', '.yyyyyy..', '.yyyyyyy.', '.yyyyyyy.', '..yyyyy..', '...o.o...'];
const SHOP = [
  { id: 't_alma', name: 'Tema Alma Roja', game: 'Alma Roja', price: 500, theme: 'alma' },
  { id: 't_fnaf', name: 'Tema Pizzería', game: 'Noches en Pizza Mejía', price: 500, theme: 'fnaf' },
  { id: 't_ut', name: 'Tema Arena', game: 'Ultrakill Mini', price: 500, theme: 'ultra' },
  { id: 't_zelda', name: 'Tema Pradera', game: 'La Pradera Enterrada', price: 500, theme: 'zelda' },
  { id: 'd_heart', name: 'Alma de cristal', game: 'Alma Roja', price: 300, spr: SPR.heart, pal: '#ff2a2a' },
  { id: 'd_dia', name: 'Rombo helado', game: 'Alma Roja', price: 200, spr: SPR.dia, pal: '#44ddff' },
  { id: 'd_cup', name: 'Pastelito de cumple', game: 'Noches en Pizza Mejía', price: 300, spr: CUPCAKE, pal: { y: '#ffcc44', w: '#eeeeee', p: '#f0a0c0', b: '#a5603a' } },
  { id: 'd_hen', name: 'Gallina de peluche', game: 'Noches en Pizza Mejía', price: 300, spr: HEN, pal: { r: '#dd3333', y: '#e8c030', k: '#111111', o: '#e87a20' } },
  { id: 'd_filth', name: 'Filth embalsamado', game: 'Ultrakill Mini', price: 300, spr: U_FILTH, pal: UPAL },
  { id: 'd_drone', name: 'Drone de bolsillo', game: 'Ultrakill Mini', price: 300, spr: U_DRONE, pal: UPAL },
  { id: 'd_chest', name: 'Cofre de bolsillo', game: 'La Pradera Enterrada', price: 400, spr: ZCHEST, pal: ZPAL },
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

// el dinero tiene que alcanzar para todo: Premium de Spotify + toda la tienda
console.assert(Object.values(PREMIOS).reduce((a, b) => a + b) >= PRECIO_PREMIUM + SHOP.reduce((a, it) => a + it.price, 0), 'Los premios no alcanzan para comprar todo');
