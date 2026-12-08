// ================= JUEGO 4: LA PRADERA ENTERRADA (3 mapas: pradera, playa, castillo con jefe) =================
// Personajes originales: el Aventurero y el Rey Sombrío.
const ZPAL = { h: '#2f9a3c', H: '#6fe068', e: '#6fc060', s: '#9be08a', k: '#222', t: '#b0662a', p: '#8a5a2b', b: '#5a3a1e', d: '#8a5a1a', g: '#ffd23c', w: '#c9a06a', v: '#8a3fd0', V: '#c08cff', S: '#dfe8ff', r: '#d84a2a' };
const ZBODY = ['....HH....', '...hhhh...', '..hhhhhh..', '.hhhhhhhh.', 'esssssssse', 'esskssksse', '.ssssssss.', '..tttttt..', '.stttttts.', '..tttttt..'];
const ZLEGS = [['..pp..pp..', '..pp..pp..', '..bb..bb..'], ['...pp.pp..', '..pp...pp.', '..bb...bb.']];
const ZPLAYER = ZLEGS.map(l => [...ZBODY, ...l]);
const ZSLIME = [['...vvvv...', '..vvvvvv..', '.vvvvvvvv.', 'vkvvvvvkvv', 'vVvvvvvVvv', '.vvvvvvvv.', '.vv.vv.vv.'], ['..........', '...vvvv...', '.vvvvvvvv.', 'vkvvvvvkvv', 'vvvvvvvvvv', 'vvvvvvvvvv', 'vvv.vv.vvv']];
const ZCRAB = [['.r.....r.', 'r.r...r.r', '.rrrrrrr.', 'rrkrrrkrr', '.rrrrrrr.', 'r.r.r.r.r'], ['.r.....r.', 'r.r...r.r', '.rrrrrrr.', 'rrkrrrkrr', '.rrrrrrr.', '.r.r.r.r.']];
const ZCHEST = ['.dddddddd.', 'dwwwwwwwwd', 'dwwwwwwwwd', 'dddddgdddd', 'dwwwggwwwd', 'dwwwwwwwwd', 'dddddddddd'];
const ZBOAT = ['.....W.....', '....WWW....', '...WWWWW...', '.....m.....', 'bbbbbbbbbbb', '.bbbbbbbbb.', '..bbbbbbb..'];
const ZBOATPAL = { W: '#f0e8d0', m: '#5a3a1e', b: '#8a5a2b' };
const ZBOSS = ['..g..g..g..g..', '..gggggggggg..', '..kkkkkkkkkk..', '..krrkkkkrrk..', '..kkkkkkkkkk..', '...kkaaaakk...', '.cckkkkkkkkcc.', 'ccckkggggkkccc', 'ccckkkkkkkkccc', 'ccakkkaakkkacc', 'ccckkkkkkkkccc', '.cc.kkkkkk.cc.', '.cc.kkkkkk.cc.', '..c.kk..kk.c..', '....kk..kk....', '...kkk..kkk...', '..aaaa..aaaa..'];
const ZBOSSPAL = { k: '#1a1a24', a: '#4a4a66', c: '#5a1a6a', r: '#ff2a2a', g: '#d8b032' };
const ZTEXT = {
  1: 'Hay un tesoro enterrado en la pradera. Cava con Espacio y defiéndete con X. Te avisaré si estás cerca.',
  2: 'La playa está partida por el mar. Primero busca las tablas de un bote enterrado en tu isla.',
  3: 'El castillo. Golpea al Rey Sombrío con X. Esquiva sus bolas de fuego y el golpe en el suelo.'
};

