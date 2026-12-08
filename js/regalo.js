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

