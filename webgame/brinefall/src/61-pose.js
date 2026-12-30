/* ---------- procedural animation ---------- */
function walkPose(r, ph, amp, run, sway = 1) {
  const s = Math.sin(ph), c = Math.cos(ph), A = lerp(.44, .78, run) * amp;
  r.r(J.tL, -A * s - .08 * run * amp).r(J.tR, A * s - .08 * run * amp).r(J.sL, lerp(.75, 1.45, run) * Math.max(0, c) * amp + .06).r(J.sR, lerp(.75, 1.45, run) * Math.max(0, -c) * amp + .06);
  r.r(J.ftL, .25 * amp * Math.max(0, -s) - .1 * amp * Math.max(0, s)).r(J.ftR, .25 * amp * Math.max(0, s) - .1 * amp * Math.max(0, -s)).r(J.hips, 0, -.10 * s * amp, .03 * c * amp).r(J.chest, 0, .16 * s * amp * sway).root(0, -.028 * amp * Math.abs(s) - .02 * run);
}
const armSwing = (r, ph, amp, run) => { const s = Math.sin(ph), B = lerp(.38, .85, run) * amp; r.r(J.aL, B * s).r(J.aR, -B * s).r(J.fL, -.18 - 1.15 * run * amp).r(J.fR, -.18 - 1.15 * run * amp); };
const kf = (t, ks) => { for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const a = ks[i - 1], b = ks[i], u = smooth(a[0], b[0], t); return lerp(a[1], b[1], u); } return ks[ks.length - 1][1]; };
function posePerson(a, dt, time) {
  const r = a.rig.clear(), w = Bag.def(a), gun = w && w.type === 'gun', run = smooth(1.7, 3, a.sp), amp = smooth(0, .9, a.sp), br = Math.sin(time * 1.7 + a.x), weak = a.hp < a.mhp * .3 ? 1 : a.hp < a.mhp * .55 ? .5 : 0; let k = 14;
  r.r(J.aL, 0, 0, .10).r(J.aR, 0, 0, -.10).r(J.chest, .012 * br).r(J.neck, .02);
  const two = gun && w.heavy, low = () => { if (gun) { r.r(J.aR, -.55, .35).r(J.fR, -.75).r(J.aL, -.62, -.42).r(J.fL, -.85); } else if (w && w.reach > 1.9) { r.r(J.aR, -.12, 0, -.06).r(J.fR, -.62).r(J.hR, .35); } else armSwing(r, a.ph, amp, run); };
  const legs = () => { walkPose(r, a.ph, amp, run); r.r(J.spine, .03 + .15 * run * amp); };
  switch (a.st) {
    case 'free': case 'reload': case 'cross': legs();
      if (a.aim) { const q = a.recoil; r.r(J.aR, -1.46 - .16 * q, .26).r(J.fR, -.10 - .18 * q).r(J.aL, -1.36 - .12 * q, -.44).r(J.fL, -.28).r(J.chest, .03, two ? -.25 : -.06).r(J.neck, .04, two ? .2 : 0).r(J.tL, -.12).r(J.tR, .10).r(J.sR, .08); if (two) r.r(J.aL, .1, .1).r(J.aR, .12); k = 18; }
      else if (a.st === 'reload') { const t = a.t / a.dur; r.r(J.aR, -.95, .35).r(J.fR, -.75).r(J.aL, kf(t, [[0, -.8], [.3, -.2], [.55, -.95], [1, -.8]]), -.5).r(J.fL, kf(t, [[0, -.9], [.3, -.6], [.55, -1.1], [1, -.9]])).r(J.neck, .35); }
      else low();
      if (weak) { r.r(J.spine, .16 * weak).r(J.neck, .12 * weak); if (weak === 1 && !a.aim) { r.r(J.aL, -.45, -.75).r(J.fL, -1.25).root(0, -.02, 0, 0, 0, .035 * Math.sin(a.ph)); } } if (a.bloom > 70 && !a.aim) r.r(J.neck, .1 * Math.sin(time * 9) * (Math.sin(time * .9) > .7 ? 1 : 0), 0, .12); break;
    case 'swing': { const t = a.t / a.dur; k = 24; r.r(J.tL, -.32).r(J.tR, .28).r(J.sL, .2).r(J.sR, .15); if (a.side || w.heavy) { r.r(J.aR, kf(t, [[0, -.6], [.3, -2.75], [.5, -.75], [.75, -.5], [1, -.5]]), kf(t, [[0, 0], [.5, .25], [1, .1]])).r(J.fR, kf(t, [[0, -.6], [.3, -.95], [.5, -.12], [1, -.6]])).r(J.aL, kf(t, [[0, -.5], [.3, -2.5], [.5, -.8], [1, -.5]]), -.4).r(J.fL, -.7).r(J.chest, kf(t, [[0, 0], [.3, -.22], [.5, .42], [1, .1]]), kf(t, [[0, 0], [.3, -.3], [.5, .3], [1, 0]])); } else { r.r(J.aR, -1.25, kf(t, [[0, -.2], [.3, -1.35], [.52, 1.05], [1, .2]])).r(J.fR, kf(t, [[0, -.6], [.3, -.8], [.5, -.15], [1, -.6]])).r(J.hR, .2).r(J.aL, -.5, -.3, .3).r(J.fL, -.9).r(J.chest, .12, kf(t, [[0, 0], [.3, -.65], [.52, .6], [1, 0]])).r(J.hips, 0, kf(t, [[0, 0], [.3, -.2], [.52, .25], [1, 0]])); } break; }
    case 'shove': { const t = a.t / a.dur, e = kf(t, [[0, 0], [.18, -.4], [.36, 1], [.6, .9], [1, 0]]); k = 26; r.r(J.aL, -1.25 - .2 * e, -.15).r(J.aR, -1.25 - .2 * e, .15).r(J.fL, -1.2 * (1 - Math.max(0, e))).r(J.fR, -1.2 * (1 - Math.max(0, e))).r(J.hL, -.9).r(J.hR, -.9).r(J.spine, .28 * e).r(J.tL, -.55 * e).r(J.sL, .45 * Math.max(0, e)).r(J.tR, .35 * e).root(0, -.05); break; }
    case 'stomp': { const e = kf(a.t / a.dur, [[0, 0], [.35, 1], [.5, .1], [1, 0]]); k = 22; r.r(J.tR, -1.35 * e).r(J.sR, 1.35 * e).r(J.spine, .22).r(J.aL, -.3, 0, .55).r(J.aR, -.3, 0, -.55).r(J.fL, -.6).r(J.fR, -.6).r(J.neck, .4); break; }
    case 'hurt': k = 20; r.r(J.spine, .38).r(J.chest, .1, .3).r(J.neck, .25).r(J.aL, -.6, -.5).r(J.fL, -1.4).r(J.aR, -.35, 0, -.35).r(J.fR, -.8).r(J.tL, -.3).r(J.sL, .5).r(J.tR, .15).r(J.sR, .3).root(0, -.07); break;
    case 'held': { const s = Math.sin(time * 21) * .12; k = 16; r.r(J.spine, -.25 + s * .6).r(J.chest, -.1, s * 1.4).r(J.neck, -.25, .5).r(J.aL, -1.3 + s, .2).r(J.aR, -1.35 - s, -.2).r(J.fL, -.7).r(J.fR, -.6).r(J.tL, .12).r(J.tR, -.3 + s).r(J.sR, .3).r(J.sL, .2).root(0, -.03); break; }
    case 'down': { k = 7; const s = Math.sin(time * 1.4) * .05 + Math.sin(a.ph) * .22 * smooth(.1, .4, a.sp); r.root(0, -.78, -.05, .06).r(J.tL, -1.5, 0, .12).r(J.sL, .3).r(J.tR, -1.9, 0, -.12).r(J.sR, 1.35).r(J.spine, .28 + s).r(J.chest, .15).r(J.neck, .3).r(J.aL, -.5, -.6).r(J.fL, -1.2).r(J.aR, .15, 0, -.4).r(J.fR, -.25); break; }
    case 'help': k = 9; r.root(0, -.42, 0, .1).r(J.tL, -1.55).r(J.sL, 1.45).r(J.tR, -.35).r(J.sR, 1.75).r(J.ftR, .5).r(J.spine, .55).r(J.aL, -.85, -.1).r(J.aR, -.9, .1).r(J.fL, -.35).r(J.fR, -.3); break;
    case 'work': { const s = Math.sin(time * 6); k = 10; if (a.pose === 'low') r.root(0, -.42, 0, .1).r(J.tL, -1.55).r(J.sL, 1.45).r(J.tR, -.35).r(J.sR, 1.75).r(J.ftR, .5).r(J.spine, .6).r(J.aL, -.9).r(J.aR, -.95 + s * .06).r(J.fL, -.4).r(J.fR, -.35); else if (a.pose === 'turn') r.r(J.aL, -1.05 + s * .35, -.05).r(J.aR, -1.05 - s * .35, .05).r(J.fL, -.55 - s * .2).r(J.fR, -.55 + s * .2).r(J.spine, .22, 0, s * .06).r(J.tL, -.3).r(J.sL, .3).r(J.tR, .3).root(0, -.05); else if (a.pose === 'push') { walkPose(r, a.ph + time * 5, .5, 0); r.r(J.aL, -1.4).r(J.aR, -1.4).r(J.fL, -.35).r(J.fR, -.35).r(J.hL, -.8).r(J.hR, -.8).r(J.spine, .55).r(J.neck, -.2).root(0, -.08, -.15); } else r.r(J.aR, -1.1 + s * .06, .15).r(J.fR, -.6).r(J.aL, -.7, -.3).r(J.fL, -.9).r(J.spine, .12).r(J.neck, .2); break; }
    case 'aboard': r.r(J.aL, -.5, -.3).r(J.fL, -.9).r(J.aR, -.5, .3).r(J.fR, -.9).r(J.spine, .1); break;
  }
  if (a.look && a.st === 'free' && !a.aim) { const y = clamp(angDiff(a.yaw, Math.atan2(a.look.x - a.x, a.look.z - a.z)), -1.1, 1.1); r.r(J.neck, 0, y * .4).r(J.head, 0, y * .35); }
  a.rig.solve(k, dt, a.x, a.y, a.z, a.yaw);
}
function poseFoe(f, dt, time) {
  if (f.ty === 'clatter') { const wind = f.st === 'wind' ? 1 : 0, leap = f.st === 'strike' && f.t < .42 ? Math.sin(f.t / .42 * PI) * .55 : 0, flip = f.st === 'stagger' || f.st === 'dead' || f.st === 'down' ? 1 : 0; f.fl = damp(f.fl || 0, flip, 12, dt); return f.rig.solve(f.x, leap, f.z, f.yaw, f.st === 'dead' ? 0 : f.ph + (wind ? time * 30 : 0) + time * .6, f.st === 'dead' ? 0 : smooth(0, .6, f.sp) + wind * .4 + .06, f.fl, leap * .5 + wind * .25); }
  const r = f.rig.clear(), P_ = f.ty === 'piling', id = f.id, amp = smooth(0, .5, f.sp), s = Math.sin(time * 1.1 + id), lop = (id % 3 - 1) * .16; let k = 8;
  const lie = () => { const u = f.fall || 1; r.root(0, u > 0 ? -.83 : -.82, 0, u > 0 ? -PI / 2 : PI / 2).r(J.aL, u > 0 ? .1 : -.1, 0, .75).r(J.aR, -.1, 0, -.95).r(J.fL, -.35 * u).r(J.fR, -.6 * u).r(J.tL, -.12, 0, .16).r(J.tR, .05, 0, -.10).r(J.sR, .3).r(J.neck, 0, .5); };
  if (f.st === 'dead' || f.st === 'down') { k = 9; lie(); if (f.st === 'down') r.r(J.hL, Math.sin(time * 9 + id) * .3).r(J.neck, .06 * Math.sin(time * 11)); }
  else if (f.st === 'slump') { r.root(0, -.80, 0, -.08).r(J.tL, -1.5, 0, .22).r(J.tR, -1.42, 0, -.2).r(J.sL, .15).r(J.sR, .4).r(J.spine, .3).r(J.chest, .25).r(J.neck, .5, .2, .2).r(J.aL, .1, 0, .25).r(J.aR, .1, 0, -.25); }
  else if (f.st === 'rise') { k = 5; const t = f.t / 1.5; r.root(0, lerp(-.6, 0, smooth(.2, 1, t)), 0, lerp(.9, 0, smooth(.3, 1, t))).r(J.tL, lerp(-1.4, 0, t)).r(J.sL, lerp(1.6, 0, t)).r(J.sR, lerp(1.4, 0, t)).r(J.aL, -.8).r(J.aR, -.5).r(J.neck, -.4); }
  else {
    walkPose(r, f.ph, amp * (P_ ? .8 : .72), 0, 1.6); if (!P_) r.r(J.tL, -.05).r(J.sR, .14 * amp + .05).root(0, -.03, 0, 0, 0, .05 * Math.sin(f.ph) * amp);
    if (P_) r.r(J.aL, .22 * Math.sin(f.ph) * amp, 0, .22).r(J.aR, -.22 * Math.sin(f.ph) * amp, 0, -.26).r(J.fL, -.25).r(J.fR, -.3).r(J.spine, .10).r(J.neck, .05 * s);
    else { const reach = f.st === 'chase' ? .55 + .35 * Math.sin(id * 1.7) : .05; r.r(J.aL, -reach * 1.5 + .06 * s, -.1, .12).r(J.aR, -reach * (id % 2 ? .4 : 1.35) - .05 * s, .1, -.12).r(J.fL, -.35).r(J.fR, -.5).r(J.hL, .5).r(J.hR, .55).r(J.spine, .20 + .04 * s, 0, lop).r(J.chest, .08, .1 * s).r(J.neck, .10, .15 * s, -lop * 1.5 + .22 * Math.sin(id)); }
    if (f.st === 'wind') { k = 9; if (P_) r.r(J.aL, -2.5, -.1).r(J.aR, -2.6, .1).r(J.spine, -.38).r(J.fL, -.3).r(J.fR, -.3); else r.r(J.aL, -.9, .5, .3).r(J.aR, -.9, -.5, -.3).r(J.spine, -.42).r(J.neck, -.35).root(0, -.05); }
    if (f.st === 'strike') { k = 22; if (P_) { const e = f.t < .6 ? 1 : 1 - smooth(.6, 1.3, f.t); r.r(J.aL, -.95 * e, -.15).r(J.aR, -.95 * e, .15).r(J.spine, .75 * e).r(J.chest, .2 * e).r(J.tL, -.3 * e).r(J.sL, .4 * e).root(0, -.12 * e); } else { const e = f.t < .45 ? 1 : .2; r.r(J.aL, -.75 * e, -.3).r(J.aR, -.75 * e, .3).r(J.spine, .42 * e).r(J.neck, -.3 * e).r(J.tL, -.4 * e).r(J.sL, .3 * e); } }
    if (f.st === 'grab') { k = 14; const e = Math.sin(time * 9 + id) * .1; r.r(J.aL, -.8, -.35).r(J.aR, -.6, .35).r(J.fL, -.5).r(J.fR, -.5).r(J.spine, .28 + e).r(J.neck, .25 - e * 2, .3); }
    if (f.st === 'stagger') { k = 15; const e = Math.sin(clamp(f.t / f.dur, 0, 1) * PI); r.r(J.spine, -.62 * e, .3 * e).r(J.neck, -.35 * e).r(J.aL, .5 * e, 0, .55 * e).r(J.aR, .4 * e, 0, -.6 * e).r(J.tR, .3 * e).r(J.sL, .4 * e).root(0, -.08 * e); if (P_) r.r(J.spine, .7 * e).root(0, -.2 * e).r(J.sL, .5 * e).r(J.sR, .5 * e).r(J.tL, -.3 * e).r(J.tR, -.35 * e); }
  }
  f.rig.solve(k, dt, f.x, f.y, f.z, f.yaw);
}
