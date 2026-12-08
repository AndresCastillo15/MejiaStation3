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
