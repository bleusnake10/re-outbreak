"""Blankets over people: a cloth let fall on simple bodies, once, here, and kept as points (assets/cloth.mesh).
   python -I tools/cloth.py [names… | pack]   out: assets/cloth.mesh = for every name 64 x 96 points, x y z as 16 bits over 0…2.4 (x and z shifted by 1.2)"""
import sys, os, numpy as np
NX, NY = 64, 96
F = np.float32
def cap(a, b, r, r2=None): return ('cap', np.array(a, F), np.array(b, F), r, r if r2 is None else r2)
def box(c, h, rx=0., r=.012): return ('box', np.array(c, F), np.array(h, F), rx, r)
def both(f): return [f(-1), f(1)]
SEAT = [box((0, .66, -.225), (.27, .30, .045), .14), box((0, .40, .02), (.24, .04, .22))]
def sitting(hx=0., hy=1.225, hz=.03, lean=0., sh=.0, up=.30):
    """g goes from 0 to 1: the cloth comes down on somebody who sits up very straight, and then they let go, and it has more room than it needs"""
    L = lean
    def at(g):
        U = up * (1 - g); B = [cap((hx * g, hy + U, hz), (hx * .9 * g, hy - .03 + U, hz + .015), .098), cap((hx * g, hy - .075 + U, hz + .055), (hx * g, hy - .085 + U, hz + .060), .050), cap((hx * g, hy + U, hz + .112), (hx * g, hy - .02 + U, hz + .118), .013), cap((hx * .6 * g, 1.10 + U, hz * .5), (L * g, 1.0 + U, -.02), .060), cap((L * g - .11, .985 + U, -.03), (L * g + .11, .985 + U, -.03), .105), cap((-.07, .78 + U, -.01), (.07, .78 + U, -.01), .120), cap((-.06, .60, .0), (-.06, .60 + U, .0), .120), cap((.06, .60, .0), (.06, .60 + U, .0), .120)]
        B += both(lambda s: cap((L * g + s * .175, 1.0 + s * sh + U, -.025), (L * g + s * .18, .99 + s * sh + U, -.025), .062)) + both(lambda s: cap((L * g + s * .205, .97 + s * sh + U, -.02), (s * .225, .70 + U, .04), .046, .040)) + both(lambda s: cap((s * .225, .70 + U, .04), (s * .12, .625 + U * .4, .27), .040, .034)) + both(lambda s: cap((s * .12, .62 + U * .4, .27), (s * .10, .615, .34), .038))
        B += both(lambda s: cap((s * .09, .525, .02), (s * .115, .525, .46), .082, .064)) + both(lambda s: cap((s * .115, .505, .475), (s * .105, .07, .50), .056, .044)) + both(lambda s: cap((s * .105, .045, .47), (s * .12, .035, .66), .045, .035)) + [box((0, .66, -.225), (.27, .30, .045), .14)]
        return B
    return at
def standing(hx=0., hz=.02, arms=0, lean=0.): return lambda g: standing_(hx, hz, arms, lean)
def standing_(hx, hz, arms, lean):
    B = [cap((hx, 1.590, hz), (hx, 1.560, hz + .015), .098), cap((hx, 1.515, hz + .055), (hx, 1.505, hz + .060), .050), cap((hx, 1.59, hz + .112), (hx, 1.57, hz + .118), .013), cap((hx * .5, 1.46, .0), (0, 1.36, -.02), .060), cap((-.11, 1.335, -.03), (.11, 1.335, -.03), .105), cap((-.07, 1.13, -.02), (.07, 1.13, -.02), .115), cap((-.07, .94, .0), (.07, .94, .0), .120)]
    B += both(lambda s: cap((s * .185, 1.35, -.025), (s * .19, 1.34, -.025), .062)) + both(lambda s: cap((s * .09, .90, 0), (s * .10, .48, .01), .085, .062)) + both(lambda s: cap((s * .10, .48, .01), (s * .10, .08, -.01), .060, .045)) + both(lambda s: cap((s * .10, .04, -.06), (s * .12, .035, .14), .045, .035))
    if arms: B += both(lambda s: cap((s * .205, 1.32, -.01), (s * .225, 1.17 + .05 * s, .25), .050, .044)) + both(lambda s: cap((s * .225, 1.17 + .05 * s, .25), (s * .16, 1.20 + .05 * s, .50), .042, .034)) + both(lambda s: cap((s * .16, 1.20 + .05 * s, .50), (s * .15, 1.16 + .05 * s, .62), .030, .022))
    else: B += both(lambda s: cap((s * .215, 1.32, -.02), (s * .255, 1.03, -.02), .050, .044)) + both(lambda s: cap((s * .255, 1.03, -.02), (s * .245, .76, .06), .042, .038))
    return B
