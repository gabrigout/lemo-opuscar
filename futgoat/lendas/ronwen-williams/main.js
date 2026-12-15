// Futgoat · Lendas e Heróis · Ronwen Williams (15/12/2026) — Woodcut Print. render(t) é puro.
// Pranchas: gancho (retrato entalhado) · abertura (Goat) · LENDA em cima / HERÓI embaixo (dois blocos entalhados em vez) · sábado · amanhã.
import * as WC from './engine/index.js';
import { clamp, lerp, seg, eo, eio, hash } from '/core/lib.js';

const W = 1080, H = 1920, PAPER = '#EFE8D8', INK = '#111111', GOLD = '#E3A91B';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await (await fetch('timeline.json')).json();
const A = TL.A, ENC0 = TL.enc0, VIN0 = TL.vin0, DUR = TL.dur, I = TL.intro;
await Promise.all(['400 40px "IM Fell English"', '400 40px "IM Fell English SC"', '40px Anton'].map(f => document.fonts.load(f)));
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const FIG = await img('img/fig.png'), HALO = await img('img/halo.png'), PL = await img('img/plate.png'), LOGO = await img('logo.png');
const ST = {}; for (const n of ['fechada', 'meia', 'oval']) ST[n] = await img('estados/' + n + '.png');
const EV = []; const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });

const [mask, m] = WC.canvas(W, H), [plateC, c] = WC.canvas(W, H), P = WC.makePrinter(W, H);

// ---------------------------------------------------------------- peças ----
const FULL = [50, 150, 980, 1100], TOP = [50, 150, 980, 530], BOT = [50, 720, 980, 530];
function ragged([x, y, w, h], s = 1) {   // borda do bloco: tinta rasgada, nunca retângulo limpo
  const pts = [], st = 18, j = (k) => (hash(k * 3.17 + s * 11.3) - .5) * 5;
  for (let u = 0; u < w; u += st) pts.push([x + u, y + j(u)]);
  for (let v = 0; v < h; v += st) pts.push([x + w + j(v + 999), y + v]);
  for (let u = w; u > 0; u -= st) pts.push([x + u, y + h + j(u + 1999)]);
  for (let v = h; v > 0; v -= st) pts.push([x + j(v + 2999), y + v]);
  return pts;
}
const block = (r, s) => WC.fillPoly(m, [ragged(r, s)], '#000');
const filt = (src, rect, sp, o = {}) => WC.woodcutFilter(src, { rect, sp, black: o.bk ?? .06, white: o.wt ?? .78, gamma: o.gm ?? 1.05, seed: o.seed ?? 3, reveal: { t0: 0, t1: o.dur ?? 1.4, mode: o.mode ?? 'light' } });
const off = (src, sx, sy, sw, sh, bg = '#000') => { const [k, q] = WC.canvas(sw, sh); q.fillStyle = bg; q.fillRect(0, 0, sw, sh); q.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh); return k; };

// figura inteira (gancho, sábado) e busto (lenda)
const FR = [555, 178, 412, 1040];
const F_FIG = filt(off(FIG, 0, 0, FIG.width, FIG.height), FR, 4.2, { dur: 1.5, bk: .03, wt: .5, gm: .75 });
const BR = [700, 236, 290, 330], BUST = off(FIG, 0, 0, FIG.width, Math.round(FIG.width * 330 / 290));
const F_BUST = filt(BUST, BR, 3.2, { dur: 1.0, bk: .03, wt: .5, gm: .75 });
// Goat: grande (abertura) e medalhão (canto inferior esquerdo, olhando para dentro)
const goatSrc = n => { const [k, q] = WC.canvas(1024, 1024); q.fillStyle = '#000'; q.fillRect(0, 0, 1024, 1024); q.drawImage(ST[n], 0, 0); return k; };
const GB = {}, GS = {}, MED = { x: 135, y: 1172, R: 82 };
for (const n of ['fechada', 'meia', 'oval']) { const s = goatSrc(n); GB[n] = filt(s, [250, 240, 580, 580], 4.2, { dur: .9, wt: .82 }); GS[n] = filt(s, [MED.x - 96, MED.y - 96, 192, 192], 2.0, { dur: .01, bk: .02, wt: .6, gm: .8 }); }

