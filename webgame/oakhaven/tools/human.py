"""People from numbers.  Reads the CC0 MakeHuman-derived packs (npm: ara3d-data), shapes a body, fits clothes to it,
   and re-stands it on the game's own skeleton.  All code here is this project's; only the base data comes from the packs."""
import gzip, json, struct, os
import numpy as np
A = os.environ.get('ARA3D') or exit('Set ARA3D to the assets folder of the npm package ara3d-data 1.4.0 (see assets/CREDITS.md)')
_T = {'Float32Array': '<f4', 'Uint32Array': '<u4', 'Uint16Array': '<u2', 'Int16Array': '<i2', 'Uint8Array': 'u1'}
def load(f):
    d = open(os.path.join(A, f), 'rb').read()
    if d[:2] == b'\x1f\x8b': d = gzip.decompress(d)
    n = struct.unpack('<I', d[4:8])[0]; j = json.loads(d[8:8 + n]); o = d[8 + n:]
    return j['meta'], {a['name']: np.frombuffer(o, _T[a['type']], a['length'], a['offset']) for a in j['arrays']}
def _targets():
    m, a = load('targets.pack'); n = len(a['xlo']); r = {}
    ix = np.zeros(n, np.int64)
    for k in 'xyz':
        v = a[k + 'lo'].astype(np.int32) | a[k + 'hi'].astype(np.int32) << 8; out = np.zeros(n, np.int32)
        for s, c, q in m['targets'].values(): out[s:s + c] = np.cumsum(v[s:s + c])
        r[k] = (out + 32768) % 65536 - 32768
    for s, c, q in m['targets'].values(): ix[s:s + c] = np.cumsum(a['idx'][s:s + c].astype(np.int64))
    return m['targets'], ix, np.stack([r['x'], r['y'], r['z']], 1)
BM, BA = load('base.pack'); TG, TI, TD = _targets()
P0 = BA['positions'].reshape(-1, 3).astype(np.float64); FV = BA['faceVerts'].reshape(-1, 4).astype(np.int64); FU = BA['faceUVs'].reshape(-1, 4).astype(np.int64); UV = BA['uvs'].reshape(-1, 2)
NB = 13380                                             # the body proper; what follows is scaffolding for clothes
CAT = json.load(open(os.path.join(A, 'catalog.json')))
def macro(o):
    g, age, mu, we, he, pr, cup, fi = (o.get(k, .5) for k in ('g', 'age', 'muscle', 'weight', 'height', 'prop', 'cup', 'firm'))
    r = np.array(o.get('race', (0, 0, 1)), float); r /= r.sum(); race = dict(zip(('african', 'asian', 'caucasian'), r)); G = {'male': g, 'female': 1 - g}; AG = {'child': 1.} if o.get('child') else {'old': age * 2 - 1, 'young': 2 - age * 2}
    t = lambda v, n: dict(zip([p + n for p in ('min', 'average', 'max')], (max(0, 1 - 2 * v), 1 - abs(2 * v - 1), max(0, 2 * v - 1))))
    M, W, H, C, F = t(mu, 'muscle'), t(we, 'weight'), t(he, 'height'), t(cup, 'cup'), t(fi, 'firmness'); PR = {'uncommonproportions': max(0, 1 - 2 * pr), 'idealproportions': max(0, 2 * pr - 1)}; out = {}
    for gn, gv in G.items():
        for an, av in AG.items():
            for rn, rv in race.items(): out[f'macrodetails/{rn}-{gn}-{an}'] = rv * gv * av
            for mn, mv in M.items():
                for wn, wv in W.items():
                    k = gv * av * mv * wv; b = f'{gn}-{an}-{mn}-{wn}'; out['macrodetails/universal-' + b] = k
                    for hn, hv in H.items(): out[f'macrodetails/height/{b}-{hn}'] = k * hv
                    for pn, pv in PR.items(): out[f'macrodetails/proportions/{b}-{pn}'] = k * pv
                    if gn == 'female' and an != 'child':
                        for cn, cv in C.items():
                            for fn, fv in F.items(): out[f'breast/{b}-{cn}-{fn}'] = k * cv * fv
    return {k: v for k, v in out.items() if v > 1e-4}
def body(o, t={}):
    V = P0.copy(); sh = {}
    for k, w in t.items():
        for s in (('l', 'r') if '*' in k else ('',)):
            n = k.replace('*', s); assert n in TG, n; sh[n] = w
    for k, w in {**macro(o), **sh}.items():
        if k in TG: s, c, q = TG[k]; V[TI[s:s + c]] += TD[s:s + c] * (q * w)      # shapes with no change are simply absent
    return V
