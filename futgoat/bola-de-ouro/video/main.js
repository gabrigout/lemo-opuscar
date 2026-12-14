// Futgoat · Vídeo 2 · "Top 10 do Goat · semana 2, versão 2" (regras de 14/12: sem goleiro no top 10, top 3 de goleiros) — Pop Art com a estética Futgoat. render(t) é puro.
// Dados: top10.json (ordem, nomes, motivos) · timeline.json (legendas, boca, âncoras por jogador, gerado por timeline.py)
import { createPop, INK, T, rectPts, ellipsePts } from './engine/pop.js';
import { clamp, lerp, seg, eio, eo, ei, hash } from '/core/lib.js';

INK.red = [0x8A, 0x5A, 0x12]; INK.yellow = [0xD4, 0xA5, 0x37]; INK.blue = [0x2A, 0x2A, 0x2E]; INK.black = [0x11, 0x11, 0x11]; INK.paper = [0xF2, 0xE9, 0xD8];
const GOLD = { y: 1 }, BRONZE = { r: 1 }, GRAF = { b: 1 }, PAPER = T.white;
const W = 1080, H = 1920;
const pop = createPop(document.getElementById('c'), { W, H });
const TL = await (await fetch('timeline.json')).json();
const ALL = await (await fetch('top10.json')).json(); const TOP = ALL.slice(0, 10), CARDS = ALL;   // 10 de linha + 3 goleiros (gk)
const A = TL.A, ENC0 = TL.enc0, VIN0 = TL.vin0, DUR = TL.dur, I = TL.intro;
await Promise.all(['40px Anton', '40px Archivo'].map(f => document.fonts.load(f)));
const img = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
const ST = {}; for (const n of ['fechada', 'meia', 'oval', 'olhos_fechados_overlay']) ST[n] = await img('estados/' + n + '.png');
const LOGO = await img('logo.png');
const PORT = {}; for (const p of ALL) PORT[p.slug] = { p: await img('retratos/' + p.slug + '_p.png'), k: await img('retratos/' + p.slug + '_k.png') };
const h2 = (i, j, k = 0) => hash(i * 17.13 + j * 91.7 + k * 7.31);
const EV = []; const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });

// ---------------------------------------------------------------- utilidades ----
const screen = fn => { pop.save(); [pop.P, pop.L, pop.S].forEach(c => c.setTransform(1, 0, 0, 1, 0, 0)); fn(); pop.restore(); };
const ground = ink => pop.fill(rectPts(-4000, -4000, 9000, 9000), ink);
const stampK = (t, t0, d = .16) => { const p = seg(t, t0, t0 + d); return p <= 0 ? 0 : { s: 1 + .18 * (1 - eo(p)), m: (1 - eo(p)) * 40, p }; };
function stamped(t, t0, cx, cy, fn, o = {}) {
  const k = stampK(t, t0, o.d); if (!k) return;
  pop.save(); pop.translate(cx, cy); pop.scale(k.s); if (o.rot) pop.rotate(o.rot); fn(k); pop.restore();
}
function printType(str, x, y, o, p) {
  if (p <= 0) return;
  const e = eo(seg(p, 0, .7)); const dx = (o.fromX ?? 70) * (1 - e), dy = (o.fromY ?? -30) * (1 - e);
  const base = { size: o.size, font: o.font || 'Anton', align: o.align || 'left', letter: o.letter, rot: o.rot || 0 };
  if (o.drop) pop.text(str, x + o.drop[0] - dx * .6, y + o.drop[1] - dy * .6, { ...base, fill: o.dropInk || BRONZE });
  pop.text(str, x + dx, y + dy, { ...base, fill: o.ink || GOLD });
  if (p > .45 && o.outline !== 0) pop.text(str, x, y, { ...base, outline: o.outline ?? Math.max(2.5, o.size * .03), spot: 'rgba(0,0,0,0)', read: 'type:' + str });
}
function label(x, y, lines, p, o = {}) {
  if (p <= 0) return;
  const padX = o.padX ?? 30, padY = o.padY ?? 20, gap = o.gap ?? 8;
  const ws = lines.map(l => pop.measure(l.s, { size: l.size, font: l.font || 'Anton' }));
  const w = Math.max(...ws) + padX * 2, h = lines.reduce((a, l) => a + l.size * (l.lh ?? 1.1), 0) + gap * (lines.length - 1) + padY * 2;
  const e = eo(seg(p, 0, .55)), k = Math.max(.01, seg(p, 0, .65));
  const ax = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  pop.save(); pop.translate(ax + w / 2, y + h / 2); pop.rotate(o.rot || 0); pop.translate(-(ax + w / 2), -(y + h / 2));
  const off = o.shadow ?? 11, sx = (1 - e) * -60, sy = (1 - e) * 26;
  pop.fill(rectPts(ax + off + sx, y + off + sy, w, h), o.shadowInk || BRONZE);
  pop.fill(rectPts(ax + (1 - e) * 40, y - (1 - e) * 20, w, h), o.bg || PAPER);
  pop.outline(rectPts(ax, y, w, h), o.lw ?? 4);
  let yy = y + padY;
  lines.forEach((l, n) => {
    const lh = l.size * (l.lh ?? 1.1), lx = o.align === 'center' ? ax + w / 2 : ax + padX, ke = eo(seg(k, n * .12, n * .12 + .5));
    pop.text(l.s, lx + (1 - ke) * 22, yy + lh / 2 + 1, { size: l.size, font: l.font || 'Anton', align: o.align === 'center' ? 'center' : 'left', read: 'label:' + l.s, ...(l.ink ? { fill: l.ink } : {}) });
    yy += lh + gap;
  });
  pop.restore();
  return { w, h };
}
const tag = (t, t0, x, y, str, size, rot, o = {}) => stamped(t, t0, x, y, () => label(0, -size * .6, [{ s: str, size }], 1, { align: 'center', rot, ...o }), { d: .12 });

