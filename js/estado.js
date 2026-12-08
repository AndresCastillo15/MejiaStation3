const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- progreso guardado ----------
const DEF = { best: 0, dev: 0, fnaf: 0, night: 1, fnafDone: 0, utkll: 0, utDone: 0, tloz: 0, zelda: 0, final: 0, zmap: 1, bow: 0, tr: {}, money: 0, paid: {}, premium: 0, owned: {}, theme: '' };
const S = structuredClone(DEF);
try { Object.assign(S, JSON.parse(localStorage.getItem('ms3') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('ms3', JSON.stringify(S)); } catch (e) {} };

