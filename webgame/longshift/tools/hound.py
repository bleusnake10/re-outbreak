"""Sculpts the lurcher, the dog of The Long Shift, into webgame/longshift/assets/d_lurcher.mesh.
     python3 tools/hound.py [preview.png]      needs numpy, scipy, scikit-image, fast-simplification, numba, pillow
   Nothing here comes from anybody else's model. Bones, muscle, hide and wax are put together out of rounded solids that melt into
   each other, measured off a lean sight-hound seventy-two centimetres at the shoulder, then cut down to what the game can draw.
   y is up, z is the way it is facing, x is its left. Metres."""
import sys, os, json, gzip, struct, time
import numpy as np, numba as nb
from scipy import sparse
from scipy.ndimage import map_coordinates
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'd_lurcher.mesh')
V = lambda *a: np.array(a, float)

# ---------------------------------------------------------------- the skeleton
ROOT, CHEST, PELV, NECK1, NECK2, HEAD, JAW, T1, T2, T3, FUL, FFL, FCL, FPL, FUR, FFR, FCR, FPR, HTL, HSL, HML, HPL, HTR, HSR, HMR, HPR = range(26)
PAR = [-1, 0, 0, 1, 3, 4, 5, 2, 7, 8, 1, 10, 11, 12, 1, 14, 15, 16, 2, 18, 19, 20, 2, 22, 23, 24]
mir = lambda p: V(-p[0], p[1], p[2])
Lf = [V(.080, .490, .285), V(.088, .388, .188), V(.082, .168, .206), V(.081, .050, .226)]      # shoulder, elbow, wrist, knuckles
Lh = [V(.060, .600, -.280), V(.083, .408, -.168), V(.075, .217, -.374), V(.075, .046, -.342)]  # hip, stifle, hock, knuckles
J = [V(0, .655, -.080), V(0, .660, .010), V(0, .665, -.230), V(0, .650, .255), V(0, .738, .365), V(0, .812, .452), V(0, .776, .498), V(0, .640, -.372), V(0, .540, -.452), V(0, .420, -.482)]
J += Lf + [mir(p) for p in Lf] + Lh + [mir(p) for p in Lh]
J = np.array(J)

# ---------------------------------------------------------------- noise
@nb.njit(cache=True, fastmath=True)
def h3(i, j, k):
    n = (i * 73856093) ^ (j * 19349663) ^ (k * 83492791); n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
@nb.njit(cache=True, fastmath=True)
def n3(x, y, z):
    i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z)); u, v, w = x - i, y - j, z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); s = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2): s += h3(i + a, j + b, k + c) * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return s
@nb.njit(cache=True, fastmath=True)
def sst(a, b, x): t = min(1., max(0., (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- solids: 0 rounded cone, 1 ellipsoid, 2 a tube with a profile
PR, TB = [], []; GROUP = [0]
def cone(a, b, r1, r2, k, bone, op=1): PR.append([0, op, k, bone, GROUP[0], *a, *b, r1, r2] + [0] * 9)
def ball(c, r, k, bone, R=None, op=1): R = np.eye(3) if R is None else R; PR.append([1, op, k, bone, GROUP[0], *c, *r, *R.reshape(-1)])
def tube(o, R, rows, k, bone, op=1):
    rows = np.array(rows, float); z = np.linspace(rows[0, 0], rows[-1, 0], 240); m = [z]
    for c in range(1, rows.shape[1]): m.append(pchip(rows[:, 0], rows[:, c], z))
    TB.append(np.stack(m, 1)); PR.append([2, op, k, bone, GROUP[0], *o, *R.reshape(-1), len(TB) - 1] + [0] * 2)
def pchip(x, y, q):
    from scipy.interpolate import PchipInterpolator; return PchipInterpolator(x, y)(q)
def rot(ax, a): c, s = np.cos(a), np.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax], float)
def chain(P, R, k, bone, B=None):
    GROUP[0] += 1
    for i in range(len(P) - 1): cone(P[i], P[i + 1], R[i], R[i + 1], k, B[i] if B else bone, 2)
def both(f):
    for s in (1, -1): f(s)
def S_(s, p): return V(p[0] * s, p[1], p[2])
side = lambda s, L, R: L if s > 0 else R

@nb.njit(cache=True, fastmath=True)
def prim(p, x, y, z, T):
    if p[0] == 0:
        ax, ay, az, bx, by, bz, r1, r2 = p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12]; X, Y, Z = bx - ax, by - ay, bz - az; l2 = X * X + Y * Y + Z * Z; rr = r1 - r2; a2 = l2 - rr * rr; il = 1. / l2; px, py, pz = x - ax, y - ay, z - az; Q = px * X + py * Y + pz * Z; z2 = Q - l2
        ex, ey, ez = px * l2 - X * Q, py * l2 - Y * Q, pz * l2 - Z * Q; x2 = ex * ex + ey * ey + ez * ez; y2 = Q * Q * l2; zz = z2 * z2 * l2; k = np.sign(rr) * rr * rr * x2
        if np.sign(z2) * a2 * zz > k: return np.sqrt(x2 + zz) * il - r2
        if np.sign(Q) * a2 * y2 < k: return np.sqrt(x2 + y2) * il - r1
        return (np.sqrt(x2 * a2 * il) + Q * rr) * il - r1
    if p[0] == 1:
        X, Y, Z = x - p[5], y - p[6], z - p[7]; u = p[11] * X + p[14] * Y + p[17] * Z; v = p[12] * X + p[15] * Y + p[18] * Z; w = p[13] * X + p[16] * Y + p[19] * Z
        a, b, c = u / p[8], v / p[9], w / p[10]; k0 = np.sqrt(a * a + b * b + c * c); a, b, c = a / p[8], b / p[9], c / p[10]; k1 = np.sqrt(a * a + b * b + c * c) + 1e-9; m = min(p[8], p[9], p[10]); return max(k0 * (k0 - 1) / k1, -m) if k0 > .05 else -m
    X, Y, Z = x - p[5], y - p[6], z - p[7]; u = p[8] * X + p[11] * Y + p[14] * Z; v = p[9] * X + p[12] * Y + p[15] * Z; w = p[10] * X + p[13] * Y + p[16] * Z
    R = T[int(p[17])]; n = R.shape[0]; zc = min(R[n - 1, 0], max(R[0, 0], w)); t = (zc - R[0, 0]) / (R[n - 1, 0] - R[0, 0]) * (n - 1); i = min(n - 2, int(t)); f = t - i
    yt = R[i, 1] * (1 - f) + R[i + 1, 1] * f; yb = R[i, 2] * (1 - f) + R[i + 1, 2] * f; hw = R[i, 3] * (1 - f) + R[i + 1, 3] * f; e = R[i, 4] * (1 - f) + R[i + 1, 4] * f; N = R[i, 5] * (1 - f) + R[i + 1, 5] * f
    a = max(1e-4, (yt - yb) * .5); yc = (yt + yb) * .5; ty = (v - yc) / a; b = max(1e-4, hw * (1 + e * min(1., max(-1., ty)))); A, B = abs(u / b) + 1e-6, abs(ty) + 1e-6; q = (A ** N + B ** N) ** (1 / N); g = q ** (1 - N); gx, gy = g * A ** (N - 1) / b, g * B ** (N - 1) / a; d = max((q - 1) / (np.sqrt(gx * gx + gy * gy) + 1e-6), -min(a, b)); dz = abs(w - zc)
    return np.sqrt(max(d, 0.) ** 2 + dz * dz) + min(d, 0.) if dz > 0 else d

