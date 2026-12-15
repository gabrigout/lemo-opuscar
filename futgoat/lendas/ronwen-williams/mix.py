"""Futgoat · Lendas e Heróis · Ronwen Williams — mixagem: voz do Goat + Lauren + foley de xilogravura (events.json)
+ trilha feita aqui (contrabaixo em pizzicato, tambor de tronco, frame drum, metal percutido) + som da vinheta.
Uso: python mix.py   → mix.wav (estéreo, -14 LUFS)"""
import os, sys, json, re, subprocess, shutil
import numpy as np, soundfile as sf
LIB = os.environ.get('LEMO_LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, limit, thump, whoosh, click, t_, noise, env_exp, compress
D = os.path.dirname(os.path.abspath(__file__)); FF = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
TL = json.load(open(f'{D}/timeline.json')); EV = json.load(open(f'{D}/events.json'))['ev']; A = TL['A']
DUR, ENC0, VIN0, I = TL['dur'], TL['enc0'], TL['vin0'], TL['intro']; N = int(DUR * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(15)

def load(p, af=None):
    cmd = [FF, '-v', 'error', '-y', '-i', p] + (['-af', af] if af else []) + ['-ar', str(SR), '-ac', '1', '/tmp/_m1.wav']
    subprocess.run(cmd, check=True); x, _ = sf.read('/tmp/_m1.wav', dtype='float32'); return x
def lufs(x):
    sf.write('/tmp/_lu.wav', x, SR); r = subprocess.run([FF, '-hide_banner', '-i', '/tmp/_lu.wav', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'"input_i" : "(-?[\d.]+|-inf)"', r).group(1))

# ---------------- vozes ----------------
vn = load(f'{D}/voz_goat.mp3', 'loudnorm=I=-16:TP=-1.5:LRA=7'); en = load(f'{D}/encerramento_lauren.mp3', 'loudnorm=I=-16:TP=-1.5:LRA=7')
vox = np.zeros(N); a0 = int(I * SR); vox[a0:a0 + len(vn)] += vn[:N - a0]; i = int(ENC0 * SR); vox[i:i + len(en)] += en[:N - i]

# ---------------- foley de xilogravura ----------------
fx = np.zeros((N, 2))
def knife(d=.3, v=1.0):   # faca na madeira: transiente + fibra rasgando (passa-banda que sobe com a velocidade)
    t = t_(d); nz = noise(d); out = np.zeros(len(t))
    for j in range(0, len(t), 441):
        f = 1800 + 2600 * np.sin(np.pi * j / len(t)); s = bp(nz[max(0, j - 2205):j + 441], f * .7, f * 1.4)[-min(441, len(t) - j):]; out[j:j + len(s)] = s
    out *= (.6 + .4 * np.abs(np.sin(2 * np.pi * 23 * t))) * np.sin(np.pi * t / d) ** .6
    c = click(1.8, .8); out[:len(c)] += c[:len(out)] * .6
    return out / (np.abs(out).max() + 1e-9) * v
def chips(d=.25):
    x = np.zeros(int(d * SR))
    for k in range(5): j = int(rng.random() * (len(x) - 1000)); s = bp(noise(.02), 3000, 9000) * env_exp(.02, .004); x[j:j + len(s)] += s * rng.random()
    return x
def impress():   # nova impressão: prensa + papel
    d = .5; body = thump(1, 80)[:int(d * SR)]; body = np.pad(body, (0, int(d * SR) - len(body)))
    paper = hp(noise(d), 2500) * env_exp(d, .06) * .35
    return (body * .8 + paper) / 1.1
def stab(v=1.0): d = .09; return bp(noise(d), 1200, 6000) * env_exp(d, .012) * v
def metal(f, d=2.2, v=1.0):   # metal percutido modal (parciais inarmônicos + martelo)
    t = t_(d); x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dk) for r, a, dk in ((1, 1, 1.6), (2.76, .5, 2.6), (5.4, .25, 4), (8.93, .12, 6)))
    x[:200] += hp(noise(200 / SR), 2000) * .4; return x * v * .35
def scratch(d=1.4):
    t = t_(d); x = np.zeros(len(t))
    for k in range(int(d * 9)): j = int((k / 9 + rng.random() * .05) * SR); s = knife(.12, .5 + .5 * rng.random()); n = min(len(s), len(x) - j); x[j:j + n] += s[:n] if n > 0 else 0
    return x * np.sin(np.pi * t / d) ** .3
for e in EV:
    ty, t0, v = e['type'], e['t'], e.get('v', 1.0)
    if ty == 'carve': add(fx, knife(min(.5, e.get('d', .3)) + .05, .55 + .45 * v), t0, 1, rng.uniform(-.35, .35)); add(fx, chips(), t0 + .05, .5, rng.uniform(-.6, .6))
    elif ty == 'carvefig': add(fx, scratch(1.4), t0, .7, .25)
    elif ty == 'cut': add(fx, impress(), t0, 1, 0)
    elif ty == 'ball': add(fx, thump(.8, 110)[:int(.3 * SR)], t0, .8, .3); add(fx, metal(880, .8, .5), t0, 1, .3)
    elif ty == 'stab': add(fx, stab(v), t0, 1, rng.uniform(-.4, .4))
    elif ty == 'rays': add(fx, scratch(1.0), t0, .8, 0); add(fx, metal(220, 3.0, 1.0), t0 + .1, 1, 0)
    elif ty == 'stampbig': add(fx, impress(), t0, 1, 0)
    elif ty == 'print': add(fx, whoosh(.4, 1.0) * .5, t0, 1, 0)
