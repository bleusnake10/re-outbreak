"""Who everybody is, in numbers: the build and face of each person in The Long Shift.
   o = overall build (0..1); t = finer shaping, by the name of the shape and how much of it.  '*' in a name means both sides."""
def yr(y): return .5 + (y - 25) / 130.
CAU, AFR, ASI = (0, 0, 1), (1, 0, 0), (0, 1, 0)
GIANT = {'eyebrows/eyebrows-trans-forward': 1.3, 'eyebrows/eyebrows-trans-down': .7, 'eyebrows/eyebrows-angle-down': .5, 'eyes/*-eye-push1-in': 1.3, 'eyes/*-eye-height2-decr': .25, 'eyes/*-eye-bag-incr': 1, 'cheek/*-cheek-volume-decr': 1.3, 'cheek/*-cheek-bones-incr': 1.1, 'cheek/*-cheek-inner-decr': .8, 'chin/chin-bones-incr': .8,
    'mouth/mouth-scale-horiz-incr': .45, 'mouth/mouth-upperlip-volume-decr': 1.2, 'mouth/mouth-lowerlip-volume-decr': .9, 'mouth/mouth-angles-down': .6, 'mouth/mouth-laugh-lines-in': 1, 'forehead/forehead-temple-decr': .6, 'neck/neck-scale-horiz-incr': 1.0, 'neck/neck-scale-depth-incr': .8, 'neck/neck-back-scale-depth-incr': .6, 'ears/*-ear-scale-decr': .7,
    'torso/torso-vshape-incr': 1.0, 'torso/torso-scale-horiz-incr': .9, 'torso/torso-muscle-dorsi-incr': 1, 'torso/torso-muscle-pectoral-incr': 1, 'armslegs/*-upperarm-shoulder-muscle-incr': 1, 'armslegs/*-upperarm-muscle-incr': .8, 'armslegs/*-lowerarm-muscle-incr': 1, 'armslegs/*-hand-scale-incr': 1.1, 'armslegs/*-hand-fingers-length-incr': .9, 'armslegs/*-foot-scale-incr': .8}