# the one that nobody gave a blanket to: two of them, and a thing across its knees that is longer than an arm
def odd(g):
    U = .40 * (1 - g); B = [cap((0, 1.765 + U, .05), (0, 1.735 + U, .065), .112), cap((0, 1.68 + U, .11), (0, 1.67 + U, .115), .060), cap((-.20, 1.50 + U, -.03), (.20, 1.50 + U, -.03), .165), cap((-.12, 1.20 + U, -.02), (.12, 1.20 + U, -.02), .175), cap((-.10, .86, 0), (-.10, .86 + U, 0), .175), cap((.10, .86, 0), (.10, .86 + U, 0), .175)]
    B += both(lambda s: cap((s * .315, 1.50 + U, -.03), (s * .32, 1.49 + U, -.03), .105)) + both(lambda s: cap((s * .36, 1.44 + U, -.02), (s * .385, 1.06 + U, .06), .082, .072)) + [cap((-.385, 1.06 + U, .06), (-.17, .90 + U * .3, .40), .066, .052), cap((.385, 1.06 + U, .06), (.20, .935 + U * .3, .42), .088, .080), cap((.30, .97 + U * .3, .20), (-.04, 1.00 + U * .3, .92), .060, .030), cap((.30, .97 + U * .3, .30), (.14, 1.02 + U * .3, .34), .10)]
    B += both(lambda s: cap((s * .14, .70, .02), (s * .19, .71, .64), .115, .092)) + both(lambda s: cap((s * .19, .68, .66), (s * .17, .09, .70), .078, .060)); return B + [box((0, .66, -.265), (.27, .30, .045), .14)]
# and in a bed: a mattress at .53, a pillow, and the sheet tucked in at the foot. Somebody lies under it, and then sits up (g), and it goes up with them; or they stay as they are
BED = [box((0, .262, 0), (.42, .262, .955)), box((0, .58, -.76), (.28, .045, .16))]
def up_(hx=0., bow=0., tw=0., up=1.):
    hz = -.44; hy = 1.355 - bow * .055; Y0, Z0 = .64, -.49
    T = [cap((hx, hy, hz + bow * .07), (hx * .9, hy - .03, hz + .015 + bow * .08), .098), cap((hx, hy - .075, hz + .055 + bow * .06), (hx, hy - .085, hz + .060 + bow * .05), .050), cap((hx, hy - bow * .04, hz + .112 + bow * .07), (hx, hy - .02 - bow * .05, hz + .118 + bow * .06), .013), cap((hx * .6, hy - .12, hz - .02 + bow * .05), (0, 1.13, -.49), .058), cap((-.10, 1.06, -.49), (.10, 1.06, -.49), .112), cap((0, .92, -.49), (0, .70, -.51), .128)]
    T += both(lambda s: cap((s * .175, 1.125 + s * tw, -.49), (s * .182, 1.115 + s * tw, -.49), .060)) + both(lambda s: cap((s * .205, 1.09 + s * tw, -.48), (s * .240, .84, -.42), .050, .044)) + both(lambda s: cap((s * .240, .84, -.42), (s * .11, .72, -.17), .042, .034))
    L = both(lambda s: cap((s * .09, .620, -.44), (s * .105, .625, .0), .085, .064)) + both(lambda s: cap((s * .105, .615, .0), (s * .095, .590, .42), .058, .044)) + both(lambda s: cap((s * .095, .600, .44), (s * .125, .745, .475), .045, .034)) + BED
    def at(g):
        t = np.radians((1 - g * up) * 78); c, s = np.cos(t), np.sin(t); R = lambda p: np.array((p[0], Y0 + (p[1] - Y0) * c + (p[2] - Z0) * s, Z0 - (p[1] - Y0) * s + (p[2] - Z0) * c), F); return [(b[0], R(b[1]), R(b[2]), b[3], b[4]) for b in T] + L
    return at
def flat_(g, hx=0.):
    B = [cap((hx, .705, -.735), (hx, .705, -.700), .096), cap((hx, .745, -.620), (hx, .742, -.610), .048), cap((hx, .812, -.700), (hx, .806, -.684), .013), cap((hx, .665, -.60), (0, .645, -.48), .056), cap((-.10, .645, -.36), (.10, .645, -.36), .110), cap((0, .640, -.25), (0, .630, .03), .118)]
    B += both(lambda s: cap((s * .20, .625, -.42), (s * .262, .590, -.08), .052, .044)) + both(lambda s: cap((s * .262, .585, -.08), (s * .235, .578, .20), .040, .032)) + both(lambda s: cap((s * .09, .620, .06), (s * .10, .612, .42), .084, .062)) + both(lambda s: cap((s * .10, .600, .42), (s * .09, .588, .80), .056, .042)) + both(lambda s: cap((s * .09, .605, .80), (s * .120, .715, .825), .052, .050)); return B + BED