_px = {}
def proxy(f):
    if f not in _px:
        m, a = load(f); n = a['faceSizes']; F, U, o = [], [], 0
        if (n == 4).all(): F, U = a['faceVerts'].reshape(-1, 4), a['faceUVs'].reshape(-1, 4)
        else:
            for c in map(int, n):
                v, u = [[int(x) for x in a[k][o:o + c]] for k in ('faceVerts', 'faceUVs')]; o += c
                for i in ([0] if c < 5 else range(0)): F.append(v + v[2:3] * (4 - c)); U.append(u + u[2:3] * (4 - c))
                if c > 4:
                    for i in range(1, c - 1): F.append([v[0], v[i], v[i + 1], v[i + 1]]); U.append([u[0], u[i], u[i + 1], u[i + 1]])
        _px[f] = dict(m=m, r=a['refs'].reshape(-1, 3).astype(np.int64), w=a['weights'].reshape(-1, 3).astype(float), d=a['offsets'].reshape(-1, 3).astype(float), F=np.array(F, np.int64), U=np.array(U, np.int64), uv=a['uvs'].reshape(-1, 2), dele=a['deleteVerts'].astype(np.int64))
    return _px[f]
def fit(V, f):
    p = proxy(f); d = p['d'].copy(); S = p['m'].get('scale') or [None] * 3
    for k in range(3):
        if S[k]: d[:, k] *= abs(V[int(S[k][0]), k] - V[int(S[k][1]), k]) / S[k][2]
    return (V[p['r']] * p['w'][:, :, None]).sum(1) + d, p
# ---------------------------------------------------------------- the skeleton
REST = np.array([[0, .94, 0], [0, 1.06, 0], [0, 1.25, 0], [0, 1.49, -.012], [0, 1.575, .002], [.185, 1.425, 0], [.222, 1.155, -.008], [.24, .91, .012], [-.185, 1.425, 0], [-.222, 1.155, -.008], [-.24, .91, .012], [.092, .91, 0], [.1, .5, .01], [.104, .085, -.012], [-.092, .91, 0], [-.1, .5, .01], [-.104, .085, -.012]])
PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15]
NJ = 26            # 17/18 half shoulders, 19 jaw, 20 upper lids, 21 lower lids, 22/23 eyes, 24/25 forearm twist
nz = lambda v: np.asarray(v, float) / np.linalg.norm(v)
def rot2(a, b):    # shortest turn from a to b
    a, b = nz(a), nz(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def frame(z, x): z = nz(z); x = nz(np.asarray(x, float) - z * (np.asarray(x, float) @ z)); return np.stack([x, np.cross(z, x), z], 1)
def T(R=np.eye(3), t=(0, 0, 0)): M = np.eye(4); M[:3, :3] = R; M[:3, 3] = t; return M
app = lambda M, p: p @ M[:3, :3].T + M[:3, 3]
FLIP = np.diag([-1., 1, 1, 1])
# the standing pose the meshes are kept in: arms out at 45 degrees, elbows half bent.  Arm bones are given for the left; right is the mirror
UP, LO, AC = nz([.664, -.747, .025]), nz([.505, -.479, .717]), [-.60, .43, .67]
WRIST, KNUCK = .0322, .070                             # from the hand joint back to the wrist, and on to the middle knuckle
A5 = REST[5]; A6 = A5 + UP * np.linalg.norm(REST[6] - REST[5]); A7 = A6 + LO * np.linalg.norm(REST[7] - REST[6])
E5, E6 = nz(REST[6] - REST[5]), nz(REST[7] - REST[6])
R5 = rot2(UP, E5); R6 = rot2(R5 @ LO, E6) @ R5; R7 = frame(nz([.022, -.996, .078]), [0, .078, .997]) @ frame(LO, AC).T
BIND = {5: T(R5, REST[5] - R5 @ A5), 6: T(R6, REST[6] - R6 @ A6), 7: T(R7, REST[7] - R7 @ A7)}
for a, b in ((8, 5), (9, 6), (10, 7)): BIND[a] = FLIP @ BIND[b] @ FLIP
def _map():        # 163 fine bones to 26
    par = {b['name']: b['parent'] for b in BM['bones']}; out = []
    base = {'root': 0, 'spine05': 0, 'spine04': 1, 'spine03': 1, 'spine02': 2, 'spine01': 2, 'neck01': 3, 'neck02': 3, 'neck03': 3, 'head': 4, 'jaw': 19}
    side = {'pelvis': (0, 0), 'breast': (2, 2), 'clavicle': (2, 2), 'shoulder01': (17, 18), 'upperarm01': (5, 8), 'upperarm02': (5, 8), 'lowerarm01': (6, 9), 'lowerarm02': (24, 25), 'wrist': (7, 10), 'orbicularis03': (20, 20), 'orbicularis04': (21, 21), 'eye': (22, 23), 'upperleg01': (11, 14), 'upperleg02': (11, 14), 'lowerleg01': (12, 15), 'lowerleg02': (12, 15), 'foot': (13, 16)}
    for b in BM['bones']:
        n = b['name']
        while True:
            if n in base: j = base[n]; break
            s = n.rsplit('.', 1)
            if len(s) == 2 and s[0] in side: j = side[s[0]][s[1] == 'R']; break
            n = par[n]
        out.append(j)
    return np.array(out)
BMAP = _map(); BN = {b['name']: i for i, b in enumerate(BM['bones'])}
def _weights(cols, k):
    W = np.zeros((len(P0), k), np.float32); i = np.repeat(np.arange(len(P0)), np.diff(BA['wOff'].astype(np.int64))); np.add.at(W, (i, cols[BA['wBone']]), BA['wVal']); s = W.sum(1, keepdims=True); return W / np.where(s > 0, s, 1)
W26 = _weights(BMAP, NJ); W163 = None
def fine():        # weights by the original bones (hands need them)
    global W163
    if W163 is None: W163 = _weights(np.arange(len(BMAP)), len(BMAP))
    return W163
jt = lambda V, n: V[np.array(BM['joints'][n + '____head'])].mean(0)
def pwarp(xs, ys, x):   # smooth monotone curve through points
    xs, ys = np.array(xs), np.array(ys); h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros(len(xs)); m[0], m[-1] = d[0], d[-1]; m[1:-1] = 2 * d[:-1] * d[1:] / (d[:-1] + d[1:])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1); t = (x - xs[i]) / h[i]; y = (1 + 2 * t) * (1 - t) ** 2 * ys[i] + t * (1 - t) ** 2 * h[i] * m[i] + t * t * (3 - 2 * t) * ys[i + 1] + t * t * (t - 1) * h[i] * m[i + 1]
    return np.where(x < xs[0], ys[0] + (x - xs[0]) * d[0], np.where(x > xs[-1], ys[-1] + (x - xs[-1]) * d[-1], y))
