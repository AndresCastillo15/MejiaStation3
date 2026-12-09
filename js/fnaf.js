// ================= JUEGO 2: NOCHES EN PIZZA MEJIA (mecánica tipo FNAF 1) =================
// Personajes originales: Conejo y Gallina (puertas), Zorro (cala, corre por la izquierda), Oso (el más lento, solo avanza si no lo miras).
const CAMS = ['Escenario', 'Comedor', 'Cocina', 'Cala del zorro', 'Pasillo izq.', 'Pasillo der.', 'Baños', 'Almacén'];
const ROUTES = { r: [1, 2, 8, 5, 'D'], h: [1, 2, 3, 7, 6, 'D'], o: [1, 2, 3, 6, 'D'] };
const SIDE = { r: 'L', h: 'R', o: 'R' };
const INTERVAL = { r: 4.97, h: 5.01, o: 3.5 };

const CFG = {
  1: { r: 5, h: 5, z: 3, o: 0, len: 90, dr: .28 },
  2: { r: 8, h: 8, z: 5, o: 3, len: 105, dr: .32 },
  3: { r: 10, h: 10, z: 6, o: 12, len: 120, dr: .36 }
};

const BASE = { r: '#5b6fb8', h: '#d8b032', z: '#b5622c', o: '#7a5232' };
const MAPC = { 4: [0, 0, 1], 1: [1, 0, 2], 3: [3, 0, 1], 8: [0, 1, 1], 2: [1, 1, 2], 7: [3, 1, 1], 5: [0, 2, 1], 6: [3, 2, 1] };
const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM'];
function detenerAudioApagon() {
  // Detiene todos los sonidos y músicas que estén activos.
  if (typeof audio !== 'undefined') {
  }
  if (typeof stopGameMusic === 'function') {
    stopGameMusic();
  }

  if (typeof detenerSonidos === 'function') {
    detenerSonidos();
  }
}
const FNAF = {
  title: 'Noches en Pizza Mejía',
  song: 'fnaf',

  start(el) {
    el.innerHTML = `<canvas class="hd" id="fc" width="640" height="360"></canvas>
      <div class="row">
        <button class="fb" id="bq">Puerta izq [Q]</button>
        <button class="fb" id="ba">Luz izq [A]</button>
        <button class="fb" id="bs">Cámaras [Espacio]</button>
        <button class="fb" id="bd">Luz der [D]</button>
        <button class="fb" id="be">Puerta der [E]</button>
      </div>
      <div class="row" id="fb2" style="visibility:hidden">
        ${CAMS.map((n, i) => `<button class="fb" id="c${i + 1}" title="${n}">CAM ${i + 1}</button>`).join('')}
      </div>`;

    const c = $('#fc'), g = c.getContext('2d');

    let night, cfg, t, power, dL, dR, lL, lR, cam, sel, A, phase, phT, kind, pOut, pOutT, dAL, dAR, dead = false;

    // ---------- primitivas ----------
    const R = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    };

    const poly = (pts, col) => {
      g.fillStyle = col;
      g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
      g.fill();
    };

    const tri = (a, b, c2, d, e, f, col) =>
      poly([[a, b], [c2, d], [e, f]], col);

    const circ = (x, y, r, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };

    const ell = (x, y, rx, ry, col, rot = 0) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, rx, ry, rot, 0, 7);
      g.fill();
    };

    const sh = (col, f) => {
      const n = parseInt(col.slice(1), 16);
      return `rgb(${(n >> 16 & 255) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`;
    };

    // ---------- animatrónicos ----------
    function critter(x, y, s, k, mode) {
      const f = mode === 'scare' ? 1 : mode === 'cam' ? .6 : .3;
      const col = sh(BASE[k], f);
      const dk = sh(BASE[k], f * .55);
      const lt = sh('#efe3c8', f);
      const red = sh('#cc2222', f);

      g.save();
      g.translate(x, y);
      g.scale(s, s);

      ell(0, 40, 28, 40, col);
      ell(-32, 38, 8, 26, col, .15);
      ell(32, 38, 8, 26, col, -.15);

      if (k !== 'z') ell(0, 50, 17, 22, k === 'h' ? sh('#e8a0b8', f) : lt);

      if (k === 'r') {
        R(-19, -78, 11, 44, col);
        R(8, -78, 11, 44, col);
        R(-16, -72, 5, 32, sh('#e8a0b8', f));
        R(11, -72, 5, 32, sh('#e8a0b8', f));
      }

      if (k === 'h') {
        tri(-12, -36, -4, -36, -8, -56, red);
        tri(-4, -38, 4, -38, 0, -60, red);
        tri(4, -36, 12, -36, 8, -56, red);
      }

      if (k === 'z') {
        tri(-24, -30, -17, -64, -3, -38, col);
        tri(24, -30, 17, -64, 3, -38, col);
        tri(-19, -36, -16, -56, -9, -40, dk);
        tri(19, -36, 16, -56, 9, -40, dk);
      }

      if (k === 'o') {
        circ(-19, -36, 9, col);
        circ(19, -36, 9, col);
        circ(-19, -36, 4, dk);
        circ(19, -36, 4, dk);
      }

      circ(0, -18, 22, col);

      if (k === 'z') {
        R(-22, -40, 44, 7, red);
        circ(-9, -22, 9, sh('#111111', f));
        ell(0, -8, 12, 9, lt);
      }

      if (k === 'o') {
        ell(0, -8, 13, 10, lt);
        circ(0, -12, 3, '#000');
        tri(-14, -36, 14, -36, 0, -76, sh('#dd3344', f));
        circ(0, -76, 4, sh('#ffdd44', f));
      }

      if (k === 'h') tri(-9, -16, 9, -16, 0, 0, sh('#e8801a', f));

      if (k === 'r') {
        circ(-15, -12, 5, dk);
        circ(15, -12, 5, dk);
      }

      if (k === 'r' || k === 'o') {
        tri(-14, 12, 0, 18, -14, 24, red);
        tri(14, 12, 0, 18, 14, 24, red);
        circ(0, 18, 3, sh('#771111', f));
      }

      const eye = mode === 'scare' ? '#ff3030' : '#ffffff';

      [-9, 9].forEach(ex => {
        if (k === 'z' && ex < 0) return;
        circ(ex, -22, mode === 'scare' ? 6.5 : 5, eye);
        if (mode !== 'scare') circ(ex, -22, 2, '#000');
      });

      if (mode === 'scare') {
        R(-16, -9, 32, 17, '#100000');

        for (let i = 0; i < 5; i++) {
          tri(-16 + i * 6.4, -9, -9.6 + i * 6.4, -9, -12.8 + i * 6.4, 0, '#fff');
          tri(-16 + i * 6.4, 8, -9.6 + i * 6.4, 8, -12.8 + i * 6.4, -1, '#ddd');
        }
      } else if (k !== 'h') {
        R(-8, -5, 16, 2, dk);
      }

      g.restore();
    }

    // ---------- control ----------
    function fresh(n) {
      night = n;
      cfg = CFG[n];
      t = 0;
      power = 100;
      dL = dR = lL = lR = cam = false;
      sel = 1;
      dAL = dAR = 0;
      pOut = false;

      A = {
        r: { pos: 0, tm: 4.97, atk: 0 },
        h: { pos: 0, tm: 5.01, atk: 0 },
        o: { pos: 0, tm: 3.5, atk: 0 },
        z: { st: 0, tm: 5.5, run: 0 }
      };

      phase = 'intro';
      phT = 2.8;
      sync();
    }

    function sync() {
      [['bq', dL], ['ba', lL], ['bs', cam], ['bd', lR], ['be', dR]]
        .forEach(([id, v]) => $('#' + id).classList.toggle('on', v));

      $('#fb2').style.visibility = cam ? 'visible' : 'hidden';

      for (let i = 1; i <= 8; i++) {
        $('#c' + i).classList.toggle('on', sel === i);
      }
    }

    const ok = () => phase === 'play' && !pOut;

    const act = {
      dl() {
        if (ok()) {
          dL = !dL;
          sfx.door();
          sync();
        }
      },

      dr() {
        if (ok()) {
          dR = !dR;
          sfx.door();
          sync();
        }
      },

      ll() {
        if (ok() && !cam) {
          lL = !lL;
          if (lL) lR = false;
          tone(120, .1, 'square', .05);
          sync();
        }
      },

      lr() {
        if (ok() && !cam) {
          lR = !lR;
          if (lR) lL = false;
          tone(120, .1, 'square', .05);
          sync();
        }
      },

      cam() {
        if (ok()) {
          cam = !cam;
          if (cam) lL = lR = false;
          sfx.tick();
          sync();
        }
      },

      sel(i) {
        if (ok() && cam) {
          sel = i;
          sfx.tick();
          sync();
        }
      }
    };

    $('#bq').onclick = act.dl;
    $('#be').onclick = act.dr;
    $('#ba').onclick = act.ll;
    $('#bd').onclick = act.lr;
    $('#bs').onclick = act.cam;

    for (let i = 1; i <= 8; i++) {
      $('#c' + i).onclick = () => act.sel(i);
    }

    const map = {
      KeyQ: 'dl',
      KeyE: 'dr',
      KeyA: 'll',
      KeyD: 'lr',
      Space: 'cam'
    };

    this.onkey = e => {
      if (map[e.code]) act[map[e.code]]();
      else if (/^Digit[1-8]$/.test(e.code)) act.sel(+e.code[5]);
      else if (phase === 'dead' && e.key === 'Enter') fresh(night);
    };

    c.onclick = () => {
      if (phase === 'dead') fresh(night);
    };

    const atDoor = k => ROUTES[k][A[k].pos] === 'D';

    const doorOcc = side =>
      ['r', 'h', 'o'].find(k => SIDE[k] === side && atDoor(k));

    function scare(k) {
      phase = 'scare';
      phT = 1.4;
      kind = k;
      cam = false;
      sfx.scare();
      sync();
    }

    // ---------- actualización ----------
    function update(dt) {
      dAL += ((dL ? 1 : 0) - dAL) * Math.min(1, dt * 9);
      dAR += ((dR ? 1 : 0) - dAR) * Math.min(1, dt * 9);

      if (phase === 'intro') {
        phT -= dt;
        if (phT <= 0) phase = 'play';
        return;
      }

      if (phase === 'scare') {
        phT -= dt;
        if (phT <= 0) phase = 'dead';
        return;
      }

      if (phase !== 'play') return;
      if (pOut) {
        pOutT -= dt;

        if (pOutT <= 0) {
          scare('o');
        }

        return;
      }

      t += dt;

      if (t >= cfg.len) return won();

      power -= (1 + dL + dR + lL + lR + cam) * cfg.dr * dt;

// ---------- APAGÓN ----------
if (power <= 0 && !pOut) {
  power = 0;
  pOut = true;
  pOutT = 69;

  dL = dR = lL = lR = cam = false;

  detenerAudioApagon();
  sfx.sinluz();

  sync();
}
      ['r', 'h', 'o'].forEach(k => {
        const ai = cfg[k];
        const o = A[k];
        const route = ROUTES[k];
        const closed = SIDE[k] === 'L' ? dL : dR;

        if (!ai) return;

        if (atDoor(k)) {
          if ((o.atk -= dt) <= 0) {
            if (closed) {
              o.pos = route.length - 2;
              noise(.1, .1);
            } else {
              scare(k);
            }
          }
        } else if ((o.tm -= dt) <= 0) {
          o.tm = INTERVAL[k];

          const watched = k === 'o' && cam && sel === route[o.pos];
          const next = route[o.pos + 1];

          if (!watched && Math.random() * 20 < ai && !(next === 'D' && doorOcc(SIDE[k]))) {
            o.pos++;
            noise(.12, .06);

            if (atDoor(k)) o.atk = rnd(4, 8);
          }
        }
      });

      const z = A.z;

      if (z.st < 3) {
        if ((z.tm -= dt) <= 0) {
          z.tm = 5.5;

          if (!(cam && sel === 4) && Math.random() * 20 < cfg.z && ++z.st === 3) {
            z.run = rnd(4, 12);
          }
        }
      } else if ((z.run -= dt) <= 0) {
        // El zorro corre por el pasillo izquierdo.
        if (dL) {
          z.st = 1;
          power = Math.max(0, power - 5);
          noise(.4, .3);
          tone(80, .3, 'square', .2);
        } else {
          scare('z');
        }
      }
    }

    // ---------- victoria ----------
    async function won() {
      phase = 'win';
      sfx.win();

      await sleep(3300);
      if (dead) return;

      if (night === 1) {
        S.night = 2;
        save();
        fresh(2);
        return;
      }

      if (night === 2) {
        const first = !S.fnafDone;
        S.fnafDone = 1;
        S.night = 3;
        save();

        if (first) {
          trophy('fnaf2', 'Sobreviviste 2 noches');

          await modal(
            'ALERTA DE SEGURIDAD',
            'Se detectó actividad no autorizada en el sistema. Para parchear la vulnerabilidad y eliminar los anuncios de <i>utkll.bat</i>, ejecuta en la consola. Puedes seguir con la noche 3 después:',
            'debloat -utkll.bat',
            true
          );
        }

        if (!dead) fresh(3);
        return;
      }

      reward('fnaf', 'Noches en Pizza Mejía');
      trophy('fnaf3', 'Sobreviviste 3 noches');

      if (!dead) closeScreen();
    }

    // ---------- escenas ----------
    const vig = g.createRadialGradient(320, 180, 110, 320, 180, 430);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.78)');

    function win(x, y, w, h, light, occ, dn) {
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();

      R(x, y, w, h, light ? '#9db8de' : '#040404');

      if (light) {
        R(x, y + h - 40, w, 40, '#7d97bd');
        R(x + w / 2 - 2, y, 4, h, '#8aa4cc');
      }

      if (light && occ) {
        critter(x + w / 2, y + h / 2 + 12, 1.1, occ, 'office');
      }

      const dh = h * dn;
      R(x, y, w, dh, '#3b3f46');

      for (let yy = y + 8; yy < y + dh; yy += 14) {
        R(x, yy, w, 3, '#2b2f35');
      }

      g.restore();
      g.strokeStyle = '#4a3b30';
      g.lineWidth = 6;
      g.strokeRect(x, y, w, h);
    }

    function office(now) {
      R(0, 0, 640, 250, '#1a1513');
      R(0, 250, 640, 110, '#0d0b0a');

      for (let i = 0; i < 8; i++) {
        R(0, 262 + i * 14, 640, 1, '#161210');
      }

      for (let i = 0; i < 16; i++) {
        tri(i * 42, 0, i * 42 + 42, 0, i * 42 + 21, 24, i % 2 ? '#7a2230' : '#2a5a6a');
      }

      R(230, 60, 180, 120, '#2a1f19');
      R(240, 70, 160, 100, '#3d2c21');
      circ(290, 120, 18, '#5a4636');
      circ(350, 120, 18, '#5a4636');

      R(190, 76, 34, 44, '#3a2f2a');
      circ(207, 90, 6, '#c9a06a');
      R(204, 96, 6, 14, '#c9a06a');
      R(196, 100, 22, 2, '#c9a06a');

      R(416, 76, 34, 44, '#2f3a3a');
      circ(433, 92, 8, '#d8b032');
      R(420, 108, 26, 6, '#3a7a3a');

      const hr = Math.min(5, Math.floor(t / cfg.len * 6));
      const ang = hr * Math.PI / 6 - Math.PI / 2;

      circ(320, 40, 15, '#d8d0c0');
      g.strokeStyle = '#222';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(320, 40);
      g.lineTo(320 + Math.cos(ang) * 8, 40 + Math.sin(ang) * 8);
      g.moveTo(320, 40);
      g.lineTo(320, 28);
      g.stroke();

      win(20, 60, 130, 190, lL, doorOcc('L'), dAL);
      win(490, 60, 130, 190, lR, doorOcc('R'), dAR);

      R(170, 250, 300, 60, '#2b211b');
      R(170, 250, 300, 6, '#3b2d24');

      R(275, 212, 90, 42, '#0a0a0c');
      R(280, 217, 80, 32, '#12301a');

      for (let i = 0; i < 5; i++) {
        R(284 + i * 14, 244 - ((i * 7 + now * 3 | 0) % 18), 8, 3, '#2f7a46');
      }

      g.save();
      g.translate(196, 232);
      g.rotate(now * 18);
      R(-14, -2, 28, 4, '#888');
      R(-2, -14, 4, 28, '#888');
      g.restore();

      circ(196, 232, 3, '#444');

      R(222, 238, 30, 12, '#d8d0c0');
      R(226, 241, 22, 1, '#999');
      R(226, 244, 18, 1, '#999');
      R(258, 240, 12, 10, '#222');

      R(382, 244, 14, 8, '#a5603a');
      ell(389, 242, 9, 6, '#f0a0c0');
      R(388, 230, 2, 10, '#ffe08a');
      circ(389, 228, 2 + Math.sin(now * 12) * .6, '#ffb030');

      circ(436, 240, 10, '#6a4a2a');
      circ(430, 231, 4, '#6a4a2a');
      circ(442, 231, 4, '#6a4a2a');

      circ(30, 296, 18, '#a22');
      R(30, 314, 1, 40, '#777');
      circ(612, 292, 18, '#27a');
      R(612, 310, 1, 44, '#777');

      if (pOut) {
        R(0, 0, 640, 360, 'rgba(0,0,0,.94)');

        if (Math.random() < .6) {
          circ(300, 190, 4, '#fff');
          circ(340, 190, 4, '#fff');
        }
      } else {
        g.fillStyle = vig;
        g.fillRect(0, 0, 640, 360);
      }
    }

    function hall(flip) {
      g.save();

      if (flip) {
        g.translate(640, 0);
        g.scale(-1, 1);
      }

      R(40, 44, 560, 292, '#0c120e');

      poly([[40, 44], [240, 130], [240, 250], [40, 336]], '#17261e');
      poly([[600, 44], [400, 130], [400, 250], [600, 336]], '#142018');
      poly([[40, 336], [240, 250], [400, 250], [600, 336]], '#101812');

      R(240, 130, 160, 120, '#070b08');

      poly([[70, 120], [130, 142], [130, 222], [70, 246]], '#3a3a58');
      poly([[150, 150], [200, 170], [200, 214], [150, 230]], '#58423a');
      poly([[570, 120], [510, 142], [510, 222], [570, 246]], '#2a4a3a');

      for (let i = 0; i < 5; i++) {
        tri(70 + i * 24, 70 + i * 6, 90 + i * 24, 74 + i * 6, 78 + i * 24, 90 + i * 6, i % 2 ? '#7a2230' : '#2a5a6a');
      }

      circ(320, 60, 6, '#cfc');
      g.restore();
    }

    function room(id) {
      if (id === 1) {
        R(40, 44, 560, 292, '#241f33');
        R(40, 250, 560, 86, '#171320');
        R(40, 44, 70, 206, '#5e1a34');
        R(530, 44, 70, 206, '#5e1a34');

        for (let i = 0; i < 5; i++) {
          R(48 + i * 13, 44, 2, 206, '#44122a');
          R(534 + i * 13, 44, 2, 206, '#44122a');
        }

        R(130, 196, 380, 56, '#43365e');
        R(130, 246, 380, 8, '#2c2342');

        g.save();
        g.globalAlpha = .07;
        [230, 320, 410].forEach(x =>
          poly([[x - 8, 44], [x + 8, 44], [x + 60, 196], [x - 60, 196]], '#fff')
        );
        g.restore();

        g.fillStyle = '#e8c14a';
        g.font = 'bold 18px sans-serif';
        g.textAlign = 'center';
        g.fillText('FELIZ CUMPLE, ' + NOMBRE.toUpperCase(), 320, 92);

        for (let i = 0; i < 9; i++) {
          tri(150 + i * 42, 102, 172 + i * 42, 102, 161 + i * 42, 122, i % 2 ? '#d33' : '#3a8');
        }

        [[160, 170], [480, 176], [200, 150]].forEach(([x, y]) => circ(x, y, 3, '#ffd24a'));

      } else if (id === 2) {
        R(40, 44, 560, 292, '#1d2622');

        for (let i = 0; i < 14; i++) {
          for (let j = 0; j < 4; j++) {
            R(40 + i * 40, 220 + j * 29, 40, 29, (i + j) % 2 ? '#222c27' : '#18201c');
          }
        }

        for (let i = 0; i < 14; i++) {
          tri(40 + i * 40, 44, 80 + i * 40, 44, 60 + i * 40, 68, i % 2 ? '#7a2230' : '#2a5a6a');
        }

        [[100, 100, '#d33'], [152, 90, '#38d'], [500, 96, '#3b5'], [552, 108, '#dc3']]
          .forEach(([x, y, col]) => {
            circ(x, y, 16, col);
            R(x, y + 16, 1, 44, '#999');
          });

        R(250, 84, 140, 70, '#2a3a52');
        R(258, 92, 124, 54, '#35496a');
        circ(320, 119, 14, '#d8b032');

        [110, 270, 430].forEach(x => {
          R(x, 252, 100, 12, '#6b4a2a');
          R(x + 10, 264, 8, 44, '#4a321c');
          R(x + 82, 264, 8, 44, '#4a321c');
          tri(x + 38, 252, x + 62, 252, x + 50, 220, '#d33');
          circ(x + 50, 220, 3, '#fd4');
          ell(x + 18, 252, 12, 3, '#ddd');
          circ(x + 82, 247, 5, '#e8a0b8');
        });

      } else if (id === 3) {
        R(40, 44, 560, 292, '#0d110e');
        R(60, 230, 480, 14, '#2a302b');
        R(60, 244, 480, 92, '#151a16');

        R(80, 110, 200, 6, '#2a302b');
        R(80, 160, 200, 6, '#2a302b');

        [110, 160, 210, 250].forEach(x => {
          ell(x, 102, 14, 8, '#3a413b');
          ell(x, 152, 12, 8, '#343a35');
        });

        R(360, 170, 130, 60, '#1a1f1b');
        circ(390, 168, 10, '#222');
        circ(440, 168, 10, '#222');
        circ(475, 168, 8, '#222');

        for (let i = 0; i < 6; i++) {
          R(300 + i * 18, 60, 1, 50 + (i % 3) * 14, '#444');
          R(296 + i * 18, 110 + (i % 3) * 14, 9, 14, '#3a3f3b');
        }

        R(500, 250, 60, 70, '#1e2420');

      } else if (id === 4) {
        const gap = [0, 36, 96, 200][A.z.st];
        const px = 220;

        R(40, 44, 560, 292, '#1a1a24');
        R(40, 260, 560, 76, '#11111a');
        R(px - 14, 80, 228, 260, '#2a2a38');
        R(px, 90, 200, 250, '#05050a');

        if (A.z.st === 1) {
          circ(310, 200, 4, '#fff');
          circ(330, 200, 4, '#fff');
        }

        if (A.z.st === 2) {
          critter(320, 230, .9, 'z', 'cam');
        }

        R(px, 90, (200 - gap) / 2, 250, '#5a1f2e');
        R(px + 200 - (200 - gap) / 2, 90, (200 - gap) / 2, 250, '#5a1f2e');

        [0, 1, 2].forEach(i => {
          R(px + 20 + i * 4, 120 + i * 50, 2, 40, '#7a2f40');
          R(px + 160 - i * 4, 120 + i * 50, 2, 40, '#7a2f40');
        });

        R(270, 52, 100, 22, '#d8c8a0');
        g.fillStyle = '#222';
        g.font = 'bold 11px sans-serif';
        g.textAlign = 'center';
        g.fillText('FUERA DE SERVICIO', 320, 67);

        [[90, 120], [520, 150], [110, 220]].forEach(([x, y]) => circ(x, y, 3, '#ffd24a'));

      } else if (id === 5 || id === 6) {
        hall(id === 6);

      } else if (id === 7) {
        R(40, 44, 560, 292, '#1b2a2e');

        for (let i = 0; i < 20; i++) {
          R(40 + i * 28, 44, 1, 292, '#16222a');
        }

        for (let j = 0; j < 11; j++) {
          R(40, 44 + j * 28, 560, 1, '#16222a');
        }

        [0, 1, 2].forEach(i => {
          R(120 + i * 110, 110, 86, 160, '#2c3f45');
          R(120 + i * 110, 258, 86, 12, '#121c20');
          circ(196 + i * 110 - 12, 190, 3, '#9ab');
        });

        R(470, 150, 90, 70, '#6a8890');
        R(472, 152, 86, 66, '#3a5058');
        R(474, 224, 86, 22, '#aab');
        R(500, 246, 10, 50, '#778');

        R(100, 58, 80, 20, '#d8c8a0');
        g.fillStyle = '#222';
        g.font = 'bold 12px sans-serif';
        g.textAlign = 'center';
        g.fillText('BAÑOS', 140, 73);

      } else if (id === 8) {
        R(40, 44, 560, 292, '#1a1712');
        R(40, 270, 560, 66, '#120f0b');

        [120, 190, 260].forEach((y, j) => {
          R(60, y, 300, 6, '#4a3a28');

          [0, 1, 2, 3, 4].forEach(i => {
            R(
              70 + i * 56,
              y - 34 + (i % 2) * 6,
              44,
              34 - (i % 2) * 6,
              ['#7a5a2a', '#5a3a1e', '#8a6a3a', '#6a4a24', '#4a2e18'][(i + j) % 5]
            );
          });
        });

        R(450, 230, 50, 64, '#2a3a4a');
        R(455, 222, 40, 8, '#556');
        R(520, 120, 6, 170, '#6a5a44');
        R(500, 124, 46, 4, '#8a7a60');

        circ(320, 70, 8, '#fd8');
        g.save();
        g.globalAlpha = .1;
        poly([[316, 78], [324, 78], [380, 330], [260, 330]], '#ffd');
        g.restore();
      }
    }

    function minimap() {
      const X = 468, Y = 246;

      R(X - 4, Y - 4, 136, 80, 'rgba(0,0,0,.8)');
      g.font = 'bold 11px monospace';
      g.textAlign = 'center';

      for (const id in MAPC) {
        const [cc, rr, s] = MAPC[id];
        const x = X + cc * 32;
        const y = Y + rr * 24;
        const w = s * 32 - 2;

        R(x, y, w, 22, +id === sel ? '#c9a227' : '#2a3a2f');
        g.fillStyle = +id === sel ? '#000' : '#cfc';
        g.fillText(id, x + w / 2, y + 15);
      }

      R(X + 32, Y + 48, 62, 22, '#555');
      g.fillStyle = '#fff';
      g.fillText('TU', X + 63, Y + 63);
    }

    function camView(now) {
      R(30, 14, 580, 332, '#050805');

      g.save();
      g.beginPath();
      g.rect(40, 44, 560, 292);
      g.clip();

      room(sel);

      const here = ['r', 'h', 'o'].filter(k => ROUTES[k][A[k].pos] === sel);
      const hall2 = sel === 5 || sel === 6;

      here.forEach((k, i) =>
        critter(320 + (i - (here.length - 1) / 2) * 120, hall2 ? 190 : 170, hall2 ? .8 : .95, k, 'cam')
      );

      R(40, 44, 560, 292, 'rgba(10,50,25,.22)');
      g.restore();

      for (let i = 0; i < 120; i++) {
        g.fillStyle = `rgba(255,255,255,${rnd(.02, .12)})`;
        g.fillRect(rnd(40, 600), rnd(44, 336), rnd(2, 40), 1);
      }

      g.fillStyle = '#fff';
      g.font = 'bold 17px monospace';
      g.textAlign = 'left';
      g.fillText('CAM ' + sel + ' · ' + CAMS[sel - 1], 50, 36);

      if (Math.floor(now * 2) % 2) circ(585, 30, 6, '#e22');

      minimap();
    }

    function hud() {
      g.fillStyle = '#fff';
      g.font = 'bold 20px monospace';
      g.textAlign = 'right';

      g.fillText(HOURS[Math.min(5, Math.floor(t / cfg.len * 6))], 626, 28);

      g.font = '14px monospace';
      g.fillText('Noche ' + night, 626, 48);

      g.textAlign = 'left';
      g.font = 'bold 16px monospace';
      g.fillText('Energía: ' + Math.ceil(power) + '%', 14, 340);

      const u = Math.min(6, 1 + dL + dR + lL + lR + cam);

      for (let i = 0; i < u; i++) {
        R(14 + i * 14, 346, 10, 10, i < 2 ? '#3d3' : i < 4 ? '#dd3' : '#d33');
      }
    }

    function big(txt, sub, col) {
      R(0, 0, 640, 360, '#000');
      g.fillStyle = col || '#fff';
      g.textAlign = 'center';
      g.font = '300 56px sans-serif';
      g.fillText(txt, 320, 190);
      g.font = '18px sans-serif';
      g.fillStyle = '#aaa';
      g.fillText(sub, 320, 230);
    }

    function draw(now) {
      if (phase === 'intro') return big('12:00 AM', 'Noche ' + night);
      if (phase === 'win') return big('6:00 AM', 'Noche ' + night + ' superada', '#fc4');
      if (phase === 'dead') return big('GAME OVER', 'Enter o clic para reintentar la noche ' + night, '#e33');

      if (phase === 'scare') {
        R(0, 0, 640, 360, '#100');
        g.save();
        g.translate(rnd(-12, 12), rnd(-12, 12));
        critter(320, 250, 3.4, kind, 'scare');
        g.restore();
        return;
      }

      office(now);
      if (cam) camView(now);
      hud();
    }

    fresh(S.night);

    const stop = loop((dt, tt) => {
      update(dt);
      draw(tt);
    });

    return () => {
      dead = true;
      stop();
    };
  }
};