function zmapGen(M) {        // 0 suelo, 1 pared/árbol, 2 arbusto/palmera, 3 roca/pilar, 4 mar (se cruza en bote), 5 mar profundo
  return Array.from({ length: 10 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    const edge = x === 0 || y === 0 || x === 15 || y === 9, r = Math.random();
    if (M === 3) return edge ? 1 : (x === 4 || x === 11) && (y === 3 || y === 6) ? 3 : 0;
    if (M === 2) return edge ? 5 : x >= 7 && x <= 9 ? 4 : x === 6 || x === 10 || (x < 3 && y > 6) ? 0 : r < .1 ? 2 : r < .16 ? 3 : 0;
    return edge ? 1 : x < 3 && y > 6 ? 0 : r < .1 ? 2 : r < .15 ? 3 : 0;
  }));
}
function zreach(map, sx, sy) {   // distancia a pie desde (sx,sy) por casillas libres (búsqueda en anchura)
  const dist = { [sx + ',' + sy]: 0 }, q = [[sx, sy]];
  for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
    if (map[ny] && map[ny][nx] === 0 && !(k in dist)) { dist[k] = dist[x + ',' + y] + 1; q.push([nx, ny]); }
  }
  return dist;
}
function zpick(dist, min, ok = () => true) {   // casilla alcanzable al azar, a al menos `min` pasos
  const all = Object.keys(dist), far = all.filter(k => dist[k] >= min && ok(+k.split(',')[0])), pool = far.length ? far : all;
  return pool[Math.random() * pool.length | 0].split(',').map(Number);
}

