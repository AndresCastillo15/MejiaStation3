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

