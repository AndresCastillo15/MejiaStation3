// ================= JUEGO 3: ULTRAKILL MINI (arena desde arriba, estilo sangre y estilo) =================
const UPAL = { r: '#e03030', c: '#6ff', f: '#7a5a3a', y: '#ff0', d: '#778', e: '#f33', p: '#a040e0', o: '#ff8a00' };
const U_PLAYER = ['..rrrr..', '.rrrrrr.', 'rrccccrr', 'rrrrrrrr', 'rrrrrrrr', '.rr..rr.', '.rr..rr.'];
const U_FILTH = ['.fffff.', 'fyfffyf', 'fffffff', 'fffffff', '.fffff.', '.f.f.f.'];
const U_DRONE = ['.ddddd.', 'dd.e.dd', 'ddddddd', '.d...d.'];
const U_CHARGER = ['..ppp..', '.ppppp.', 'popppop', 'ppppppp', 'ppppppp', '.p.p.p.', 'p..p..p'];   // embestidor

const ULTRA = {
  title: 'Ultrakill Mini', song: 'ultra',
  start(el) {
    const { c, g } = pxCanvas(el, 320, 200, 'WASD mover. Mouse apuntar. Clic disparar. Espacio esquivar. Elimina 25 enemigos, cuidado con los que embisten. Esc salir.');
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
      won = true; sfx.win(); reward('ut', 'Ultrakill Mini');
      if (S.utDone) return;
      S.utDone = 1; save(); trophy('ut', 'Nivel completado en Ultrakill Mini');
      await modal('Nivel completado', 'Eliminaste a todos y ganaste ' + peso(PREMIOS.ut) + '. Para quitar los anuncios de <i>tloz.bat</i>, escribe este comando en la consola:', 'debloat -tloz.bat');
    }
    function spawnOne() {
      const s = Math.random() * 4 | 0, u = Math.random(), r = Math.random();
      const t = kills >= 10 && r < .25 ? 'c' : kills >= 5 && r < .55 ? 'd' : 'f';
      en.push({ x: s === 0 ? 4 : s === 1 ? 316 : u * 320, y: s === 2 ? 4 : s === 3 ? 196 : u * 200, t, hp: t === 'f' ? 2 : 3, sh: 1.5, st: 0, tm: 0, dx: 0, dy: 0 });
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
      if (spawnT <= 0 && en.length < 6 + Math.floor(kills / 3)) {
        for (let i = 0; i < (kills >= 12 ? 2 : 1); i++) spawnOne();      // desde 12 bajas entran de a dos
        spawnT = Math.max(.35, 1.2 - kills * .04);
      }
      en.forEach(e => {
        const d = Math.hypot(p.x - e.x, p.y - e.y) || 1, ux = (p.x - e.x) / d, uy = (p.y - e.y) / d;
        if (e.t === 'c') {                           // embestidor: se acerca, se detiene un instante y se lanza
          if (e.st === 0) { e.x += ux * 24 * dt; e.y += uy * 24 * dt; if (d < 95) { e.st = 1; e.tm = .6; } }
          else if (e.st === 1) { if ((e.tm -= dt) <= 0) { e.st = 2; e.tm = .35; e.dx = ux * 210; e.dy = uy * 210; tone(200, .2, 'sawtooth', .05, 0, 500); } }
          else { e.x += e.dx * dt; e.y += e.dy * dt; if (d < 9) hit(20); if ((e.tm -= dt) <= 0) e.st = 0; }
          e.x = Math.max(6, Math.min(314, e.x)); e.y = Math.max(6, Math.min(194, e.y)); return;
        }
        const sp2 = e.t === 'd' ? (d > 90 ? 30 : d < 60 ? -30 : 0) : 34 + kills * .6;
        e.x += ux * sp2 * dt; e.y += uy * sp2 * dt;
        if (e.t === 'f' && d < 8) hit(15);
        if (e.t === 'd' && (e.sh -= dt) <= 0) { e.sh = 1.8; eb.push({ x: e.x, y: e.y, vx: ux * 75, vy: uy * 75 }); }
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
      en.forEach(e => spr(g, e.t === 'd' ? U_DRONE : e.t === 'c' ? U_CHARGER : U_FILTH, e.x, e.y, e.t === 'c' && e.st === 1 && Math.floor(performance.now() / 50) % 2 ? '#fff' : UPAL));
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