function drawFig(F, t, t0, rect, halo = true, plate = true) {
  if (t < t0) return;
  WC.drawStrokes(m, F.strokes, { t: t - t0 });
  const [x, y, w, h] = rect, k = clamp((t - t0 - 1.1) / .4);
  if (halo && k > 0) { m.globalAlpha = k; m.drawImage(HALO, x, y, w, h); m.globalAlpha = 1; }
  if (plate && k > 0) { c.globalAlpha = k; c.drawImage(PL, x, y, w, h); c.globalAlpha = 1; }
}
// texto entalhado: corte branco no bloco, aberto da esquerda para a direita como uma faca
function carve(str, x, y, size, t, t0, o = {}) {
  if (t < t0) return;
  const font = o.anton ? `${size}px Anton` : `400 ${size}px "${o.sc === false ? 'IM Fell English' : 'IM Fell English SC'}"`;
  m.font = font; const tw = m.measureText(str).width, al = o.align || 'center';
  const x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
  const d = o.d ?? clamp(.12 + str.length * .022, .15, .5), p = eo(clamp((t - t0) / d));
  m.save(); m.beginPath(); m.rect(x0 - 10, y - size * 1.1, (tw + 20) * p, size * 1.5); m.clip();
  m.fillStyle = '#fff'; m.textAlign = 'left'; m.textBaseline = 'alphabetic'; m.fillText(str, x0, y);
  m.restore();
  if (p < 1) { m.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const h1 = hash(i * 7.7 + t0 * 13); m.fillRect(x0 + tw * p + h1 * 12, y - size * .9 + hash(i + t0) * size, 3, 3); } }
  if (o.plate) { c.font = font; c.fillStyle = '#000'; c.textAlign = 'left'; c.globalAlpha = p; c.fillText(str, x0, y); c.globalAlpha = 1; }
}
const C = [];   // textos entalhados (para os eventos de som)
const T_ = (str, x, y, size, t0, o) => { C.push({ str, t0, size }); return t => carve(str, x, y, size, t, t0, o); };
const cuts = (path, w, t0, o = {}) => WC.cutAlong(path, { w, kind: o.kind || 'u', seg: [400, 600], gap: [0, 0], reveal: { t0, t1: t0 + (o.d ?? .25), speed: o.speed ?? 2200 } });
const ink = (str, x, y, size, o = {}) => { m.font = `400 ${size}px "${o.sc ? 'IM Fell English SC' : 'IM Fell English'}"`; m.fillStyle = '#000'; m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText(str, x, y); };

// ---------------------------------------------------------------- pranchas ----
const L = 300;   // centro da coluna de texto à esquerda
// GANCHO
const hookT = [
  T_('TIROU O', L, 300, 74, I + .3), T_('PALMEIRAS', L, 380, 84, I + .55),
  T_('7', L, 600, 250, A.sete - .05), T_('DEFESAS', L, 720, 62, A.sete + .15),
  T_('2', L, 900, 250, A.dois - .05), T_('PÊNALTIS PEGOS', L, 1000, 50, A.dois + .2),
  T_('AMANHÃ × PSG', L, 1080, 56, A.psg - .2)];
const titleT = [T_('LENDAS', L, 420, 96, A.hoje), T_('E HERÓIS', L, 510, 74, A.hoje + .35), T_('RONWEN', L + 10, 800, 88, A.ronwen - .1), T_('WILLIAMS', L + 10, 885, 76, A.ronwen + .25)];
ev(I + .1, 'carvefig'); ev(A.hoje - .05, 'cut');
function sHook(t) {
  block(FULL, 1);
  drawFig(F_FIG, t, I + .1, FR);
  if (t < A.hoje - .05) hookT.forEach(f => f(t)); else titleT.forEach(f => f(t));
}
// ABERTURA: o Goat entalhado, depois a folha se divide em dois blocos
const abT = [T_('A LENDA', 540, 450, 120, A.emcima + .1), T_('O HERÓI', 540, 1020, 120, A.embaixo + .05)];
ev(A.fala - .05, 'cut'); ev(A.fala, 'carvefig'); ev(A.emcima - .1, 'cut');
function sAbertura(t) {
  if (t < A.emcima - .1) {
    block(FULL, 2);
    const fr = Math.min(TL.mouth.length - 1, Math.round(t * TL.fps)), st = ['fechada', 'meia', 'oval'][TL.mouth[fr] || 0];
    WC.drawStrokes(m, GB[st].strokes, { t: t - A.fala });
    m.strokeStyle = '#fff'; m.lineWidth = 6; m.beginPath(); m.arc(540, 530, 318, 0, 7); m.stroke();
    carve('FALA, TORCEDOR!', 540, 1000, 92, t, A.fala + .1); carve('EU SOU O GOAT', 540, 1110, 64, t, A.fala + .7);
  } else {
    block(TOP, 3); block(BOT, 4);
    abT.forEach(f => f(t));
  }
}
// LENDA (em cima) e HERÓI (embaixo)
const lT = [T_('LENDA · SUNDOWNS', 370, 225, 52, A.lenda + .1),
  T_('2022', 370, 380, 150, A.l2022 - .05), T_('CHEGOU AO SUNDOWNS', 370, 430, 38, A.l2022 + .4),
  T_('DEPOIS DE 12 ANOS NO SUPERSPORT', 370, 480, 34, A.doze - .1),
  T_('CAMPEÃO NA 1ª TEMPORADA', 370, 540, 40, A.campeao - .1),
  T_('2024 · INDICADO AO YASHIN', 370, 605, 38, A.l2024 - .05), T_('1º GOLEIRO DE CLUBE AFRICANO', 370, 652, 35, A.indicado - .1)];
