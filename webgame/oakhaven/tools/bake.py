"""Bakes the people of The Long Shift into webgame/longshift/assets.
     ARA3D=<ara3d-data>/assets/ python3 -I tools/bake.py [look ...]
   Every person is finished here (shape, clothes, stance, bone weights, contact shadow); the game only loads and draws them."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textures import *; from cast import CAST, LOOKS
import json, gzip, struct, hashlib
from concurrent.futures import ProcessPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets')
def normals(P, T_):
    n = np.zeros_like(P); f = np.cross(P[T_[:, 1]] - P[T_[:, 0]], P[T_[:, 2]] - P[T_[:, 0]])
    for k in range(3): np.add.at(n, T_[:, k], f)
    return n / np.maximum(1e-12, np.linalg.norm(n, axis=1, keepdims=True))
def tris(F): a = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]], 1).reshape(-1, 3); return a
class Part:
    """a piece of somebody: P places, F corners (place, map), uv, W weights; panel = which bit of cloth"""
    def __init__(s, kind, P, F, U, uv, W, tex='', nrm='', **k):
        use = np.unique(F); m = np.full(len(P), -1); m[use] = np.arange(len(use)); s.kind, s.tex, s.nrm, s.x = kind, tex, nrm, k; s.P = P[use]; s.W = W[use] / np.maximum(1e-9, W[use].sum(1, keepdims=True)); s.src = use; F = m[F]
        tp, tu = tris(F), tris(U); ok = (tp[:, 0] != tp[:, 1]) & (tp[:, 1] != tp[:, 2]) & (tp[:, 0] != tp[:, 2]); tp, tu = tp[ok], tu[ok]; s.T = tp
        key = tp.reshape(-1).astype(np.int64) * (len(uv) + 1) + tu.reshape(-1); uq, inv = np.unique(key, return_inverse=True); s.vi = (uq // (len(uv) + 1)).astype(np.int64); s.ui = (uq % (len(uv) + 1)).astype(np.int64); s.uv = uv[s.ui]; s.tri = inv.reshape(-1, 3)
        pan = k.get('pan'); s.pan = np.zeros(len(s.vi), np.uint8)
        if pan is not None: s.pan = pan[s.ui].astype(np.uint8)
def fixwind(P, F, U):   # make every closed-ish piece face outwards
    for v in pieces(F, len(P)):
        q = P[F[v]]; c = q.reshape(-1, 3).mean(0); vol = np.einsum('ij,ij->i', np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), q.mean(1) - c).sum()
        if vol < 0: F[v] = F[v][:, ::-1]; U[v] = U[v][:, ::-1]
    return F, U
FI = pieces(FU, len(UV)); FISL = np.zeros(len(FV), int)
for i, v in enumerate(FI): FISL[v] = i
FJ = W26.argmax(1)[FV]; BODYF = (FV < NB).all(1) & ~np.isin(FISL, (7, 8))
ARM = {5, 6, 7, 24}; ARMR = {8, 9, 10, 25}; SIDE = P0[FV].mean(1)[:, 0]
def prox(st, V, f, kind, tex='', nrm='', keep=None, **k):
    P, p = fit(V, f); W = (W26[p['r']] * p['w'][:, :, None]).sum(1); W = np.maximum(W, 0); W /= np.maximum(1e-9, W.sum(1, keepdims=True)); F, U = p['F'].copy(), p['U'].copy()
    if keep is not None: F, U = F[keep(p, P)], U[keep(p, P)]
    F, U = fixwind(P, F, U); return Part(kind, st(P, W), F, U, p['uv'], W, tex, nrm, **k), p
def panels(p):
    out = np.zeros(len(p['uv']), int)
    for i, v in enumerate(pieces(p['U'], len(p['uv']))): out[np.unique(p['U'][v])] = min(i, 254)
    return out
def teeth(st, V):
    P, p = fit(V, 'proxies/teeth_teeth_base.pack'); g = pieces(p['F'], len(P))[1:]; W4 = np.zeros((1, NJ)); W4[0, 4] = 1; Q = [st(P[np.unique(p['F'][v])], np.repeat(W4, len(np.unique(p['F'][v])), 0)) for v in g]; mid = np.median([q[:, 1].mean() for q in Q]); out = []
    for up in (1, 0):
        q = np.concatenate([v for v in Q if (v[:, 1].mean() > mid) == bool(up)]); zf = q[:, 2].max(); cz = zf - .034; th = np.arctan2(q[:, 0], q[:, 2] - cz); r = np.hypot(q[:, 0], q[:, 2] - cz); n = 27; A_ = np.linspace(-1.75, 1.75, n); R = np.array([np.sort(r[np.abs(th - a) < .16])[-4:].mean() if (np.abs(th - a) < .16).sum() > 4 else .03 for a in A_]); R = np.convolve(np.r_[R[0], R, R[-1]], [.25, .5, .25], 'valid'); y1, y0 = q[:, 1].max(), q[:, 1].min(); bite = y0 if up else y1; gum = y1 + .004 if up else y0 - .004
        rows = [(gum, -.0050, 1.), (.75 * gum + .25 * bite, -.0006, .72), (.4 * gum + .6 * bite, 0, .35), (bite, -.0008, .04), (bite, -.0042, 0.), (.5 * gum + .5 * bite, -.0068, 0.)]
        G = np.array([[[np.sin(a) * (R[i] + d), y, cz + np.cos(a) * (R[i] + d)] for i, a in enumerate(A_)] for y, d, v in rows]); uv = np.array([[[i / (n - 1), v] for i in range(n)] for y, d, v in rows]).reshape(-1, 2); F = np.array([[r_ * n + i, r_ * n + i + 1, (r_ + 1) * n + i + 1, (r_ + 1) * n + i] for r_ in range(len(rows) - 1) for i in range(n - 1)]); F = F if up else F[:, ::-1]; W = np.zeros((len(uv), NJ)); W[:, 4 if up else 19] = 1; out.append((G.reshape(-1, 3), F, uv, W))
    P2 = np.concatenate([o[0] for o in out]); k = len(out[0][0]); F2 = np.concatenate([out[0][1], out[1][1] + k]); return Part('teeth', P2, F2, F2, np.concatenate([o[2] for o in out]), np.concatenate([o[3] for o in out]))
def eyeball(st, V):
    P, p = fit(V, 'proxies/eyes_high-poly.pack'); W = (W26[p['r']] * p['w'][:, :, None]).sum(1); W[:] = 0; W[P[:, 0] > 0, 22] = 1; W[P[:, 0] <= 0, 23] = 1; uv = p['uv'].astype(float).copy(); k = uv[p['U']][:, :, 0].max(1) < .87; F, U = p['F'][k].copy(), p['U'][k].copy()
    for c in ((.2985, .2945), (.70, .695)): m = np.hypot(uv[:, 0] - c[0], uv[:, 1] - c[1]) < .3; uv[m] = (uv[m] - c) / .56 + .5
    W4 = np.zeros((len(P), NJ)); W4[:, 4] = 1; Q = st(P, W4); F, U = fixwind(Q, F, U); return Part('eye', Q, F, U, uv, W, 'eye')
BROW = ['001', '004', '008', '009', '002', '010', 'L1', 'L2']     # cells of the brow sheet
def fuzz(st, V, brow, lash):
    out = []
    for n, f in ((brow, f'proxies/eyebrows_eyebrow{brow}.pack'), ('L%d' % lash, f'proxies/eyelashes_eyelashes0{lash}.pack')):
        P, p = fit(V, f); W = (W26[p['r']] * p['w'][:, :, None]).sum(1)
        if n[0] != 'L': W[:] = 0; W[:, 4] = 1
        c = BROW.index(n); uv = p['uv'] * [.25, .5] + [(c % 4) * .25, .5 - (c // 4) * .5]; out.append((st(P, np.where(W > 0, W, 0)), p['F'], p['U'], uv, W, n[0] == 'L'))
    k, u = len(out[0][0]), len(out[0][3]); pan = np.r_[np.zeros(u), np.ones(len(out[1][3]))]
    return Part('fuzz', np.concatenate([o[0] for o in out]), np.concatenate([out[0][1], out[1][1] + k]), np.concatenate([out[0][2], out[1][2] + u]), np.concatenate([o[3] for o in out]), np.concatenate([o[4] for o in out]), 'brow', pan=pan)
OPEN = {'male_casualsuit05': (.075, 1.30), 'male_casualsuit01': (.075, 1.35), 'mindfront_kimono': (.11, 1.14), 'male_casualsuit06': (.09, 1.42), 'male_worksuit01': (.09, 1.42)}
FING = ['metacarpal1', 'metacarpal2', 'metacarpal3', 'metacarpal4'] + [f'finger{k}-{i}' for k in range(1, 6) for i in (1, 2, 3)]
def build(id):
    L = LOOKS[id]; c = CAST[L['who']]; V = body(c['o'], {**c['t'], **L.get('t', {})}); parts = []; dele = np.zeros(len(P0), bool); sole = 0
    if L.get('shoes'):
        P, p = fit(V, f"proxies/shoes_{L['shoes']}.pack"); sole = (V[:NB, 1].min() - P[:, 1].min()) / 10; dele[p['dele']] = True
    st = Stand(V, sole, big=L.get('big')); a = st.J('foot.L')[1]; k = .085 / (a + sole)
    for j in (13, 16): st.X[j][1, 1] = k; st.X[j][1, 3] = .085 - k * a
    for o, *f in L['wear']: dele[proxy(f'proxies/outfit_{o}.pack')['dele']] = True
    if 'bare' in L: dele[:NB][st(V, W26)[:NB, 1] > L['bare']] = False
    if not L.get('shoes'): dele[:NB][st(V, W26)[:NB, 1] < .15] = False      # an outfit takes it for granted that there are shoes; who has none goes barefoot
    Q = st(V, W26); was = dele.copy()                                         # skin that shows in an open collar, pulled in a little so that it never comes through
    for o, *f in L['wear']:
        if o in OPEN: w_, y0 = OPEN[o]; dele[:NB][(np.abs(Q[:NB, 0]) < w_) & (Q[:NB, 1] > y0) & (Q[:NB, 1] < 1.52) & (Q[:NB, 2] > .02)] = False
    kp = was & ~dele if 'bare' not in L else (np.arange(len(Q)) < NB) & ~dele & (Q[:, 1] > .7) & (Q[:, 1] < L['bare'] + .10); Q[kp] -= normals(Q, tris(FV[BODYF]))[kp] * .004
    vis = BODYF & ~dele[FV].any(1); top = np.isin(FJ, list(ARM)).any(1); topR = np.isin(FJ, list(ARMR)).any(1); hipish = np.isin(FJ[:, 0], (0, 1))
    uvh = np.zeros((len(UV), 2)); F, U = FV.copy(), FU.copy(); uvs = []; faces = []; n0 = 0
    def add(m, ch, mirror=False):
        nonlocal n0
        if m.any(): uvs.append(chart(ch, UV, mirror, 'bare' in L)); faces.append((F[m], U[m] + n0)); n0 += len(UV)
    chest = vis & (FISL == 0) & ~top & ~topR & ~hipish & np.isin(FJ[:, 0], (2, 3, 4, 17, 18, 19)) & ((1 - UV[FU][:, :, 1].min(1)) * 2048 < 500); add(vis & (FISL == 1), 'face'); add(vis & (FISL == 6), 'mouth'); add(chest, 'chest')
    lg = vis & (FISL == 0) & np.isin(FJ[:, 0], (11, 12, 13)); add(lg, 'leg'); add(vis & (FISL == 0) & np.isin(FJ[:, 0], (14, 15, 16)), 'leg', True)
    if not L.get('shoes'):                                                     # feet lie in patches of their own on the original map: they get the skin of a shin
        for i_ in (4, 5):
            m = vis & (FISL == i_); b_ = UV[FU[m]].reshape(-1, 2); q = (UV - b_.min(0)) / (b_.max(0) - b_.min(0)); x_ = CH['leg'][0]
            uvs.append(chart('leg', np.stack([(x_[0] + (x_[2] - x_[0]) * (.2 + .6 * q[:, 0])) / 2048, 1 - (x_[1] + (x_[3] - x_[1]) * (.55 + .35 * q[:, 1])) / 2048], 1))); faces.append((F[m], U[m] + n0)); n0 += len(UV)
    if 'bare' in L: add(vis & (FISL == 0) & ~top & ~topR & ~chest & ~lg & ~np.isin(FJ[:, 0], (14, 15, 16)), 'chest')
    stub = beard_mask(V); head = Part('skin', Q, np.concatenate([f[0] for f in faces]), np.concatenate([f[1] for f in faces]), np.concatenate(uvs), W26, 'skin_' + c['skin']); head.v = (stub[head.src] * 255).astype(np.uint8); parts.append(head)
    m = vis & top & (SIDE > 0); uvs, faces, n0 = [], [], 0; add(m & (FISL == 3), 'hand'); add(m & (FISL == 0), 'arm'); w = W26.copy(); arm = Part('arm', Q, np.concatenate([f[0] for f in faces]), np.concatenate([f[1] for f in faces]), np.concatenate(uvs), w, 'skin_' + c['skin'])
    W1 = fine()[arm.src]; fb = np.zeros((len(arm.src), 1 + len(FING)), np.float32)
    for i, n in enumerate(FING): fb[:, i + 1] = W1[:, BN[n + '.L']]
    fb[:, 0] = np.maximum(0, 1 - fb[:, 1:].sum(1)); arm.fing = fb; jj = np.array([app(st.X[7], st.J(n + '.L')) for n in FING] + [app(st.X[7], (V[np.array(BM['joints'][f'finger{k}-3.L____tail'])].mean(0) - [0, st.lo, 0]) / 10) for k in range(1, 6)]); parts.append(arm)
    for o, *f in L['wear']:
        P, p = fit(V, f'proxies/outfit_{o}.pack'); keep = None
        if f:
            g = pieces(p['F'], len(P)); k_ = np.zeros(len(p['F']), bool); k_[g[f[0]]] = True; keep = lambda p, P, k_=k_: k_
        pt, p = prox(st, V, f'proxies/outfit_{o}.pack', 'cloth', 'c_' + o, 'n_' + o, keep, pan=panels(p)); tuck(pt, Q) if L.get('boots') else None; parts.append(pt)
    if L.get('shoes'):
        P, p = fit(V, f"proxies/shoes_{L['shoes']}.pack"); g = pieces(p['F'], len(P)); sock = np.zeros(len(p['F']), bool)
        for v in g: sock[v] = (P[np.unique(p['F'][v]), 1].max() - V[:NB, 1].min()) / 10 > .15
        pan = np.zeros(len(p['uv'])); pan[np.unique(p['U'][sock])] = 1; pt, p = prox(st, V, f"proxies/shoes_{L['shoes']}.pack", 'shoe', 'c_' + L['shoes'], 'n_' + L['shoes'], (lambda p, P: ~sock) if not L.get('socks') else None, pan=pan); parts.append(pt)
    if L.get('hair'): pt, p = prox(st, V, f"proxies/hair_{L['hair']}.pack", 'hair', 'h_' + L['hair']); parts.append(pt)
    parts += [eyeball(st, V)] + ([fuzz(st, V, L.get('brow', '001'), L.get('lash', 1))] if L.get('brow', '001') else []) + [teeth(st, V)]
    P, p = fit(V, 'proxies/tongue_tongue01.pack'); W = np.zeros((len(P), NJ)); W[:, 19] = 1; F_, U_ = fixwind(P, p['F'].copy(), p['U'].copy()); parts.append(Part('tongue', st(P, np.eye(NJ)[np.full(len(P), 4)]), F_, U_, p['uv'], W))
    ao(parts); H = Q[:NB]; hd = H[W26[:NB, 4] > .5]
    jw = W26[:NB, 19] > .78; e = st.eye; at = lambda y, s=1: hd[np.abs(hd[:, 1] - y) < .012]; band = at(e[1] + .055)
    meta = dict(eye=e.round(5).tolist(), jaw=st.jaw.round(5).tolist(), top=float(H[:, 1].max().round(4)), brow=[float(np.abs(band[:, 0]).max().round(4)), float(band[:, 2].max().round(4)), float(band[:, 2].min().round(4))], f=float(np.round(st.f, 4)), chin=float(H[jw & (np.abs(H[:, 0]) < .012) & (H[:, 2] > e[2] - .012)][:, 1].min().round(4)), mouth=float(H[jw & (np.abs(H[:, 0]) < .007) & (H[:, 2] > e[2] + .004)][:, 1].max().round(4)))
    return id, parts, jj, meta, dict(st=st, V=V)
def tuck(p, Q):
    """trousers into boots: below the calf the cloth lies against the leg, and above it there is the slack that was pushed up"""
    P = p.P; W = p.W; ax = lambda y, s: np.stack([np.interp(y, [.085, .5], [.104, .1]) * s, np.interp(y, [.085, .5], [-.012, .01])], 1)
    for s, B in ((1, (11, 12, 13)), (-1, (14, 15, 16))):
        m = (P[:, 1] < .40) & (W[:, B].sum(1) > .5); q = (Q[:, 1] < .42) & (W26[:, B].sum(1) > .5) & (np.arange(len(Q)) < NB); c = ax(P[:, 1], s); d = np.stack([P[:, 0], P[:, 2]], 1) - c; r = np.hypot(d[:, 0], d[:, 1]); a = np.arctan2(d[:, 0], d[:, 1])
        cq = ax(Q[q, 1], s); dq = np.stack([Q[q, 0], Q[q, 2]], 1) - cq; rq = np.hypot(dq[:, 0], dq[:, 1]); aq = np.arctan2(dq[:, 0], dq[:, 1]); yq = Q[q, 1]
        for i in np.nonzero(m)[0]:
            da = np.abs((aq - a[i] + np.pi) % (2 * np.pi) - np.pi); k = (da < .35) & (np.abs(yq - max(.12, P[i, 1])) < .03); leg = np.median(rq[k]) if k.any() else r[i]; y = P[i, 1]; t = np.clip((y - .245) / .085, 0, 1); t = t * t * (3 - 2 * t); slack = .014 * np.exp(-((y - .325) / .035) ** 2) * (1 + .5 * np.sin(a[i] * 5 + y * 60)); R = min(r[i], leg + .005) * (1 - t) + r[i] * t + slack; P[i, [0, 2]] = c[i] + d[i] / max(1e-6, r[i]) * R
def beard_mask(V):
    """0..1 per body point: where a beard grows.  u is out from the middle, t is up from the mouth; the eyes are at t = 1"""
    e = jt(V, 'eye.L'); f = (np.abs(V[:NB, 0]) < .07) & (V[:NB, 2] > e[2] + .04) & (W26[:NB, 19] > .78); mo = V[:NB][f, 1].max(); h = e[1] - mo
    u, t, z = np.abs(V[:, 0]) / h, (V[:, 1] - mo) / h, (V[:, 2] - e[2]) / ((V[:NB, 1].max() - e[1]) / 1.24); sm = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
    line = -.03 + 1.05 * sm(.48, 1.18, u) ** 1.15                          # the upper edge climbs from the corner of the mouth to the ear
    m = sm(line + .08, line - .07, t) * sm(-1.32, -1.04, t) * sm(-1.05, -.72, z); lip = np.exp(-((u / .40) ** 4 + ((t + .015) / .115) ** 4))
    must = np.exp(-((u / .46) ** 6 + ((t - .175 + .19 * sm(.12, .46, u)) / .088) ** 4)); m = np.maximum(m * (1 - lip), must * .97 * (1 - .8 * lip * sm(.10, .04, t))); m *= 1 - .5 * np.exp(-((u - .27) / .10) ** 2 - ((t + .20) / .07) ** 2)
    return np.clip(m * (W26[:, 3] + W26[:, 4] + W26[:, 19]), 0, 1)
def ao(parts, nd=56, px=.0045):
    """how much of the sky each point can see, by looking at the whole person from many sides"""
    P = np.concatenate([p.P for p in parts]); T_ = []; o = 0
    for p in parts: T_.append((p.T + o, p.kind == 'hair')); o += len(p.P)
    N = np.zeros_like(P); o = 0
    for p in parts: N[o:o + len(p.P)] = normals(p.P, p.T); o += len(p.P)
    A_ = np.concatenate([t for t, h in T_]); i = np.arange(nd) + .5; ph = np.arccos(1 - 2 * i / nd); th = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); num = np.zeros(len(P)); den = np.zeros(len(P)) + 1e-6; w_ = 700
    for d in D:
        w = np.maximum(0, N @ d) * (.72 + .28 * d[1]); a = nz(np.cross(d, [0, 1, .01])); b = np.cross(a, d); u = np.stack([P @ a, P @ b], 1); u -= u.min(0) - px * 3; x = u / px; z = P @ d; t = x[A_]; e = np.linalg.norm(t - np.roll(t, 1, 1), axis=2).max(1); n = np.minimum(24, np.ceil(e * 1.1) + 1).astype(int); pid, pz = [], []
        for m in np.unique(n):
            I = A_[n == m]; q = [(i_, j_, m - i_ - j_) for i_ in range(m + 1) for j_ in range(m + 1 - i_)]; B = np.array(q) / m; xy = np.einsum('kc,tcd->tkd', B, x[I]).reshape(-1, 2).astype(int); pid.append(xy[:, 1] * w_ + xy[:, 0]); pz.append((z[I] @ B.T).reshape(-1))
        pid, pz = np.concatenate(pid), np.concatenate(pz); k = np.argsort(pz, kind='stable'); buf = np.full(w_ * w_, -9.); buf[pid[k]] = pz[k]; xi = x.astype(int); v = np.zeros(len(P))
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): v += z + .010 > buf[(xi[:, 1] + dy) * w_ + xi[:, 0] + dx]
        num += w * v / 5; den += w
    s = num / den; o = 0
    for p in parts:
        q = s[o:o + len(p.P)].copy(); o += len(p.P); c = np.bincount(p.T.reshape(-1), minlength=len(q)).clip(1)
        for _ in range(2): f = q[p.T].mean(1); q = .4 * q + .6 * np.bincount(p.T.reshape(-1), np.repeat(f, 3), len(q)) / c
        p.ao = q
def d16(a, ax=0): a = np.diff(a.astype(np.int64), axis=0, prepend=np.zeros((1,) + a.shape[1:], np.int64)); a = ((a + 32768) % 65536).astype(np.uint16) ^ 32768; z = ((a.astype(np.int32) << 1) ^ -(a.astype(np.int32) >> 15)) & 65535; b = np.moveaxis(z, 0, -1).reshape(-1); return np.concatenate([(b & 255).astype(np.uint8), (b >> 8).astype(np.uint8)]).tobytes()
def d8(a): return np.moveaxis(np.asarray(a, np.uint8), 0, -1).tobytes()
def four(W):
    k = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, k, 1); w = w / w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); k = np.where(q > 0, k, 0); return k.astype(np.uint8), q.astype(np.uint8)
Q16 = lambda P: np.round((P - [0, .9, 0]) * 24000).astype(np.int64)
def topo(p):
    n, m, t = len(p.P), len(p.vi), len(p.tri); k, w = four(p.W); bl = [d16(p.vi), d16(np.round(np.clip(p.uv, 0, 1) * 65535)), d16(p.tri.reshape(-1)), d8(k), d8(w), d8(p.pan[:, None])]; hd = dict(n=n, m=m, t=t)
    if hasattr(p, 'fing'): a, b = four(p.fing); bl += [d8(a), d8(b)]; hd['fing'] = 1
    if hasattr(p, 'v'): bl.append(d8(p.v[:, None])); hd['v'] = 1
    return pack(hd, bl)
def pack(h, bl): j = json.dumps(h, separators=(',', ':')).encode(); return gzip.compress(struct.pack('<I', len(j)) + j + b''.join(bl), 9, mtime=0)
def write(id, parts, jj, meta, _=None):
    hd = dict(meta, parts=[], jj=np.round(jj, 5).reshape(-1).tolist()); bl = []; tp = {}
    for p in parts:
        t = topo(p); h = 't_' + hashlib.sha1(t).hexdigest()[:8]; tp[h] = t; hd['parts'].append(dict(k=p.kind, t=h, x=p.tex, n=p.nrm if p.nrm and os.path.exists(os.path.join(OUT, p.nrm + '.webp')) else '')); bl += [d16(Q16(p.P)), d8(np.clip(np.round(p.ao * 255), 0, 255)[:, None])]
    return 'p_' + id, pack(hd, bl), tp
def one(id):
    r = build(id); n, b, tp = write(*r); open(os.path.join(OUT, n + '.mesh'), 'wb').write(b)
    for k, v in tp.items(): open(os.path.join(OUT, k + '.mesh'), 'wb').write(v)
    return id, len(b), {p.kind + ':' + p.tex: (len(p.P), len(p.tri)) for p in r[1]}, list(tp)
def tex_jobs():
    J = []; done = set(); BIG = {'male_casualsuit01', 'male_casualsuit05'}
    for id, L in LOOKS.items():
        J.append(('skin', CAST[L['who']]['skin'])); J += [('cloth', o[0], 2048 if o[0] in BIG else 1536) for o in L['wear']]
        if L.get('shoes'): J.append(('shoe', L['shoes']))
        if L.get('hair'): J.append(('hair', L['hair']))
    return sorted(set(J)) + [('brow',), ('eye',)]
def tex_one(a):
    k, f = a[0], lambda n: os.path.join(OUT, n + '.webp')
    if k == 'skin': webp(skin_sheet(a[1]), f('skin_' + a[1]), 88)
    if k == 'cloth':
        d, n = cloth(a[1], a[2]); webp(d, f('c_' + a[1]), 82)
        if n: webp(n, f('n_' + a[1]), 86)
    if k == 'shoe':
        d, n = cloth(a[1], 768, 'shoes'); webp(d, f('c_' + a[1]), 80)
        if n: webp(n, f('n_' + a[1]), 84)
    if k == 'hair': webp(hair_sheet(a[1]), f('h_' + a[1]), 78, alpha_quality=72)
    if k == 'brow':
        o = Image.new('RGBA', (2048, 1024), (255, 255, 255, 0))
        for i, n in enumerate(BROW):
            im = Image.open(TX + (f'eyelashes_eyelashes0{n[1]}.png' if n[0] == 'L' else f'eyebrows_eyebrow{n}.png')).convert('RGBA'); al = im.split()[3]; w = Image.new('RGBA', im.size, (255, 255, 255, 255)); w.putalpha(al); o.paste(w, ((i % 4) * 512, (i // 4) * 512))
        webp(o, f('brow'), 60, alpha_quality=80)
    if k == 'eye': im = Image.open(TX + 'eyes_grey.png').convert('RGB'); x, y, r = .2985 * 1024, (1 - .2945) * 1024, .28 * 1024; webp(im.crop((int(x - r), int(y - r), int(x + r), int(y + r))).resize((512, 512), Image.LANCZOS), f('eye'), 88)
    return a
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); a = sys.argv[1:]; ids = [x for x in a if x in LOOKS] or list(LOOKS)
    with ProcessPoolExecutor(4) as ex:
        if 'notex' not in a: list(ex.map(tex_one, tex_jobs()))
        for r in ex.map(one, ids): print(r[0], r[1] // 1024, 'KB', r[2] if len(ids) < 4 else sum(v[1] for v in r[2].values()))
    use = set()                                      # shapes nobody uses any more
    for f in os.listdir(OUT):
        if f.startswith('p_'): b = gzip.open(os.path.join(OUT, f)).read(); use |= {p['t'] for p in json.loads(b[4:4 + struct.unpack('<I', b[:4])[0]])['parts']}
    for f in os.listdir(OUT):
        if f.startswith('t_') and os.path.splitext(f)[0] not in use: os.remove(os.path.join(OUT, f))
    n = {}
    for f in os.listdir(OUT): k = f.split('_')[0] if '_' in f else f; n[k] = n.get(k, 0) + os.path.getsize(os.path.join(OUT, f))
    print({k: v // 1024 for k, v in n.items()}, 'total', sum(n.values()) // 1024, 'KB')
