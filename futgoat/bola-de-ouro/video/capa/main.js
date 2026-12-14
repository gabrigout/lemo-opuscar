// capa da semana 2 (still): grade de retratos com o 1º escondido
import { createPop, INK, T, rectPts, ellipsePts } from '../engine/pop.js';
INK.red = [0x8A, 0x5A, 0x12]; INK.yellow = [0xD4, 0xA5, 0x37]; INK.blue = [0x2A, 0x2A, 0x2E]; INK.black = [0x11, 0x11, 0x11]; INK.paper = [0xF2, 0xE9, 0xD8];
const GOLD = { y: 1 }, BRONZE = { r: 1 }, GRAF = { b: 1 }, PAPER = T.white;
const pop = createPop(document.getElementById('c'), { W: 1080, H: 1920 });
await Promise.all(['40px Anton', '40px Archivo'].map(f => document.fonts.load(f)));
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const TOP = (await (await fetch('../top10.json')).json()).slice(0, 10);
const ps = TOP.filter(p => !p.gk && p.pos > 1 && p.pos < 10).sort((a, b) => a.pos - b.pos);
const IM = {}; for (const p of ps) IM[p.slug] = { p: await img('../retratos/' + p.slug + '_p.png'), k: await img('../retratos/' + p.slug + '_k.png') };
function portrait(slug, x, y, w) {
  const P = IM[slug], h = w * 1.2, g = pop.P, L = pop.L;
  pop.fill(rectPts(x + 10, y + 10, w, h), BRONZE); pop.fill(rectPts(x, y, w, h), PAPER); pop.over(rectPts(x, y, w, h), { b: .3 });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(P.p, x, y, w, h); g.restore();
  L.save(); L.beginPath(); L.rect(x, y, w, h); L.clip(); L.globalCompositeOperation = 'destination-out'; L.drawImage(P.p, x, y, w, h); L.globalCompositeOperation = 'source-over'; L.drawImage(P.k, x, y, w, h); L.restore();
  pop.outline(rectPts(x, y, w, h), 4.5, { closed: true });
}
function lab(x, y, lines, o = {}) {
  const padX = 34, padY = 20, gap = 6;
  const w = Math.max(...lines.map(l => pop.measure(l.s, { size: l.size, font: l.font || 'Anton' }))) + padX * 2;
  const h = lines.reduce((a, l) => a + l.size * 1.1, 0) + gap * (lines.length - 1) + padY * 2;
  pop.save(); pop.translate(x, y); pop.rotate(o.rot || 0);
  pop.fill(rectPts(-w / 2 + 14, 14, w, h), o.sh || BRONZE); pop.fill(rectPts(-w / 2, 0, w, h), PAPER); pop.outline(rectPts(-w / 2, 0, w, h), 5);
  let yy = padY; for (const l of lines) { const lh = l.size * 1.1; pop.text(l.s, 0, yy + lh / 2, { size: l.size, font: l.font || 'Anton', ...(l.ink ? { fill: l.ink } : {}) }); yy += lh + gap; }
  pop.restore();
}
window.render = () => {
  pop.begin({ x: 540, y: 960, zoom: 1 }, { desk: null });
  pop.fill(rectPts(-10, -10, 1100, 1940), GRAF);
  for (let q = 0; q < 18; q++) { const a0 = q / 18 * Math.PI * 2, a1 = a0 + Math.PI / 18; pop.over([[540, 1000], [540 + Math.cos(a0) * 1800, 1000 + Math.sin(a0) * 1800], [540 + Math.cos(a1) * 1800, 1000 + Math.sin(a1) * 1800]], { y: .2 }); }
  const w = 220, h = 264, xs = [180, 430, 680], ys = [640, 924, 1208]; let n = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = xs[c], y = ys[r];
    if (r === 1 && c === 1) {
      pop.fill(rectPts(x + 12, y + 12, w, h), BRONZE); pop.fill(rectPts(x, y, w, h), GOLD); pop.over(rectPts(x, y, w, h), { r: .25 });
      pop.text('1º', x + w / 2, y + 100, { size: 120, fill: PAPER, inline: 4 }); pop.text('?', x + w / 2, y + 205, { size: 110, fill: GRAF });
      pop.outline(rectPts(x, y, w, h), 6, { closed: true });
    } else { const p = ps[n++]; portrait(p.slug, x, y, w); pop.fill(rectPts(x - 4, y + h - 50, 70, 50), PAPER); pop.outline(rectPts(x - 4, y + h - 50, 70, 50), 3.5, { closed: true }); pop.text(p.pos + 'º', x + 31, y + h - 24, { size: 40 }); }
  }
  lab(540, 360, [{ s: 'TOP 10 DO GOAT', size: 122 }, { s: 'BOLA DE OURO 2027', size: 56, font: 'Archivo', ink: BRONZE }], { rot: -.03 });
  lab(540, 1478, [{ s: 'SEMANA 2 · SEM GOLEIRO', size: 62, ink: GOLD }], { rot: .03, sh: GOLD });
  pop.present({ cell: 5.2, off: [[0, 0], [1.4, -.9], [-1.1, 1]], age: .08, rough: .1 });
};
window.DUR = 1; window.READY = true;
