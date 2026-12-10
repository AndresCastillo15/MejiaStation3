// ================= REGALO FINAL =================
const GIFT = {
  title: 'Para ' + NOMBRE,
  start(el) {
    const wrap = $('#spotwrap'); if (wrap) { wrap.innerHTML = ''; spotCur = -1; }
    el.innerHTML = `<div id="gift"><div class="gt" id="g1">siempre pensamos en ti...</div><div class="gt" id="g2">aunque no lo creas, siempre estuvimos ahí</div>
      <div id="env"><div class="fr"><div class="ef"></div><div class="fl"></div></div><div class="eb"></div></div><div id="ehint">haz clic en el sobre</div><div id="paper"></div><div id="gend">Esc para volver al menú</div></div>`;
    const root = $('#gift'), on = (id, v = true) => $(id).classList.toggle('on', v);
    let dead = false, audio = null;
    const w = async ms => { await sleep(ms); if (dead) throw 0; };
    if (GIFT_SONG) { stopSong(); audio = songAudio = new Audio(GIFT_SONG); audio.volume = .7; audio.play().catch(() => {}); }   // songAudio: así baja de volumen al cerrar

    function fly(i) {                         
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
    const env = $('#env'); env.querySelector('.eb').textContent = GIFT_BACK;
    let stage = 0, ready = false, halt = false;
    env.onclick = async () => {
      if (stage || !env.classList.contains('on')) return;
      stage = 1;
      env.classList.add('open'); on('#ehint', false); tone(220, .3, 'triangle', .04, 0, 330);
      try {
        await w(1100); env.classList.add('away');
        $('#paper').textContent = MENSAJE; on('#paper'); trophy('gift', 'Completaste MejiaStation 3');
        await w(7000); ready = true; $('#ehint').textContent = 'haz clic otra vez'; $('#ehint').classList.add('low'); on('#ehint');
      } catch (e) {}
    };
    root.addEventListener('click', () => { if (stage === 1 && ready) finale(); });

    // ---------- final ----------
    const T = (rot = 0, sc = 1) => `translate(-50%,-50%) perspective(900px) rotateY(${rot}deg) scale(${sc})`;
    const loop_ = (ms, f) => (async () => { try { for (let i = 0; !halt; i++) { f(i); await w(typeof ms === 'function' ? ms() : ms); } } catch (e) {} })();
    function rise(i) {                  
      const d = document.createElement('div'); d.className = 'gp cr'; d.innerHTML = '<img alt="">'; d.firstChild.src = foto(i);
      d.style.left = (4 + (i % 3) * 20 + rnd(-2, 2)) + 'vw'; root.appendChild(d); const r = rnd(-6, 6);
      d.animate([{ transform: `translateY(105vh) rotate(${r}deg)`, opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translateY(-70vh) rotate(${r}deg)`, opacity: 0, filter: 'blur(3px)' }], { duration: 11000, easing: 'linear', fill: 'forwards' })   // aparece abajo y se desvanece al subir.onfinish = () => d.remove();
    }
    function balloon() {
      const b = document.createElement('div'); b.className = 'bl'; b.style.cssText = `left:${rnd(2, 96)}vw;--c:hsl(${rnd(0, 360) | 0},80%,58%)`; root.appendChild(b);
      b.animate([{ transform: 'translate(0,0) rotate(-4deg)' }, { transform: `translate(${rnd(-40, 40)}px,-60vh) rotate(5deg)`, offset: .5 }, { transform: `translate(${rnd(-40, 40)}px,-125vh) rotate(-4deg)` }],
        { duration: rnd(8000, 13000), easing: 'linear', fill: 'forwards' }).onfinish = () => b.remove();
    }
    function lights() {                    
      const L = document.createElement('div'); L.id = 'lights'; root.appendChild(L);
      const cols = ['#ff3b3b', '#ffd23c', '#3bd96a', '#3b9cff', '#ff5ad8', '#ff9a2e'], nx = Math.ceil(innerWidth / 38), ny = Math.ceil(innerHeight / 38), pts = [];
      for (let i = 0; i <= nx; i++) pts.push([i / nx * 100 + '%', '6px'], [i / nx * 100 + '%', 'calc(100% - 6px)']);
      for (let j = 1; j < ny; j++) pts.push(['6px', j / ny * 100 + '%'], ['calc(100% - 6px)', j / ny * 100 + '%']);
      pts.forEach(([x, y], k) => { const b = document.createElement('i'); b.style.cssText = `left:${x};top:${y};--c:${cols[k % cols.length]};animation-delay:${(k * .17) % 1.6}s`; L.appendChild(b); });
    }
    function confetti() {                     
      const mk = (style, frames, opt) => { const c = document.createElement('i'); c.className = 'cf'; c.style.cssText = `background:hsl(${rnd(0, 360) | 0},90%,60%);width:${rnd(6, 11)}px;height:${rnd(10, 18)}px;` + style; root.appendChild(c); c.animate(frames, { fill: 'both', ...opt }).onfinish = () => c.remove(); };
      for (let i = 0; i < 150; i++) mk(`left:${rnd(0, 100)}vw`, [{ transform: 'translate(0,-6vh) rotate(0deg)' }, { transform: `translate(${rnd(-120, 120)}px,110vh) rotate(${rnd(360, 1080)}deg)` }], { duration: rnd(2500, 5500), delay: rnd(0, 900), easing: 'cubic-bezier(.3,.5,.6,1)' });
      for (let i = 0; i < 90; i++) { const x = rnd(-45, 15), y = rnd(-45, 5); mk('left:83vw;top:50vh', [{ transform: 'translate(0,0) rotate(0deg)' }, { transform: `translate(${x}vw,${y}vh) rotate(300deg)`, offset: .3 }, { transform: `translate(${x * 1.2}vw,60vh) rotate(${rnd(500, 1000)}deg)` }], { duration: rnd(2500, 4000), easing: 'ease-out' }); }
    }
    async function swap() {                   
      try {
        const eb = env.querySelector('.eb'); await w(50000);
        for (let t = eb.textContent; t; ) { t = t.slice(0, -1); eb.textContent = t; await w(20); }
        await w(700);
        const at = GIFT_BACK2.indexOf('mucho!!') + 7;
        for (let i = 1; i <= GIFT_BACK2.length; i++) { eb.textContent = GIFT_BACK2.slice(0, i); if (i === at) confetti(); await w(55); }
      } catch (e) {}
    }
    async function finale() {
      stage = 2;
      try {
        on('#ehint', false); on('#paper', false); await w(1300);
        env.style.transition = 'none'; env.classList.remove('away'); env.style.opacity = 0; env.style.transform = T(0, .15); env.offsetWidth;   // el sobre vuelve desde atrás
        env.style.transition = 'opacity 1.2s,transform 1.8s cubic-bezier(.2,.8,.2,1)'; env.style.opacity = 1; env.style.transform = T(0, 1); await w(2000);
        env.classList.remove('open'); env.style.cursor = 'default'; await w(1300);                                                           // cierra la carta
        env.style.transition = 'transform 1.8s cubic-bezier(.6,0,.2,1)'; env.style.transform = T(180); tone(220, .4, 'triangle', .04, 0, 330); await w(2000);   // gira hacia atrás
        env.style.transition = 'all 2s cubic-bezier(.6,0,.2,1)'; Object.assign(env.style, { left: '83vw', width: '34vw', height: '100vh' }); await w(2000); // vertical, a la derecha
        lights(); on('#gend'); loop_(() => rnd(750, 1100), balloon); loop_(1500, rise); swap();
      } catch (e) {}
    }
    // ---------- huevo de pascua ----------
    (async () => {
      try {
        await w(320000); halt = true; stage = 3;
        root.classList.add('fadeall'); stopSong(3000); await w(3200);
        root.querySelectorAll('.gp,.bl,#lights').forEach(n => n.remove());
        root.insertAdjacentHTML('beforeend', `<div id="end"><div class="pol"><img alt="" src="${GIFT_END}"><span>Con mucho cariño</span>
          <svg class="stk" viewBox="0 0 100 100"><path d="M50 4l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 36l31-4z" fill="#ffd23c" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"/>
          <path d="M50 22l7 16 17 2-13 12 4 17-15-9-15 9 4-17L26 40l17-2z" fill="#ff8a1a"/><path d="M20 22q6-10 16-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg></div></div>`);
        trophy('egg', 'Huevo de pascua');
      } catch (e) {}
    })();
    return () => { dead = true; if (audio) audio.pause(); };
  }
};