class Stand:
    """re-stand a body (decimetres, its own proportions) on the game's skeleton, in metres.
       big = (how much further out the shoulders sit, width and depth of the trunk, thickness of the arms, size of the hands): for the giants"""
    def __init__(s, V, sole=0., hand=1., big=None):
        s.big = big; w, kx, kz, ka, kh = big or (0., 1., 1., 1., 1.); hand *= kh; A5, A6, A7 = (q + [w, 0, 0] for q in (globals()['A5'], globals()['A6'], globals()['A7']))
        lo = V[:NB, 1].min(); s.lo = lo; J = lambda n: (jt(V, n) - [0, lo, 0]) / 10; s.J = J
        sh, el, wr, kn = J('upperarm01.L'), J('lowerarm01.L'), J('wrist.L'), J('finger3-1.L'); hip, knee, ank = J('upperleg01.L'), J('lowerleg01.L'), J('foot.L'); nk = J('neck01'); s.f = f = 1.425 / sh[1]
        top = (V[:NB, 1].max() - lo) / 10
        s.yx = [0, ank[1] * f, knee[1] * f, hip[1] * f, (hip[1] * f + 1.425) / 2, 1.425, nk[1] * f, top * f]; s.yy = [0, .085, .5, .91, (.91 + 1.425) / 2, 1.425, nk[1] * f, top * f]
        s.zx = [hip[1] * f, 1.25, nk[1] * f]; s.zy = [REST[11][2] - hip[2] * f, REST[2][2] - J('spine01')[2] * f * 0 - .010, -.006 - nk[2] * f]
        def leg(a, b, ra, rb, th=1.):  # bone a->b to ra->rb, with its thickness kept
            R = rot2(b - a, rb - ra); k = np.linalg.norm(rb - ra) / (np.linalg.norm(b - a) * f); d = nz(rb - ra); L = np.eye(3) * th + (k - th) * np.outer(d, d); M = L @ R * f; return T(M, ra - M @ a)
        X = {11: leg(hip, knee, REST[11], REST[12]), 12: leg(knee, ank, REST[12], REST[13]), 13: T(np.eye(3) * f, REST[13] - ank * f)}; X[13][1, 3] = 0.; X[13][:3, :3] = np.diag([f, .085 / ank[1], f]) if abs(.085 / ank[1] / f - 1) < .25 else X[13][:3, :3]
        X[5] = leg(sh, el, A5, A6, ka); W_ = A7 - LO * WRIST; X[6] = leg(el, wr, A6, W_, ka); X[24] = X[6]
        k = (WRIST + KNUCK) / np.linalg.norm(kn - wr) * hand; ac = J('finger2-1.L') - J('finger5-1.L'); R = frame(LO, AC) @ frame(kn - wr, ac).T * k; X[7] = T(R, W_ - R @ wr); s.hs = k
        for a, b in ((14, 11), (15, 12), (16, 13), (8, 5), (9, 6), (10, 7), (25, 24)): X[a] = FLIP @ X[b] @ FLIP
        s.X = X; e = s.torso(np.array([J('eye.L')]))[0]; jw = s.torso(np.array([J('jaw')]))[0]; s.eye, s.jaw = e, jw
    def torso(s, p):
        q = p * s.f; y = pwarp(s.yx, s.yy, q[:, 1]); z = q[:, 2] + np.interp(q[:, 1], s.zx, s.zy); x = q[:, 0]
        if s.big: k = np.interp(y, [.85, 1.1, 1.25, 1.42, 1.50, 1.56], [.3, .5, 1, 1, .5, 0]); x = x * (1 + (s.big[1] - 1) * k); z = (z + .01) * (1 + (s.big[2] - 1) * k) - .01
        return np.stack([x, y, z], 1)
    def __call__(s, P, W):
        p = (P - [0, s.lo, 0]) / 10; t = s.torso(p); out = np.zeros_like(p); arm = list(s.X); w0 = 1 - W[:, arm].sum(1) - .5 * W[:, [17, 18]].sum(1); out += t * w0[:, None]
        for j in arm: out += app(s.X[j], p) * (W[:, j] + (.5 * W[:, {5: 17, 8: 18}[j]] if j in (5, 8) else 0))[:, None]
        return out
