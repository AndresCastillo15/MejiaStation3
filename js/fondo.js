// ---------- fondo animado de ondas ----------
const bg = $('#bg'), bx = bg.getContext('2d');
let W, H, hue = 275, hueT = 275, bgOn = true;
const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(.4, 1.8), p: rnd(0, 6) }));
function rs() { W = bg.width = innerWidth; H = bg.height = innerHeight; }
addEventListener('resize', rs); rs();
function drawBg(t) {
  requestAnimationFrame(drawBg);
  if (!bgOn) return;
  hue += (hueT - hue) * .03;
  const g = bx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(${hue},65%,36%)`); g.addColorStop(1, `hsl(${hue + 15},80%,9%)`);
  bx.fillStyle = g; bx.fillRect(0, 0, W, H);
  for (let k = 0; k < 4; k++) {
    const base = H * (.55 + k * .035), amp = H * (.07 + k * .014), sp = t * .0004 * (1 + k * .3);
    bx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = base + Math.sin(x * .003 + sp + k * 1.7) * amp + Math.sin(x * .007 - t * .0006 + k) * amp * .4;
      x ? bx.lineTo(x, y) : bx.moveTo(x, y);
    }
    for (let x = W; x >= 0; x -= 24) {
      bx.lineTo(x, base + H * .05 + Math.sin(x * .003 + sp + k * 1.7 + .6) * amp * 1.1 + Math.sin(x * .007 - t * .0006 + k + .4) * amp * .4);
    }
    bx.closePath(); bx.fillStyle = `rgba(255,255,255,${.055 - k * .01})`; bx.fill();
  }
  stars.forEach(s => {
    bx.fillStyle = `rgba(255,255,255,${.25 + .35 * Math.sin(t * .002 + s.p)})`;
    bx.fillRect(s.x * W, s.y * H, s.s, s.s);
  });
}
requestAnimationFrame(drawBg);