const ZELDA = {
  title: 'La Pradera Enterrada', song: 'zelda',
  start(el) {
    const M = S.zmap || 1, maxhp = M === 3 ? 5 : 3;      // mapa actual: 1 pradera, 2 playa, 3 jefe
    const { g, hint } = pxCanvas(el, 256, 160, 'Flechas o WASD: mover. Espacio: cavar. X: espada.');
    hint.textContent = ZTEXT[M];
    if (M === 3) playSong('jefe', 'zelda');
    const map = zmapGen(M), dug = new Set(), en = [], boatSpr = ZBOATPAL;
    let boatT, chestT, treasureT;
    if (M === 1) treasureT = zpick(zreach(map, 1, 8), 9);
    if (M === 2) { boatT = zpick(zreach(map, 1, 8), 6); chestT = zpick(zreach(map, 10, 5), 3); }
    let px = 24, py = M === 3 ? 88 : 136, fx = 1, fy = 0, hp = maxhp, inv = 0, swing = 0, down = 0, walk = 0, digs = 0, eT = 1.5, armed = true;
    let found = false, closed = false, phase = 0, boat = null, sailing = false, lw = null, parts = [], proj = [];
    let boss = M === 3 ? { x: 200, y: 80, hp: 20, hit: 0, t: 2, sl: 4, slam: 0 } : null;

    const code = (x, y) => (map[y >> 4] || [])[x >> 4];
    const free = (x, y, r = 5, onBoat = false) => [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]].every(([a, b]) => { const c = code(a, b); return c === 0 || (onBoat && c === 4); });
    const puff = (x, y, col, n = 8) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28); parts.push({ x, y, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, life: .45, col }); } };
    function hurt() {
      if (inv > 0 || down > 0) return;
      hp--; inv = 1.2; sfx.hit(); if (hp <= 0) down = 1.6;
    }

    // ---------- cavar y objetivos ----------
    async function dig() {
      const tx = px >> 4, ty = py >> 4, k = tx + ',' + ty;
      if (found || down > 0 || sailing) return;
      if (M === 3) { hint.textContent = 'Aquí no se puede cavar. Usa la espada.'; return; }
      if (dug.has(k)) { hint.textContent = 'Ya cavaste aquí.'; return; }
      dug.add(k); digs++; noise(.12, .12); tone(150, .12, 'square', .06, 0, 80);
      const goal = M === 1 ? treasureT : phase === 0 ? boatT : chestT;
      if (tx === goal[0] && ty === goal[1]) return M === 2 && phase === 0 ? foundBoat() : foundChest();
      if (M === 2 && phase === 1 && px < 112) { hint.textContent = 'Nada por aquí. El cofre está en la otra isla.'; return; }
      const d = Math.abs(tx - goal[0]) + Math.abs(ty - goal[1]);
      hint.textContent = `Cavaste ${digs} ${digs === 1 ? 'vez' : 'veces'}. ` + (d <= 1 ? 'Muy caliente.' : d <= 3 ? 'Caliente.' : d <= 6 ? 'Tibio.' : 'Frío.');
    }
    function foundBoat() {
      phase = 1; boat = { x: 7 * 16 + 8, y: boatT[1] * 16 + 8 }; sfx.win();
      hint.textContent = 'Desenterraste un bote y ya está en la orilla. Acércate para subir y cruza el mar. El cofre está en la otra isla.';
    }
    async function foundChest() {
      found = true; sfx.win(); hint.textContent = 'Encontraste un cofre.';
      const id = M === 1 ? 'zelda1' : 'zelda2';
      reward(id, M === 1 ? 'Pradera enterrada' : 'Cofre de la isla'); trophy(id, M === 1 ? 'Tesoro de la pradera' : 'Cofre de la isla');
      await sleep(1400); if (closed) return;
      await modal(M === 1 ? 'Tesoro encontrado' : 'Cofre de la isla',
        M === 1 ? 'Dentro había un mapa de la costa. Zarpas hacia una playa partida por el mar.' : 'Dentro había una llave negra. Se abre el camino al castillo del Rey Sombrío.');
      if (closed) return; S.zmap = M + 1; save(); closed = true; reopen(ZELDA);
    }
    async function victory() {
      const b = boss; boss = null; proj = []; sfx.win(); puff(b.x, b.y, '#ff6', 40); puff(b.x, b.y, '#c08cff', 30);
      S.zelda = 1; S.zmap = 1; save(); reward('zelda3', 'Rey Sombrío derrotado'); trophy('zelda3', 'Derrotaste al Rey Sombrío');
      hint.textContent = 'El Rey Sombrío cayó. Esc para volver al menú.';
      await sleep(2200); if (closed) return;
      await modal('Victoria', 'El Rey Sombrío dejó caer un cofre con el último comando. Escríbelo en la consola:', 'abrir -regalo.exe');
    }
    function slash() {
      if (swing > 0 || found || down > 0) return;
      swing = .22; noise(.08, .1); tone(500, .1, 'sawtooth', .04, 0, 900);
      en.forEach(e => {
        const vx = e.x - px, vy = e.y - py, d = Math.hypot(vx, vy) || 1;
        if (d < 22 && vx * fx + vy * fy > 0) {
          e.hp--; e.hit = .25; sfx.hit();
          const nx = e.x + vx / d * 10, ny = e.y + vy / d * 10; if (free(nx, ny, 4)) { e.x = nx; e.y = ny; }
          if (e.hp <= 0) puff(e.x, e.y, '#c08cff');
        }
      });
      en.splice(0, en.length, ...en.filter(e => e.hp > 0));
      if (boss && boss.hit <= 0) {
        const vx = boss.x - px, vy = boss.y - py;
        if (Math.hypot(vx, vy) < 30 && vx * fx + vy * fy > 0) { boss.hp--; boss.hit = .3; sfx.hit(); puff(boss.x, boss.y, '#ff6', 5); if (boss.hp <= 0) victory(); }
      }
    }
    this.onkey = e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyZ') dig(); else if (e.code === 'KeyX' || e.code === 'KeyJ') slash(); };

    // ---------- actualización ----------
    function spawn() {
      for (let i = 0; i < 30; i++) {
        const x = 1 + Math.random() * 14 | 0, y = 1 + Math.random() * 8 | 0;
        if (map[y][x] === 0 && Math.hypot(x * 16 + 8 - px, y * 16 + 8 - py) > 80 && (M === 1 || (x < 7) === (px < 112))) { en.push({ x: x * 16 + 8, y: y * 16 + 8, hp: 2, hit: 0, wt: 0, a: 0, ph: rnd(0, 6) }); return; }
      }
    }
    function fire(n, spread, v) {            // n bolas de fuego del jefe hacia el jugador, abiertas en abanico
      const a0 = Math.atan2(py - boss.y, px - boss.x);
      for (let i = 0; i < n; i++) { const a = n > 3 ? i / n * 6.283 : a0 + (i - (n - 1) / 2) * spread; proj.push({ x: boss.x, y: boss.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
      tone(160, .25, 'sawtooth', .06, 0, 80);
    }
    function bossUpdate(dt) {
      boss.hit = Math.max(0, boss.hit - dt);
      const d = Math.hypot(px - boss.x, py - boss.y) || 1, rage = boss.hp <= 10;
      if (boss.slam > 0) {                                  // golpe en el suelo con aviso
        if ((boss.slam -= dt) <= 0) { sfx.hit(); puff(boss.x, boss.y, '#ff4', 14); if (d < 42) hurt(); if (rage) fire(10, 0, 70); }
      } else {
        boss.x += (px - boss.x) / d * 14 * dt; boss.y += (py - boss.y) / d * 14 * dt;
        if ((boss.t -= dt) <= 0) { boss.t = rage ? 1.5 : 2.3; fire(3, .35, 75); }
        if ((boss.sl -= dt) <= 0) {                         // se teletransporta junto al jugador y prepara el golpe
          boss.sl = 5; const a = rnd(0, 6.28); puff(boss.x, boss.y, '#a4f');
          boss.x = Math.max(24, Math.min(232, px + Math.cos(a) * 46)); boss.y = Math.max(24, Math.min(136, py + Math.sin(a) * 46)); boss.slam = .8; puff(boss.x, boss.y, '#a4f');
        }
      }
      if (d < 16) hurt();
      proj.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.x - px, b.y - py) < 6) { hurt(); b.dead = true; } });
      proj = proj.filter(b => !b.dead && b.x > 0 && b.x < 256 && b.y > 0 && b.y < 160);
    }
    function update(dt) {
      inv = Math.max(0, inv - dt); swing = Math.max(0, swing - dt);
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
      if (down > 0) { down -= dt; if (down <= 0 && !closed) { closed = true; reopen(ZELDA); } return; }   // morir = volver a abrir el juego
      if (found) return;
      let dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
      let dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
      if (dx || dy) {
        const l = Math.hypot(dx, dy); dx /= l; dy /= l; walk += dt * 9;
        if (free(px + dx * 58 * dt, py, 5, sailing)) px += dx * 58 * dt;
        if (free(px, py + dy * 58 * dt, 5, sailing)) py += dy * 58 * dt;
        if (Math.abs(dx) >= Math.abs(dy)) { fx = Math.sign(dx); fy = 0; } else { fx = 0; fy = Math.sign(dy); }
      }
      if (boat) {                                           // subir y bajar del bote
        const under = code(px | 0, py | 0);
        const bd = Math.hypot(px - boat.x, py - boat.y);
        if (!sailing && (bd > 24 || (dx || dy) && dx * (boat.x - px) + dy * (boat.y - py) > 0)) armed = true;   // se vuelve a subir al caminar hacia el bote, no al bajar
        if (!sailing && armed && bd < 14) { sailing = true; armed = false; px = boat.x; py = boat.y; sfx.ok(); }
        else if (sailing) {
          if (under === 4) lw = { x: px, y: py };
          boat.x = px; boat.y = py;
          if (under === 0) { sailing = false; if (lw) { boat.x = lw.x; boat.y = lw.y; } }
        }
      }
      if (M < 3) {
        if ((eT -= dt) <= 0 && en.length < 3 && !sailing) { spawn(); eT = 3.5; }
        en.forEach(e => {
          e.hit = Math.max(0, e.hit - dt); e.ph += dt * 6;
          const d = Math.hypot(px - e.x, py - e.y) || 1;
          if (d < 85) e.a = Math.atan2(py - e.y, px - e.x); else if ((e.wt -= dt) <= 0) { e.a = rnd(0, 6.28); e.wt = rnd(.8, 2); }
          const sp = d < 85 ? 26 : 12, nx = e.x + Math.cos(e.a) * sp * dt, ny = e.y + Math.sin(e.a) * sp * dt;
          if (free(nx, e.y, 4)) e.x = nx; else e.wt = 0;
          if (free(e.x, ny, 4)) e.y = ny; else e.wt = 0;
          if (d < 9 && !inv && !sailing) {
            const k = 9 / d, nx2 = px + (px - e.x) * k, ny2 = py + (py - e.y) * k;
            if (free(nx2, py)) px = nx2; if (free(px, ny2)) py = ny2;
            hurt();
          }
        });
      }
      if (boss) bossUpdate(dt);
    }

    // ---------- dibujo ----------
    function tile(c, i, j, t) {
      const X = i * 16, Y = j * 16;
      if (M === 3) {
        g.fillStyle = (i + j) % 2 ? '#2a2433' : '#302a3c'; g.fillRect(X, Y, 16, 16);
        if (c === 1) { g.fillStyle = '#14101c'; g.fillRect(X, Y, 16, 16); g.fillStyle = '#241c30'; g.fillRect(X, Y + 7, 16, 1); g.fillRect(X + 8, Y, 1, 7); g.fillRect(X + 3, Y + 8, 1, 8); if ((i + j) % 4 === 0) { g.fillStyle = '#ffb030'; g.fillRect(X + 7, Y + 3 + (Math.sin(t * 9 + i) > 0 ? 0 : 1), 2, 3); } }
        if (c === 3) { g.fillStyle = '#4a4258'; g.fillRect(X + 3, Y + 1, 10, 14); g.fillStyle = '#5e566e'; g.fillRect(X + 4, Y + 2, 3, 12); }
        return;
      }
      if (M === 2) {
        if (c === 4 || c === 5) {
          g.fillStyle = c === 5 ? '#3aa6d0' : '#5cc8ea'; g.fillRect(X, Y, 16, 16); g.fillStyle = 'rgba(255,255,255,.28)';
          const o = Math.sin(t * 2 + i + j) * 3; g.fillRect(X + 3 + o, Y + 5, 6, 1); g.fillRect(X + 8 - o, Y + 11, 5, 1); return;
        }
        g.fillStyle = (i + j) % 2 ? '#efd99a' : '#f4e2a8'; g.fillRect(X, Y, 16, 16);
        if ((i * 7 + j * 13) % 6 === 0) { g.fillStyle = '#fff'; g.fillRect(X + 5, Y + 9, 2, 1); g.fillStyle = '#f9a'; g.fillRect(X + 11, Y + 4, 1, 1); }
        if (c === 2) { g.fillStyle = '#7a5a2a'; g.fillRect(X + 7, Y + 6, 3, 10); g.fillStyle = '#3fb04a'; g.fillRect(X + 1, Y + 2, 14, 4); g.fillRect(X + 3, Y, 10, 3); g.fillRect(X + 4, Y + 5, 3, 3); g.fillRect(X + 10, Y + 5, 3, 3); }
        if (c === 3) { g.fillStyle = '#9a9488'; g.fillRect(X + 2, Y + 5, 12, 9); g.fillStyle = '#bcb6a8'; g.fillRect(X + 4, Y + 6, 5, 3); }
        return;
      }
      g.fillStyle = (i + j) % 2 ? '#54a038' : '#5aa63c'; g.fillRect(X, Y, 16, 16);
      if ((i * 7 + j * 13) % 5 === 0) { g.fillStyle = '#fff'; g.fillRect(X + 4, Y + 5, 1, 1); g.fillStyle = '#f6c'; g.fillRect(X + 11, Y + 10, 1, 1); }
      if (c === 1) { g.fillStyle = '#5a3a1e'; g.fillRect(X + 6, Y + 10, 4, 6); g.fillStyle = '#1f6b2a'; g.fillRect(X + 1, Y + 1, 14, 11); g.fillStyle = '#2d8a3a'; g.fillRect(X + 3, Y + 3, 6, 4); }
      if (c === 2) { g.fillStyle = '#2f8a34'; g.fillRect(X + 2, Y + 4, 12, 10); g.fillStyle = '#4cb552'; g.fillRect(X + 4, Y + 5, 5, 4); }
      if (c === 3) { g.fillStyle = '#777'; g.fillRect(X + 2, Y + 5, 12, 9); g.fillStyle = '#999'; g.fillRect(X + 4, Y + 6, 5, 3); }
    }
    function draw(t) {
      for (let j = 0; j < 10; j++) for (let i = 0; i < 16; i++) {
        tile(map[j][i], i, j, t);
        if (dug.has(i + ',' + j)) { g.fillStyle = M === 2 ? '#a58a4a' : '#4a2f12'; g.fillRect(i * 16 + 3, j * 16 + 6, 10, 7); g.fillStyle = M === 2 ? '#7a6330' : '#2b1a08'; g.fillRect(i * 16 + 4, j * 16 + 8, 8, 4); }
      }
      const cT = found ? (M === 1 ? treasureT : chestT) : null;
      if (cT) { spr(g, ZCHEST, cT[0] * 16 + 8, cT[1] * 16 + 8 + Math.round(Math.sin(t * 6)), ZPAL); g.fillStyle = '#ff8'; g.fillRect(cT[0] * 16 + 7, cT[1] * 16 - 2 + ((t * 20) % 6 | 0), 2, 2); }
      if (boat) spr(g, ZBOAT, boat.x, boat.y + 2 + Math.round(Math.sin(t * 3)), boatSpr);
      const sprs = M === 2 ? ZCRAB : ZSLIME;
      en.forEach(e => {
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(e.x) - 5, Math.round(e.y) + 4, 10, 2);
        spr(g, sprs[Math.sin(e.ph) > 0 ? 0 : 1], e.x, e.y, e.hit > 0 ? '#fff' : ZPAL);
      });
      if (boss) {
        if (boss.slam > 0) { g.strokeStyle = `rgba(255,50,50,${.4 + .4 * Math.sin(t * 30)})`; g.lineWidth = 2; g.beginPath(); g.arc(boss.x, boss.y, 42, 0, 7); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(Math.round(boss.x) - 12, Math.round(boss.y) + 15, 24, 3);
        g.save(); g.translate(Math.round(boss.x), Math.round(boss.y)); g.scale(2, 2); spr(g, ZBOSS, 0, 0, boss.hit > 0 ? '#fff' : ZBOSSPAL); g.restore();
      }
      proj.forEach(b => { g.fillStyle = '#ff7a1a'; g.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 2, 5, 5); g.fillStyle = '#ffe08a'; g.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3); });
      if (down <= 0) {
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(px) - 5, Math.round(py) + 6, 10, 2);
        if (!inv || Math.floor(inv * 16) % 2) spr(g, ZPLAYER[Math.floor(walk) % 2], px, py - (sailing ? 3 : 1), ZPAL, fx < 0);
        if (swing > 0) {
          g.save(); g.translate(Math.round(px), Math.round(py)); g.rotate(Math.atan2(fy, fx) + (.22 - swing) / .22 * 1.8 - .9);
          g.fillStyle = '#8a5a2b'; g.fillRect(5, -2, 3, 4); g.fillStyle = ZPAL.S; g.fillRect(8, -1, 11, 3); g.restore();
        }
      }
      parts.forEach(p => { g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
      for (let i = 0; i < maxhp; i++) spr(g, SPR.heart, 14 + i * 11, 10, i < hp ? '#e22' : '#522');
      if (boss) { g.fillStyle = '#400'; g.fillRect(150, 6, 96, 6); g.fillStyle = '#e33'; g.fillRect(150, 6, 96 * boss.hp / 20, 6); g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.textAlign = 'right'; g.fillText('REY SOMBRIO', 246, 22); }
      if (down > 0) { g.fillStyle = '#000a'; g.fillRect(0, 62, 256, 36); g.fillStyle = '#fff'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('Caíste. Reiniciando el juego...', 128, 84); }
    }
    const stop = loop((dt, t) => { update(dt); draw(t); });
    return () => { closed = true; stop(); };
  }
};
