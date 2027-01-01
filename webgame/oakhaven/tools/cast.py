"""Who everybody is, in numbers: the build and face of each person in Oakhaven.
   o = overall build (0..1); t = finer shaping, by the name of the shape and how much of it.  '*' in a name means both sides."""
def yr(y): return .5 + (y - 25) / 130.
CAU, AFR, ASI = (0, 0, 1), (1, 0, 0), (0, 1, 0)
GIANT = {'eyebrows/eyebrows-trans-forward': 1.3, 'eyebrows/eyebrows-trans-down': .7, 'eyebrows/eyebrows-angle-down': .5, 'eyes/*-eye-push1-in': 1.3, 'eyes/*-eye-height2-decr': .25, 'eyes/*-eye-bag-incr': 1, 'cheek/*-cheek-volume-decr': 1.3, 'cheek/*-cheek-bones-incr': 1.1, 'cheek/*-cheek-inner-decr': .8, 'chin/chin-bones-incr': .8,
    'mouth/mouth-scale-horiz-incr': .45, 'mouth/mouth-upperlip-volume-decr': 1.2, 'mouth/mouth-lowerlip-volume-decr': .9, 'mouth/mouth-angles-down': .6, 'mouth/mouth-laugh-lines-in': 1, 'forehead/forehead-temple-decr': .6, 'neck/neck-scale-horiz-incr': 1.0, 'neck/neck-scale-depth-incr': .8, 'neck/neck-back-scale-depth-incr': .6, 'ears/*-ear-scale-decr': .7,
    'torso/torso-vshape-incr': 1.0, 'torso/torso-scale-horiz-incr': .9, 'torso/torso-muscle-dorsi-incr': 1, 'torso/torso-muscle-pectoral-incr': 1, 'armslegs/*-upperarm-shoulder-muscle-incr': 1, 'armslegs/*-upperarm-muscle-incr': .8, 'armslegs/*-lowerarm-muscle-incr': 1, 'armslegs/*-hand-scale-incr': 1.1, 'armslegs/*-hand-fingers-length-incr': .9, 'armslegs/*-foot-scale-incr': .8}
