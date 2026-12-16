// Futgoat · GOAT · "As 5 maiores zebras contra brasileiros no Mundial" (16/12/2026) — Dark Tech Keynote, vertical. render(t) é puro.
// v2 (16/12, depois da final): PSG 2 × 0 Sundowns, a escrita continua. Placar em cartões de interface; o dourado do canal é a única cor de destaque; o vermelho só existe para "eliminado" e "perdeu a final".
import * as E from './engine.js';
const { clamp, lerp, seg, eo, ei, eio, back, hash, TAU } = E;
const W = 1080, H = 1920, GOLD = '#D4A537';
E.setAccent(GOLD);
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TL = await (await fetch('timeline.json')).json();
const A = TL.A, ENC0 = TL.enc0, VIN0 = TL.vin0, DUR = TL.dur, I = TL.intro;
await Promise.all(['600 40px Inter', '600 40px InterTight', '500 40px JBMono', '40px Anton'].map(f => document.fonts.load(f)));
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const LOGO = await img('logo.png'); const ST = {}; for (const n of ['fechada', 'meia', 'oval', 'olhos_fechados_overlay']) ST[n] = await img('estados/' + n + '.png');
const EV = []; const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });

// ---------------------------------------------------------------- dados ----
const RANK = [
  { n: 5, z: 'TIGRES', de: 'MÉXICO', br: 'PALMEIRAS', pl: '1 × 0', ano: '2021', loc: 'DOHA', info: 'GOL DE PÊNALTI DE GIGNAC', fin: 'PERDEU 0 × 1 DO BAYERN', infoW: 'Gignac.' },
  { n: 4, z: 'AL HILAL', de: 'ARÁBIA SAUDITA', br: 'FLAMENGO', pl: '3 × 2', ano: '2023', loc: 'TÂNGER', info: 'FLAMENGO ERA O CAMPEÃO DA LIBERTADORES', fin: 'PERDEU 3 × 5 DO REAL MADRID', infoW: 'campeão' },
  { n: 3, z: 'SUNDOWNS', de: 'ÁFRICA DO SUL', br: 'PALMEIRAS', pl: '0 × 0', ano: 'SÁBADO', loc: 'DOHA', info: 'VITÓRIA NOS PÊNALTIS · 5 × 4', infoW: 'vitória' },
  { n: 2, z: 'RAJA CASABLANCA', de: 'MARROCOS', br: 'ATLÉTICO-MG', pl: '3 × 1', ano: '2013', loc: 'MARRAKECH', info: 'GOL DE FALTA DE RONALDINHO NÃO BASTOU', fin: 'PERDEU 0 × 2 DO BAYERN', infoW: 'falta' },
  { n: 1, z: 'MAZEMBE', de: 'CONGO', br: 'INTERNACIONAL', pl: '2 × 0', ano: '2010', loc: 'ABU DHABI', info: '1ª VEZ QUE O CAMPEÃO DA LIBERTADORES CAIU ANTES DA FINAL', fin: 'PERDEU 0 × 3 DA INTER DE MILÃO', infoW: 'primeira' }];

// ---------------------------------------------------------------- utilidades ----
const txt = (s, x, y, px, wt = 600, fam = 'ui', col = E.PAL.text, al = 'center', a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.font = E.font(px, wt, fam); g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
const fit = (s, px, wt, fam, maxW) => { g.font = E.font(px, wt, fam); const w = g.measureText(s).width; return w > maxW ? px * maxW / w : px; };
const spawn = (t, t0, d = .28) => clamp((t - t0) / d);   // 0..1
const pop = p => p <= 0 ? 0 : E.back ? Math.min(1.08, back(p)) : eo(p);
function stage(t) { E.bg(g, { cy: H * .3 }); E.grid(g, { ox: 540, oy: 960, module: 48 }); }
function badgeR(x, y, s, a = 1, col = E.PAL.red) {   // selo vermelho (problema)
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = E.font(30, 700, 'mono'); const w = g.measureText(s).width + 40;
  g.fillStyle = E.rgba(col, .16); E.rr(g, x - w / 2, y - 26, w, 52, 26); g.fill(); g.strokeStyle = E.rgba(col, .7); g.lineWidth = 1.5; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); g.restore();
}
function label(s, x, y, a = 1, col = E.PAL.dim, px = 26) { txt(s, x, y, px, 500, 'mono', col, 'center', a); }

