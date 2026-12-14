"""Futgoat · Bola de Ouro · semana 2 (top 10) — mixagem: voz do Goat + Lauren + foley de gráfica (events.json) + trilha lounge anos 60 feita aqui + som da vinheta.
Uso: python mix.py   → mix.wav (estéreo, 48 kHz, -14 LUFS)"""
import os, sys, json, re, subprocess
import numpy as np, soundfile as sf
LIB = os.environ.get('LEMO_LIB', '/home/user/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, limit, thump, whoosh, click, pop, t_, noise, env_exp, compress
D = os.path.dirname(os.path.abspath(__file__)); import shutil; FF = os.environ.get('FFMPEG') or shutil.which('ffmpeg')
TL = json.load(open(f'{D}/timeline.json')); EV = json.load(open(f'{D}/events.json'))['ev']
DUR, ENC0, VIN0 = TL['dur'], TL['enc0'], TL['vin0']; N = int(DUR * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(21)

def load(p, af=None):
    cmd = [FF, '-v', 'error', '-y', '-i', p] + (['-af', af] if af else []) + ['-ar', str(SR), '-ac', '1', '/tmp/_m1.wav']
    subprocess.run(cmd, check=True); x, _ = sf.read('/tmp/_m1.wav', dtype='float32'); return x
def lufs(x):
    sf.write('/tmp/_lu.wav', x, SR); r = subprocess.run([FF, '-hide_banner', '-i', '/tmp/_lu.wav', '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'"input_i" : "(-?[\d.]+|-inf)"', r).group(1))

# ---------------- vozes ----------------
vn = load(f'{D}/voz_goat.mp3', 'loudnorm=I=-16:TP=-1.5:LRA=7'); en = load(f'{D}/encerramento_lauren.mp3', 'loudnorm=I=-16:TP=-1.5:LRA=7')
I = TL['intro']; vox = np.zeros(N); a0 = int(I * SR); vox[a0:a0 + len(vn)] += vn[:N - a0]; i = int(ENC0 * SR); vox[i:i + len(en)] += en[:N - i]

# ---------------- foley de gráfica ----------------
fx = np.zeros((N, 2))
def stamp(v=1.0, big=False):
    d = .35 if big else .22
    body = thump(v=1, f=95 if big else 130)[:int(d * SR)]
    slap = bp(noise(d), 700, 4200) * env_exp(d, .018 if not big else .03)
    paper = hp(noise(d), 3500) * env_exp(d, .05) * .25
    x = body * (.9 if big else .55) + slap * .8 + paper
    return x / np.abs(x).max() * v
def flip():
    d = .32; t = t_(d); x = bp(noise(d), 900, 6000) * np.sin(np.pi * t / d) ** 1.5
    x = x / np.abs(x).max() * .8; c = click(1.4, .6); j = int(.15 * SR); n = min(len(c), len(x) - j); x[j:j + n] += c[:n] * .5
    return x
def plate():
    d = .5; t = t_(d); x = lp(noise(d), 600) * (1 + .6 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / d)
    return x / np.abs(x).max() * .55
def squeegee():
    d = .45; t = t_(d); out = np.zeros(len(t)); nz = noise(d)
    for j in range(0, len(t), 480):
        f = 600 + 1800 * j / len(t); s = bp(nz[max(0, j - 2400):j + 480], f * .8, f * 1.25)[-min(480, len(t) - j):]; out[j:j + len(s)] = s
    return out / np.abs(out).max() * np.sin(np.pi * t / d) * .5
def rustle():
    d = .5; t = t_(d); x = bp(noise(d), 2500, 9000) * (np.abs(np.sin(2 * np.pi * 9 * t)) ** 3) * np.sin(np.pi * t / d)
    return x / np.abs(x).max() * .5
def rise(d=.7):
    t = t_(d); f = 300 * 2 ** (t / d * 2); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * .4 + bp(noise(d), 2000, 7000) * (t / d) ** 2 * .3
    return x
def bell(f, d=1.0, v=1.0):
    t = t_(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.2 + 1.8 * k)) / k for k in (1, 2, 3.01, 4.2)) * v * .3
NOTES = [523.25, 587.33, 659.25, 783.99, 880.0]
for e in EV:
    ty, t0, v, pan = e['type'], e['t'], e.get('v', 1.0), e.get('pan', 0.0)
    if ty == 'stamp': add(fx, stamp(v * .7), t0, 1, pan); 'note' in e and add(fx, bell(NOTES[e['note'] % 5] * 2, .5, .35), t0 + .01, 1, pan)
    elif ty == 'stampbig': add(fx, stamp(v, True), t0, 1, pan); 'note' in e and add(fx, bell(NOTES[e['note'] % 5], .8, .4), t0 + .01, 1, 0)
    elif ty == 'flip': add(fx, flip(), t0 - .12, .8 * v, 0)
    elif ty == 'plate': add(fx, plate(), t0, .7, -.3 if e.get('k') else .3)
    elif ty == 'squeegee': add(fx, squeegee(), t0, .8, 0)
    elif ty == 'print': add(fx, rustle(), t0, .9, .2)
    elif ty == 'pull': add(fx, whoosh(min(1.6, e.get('d', 1)), 1.0) * .5, t0, 1, 0)
    elif ty == 'pop': add(fx, pop(1.0), t0, .6, 0)
    elif ty == 'rise': add(fx, rise(), t0 - .3, .6, 0)
    elif ty == 'whoosh': add(fx, whoosh(.4, 1.0), t0, .5, 0)
# vinheta: o som padrão do canal
subprocess.run([sys.executable, f'{LIB}/futgoat/identidade/vinheta/mix.py', '/tmp/_vin.wav'], check=True, capture_output=True)
vin, vsr = sf.read('/tmp/_vin.wav', dtype='float32'); assert vsr == SR
for v0 in (0.0, VIN0):   # vinheta na abertura e no final
    i = int(v0 * SR); n = min(len(vin), N - i); fx[i:i + n] += vin[:n] * 1.6

# ---------------- trilha: lounge anos 60 (vibrafone, contrabaixo andando, escovinha, palmas) ----------------
BPM = 124; beat = 60 / BPM; bar = 4 * beat
# ii-V-I-VI em Fá: Gm7 C7 Fmaj7 D7 (graus em Hz da fundamental do baixo)
CH = [([98.0, 116.54, 146.83, 174.61], 98.0), ([130.81, 164.81, 196.0, 233.08], 65.41), ([87.31, 110.0, 130.81, 164.81], 87.31), ([73.42, 92.5, 110.0, 130.81], 73.42)]
mus = np.zeros((N, 2))
def vib(f, d=1.4, v=1.0):
    t = t_(d); trem = 1 + .25 * np.sin(2 * np.pi * 5.5 * t)
    return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 9)) * np.exp(-t * 2.2) * trem * v * np.minimum(1, t * 400)