// retrato impresso: chapas primeiro (deslizando para o registro), depois o traço-chave
function portrait(slug, x, y, w, p = 1, o = {}) {
  const P = PORT[slug], h = w * 1.2, pe = eo(seg(p, 0, .6)), ke = seg(p, .45, .8);
  if (p <= 0) return;
  const g = pop.P, L = pop.L;
  // fundo do retrato: papel com retícula
  pop.fill(rectPts(x + 14, y + 14, w, h), o.shadowInk || BRONZE);
  pop.fill(rectPts(x, y, w, h), PAPER);
  pop.over(rectPts(x, y, w, h), o.bgDots || { y: .3 });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(P.p, x + (1 - pe) * 50, y - (1 - pe) * 24, w, h); g.restore();
  L.save(); L.beginPath(); L.rect(x, y, w, h); L.clip(); L.globalCompositeOperation = 'destination-out'; L.drawImage(P.p, x, y, w, h); L.restore();
  if (ke > 0) { L.save(); L.beginPath(); L.rect(x, y, w, h); L.clip(); L.globalAlpha = ke; L.drawImage(P.k, x, y, w, h); L.restore(); }
  pop.outline(rectPts(x, y, w, h), o.lw ?? 5, { closed: true });
}
function goatMed(t, cx, cy, R, a = 1) {
  if (a <= 0) return;
  const s = .6 + .4 * eo(a); R *= s;
  pop.fill(ellipsePts(cx + 10, cy + 10, R, R, 64), BRONZE);
  pop.fill(ellipsePts(cx, cy, R, R, 64), PAPER);
  pop.over(ellipsePts(cx, cy, R, R, 64), { y: .32 });
  pop.outline(ellipsePts(cx, cy, R, R, 64), 4, { closed: true });
  const fr = Math.min(TL.mouth.length - 1, Math.round(t * TL.fps));
  const st = t < ENC0 - .4 ? ['fechada', 'meia', 'oval'][TL.mouth[fr] || 0] : 'fechada';
  const S = pop.S, sz = R * 2.3, bob = 3 * Math.abs(Math.sin(t * 3.3));
  S.save(); S.beginPath(); S.arc(cx, cy, R - 2, 0, 7); S.rect(cx - R * 2, cy - R * 3, R * 4, R * 3); S.clip();
  S.drawImage(ST[st], cx - sz / 2, cy + R - sz - bob, sz, sz);
  if (TL.blinks.some(b => t >= b && t < b + .14)) S.drawImage(ST.olhos_fechados_overlay, cx - sz / 2, cy + R - sz - bob, sz, sz);
  S.restore();
}