const hT = [T_('HERÓI · ÁFRICA DO SUL', 540, 795, 52, A.heroi + .1), T_('COPA AFRICANA · QUARTAS', 540, 855, 38, A.copa - .05), T_('CONTRA CABO VERDE', 300, 905, 34, A.copa + .9),
  T_('0 × 0', 320, 1000, 100, A.zero - .05, { anton: true }), T_('4 PÊNALTIS', 320, 1062, 56, A.quatro - .05),
  T_('SEMIFINAL APÓS 24 ANOS', 540, 1225, 38, A.semi - .05)];
const GOAL = { x0: 575, x1: 1000, y0: 935, y1: 1180 };
const goalCuts = [...cuts([[GOAL.x0, GOAL.y1], [GOAL.x0, GOAL.y0], [GOAL.x1, GOAL.y0], [GOAL.x1, GOAL.y1]], 11, A.copa + .3, { d: .5, speed: 1600 }),
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(k => cuts([[GOAL.x0 + 30 + k * 57, GOAL.y0 + 8], [GOAL.x0 + 30 + k * 57, GOAL.y1]], 2.2, A.copa + .6 + k * .04, { kind: 'k', d: .2 })),
  ...[0, 1, 2, 3].flatMap(k => cuts([[GOAL.x0 + 8, GOAL.y0 + 50 + k * 50], [GOAL.x1 - 8, GOAL.y0 + 50 + k * 50]], 2.2, A.copa + .8 + k * .04, { kind: 'k', d: .2 }))];
const BALLS = [[660, 1000], [905, 1000], [660, 1115], [905, 1115]].map(([x, y], k) => ({ x, y, t0: A.quatro + k * .32,
  s: WC.shape([WC.ellipse(x, y, 38, 38, 40)], { light: WC.light(-.5, -.6, .6), sp: 6, halo: 7, dir: WC.dirRing(x, y), reveal: { t0: A.quatro + k * .32, t1: A.quatro + k * .32 + .25, key: (px, py) => Math.hypot(px - x, py - y) / 40 } }) }));
BALLS.forEach(b => ev(b.t0, 'ball'));
ev(A.lenda, 'cut'); ev(A.l2022 - .1, 'carvefig'); ev(A.heroi, 'cut');
function sDuplo(t) {
  block(TOP, 3); block(BOT, 4);
  lT.forEach(f => f(t)); drawFig(F_BUST, t, A.l2022 - .1, BR, true, false);
  if (t < A.heroi) { carve('O HERÓI', 540, 1020, 120, t, -1); return; }
  hT.forEach(f => f(t)); WC.drawStrokes(m, goalCuts, { t });
  for (const b of BALLS) if (t >= b.t0) { m.fillStyle = '#000'; m.beginPath(); m.arc(b.x, b.y, 46, 0, 7); m.fill(); b.s.draw(m, t); WC.plate(c, [WC.ellipse(b.x, b.y, 40, 40, 40)], clamp((t - b.t0) / .2)); }
}
// SÁBADO
const sT = [T_('SÁBADO · DOHA', L, 250, 58, A.sabado + .1), T_('PALMEIRAS', L, 330, 62, A.zz - .3), T_('0 × 0', L, 440, 110, A.zz, { anton: true }), T_('SUNDOWNS', L, 520, 62, A.zz + .2),
  T_('120 MINUTOS', L, 585, 44, A.cento - .05), T_('7 DEFESAS', L, 770, 54, A.sete2 + .5),
  T_('NOS PÊNALTIS:', L, 835, 40, A.penaltis - .05), T_('✕ GUSTAVO GÓMEZ', L, 890, 42, A.gomez - .05, { sc: false }), T_('✕ FELIPE ANDERSON', L, 942, 42, A.felipe - .05, { sc: false }),
  T_('1º AFRICANO CAMPEÃO', L + 15, 1020, 40, A.primeiro - .05), T_('DA COPA CHALLENGER', L, 1070, 40, A.primeiro + .5)];