# ---------------------------------------------------------------- the animal
def body():
    # trunk: deep and narrow in front, almost nothing behind the ribs.   z  top  bottom  half-width  egg  squareness
    I = np.eye(3)
    tube(V(0, 0, 0), I, [[-.405, .628, .572, .012, 0, 2], [-.385, .652, .552, .038, .05, 2.1], [-.33, .688, .545, .060, .10, 2.2], [-.26, .708, .556, .064, .10, 2.2], [-.18, .716, .552, .060, .04, 2.2], [-.11, .713, .508, .074, -.02, 2.2], [-.03, .708, .448, .092, -.06, 2.15], [.06, .712, .402, .098, -.05, 2.1], [.15, .722, .382, .092, -.10, 2.05], [.22, .708, .388, .080, -.12, 2.05], [.28, .676, .420, .062, -.10, 2.05], [.325, .628, .474, .036, 0, 2], [.345, .585, .525, .010, 0, 2]], .02, -1)
    for i in range(25): z = .235 - i * .0262; y = np.interp(z, [-.40, -.33, -.2, 0, .1, .15, .24], [.635, .680, .712, .704, .712, .722, .700]); ball(V(0, y + .001, z), V(.0085, .0095, .0098), .012, -1)
    both(lambda s: body_side(s))
    # neck: a crest of muscle above, a windpipe and two cords below
    chain([V(0, .652, .195), V(0, .705, .295), V(0, .757, .375), V(0, .812, .446)], [.064, .048, .0405, .0385], .06, 0, [NECK1, NECK1, NECK2])
    chain([V(0, .568, .278), V(0, .690, .392), V(0, .770, .468)], [.050, .034, .0285], .05, 0, [NECK1, NECK2])
    cone(V(0, .600, .318), V(0, .745, .452), .016, .013, .014, NECK2)
    for s in (1, -1): chain([V(.024 * s, .528, .318), V(.032 * s, .650, .392), V(.036 * s, .735, .436), V(.034 * s, .795, .462)], [.0125, .0105, .0085, .0050], .014, 0, [NECK1, NECK2, NECK2]); cone(V(.030 * s, .700, .235), V(.030 * s, .790, .400), .022, .016, .022, NECK1)
    # tail
    pts = [V(0, .640, -.372), V(0, .592, -.424), V(0, .530, -.458), V(0, .455, -.480), V(0, .375, -.484), V(0, .305, -.468), V(.006, .255, -.436)]; rr = [.0205, .0160, .0130, .0105, .0085, .0068, .0048]
    chain(pts, rr, .030, 0, [T1, T1, T2, T2, T3, T3])
    for i in range(1, 24): t = i / 24 * 6; a = min(5, int(t)); p = pts[a] + (pts[a + 1] - pts[a]) * (t - a); r = np.interp(t, range(7), rr); ball(p + V(0, 0, 0), V(r * 1.05, r * .5, r * 1.05), .004, T1 if t < 2 else T2 if t < 4 else T3)
def body_side(s):
    q = lambda *p: S_(s, p); U, F, C, P_ = side(s, (FUL, FFL, FCL, FPL), (FUR, FFR, FCR, FPR)); H, K, M, Q = side(s, (HTL, HSL, HML, HPL), (HTR, HSR, HMR, HPR)); rz = lambda a: rot('z', a * s)
    # shoulder blade under the skin, its ridge, and the muscle that hangs the leg on it
    ball(q(.058, .612, .195), V(.021, .100, .054), .034, CHEST, rz(.22) @ rot('x', -.42)); cone(q(.066, .692, .158), q(.086, .512, .268), .0085, .0080, .014, CHEST); ball(q(.055, .690, .15), V(.016, .020, .036), .02, CHEST)
    cone(q(.078, .500, .282), q(.088, .400, .200), .043, .029, .028, U); ball(q(.080, .490, .288), V(.0235, .0330, .0230), .034, U); cone(q(.072, .590, .130), q(.088, .425, .168), .038, .022, .030, U); cone(q(.084, .520, .170), q(.091, .405, .176), .024, .015, .012, U)
    cone(q(.026, .475, .312), q(.062, .440, .262), .0240, .0240, .040, CHEST)
    # foreleg
    chain([q(.088, .392, .190), q(.0875, .345, .197), q(.086, .290, .202), q(.084, .225, .205), q(.082, .172, .206)], [.0275, .0262, .0212, .0162, .0142], .016, F); cone(q(.089, .412, .160), q(.088, .372, .176), .0135, .0125, .010, F); cone(q(.093, .375, .205), q(.088, .265, .215), .0125, .0085, .010, F); cone(q(.080, .345, .176), q(.080, .200, .188), .0105, .0065, .012, F)
    ball(q(.082, .168, .207), V(.0172, .0210, .0178), .012, C); ball(q(.082, .150, .191), V(.0085, .0130, .0085), .012, C); cone(q(.082, .160, .208), q(.081, .070, .224), .0150, .0165, .010, C); ball(q(.081, .062, .222), V(.0205, .0190, .0190), .014, C); cone(q(.0665, .118, .206), q(.0660, .096, .214), .0065, .0055, .005, C); cone(q(.0655, .092, .216), q(.0650, .078, .225), .0036, .0012, .002, C)
    paw(q, .081, .226, P_, s); 
    # thigh
    cone(q(.054, .606, -.288), q(.076, .455, -.205), .064, .043, .035, H); cone(q(.052, .640, -.235), q(.080, .440, -.172), .036, .030, .035, H); chain([q(.038, .622, -.358), q(.055, .540, -.325), q(.070, .455, -.272), q(.078, .385, -.243)], [.036, .034, .0270, .0200], .034, H); ball(q(.066, .520, -.250), V(.034, .085, .060), .030, H, rz(-.12) @ rot('x', -.50)); ball(q(.052, .690, -.252), V(.017, .013, .020), .014, PELV); ball(q(.032, .642, -.386), V(.014, .015, .013), .012, PELV); ball(q(.072, .628, -.292), V(.014, .020, .020), .018, PELV)
    ball(q(.086, .412, -.158), V(.0225, .0265, .0225), .014, K); cone(q(.046, .550, -.165), q(.074, .440, -.162), .014, .012, .040, H); ball(q(.052, .515, -.170), V(.010, .050, .040), .030, H)
    # second thigh, tendon, hock
    chain([q(.084, .398, -.178), q(.081, .345, -.228), q(.078, .290, -.284), q(.075, .222, -.362)], [.0325, .0290, .0200, .0138], .020, K); chain([q(.083, .388, -.218), q(.080, .335, -.268), q(.077, .285, -.335), q(.075, .246, -.394)], [.0240, .0185, .0085, .0064], .016, K); ball(q(.0765, .262, -.345), V(.0062, .044, .018), .010, K, rot('x', .72)); cone(q(.094, .385, -.176), q(.082, .245, -.335), .0070, .0050, .010, K)
    ball(q(.075, .218, -.374), V(.0168, .0205, .0190), .012, M); cone(q(.075, .222, -.382), q(.075, .246, -.402), .0130, .0100, .008, M); cone(q(.075, .212, -.382), q(.075, .064, -.346), .0145, .0145, .008, M); cone(q(.083, .19, -.372), q(.081, .09, -.345), .006, .006, .006, M)
    paw(q, .075, -.342, Q, s)