// ---------------------------------------------------------------- gancho: a parede dos 10 de costas ----
const GRID = TOP.map((p, k) => ({ ...p, gx: (k % 2) ? 1 : -1, gy: Math.floor(k / 2) }));   // ordem 10→1
const TW = 380, GAP = 40;
const wallPos = k => { const q = 9 - k; return [(q % 2 ? 1 : -1) * (TW / 2 + GAP / 2), (Math.floor(q / 2) - 2) * (TW * 1.2 + GAP)]; };   // 1º no alto à esquerda
function tileBack(x, y, num, ink) {
  pop.fill(rectPts(x + 12, y + 12, TW, TW * 1.2), BRONZE); pop.fill(rectPts(x, y, TW, TW * 1.2), ink);
  pop.over(rectPts(x, y, TW, TW * 1.2), { r: .18 });
  pop.text(num, x + TW / 2 + 6, y + TW * .6 + 6, { size: 230, fill: BRONZE }); pop.text(num, x + TW / 2, y + TW * .6, { size: 230, fill: PAPER, inline: 4 });
  pop.outline(rectPts(x, y, TW, TW * 1.2), 5, { closed: true });
}
function sHook(t) {
  const z = lerp(.5, .42, eio(seg(t, I, A.abre)));
  pop.begin({ x: 0, y: 228 - 40 / z, zoom: z, rot: lerp(.04, 0, eo(seg(t, I, I + 1.2))) }, { desk: null });
  ground(GRAF); pop.over(rectPts(-3000, -3000, 6000, 6000), { y: .14 });
  for (let k = 0; k < 10; k++) {
    const [x, y] = wallPos(k), t0 = I + .15 + (9 - k) * .07 + (k === 9 ? .25 : 0);
    stamped(t, t0, x, y + TW * .6, () => tileBack(-TW / 2, -TW * .6, String(TOP[k].pos), TOP[k].pos === 1 ? GOLD : PAPER), { d: .12 });
  }
  screen(() => {
    label(540, 400, [{ s: 'TOP 10 DO GOAT', size: 110 }, { s: 'BOLA DE OURO · SEMANA 2', size: 44, font: 'Archivo', ink: BRONZE }], seg(t, I + .3, I + .9), { align: 'center', rot: -.025, shadow: 14, lw: 5 });
    stamped(t, A.caiu, 540, 760, () => label(0, -70, [{ s: 'GOLEIRO', size: 96, ink: BRONZE }, { s: 'GANHOU RANKING PRÓPRIO', size: 54 }], 1, { align: 'center', rot: -.03, shadowInk: GOLD, lw: 5 }), { d: .14 });
    stamped(t, A.mbv, 560, 975, () => label(0, -50, [{ s: 'MBAPPÉ VOLTOU', size: 72 }], 1, { align: 'center', rot: .03, shadowInk: GRAF, lw: 5 }), { d: .14 });
    stamped(t, A.rapidinho, 560, 1160, () => label(0, -50, [{ s: 'DO 10º AO 1º', size: 82 }], 1, { align: 'center', rot: .04, shadowInk: GOLD }), { d: .12 });
  });
}
for (let k = 0; k < 10; k++) ev(I + .15 + (9 - k) * .07 + (k === 9 ? .25 : 0), 'stamp', { v: .55 + (k === 9 ? .5 : 0), pan: (9 - k) % 2 ? .4 : -.4 });
ev(I + .3, 'print'); ev(A.caiu, 'stampbig'); ev(A.mbv, 'stampbig'); ev(A.rapidinho, 'stampbig');