const tally = [0, 1, 2, 3, 4, 5, 6].flatMap(k => k === 4 ? cuts([[L - 140, 700], [L + 20, 625]], 7, A.sete2 + k * .1, { d: .12 }) : cuts([[L - 150 + (k > 4 ? k - 1 : k) * 42 + (k > 4 ? 30 : 0), 615], [L - 150 + (k > 4 ? k - 1 : k) * 42 + (k > 4 ? 30 : 0), 710]], 9, A.sete2 + k * .1, { d: .1 }));
for (let k = 0; k < 7; k++) ev(A.sete2 + k * .1, 'stab', { v: .6 });
ev(A.sabado, 'cut');
function sSabado(t) { block(FULL, 5); drawFig(F_FIG, t, A.sabado - 2, FR); sT.forEach(f => f(t)); WC.drawStrokes(m, tally, { t }); }
// AMANHÃ
const BX = 540, BY = 560;
const RAYS = WC.rays(BX, BY, { n: 44, r0: 195, r1: [270, 330], w: 11, seed: 3, reveal: { t0: A.amanha + .2, t1: A.amanha + 1.2 } });
const BALL = WC.shape([WC.ellipse(BX, BY, 150, 150, 72)], { light: WC.light(-.5, -.6, .6), sp: 9, halo: 12, dir: WC.dirRing(BX, BY), reveal: { t0: A.amanha, t1: A.amanha + .6, key: (px, py) => Math.hypot(px - BX, py - BY) / 170 } });
const aT = [T_('AMANHÃ · CATAR', 540, 225, 60, A.amanha + .05), T_('SUNDOWNS × PSG', 540, 860, 90, A.psg2 - .6), T_('FINAL DO INTERCONTINENTAL', 540, 925, 40, A.catar - .1),
  T_('O RONWEN SEGURA?', 540, 1020, 72, A.segura), T_('COMENTA', 540, 1100, 54, A.comenta)];
ev(A.amanha, 'cut'); ev(A.amanha + .2, 'rays');
function sAmanha(t) {
  block(FULL, 6); WC.drawStrokes(m, RAYS, { t });
  m.fillStyle = '#000'; m.beginPath(); m.arc(BX, BY, 166, 0, 7); m.fill(); BALL.draw(m, t);
  WC.plate(c, [WC.ellipse(BX, BY, 153, 153, 72)], clamp((t - A.amanha - .4) / .3));
  aT.forEach(f => f(t));
}
for (const x of C) ev(x.t0, 'carve', { d: clamp(.12 + x.str.length * .022, .15, .5), v: Math.min(1, x.size / 90) });

// ---------------------------------------------------------------- medalhão, legendas, margens ----
function medalhao(t) {
  if (t < A.emcima - .1 || t >= ENC0 - .3) return;
  const { x, y, R } = MED, fr = Math.min(TL.mouth.length - 1, Math.round(t * TL.fps)), st = ['fechada', 'meia', 'oval'][TL.mouth[fr] || 0];
  m.fillStyle = '#fff'; m.beginPath(); m.arc(x, y, R + 12, 0, 7); m.fill();
  m.fillStyle = '#000'; m.beginPath(); m.arc(x, y, R, 0, 7); m.fill();
  m.save(); m.beginPath(); m.arc(x, y, R - 8, 0, 7); m.clip(); WC.drawStrokes(m, GS[st].strokes, { t: 99 }); m.restore();
  m.strokeStyle = '#fff'; m.lineWidth = 3; m.beginPath(); m.arc(x, y, R - 5, 0, 7); m.stroke();
}
function margens(t, id) {
  ink('LENDAS E HERÓIS', 540, 92, 54, { sc: true });
  m.fillStyle = '#000'; m.fillRect(300, 126, 480, 3);
  const S = TL.subs.find(s => t >= s.s && t < s.e && !s.enc);
  if (S) ink(S.txt, 540, 1336, 58);
  if (id === 'hook' || id === 'sab' || id === 'duo') ink('Foto: Gadlee · CC BY-SA 4.0 · Wikimedia Commons (modificada)', 540, 1410, 22);
}

