"""Textures for the people: one compact skin sheet per complexion, cloth as grey detail + relief (dyed in the game), hair, shoes, eyes."""
import os, sys, io, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from human import *
TX = os.path.join(A, 'textures/')
def pieces(F, n):      # groups of faces that share corners
    par = np.arange(n)
    def fd(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    for q in F:
        r = fd(int(q[0]))
        for k in q[1:]:
            s = fd(int(k))
            if s != r: par[s] = r
    g = {}
    for i, q in enumerate(F): g.setdefault(fd(int(q[0])), []).append(i)
    return sorted(g.values(), key=lambda v: -len(v))
# ---- skin sheet, 2048 x 1024: [name, source box in the 2048 original, place, size, turned]
SW, SH = 2048, 1024
CH = {'face': ((1305, 365, 2043, 1751), (4, 4), (1386, 738), 1), 'hand': ((1160, 1638, 1571, 2033), (1398, 4), (411, 395), 0), 'leg': ((860, 1180, 1306, 1676), (1398, 404), (340, 378), 0), 'mouth': ((1544, 1761, 1900, 2032), (1744, 404), (222, 169), 0),
      'chest': ((432, 46, 1127, 506), (4, 747), (416, 273), 0), 'arm': ((984, 216, 1548, 546), (428, 747), (468, 273), 0)}
def chart(n, u, mirror=False, keep=False):     # texture place (0..1, v up) of a point of the original map
    b, p, s, t = CH[n]; x = u[:, 0] * 2048; y = (1 - u[:, 1]) * 2048
    if mirror: x = 1559 - x
    fx, fy = (x - b[0]) / (b[2] - b[0]), (y - b[1]) / (b[3] - b[1])
    if keep: fx, fy = fx.clip(.01, .99), fy.clip(.01, .99)      # beyond the picture: whatever is at its edge
    if t: fx, fy = fy, fx
    return np.stack([(p[0] + fx * s[0]) / SW, 1 - (p[1] + fy * s[1]) / SH], 1)
def skin_sheet(n):
    im = Image.open(TX + f'skin_{n}.jpg').convert('RGB'); a = np.asarray(im)[1700:1740, 1000:1100].reshape(-1, 3).mean(0); out = Image.new('RGB', (SW, SH), tuple(int(v) for v in np.asarray(im)[600:700, 700:850].reshape(-1, 3).mean(0)))
    for b, p, s, t in CH.values():
        c = im.crop(b); c = c.transpose(Image.TRANSPOSE) if t else c; out.paste(c if c.size == tuple(s) else c.resize(s, Image.LANCZOS), p)
    q = np.asarray(out).copy(); X, Y = 4 + 1386, 4 + 738              # printed address in the unused corner of the face chart
    q[Y - 58:Y, X - 236:X] = q[Y - 62:Y - 58, X - 236:X].mean((0, 1)); # the seam between the lips is left white on the original map
    b = q[552:570, 676:724].astype(int); m = (b.min(2) > 150) & (b[:, :, 0] - b[:, :, 1] < 62); lip = np.median(b[~m], 0)
    for _ in range(2): m |= np.roll(m, 1, 0) | np.roll(m, -1, 0)
    b[m] = lip * .72; q[552:570, 676:724] = b.clip(0, 255); out = Image.fromarray(q)
    return out
# ---- cloth
def isl_map(p, size, grow=10):     # which panel each texel belongs to (0 none)
    g = pieces(p['U'], len(p['uv'])); im = Image.new('L', (size, size), 0); d = ImageDraw.Draw(im); uv = p['uv']
    for i, v in enumerate(g[:250]):
        for k in v: d.polygon([(uv[j][0] * size, (1 - uv[j][1]) * size) for j in p['U'][k]], fill=i + 1, outline=i + 1)
    for _ in range(grow // 2):
        big = im.filter(ImageFilter.MaxFilter(5)); a = np.asarray(im); im = Image.fromarray(np.where(a > 0, a, np.asarray(big)))
    return g, np.asarray(im)
FLAT = {'male_casualsuit06': [(0, 0, 2048, 860)], 'male_casualsuit02': [(960, 180, 1340, 500)], 'male_casualsuit04': [(990, 185, 1300, 490)], 'female_casualsuit01': [(1440, 310, 1800, 650)]}    # places where the source has lettering, in 2048 px
def cloth(name, size, kind='outfits'):
    m = [e for e in CAT[kind] if e['id'] == name][0]['material']; p = proxy(f"proxies/{'outfit' if kind == 'outfits' else 'shoes'}_{name}.pack"); im = Image.open(TX + m['diffuse']).convert('RGB'); S = im.size[0]; g = np.asarray(im.convert('L'), float) / 255
    is_, M = isl_map(p, S); k = np.zeros(len(is_) + 2); mn = np.ones(len(is_) + 2) * .5
    for i in range(1, min(251, len(is_) + 1)):
        q = g[M == i]
        if len(q): mn[i] = max(.02, np.median(q)); k[i] = min(1 / mn[i], 3.2)
    out = np.clip(.5 + (g - mn[M]) * k[M] * .5, 0, 1); out[M == 0] = .5
    for x0, y0, x1, y1 in FLAT.get(name, []):
        q = S / 2048; a, b, c, d = (int(v * q) for v in (x0, y0, x1, y1)); out[b:d, a:c] = .5
    if name in UNIFORM: out = uniform(out, M, S, TX + m['normal'], UNIFORM[name])
    det = Image.fromarray((out * 255).astype(np.uint8)).resize((size, size), Image.LANCZOS); nm = None
    if name in TIE:                                                    # a second dye: marked by taking the blue away
        k = size / 1536; mk = Image.new('L', (size, size), 0); ImageDraw.Draw(mk).polygon([(x * k, y * k) for x, y in TIE[name]], fill=255); mk = np.asarray(mk) > 0; a = np.dstack([np.asarray(det)] * 3).copy(); g_ = a[:, :, 0].astype(float); g_ = np.where(mk, np.clip(g_ / max(1, np.median(g_[mk])) * 118, 0, 255), g_); a[:, :, 0] = a[:, :, 1] = g_; a[:, :, 2] = np.where(mk, 0, g_); det = Image.fromarray(a)
    if m.get('normal'):
        nm = Image.open(TX + m['normal']).convert('RGB'); a = np.asarray(nm).copy(); a[np.abs(a[:, :, 2].astype(int) - 255) > 190] = (128, 128, 255); h = a.shape[0]; a[:int(h * .02), :int(h * .13)] = (128, 128, 255); a[int(h * .97):, int(h * .86):] = (128, 128, 255); nm = Image.fromarray(a).resize((size, size), Image.LANCZOS)
    return det, nm
# a shirt and trousers for people who are issued with them: no stripes, no faded knees. What is left is the weave, the seams and the creases
UNIFORM = {'male_casualsuit03': [0, 1]}
def uniform(out, M, S, nf, legs):
    n = np.asarray(Image.open(nf).convert('RGB').resize((S, S), Image.LANCZOS), float) / 127.5 - 1; lit = np.asarray(Image.fromarray((((n[:, :, 0] * .55 + n[:, :, 1] * .65) * .5 + .5).clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S / 700)), float) / 255 - .5
    g = np.random.default_rng(7).normal(0, 1, (S, S)); weave = np.asarray(Image.fromarray(((g * .16 + .5).clip(0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)), float) / 255 - .5; yy, xx = np.mgrid[0:S, 0:S]; twill = np.sin((xx + yy) * TAU_ / 5.2) * .020
    er = np.asarray(Image.fromarray(((M > 0) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S / 340)), float) / 255; seam = np.zeros((S, S))
    for i in np.unique(M):
        if i: e = np.asarray(Image.fromarray(((M == i) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S / 260)), float) / 255; seam = np.maximum(seam, np.where(M == i, (1 - e) * 2, 0))
    big = np.asarray(Image.fromarray((out * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(S / 90)), float) / 255; pants = np.isin(M, [i + 1 for i in legs]); shirt = .5 + lit * .30 + weave * .30 + twill - .16 * seam.clip(0, 1) ** 1.6; trou = .5 + (out - big) * .55 + lit * .25 + weave * .22 + twill * .6 - .12 * seam.clip(0, 1) ** 1.6
    return np.where(M == 0, .5, np.where(pants, trou, shirt)).clip(0, 1)
TAU_ = 2 * np.pi
TIE = {'male_elegantsuit01': [(584, 145), (601, 126), (629, 126), (633, 166), (617, 187), (602, 232), (554, 286), (557, 255), (565, 210), (584, 165)]}
def webp(im, f, q=82, **k): im.save(f, 'WEBP', quality=q, method=6, **k); return os.path.getsize(f)
def hair_sheet(n, s=1024):
    f = TX + f'hair_{n}_dye.png'; im = Image.open(f).convert('RGBA'); a = np.asarray(im, float); g, al = a[:, :, :3].mean(2), a[:, :, 3]; m = al > 100; k = np.median(g[m]); g = np.clip(128 * g / max(k, 8), 0, 255)
    big = g * (al > 40)                                            # carry the hair's own grey out under the clear parts so edges stay clean
    w = (al > 40).astype(float)
    for r in (3, 9, 27):
        A1 = np.asarray(Image.fromarray(big.astype(np.uint8)).filter(ImageFilter.BoxBlur(r)), float); B1 = np.asarray(Image.fromarray((w * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r)), float) / 255; g = np.where(w > 0, g, np.where(B1 > .02, A1 / np.maximum(B1, .02), g)); big = np.where(w > 0, big, np.where(B1 > .02, A1 / np.maximum(B1, .02), 0)); w = np.maximum(w, (B1 > .02).astype(float))
    g = np.where(w > 0, g, 128); o = np.dstack([g] * 3 + [al]).clip(0, 255).astype(np.uint8); S = o.shape[0]
    for x0, y0, x1, y1 in MARK.get(n, []): o[int(y0 * S):int(y1 * S), int(x0 * S):int(x1 * S), 3] = 0        # printed address
    return Image.fromarray(o, 'RGBA').resize((s, s), Image.LANCZOS)
MARK = {'afro01': [(0, 0, .48, .028)], 'long01': [(.82, .955, 1, 1)], 'ponytail01': [(.84, 0, 1, .032)], 'short01': [(0, .972, .17, 1)], 'short02': [(.83, .96, 1, 1)], 'short03': [(.83, .96, 1, 1)], 'short04': [(.83, .96, 1, 1)], 'rehmanpolanski_hair_bun_brown': [], 'elvs_double_mh_braid': [(0, 0, .22, .03)], 'elvs_reverse_french_braid_bun': [(0, 0, .22, .03)]}