def pluckbass(f, d):
    t = t_(d); x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t) + .1 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 4) * np.minimum(1, t * 300)
    return lp(x, 900)
def brush(d=.12, v=1.0): return bp(noise(d), 2500, 9000) * env_exp(d, .03) * v
def clap():
    d = .16; x = np.zeros(int(d * SR))
    for o in (0, .008, .017): j = int(o * SR); s = bp(noise(d - o), 900, 3000) * env_exp(d - o, .022); x[j:j + len(s)] += s
    return x * .6
# intensidade: suave no gancho, cheia nos critérios, leve nas regras, baixa no encerramento
def level(t):
    if t < TL['A']['fala']: return .6
    if t < TL['A']['pos'][0]: return .8
    if t < ENC0: return 1.0
    return .5
nbar = int((VIN0 - I) / bar) + 1
for b in range(nbar):
    t0 = I - .4 + b * bar; ch, root = CH[b % 4]; L = level(t0)
    if t0 >= VIN0 - .3: break
    # vibrafone: acorde no 1 e eco em síncope no "e" do 2
    for k, f in enumerate(ch): add(mus, vib(f * 2, 1.6, .16 * L), t0 + k * .012, 1, -.35 + .2 * k)
    if b % 2 == 1:
        for k, f in enumerate(ch[1:]): add(mus, vib(f * 2, .9, .09 * L), t0 + 1.5 * beat + k * .01, 1, .3)
    # walking bass
    walk = [root, root * 1.26, root * 1.5, root * 1.68 if b % 4 != 3 else root * 1.414]
    for q in range(4):
        if t0 + q * beat < VIN0 - .3: add(mus, pluckbass(walk[q], beat * .95) * .5 * L, t0 + q * beat, 1, 0)
    # escovinha em swing e palmas no 2 e 4
    for q in range(4):
        add(mus, brush(.14, .22 * L), t0 + q * beat, 1, .25)
        add(mus, brush(.08, .12 * L), t0 + q * beat + beat * .66, 1, .25)
        if q % 2 == 1 and t0 > TL['A']['fala']: add(mus, clap() * .35 * L, t0 + q * beat, 1, -.15)
fade_end = np.clip((VIN0 - .1 - tt) / .6, 0, 1); mus *= fade_end[:, None] * np.clip((tt - (I - .4)) / .4, 0, 1)[:, None]

# ---------------- mixagem ----------------
voxL = lufs(vox)
mus *= 10 ** ((voxL - 11 - lufs(mus)) / 20)              # trilha ~11 dB abaixo da voz
env = np.convolve(np.abs(vox), np.ones(2400) / 2400, 'same'); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
duck = 1 - .35 * np.clip(np.convolve(env, np.ones(9600) / 9600, 'same') * 1.6, 0, 1)
mus *= duck[:, None]
fx *= 10 ** ((voxL - 9 - lufs(fx)) / 20)                 # foley presente, mas abaixo da voz
mix = vox[:, None] + mus + fx
for c in range(2): mix[:, c] = compress(mix[:, c], thr=.5, ratio=2.0)
mix *= 10 ** ((-14 - lufs(mix)) / 20)
mix = np.stack([limit(mix[:, c], ceil=.89) for c in range(2)], 1)
mix *= 10 ** ((-14 - lufs(mix)) / 20); mix = np.stack([limit(mix[:, c], ceil=.89) for c in range(2)], 1)
sf.write(f'{D}/mix.wav', mix.astype(np.float32), SR)
print('mix', round(lufs(mix), 2), 'LUFS · voz', round(voxL, 1), '· trilha', round(lufs(mus), 1), '· foley', round(lufs(fx), 1), '· pico', round(float(np.abs(mix).max()), 3))