// ---------------------------------------------------------------- gancho ----
ev(I, 'scramble'); ev(A.escrita1 - .1, 'glass'); ev(A.sund1 - .1, 'press');
function sHook(t) {
  stage(t);
  E.glow(g, 540, 640, 520, GOLD, .10 * spawn(t, I, .6));
  E.scramble(g, '5', 540, 860, t, [A.cinco + .25], { px: 560, align: 'center', color: GOLD, start: I + .05 });
  label('ZEBRAS QUE TIRARAM BRASILEIROS DO MUNDIAL', 540, 950, spawn(t, A.cinco + .4), E.PAL.text, 28);
  const p = pop(spawn(t, A.escrita1 - .1));
  if (p > 0) { g.save(); g.translate(540, 1080); g.scale(p, p); E.panel(g, -380, -60, 760, 120, { r: 60 }); txt('ESCRITA: NENHUMA QUEBROU', 0, 2, 44, 700, 'ui', E.PAL.text); g.restore(); }
  const q = pop(spawn(t, A.sund1 - .1));
  if (q > 0) {
    g.save(); g.translate(540, 1215); g.scale(q, q);
    const path = new Path2D(); path.roundRect(-360, -52, 720, 104, 52); E.litShape(g, path, { accent: true, glowR: 30, bbox: [-360, -52, 720, 104] });
    txt('HOJE · PSG 2 × 0 SUNDOWNS', 0, 2, 44, 800, 'ui', '#14110A'); g.restore();
  }
}
// ---------------------------------------------------------------- abertura: o Goat ----
function goatMed(t, x, y, R, a = 1) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a;
  g.shadowColor = E.rgba(GOLD, .5); g.shadowBlur = 30; g.fillStyle = '#1A1E28'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = GOLD; g.lineWidth = Math.max(3, R * .04); g.stroke();
  const fr = Math.min(TL.mouth.length - 1, Math.round(t * TL.fps)), st = t < ENC0 - .4 ? ['fechada', 'meia', 'oval'][TL.mouth[fr] || 0] : 'fechada';
  const sz = R * 2.3, bob = R * .02 * Math.abs(Math.sin(t * 3.3));
  g.beginPath(); g.arc(x, y, R - 3, 0, TAU); g.rect(x - R * 2, y - R * 3, R * 4, R * 3); g.clip();
  g.drawImage(ST[st], x - sz / 2, y + R - sz - bob, sz, sz);
  if (TL.blinks.some(b => t >= b && t < b + .14)) g.drawImage(ST.olhos_fechados_overlay, x - sz / 2, y + R - sz - bob, sz, sz);
  g.restore();
}
ev(A.fala - .05, 'expand');
function sAbertura(t) {
  stage(t);
  const a = spawn(t, A.fala + .9, .3);
  if (a > 0) { g.save(); g.globalAlpha = eo(a); E.panel(g, 140, 1060, 800, 150, { r: 30 }); txt('TOP 5 · ZEBRAS NO MUNDIAL', 540, 1110, 48, 800); label('RANKING DO GOAT · CRITÉRIO: TAMANHO DA ZEBRA', 540, 1170, 1, E.PAL.dim, 24); g.restore(); }
}
// ---------------------------------------------------------------- cartões do ranking ----
const CARD = { x: 80, y: 600, w: 920, h: 520 };
RANK.forEach((r, k) => { ev(A.pos[k] - .05, 'expand'); ev(A.pos[k] + .15, 'scramble'); ev(A.zeb[k], 'press'); ev(A.br[k], 'alert'); ev(A.info[k], 'tick'); });
function sCard(k, t) {
  stage(t);
  const r = RANK[k], t0 = A.pos[k];
  E.glow(g, 540, 360, 380, GOLD, .09);
  E.scramble(g, r.n + 'º', 540, 520, t, [t0 + .35, t0 + .35], { px: 330, align: 'center', color: GOLD, start: t0 });
  // o cartão abre a partir do número
  const p = eo(spawn(t, t0 + .1, .3)), { x, y, w, h } = CARD, hh = lerp(40, h, p);
  if (p <= 0) return;
  g.save(); g.globalAlpha = clamp(p * 1.5);
  E.windowBox(g, x, y + (h - hh) / 2, w, hh, { title: '', r: 28, bar: 64 }); label(`${r.n === 3 ? 'COPA CHALLENGER' : 'SEMIFINAL'} · ${r.ano} · ${r.loc}`, 540, y + (h - hh) / 2 + 33, clamp(p * 2), E.PAL.dim, 26);
  g.restore(); if (p < .9) return;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const zA = spawn(t, A.zeb[k] - .1, .25);
  if (zA > 0) { const px = fit(r.z, 84, 800, 'ui', w - 80); txt(r.z, 540, y + 150 + (1 - eo(zA)) * 20, px, 800, 'ui', E.PAL.text, 'center', eo(zA)); label(r.de, 540, y + 212, eo(zA), E.PAL.dim, 28); }
  const sA = spawn(t, A.zeb[k] + .35, .3);
  if (sA > 0) E.scramble(g, r.pl, 540, y + 345, t, [A.zeb[k] + .55, A.zeb[k] + .55, A.zeb[k] + .7, A.zeb[k] + .7, A.zeb[k] + .85], { px: 140, align: 'center', color: E.PAL.text, start: A.zeb[k] + .35 });
  const bA = spawn(t, A.br[k] - .05, .25);
  if (bA > 0) { txt(r.br, 400, y + 440, 46, 700, 'ui', E.PAL.dim, 'center', eo(bA)); badgeR(720, y + 440, 'ELIMINADO', eo(bA)); }
  g.restore();
  const iA = spawn(t, A.info[k] - .1, .3);
  if (iA > 0) { g.save(); g.globalAlpha = eo(iA); const s = r.info, px = fit(s, 30, 600, 'mono', 680); E.panel(g, 268, 1140 + (1 - eo(iA)) * 12, 732, 76, { r: 38 }); txt(s, 634, 1179 + (1 - eo(iA)) * 12, px, 600, 'mono', GOLD); g.restore(); }
}
// ---------------------------------------------------------------- a escrita: os quatro perderam a final ----
const FOUR = [RANK[4], RANK[3], RANK[0], RANK[1]];   // ordem da fala: Mazembe, Raja, Tigres, Al Hilal
const SLOT = (i) => ({ x: 80 + (i % 2) * 470, y: 330 + Math.floor(i / 2) * 330, w: 450, h: 300 });
FOUR.forEach((r, i) => { ev(A.nomes[i], 'snap'); ev(A.perderam + .25 + i * .22, 'alert'); });
function miniCard(r, s, t, tIn, tStamp, a = 1) {
  const p = spawn(t, tIn - .1, .3); if (p <= 0) return;
  const k = Math.min(1.06, back(p)); g.save(); g.globalAlpha = a * clamp(p * 2); g.translate(s.x + s.w / 2, s.y + s.h / 2); g.scale(k, k); g.translate(-s.w / 2, -s.h / 2);
  E.panel(g, 0, 0, s.w, s.h, { r: 26 });
  label(`SEMI · ${r.ano}`, s.w / 2, 42, 1, E.PAL.dim, 24);
  txt(r.z, s.w / 2, 105, fit(r.z, 52, 800, 'ui', s.w - 40), 800);
  txt(`${r.pl}  ${r.br}`, s.w / 2, 165, fit(`${r.pl}  ${r.br}`, 32, 600, 'ui', s.w - 40), 600, 'ui', E.PAL.dim);
  const q = spawn(t, tStamp, .18);
  if (q > 0) { g.save(); g.translate(s.w / 2, 238); g.scale(1 + .3 * (1 - eo(q)), 1 + .3 * (1 - eo(q))); badgeR(0, 0, 'PERDEU A FINAL', eo(q)); g.restore(); label(r.fin.replace('PERDEU ', ''), s.w / 2, 280, eo(q), E.PAL.dim, 24); }
  g.restore();
}
function sEscrita(t) {
  stage(t);
  label('A ESCRITA', 540, 250, spawn(t, A.escrita2), GOLD, 34);
  FOUR.forEach((r, i) => miniCard(r, SLOT(i), t, A.nomes[i], A.perderam + .25 + i * .22));
}
// ---------------------------------------------------------------- hoje: a quinta final perdida ----
ev(A.hoje2 - .05, 'expand'); ev(A.placar - .1, 'scramble'); ev(A.placar + .9, 'alert'); ev(A.cinco2 - .05, 'press'); ev(A.comenta, 'tick');
function sHoje(t) {
  stage(t);
  if (t < A.cinco2 - .05) label('A ESCRITA', 540, 250, 1, GOLD, 34);
  FOUR.forEach((r, i) => miniCard(r, SLOT(i), t, -1, -1, .45));
  const p = spawn(t, A.hoje2 - .05, .35), s = { x: 268, y: 990, w: 732, h: 270 };
  if (p <= 0) return;
  const k = Math.min(1.05, back(p)); g.save(); g.translate(s.x + s.w / 2, s.y + s.h / 2); g.scale(k, k);
  E.panel(g, -s.w / 2, -s.h / 2, s.w, s.h, { r: 30 });
  label('HOJE · FINAL · AL RAYYAN', 0, -100, 1, E.PAL.dim, 26);
  txt('PSG', -245, 22, 44, 800); txt('SUNDOWNS', 225, 22, 34, 800);
  E.scramble(g, '2 × 0', 0, 22, t, [A.placar + .2, A.placar + .2, A.placar + .35, A.placar + .35, A.placar + .5], { px: 84, align: 'center', color: E.PAL.text, start: A.placar - .1 });
  const q = spawn(t, A.placar + .9, .18);
  if (q > 0) { g.save(); g.translate(0, 85); g.scale(1 + .3 * (1 - eo(q)), 1 + .3 * (1 - eo(q))); badgeR(0, 0, 'PERDEU A FINAL', eo(q)); g.restore(); }
  g.restore();
  const c = spawn(t, A.cinco2 - .05, .3);
  const d = spawn(t, A.quebra - .05, .25);
  if (c > 0 && d < 1) {
    const kk = Math.min(1.06, back(c)); g.save(); g.globalAlpha = 1 - eo(d); g.translate(540, 178); g.scale(kk, kk);
    const path = new Path2D(); path.roundRect(-440, -62, 880, 124, 62); E.litShape(g, path, { accent: true, glowR: 36, sweep: (t * .35) % 1.4, bbox: [-440, -62, 880, 124] });
    txt('5 ZEBRAS · 5 FINAIS PERDIDAS', 0, 3, 50, 800, 'ui', '#14110A'); g.restore();
  }
  if (d > 0) txt('QUEM QUEBRA A ESCRITA?', 540, 180, 46, 800, 'ui', E.PAL.text, 'center', eo(d));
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
  g.fillStyle = '#8A5A12'; g.beginPath(); g.arc(552, 712, 250 * s, 0, 7); g.fill(); g.fillStyle = '#F2E9D8'; g.beginPath(); g.arc(540, 700, 250 * s, 0, 7); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 5; g.stroke(); const z = 440 * s; g.drawImage(LOGO, 540 - z / 2, 700 - z / 2, z, z);
  const a = seg(t, ENC0 + 4.6, ENC0 + 5.2); if (a > 0) { g.globalAlpha = a; anton('O MELHOR DO FUTEBOL', 540, 1080, 84, '#D4A537', 7); g.globalAlpha = 1; }
}
ev(ENC0 - .3, 'stampbig'); ev(ENC0 + 4.6, 'whoosh');