def paw(q, x, z, bone, s):
    ball(q(x, .044, z + .010), V(.0265, .0190, .0290), .014, bone); ball(q(x, .0195, z + .016), V(.0190, .0165, .0180), .012, bone)
    for i, dx in enumerate((-.0245, -.0088, .0088, .0245)):
        L = .010 if i in (1, 2) else 0.; a, b, c = q(x + dx * .62, .049, z + .010), q(x + dx * .98, .046, z + .034 + L * .7), q(x + dx * 1.10, .0165, z + .054 + L)
        chain([a, b, c], [.0112, .0116, .0098], .008, bone); ball(q(x + dx * 1.06, .0090, z + .046 + L), V(.0080, .0075, .0105), .004, bone)
def claws():
    for x, z, b in ((.081, .226, (FPL, FPR)), (.075, -.342, (HPL, HPR))):
        for s in (1, -1):
            for i, dx in enumerate((-.0245, -.0088, .0088, .0245)):
                L = .010 if i in (1, 2) else 0.; B = b[0 if s > 0 else 1]; q = lambda *p: S_(s, p); cone(q(x + dx * 1.12, .0195, z + .060 + L), q(x + dx * 1.17, .0125, z + .0735 + L), .0043, .0030, .0015, B); cone(q(x + dx * 1.17, .0125, z + .0735 + L), q(x + dx * 1.19, .0025, z + .0815 + L), .0030, .0008, .0015, B)

# the head is made level, and then carried a little down
HP, HO = .30, V(0, .806, .500); HR = rot('x', HP)
hd = lambda *p: HO + HR @ V(*p)
JA = .33; JO = V(0, -.034, -.004); JR = rot('x', JA)          # how far the jaw hangs
jw = lambda *p: hd(*(JO + JR @ (V(*p) - JO)))
def head():
    ball(hd(0, .010, -.018), V(.0425, .0385, .0620), .012, HEAD, HR); cone(hd(0, .040, -.066), hd(0, .047, -.010), .0075, .0060, .012, HEAD); ball(hd(0, .022, -.068), V(.026, .024, .014), .012, HEAD, HR)
    tube(HO, HR, [[.010, .036, -.026, .035, .05, 2.3], [.035, .0335, -.0245, .0325, .05, 2.4], [.060, .0265, -.0235, .0290, 0, 2.5], [.090, .0215, -.0225, .0258, -.08, 2.5], [.130, .0185, -.0210, .0230, -.10, 2.5], [.165, .0172, -.0190, .0208, -.10, 2.4], [.188, .0155, -.0150, .0178, -.05, 2.2], [.200, .0125, -.0085, .0122, 0, 2.1]], .012, HEAD)
    ball(hd(0, .0095, .1990), V(.0142, .0118, .0108), .003, HEAD, HR); cone(hd(0, .0175, .070), hd(0, .0150, .180), .0070, .0060, .012, HEAD)
    for s in (1, -1):
        q = lambda *p: hd(p[0] * s, p[1], p[2]); cone(q(.036, -.006, -.034), q(.0485, -.007, .006), .0080, .0090, .010, HEAD); cone(q(.0485, -.007, .006), q(.0260, -.004, .078), .0090, .0060, .016, HEAD); ball(q(.0400, -.026, .004), V(.0125, .0290, .0270), .012, HEAD, HR @ rot('y', .12 * s)); cone(q(.0175, .030, .022), q(.0315, .0185, .040), .0080, .0065, .016, HEAD)
        ball(q(.029, .034, -.030), V(.015, .017, .036), .014, HEAD, HR); ball(q(.0350, .010, .042), V(.0105, .0105, .0130), .006, HEAD, HR, op=-1)
        cone(q(.0245, -.0150, .062), q(.0180, -.0130, .172), .0066, .0062, .006, HEAD)   # lip, drawn back off the teeth
        ball(q(.0064, .0065, .2080), V(.0037, .0036, .0062), .0015, HEAD, HR, op=-1); cone(q(.0102, .0055, .2050), q(.0126, .0065, .196), .0021, .0012, .0015, HEAD, op=-1)
        ear(q, s)
    # lower jaw, hanging
    for s in (1, -1):
        q = lambda *p: jw(p[0] * s, p[1], p[2]); chain([q(.0360, -.030, .000), q(.0275, -.0455, .056), q(.0200, -.0440, .110), q(.0125, -.0410, .160)], [.0110, .0098, .0086, .0080], .010, JAW); chain([q(.0300, -.050, .012), q(.0245, -.0560, .056), q(.0165, -.0520, .110), q(.0090, -.0460, .160)], [.0095, .0080, .0070, .0068], .008, JAW)
        # the web of skin in the corner of the mouth
        cone(hd(.0340 * s, -.022, .026), jw(.0305 * s, -.038, .030), .0050, .0050, .014, JAW); a, b = hd(.0310 * s, -.022, .046), jw(.0285 * s, -.040, .042); n = np.cross(b - a, V(0, 0, 1)); n /= np.linalg.norm(n); d = (b - a) / np.linalg.norm(b - a); ball((a + b) / 2, V(.0022, np.linalg.norm(b - a) * .66, .0150), .010, JAW, np.stack([n, d, np.cross(n, d)], 1))
    cone(jw(0, -.0430, .148), jw(0, -.0405, .173), .0125, .0102, .008, JAW); ball(jw(0, -.0525, .070), V(.022, .0060, .075), .010, JAW, HR @ JR); ball(jw(0, -.050, .010), V(.024, .012, .030), .014, JAW, HR @ JR)
def ear(q, s):
    # folded back like a rose, and one of them has been in a fight
    if s > 0: P = [(q(.034, .038, -.036), .0125, .0060), (q(.047, .046, -.062), .0150, .0042), (q(.056, .038, -.090), .0130, .0032), (q(.060, .020, -.112), .0070, .0024)]
    else: P = [(q(.034, .038, -.036), .0125, .0060), (q(.046, .047, -.058), .0145, .0042), (q(.052, .043, -.074), .0085, .0032)]
    for (a, w, t), (b, w2, t2) in zip(P, P[1:]):
        d = (b - a) / np.linalg.norm(b - a); up = np.cross(d, V(s, .25, 0)); up /= np.linalg.norm(up); o = np.cross(up, d); m = (a + b) / 2; ball(m, V((t + t2) * .58, (w + w2) * .54, np.linalg.norm(b - a) * .72), .008, HEAD, np.stack([o, up, d], 1))
