"""Futgoat · Top 10 — recorta os retratos (Wikimedia, já sem fundo) e separa em chapas Pop Art.
Saída por jogador: retratos/<slug>_p.png (RGB = densidade bronze/dourado/grafite, alfa = figura) e retratos/<slug>_k.png (traço-chave preto, alfa)."""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'retratos')
for f in sorted(glob.glob(SRC + '/*.png')):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = np.array(im)[..., 3] / 255.
    from scipy import ndimage   # fica só com a maior figura (tira restos do fundo)
    lab, nl = ndimage.label(a > .3)
    if nl > 1:
        big = 1 + int(np.argmax(ndimage.sum(np.ones_like(a), lab, range(1, nl + 1)))); keep = ndimage.binary_dilation(lab == big, iterations=6)
        arr = np.array(im); arr[..., 3] = (arr[..., 3] * keep).astype(np.uint8); im = Image.fromarray(arr); a = arr[..., 3] / 255.
    rows = np.where(a.max(1) > .5)[0]; y0, y1 = rows[0], rows[-1]; H = y1 - y0
    top = a[y0:y0 + int(H * .14)] > .5; wid = np.median(top.sum(1)); xs = np.where(top.any(0))[0]; cx = int(np.average(np.arange(a.shape[1]), weights=(a[y0:y0 + int(H * .14)] > .5).sum(0) + 1e-9))
    cw = int(max(wid * 2.9, 300)); ch = int(cw * 1.2); x0 = cx - cw // 2; yy = int(y0 - cw * .1)
    crop = Image.new('RGBA', (cw, ch)); crop.paste(im.crop((max(0, x0), max(0, yy), x0 + cw, yy + ch)), (max(0, -x0), max(0, -yy)))
    crop = crop.resize((800, 960), Image.LANCZOS)
    rgb = np.array(crop.convert('RGB').filter(ImageFilter.MedianFilter(5))).astype(float) / 255; al = np.array(crop)[..., 3] / 255.
    L = (.3 * rgb[..., 0] + .59 * rgb[..., 1] + .11 * rgb[..., 2])
    # normaliza o contraste dentro da figura
    v = L[al > .5]; lo, hi = np.percentile(v, 4), np.percentile(v, 97); L = np.clip((L - lo) / (hi - lo + 1e-6), 0, 1)
    P = np.zeros(L.shape + (3,))
    m1 = L > .74                     # luz: papel
    m2 = (L <= .74) & (L > .5)       # meio-tom: retícula dourada
    m3 = (L <= .5) & (L > .27)       # sombra: bronze + dourado
    m4 = L <= .27                    # escuro: grafite cheio
    P[m2] = [0, .38, 0]; P[m3] = [.62, .45, 0]; P[m4] = [0, 0, 1]
    # traço-chave: bordas fortes + contorno da figura
    g = np.array(Image.fromarray((L * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(float)
    gx = np.abs(np.diff(g, axis=1, prepend=g[:, :1])); gy = np.abs(np.diff(g, axis=0, prepend=g[:1]))
    E = np.clip((np.hypot(gx, gy) - 9) / 10, 0, 1) * (al > .5)
    ed = np.array(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) / 255. - al
    K = np.clip(np.maximum(E, (ed > .3) * 1.0) + (L < .1) * (al > .5), 0, 1)
    Image.fromarray(np.dstack([(P * 255).astype(np.uint8), (al * 255).astype(np.uint8)]), 'RGBA').save(f'{OUT}/{n}_p.png')
    kk = np.zeros(L.shape + (4,), np.uint8); kk[..., 3] = (K * 255).astype(np.uint8); Image.fromarray(kk, 'RGBA').save(f'{OUT}/{n}_k.png')
    print(n, crop.size)