// ---------------------------------------------------------------- legenda (toast), medalhão, render ----
function caption(t) {
  const S = TL.subs.find(s => t >= s.s && t < s.e); if (!S) return;
  const a = Math.min(clamp((t - S.s) / .16), clamp((S.e - t) / .1));
  E.toast(g, S.txt, a, { y: 1382, px: 46, dense: .3 });
}
function goatLayer(t) {
  if (t < A.fala - .05 || t >= ENC0 - .3) return;
  const big = { x: 540, y: 650, R: 300 }, small = { x: 150, y: 1185, R: 92 };
  const m = eio(seg(t, A.pos[0] - .3, A.pos[0] + .3)), a = spawn(t, A.fala, .3);
  goatMed(t, lerp(big.x, small.x, m), lerp(big.y, small.y, m), lerp(big.R, small.R, m) * (.7 + .3 * eo(a)), eo(a));
}
const CUTS = [[I, 'intro'], [A.fala - .05, 'hook'], [A.pos[0] - .05, 'ab'], ...A.pos.slice(1).map((x, k) => [x - .05, 'c' + k]), [A.escrita2 - .05, 'c4'], [A.hoje2 - .05, 'esc'], [ENC0 - .3, 'hoje'], [VIN0, 'enc'], [1e9, 'vin']];
window.EV = EV.sort((a, b) => a.t - b.t); window.DUR = DUR;
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const id = CUTS.find(([e]) => t < e)[1];
  if (id === 'intro') return sVinheta(t, 0);
  if (id === 'vin') return sVinheta(t, VIN0);
  if (id === 'enc') { sEnc(t); caption(t); return; }
  if (id === 'hook') sHook(t); else if (id === 'ab') sAbertura(t); else if (id[0] === 'c') sCard(+id.slice(1), t); else if (id === 'esc') sEscrita(t); else sHoje(t);
  E.vignette(g, .5);
  goatLayer(t); caption(t);
};
window.READY = true;