def teeth():
    up = [(.0030, .1925, .0085, .0022), (.0080, .1900, .0095, .0026), (.0128, .1840, .0125, .0032), (.0180, .1690, .0290, .0056)]; lo = [(.0026, .1775, .0080, .0020), (.0066, .1755, .0090, .0024), (.0104, .1710, .0100, .0028), (.0138, .1610, .0255, .0052)]
    for s in (1, -1):
        for x, z, h, r in up: fang(hd, x * s, -.0140, z, -h, r, HEAD)
        for i in range(6): z = .150 - i * .0165; x = np.interp(z, [.06, .165], [.0235, .0180]); h, w = [.0100, .0120, .0140, .0195, .0150, .0110][i], [.0050, .0060, .0070, .0092, .0076, .0062][i]; tooth(hd, x * s, -.0165, z, -h, w, HEAD, s)
        for x, z, h, r in lo: fang(jw, x * s, -.0370, z, h, r, JAW)
        for i in range(6): z = .141 - i * .0155; x = np.interp(z, [.05, .15], [.0262, .0140]); y = np.interp(z, [.05, .15], [-.0410, -.0370]); h, w = [.0090, .0105, .0120, .0150, .0150, .0100][i], [.0048, .0056, .0064, .0074, .0078, .0058][i]; tooth(jw, x * s, y, z, h, w, JAW, s)
def fang(f, x, y, z, h, r, bone):
    a = abs(h); P = [f(x * (1 + .07 * np.sin(t * 2.6)), y + h * t, z + a * (.30 * t - .42 * t * t)) for t in np.linspace(0, 1, 7)]; R = [r * (1 - t) ** .72 + .0005 for t in np.linspace(0, 1, 7)]
    for i in range(6): cone(P[i], P[i + 1], R[i], R[i + 1], .0006, bone)
def tooth(f, x, y, z, h, w, bone, s):
    # a blade with one tall point and a small one each side
    a = f(x, y, z); cone(a, f(x, y + h, z - w * .10), w * .46, .0006, .0012, bone)
    for k in (-1, 1): cone(f(x, y, z + k * w * .62), f(x, y + h * .52, z + k * w * .72), w * .34, .0006, .0012, bone)
def tongue():
    P = [(jw(0, -.036, .030), .017, .007), (jw(.002, -.0290, .080), .0175, .0060), (jw(.008, -.0265, .125), .0165, .0048), (jw(.0185, -.0315, .150), .0155, .0042), (jw(.0275, -.052, .158), .0145, .0040), (jw(.0310, -.078, .152), .0105, .0034)]
    N = [V(0, 1, 0), V(.05, 1, 0), V(.35, .9, .1), V(.8, .55, .25), V(1, .1, .25), V(1, 0, .2)]
    for (a, w, t), (b, w2, t2), n in zip(P, P[1:], N): d = (b - a) / np.linalg.norm(b - a); n = HR @ JR @ n; o = np.cross(n, d); o /= np.linalg.norm(o); n = np.cross(d, o); ball((a + b) / 2, V((w + w2) * .5, (t + t2) * .55, np.linalg.norm(b - a) * .70), .008, JAW, np.stack([o, n, d], 1))

# ---------------------------------------------------------------- putting it together
@nb.njit(cache=True, fastmath=True)
def smin(a, b, k): h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25
@nb.njit(cache=True, fastmath=True)
def mix_(pr, T, idx, m, x, y, z):
    d = 1e3; t = 1e3; g = -1.; kk = .01
    for q in range(m):
        p = pr[idx[q]]; e = prim(p, x, y, z, T)
        if g >= 0 and (p[1] < 2 or p[4] != g): d = smin(d, t, kk); t = 1e3; g = -1.
        if p[1] == 2: t = min(t, e) if t > 999 else smin(t, e, .003); g = p[4]; kk = p[2]
        elif p[1] > 0: d = smin(d, e, p[2])
        else: d = -smin(-d, e, p[2])
    return smin(d, t, kk) if g >= 0 else d
@nb.njit(parallel=True, cache=True, fastmath=True)
def at(pr, T, P):
    n = len(P); o = np.empty(n); idx = np.arange(len(pr))
    for i in nb.prange(n): o[i] = mix_(pr, T, idx, len(pr), P[i, 0], P[i, 1], P[i, 2])
    return o
@nb.njit(parallel=True, cache=True, fastmath=True)
def grid(pr, T, lo, n, h, B=12):
    G = np.full((n[0], n[1], n[2]), np.float32(.05), np.float32); nb_ = ((n[0] + B - 1) // B, (n[1] + B - 1) // B, (n[2] + B - 1) // B); R = h * B * .87; tot = nb_[0] * nb_[1] * nb_[2]
    for t in nb.prange(tot):
        a, b, c = t // (nb_[1] * nb_[2]), t // nb_[2] % nb_[1], t % nb_[2]; x, y, z = lo[0] + (a + .5) * B * h, lo[1] + (b + .5) * B * h, lo[2] + (c + .5) * B * h; D = np.empty(len(pr)); mn = 1e3
        for i in range(len(pr)):
            D[i] = prim(pr[i], x, y, z, T)
            if pr[i, 1] > 0: mn = min(mn, D[i])
        if mn > R * 1.4 + .05: continue
        idx = np.empty(len(pr), np.int64); m = 0
        for i in range(len(pr)):
            if D[i] - R * 1.25 < mn + R * 1.25 + pr[i, 2] + .012: idx[m] = i; m += 1
        for i in range(a * B, min(n[0], a * B + B)):
            for j in range(b * B, min(n[1], b * B + B)):
                for k in range(c * B, min(n[2], c * B + B)): G[i, j, k] = min(np.float32(.05), np.float32(mix_(pr, T, idx, m, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h)))
    return G
def take(f, *a):
    global PR, TB
    PR, TB = [], []; GROUP[0] = 0; f(*a); T = nb.typed.List(); [T.append(t) for t in TB]
    if not TB: T.append(np.zeros((2, 6)))
    w = max(len(p) for p in PR); return np.array([p + [0] * (w - len(p)) for p in PR], float), T

# ---------------------------------------------------------------- what has happened to it
HRT = HR.T.copy(); HOF = HO.copy(); EYE_ = hd(.0345, .0125, .0425)
FL = np.array([.088, .562, .012]); FR = np.array([.032, .058, .070])          # the hole in its left side
@nb.njit(cache=True, fastmath=True)
def ell(x, y, z, c, r): a, b, e = (x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]; k0 = np.sqrt(a * a + b * b + e * e) + 1e-9; k1 = np.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (e / r[2]) ** 2) + 1e-9; return k0 * (k0 - 1) / k1
W2, R2 = np.array([-.104, .470, -.232]), np.array([.024, .046, .036]); W3, R3 = np.array([-.052, .690, .330]), np.array([.020, .046, .024]); W4, R4 = np.array([.100, .455, .225]), np.array([.016, .040, .020])
@nb.njit(cache=True, fastmath=True)
def wound(x, y, z):
    n = (n3(x * 70 + 5, y * 70, z * 70) - .5) * .016 + (n3(x * 190, y * 190 + 3, z * 190) - .5) * .006
    return min(min(ell(x, y, z, FL, FR), ell(x, y, z, W2, R2)), min(ell(x, y, z, W3, R3), ell(x, y, z, W4, R4))) + n