# ---------------------------------------------------------------- moving it (the game does exactly this)
def euler(x, y, z):    # turn about z, then x, then y
    c, s = np.cos, np.sin; X = np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]]); return Y @ X @ Z
def quat(R):
    t = np.trace(R)
    if t > 0: s = np.sqrt(t + 1) * 2; return np.array([(R[2, 1] - R[1, 2]) / s, (R[0, 2] - R[2, 0]) / s, (R[1, 0] - R[0, 1]) / s, s / 4])
    i = int(np.argmax(np.diag(R))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(1 + R[i, i] - R[j, j] - R[k, k]) * 2; q = np.zeros(4); q[i] = s / 4; q[j] = (R[j, i] + R[i, j]) / s; q[k] = (R[k, i] + R[i, k]) / s; q[3] = (R[k, j] - R[j, k]) / s; return q
def qmat(q): x, y, z, w = q / np.linalg.norm(q); return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def bones(ang, st, jaw=0, lid=0, look=(0, 0), root=(0, 0, 0)):
    W = []
    for j in range(17):
        R = T(euler(*ang.get(j, (0, 0, 0)))); p = PAR[j]; W.append(T(t=REST[0]) @ R if p < 0 else W[p] @ T(t=REST[j] - REST[p]) @ R)
    B = [W[j] @ T(t=-REST[j]) @ BIND.get(j, np.eye(4)) for j in range(17)] + [None] * 9
    for s, (c, a, h, piv) in enumerate(((2, 5, 17, A5), (2, 8, 18, A5 * [-1, 1, 1]))):
        q0, q1 = quat(B[c][:3, :3]), quat(B[a][:3, :3]); q1 = q1 if q0 @ q1 > 0 else -q1; R = qmat(q0 + q1); B[h] = T(R, app(B[c], piv) - R @ piv)
    for f, h, t, ax, piv in ((6, 7, 24, LO, A6), (9, 10, 25, LO * [-1, 1, 1], A6 * [-1, 1, 1])):
        q = quat(B[f][:3, :3].T @ B[h][:3, :3]); d = q[:3] @ ax; q = np.array([*(ax * d), q[3]]); q = q / max(1e-9, np.linalg.norm(q)); q = q if q[3] > 0 else -q; R = qmat(q + [0, 0, 0, 1]); B[t] = B[f] @ T(R, piv - R @ piv)
    about = lambda M, p, R: M @ T(R, np.asarray(p) - R @ np.asarray(p)); e = st.eye; B[19] = about(B[4], st.jaw, euler(jaw, 0, 0)); B[20] = about(B[4], e * [0, 1, 1], euler(lid, 0, 0)); B[21] = about(B[4], e * [0, 1, 1], euler(-lid * .22, 0, 0)); B[22] = about(B[4], e, euler(look[1], look[0], 0)); B[23] = about(B[4], e * [-1, 1, 1], euler(look[1], look[0], 0))
    return np.array(B)
def skin(P, W, B): M = np.einsum('vj,jab->vab', W, B[:, :3, :]); return np.einsum('vab,vb->va', M[:, :, :3], P) + M[:, :, 3]