function sAbertura(t) {
  pop.begin({ x: 540, y: 960, zoom: 1 }, { desk: null });
  const k = stampK(t, A.fala, .14);
  pop.save(); pop.translate(540, 960); pop.scale(k ? k.s : 1); pop.translate(-540, -960);
  ground(GOLD);
  for (let q = 0; q < 16; q++) { const a0 = q / 16 * Math.PI * 2 + t * .05, a1 = a0 + Math.PI / 16; pop.over([[540, 760], [540 + Math.cos(a0) * 1600, 760 + Math.sin(a0) * 1600], [540 + Math.cos(a1) * 1600, 760 + Math.sin(a1) * 1600]], { r: .3 }); }
  pop.restore();
  screen(() => printType('FUTGOAT', 540, 1150, { size: 170, ink: PAPER, drop: [9, 9], dropInk: GRAF, align: 'center' }, seg(t, A.fala + 1.2, A.fala + 1.9)));
}
ev(A.fala, 'stampbig'); ev(A.fala + 1.2, 'print');

// ---------------------------------------------------------------- a contagem ----
const BG = [GRAF, GOLD, BRONZE];
function sCard(k, t) {
  const p = CARDS[k], t0 = A.pos[k], t1 = k < CARDS.length - 1 ? A.pos[k + 1] : A.parede;
  const bg = p.pos === 1 ? GOLD : BG[k % 3], dark = bg !== GOLD;
  pop.begin({ x: 540, y: 960 - 16 * eio(seg(t, t0, t1)), zoom: 1 + .025 * eio(seg(t, t0, t1)) }, { desk: null });
  ground(bg);
  // raios atrás do retrato
  for (let q = 0; q < 14; q++) { const a0 = q / 14 * Math.PI * 2 + t * .04, a1 = a0 + Math.PI / 14; pop.over([[440, 840], [440 + Math.cos(a0) * 1700, 840 + Math.sin(a0) * 1700], [440 + Math.cos(a1) * 1700, 840 + Math.sin(a1) * 1700]], dark ? { y: .16 } : { r: .22 }); }
  // número da posição
  printType(p.pos + 'º', 870, 560, { size: 250, ink: dark ? GOLD : GRAF, drop: [10, 10], dropInk: dark ? BRONZE : BRONZE, align: 'center' }, seg(t, t0, t0 + .45));
  // retrato carimbado chapa por chapa
  portrait(p.slug, 110, 470, 560, seg(t, t0 + .15, t0 + .95), { shadowInk: dark ? BRONZE : GRAF, bgDots: p.pos === 1 ? { y: .55 } : { y: .3 } });
  // nome sobre o peito (cobre escudos e patrocinadores)
  stamped(t, t0 + .5, 390, 1000, () => label(0, -64, [{ s: p.nome, size: p.nome.length > 9 ? 84 : 96 }], 1, { align: 'center', rot: -.025, shadow: 13, lw: 5, shadowInk: dark ? GOLD : GRAF }), { d: .14 });
  // nota
  stamped(t, t0 + .8, 820, 830, () => {
    pop.fill(ellipsePts(8, 8, 108, 108, 48), dark ? BRONZE : GRAF); pop.fill(ellipsePts(0, 0, 108, 108, 48), PAPER); pop.outline(ellipsePts(0, 0, 108, 108, 48), 4, { closed: true });
    pop.text('NOTA', 0, -44, { size: 30, font: 'Archivo', fill: BRONZE }); pop.text(p.nota, 0, 14, { size: 70, read: 'nota:' + p.nota });
  }, { d: .12 });
  // motivos, no tempo da fala
  (p.tags || []).forEach((g, q) => tag(t, A.tags[k][q], 900, q ? 1222 : 1118, g.s, 50, q % 2 ? .03 : -.03, { align: 'right', shadowInk: dark ? GOLD : GRAF }));
  // movimento na semana
  if (p.mov) stamped(t, t0 + 1.0, 820, 985, () => label(0, -36, [{ s: p.mov, size: 46, ink: p.mov.startsWith('SUBIU') || p.mov === 'NOVO' ? GRAF : p.mov.startsWith('CAIU') ? BRONZE : GRAF }], 1, { align: 'center', rot: .05, padX: 18, padY: 8, shadow: 8, lw: 3.5, shadowInk: dark ? GOLD : GRAF }), { d: .12 });
  if (p.gk) stamped(t, t0 + .2, 390, 330, () => label(0, -45, [{ s: 'TOP 3 GOLEIROS', size: 74, ink: GRAF }], 1, { align: 'center', rot: -.03, shadow: 12, lw: 5, shadowInk: dark ? GOLD : GRAF }), { d: .12 });
  if (p.pos === 1 && !p.gk && A.lesao) stamped(t, A.lesao, 360, 855, () => {
    pop.rotate(-.1); pop.fill(rectPts(-230 + 10, -70 + 10, 460, 140), GRAF); pop.fill(rectPts(-230, -70, 460, 140), PAPER); pop.outline(rectPts(-230, -70, 460, 140), 6, { closed: true });
    pop.text('LESIONADO', 0, -14, { size: 80, fill: BRONZE }); pop.text('LESIONADO', 0, -14, { size: 80, outline: 2.5, spot: 'rgba(0,0,0,0)', read: 'lesionado' });
    pop.text('VOLTA EM JANEIRO', 0, 44, { size: 32, font: 'Archivo', read: 'volta' });
  }, { d: .12 });
}
CARDS.forEach((p, k) => { ev(A.pos[k] + 1.0, 'stamp', { v: .5 }); ev(A.pos[k], 'flip', { v: 1 }); ev(A.pos[k] + .15, 'plate', { k: 0 }); ev(A.pos[k] + .5, 'stampbig', { v: .8, note: k % 5 }); ev(A.pos[k] + .8, 'stamp', { v: .6 });
  (p.tags || []).forEach((g, q) => ev(A.tags[k][q], 'stamp', { v: .75 })); });