@nb.njit(cache=True, fastmath=True)
def under(x, y, z):
    # ribs and small muscle, seen through the hide
    side = sst(.030, .060, abs(x)); a = sst(-.135, -.095, z) * sst(.135, .090, z + max(0., .47 - y) * .6) * sst(.425, .465, y) * sst(.690, .655, y) * side; ph = (z + .50 * (.66 - y) + .8 * (.66 - y) ** 2) / .0300; r = .5 + .5 * np.cos(ph * 6.28318); d = a * .0056 * (r ** 1.5 - .40) * (.55 + .75 * n3(np.floor(ph + .5) * 1.7, y * 14, 3.)) * (1 - .45 * sst(.52, .44, y))
    d += (n3(x * 38 + 9, y * 38, z * 38) - .5) * .0032 + (n3(x * 90, y * 90, z * 90 + 7) - .5) * .0012
    # loose skin at the throat and in front of the thigh
    d += .0011 * np.sin((y * .8 + z * .9) * 230 + 5 * n3(x * 20, y * 20, z * 20)) * sst(.40, .34, z) * sst(.27, .31, z) * sst(.60, .56, y); d += .0009 * np.sin((y - z * .7) * 240 + 4 * n3(x * 25, y * 25, z * 25)) * sst(-.10, -.13, z) * sst(-.20, -.17, z) * sst(.60, .57, y); return d
@nb.njit(cache=True, fastmath=True)
def waxed(x, y, z):
    # how far inside the wax: over the skull and the eyes, over the withers, over one hip. It runs, and every run stops somewhere
    g = -1.; sd = 11. if x > 0 else 3.; X, Y, Z = x - HOF[0], y - HOF[1], z - HOF[2]; hx = HRT[0, 0] * X + HRT[0, 1] * Y + HRT[0, 2] * Z; hy = HRT[1, 0] * X + HRT[1, 1] * Y + HRT[1, 2] * Z; hz = HRT[2, 0] * X + HRT[2, 1] * Y + HRT[2, 2] * Z
    if hz > -.12 and hz < .15 and y > .6:
        t = max(0., n3(hz * 62 + sd, sd * 1.7, .5) - .34) / .66; b = .010 - .017 * sst(-.06, -.01, hz) + .020 * sst(.045, .105, hz) + .06 * sst(-.075, -.115, hz) - .046 * t * sst(.110, .06, hz) + .05 * sst(.105, .150, hz) + .016 * (n3(hx * 95 + 2, hy * 40, hz * 95) - .5); g = max(g, hy - b)
    if z > -.20 and z < .36:
        t = max(0., n3(z * 34 + sd, 4.2, sd) - .44) / .56; u = max(0., n3(z * 88 + sd * 2, 1.2, sd) - .5) * 2; b = .690 + .03 * n3(z * 12, sd, 2.) + .10 * sst(-.02, -.18, z) + (y > 0) * .06 * sst(.20, .34, z) - .150 * t * sst(-.16, -.06, z) - .035 * u; g = max(g, y - b)
    q = .058 + .03 * (n3(x * 26, y * 26, z * 26) - .5) - np.sqrt((x + .075) ** 2 + (y - .655) ** 2 + (z + .300) ** 2); t = max(0., n3(z * 60, 8.5, 1.) - .45) * 1.8; g = max(g, max(q, min(min(.665 - y, y - (.60 - .17 * t)), .036 - abs(z + .29) + .0) if x < -.03 else -1.)); return g
