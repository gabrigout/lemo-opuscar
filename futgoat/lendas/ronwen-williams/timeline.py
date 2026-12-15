"""Futgoat · Lendas e Heróis · Ronwen Williams — timeline.json: legendas (grafia do roteiro, tempos do Whisper), boca, piscadas, encerramento.
Uso: python timeline.py   (lê words.json, voz44.wav, encerramento_lauren.mp3)"""
import json, re, subprocess, difflib, unicodedata
import numpy as np, soundfile as sf

D = __file__.rsplit('/', 1)[0] or '.'
import os, shutil; FF = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
SR = 44100

ROTEIRO = open(f'{D}/fala.txt').read().strip()


def load(p):
    subprocess.run([FF, '-v', 'error', '-y', '-i', p, '-ar', str(SR), '-ac', '1', '/tmp/_tl.wav'], check=True)
    x, _ = sf.read('/tmp/_tl.wav', dtype='float32'); return x


def norm(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    w = re.sub(r'[^a-z0-9]', '', w)
    return {'pra': 'para', 'ta': 'esta', 'olho': 'olha', 'goals': 'gols', 'goalte': 'goat', 'olize': 'olise', 'rafinha': 'raphinha', 'zacani': 'zaccagni', 'odegar': 'odegaard', 'alasio': 'lazio', 'imbape': 'mbappe', 'quinta': 'quem', 'footgoalty': 'futgoat', 'goalty': 'goat', 'goalte': 'goat', 'footgoalte': 'futgoat', 'raia': 'raya', 'marcelli': 'marseille', 'mudeio': 'mudei', 'imbappe': 'mbappe', 'footgoat': 'futgoat', 'home': 'ronwen', 'qatar': 'catar', 'os': 'o', 'penotes': 'penaltis', 'legendas': 'lendas'}.get(w, w)


voz = load(f'{D}/voz_goat.mp3'); enc = load(f'{D}/encerramento_lauren.mp3')
WH = json.load(open(f'{D}/words.json'))['words']  # gerado por tr.py
NUM = {'2022': 'dois mil e vinte e dois', '2024': 'dois mil e vinte e quatro', '12': 'doze', '0': 'zero', '120': 'cento e vinte', '24': 'vinte e quatro', '2': 'dois', '3': 'três', '4': 'quatro', '5': 'cinco', '10': 'dez', '1': 'um', '6': 'seis', '7': 'sete', '8': 'oito', '9': 'nove', '17': 'dezessete', '19': 'dezenove', '21': 'vinte e um', '25': 'vinte e cinco', '27': 'vinte e sete', '42': 'quarenta e dois'}
WH2 = []
for w in WH:   # o Whisper escreve números em algarismos: abre em palavras, dividindo o tempo
    k = re.sub(r'[^0-9]', '', w['w'])
    if k in NUM and re.fullmatch(r'[0-9]+[.,]?', w['w']):
        ps = NUM[k].split(); d = (w['e'] - w['s']) / len(ps)
        WH2 += [{'w': p, 's': w['s'] + i * d, 'e': w['s'] + (i + 1) * d} for i, p in enumerate(ps)]
    else: WH2.append(w)
WH = WH2
I = 1.3   # vinheta de abertura: a voz entra depois dela
WH = [{**w, 's': w['s'] + I, 'e': w['e'] + I} for w in WH]
ENC0 = round(I + len(voz) / SR + .55, 2)
VIN0 = round(ENC0 + len(enc) / SR + .35, 2)
DUR = round(VIN0 + 1.3, 2)

# alinhar as palavras do roteiro às do Whisper
S = ROTEIRO.split()
a = [norm(w) for w in S]; b = [norm(w['w']) for w in WH]
T = [None] * len(S)
for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for k in range(blk.size): T[blk.a + k] = (WH[blk.b + k]['s'], WH[blk.b + k]['e'])
miss = [S[i] for i, x in enumerate(T) if x is None]
for i in range(len(S)):                                   # interpolar o que não casou
    if T[i] is None:
        p = next((T[j] for j in range(i - 1, -1, -1) if T[j]), (0, 0)); n = next((T[j] for j in range(i + 1, len(S)) if T[j]), (p[1] + .3, p[1] + .5))
        T[i] = (p[1], max(p[1] + .05, n[0]))
W = [{'t': w, 's': round(T[i][0], 2), 'e': round(T[i][1], 2)} for i, w in enumerate(S)]
ENCW = [("Se", .07, .08), ("você", .13, .32), ("curtiu,", .38, 1.04), ("segue", 1.08, 1.28), ("o", 1.32, 1.36), ("Futgoat", 1.42, 1.92), ("pra", 1.96, 2.08), ("não", 2.12, 2.24), ("perder", 2.3, 2.64),
        ("nenhum", 2.74, 3.2), ("vídeo.", 3.28, 3.76), ("Esse", 3.95, 4.4), ("foi", 4.44, 4.56), ("o", 4.6, 4.64), ("Futgoat,", 4.72, 5.68), ("o", 5.72, 5.76), ("melhor", 5.83, 6.24), ("do", 6.27, 6.32),
        ("futebol.", 6.36, 7.16), ("Até", 7.25, 7.52), ("o", 7.56, 7.6), ("próximo!", 7.67, 8.24)]   # Lauren regerada em 14/12 (tempos do ElevenLabs)
for t, s, e in ENCW: W.append({'t': t, 's': round(ENC0 + s, 2), 'e': round(ENC0 + e, 2), 'enc': 1})

# páginas de legenda: frase por frase (quebra em . ? !), cada frase dividida em pedaços equilibrados de até 22 caracteres
import math
sents, cur = [], []
for w in W:
    if cur and cur[0].get('enc') != w.get('enc'): sents.append(cur); cur = []
    cur.append(w)
    if re.search(r'[.?!]$', w['t']): sents.append(cur); cur = []
if cur: sents.append(cur)
L = lambda P: len(' '.join(x['t'] for x in P))
def split(P):
    if L(P) <= 22: return [P]
    n = math.ceil(L(P) / 22)
    best = None
    def rec(P, n):
        if n == 1: return [[P]] if L(P) <= 24 else []
        out = []
        for k in range(1, len(P)):
            if L(P[:k]) > 24: break
            for r in rec(P[k:], n - 1): out.append([P[:k]] + r)
        return out
    while True:
        opts = rec(P, n)
        if opts:
            # prefere quebrar depois de vírgula/dois-pontos e pedaços de tamanho parecido
            sc = lambda o: max(L(x) for x in o) - min(L(x) for x in o) - 8 * sum(1 for x in o[:-1] if re.search(r'[:,]$', x[-1]['t']))
            return min(opts, key=sc)
        n += 1
pages = [c for S in sents for c in split(S)]
subs = []
for i, P in enumerate(pages):
    s = P[0]['s'] - .05; e = pages[i + 1][0]['s'] - .05 if i + 1 < len(pages) else P[-1]['e'] + .8
    e = min(e, P[-1]['e'] + 1.0)
    e = min(e, VIN0 - .05)   # nenhuma legenda em cima da vinheta final
    subs.append({'s': round(s, 2), 'e': round(e, 2), 'txt': ' '.join(x['t'] for x in P), 'w': P, 'enc': P[0].get('enc', 0)})

# boca (só a voz do Goat) e piscadas
FPS = 30; hop = SR // FPS; N = int(DUR * SR); NF = int(DUR * FPS) + 1
vz = np.concatenate([np.zeros(int(I * SR)), voz]); vz = np.pad(vz, (0, max(0, N - len(vz))))[:N]
rms = np.array([float(np.sqrt(np.mean(vz[i * hop:(i + 1) * hop + hop // 2] ** 2))) if i * hop < N else 0 for i in range(NF)])
ref = np.percentile(rms[rms > .01], 75); mouth = [0 if r < .012 else (1 if r < ref * .5 else 2) for r in rms]
for i in range(1, NF - 1):
    if mouth[i - 1] == mouth[i + 1] != mouth[i]: mouth[i] = mouth[i - 1]
rng = np.random.default_rng(3); bl, t = [], 1.8
while t < DUR: bl.append(round(t, 2)); t += 2.6 + rng.random() * 2.4

key = lambda i: W[min(i, len(W) - 1)]['s']
idx = lambda word, after=0: next((i for i, w in enumerate(W) if i >= after and norm(w['t']) == norm(word)), 10**6)
A = {}
i = lambda w, after=0: idx(w, after)
A['fala'] = key(i('Fala,')); A['sete'] = key(i('sete')); A['dois'] = key(i('dois')); A['psg'] = key(i('PSG.')); A['hoje'] = key(i('Hoje,')); A['ronwen'] = key(i('Ronwen'))
f = i('Fala,'); A['emcima'] = key(i('Em', f)); A['embaixo'] = key(i('Embaixo,', f))
L = i('lenda:', i('herói.', f)); A['lenda'] = key(L - 1); A['l2022'] = key(i('dois', L)); A['doze'] = key(i('doze', L)); A['campeao'] = key(i('campeão', L))
A['l2024'] = key(i('dois', i('temporada.', L))); A['indicado'] = key(i('indicado', L)); A['melhor'] = key(i('melhor', L))
H = i('herói:', L); A['heroi'] = key(H - 1); A['copa'] = key(i('Copa', H)); A['zero'] = key(i('Zero', H)); A['quatro'] = key(i('quatro', H)); A['semi'] = key(i('semifinal', H)); A['v24'] = key(i('vinte', H))
S_ = i('sábado,', H); A['sabado'] = key(S_ - 2); A['zz'] = key(i('zero', S_)); A['cento'] = key(i('cento', S_)); A['sete2'] = key(i('sete', S_))
A['penaltis'] = key(i('Nos', S_)); A['gomez'] = key(i('Gustavo', S_)); A['felipe'] = key(i('Felipe', S_)); A['primeiro'] = key(i('primeiro', S_)); A['challenger'] = key(i('Challenger.', S_))
M = i('Amanhã', S_); A['amanha'] = key(M); A['psg2'] = key(i('PSG,', M)); A['catar'] = key(i('Catar.', M)); A['segura'] = key(i('segura?', M) - 2); A['comenta'] = key(i('Comenta.', M)); A['segue'] = key(i('segue', M))
rd = lambda v: [rd(x) for x in v] if isinstance(v, list) else round(v, 2)
TL = {'dur': DUR, 'fps': FPS, 'enc0': ENC0, 'vin0': VIN0, 'intro': I, 'A': {k: rd(v) for k, v in A.items()}, 'subs': subs, 'mouth': mouth, 'blinks': bl}
json.dump(TL, open(f'{D}/timeline.json', 'w'), ensure_ascii=False)
# .srt
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{s:06.3f}'.replace('.', ',')
with open(f'{D}/legendas.srt', 'w') as f:
    for i, s in enumerate(subs, 1): f.write(f"{i}\n{ts(s['s'])} --> {ts(s['e'])}\n{s['txt']}\n\n")
print('DUR', DUR, 'ENC0', ENC0, 'VIN0', VIN0, 'legendas', len(subs), 'sem par:', miss)
print(json.dumps(TL['A']))