KIND = {  # body, width, length, where the crown is along it, side walls
    'sitA': (sitting(.004, 1.225, .025), 1.22, 2.16, .635, .325), 'sitB': (sitting(-.02, 1.190, .105, -.015), 1.22, 2.16, .62, .325), 'sitC': (sitting(.075, 1.205, .01, .03, -.014), 1.22, 2.16, .635, .325),
    'odd': (odd, 1.95, 2.96, .63, .66), 'upA': (standing(), 1.66, 2.36, .50, 0), 'upB': (standing(.02, .05, 1), 1.74, 2.50, .54, 0),
    'bedA': (up_(), 1.52, 2.58, 2.07, -1), 'bedB': (flat_, 1.46, 1.99, 0, -1), 'bedC': (up_(.035, 1., .018), 1.52, 2.54, 2.09, -1)}  # (-1: a bed. Instead of where the crown is, how much of the sheet lies between the foot of the bed and the crown)
def collide(p, q, bodies, th, mu):
    for b in bodies:
        if b[0] == 'cap':
            _, a, c, r0, r1 = b; d = c - a; t = np.clip(((p - a) @ d) / max(1e-9, d @ d), 0, 1); n = p - (a + t[:, None] * d); l = np.sqrt((n * n).sum(1)) + 1e-9; pen = r0 + (r1 - r0) * t + th - l; k = pen > 0
            if not k.any(): continue
            n = n[k] / l[k][:, None]; pen = pen[k][:, None]
        else:
            _, c, h, rx, r = b; s, co = np.sin(rx), np.cos(rx); v = p - c; u = np.stack([v[:, 0], co * v[:, 1] - s * v[:, 2], s * v[:, 1] + co * v[:, 2]], 1); e = np.abs(u) - h; k = (e < th + r).all(1)
            if not k.any(): continue
            e = e[k]; u = u[k]; i = np.argmax(e, 1); m = np.zeros_like(u); m[np.arange(len(i)), i] = np.sign(u[np.arange(len(i)), i]) + (u[np.arange(len(i)), i] == 0); pen = (th + r - e[np.arange(len(i)), i])[:, None]; n = np.stack([m[:, 0], co * m[:, 1] + s * m[:, 2], -s * m[:, 1] + co * m[:, 2]], 1)
        dp = p[k] - q[k]; dn = (dp * n).sum(1)[:, None]; tg = dp - dn * n; tl = np.sqrt((tg * tg).sum(1))[:, None] + 1e-9; p[k] += n * pen - tg * np.minimum(1, mu * (pen + .0004) / tl)