@nb.njit(cache=True, fastmath=True)
def thick(x, y, z, g): e = np.sqrt((abs(x) - EYE_[0]) ** 2 + (y - EYE_[1]) ** 2 + (z - EYE_[2]) ** 2); return (.0014 + .0046 * n3(x * 62, y * 24, z * 62 + 3) + .0024 * n3(x * 150, y * 55, z * 150)) * (1 + .75 * np.exp(-((g - .006) / .006) ** 2)) * (1 - .55 * sst(.590, .665, z)) * (1 - .62 * np.exp(-(e / .019) ** 2))
@nb.njit(parallel=True, cache=True, fastmath=True)
def dress(G, X, RB, DR, lo, h):
    n = G.shape; A = np.empty(n, np.float32); B = np.empty(n, np.float32)       # everything, and everything but the wax
    for i in nb.prange(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                d = float(G[i, j, k])
                if d > .034 and X[i, j, k] > .034: A[i, j, k] = B[i, j, k] = d; continue
                x, y, z = lo[0] + i * h, lo[1] + j * h, lo[2] + k * h; d -= under(x, y, z); w = wound(x, y, z); d -= .0022 * np.exp(-(w / .006) ** 2)
                d = -smin(-d, w, .006) if w < .02 else d
                if w < .03:
                    for q in range(len(RB)): d = smin(d, prim(RB[q], x, y, z, None_), .003)
                B[i, j, k] = d; g = waxed(x, y, z); e = float(X[i, j, k])
                if g > -.03: e = min(e, -smin(-(min(d, float(X[i, j, k])) - thick(x, y, z, g)), g, .007))
                A[i, j, k] = smin(d, e, .0022)
    return A, B
None_ = np.zeros((1, 2, 6))
def ribs(G, lo, h):
    """bars of bone that follow the inside of the hide across the hole"""
    f = lambda p: map_coordinates(G, ((p - lo) / h).T, order=1, mode='nearest'); L = []
    for i in range(8):
        P = []
        for y in np.linspace(FL[1] + .066, FL[1] - .066, 12):
            t = .66 - y; z = -.0300 * (i - 3) - .50 * t - .8 * t * t; xs = np.linspace(.03, .125, 200); d = f(np.stack([xs, np.full(200, y), np.full(200, z)], 1)); P.append(V(xs[np.argmin(np.abs(d + .0085))], y, z))
        for a, b in zip(P, P[1:]): L.append([0, 1, .002, 0, 0, *a, *b, .0062, .0062] + [0] * 7)
    return np.array(L)
def tears(G, lo, h):
    """and where it ran out from under the lids and down the cheek"""
    f = lambda p: map_coordinates(G, ((p - lo) / h).T, order=1, mode='nearest'); rg = np.random.default_rng(9); L = []; xs = np.linspace(.105, .0, 260)
    for s in (1, -1):
        for z0, y0, y1, r in [(.050, .004, -.036, .0044), (.041, .002, -.052, .0050), (.030, .004, -.030, .0040), (.064, .010, -.020, .0036), (.012, .000, -.058, .0046), (.082, .014, -.012, .0030)] if s > 0 else [(.047, .004, -.054, .0050), (.036, .003, -.034, .0042), (.057, .006, -.024, .0038), (.020, .001, -.046, .0044), (.074, .012, -.016, .0032)]:
            P = []; ph = rg.uniform(0, 6)
            for t in np.linspace(0, 1, 11):
                c = hd(0, y0 + (y1 - y0) * t, z0 + .0022 * np.sin(t * 5 + ph) - .004 * t); d = f(np.stack([xs * s, np.full(260, c[1]), np.full(260, c[2])], 1)); q = np.where(d < 0)[0]
                if not len(q): break
                P.append((V(xs[q[0]] * s, c[1], c[2]), r * (1 - .42 * t) * (1 + .18 * np.sin(t * 9 + ph))))
            for (a, u), (b, v) in zip(P, P[1:]): L.append([0, 1, .002, 0, 0, *a, *b, u, v] + [0] * 7)
            if P: a, u = P[-1]; b = a - V(0, .0030, 0); L.append([0, 1, .002, 0, 0, *a, *b, r * .92, r * .80] + [0] * 7)
    return np.array(L)
def drips(G, lo, h):
    """where it hangs off him"""
    f = lambda p: map_coordinates(G, ((p - lo) / h).T, order=1, mode='nearest'); rg = np.random.default_rng(4); L = []
    for x, z, y0, y1 in [(rg.uniform(-.045, .045), z, .30, .62) for z in np.linspace(-.05, .24, 13)] + [(rg.uniform(-.022, .022), z, .52, .74) for z in (.52, .545, .57, .60, .625)] + [(rg.uniform(-.01, .01), z, .5, .75) for z in (.36, .40, .43)] + [(.088, .172, .30, .42), (-.09, .168, .30, .42), (.0, -.375, .45, .60)]:
        ys = np.linspace(y0, y1, 400); d = f(np.stack([np.full(400, x), ys, np.full(400, z)], 1)); q = np.where(d < 0)[0]
        if not len(q): continue
        y = ys[q[0]]; l = rg.uniform(.010, .036); L += [[0, 1, .004, 0, 0, x, y + .004, z, x + rg.uniform(-.002, .002), y - l, z, rg.uniform(.0040, .0058), .0014] + [0] * 7, [0, 1, .002, 0, 0, x, y - l + .001, z, x, y - l - .001, z, .0023, .0021] + [0] * 7]
    return np.array(L)
@nb.njit(parallel=True, cache=True, fastmath=True)
def cones(L, lo, n, h, R=.05):
    G = np.full((n[0], n[1], n[2]), np.float32(.05), np.float32)
    for i in nb.prange(n[0]):
        for q in range(len(L)):
            if abs(L[q, 5] - lo[0] - i * h) > R: continue
            for j in range(max(0, int((L[q, 9] - R - lo[1]) / h)), min(n[1], int((L[q, 6] + R - lo[1]) / h))):
                for k in range(max(0, int((L[q, 7] - R - lo[2]) / h)), min(n[2], int((L[q, 7] + R - lo[2]) / h))): G[i, j, k] = min(G[i, j, k], np.float32(prim(L[q], lo[0] + i * h, lo[1] + j * h, lo[2] + k * h, None_)))
    return G
LO, HI = V(-.150, -.010, -.515), V(.150, .905, .735); RIBS = []
def whole(h):
    n = np.ceil((HI - LO) / h).astype(int); pr, T = take(lambda: (body(), head())); G = grid(pr, T, LO, n, h); X = cones(np.concatenate([drips(G, LO, h), tears(G, LO, h)]), LO, n, h); s = np.array([[*hd(.0345 * q, .0125, .0425)] for q in (1, -1)])
    for c in s:   # the eyes are closed over
        a = np.maximum(0, ((c - LO - .03) / h).astype(int)); b = np.minimum(n, ((c - LO + .03) / h).astype(int)); m = np.stack(np.meshgrid(*[LO[i] + np.arange(a[i], b[i]) * h for i in range(3)], indexing='ij'), -1).reshape(-1, 3); q = np.linalg.norm((m - c) @ HR / V(.0122, .0118, .0150), axis=1); sl = tuple(slice(a[i], b[i]) for i in range(3)); X[sl] = np.minimum(X[sl], ((q - 1) * .012).reshape(b - a).astype(np.float32))
    RIBS[:] = [ribs(G, LO, h)]; A, B = dress(G, X, RIBS[0], 0, LO, h); return A, B, pr, T

def collar(B, lo, h, t=.30, n=40):
    """points round the neck for the strap to lie on, starting at the throat"""
    f = lambda p: map_coordinates(B, ((p - lo) / h).T, order=1, mode='nearest'); a = J[HEAD] - J[NECK2]; a /= np.linalg.norm(a); c = J[NECK2] + (J[HEAD] - J[NECK2]) * t + V(0, -.012, .004); u = V(1, 0, 0); w = np.cross(a, u); w = w if w[1] < 0 else -w; R = []; rs = np.linspace(.015, .11, 400)
    for k in range(n):
        q = k / n * 2 * np.pi; d = w * np.cos(q) + u * np.sin(q); e = np.where(f(c + rs[:, None] * d) > 0)[0]; R.append(rs[e[0]] if len(e) else .06)
    R = np.array(R); F = np.fft.rfft(R); F[6:] = 0; R = np.maximum(np.fft.irfft(F, n), R * .98) + .0022; P = [c + (w * np.cos(k / n * 2 * np.pi) + u * np.sin(k / n * 2 * np.pi)) * R[k] for k in range(n)]; return np.round(P, 4).tolist(), np.round(a, 4).tolist()
# ---------------------------------------------------------------- cut down, painted, given weights, packed
@nb.njit(parallel=True, cache=True, fastmath=True)
def per_bone(pr, T, P):
    o = np.full((len(P), 27), 9.)
    for i in nb.prange(len(P)):
        for q in range(len(pr)):
            if pr[q, 1] < 0: continue
            b = int(pr[q, 3]) if pr[q, 3] >= 0 else 26; o[i, b] = min(o[i, b], prim(pr[q], P[i, 0], P[i, 1], P[i, 2], T))
    return o
def lap(F, n):
    a = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); a = np.concatenate([a, a[:, ::-1]]); M = sparse.csr_matrix((np.ones(len(a)), (a[:, 0], a[:, 1])), (n, n)); M.data[:] = 1; return sparse.diags(1 / np.maximum(1, np.asarray(M.sum(1)).ravel())) @ M
def parts_of(F, n):
    from scipy.sparse.csgraph import connected_components; return connected_components(sparse.csr_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n)), directed=False)[1]
def skinw(pr, T, P, F, it=4):
    D = per_bone(pr, T, P); W = np.exp(-(D - D.min(1, keepdims=True)) / .0085); z = P[:, 2]; c = ss(-.10, .04, z); p = ss(-.14, -.27, z); W[:, CHEST] += W[:, 26] * c; W[:, PELV] += W[:, 26] * p; W[:, ROOT] += W[:, 26] * (1 - c - p) * (c + p <= 1); W = W[:, :26]; W /= W.sum(1, keepdims=True); L = lap(F, len(P))
    for _ in range(it): W = .45 * W + .55 * (L @ W)
    return W
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
@nb.njit(parallel=True, cache=True, fastmath=True)
def noise(P, fx, fy, fz, o):
    r = np.empty(len(P))
    for i in nb.prange(len(P)): r[i] = n3(P[i, 0] * fx + o, P[i, 1] * fy + o * 1.7, P[i, 2] * fz + o * .6)
    return r
@nb.njit(parallel=True, cache=True, fastmath=True)
def wounds(P):
    r = np.empty(len(P))
    for i in nb.prange(len(P)): r[i] = wound(P[i, 0], P[i, 1], P[i, 2])
    return r
