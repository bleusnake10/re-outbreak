/* ---------- how the four of them carry themselves ----------
   Before the second form. Each has a weight of its own: the prototype hangs from its shoulders, the Enforcer walks like a man who
   has been told to walk, Thorne drags what his arm has become, and Nemesis-X carries its winch the way you would carry a tray.    */
function poseHunter(f, r, time) {
  const t = f.t, id = f.id, ty = f.ty, L = J.aL, R = J.aR, run = smooth(2, 4, f.sp), amp = smooth(0, .5, f.sp), S = Math.sin(f.ph) * amp, br = Math.sin(time * 1.5 + id), sw = f.swp || 0, rest = f.ll && f.sp < .2, c = f.st === 'chase' && f.known > 0 ? 1 : 0; let k = 9;
  if (f.inh) return poseHole_(r, time); walkPose(r, f.ph, amp * .82, run * .8, 1.5);
  if (ty === 'apex') r.root(0, -.035, 0, .03 + .05 * run).r(J.spine, .15 + .02 * br + .10 * run).r(J.chest, .09 + .016 * br, .07 * S).r(J.neck, -.10, sw * .6, .04 * br).r(J.head, .03).r(L, -.10, 0, .24 + .02 * br).r(R, -.10, 0, -.24 - .02 * br).r(J.fL, -.42 + .08 * S).r(J.fR, -.42 - .08 * S).r(J.hL, .16).r(J.hR, .16);
  else if (ty === 'enforcer') r.r(J.spine, .02 + .008 * br).r(J.chest, .01, .05 * S).r(J.neck, .13 * c + .03, sw * .8).r(J.head, .05, 0, rest ? .2 : 0).r(L, .03, 0, .15).r(R, .03, 0, -.15).r(J.fL, -.24).r(J.fR, -.24).r(J.hL, .08).r(J.hR, .08);
  else if (ty === 'thorne') r.root(0, -.05, 0, .04, 0, -.06).r(J.spine, .22 + .03 * br, 0, -.10).r(J.chest, .10 + .03 * br, .10 * S).r(J.neck, -.12, sw * .6, .22 + .08 * Math.sin(time * 2.3)).r(J.head, -.02, 0, .10 * Math.sin(time * 5.1) * (Math.sin(time * .8) > .7 ? 1 : 0)).r(L, -.55 + .05 * br, -.38, .02).r(J.fL, -1.38).r(J.hL, .3).r(R, -.02 + .10 * S, 0, -.32).r(J.fR, -.18);
  else r.root(0, -.01, 0, .02 + .06 * run).r(J.spine, .07 + .012 * br + .08 * run).r(J.chest, .03, .05 * S - .10).r(J.neck, .02, sw * .8 + .08).r(J.head, .03, 0, rest ? .22 : 0).r(L, -.05, 0, .20).r(J.fL, -.36).r(J.hL, .1).r(R, -.34 - .10 * run, .06, -.17).r(J.fR, -1.05 + .03 * br);
  if (rest) { if (ty === 'apex') r.r(R, .62, 0, -.42).r(J.fR, -1.35).r(J.neck, .36, -.3).r(J.head, .12); else r.r(J.neck, .26, 0, .12); }
  const u = smooth(0, .34, t);
  if (f.st === 'bang') { k = 16; const q = Math.sin(time * 5.5 + id); r.r(L, -1.3 - .55 * q).r(R, -1.3 + .55 * q).r(J.spine, .15 * Math.abs(q)).r(J.chest, 0, .2 * q); return k; }
  if (f.st === 'wind') { k = 10;
    if (f.atk === 1) r.r(R, -.62 * u, -1.25 * u, -.42 * u).r(J.fR, -.50 * u).r(J.chest, -.04 * u, -.74 * u).r(J.spine, -.10 * u, -.18 * u).r(J.neck, 0, .62 * u).r(L, -.45 * u, -.30 * u, .22 * u).r(J.fL, -.35 * u).r(J.tR, .18 * u).r(J.tL, -.16 * u);
    else if (f.atk === 3) r.r(L, -.62 * u, 1.25 * u, .42 * u).r(J.fL, -.50 * u).r(J.chest, -.04 * u, .74 * u).r(J.spine, -.10 * u, .18 * u).r(J.neck, 0, -.62 * u).r(R, -.45 * u, .30 * u, -.22 * u).r(J.fR, -.25 * u).r(J.tL, .18 * u).r(J.tR, -.16 * u);
    else if (f.atk === 4) { const q = Math.sin(time * 17) * .02; r.root(0, -.20 * u, 0, .18 * u).r(J.spine, .40 * u + q).r(J.chest, .10 * u, .42 * u).r(J.neck, -.46 * u, -.34 * u).r(L, -.95 * u, -.35 * u, .1).r(J.fL, -1.2 * u).r(R, .62 * u, 0, -.28 * u).r(J.fR, -.5 * u).r(J.tL, -.85 * u).r(J.sL, 1.0 * u).r(J.tR, .18 * u).r(J.sR, .62 * u).r(J.ftL, -.18 * u).r(J.ftR, .3 * u); }
    else if (f.atk === 5) r.r(R, -1.15 * u, .04 * u, .08 * u).r(J.fR, .98 * u).r(J.chest, 0, -.34 * u).r(J.spine, -.06 * u, -.10 * u).r(J.neck, .02, .40 * u).r(L, -1.10 * u, -.62 * u, .02).r(J.fL, -.62 * u).r(J.tL, -.20 * u).r(J.sL, .22 * u).r(J.tR, .16 * u);
    else if (f.atk === 6) r.r(R, .78 * u, -.22 * u, -.20 * u).r(J.fR, -1.45 * u).r(J.chest, 0, -.62 * u).r(J.spine, -.12 * u, -.16 * u).r(J.neck, 0, .55 * u).r(L, -.5 * u, .15 * u).r(J.fL, .55 * u).r(J.tR, .2 * u).r(J.tL, -.2 * u);
    else r.r(L, -2.45 * u, -.12 * u, .16 * u).r(R, -2.45 * u, .12 * u, -.16 * u).r(J.fL, -.35 * u).r(J.fR, (ty === 'nemesis' ? .6 : -.35) * u).r(J.spine, -.38 * u).r(J.chest, -.14 * u).r(J.neck, .26 * u);
    return k; }
  if (f.st === 'strike') {
    if (f.atk === 4) { k = 18; r.root(0, -.10, 0, .26).r(J.spine, .32).r(J.chest, .06, .46).r(J.neck, -.44, -.36).r(L, -.85, -.42, .05).r(J.fL, -1.25).r(R, .30 - .5 * S, 0, -.30).r(J.fR, -.7); return k; }
    k = 24; const e = t < .46 ? 1 : 1 - smooth(.46, 1.05, t);
    if (f.atk === 1) r.r(R, -1.0 * e, 1.22 * e, -.05 * e).r(J.fR, (ty === 'nemesis' ? .85 : .20) * e).r(J.chest, .10 * e, .84 * e).r(J.spine, .24 * e, .12 * e).r(J.neck, -.10 * e, -.58 * e).r(L, .22 * e, 0, .2 * e).r(J.tL, -.34 * e).r(J.sL, .30 * e).root(0, -.07 * e);
    else if (f.atk === 3) r.r(L, -1.0 * e, -1.22 * e, .05 * e).r(J.fL, .20 * e).r(J.chest, .10 * e, -.84 * e).r(J.spine, .24 * e, -.12 * e).r(J.neck, -.10 * e, .58 * e).r(R, .18 * e, 0, -.2 * e).r(J.tR, -.34 * e).r(J.sR, .30 * e).root(0, -.07 * e);
    else if (f.atk === 5) { const j = Math.exp(-t * 7), w = 1 - smooth(1.0, 1.25, t), q = Math.sin(time * 15) * .03 * w; r.r(R, (-1.15 + .30 * j) * w, .04, .08).r(J.fR, (.98 - .25 * j) * w).r(J.chest, -.10 * j, (-.34 - .10 * j) * w).r(J.spine, -.06 * w - .10 * j + q).r(J.neck, .02, .40 * w).r(L, -1.10 * w, -.62 * w + q * 3).r(J.fL, -.62 * w); }
    else if (f.atk === 6) r.r(R, (ty === 'thorne' ? -2.02 : -1.40) * e, (ty === 'thorne' ? -.78 : .22) * e, .10 * e).r(J.fR, .12 * e).r(J.chest, .12 * e, .70 * e).r(J.spine, .36 * e, .16 * e).r(J.neck, -.25 * e, -.55 * e).r(L, .9 * e, 0, .5 * e).r(J.fL, .6 * e).r(J.tL, -.55 * e).r(J.sL, .55 * e).r(J.tR, .30 * e).root(0, -.13 * e, .10 * e);
    else r.r(L, -1.0 * e, -.15 * e).r(R, -1.0 * e, .15 * e).r(J.fL, .15 * e).r(J.fR, (ty === 'nemesis' ? .8 : .15) * e).r(J.spine, .74 * e).r(J.chest, .22 * e).r(J.neck, -.45 * e).r(J.tL, -.5 * e).r(J.sL, .7 * e).r(J.tR, -.2 * e).r(J.sR, .5 * e).root(0, -.17 * e, 0, .05 * e);
    return k; }
  if (f.st === 'haul') { k = 14; const q = Math.max(0, Math.sin(t * 5)); r.root(0, -.06, -.04 * q, -.05 - .05 * q).r(R, -1.0 + .22 * q, .05, .06).r(J.fR, .85 - .45 * q).r(J.chest, -.06 * q, -.30 - .20 * q).r(J.spine, -.08 - .08 * q).r(J.neck, .10, .42).r(L, -1.15, -.66).r(J.fL, -.70 - .25 * q).r(J.tL, -.34).r(J.sL, .40).r(J.tR, .16).r(J.sR, .2); return k; }
  if (f.st === 'stagger') { k = 15; const e = smooth(0, .22, t) * smooth(f.dur, f.dur - .55, t); r.root(0, -.26 * e, 0, .06 * e).r(J.spine, .58 * e, .08 * Math.sin(time * 6) * e).r(J.chest, .18 * e).r(J.neck, .30 * e).r(J.tL, -.85 * e).r(J.sL, 1.0 * e).r(J.tR, -.10 * e).r(J.sR, 1.05 * e).r(J.ftR, .4 * e).r(L, -.45 * e, -.35 * e, -.1 * e).r(J.fL, -.9 * e).r(R, .25 * e, 0, -.12 * e).r(J.fR, .1 * e); }
  return k;
}
/* in a hole as deep as he is. One arm is over the edge, and holding on. The other one is for you: V.enT counts down to it, and V.enS is how long ago it started */
function poseHole_(r, time) {
  const V = G.v, t = V.enS, br = Math.sin(time * 1.1), w = t === undefined ? smooth(1.15, .25, V.enT ?? 9) : 0, e = t === undefined ? 0 : t < .16 ? smooth(0, .16, t) : 1 - smooth(.62, 1.25, t), b = t === undefined || t > .16 ? 0 : 1 - smooth(0, .16, t), q = w + b;
  r.root(0, 0, .10 + .10 * e, .10 + .06 * e - .05 * q).r(J.tL, .12).r(J.tR, .05).r(J.sL, .2).r(J.sR, .3).r(J.spine, .16 + .012 * br + .26 * e - .14 * q, -.10 * q + .12 * e).r(J.chest, .08 + .014 * br + .14 * e, .10 - .52 * q + .46 * e).r(J.neck, -.24 - .16 * e, .42 * q - .36 * e).r(J.head, -.10);
  r.r(J.aL, -.92 + .03 * br, -.34, .30).r(J.fL, -.70 - .03 * br).r(J.hL, -.30).r(J.aR, lerp(lerp(-.80, -2.62, q), -2.16, e), lerp(.30, .05, q), lerp(lerp(-.34, -.50, q), -.10, e)).r(J.fR, lerp(lerp(-.86, -.36, q), -.10, e)).r(J.hR, lerp(-.30, .22, e)); return t === undefined ? 8 : 26;
}