if (A.lesao) ev(A.lesao, 'stampbig');

// ---------------------------------------------------------------- a parede final ----
function sParede(t) {
  pop.begin({ x: 540, y: 960, zoom: 1 }, { desk: null });
  ground(GRAF); pop.over(rectPts(-100, -100, 1300, 2200), { y: .14 });
  // o 1º grande, em dourado, à esquerda; os outros nove numa grade 3×3 à direita
  const one = TOP.findIndex(p => p.pos === 1), rest = TOP.map((p, k) => k).filter(k => k !== one).sort((a, b) => TOP[a].pos - TOP[b].pos);
  const t0 = A.parede;
  stamped(t, t0, 0, 0, () => {
    const p = TOP[one];
    portrait(p.slug, 110, 650, 350, 1, { shadowInk: GOLD, bgDots: { y: 1, r: .2 }, lw: 6 });
    pop.fill(rectPts(100, 650 + 420 - 96, 140, 96), GOLD); pop.outline(rectPts(100, 650 + 420 - 96, 140, 96), 5, { closed: true }); pop.text('1º', 170, 650 + 420 - 46, { size: 80 });
  }, { d: .14 });
  rest.forEach((k, n) => {
    const p = TOP[k], c = n % 3, r = Math.floor(n / 3), x = 490 + c * 140, y = 650 + r * 162, ta = t0 + .35 + n * .09;
    stamped(t, ta, x + 64, y + 77, () => {
      portrait(p.slug, -64, -77, 128, 1, { shadowInk: BRONZE, bgDots: { b: .3 }, lw: 4 });
      pop.fill(rectPts(-68, 77 - 46, 62, 46), PAPER); pop.outline(rectPts(-68, 77 - 46, 62, 46), 3.5, { closed: true }); pop.text(p.pos + 'º', -37, 77 - 22, { size: 38 });
    }, { d: .1 });
  });
  if (A.lesao) stamped(t, t0 + .2, 400, 1100, () => label(0, -30, [{ s: 'LESIONADO', size: 46, ink: BRONZE }], 1, { align: 'center', rot: -.05, padX: 16, padY: 6, shadow: 7, lw: 3.5 }), { d: .1 });
  screen(() => {
    label(540, 400, [{ s: 'QUEM TÁ FORA', size: 92 }, { s: 'DO LUGAR?', size: 92, ink: BRONZE }], seg(t, A.quem, A.quem + .5), { align: 'center', rot: -.03, shadow: 14, lw: 5 });
    stamped(t, A.comenta, 640, 1180, () => label(0, -50, [{ s: 'COMENTA', size: 88 }], 1, { align: 'center', rot: .04, shadowInk: GOLD }), { d: .12 });
  });
}
ev(A.parede, 'stampbig'); for (let n = 0; n < 9; n++) ev(A.parede + .35 + n * .09, 'stamp', { v: .45, pan: ((n % 3) - 1) * .4 }); ev(A.quem, 'print'); ev(A.comenta, 'stampbig');

