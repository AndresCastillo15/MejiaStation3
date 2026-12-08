// ---------- trofeos y avisos ----------
const peso = n => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const toastQ = []; let toastBusy = false;
async function toast(title, sub, snd) {            // avisos en cola, uno tras otro
  toastQ.push([title, sub, snd]); if (toastBusy) return; toastBusy = true;
  while (toastQ.length) {
    const [a, b, s] = toastQ.shift(), t = $('#toast');
    t.innerHTML = `<b>${a}</b><span>${b}</span>`; t.classList.add('on'); if (s) s();
    await sleep(3400); t.classList.remove('on'); await sleep(500);
  }
  toastBusy = false;
}
function trophy(id, txt) { if (S.tr[id]) return; S.tr[id] = 1; save(); updInfo(); toast('Trofeo desbloqueado', txt, sfx.trophy); }
function reward(id, txt) {                           // el monto sale de PREMIOS                      // dinero por pasarte un juego (solo la primera vez)
  const amt = PREMIOS[id]; if (S.paid[id]) return; S.paid[id] = 1; S.money += amt; save(); updInfo(); toast('Ganaste ' + peso(amt), txt, sfx.ok);
}
let modalOpen = false;
function modal(title, body, cmd, alert) {
  return new Promise(res => {
    $('#mt').textContent = title; $('#mb').innerHTML = body;
    const c = $('#mc'); c.textContent = cmd || ''; c.style.display = cmd ? 'block' : 'none';
    $('#modal').classList.toggle('alert', !!alert);
    $('#modal').classList.add('on'); modalOpen = true;
    $('#mok').onclick = () => {
      if (!modalOpen) return;
      modalOpen = false; $('#modal').classList.remove('on'); sfx.ok(); res();
    };
    $('#mok').focus();
  });
}