// ---------------------------------------------------------------- vinheta e encerramento (identidade do canal) ----
function anton(str, x, y, size, col, drop) { g.font = `${size}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (drop) { g.fillStyle = '#8A5A12'; g.fillText(str, x + drop, y + drop); } g.fillStyle = col; g.fillText(str, x, y); }
function sVinheta(t, V0) {
  g.fillStyle = '#2A2A2E'; g.fillRect(0, 0, W, H);
  const p = seg(t, V0, V0 + .35), q = seg(t, V0 + .9, V0 + 1.3), r = seg(t, V0, V0 + .6);
  if (r < 1) { const rr = 270 + 330 * eo(r); g.fillStyle = '#D4A537'; g.beginPath(); g.arc(540, 860, rr, 0, 7); g.fill(); g.fillStyle = '#2A2A2E'; g.beginPath(); g.arc(540, 860, rr - 26 * (1 - r), 0, 7); g.fill(); }
  const a = seg(t, V0 + .25, V0 + .55); if (a > 0) { g.globalAlpha = a; anton('FUTGOAT', 540, 1240, 120, '#D4A537', 8); g.globalAlpha = 1; }
  const s = (.2 + .9 * eo(p) - .1 * q) * (1 - q * .9), z = 520 * s;
  g.save(); g.translate(540, 860); g.rotate((1 - eo(p)) * -.6); g.drawImage(LOGO, -z / 2, -z / 2, z, z); g.restore();
}
ev(0, 'vinheta0'); ev(VIN0, 'vinheta');
function sEnc(t) {
  g.fillStyle = '#2A2A2E'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(212,165,55,.16)';
  for (let q = 0; q < 20; q++) { const a0 = q / 20 * Math.PI * 2 + t * .04, a1 = a0 + Math.PI / 20; g.beginPath(); g.moveTo(540, 700); g.lineTo(540 + Math.cos(a0) * 1700, 700 + Math.sin(a0) * 1700); g.lineTo(540 + Math.cos(a1) * 1700, 700 + Math.sin(a1) * 1700); g.fill(); }
  const k = seg(t, ENC0 - .3, ENC0 - .14), s = 1 + .18 * (1 - eo(k));
  g.fillStyle = '#8A5A12'; g.beginPath(); g.arc(552, 712, 250 * s, 0, 7); g.fill(); g.fillStyle = PAPER; g.beginPath(); g.arc(540, 700, 250 * s, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); const z = 440 * s; g.drawImage(LOGO, 540 - z / 2, 700 - z / 2, z, z);
  const a = seg(t, ENC0 + 4.6, ENC0 + 5.2); if (a > 0) { g.globalAlpha = a; anton('O MELHOR DO FUTEBOL', 540, 1080, 84, '#D4A537', 7); g.globalAlpha = 1; }
  const S = TL.subs.find(x => t >= x.s && t < x.e && x.enc);
  if (S) { g.font = '400 56px "IM Fell English"'; const tw = g.measureText(S.txt).width + 60; g.fillStyle = PAPER; g.fillRect(540 - tw / 2, 1290, tw, 92); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(S.txt, 540, 1338); }
}
ev(ENC0 - .3, 'stampbig'); ev(ENC0 + 4.6, 'print');

// ---------------------------------------------------------------- render ----
const CUTS = [[I, 'intro'], [A.fala - .05, 'hook'], [A.lenda, 'ab'], [A.sabado, 'duo'], [A.amanha, 'sab'], [ENC0 - .3, 'ama'], [VIN0, 'enc'], [1e9, 'vin']];
const IMP = [A.hoje - .05, A.fala - .05, A.emcima - .1, A.lenda, A.heroi, A.sabado, A.amanha];   // cada corte seco = nova impressão
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR;
window.render = t => {
  const id = CUTS.find(([e]) => t < e)[1];
  if (id === 'intro') return sVinheta(t, 0);
  if (id === 'vin') return sVinheta(t, VIN0);
  if (id === 'enc') return sEnc(t);
  m.fillStyle = '#fff'; m.fillRect(0, 0, W, H); c.clearRect(0, 0, W, H);
  if (id === 'hook') sHook(t); else if (id === 'ab') sAbertura(t); else if (id === 'duo') sDuplo(t); else if (id === 'sab') sSabado(t); else sAmanha(t);
  medalhao(t); margens(t, id);
  const imp = IMP.filter(x => x <= t).length, j = IMP.find(x => t >= x && t < x + 2 / 30);
  const reg = j !== undefined ? [3 + 9 * (hash(imp) - .5), 2 + 9 * (hash(imp + 5) - .5)] : [3, 2];
  g.drawImage(P.render(mask, plateC, { seed: 4, inkSeed: 10 + imp, plate: GOLD, reg }), 0, 0);
};
window.READY = true;