// ---------------------------------------------------------------- encerramento e vinheta ----
function sEnc(t) {
  pop.begin({ x: 540, y: 960, zoom: 1 }, { desk: null });
  ground(GRAF);
  for (let q = 0; q < 20; q++) { const a0 = q / 20 * Math.PI * 2 + t * .04, a1 = a0 + Math.PI / 20; pop.over([[540, 700], [540 + Math.cos(a0) * 1700, 700 + Math.sin(a0) * 1700], [540 + Math.cos(a1) * 1700, 700 + Math.sin(a1) * 1700]], { y: .2 }); }
  const k = stampK(t, ENC0 - .3, .16), s = k ? k.s : 0;
  if (k) { pop.fill(ellipsePts(552, 712, 250 * s, 250 * s, 72), BRONZE); pop.fill(ellipsePts(540, 700, 250 * s, 250 * s, 72), PAPER); pop.outline(ellipsePts(540, 700, 250 * s, 250 * s, 72), 5, { closed: true }); }
  printType('O MELHOR DO FUTEBOL', 540, 1080, { size: 84, ink: GOLD, drop: [7, 7], align: 'center' }, seg(t, ENC0 + 4.6, ENC0 + 5.2));
  if (k) { const S = pop.S, z = 440 * s; S.drawImage(LOGO, 540 - z / 2, 700 - z / 2, z, z); }
}
ev(ENC0 - .3, 'stampbig'); ev(ENC0 + 4.6, 'print');
function sVinheta(t, V0 = VIN0) {
  pop.begin({ x: 540, y: 960, zoom: 1 }, { desk: null });
  ground(GRAF);
  const p = seg(t, V0, V0 + .35), q = seg(t, V0 + .9, V0 + 1.3), r = seg(t, V0, V0 + .6);
  const rr = 270 + 330 * eo(r); if (r < 1) { pop.fill(ellipsePts(540, 860, rr, rr, 90), GOLD); pop.fill(ellipsePts(540, 860, rr - 26 * (1 - r), rr - 26 * (1 - r), 90), GRAF); }
  printType('FUTGOAT', 540, 1240, { size: 120, ink: GOLD, drop: [8, 8], align: 'center' }, seg(t, V0 + .25, V0 + .55));
  const s = (.2 + .9 * eo(p) - .1 * q) * (1 - q * .9);
  const S = pop.S, z = 520 * s; S.save(); S.translate(540, 860); S.rotate((1 - eo(p)) * -.6); S.drawImage(LOGO, -z / 2, -z / 2, z, z); S.restore();
}
ev(VIN0, 'vinheta'); ev(0, 'vinheta0');

