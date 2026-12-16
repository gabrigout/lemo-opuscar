"""Futgoat · GOAT · zebras no Mundial — mixagem: voz do Goat + Lauren + foley de xilogravura (events.json)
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

# ---------------- foley de interface (uma família: vidro, feltro, tique) ----------------
fx = np.zeros((N, 2))
def tone(f, d, dec, v=1.0, h=((1, 1), (4, .2))):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in h) * np.exp(-t * dec) * np.minimum(1, t * 800) * v
def glass(f=1568, v=.6): return tone(f, .6, 9, v, ((1, 1), (2.76, .3), (5.4, .1)))
def felt(f=196, v=1.0): d = .35; return (tone(f, d, 12, 1) + lp(noise(d), 1200) * env_exp(d, .01) * .3) * v
def tick(v=.6): d = .04; return bp(noise(d), 2500, 8000) * env_exp(d, .004) * v
def grains(d=.45):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 40)): j = int(k / 40 * SR); s = tick(.3 + .3 * rng.random()); x[j:j + len(s)] += s[:len(x) - j]
    return x
def alert(): return tone(880, .4, 7, .5, ((1, 1), (1.5, .4))) + tone(698, .4, 7, .3)
for e in EV:
    ty, t0, v = e['type'], e['t'], e.get('v', 1.0)
    if ty == 'scramble': add(fx, grains(), t0, .6, .2)
    elif ty == 'expand': add(fx, whoosh(.3, 1.0) * .35, t0 - .1, 1, 0); add(fx, felt(147, .6), t0 + .2, 1, 0)
    elif ty == 'press': add(fx, felt(110, 1.0), t0, 1, 0); add(fx, glass(1175, .5), t0 + .02, 1, 0)
    elif ty == 'glass': add(fx, glass(1568, .6), t0, 1, .2)
    elif ty == 'alert': add(fx, alert(), t0, .8, -.2)
    elif ty == 'tick': add(fx, tick(.8), t0, 1, .3); add(fx, glass(2349, .3), t0, 1, .3)
    elif ty == 'snap': add(fx, felt(220, .7), t0, 1, rng.uniform(-.3, .3)); add(fx, glass(1760, .35), t0, 1, 0)
    elif ty == 'stampbig': add(fx, felt(98, 1.0), t0, 1, 0)
    elif ty == 'whoosh': add(fx, whoosh(.4, 1.0) * .5, t0, 1, 0)
subprocess.run([sys.executable, f'{LIB}/futgoat/identidade/vinheta/mix.py', '/tmp/_vin.wav'], check=True, capture_output=True)
vin, vsr = sf.read('/tmp/_vin.wav', dtype='float32'); assert vsr == SR
for v0 in (0.0, VIN0): i = int(v0 * SR); n = min(len(vin), N - i); fx[i:i + n] += vin[:n] * 1.6

# ---------------- trilha: processo aditivo em Lá menor, 112 bpm — marimba em colcheias, vibrafone no 1, pulso grave ----------------
BPM = 112; beat = 60 / BPM; bar = 4 * beat; q8 = beat / 2
mus = np.zeros((N, 2))
SC = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0]
PAT = [0, 2, 4, 2, 5, 4, 2, 3]
def marimba(f, v): return tone(f, .5, 11, v, ((1, 1), (3.93, .25), (9.2, .05)))
def vib(f, v): t = t_(1.4); return np.sin(2 * np.pi * f * t) * np.exp(-t * 2.4) * (1 + .2 * np.sin(2 * np.pi * 5 * t)) * np.minimum(1, t * 600) * v
def pulse(f, v): t = t_(beat * .9); return np.sin(2 * np.pi * f * t) * np.exp(-t * 5) * np.minimum(1, t * 300) * v
CH = [(110.0, [220.0, 261.63, 329.63]), (87.31, [174.61, 220.0, 261.63]), (98.0, [196.0, 246.94, 293.66]), (82.41, [164.81, 207.65, 246.94])]
sections = [I - .4, A['fala'], A['pos'][0], A['escrita2'], ENC0 - .3]
nbar = int((ENC0 - I) / bar) + 1
for b in range(nbar):
    t0 = I - .4 + b * bar
    if t0 >= ENC0 - .3: break
    root, ch = CH[b % 4]; sec = sum(1 for s in sections if t0 >= s)
    nn = min(8, 2 + b)                       # processo aditivo: uma nota a mais por compasso
    for k in range(8):
        if k < nn and t0 + k * q8 < ENC0 - .3: add(mus, marimba(SC[PAT[(k + b) % 8]] * 2, .22), t0 + k * q8, 1, -.3 + .6 * (k % 2))
    for k, f in enumerate(ch): add(mus, vib(f * 2, .1), t0 + k * .01, 1, .2)
    if sec >= 2:
        for k in range(4): add(mus, pulse(root, .35), t0 + k * beat, 1, 0)
    if sec >= 3:
        for k in range(8): add(mus, tick(.15), t0 + k * q8 + q8 * .5, 1, .4)
# silêncio digital antes da escrita: a trilha para e volta no "perderam"
gap = (tt > A['escrita2'] - .2) & (tt < A['perderam'] + .2); mus[gap] *= 0.0
add(mus, vib(220, .5) + vib(329.63, .4), A['perderam'] + .2, 1, 0)
fade = np.clip((ENC0 - .2 - tt) / .8, 0, 1); mus *= fade[:, None] * np.clip((tt - (I - .4)) / .4, 0, 1)[:, None]
for b in range(int((VIN0 - ENC0) / bar) + 1):
    t0 = ENC0 - .3 + b * bar
    for k, f in enumerate((440.0, 523.25, 659.25, 523.25)):
        if t0 + k * beat < VIN0 - .3: add(mus, marimba(f, .12), t0 + k * beat, 1, 0)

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
