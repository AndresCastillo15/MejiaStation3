// ================= JUEGO 1: ALMA ROJA (estilo Deltarune, pixel art) =================
const SPR = {
  heart: ['.XX..XX.', 'XXXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'],
  dot: ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.'],
  dia: ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..'],
  star: ['..X..', '..X..', 'XXXXX', '.XXX.', '.X.X.']
};
const DODGE = {
  title: 'Alma Roja', song: 'alma',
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
      trophy('dev', '500 puntos en Alma Roja'); reward('dodge', 'Alma Roja');
      await modal('Consola de desarrollador', 'Alcanzaste 500 puntos y ganaste ' + peso(PREMIOS.dodge) + '. Se desbloqueó la <b>Consola</b> en el menú principal.<br>Para quitar los anuncios de <i>Noches en Pizza Mejía</i>, escribe este comando:', 'debloat -fnaf.exe');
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