// ---------------------------------------------------------------- legenda e rodapé ----
function subtitle(t) {
  const P = TL.subs.find(P => t >= P.s && t < P.e); if (!P) return;
  const size = 50, y = 1290, hh = 92;
  const words = P.w.map(w => ({ ...w, ww: pop.measure(w.t, { size, font: 'Archivo' }) })), sp = 14;
  const tw = words.reduce((a, w) => a + w.ww, 0) + sp * (words.length - 1), w = tw + 56, x = 540 - w / 2;
  const p = seg(t, P.s, P.s + .12);
  pop.fill(rectPts(x + 8, y + 8, w, hh), BRONZE); pop.fill(rectPts(x, y, w, hh), PAPER); pop.outline(rectPts(x, y, w, hh), 3.5, { closed: true });
  let xx = x + 28;
  for (const wd of words) {
    const cur = t >= wd.s && t < wd.e + .06;
    pop.text(wd.t, xx, y + hh / 2 + 2 + (1 - p) * 5, { size, font: 'Archivo', align: 'left', ...(cur ? { fill: BRONZE } : {}) });
    xx += wd.ww + sp;
  }
}
function footer(t) {
  if (t < A.pos[0] - .3 || t >= ENC0 - .3) return;
  const s = 'RANKING PRÓPRIO DO GOAT · NÃO É A VOTAÇÃO OFICIAL · DADOS ATÉ ' + TL.ate;
  const w = pop.measure(s, { size: 21, font: 'Archivo' }) + 28;
  pop.fill(rectPts(540 - w / 2, 1400, w, 34), GRAF); pop.text(s, 540, 1418, { size: 21, font: 'Archivo', fill: { y: 1 } });
}

// ---------------------------------------------------------------- render ----
const CUTS = [[I, 'intro'], [A.fala, 'hook'], [A.pos[0], 'ab'], ...A.pos.slice(1).map((x, k) => [x, 'c' + k]), [A.parede, 'c' + (CARDS.length - 1)], [ENC0 - .3, 'wall'], [VIN0, 'enc'], [1e9, 'vin']];
const FLIPS = new Set([I, A.pos[0], ...A.pos.slice(1), A.parede]);
const drawScene = (id, t) => {
  if (id === 'intro') sVinheta(t, 0); else if (id === 'hook') sHook(t); else if (id === 'ab') sAbertura(t); else if (id[0] === 'c') sCard(+id.slice(1), t);
  else if (id === 'wall') sParede(t); else if (id === 'enc') sEnc(t); else sVinheta(t);
};
function goatLayer(t) {
  const big1 = { x: 540, y: 760, R: 290 }, small = { x: 165, y: 1150, R: 105 }, big2 = { x: 185, y: 1195, R: 145 };
  if (t < A.fala || t >= ENC0 - .3) return;
  const a = seg(t, A.fala + .05, A.fala + .5), m = eio(seg(t, A.pos[0] - .25, A.pos[0] + .35)), n = eio(seg(t, A.segue - .3, A.segue + .4));
  let p = { x: lerp(big1.x, small.x, m), y: lerp(big1.y, small.y, m), R: lerp(big1.R, small.R, m) };
  if (n > 0) p = { x: lerp(small.x, big2.x, n), y: lerp(small.y, big2.y, n), R: lerp(small.R, big2.R, n) };
  goatMed(t, p.x, p.y, p.R, a);
}
ev(A.pos[0] - .25, 'whoosh'); ev(A.segue - .3, 'whoosh');
window.EV = EV.sort((a, b) => a.t - b.t);
window.DUR = DUR;
window.render = t => {
  const k = CUTS.findIndex(([e]) => t < e), [e, id] = CUTS[k];
  const prevE = k > 0 ? CUTS[k - 1][0] : -1;
  let sx = 1;
  if (FLIPS.has(prevE) && t < prevE + .13) sx = Math.max(.02, eo(seg(t, prevE, prevE + .13)));
  if (FLIPS.has(e) && t > e - .13) sx = Math.max(.02, 1 - ei(seg(t, e - .13, e)));
  const P = [pop.P, pop.L, pop.S], _begin = pop.begin;
  pop.begin = (c, o) => { _begin(c, o); if (sx < 1) { screen(() => pop.fill(rectPts(-10, -10, W + 20, H + 20), { b: 1, r: .55 })); pop.P.setTransform(pop.L.getTransform()); } if (sx < 1) P.forEach(g => { const m = g.getTransform(); g.setTransform(new DOMMatrix().translate(540, 960).scale(sx, 1).translate(-540, -960).multiply(m)); }); };
  drawScene(id, t);
  pop.begin = _begin;
  screen(() => { goatLayer(t); subtitle(t); footer(t); });
  pop.present({ cell: 5.2, off: [[0, 0], [1.4, -.9], [-1.1, 1]], age: .08, rough: .1 });
};
window.TEXTS = () => pop.reads.slice();
window.READY = true;