subprocess.run([sys.executable, f'{LIB}/futgoat/identidade/vinheta/mix.py', '/tmp/_vin.wav'], check=True, capture_output=True)
vin, vsr = sf.read('/tmp/_vin.wav', dtype='float32'); assert vsr == SR
for v0 in (0.0, VIN0): i = int(v0 * SR); n = min(len(vin), N - i); fx[i:i + n] += vin[:n] * 1.6

# ---------------- trilha: ré menor, 92 bpm, cordas graves em pizzicato + madeira e pele ----------------
BPM = 92; beat = 60 / BPM; bar = 4 * beat
ROOTS = [73.42, 73.42, 58.27, 65.41]   # Ré, Ré, Si bemol, Dó (i i VI VII)
mus = np.zeros((N, 2))
def pizz(f, d=.7, v=1.0):   # Karplus-Strong
    n = int(d * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for k in range(n): out[k] = buf[k % p]; buf[k % p] = .5 * (buf[k % p] + buf[(k + 1) % p]) * .996
    return lp(out, 1400) * v
CACHE = {}
def pz(f, d, v): k = (round(f, 2), d); CACHE.setdefault(k, pizz(f, d)); return CACHE[k] * v
def logdrum(f=180, v=1.0): d = .35; t = t_(d); return (np.sin(2 * np.pi * f * t * (1 + .3 * np.exp(-t * 40))) * np.exp(-t * 14) + bp(noise(d), 400, 1500) * env_exp(d, .01) * .4) * v
def frame(v=1.0): d = .4; t = t_(d); return (np.sin(2 * np.pi * 62 * t) * np.exp(-t * 9) * .9 + bp(noise(d), 150, 900) * env_exp(d, .03) * .5) * v
def drone(f, d):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * h * t + rng.random() * 6) / h for h in (1, 2, 3, 4)) * (1 + .1 * np.sin(2 * np.pi * .3 * t))
    return lp(x, 700) * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.5)
def level(t):
    if t < A['fala']: return .75
    if t < A['lenda']: return .6
    if t < A['sabado']: return .85
    return 1.0
nbar = int((ENC0 - I) / bar) + 1
for b in range(nbar):
    t0 = I - .4 + b * bar; r = ROOTS[b % 4]; Lv = level(t0)
    if t0 >= ENC0 - .3: break
    pat = [(0, r, 1), (1.5, r * 1.5, .6), (2, r * 2, .7), (3, r * 1.5, .5), (3.5, r * 1.19, .5)]
    for q, f, v in pat:
        if t0 + q * beat < ENC0 - .3: add(mus, pz(f, .8, .5 * v * Lv), t0 + q * beat, 1, -.2)
    for q in (0, 2.5): add(mus, frame(.5 * Lv), t0 + q * beat, 1, 0)
    for q in (1, 1.75, 3, 3.5): add(mus, logdrum(200 if q % 1 else 160, .25 * Lv), t0 + q * beat, 1, .35)
    if b % 4 == 0: add(mus, drone(r, bar * 4), t0, .14 * Lv, 0)
for x in (A['sete'], A['quatro'], A['gomez'], A['felipe']): add(mus, metal(440, 2.0, .6), x, 1, -.3)   # os números que importam
fade = np.clip((ENC0 - .2 - tt) / .8, 0, 1); mus *= fade[:, None] * np.clip((tt - (I - .4)) / .4, 0, 1)[:, None]
# Lauren: pizzicato leve de fundo
for b in range(int((VIN0 - ENC0) / bar) + 1):
    t0 = ENC0 - .3 + b * bar
    for q, f in ((0, 146.83), (2, 116.54)):
        if t0 + q * beat < VIN0 - .3: add(mus, pz(f, .8, .22), t0 + q * beat, 1, 0)

# ---------------- mixagem ----------------
voxL = lufs(vox)
mus *= 10 ** ((voxL - 11 - lufs(mus)) / 20)
env = np.convolve(np.abs(vox), np.ones(2400) / 2400, 'same'); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .4 * np.clip(np.convolve(env, np.ones(9600) / 9600, 'same') * 1.6, 0, 1)
mus *= duck[:, None]; fx *= (1 - .3 * (1 - duck) / .4)[:, None]
fx *= 10 ** ((voxL - 10 - lufs(fx)) / 20)
mix = vox[:, None] + mus + fx
for c in range(2): mix[:, c] = compress(mix[:, c], thr=.5, ratio=2.0)
for _ in range(2): mix *= 10 ** ((-14 - lufs(mix)) / 20); mix = np.stack([limit(mix[:, c], ceil=.89) for c in range(2)], 1)
sf.write(f'{D}/mix.wav', mix.astype(np.float32), SR)
print('mix', round(lufs(mix), 2), 'LUFS · voz', round(voxL, 1), '· trilha', round(lufs(mus), 1), '· foley', round(lufs(fx), 1), '· pico', round(float(np.abs(mix).max()), 3))