hexc = lambda h: np.array([(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255])
def shut(P, N, A, lo, h):
    """how much of the sky each point can see, by feeling about in the distance field"""
    rg = np.random.default_rng(1); k = 48; u = (np.arange(k) + .5) / k; a = np.pi * (1 + 5 ** .5) * np.arange(k); r = np.sqrt(u); D = np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - u)], 1); t1 = np.cross(N, np.where(np.abs(N[:, [1]]) > .9, V(1, 0, 0), V(0, 1, 0))); t1 /= np.linalg.norm(t1, axis=1, keepdims=True); t2 = np.cross(N, t1); o = np.zeros(len(P))
    for d in D:
        w = t1 * d[0] + t2 * d[1] + N * d[2]; m = np.ones(len(P))
        for t in (.006, .014, .028, .05, .085, .13): m = np.minimum(m, np.clip(map_coordinates(A, ((P + N * .0015 + w * t - lo) / h).T, order=1, mode='nearest') / (t * .36), 0, 1))
        o += m
    return o / k
def order(P, F):
    """neighbours next to each other, so that the numbers are small"""
    from scipy.sparse.csgraph import reverse_cuthill_mckee; n = len(P); a = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M = sparse.csr_matrix((np.ones(len(a)), (a[:, 0], a[:, 1])), (n, n)); q = reverse_cuthill_mckee((M + M.T).tocsr(), symmetric_mode=True); r = np.empty(n, int); r[q] = np.arange(n); F = r[F]; k = F.argmin(1); F = np.stack([F[np.arange(len(F)), (k + i) % 3] for i in range(3)], 1); return q, F[np.lexsort((F[:, 1], F[:, 0]))]
def mesh_of(G, lo, h, want, warp=0, A=None):
    from skimage.measure import marching_cubes; import fast_simplification as fs; v, F, _, _ = marching_cubes(G, 0., allow_degenerate=False); P = v * h + lo; c = parts_of(F, len(P)); n = np.bincount(c[F[:, 0]]); F = F[n[c[F[:, 0]]] > (300 if warp else 20)]; C0 = V(0, .795, .585)
    if warp:   # the head keeps twice as many triangles for its size as the rest of him
        rr = np.linspace(0, 2, 4000); s = 1 + 1.25 * ss(.30, .15, rr); R = np.concatenate([[0], np.cumsum((s[1:] + s[:-1]) / 2 * np.diff(rr))]); q = P - C0; r = np.linalg.norm(q, axis=1, keepdims=True); P = C0 + q * np.interp(r, rr, R) / np.maximum(r, 1e-9)
    out = []
    for w in want:
        Q, E = fs.simplify(P.astype(np.float32), F.astype(np.int32), target_count=w, agg=3); Q = Q.astype(float)
        if warp: q = Q - C0; r = np.linalg.norm(q, axis=1, keepdims=True); Q = C0 + q * np.interp(r, R, rr) / np.maximum(r, 1e-9)
        f = lambda p: map_coordinates(G, ((p - lo) / h).T, order=1, mode='nearest'); g = lambda p, e: np.stack([f(p + np.eye(3)[i] * e) - f(p - np.eye(3)[i] * e) for i in range(3)], 1) / (2 * e)
        for _ in range(3): d = f(Q); n = g(Q, h); Q -= n * (np.clip(d, -.002, .002) / np.maximum(.3, (n * n).sum(1)))[:, None]
        n = g(Q, h * .9) + g(Q, h * 1.8); N = n / np.maximum(1e-9, np.linalg.norm(n, axis=1, keepdims=True)); u = np.unique(E); m = np.full(len(Q), -1); m[u] = np.arange(len(u)); E = m[E]; Q, N = Q[u], N[u]; k = np.einsum('ij,ij->i', np.cross(Q[E[:, 1]] - Q[E[:, 0]], Q[E[:, 2]] - Q[E[:, 0]]), N[E].sum(1)) < 0; E[k] = E[k][:, ::-1]; out.append((Q, N, E))
    return out
def paint(P, N, A, B, lo, h, W):
    x, y, z = P.T; f = lambda G, p: map_coordinates(G, ((p - lo) / h).T, order=1, mode='nearest'); H = (P - HO) @ HR; hx, hy, hz = H.T; isH = W[:, HEAD] + W[:, JAW]
    wax = ss(.0006, .0020, f(B, P)); wd = wounds(P); fl = ss(.0030, -.0010, wd) * (1 - wax); near = np.exp(-np.maximum(0, wd) / .016) * (1 - wax) * (1 - fl)
    bone = np.zeros(len(P)); RB = ribs_of['L']; d = np.full(len(P), 9.); 
    for r in RB: a, b = r[5:8], r[8:11]; t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[:, None]; d = np.minimum(d, np.linalg.norm(P - a - (b - a) * t, axis=1) - r[11])
    bone = ss(.0016, .0002, d) * fl * ss(.15, .55, N[:, 0])
    n1, n2, n4 = noise(P, 9, 9, 9, 3.), noise(P, 26, 26, 26, 8.), noise(P, 70, 70, 70, 1.)
    # the coat: rough grey, brindled across, dark along the back and paler underneath
    br = ss(.42, .62, noise(P, 14, 7, 62, 5.) * .7 + n2 * .3); back = ss(.60, .72, y) * ss(-.42, -.2, z); under_ = ss(.1, -.8, N[:, 1]); coat = hexc(0x8e877b) * (1 - .52 * br)[:, None] * (1 - .18 * back)[:, None] * (1 + .22 * under_)[:, None] * (.80 + .4 * n1)[:, None]
    skin = hexc(0x92807a) * (.72 + .5 * n1)[:, None]; skin = skin * (1 - .30 * ss(.5, .75, n2))[:, None] + hexc(0x5e3b3c) * (.30 * ss(.5, .75, n2))[:, None]
    # where any of it is left
    leg = np.maximum(ss(.42, .34, y), 0); m = noise(P, 13, 13, 13, 21.) * .65 + noise(P, 37, 37, 37, 4.) * .35; mange = ss(.40, .50, m)
    ridge = np.exp(-(x / .034) ** 2) * ss(.60, .66, y) * (N[:, 1] > .2); tail = W[:, T1] + W[:, T2] + W[:, T3]; bk_ = ss(-.1, -.8, N[:, 2]); hind = W[:, HTL] + W[:, HTR] + W[:, HSL] + W[:, HSR]; fore = W[:, FFL] + W[:, FFR] + W[:, FUL] + W[:, FUR]
    L = .46 + .54 * ridge + .30 * (W[:, NECK1] + W[:, NECK2]) * ss(-.2, .4, N[:, 1]) - .30 * under_ * (1 - leg); L = np.where(tail > .5, .70 + .2 * ss(0, -.8, N[:, 2]), L); L = L * (1 - leg) + leg * (.20 + .42 * bk_ * (fore + hind)); foot = sum(W[:, i] for i in (FPL, FPR, HPL, HPR, FCL, FCR, HML, HMR)); L = L * (1 - foot) + foot * .16
    chin = W[:, JAW] * ss(.2, -.6, N[:, 1]) * ss(.02, .06, hz); face = np.where(hz > .03, .10 + .36 * ss(.02, .03, np.abs(hx)) * ss(.10, .04, hz), .30); L = np.where(isH > .5, np.maximum(face, chin * .75), L); ears = isH * ss(.030, .040, hy) * ss(-.03, -.05, hz); L = np.where(ears > .3, .34, L)
    mouth = isH * np.maximum(ss(.16, .20, hz) * ss(-.004, .004, hy) * ss(.19, .196, hz), 0); inner = isH * ((np.abs(hx) < np.interp(hz, [.02, .19], [.024, .016])) & (hz > .005) & (hy < -.012)).astype(float) * np.where(W[:, JAW] > .5, ss(.0, .5, N[:, 1]), ss(.0, -.5, N[:, 1])); lips = isH * np.exp(-((hy + .0185) / .0045) ** 2) * (hz > .05) * (W[:, HEAD] > .5)
    fur = np.clip(L, 0, 1) * mange * (1 - wax) * (1 - fl) * (1 - ss(.35, .8, near)) * (1 - mouth) * (1 - inner) * (1 - lips); have = np.clip(fur * 5, 0, 1)[:, None]; c = skin * (1 - have) + coat * have
    for k, q in ((near * .75, hexc(0x4a2422)), (lips * .85, hexc(0x1d1614)), (mouth, hexc(0x141110)), (inner, hexc(0x6a2a2a))): c = c * (1 - k[:, None]) + q * k[:, None]
    wb = noise(P, 60, 24, 60, 9.); c = c * (1 - wax[:, None]) + (hexc(0x6b5637) * (1 - (.30 + .62 * wb))[:, None] + hexc(0xb8a884) * (.30 + .62 * wb)[:, None]) * wax[:, None]; c = c * (1 - fl[:, None]) + hexc(0x5a1814) * fl[:, None]; c = c * (1 - bone[:, None]) + hexc(0xa8946c) * bone[:, None]
    ao = shut(P, N, A, lo, h); blood = np.clip(fl * 1.12 * (1 - bone) + near * .46 + isH * np.maximum(ss(.10, .19, hz) * .42, chin * .5) * (1 - mouth) * (1 - wax), 0, 1.15); hard = np.maximum(bone * .8, mouth * .35); return c, fur, wax, blood, hard, ao