CAST = {
 # ---- Vanguard ----
 'valerie': dict(o=dict(g=0, age=yr(31), muscle=.64, weight=.45, height=.54, cup=.42, firm=.6, race=(.06, .20, .74)), skin='young_caucasian_female2', t={
    'head/head-oval': .4, 'head/head-diamond': .25, 'cheek/*-cheek-bones-incr': .75, 'cheek/*-cheek-volume-decr': .2, 'nose/nose-scale-vert-incr': .12, 'nose/nose-hump-incr': .22, 'nose/nose-point-up': .12, 'nose/nose-scale-horiz-decr': .1, 'eyes/*-eye-scale-incr': .12, 'eyes/*-eye-corner2-up': .18, 'eyes/*-eye-bag-incr': .25, 'mouth/mouth-scale-horiz-incr': .12, 'mouth/mouth-lowerlip-volume-incr': .35, 'chin/chin-prominent-incr': .35, 'chin/chin-width-incr': .12, 'eyebrows/eyebrows-trans-down': .25, 'neck/neck-scale-vert-incr': .1}),
 'theo': dict(o=dict(g=1, age=yr(34), muscle=.56, weight=.47, height=.64), skin='young_caucasian_male', t={
    'head/head-oval': .5, 'nose/nose-scale-vert-incr': .24, 'nose/nose-hump-incr': .32, 'nose/nose-scale-horiz-decr': .08, 'eyes/*-eye-corner2-down': .32, 'eyes/*-eye-scale-incr': .10, 'eyes/*-eye-bag-incr': .5, 'mouth/mouth-scale-horiz-incr': .16, 'mouth/mouth-lowerlip-volume-incr': .15, 'cheek/*-cheek-bones-incr': .3, 'ears/*-ear-wing-incr': .25, 'ears/*-ear-scale-incr': .12, 'chin/chin-prominent-incr': .1, 'mouth/mouth-laugh-lines-in': .4}),
 'vance': dict(o=dict(g=1, age=yr(57), muscle=.58, weight=.64, height=.68), skin='middleage_caucasian_male', t={
    'head/head-square': .4, 'head/head-fat-incr': .25, 'nose/nose-scale-vert-incr': .22, 'nose/nose-scale-horiz-incr': .2, 'nose/nose-hump-incr': .15, 'nose/nose-point-width-incr': .4, 'eyes/*-eye-bag-incr': .85, 'eyes/*-eye-height2-decr': .22, 'eyes/*-eye-corner2-down': .15, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-laugh-lines-in': .9, 'neck/neck-double-incr': .5, 'chin/chin-width-incr': .35, 'eyebrows/eyebrows-trans-forward': .45, 'ears/*-ear-scale-incr': .25, 'forehead/forehead-scale-vert-incr': .15}),
 'ruth': dict(o=dict(g=0, age=yr(46), muscle=.50, weight=.52, height=.50, cup=.45, firm=.35), skin='middleage_caucasian_female', t={
    'head/head-rectangular': .35, 'nose/nose-scale-vert-incr': .2, 'nose/nose-hump-incr': .1, 'cheek/*-cheek-bones-incr': .45, 'eyes/*-eye-bag-incr': .7, 'eyes/*-eye-height2-decr': .1, 'mouth/mouth-laugh-lines-in': .7, 'mouth/mouth-scale-horiz-incr': .28, 'mouth/mouth-upperlip-volume-decr': .3, 'chin/chin-prominent-incr': .35, 'chin/chin-cleft-incr': .3}),
 # ---- the precinct ----
 'marcus': dict(o=dict(g=1, age=.5, muscle=.66, weight=.46, height=.64, race=AFR), skin='young_african_male', t={
    'head/head-oval': .45, 'cheek/*-cheek-bones-incr': .4, 'nose/nose-scale-horiz-decr': .12, 'nose/nose-scale-vert-incr': .08, 'chin/chin-width-incr': .25, 'chin/chin-prominent-incr': .15, 'mouth/mouth-scale-horiz-incr': .08, 'eyes/*-eye-scale-incr': .14, 'ears/*-ear-scale-incr': .1, 'eyebrows/eyebrows-trans-down': .1}),
 'elena': dict(o=dict(g=0, age=yr(27), muscle=.56, weight=.42, height=.42, cup=.40, firm=.65), skin='young_caucasian_female', t={
    'head/head-oval': .4, 'head/head-round': .12, 'nose/nose-scale-vert-incr': .12, 'nose/nose-hump-incr': .2, 'eyes/*-eye-corner2-down': .2, 'eyes/*-eye-scale-incr': .22, 'mouth/mouth-scale-horiz-incr': .16, 'mouth/mouth-lowerlip-volume-incr': .42, 'cheek/*-cheek-volume-incr': .12, 'cheek/*-cheek-bones-incr': .25, 'chin/chin-prominent-incr': .2, 'ears/*-ear-wing-incr': .15}),
 'pike': dict(o=dict(g=1, age=yr(63), muscle=.38, weight=.34, height=.68), skin='old_caucasian_male', t={
    'head/head-rectangular': .5, 'head/head-scale-vert-incr': .22, 'cheek/*-cheek-volume-decr': .7, 'cheek/*-cheek-bones-incr': .5, 'nose/nose-scale-vert-incr': .42, 'nose/nose-hump-incr': .5, 'nose/nose-point-down': .4, 'nose/nose-scale-horiz-decr': .2, 'eyes/*-eye-bag-incr': .8, 'eyes/*-eye-height2-decr': .3, 'mouth/mouth-upperlip-volume-decr': .7, 'mouth/mouth-laugh-lines-in': .8, 'neck/neck-scale-vert-incr': .2, 'ears/*-ear-scale-incr': .28}),
 'kira': dict(o=dict(g=0, age=yr(33), muscle=.50, weight=.40, height=.66, cup=.42, firm=.6), skin='young_caucasian_female2', t={
    'head/head-diamond': .5, 'cheek/*-cheek-bones-incr': .95, 'cheek/*-cheek-volume-decr': .35, 'nose/nose-scale-horiz-decr': .26, 'nose/nose-scale-vert-incr': .10, 'nose/nose-point-up': .1, 'eyes/*-eye-corner2-up': .28, 'eyes/*-eye-height2-decr': .16, 'mouth/mouth-upperlip-volume-incr': .2, 'mouth/mouth-lowerlip-volume-incr': .3, 'chin/chin-prominent-incr': .3, 'chin/chin-width-decr': .2, 'eyebrows/eyebrows-angle-up': .4, 'neck/neck-scale-vert-incr': .25}),
 'thorne': dict(o=dict(g=1, age=yr(49), muscle=.36, weight=.34, height=.66), skin='middleage_caucasian_male', t={
    'head/head-invertedtriangular': .4, 'forehead/forehead-scale-vert-incr': .5, 'forehead/forehead-temple-decr': .4, 'cheek/*-cheek-volume-decr': .9, 'cheek/*-cheek-bones-incr': .6, 'nose/nose-scale-vert-incr': .3, 'nose/nose-curve-convex': .4, 'nose/nose-scale-horiz-decr': .15, 'eyes/*-eye-push1-in': .5, 'eyes/*-eye-bag-incr': 1, 'mouth/mouth-upperlip-volume-decr': .4, 'mouth/mouth-laugh-lines-in': .6, 'chin/chin-prominent-decr': .1, 'neck/neck-scale-horiz-decr': .3}),
 'maya': dict(o=dict(child=1, g=0, muscle=.5, weight=.42, height=.5), skin='young_caucasian_female', t={'eyes/*-eye-corner2-down': .1, 'ears/*-ear-wing-incr': .2}),
 # ---- the relief column ----
 'mateo': dict(o=dict(g=1, age=yr(36), muscle=.80, weight=.62, height=.70, race=(.14, .16, .70)), skin='young_caucasian_male2', t={
    'head/head-square': .5, 'chin/chin-width-incr': .5, 'chin/chin-prominent-incr': .2, 'nose/nose-width2-incr': .4, 'nose/nose-scale-horiz-incr': .3, 'nose/nose-hump-incr': .25, 'nose/nose-scale-vert-incr': .1, 'cheek/*-cheek-bones-incr': .35, 'eyes/*-eye-corner2-down': .28, 'eyes/*-eye-bag-incr': .5, 'mouth/mouth-scale-horiz-incr': .2, 'mouth/mouth-lowerlip-volume-incr': .35, 'neck/neck-scale-horiz-incr': .45, 'eyebrows/eyebrows-trans-forward': .35}),
 'viktor': dict(o=dict(g=1, age=yr(50), muscle=.50, weight=.40, height=.66), skin='middleage_caucasian_male', t={
    'head/head-invertedtriangular': .3, 'head/head-rectangular': .35, 'cheek/*-cheek-volume-decr': .6, 'cheek/*-cheek-bones-incr': .75, 'nose/nose-scale-horiz-decr': .3, 'nose/nose-point-down': .4, 'nose/nose-scale-vert-incr': .2, 'eyes/*-eye-height2-decr': .38, 'eyes/*-eye-scale-decr': .15, 'mouth/mouth-upperlip-volume-decr': .8, 'mouth/mouth-lowerlip-volume-decr': .4, 'mouth/mouth-scale-horiz-decr': .1, 'chin/chin-prominent-incr': .35, 'chin/chin-height-incr': .1, 'eyebrows/eyebrows-trans-down': .2}),
 'kane': dict(o=dict(g=0, age=yr(50), muscle=.5, weight=.62, height=.55, cup=.55, firm=.3), skin='middleage_caucasian_female', t={
    'head/head-square': .4, 'chin/chin-width-incr': .3, 'chin/chin-prominent-incr': .3, 'nose/nose-scale-vert-incr': .15, 'nose/nose-point-up': .2, 'mouth/mouth-scale-horiz-decr': .1, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-angles-down': .3, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-height2-decr': .15, 'cheek/*-cheek-bones-incr': .3, 'mouth/mouth-laugh-lines-in': .8, 'eyebrows/eyebrows-trans-down': .2}),
 'moss': dict(o=dict(g=1, age=yr(51), muscle=.62, weight=.58, height=.62), skin='middleage_caucasian_male', t={
    'head/head-rectangular': .7, 'chin/chin-bones-incr': .6, 'chin/chin-height-incr': .1, 'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-incr': .7, 'eyes/*-eye-push1-in': .5, 'eyes/*-eye-height2-decr': .3, 'eyebrows/eyebrows-trans-forward': .6, 'eyebrows/eyebrows-trans-down': .3, 'cheek/*-cheek-bones-incr': .5, 'mouth/mouth-upperlip-volume-decr': .6, 'ears/*-ear-scale-incr': .2, 'mouth/mouth-laugh-lines-in': .8}),
 'tanner': dict(o=dict(g=1, age=yr(66), muscle=.42, weight=.50, height=.52), skin='old_caucasian_male', t={
    'head/head-rectangular': .3, 'nose/nose-scale-vert-incr': .35, 'nose/nose-point-down': .5, 'nose/nose-hump-incr': .3, 'nose/nose-volume-incr': .4, 'ears/*-ear-scale-incr': .45, 'ears/*-ear-lobe-incr': 1, 'cheek/*-cheek-volume-decr': .4, 'eyes/*-eye-bag-incr': 1, 'eyes/*-eye-corner2-down': .5, 'mouth/mouth-upperlip-volume-decr': .5, 'mouth/mouth-laugh-lines-in': 1, 'neck/neck-double-incr': .3, 'eyebrows/eyebrows-trans-forward': .3}),
 # ---- people it has already happened to ----
 'm1': dict(o=dict(g=1, age=yr(33), muscle=.42, weight=.30, height=.55, race=(0, .15, .85)), skin='young_caucasian_male', t={'head/head-invertedtriangular': .5, 'nose/nose-scale-vert-incr': .2, 'ears/*-ear-wing-incr': .5, 'chin/chin-prominent-decr': .4}),
 'm2': dict(o=dict(g=1, age=yr(47), muscle=.45, weight=.90, height=.50), skin='middleage_caucasian_male', t={'head/head-round': .6, 'head/head-fat-incr': .7, 'neck/neck-double-incr': 1, 'nose/nose-point-up': .5, 'nose/nose-scale-horiz-incr': .3, 'stomach/stomach-pregnant-incr': .4}),
 'm3': dict(o=dict(g=1, age=yr(80), muscle=.32, weight=.38, height=.44), skin='old_caucasian_male', t={'head/head-oval': .6, 'nose/nose-scale-vert-incr': .5, 'nose/nose-point-down': .8, 'ears/*-ear-scale-incr': .8, 'cheek/*-cheek-volume-decr': .8}),
 'm4': dict(o=dict(g=1, age=yr(27), muscle=.72, weight=.46, height=.55, race=ASI), skin='young_asian_male', t={'head/head-square': .3, 'chin/chin-width-incr': .3}),
 'm5': dict(o=dict(g=1, age=yr(35), muscle=.62, weight=.50, height=.62, race=AFR), skin='middleage_african_male', t={'head/head-oval': .5, 'cheek/*-cheek-bones-incr': .6}),
 'm6': dict(o=dict(g=1, age=yr(20), muscle=.34, weight=.16, height=.58), skin='young_caucasian_male', t={'head/head-oval': .5, 'cheek/*-cheek-volume-decr': 1.0, 'cheek/*-cheek-bones-incr': .8, 'cheek/*-cheek-inner-decr': .4, 'eyes/*-eye-push1-in': .7, 'eyes/*-eye-bag-incr': .6, 'ears/*-ear-wing-incr': .6, 'ears/*-ear-scale-incr': .2, 'nose/nose-scale-vert-incr': .15, 'nose/nose-point-up': .2, 'mouth/mouth-lowerlip-volume-decr': .3, 'neck/neck-scale-horiz-decr': .4, 'neck/neck-scale-vert-incr': .2, 'armslegs/*-hand-fingers-length-incr': .3}),
 'f1': dict(o=dict(g=0, age=yr(29), muscle=.40, weight=.34, height=.52, cup=.42, firm=.5), skin='young_caucasian_female', t={'head/head-diamond': .5, 'nose/nose-scale-vert-incr': .1, 'cheek/*-cheek-bones-incr': .6}),
 'f2': dict(o=dict(g=0, age=yr(74), muscle=.36, weight=.78, height=.34, cup=.6, firm=.1), skin='old_caucasian_female', t={'head/head-round': .5, 'neck/neck-double-incr': .8, 'nose/nose-volume-incr': .5, 'cheek/*-cheek-trans-down': .6}),
 'f3': dict(o=dict(g=0, age=yr(44), muscle=.45, weight=.50, height=.42, cup=.45, firm=.4, race=ASI), skin='middleage_asian_female', t={'head/head-oval': .4}),
 # ---- and what comes after ----
 'loper': dict(o=dict(g=1, age=yr(45), muscle=.78, weight=.02, height=.80), skin='middleage_caucasian_male', t={'head/head-scale-vert-incr': .5, 'head/head-back-scale-depth-incr': .6, 'cheek/*-cheek-volume-decr': 1.6, 'cheek/*-cheek-inner-decr': 1, 'eyes/*-eye-push1-in': 1.4, 'nose/nose-scale-depth-decr': 1.6, 'nose/nose-compression-compress': 1, 'neck/neck-scale-vert-incr': .9, 'neck/neck-scale-horiz-decr': .6, 'torso/torso-scale-depth-decr': .4, 'armslegs/*-hand-scale-incr': .8, 'armslegs/*-hand-fingers-length-incr': 1.6, 'armslegs/*-foot-scale-incr': .5, 'ears/*-ear-scale-decr': 1.2}),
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
VAN = dict(wear=[('male_casualsuit03',)], shoes='shoes04', boots=1)
LAB = dict(wear=[('male_elegantsuit01',)], shoes='shoes03')
LOOKS = {
 'valerie': dict(who='valerie', hair='elvs_reverse_french_braid_bun', brow='001', lash=2, **VAN),
 'theo': dict(who='theo', hair='short02', brow='004', **VAN),
 'vance': dict(who='vance', wear=[('toigo_male_double-breasted_suit',)], shoes='shoes04', hair='short04', brow='009'),
 'ruth': dict(who='ruth', wear=[('male_casualsuit05',)], shoes='shoes04', hair='ponytail01', brow='010', lash=1),
 'moss': dict(who='moss', hair='short01', brow='004', **VAN),
 'kane': dict(who='kane', hair='rehmanpolanski_hair_bun_brown', brow='010', lash=1, **VAN),
 'marcus': dict(who='marcus', wear=[('male_casualsuit03',)], shoes='shoes04', hair='short01', brow='004'),
 'elena': dict(who='elena', wear=[('male_casualsuit05',)], shoes='shoes05', hair='short03', brow='001', lash=2),
 'pike': dict(who='pike', wear=[('toigo_male_double-breasted_suit',)], shoes='shoes03', hair='short04', brow='009'),
 'tanner': dict(who='tanner', wear=[('male_casualsuit03',)], shoes='shoes04', hair='short04', brow='009'),
 'kira': dict(who='kira', wear=[('toigo_female_double-breasted_suit',)], shoes='shoes03', hair='culturalibre_hair_02', brow='001', lash=2),
 'thorne': dict(who='thorne', hair='short04', brow='001', **LAB),
 'maya': dict(who='maya', wear=[('male_casualsuit02',)], shoes='shoes02', hair='elvs_double_mh_braid', brow='001', lash=2),
 'mateo': dict(who='mateo', hair='short02', brow='009', **VAN),
 'viktor': dict(who='viktor', hair='short04', brow='004', **VAN),
 # the house
 'butler': dict(who='m3', wear=[('toigo_suit_with_dinner_jacket',)], shoes='shoes03', hair='short04', brow='009'),
 'maid': dict(who='f3', wear=[('female_elegantsuit01',)], shoes='shoes03', socks=1, hair='rehmanpolanski_hair_bun_brown', brow='002', lash=2),
 'cook': dict(who='m2', wear=[('male_casualsuit02',)], shoes='shoes04', hair='short02', brow='001'),
 'keeper': dict(who='m1', wear=[('male_worksuit01',)], shoes='shoes01', hair='short02', brow='001'),
 'robe': dict(who='m3', t={'head/head-square': .3, 'nose/nose-volume-incr': .6}, wear=[('mindfront_kimono',)], shoes='', hair='short04', brow='009'),
 'scoutA': dict(who='m5', hair='short01', brow='004', **VAN),
 'scoutB': dict(who='m4', hair='short02', brow='001', **VAN),
 # the laboratories
 'docA': dict(who='m1', t={'head/head-oval': .5, 'nose/nose-scale-vert-incr': .3}, hair='short02', brow='001', **LAB),
 'docB': dict(who='f1', hair='toigo_curled_under_bob', brow='010', lash=2, **LAB),
 'test': dict(who='m6', wear=[('male_casualsuit06',)], shoes='', hair='short02', brow='001'),
 # the precinct
 'copA': dict(who='m2', t={'head/head-square': .7, 'cheek/*-cheek-volume-decr': .5}, wear=[('male_casualsuit03',)], shoes='shoes04', hair='short02', brow='004'),
 'copB': dict(who='f1', t={'head/head-square': .3, 'nose/nose-scale-vert-incr': .2}, wear=[('male_casualsuit03',)], shoes='shoes04', hair='rehmanpolanski_hair_bun_brown', brow='010', lash=1),
 'inmate': dict(who='m4', wear=[('male_casualsuit06',)], shoes='shoes02', hair='short01', brow='004'),
 # the town
 'townA': dict(who='m1', wear=[('male_elegantsuit01',)], shoes='shoes03', hair='short02', brow='001'),
 'townB': dict(who='f1', t={'nose/nose-hump-incr': .3, 'head/head-oval': .4}, wear=[('female_casualsuit01',)], shoes='shoes05', hair='toigo_curled_under_bob', brow='010', lash=2),
 'townC': dict(who='m5', t={'head/head-square': .4}, wear=[('male_casualsuit05',)], shoes='shoes02', hair='short01', brow='004'),
 'townD': dict(who='f3', wear=[('male_casualsuit01',)], shoes='shoes01', hair='toigo_curled_under_bob', brow='002', lash=2),
 'townE': dict(who='m3', t={'head/head-square': .4, 'nose/nose-volume-incr': .8}, wear=[('male_casualsuit04',)], shoes='shoes02', hair='short04', brow='009'),
 'townF': dict(who='f2', wear=[('aethelraed_flapper_dress',)], shoes='shoes03', socks=1, hair='rehmanpolanski_hair_bun_brown', brow='010'),
 'fitter': dict(who='m5', t={'head/head-round': .4, 'nose/nose-scale-horiz-incr': .4}, wear=[('male_worksuit01',)], shoes='shoes01', hair='short01', brow='001'),
 'watch': dict(who='m2', t={'head/head-round': .3}, wear=[('toigo_male_double-breasted_suit',)], shoes='shoes03', hair='short02', brow='004'),
 'merc': dict(who='m4', t={'head/head-oval': .6, 'nose/nose-scale-vert-incr': .3}, hair='short02', brow='004', **VAN),
 # what comes after
 'loper': dict(who='loper', wear=[('male_casualsuit06',)], shoes='', hair='', brow='001'),
 'usherB': dict(who='usherB', wear=[('male_casualsuit02', 1)], shoes='shoes01', socks=1, hair='', brow='', bare=1.0, big=(.050, 1.16, 1.14, 1.14, 1.16)),
 'chand': dict(who='chand', wear=[('male_casualsuit02', 1)], shoes='shoes02', socks=1, hair='', brow='', bare=1.0, big=(.060, 1.22, 1.24, 1.22, 1.2)),
 'wick': dict(who='wick', wear=[('male_casualsuit01',)], shoes='shoes01', hair='', brow='001'),
}