def run(name, secs=3.3, sub=13):
    form, W, L, cr, wall = KIND[name]; bodies = form(0); rng = np.random.default_rng(sum(map(ord, name))); u = np.linspace(-.5, .5, NX, dtype=F); v = np.linspace(0, 1, NY, dtype=F); top = max(b[1][1] + b[3] for b in bodies if b[0] == 'cap') + .02
    bed = wall < 0; X, Z = np.meshgrid(u * W, (v - 1) * L + .93 if bed else (v - (1 - cr)) * L); head = np.zeros(3, F) if bed else bodies[0][1]; P = np.stack([X + head[0], np.full_like(X, top + .01), Z + head[2]], -1).reshape(-1, 3).astype(F); P += rng.normal(0, .004, P.shape).astype(F); P[:, 1] -= .10 * ((X / W) ** 2 + ((Z) / L) ** 2).reshape(-1)
    idx = np.arange(NX * NY).reshape(NY, NX); dx, dz = W / (NX - 1), L / (NY - 1); C = []
    def add(A, B, l, k):
        A, B = A.reshape(-1), B.reshape(-1); C.append((A, B, F(l), F(k)))
    for s in (0, 1): add(idx[:, s:-1:2], idx[:, s + 1::2], dx, 1); add(idx[s:-1:2], idx[s + 1::2], dz, 1)
    dg = float(np.hypot(dx, dz))
    for s in (0, 1):
        add(idx[s:-1:2, :-1], idx[s + 1::2, 1:], dg, .35); add(idx[s:-1:2, 1:], idx[s + 1::2, :-1], dg, .35)
    for s in (0, 1, 2, 3): add(idx[:, s:-2:4], idx[:, s + 2::4], 2 * dx, .045); add(idx[s:-2:4], idx[s + 2::4], 2 * dz, .045)
    for s in range(6): add(idx[:, s:-3:6], idx[:, s + 3::6], 3 * dx, .02); add(idx[s:-3:6], idx[s + 3::6], 3 * dz, .02)
    Vv = np.zeros_like(P); pin = idx[int(round((1 - (cr / L if bed else cr)) * (NY - 1))), NX // 2]; ft = idx[-1][np.abs(u * W) < .41]; fx = np.stack([(u * W)[np.abs(u * W) < .41], np.full(len(ft), .548), np.full(len(ft), .93)], -1).astype(F); dt = 1 / 60 / sub; n = int(secs * 60); gi = np.stack(np.meshgrid(np.arange(NX), np.arange(NY)), -1).reshape(-1, 2).astype(F); rs = .78 * min(dx, dz)
    for f in range(n):
        damp = .9965 if f < n * .6 else .985
        for s in range(sub):
            if wall: g = min(1, max(0, ((f + s / sub) / 60 - .85) / (1.5 if bed else .9))); g = g * g * (3 - 2 * g); bodies = form(g) if s % 3 == 0 else bodies
            Vv[:, 1] -= 9.8 * dt; Vv *= damp; q = P.copy(); P = P + Vv * dt; head = bodies[0][1]; P[pin] = [head[0], head[1] + bodies[0][3] + .012, head[2]] if not bed else (head + (bodies[0][3] + .006) * (head - bodies[4][1] * [0, 1, 1]) / np.linalg.norm(head - bodies[4][1] * [0, 1, 1]) if cr else P[pin])
            if bed: P[ft] = fx
            if bed and g >= 1: pin = pin[:0] if np.ndim(pin) else np.array([], int)
            for A, B, l, k in C:
                a, b = P[A], P[B]; d = b - a; m = np.sqrt((d * d).sum(1)) + 1e-9; e = k * .5 * (m - l) / m
                if k < .05: e = np.where(m < l, e, 0)
                e = e[:, None] * d; P[A] = a + e; P[B] = b - e
            collide(P, q, bodies, .011, .45)
            if wall > 0: wl = wall + .40 * (1 - g); P[:, 0] = np.clip(P[:, 0], -wl, wl)
            P[:, 1] = np.maximum(P[:, 1], .012); Vv = (P - q) / dt
        if f % 2 == 1:  # it may not go through itself
            s2 = (P * P).sum(1); D = s2[:, None] + s2[None] - 2 * P @ P.T; i, j = np.nonzero(D < rs * rs); k = (i < j) & ((np.abs(gi[i] - gi[j])).max(1) > 2); i, j = i[k], j[k]
            if len(i):
                d = P[j] - P[i]; l = np.sqrt((d * d).sum(1)) + 1e-6; e = (.35 * (rs - l) / l)[:, None] * d; cnt = np.bincount(np.concatenate([i, j]), minlength=len(P)) + 1; M = np.zeros_like(P); np.add.at(M, i, -e); np.add.at(M, j, e); M /= np.sqrt(cnt)[:, None]; P += M; Vv += M / dt * .2
    st = np.sqrt(((P[idx[:, 1:]] - P[idx[:, :-1]]) ** 2).sum(-1)).mean() / dx; print(name, 'low', P[:, 1].min().round(3), 'x', P[:, 0].min().round(2), P[:, 0].max().round(2), 'z', P[:, 2].min().round(2), P[:, 2].max().round(2), 'stretch', st.round(3), 'speed', np.abs(Vv).max().round(2), flush=True); return P.reshape(NY, NX, 3)
def ease(P, n=5):  # a fold that runs across the weave comes out as a saw: take the teeth off, and keep the fold
    for _ in range(n):
        for w in (.55, -.50):  # in, and back out again, so that nothing gets smaller
            Q = np.pad(P, ((1, 1), (1, 1), (0, 0)), mode='reflect', reflect_type='odd'); P = P + w * ((Q[:-2, 1:-1] + Q[2:, 1:-1] + Q[1:-1, :-2] + Q[1:-1, 2:]) / 4 - P)
    return P
if __name__ == '__main__':
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); tmp = os.environ.get('CLOTH_TMP', here); names = sys.argv[1:] or list(KIND); f = lambda n: os.path.join(tmp, 'cl_' + n + '.npy')
    if names != ['pack']:
        for n in names: np.save(f(n), run(n))
    if names == ['pack'] or len(names) == len(KIND):
        A = np.stack([ease(np.load(f(n))) for n in KIND]) + np.array([1.2, 0, 1.2]); Q = np.clip(np.round(A / 2.4 * 65535), 0, 65535).astype('<u2'); open(os.path.join(here, 'assets', 'cloth.mesh'), 'wb').write(Q.tobytes()); print('cloth.mesh', Q.shape, Q.nbytes)
