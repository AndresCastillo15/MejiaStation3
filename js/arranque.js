// ---------- arranque: MejiaStation 3 ----------
let bootStage = 0, skipBoot = false;
const w = ms => skipBoot ? 0 : sleep(ms);
function bootKey() { if (bootStage >= 2) skipBoot = true; else if (!bootStage) boot(); }
$('#boot').onclick = bootKey;
async function boot() {
  bootStage = 1;
  try { ac().resume(); } catch (e) {}
  $('#bhint').style.display = 'none';
  $('#b1').classList.add('on'); await sleep(2300);
  $('#b1').classList.remove('on'); await sleep(900);
  bootStage = 2; sfx.boot();
  $('#boot').classList.add('clear'); hueT = 275;
  $('#b2').classList.add('on'); await w(3800);
  $('#b2').classList.remove('on');
  $('#boot').classList.remove('on'); await w(500);
  hueT = menuHue();
  $('#xmb').classList.add('on'); mode = 'menu'; buildMenu(); sfx.welcome();
}

const menuHue = () => THEMES[S.theme] ?? 215 + Math.sin(new Date().getHours() / 24 * 6.28) * 35;