ribs_of = {}
def d16(a): a = np.asarray(a).astype(np.int64).reshape(len(a), -1); d = np.diff(a, axis=0, prepend=0); z = ((d << 1) ^ (d >> 63)) & 0xffff; z = z.T.reshape(-1); return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
def d8(a): return np.asarray(a).astype(np.uint8).reshape(len(a), -1).T.reshape(-1).tobytes()
def octa(N): n = N / np.abs(N).sum(1, keepdims=True); u, v = n[:, 0], n[:, 2]; q = n[:, 1] < 0; a, b = np.where(q, (1 - np.abs(v)) * np.where(u >= 0, 1, -1), u), np.where(q, (1 - np.abs(u)) * np.where(v >= 0, 1, -1), v); return np.stack([np.round(a * 127 + 128), np.round(b * 127 + 128)], 1)
def build(h=.0026, want=(15000, 6200)):
    t = time.time(); A, B, pr, T = whole(h); say = lambda *a: print(round(time.time() - t, 1), 's', *a, flush=True); say('solid', A.shape); ribs_of['L'] = RIBS[0]; LOD = [[], []]
    for i, (P, N, F) in enumerate(mesh_of(A, LO, h, want, 1)): W = skinw(pr, T, P, F); LOD[i].append((P, N, F, W, *paint(P, N, A, B, LO, h, W))); say('body', len(P), 'points', len(F), 'triangles')
    for f, lo, hi, hh, w, col, hard, b in ((claws, V(-.15, -.01, -.33), V(.15, .06, .36), .0011, (460, 250), 0x2b2520, .9, 0), (teeth, V(-.05, .62, .52), V(.05, .82, .73), .0009, (2600, 900), 0xb8a878, 1, 0), (tongue, V(-.05, .62, .48), V(.06, .82, .73), .0018, (420, 160), 0x6a2a30, 0, .30)):
        p, T_ = take(f); G = grid(p, T_, lo, np.ceil((hi - lo) / hh).astype(int), hh)
        for i, (P, N, F) in enumerate(mesh_of(G, lo, hh, w)):
            D = per_bone(p, T_, P)[:, :26]; W = np.exp(-(D - D.min(1, keepdims=True)) / .001); W /= W.sum(1, keepdims=True); n = len(P); c = np.tile(hexc(col), (n, 1)) * (.8 + .4 * noise(P, 90, 90, 90, 2.))[:, None]
            if f is teeth: q = (P - HO) @ HR; up = W[:, HEAD] > .5; r = np.where(up, ss(-.022, -.014, q[:, 1]), ss(-.026, -.034, ((P - hd(*JO)) @ HR @ JR + JO)[:, 1])); c = c * (1 - r[:, None] * .7) + hexc(0x4a1c18) * r[:, None] * .7
            LOD[i].append((P, N, F, W, c, np.zeros(n), np.zeros(n), np.full(n, float(b)), np.full(n, float(hard)), np.clip(map_coordinates(A, ((P + N * .006 - LO) / h).T, order=1, mode='nearest') / .006, .25, 1)))
        say(f.__name__, [len(l[-1][0]) for l in LOD])
    bl, head = [], {'J': np.round(J, 4).tolist(), 'par': PAR, 'hinge': np.round(hd(*JO), 4).tolist(), 'l': []}; head['col'], head['ax'] = collar(B, LO, h)
    for l in LOD:
        P, N, W, C, fur, wax, blood, hard, ao = [np.concatenate([q[i] for q in l]) for i in (0, 1, 3, 4, 5, 6, 7, 8, 9)]; o = np.cumsum([0] + [len(q[0]) for q in l]); F = np.concatenate([q[2] + k for q, k in zip(l, o)]); q, F = order(P, F); P, N, W, C, fur, wax, blood, hard, ao = [a[q] for a in (P, N, W, C, fur, wax, blood, hard, ao)]
        k = np.argsort(-W, axis=1)[:, :4]; w = np.take_along_axis(W, k, 1); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); k = np.where(w8 > 0, k, k[:, [0]])
        head['l'].append([len(P), len(F)]); bl += [d16(F.reshape(-1, 3)), d16(np.round(P * 24000)), d8(octa(N)), d8(k), d8(w8), d8(np.clip(C, 0, 1) * 255), d8(np.stack([np.clip(v, 0, 1.15) / 1.15 * 255 for v in (fur, wax, blood, hard, ao)], 1))]; LOD[len(head['l']) - 1] = dict(P=P, N=N, F=F, W=W, C=C, fur=fur, wax=wax, blood=blood, hard=hard, ao=ao)
    j = json.dumps(head, separators=(',', ':')).encode(); u = gzip.compress(struct.pack('<I', len(j)) + j + b''.join(bl), 9, mtime=0); open(OUT, 'wb').write(u); say(os.path.basename(OUT), len(u), 'bytes', head['l']); return LOD
if __name__ == '__main__': build(*([float(sys.argv[1]) / 1000] if len(sys.argv) > 1 else []))