CAST = {
 # ---- the eight ----
 'ines': dict(o=dict(g=0, age=yr(43), muscle=.46, weight=.55, height=.42, cup=.48, firm=.4, race=(.12, 0, .88)), skin='middleage_caucasian_female', t={
    'head/head-oval': .5, 'nose/nose-scale-vert-incr': .30, 'nose/nose-hump-incr': .45, 'nose/nose-point-down': .3, 'eyes/*-eye-bag-incr': .5, 'eyes/*-eye-corner2-down': .25, 'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-lowerlip-volume-incr': .35, 'mouth/mouth-laugh-lines-in': .5, 'chin/chin-prominent-incr': .25, 'cheek/*-cheek-bones-incr': .5, 'eyebrows/eyebrows-trans-down': .15, 'forehead/forehead-scale-vert-incr': .15}),
 'dov': dict(o=dict(g=1, age=yr(54), muscle=.62, weight=.86, height=.62, prop=.4), skin='middleage_caucasian_male', t={
    'head/head-square': .55, 'head/head-fat-incr': .5, 'nose/nose-scale-horiz-incr': .55, 'nose/nose-scale-vert-incr': .30, 'nose/nose-hump-incr': .35, 'nose/nose-point-width-incr': .8, 'nose/nose-volume-incr': .7, 'eyes/*-eye-bag-incr': .8, 'eyes/*-eye-scale-decr': .15, 'eyes/*-eye-corner2-down': .4, 'neck/neck-double-incr': .6, 'neck/neck-scale-horiz-incr': .4, 'ears/*-ear-scale-incr': .35, 'ears/*-ear-lobe-incr': 1, 'cheek/*-cheek-volume-incr': .5, 'mouth/mouth-laugh-lines-in': .8, 'stomach/stomach-pregnant-incr': .35, 'eyebrows/eyebrows-trans-down': .3}),
 'ada': dict(o=dict(g=0, age=yr(36), muscle=.5, weight=.54, height=.58, cup=.5, firm=.5, race=AFR), skin='middleage_african_female', t={
    'head/head-oval': .7, 'nose/nose-scale-horiz-decr': .18, 'cheek/*-cheek-bones-incr': .7, 'eyes/*-eye-scale-incr': .12, 'mouth/mouth-scale-vert-incr': .1, 'chin/chin-prominent-incr': .2, 'neck/neck-scale-vert-incr': .15, 'forehead/forehead-nubian-incr': .2}),
 'cal': dict(o=dict(g=1, age=yr(49), muscle=.60, weight=.50, height=.60), skin='middleage_caucasian_male', t={
    'head/head-rectangular': .55, 'chin/chin-width-incr': .35, 'chin/chin-cleft-incr': .5, 'chin/chin-prominent-incr': .4, 'cheek/*-cheek-volume-decr': .55, 'cheek/*-cheek-bones-incr': .4, 'nose/nose-hump-incr': .5, 'nose/nose-trans-in': .06, 'nose/nose-scale-vert-incr': .12, 'eyes/*-eye-height2-decr': .28, 'eyes/*-eye-bag-incr': .7, 'eyebrows/eyebrows-trans-down': .45, 'eyebrows/eyebrows-trans-forward': .35, 'mouth/mouth-scale-horiz-incr': .15, 'mouth/mouth-upperlip-volume-decr': .4, 'mouth/mouth-laugh-lines-in': .7, 'ears/*-ear-scale-incr': .12}),
 'priya': dict(o=dict(g=0, age=yr(30), muscle=.48, weight=.47, height=.42, cup=.46, firm=.6, race=(.24, .22, .54)), skin='young_caucasian_female2', t={
    'head/head-oval': .4, 'head/head-diamond': .3, 'eyes/*-eye-scale-incr': .24, 'nose/nose-hump-incr': .32, 'nose/nose-scale-horiz-decr': .12, 'nose/nose-point-width-incr': .4, 'mouth/mouth-lowerlip-volume-incr': .5, 'mouth/mouth-upperlip-volume-incr': .3, 'eyes/*-eye-corner2-up': .22, 'eyebrows/eyebrows-angle-up': .3, 'chin/chin-prominent-incr': .15}),
 'tom': dict(o=dict(g=1, age=yr(39), muscle=.50, weight=.30, height=.70), skin='young_caucasian_male2', t={
    'head/head-scale-vert-incr': .22, 'head/head-oval': .5, 'cheek/*-cheek-volume-decr': 1.0, 'cheek/*-cheek-bones-incr': 1.0, 'nose/nose-scale-vert-incr': .3, 'nose/nose-scale-horiz-decr': .2, 'nose/nose-point-up': .3, 'ears/*-ear-wing-incr': .6, 'ears/*-ear-scale-incr': .2, 'eyes/*-eye-push1-in': .4, 'eyes/*-eye-bag-incr': .9, 'mouth/mouth-scale-horiz-incr': .1, 'mouth/mouth-lowerlip-volume-decr': .3, 'neck/neck-scale-vert-incr': .2, 'neck/neck-scale-horiz-decr': .25, 'chin/chin-height-incr': .15}),
 'june': dict(o=dict(g=0, age=.5, muscle=.60, weight=.44, height=.34, cup=.40, firm=.7, race=(.08, .30, .62)), skin='young_caucasian_female', t={
    'head/head-round': .35, 'nose/nose-scale-vert-decr': .15, 'nose/nose-point-up': .4, 'nose/nose-width3-incr': .2, 'eyes/*-eye-scale-incr': .10, 'cheek/*-cheek-volume-incr': .25, 'mouth/mouth-scale-horiz-incr': .15, 'mouth/mouth-lowerlip-volume-incr': .4, 'eyebrows/eyebrows-angle-down': .1, 'chin/chin-prominent-incr': .25}),
 'walt': dict(o=dict(g=1, age=yr(66), muscle=.42, weight=.50, height=.52), skin='old_caucasian_male', t={
    'head/head-rectangular': .3, 'nose/nose-scale-vert-incr': .35, 'nose/nose-point-down': .5, 'nose/nose-hump-incr': .3, 'nose/nose-volume-incr': .4, 'ears/*-ear-scale-incr': .45, 'ears/*-ear-lobe-incr': 1, 'cheek/*-cheek-volume-decr': .4, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-corner2-down': .5, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-laugh-lines-in': 1, 'neck/neck-double-incr': .3, 'eyebrows/eyebrows-trans-forward': .3}),
 # ---- the people you meet ----
 'ambrose': dict(o=dict(g=1, age=yr(61), muscle=.36, weight=.66, height=.50), skin='middleage_caucasian_male', t={
    'head/head-triangular': .4, 'head/head-fat-incr': .3, 'nose/nose-curve-convex': .8, 'nose/nose-scale-vert-incr': .2, 'nose/nose-scale-horiz-decr': .1, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-height2-decr': .2, 'mouth/mouth-scale-horiz-decr': .15, 'mouth/mouth-laugh-lines-in': 1, 'neck/neck-double-incr': .7, 'chin/chin-prominent-decr': .4, 'cheek/*-cheek-trans-down': .5, 'eyebrows/eyebrows-angle-up': .3}),
 'halloran': dict(o=dict(g=0, age=yr(50), muscle=.5, weight=.62, height=.55, cup=.55, firm=.3), skin='middleage_caucasian_female', t={
    'head/head-square': .4, 'chin/chin-width-incr': .3, 'chin/chin-prominent-incr': .3, 'nose/nose-scale-vert-incr': .15, 'nose/nose-point-up': .2, 'mouth/mouth-scale-horiz-decr': .1, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-angles-down': .3, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-height2-decr': .15, 'cheek/*-cheek-bones-incr': .3, 'mouth/mouth-laugh-lines-in': .8, 'eyebrows/eyebrows-trans-down': .2}),
 'tully': dict(o=dict(g=1, age=yr(64), muscle=.72, weight=.60, height=.52), skin='old_caucasian_male', t={
    'head/head-square': .7, 'nose/nose-width2-incr': 1, 'nose/nose-hump-incr': .7, 'nose/nose-trans-in': .12, 'nose/nose-volume-incr': .8, 'nose/nose-scale-horiz-incr': .3, 'ears/*-ear-scale-incr': .5, 'ears/*-ear-flap-incr': .5, 'chin/chin-width-incr': .5, 'chin/chin-prognathism-incr': .3, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-height2-decr': .35, 'eyebrows/eyebrows-trans-forward': .5, 'neck/neck-scale-horiz-incr': .5, 'mouth/mouth-laugh-lines-in': 1, 'mouth/mouth-scale-horiz-incr': .2}),
 'oduya': dict(o=dict(g=0, age=yr(67), muscle=.40, weight=.80, height=.36, cup=.6, firm=.2, race=AFR), skin='old_african_female', t={
    'head/head-round': .5, 'head/head-fat-incr': .5, 'cheek/*-cheek-volume-incr': .6, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-corner2-down': .3, 'mouth/mouth-laugh-lines-in': 1, 'neck/neck-double-incr': .6, 'nose/nose-scale-horiz-incr': .15}),
 'lund': dict(o=dict(g=1, age=yr(51), muscle=.62, weight=.58, height=.62), skin='middleage_caucasian_male', t={
    'head/head-rectangular': .7, 'chin/chin-bones-incr': .6, 'chin/chin-height-incr': .1, 'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-incr': .7, 'eyes/*-eye-push1-in': .5, 'eyes/*-eye-height2-decr': .3, 'eyebrows/eyebrows-trans-forward': .6, 'eyebrows/eyebrows-trans-down': .3, 'cheek/*-cheek-bones-incr': .5, 'mouth/mouth-upperlip-volume-decr': .6, 'ears/*-ear-scale-incr': .2, 'mouth/mouth-laugh-lines-in': .8}),
 # ---- people it has already happened to ----
 'm1': dict(o=dict(g=1, age=yr(33), muscle=.42, weight=.30, height=.55, race=(0, .15, .85)), skin='young_caucasian_male', t={'head/head-invertedtriangular': .5, 'nose/nose-scale-vert-incr': .2, 'ears/*-ear-wing-incr': .5, 'chin/chin-prominent-decr': .4}),
 'm2': dict(o=dict(g=1, age=yr(47), muscle=.45, weight=.90, height=.50), skin='middleage_caucasian_male', t={'head/head-round': .6, 'head/head-fat-incr': .7, 'neck/neck-double-incr': 1, 'nose/nose-point-up': .5, 'nose/nose-scale-horiz-incr': .3, 'stomach/stomach-pregnant-incr': .4}),
 'm3': dict(o=dict(g=1, age=yr(80), muscle=.32, weight=.38, height=.44), skin='old_caucasian_male', t={'head/head-oval': .6, 'nose/nose-scale-vert-incr': .5, 'nose/nose-point-down': .8, 'ears/*-ear-scale-incr': .8, 'cheek/*-cheek-volume-decr': .8}),
 'm4': dict(o=dict(g=1, age=yr(27), muscle=.72, weight=.46, height=.55, race=ASI), skin='young_asian_male', t={'head/head-square': .3, 'chin/chin-width-incr': .3}),
 'm5': dict(o=dict(g=1, age=yr(35), muscle=.62, weight=.50, height=.62, race=AFR), skin='middleage_african_male', t={'head/head-oval': .5, 'cheek/*-cheek-bones-incr': .6}),
 'f1': dict(o=dict(g=0, age=yr(29), muscle=.40, weight=.34, height=.52, cup=.42, firm=.5), skin='young_caucasian_female', t={'head/head-diamond': .5, 'nose/nose-scale-vert-incr': .1, 'cheek/*-cheek-bones-incr': .6}),
 'f2': dict(o=dict(g=0, age=yr(74), muscle=.36, weight=.78, height=.34, cup=.6, firm=.1), skin='old_caucasian_female', t={'head/head-round': .5, 'neck/neck-double-incr': .8, 'nose/nose-volume-incr': .5, 'cheek/*-cheek-trans-down': .6}),
 'f3': dict(o=dict(g=0, age=yr(44), muscle=.45, weight=.50, height=.42, cup=.45, firm=.4, race=ASI), skin='middleage_asian_female', t={'head/head-oval': .4}),
 # ---- under the ice works: nineteen for forty-two years; and the last of the staff ----
 'm6': dict(o=dict(g=1, age=yr(20), muscle=.34, weight=.16, height=.58), skin='young_caucasian_male', t={'head/head-oval': .5, 'cheek/*-cheek-volume-decr': 1.0, 'cheek/*-cheek-bones-incr': .8, 'cheek/*-cheek-inner-decr': .4, 'eyes/*-eye-push1-in': .7, 'eyes/*-eye-bag-incr': .6, 'ears/*-ear-wing-incr': .6, 'ears/*-ear-scale-incr': .2, 'nose/nose-scale-vert-incr': .15, 'nose/nose-point-up': .2, 'mouth/mouth-lowerlip-volume-decr': .3, 'neck/neck-scale-horiz-decr': .4, 'neck/neck-scale-vert-incr': .2, 'armslegs/*-hand-fingers-length-incr': .3}),
 'marsh': dict(o=dict(g=0, age=yr(79), muscle=.34, weight=.30, height=.42, cup=.40, firm=.1), skin='old_caucasian_female', t={'head/head-oval': .5, 'head/head-rectangular': .3, 'nose/nose-hump-incr': .4, 'nose/nose-scale-vert-incr': .25, 'nose/nose-scale-horiz-decr': .2, 'nose/nose-point-down': .2, 'cheek/*-cheek-bones-incr': .7, 'cheek/*-cheek-volume-decr': .7, 'eyes/*-eye-bag-incr': .6, 'eyes/*-eye-corner2-down': .2, 'mouth/mouth-upperlip-volume-decr': .6, 'mouth/mouth-laugh-lines-in': .6, 'chin/chin-prominent-incr': .25, 'neck/neck-scale-vert-incr': .2, 'neck/neck-scale-horiz-decr': .3}),
 # ---- and what comes after ----
 'loper': dict(o=dict(g=1, age=yr(45), muscle=.78, weight=.02, height=.80), skin='middleage_caucasian_male', t={'head/head-scale-vert-incr': .5, 'head/head-back-scale-depth-incr': .6, 'cheek/*-cheek-volume-decr': 1.6, 'cheek/*-cheek-inner-decr': 1, 'eyes/*-eye-push1-in': 1.4, 'nose/nose-scale-depth-decr': 1.6, 'nose/nose-compression-compress': 1, 'neck/neck-scale-vert-incr': .9, 'neck/neck-scale-horiz-decr': .6, 'torso/torso-scale-depth-decr': .4, 'armslegs/*-hand-scale-incr': .8, 'armslegs/*-hand-fingers-length-incr': 1.6, 'armslegs/*-foot-scale-incr': .5, 'ears/*-ear-scale-decr': 1.2}),
 # the giants: one frame, a face each.  o is as large as the numbers go; the game makes them larger
 'usherB': dict(o=dict(g=1, age=yr(50), muscle=1.0, weight=.60, height=1.0, prop=.55), skin='middleage_caucasian_male', t={**GIANT, 'head/head-rectangular': .7, 'head/head-scale-vert-incr': .5, 'nose/nose-hump-incr': .5, 'nose/nose-scale-vert-incr': .2, 'chin/chin-width-incr': .6, 'chin/chin-prominent-incr': .5}),
 'chand': dict(o=dict(g=1, age=yr(54), muscle=1.0, weight=.80, height=1.0, prop=.45), skin='middleage_caucasian_male', t={**GIANT, 'head/head-square': .9, 'neck/neck-double-incr': .4, 'nose/nose-width2-incr': .8, 'nose/nose-scale-depth-decr': .5, 'nose/nose-volume-incr': .5, 'chin/chin-width-incr': 1.0, 'chin/chin-height-decr': .2, 'chin/chin-prognathism-incr': .5, 'torso/torso-scale-depth-incr': .5}),
 'wick': dict(o=dict(g=1, age=yr(45), muscle=.55, weight=.24, height=.55), skin='middleage_caucasian_male', t={'cheek/*-cheek-volume-decr': 1.4, 'eyes/*-eye-push1-in': .8, 'nose/nose-scale-depth-decr': .8, 'ears/*-ear-scale-decr': .8}),
}
def shapes(c):
    out = {}
    for k, w in c['t'].items():
        for s in (('l', 'r') if '*' in k else ('',)): out[k.replace('*', s)] = w
    return out
# ---------------------------------------------------------------- who is dressed how.  wear: outfits (with one part of them, if only part is worn)
LOOKS = {
 'ines': dict(who='ines', wear=[('male_casualsuit01',)], shoes='shoes01', hair='toigo_blunt_bob_with_bangs', brow='010', lash=2),
 'dov': dict(who='dov', wear=[('male_casualsuit06',)], shoes='shoes02', hair='short04', brow='009'),
 'ada': dict(who='ada', wear=[('male_casualsuit06',)], shoes='shoes02', hair='rehmanpolanski_hair_bun_brown', brow='010', lash=2),
 'cal': dict(who='cal', wear=[('male_casualsuit05',)], shoes='shoes01', hair='short02', brow='004'),
 'priya': dict(who='priya', wear=[('male_casualsuit05',)], shoes='shoes01', hair='ponytail01', brow='001', lash=2),
 'tom': dict(who='tom', wear=[('male_worksuit01',)], shoes='shoes02', hair='short01', brow='001'),
 'june': dict(who='june', wear=[('male_casualsuit02', 0), ('female_sportsuit01', 1)], shoes='shoes02', hair='short03', brow='010', lash=2),
 'walt': dict(who='walt', wear=[('male_elegantsuit01',)], shoes='shoes03', hair='short04', brow='009'),
 'ambrose': dict(who='ambrose', wear=[('toigo_suit_with_dinner_jacket',)], shoes='shoes03', hair='short04', brow='001'),
 'halloran': dict(who='halloran', wear=[('female_elegantsuit01',)], shoes='shoes03', socks=1, hair='rehmanpolanski_hair_bun_brown', brow='010', lash=1),
 'tully': dict(who='tully', wear=[('male_casualsuit01',)], shoes='shoes01', hair='short01', brow='009'),
 'oduya': dict(who='oduya', wear=[('aethelraed_flapper_dress',)], shoes='shoes03', socks=1, hair='', brow='010'),
 'lund': dict(who='lund', wear=[('male_casualsuit05',)], shoes='shoes01', hair='culturalibre_hair_02', brow='004'),
 'patronA': dict(who='m1', wear=[('male_elegantsuit01',)], shoes='shoes03', hair='short02', brow='001'),
 'patronB': dict(who='f1', wear=[('female_elegantsuit01',)], shoes='shoes03', socks=1, hair='toigo_curled_under_bob', brow='010', lash=2),
 'patronC': dict(who='m5', wear=[('male_casualsuit05',)], shoes='shoes02', hair='short01', brow='004'),
 'usher': dict(who='m4', wear=[('toigo_male_double-breasted_suit',)], shoes='shoes03', hair='short02', brow='001'),
 'robe': dict(who='m3', wear=[('mindfront_kimono',)], shoes='shoes03', socks=1, hair='short04', brow='009'),
 'volunteer': dict(who='m2', wear=[('male_casualsuit02',)], shoes='shoes01', hair='short02', brow='001'),
 'evacA': dict(who='m3', t={'head/head-square': .4, 'nose/nose-volume-incr': .8}, wear=[('male_elegantsuit01',)], shoes='shoes01', hair='short04', brow='009'),
 'evacB': dict(who='f2', wear=[('aethelraed_flapper_dress',)], shoes='shoes03', socks=1, hair='rehmanpolanski_hair_bun_brown', brow='010'),
 'fitter': dict(who='m5', t={'head/head-round': .4, 'nose/nose-scale-horiz-incr': .4}, wear=[('male_worksuit01',)], shoes='shoes01', hair='short01', brow='001'),
 'guard': dict(who='m2', t={'head/head-square': .7, 'cheek/*-cheek-volume-decr': .6}, wear=[('toigo_male_double-breasted_suit',)], shoes='shoes03', hair='short02', brow='004'),
 'soldier': dict(who='m4', t={'head/head-oval': .6, 'nose/nose-scale-vert-incr': .3}, wear=[('male_casualsuit05',)], shoes='shoes01', hair='short02', brow='004'),
 'patronD': dict(who='f3', wear=[('male_casualsuit01',)], shoes='shoes01', hair='toigo_curled_under_bob', brow='002', lash=2),
 'kept': dict(who='m6', wear=[('male_casualsuit06',)], shoes='', hair='short02', brow='001'),
 'marsh': dict(who='marsh', wear=[('female_elegantsuit01',)], shoes='shoes03', socks=1, hair='rehmanpolanski_hair_bun_brown', brow='010'),
 'loper': dict(who='loper', wear=[('male_casualsuit06',)], shoes='', hair='', brow='001'),
 'usherB': dict(who='usherB', wear=[('male_casualsuit02', 1)], shoes='shoes01', socks=1, hair='', brow='', bare=1.0, big=(.050, 1.16, 1.14, 1.14, 1.16)),
 'chand': dict(who='chand', wear=[('male_casualsuit02', 1)], shoes='shoes02', socks=1, hair='', brow='', bare=1.0, big=(.060, 1.22, 1.24, 1.22, 1.2)),
 'wick': dict(who='wick', wear=[('male_casualsuit01',)], shoes='shoes01', hair='', brow='001'),
}
