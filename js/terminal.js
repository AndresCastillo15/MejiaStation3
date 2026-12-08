// ================= TERMINAL DE DESARROLLADOR =================
const TERM = {
  title: 'Consola de desarrollador',
  start(el) {
    el.innerHTML = '<div id="term"><div id="tlog"></div><div id="tin"><span>mejia@ms3:~$</span><input id="tcmd" autocomplete="off" spellcheck="false"></div></div>';
    const log = $('#tlog'), inp = $('#tcmd');
    let dead = false, busyCmd = false;
    const print = s => { const d = document.createElement('div'); d.textContent = s; log.appendChild(d); log.scrollTop = 1e9; return d; };
    async function prog(label, done) {          // barra de progreso de mentira
      const d = print(label);
      for (let i = 0; i <= 20; i++) {
        if (dead) return false;
        d.textContent = label + '\n[' + '#'.repeat(i) + '.'.repeat(20 - i) + '] ' + i * 5 + '%'; log.scrollTop = 1e9; tone(300 + i * 25, .04, 'square', .02);
        await sleep(70);
      }
      print(done); return true;
    }
    // archivo con anuncios: requiere el flag `need` (o ninguno) y activa `flag`
    const debloat = (file, flag, need, why) => async () => {
      if (S[flag]) return print(file + ' ya está limpio.');
      if (need && !S[need]) return print(why);
      if (await prog('Eliminando anuncios de ' + file + '...', 'Listo.')) { S[flag] = 1; save(); trophy(flag, 'Anuncios eliminados: ' + file); }
    };
    const cmds = {
      help: () => print('Comandos: help, estado, clear, reset -all (borra todo el progreso)\nAlgunos archivos tienen anuncios. Los desarrolladores saben cómo quitarlos.'),
      estado: () => print([['fnaf.exe', 'fnaf'], ['utkll.bat', 'utkll'], ['tloz.bat', 'tloz']].map(([n, f]) => n.padEnd(11) + (S[f] ? '[limpio]' : '[con anuncios]')).join('\n')),
      clear: () => { log.innerHTML = ''; },
      'debloat -fnaf.exe': debloat('fnaf.exe', 'fnaf'),
      'debloat -utkll.bat': debloat('utkll.bat', 'utkll', 'fnafDone', 'ERROR: acceso denegado. Falta una autorización de seguridad.'),
      'debloat -tloz.bat': debloat('tloz.bat', 'tloz', 'utDone', 'ERROR: acceso denegado. Falta una autorización de seguridad.'),
      'abrir -regalo.exe': async () => {
        if (!S.zelda) return print('ERROR: regalo.exe no encontrado.');
        if (!await prog('Descifrando regalo.exe...', 'Regalo desbloqueado.')) return;
        S.final = 1; save(); await sleep(900);
        if (!dead) { closeScreen(); ci = CATS.length - 1; ii = 0; buildMenu(); }
      },
      'reset -all': async () => {                // borra todo el progreso y deja la consola como recién encendida
        Object.assign(S, structuredClone(DEF)); save(); hueT = menuHue(); spotCur = -1;
        const w = $('#spotwrap'); if (w) w.innerHTML = '';
        print('Progreso borrado. Volviendo al menú...'); await sleep(900);
        if (!dead) { ci = 0; ii = 0; closeScreen(); }
      }
    };
    inp.onkeydown = async e => {
      if (e.key !== 'Enter' || busyCmd) return;
      const raw = inp.value, cmd = raw.trim().toLowerCase().replace(/\s+/g, ' '); inp.value = '';
      print('mejia@ms3:~$ ' + raw);
      if (!cmd) return;
      busyCmd = true;
      if (cmds[cmd]) await cmds[cmd](); else print('comando no reconocido: ' + cmd + '. Escribe "help".');
      busyCmd = false;
    };
    print('MejiaOS Developer Console v1.0\nEscribe "help" para ver los comandos.\n');
    setTimeout(() => inp.focus(), 50);
    return () => { dead = true; };
  }
};

