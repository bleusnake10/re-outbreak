/* ---------- panels: what your hands are on, with the night going on behind it ----------
   A post with a panel gives  view(F, V, person) -> { t: title, b: text, o: [[key, label, off, tag]], m: meter }
   and takes answers through  hand(person, key).  Kinds: ask, bench. */
Object.assign(UI, {
  pnOn: false, pnS: 0, pnk: '',
  pnDef() { const p = G && G.mode === 'play' && !Intro.L && !this.cur && G.me && G.me.st === 'man' ? G.me : null, P = p && Post.def(p.stn); return P && P.panel && P.view ? P : null; },
  pnTick(dt) {
    const P = this.pnDef(), on = !!P; if (on !== this.pnOn) { this.pnOn = on; this.pnk = ''; this.pnS = 0; $('panel').hidden = !on; document.body.classList.toggle('panelled', on); document.body.classList.toggle('benched', !!(P && P.bench)); if (!on) Bench.tick(); if (on) { this.bag(false); this.call(false); In.flush(); } } if (!on) return;
    const w = P.view(G.flags, G.v, G.me), k = JSON.stringify([G.me.stn, w.t, w.b, w.o, this.pnS, w.k]); if (k !== this.pnk) { this.pnk = k; this.pnW = w; this.pnDraw(P, w); }
    const m = $('pn-m'); if (m && w.m) { m.style.left = clamp(w.m.v, 0, 1) * 100 + '%'; const t = $('pn-mt'); if (t.textContent !== w.m.l) t.textContent = w.m.l; } const c = $('pn-c'); if (c) { const s = w.c || ''; if (c.textContent !== s) c.textContent = s; }
    Bench.tick();
  },
  pnDraw(P, w) {
    const box = $('panel'), kind = P.panel, ks = []; box.dataset.k = kind; if (kind === 'bench') return this.pnBench(P, w, box); const mk = (key, label, off, cls, i) => { const b = el('button', (cls || '') + (ks.length === this.pnS ? ' at' : ''), label); b.disabled = !!off; const n = ks.length; tapped(b, () => { this.pnS = n; this.pnGo(n); }); ks.push([key, off]); return b; };
    const head = [el('h3', '', w.t)]; if (w.b) head.push(el('p', 'pb', w.b)); if (w.m) { const g = el('div', 'gauge'), n = el('i'); n.id = 'pn-m'; for (const [a, b, c] of w.m.z || []) { const z = el('u', c || ''); z.style.left = a * 100 + '%'; z.style.width = (b - a) * 100 + '%'; g.append(z); } g.append(n); const l = el('span', 'gl', w.m.l); l.id = 'pn-mt'; head.push(g, l); } const c = el('strong', 'pc'); c.id = 'pn-c'; head.push(c);
    const o = el('div', 'po'); (w.o || []).forEach(([k, l, off, tag], i) => { const b = mk(k, '', off); b.append(el('kbd', '', String(i + 1)), document.createTextNode(l)); if (tag) b.append(el('small', '', tag)); o.append(b); }); box.replaceChildren(...head, o);
    this.pnK = ks; if (this.pnS >= ks.length) this.pnS = 0; const at = box.querySelector('.at'); if (at && box.scrollHeight > box.clientHeight + 2 && !In.touch) at.scrollIntoView({ block: 'nearest' });
  },
  /* a real thing in front of you, and one line under it */
  pnBench(P, w, box) {
    const t = el('div', 'bt'), g = el('div', 'bb'), ks = []; t.append(el('h3', '', w.t), el('p', '', w.b || ''), el('small', '', w.k || '')); (w.o || []).forEach(([k, l, off], i) => { const b = el('button', ''); b.disabled = !!off; b.append(el('kbd', '', String(i + 1)), document.createTextNode(l)); tapped(b, () => this.pnGo(i)); ks.push([k, off]); g.append(b); }); const x = el('button', 'out', In.touch ? 'Step back' : In.gp ? 'B: step back' : 'Space: step back'); tapped(x, () => Do('let')); g.append(x); box.replaceChildren(t, g); this.pnK = ks; Bench.sf = Math.max(Bench.sf || 0, (innerHeight - box.getBoundingClientRect().top + 8) / innerHeight);
  },
  pnGo(n) { const e = this.pnK && this.pnK[n]; if (!e) return; const [k, off] = e; if (off) return Snd.play('locked', .4); if (k === 'leave') return Do('let'); Snd.play('ui'); Do('pn', k); },
  pnKeys() {
    const P = this.pnDef(); if (!P || !this.pnK) return; if (P.bench) return Bench.keys(P); if (In.take('spc') || In.take('bag') || In.take('back')) return Do('let'); const n = this.pnK.length, mv = d => { let k = this.pnS; for (let i = 0; i < n; i++) { k = (k + d + n) % n; if (!this.pnK[k][1]) break; } this.pnS = k; Snd.play('ui', .6); }; for (let i = 0; i < 10; i++) if (In.take('n' + i)) this.pnGo((i + 9) % 10);
    if (In.take('left') || In.take('up')) mv(-1); if (In.take('right') || In.take('down')) mv(1); if (In.take('act')) this.pnGo(this.pnS); In.take('atk');
  }
});
Object.assign(Cmd, {
  pn(p, k) { const P = p.st === 'man' && Post.def(p.stn); if (P && P.hand && (typeof k === 'string' || typeof k === 'number')) P.hand(p, String(k)); },
  let(p) { if (p.st === 'man') Post.leave(p); }
});

/* Long Shift HD. All visual variation uses local seeds, never the simulation's RNG. */
const NightPrint = {
  async load(gl) {
    const pic = new Image();
    pic.src = document.getElementById('material-negatives').textContent.trim();
    await pic.decode();
    const n = Math.floor(Math.min(pic.width,pic.height)/2), size = n-10;
    const cv = document.createElement('canvas'); cv.width=cv.height=size;
    const ctx = cv.getContext('2d',{alpha:false});
    this.detail=gl.createTexture();
    const T=gl.TEXTURE_2D_ARRAY;
    gl.activeTexture(gl.TEXTURE14); gl.bindTexture(T,this.detail);
    gl.texStorage3D(T, Math.floor(Math.log2(size))+1, gl.RGBA8,size,size,4);
    for(let k=0;k<4;k++){
      ctx.drawImage(pic,(k&1)*n+5,(k>>1)*n+5,size,size,0,0,size,size);
      gl.texSubImage3D(T,0,0,0,k,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,cv);
    }
    gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
    gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    R3.slant(T,4);
    gl.generateMipmap(T); gl.activeTexture(gl.TEXTURE0);
  },
  /* Phong subdivision on the close model only. Blend four influences at
     each shared edge and keep the original shadow and distance indices. */
  refine(m){
    if(!(R3.level>1 || R3.rung>7) || !m.pk) return m;
    const v=m.v,I=m.i,parts=m.parts.filter(p=>p.k==='skin'||p.k==='eye'||(p.k==='cloth'&&R3.level>1)||p.k==='teeth');
    if(!parts.length)return m;
    let n=m.n,tot=0;
    for(const p of parts)tot+=p.n;
    const out=new Float32Array((n+tot)*VS),idx=new Uint32Array(I.length+tot*4);
    out.set(v);idx.set(I);
    let w=I.length;
    const W=new Int32Array(32),top=new Int32Array(4),seen=new Map();
    function weights(a,b,o){
      if(v[a+14]===v[b+14]&&v[a+15]===v[b+15]&&v[a+16]===v[b+16]){
        for(let k=14;k<=16;k++)out[o+k]=v[a+k];return;
      }
      W.fill(0);top.fill(0);
      for(let j=0;j<2;j++){
        const c=j?a:b,K=v[c+14]|0,A=v[c+15]|0,B=v[c+16]|0;
        W[K&31]+=A&255; W[K>>5&31]+=A>>8; W[K>>10&31]+=B&255; W[K>>15&31]+=B>>8;
      }
      let count=0;
      for(let i=0;i<32;i++)if(W[i]){
        let j=count;while(j>0&&W[i]>W[top[j-1]]){if(j<4)top[j]=top[j-1];j--;}
        if(j<4)top[j]=i;count=Math.min(count+1,4);
      }
      let sum=0;for(let j=0;j<count;j++)sum+=W[top[j]];
      const k=255/(sum||1),b1=count>1?Math.round(W[top[1]]*k):0,b2=count>2?Math.round(W[top[2]]*k):0,b3=count>3?Math.round(W[top[3]]*k):0;
      out[o+14]=top[0]+32*top[1]+1024*top[2]+32768*top[3];out[o+15]=255-b1-b2-b3+256*b1;out[o+16]=b2+256*b3;
    }
    function mid(i,j){
      const id=Math.min(i,j)*m.n+Math.max(i,j),found=seen.get(id);
      if(found!==undefined)return found;
      const a=i*VS,b=j*VS,ix=n++,o=ix*VS;seen.set(id,ix);
      let da=0,db=0,norm=0;
      for(let k=0;k<3;k++){
        const d=v[b+k]-v[a+k];da+=d*v[a+k+3];db+=d*v[b+k+3];
        const g=v[a+k+3]+v[b+k+3];norm+=g*g;out[o+k+3]=g;
      }
      const t=norm>2.45?Math.min(.205,.0019/(Math.abs(da)+Math.abs(db)+.00001)):0;
      norm=Math.sqrt(norm)||1;
      for(let k=0;k<3;k++){
        out[o+k]=(v[a+k]+v[b+k])*.5+t*(db*v[b+3+k]-da*v[a+3+k]);
        out[o+k+3]/=norm;
      }
      for(let k=6;k<14;k++)out[o+k]=(v[a+k]+v[b+k])*.5;
      out[o+17]=(v[a+17]+v[b+17])*.5;out[o+18]=(v[a+18]+v[b+18])*.5;
      weights(a,b,o);return ix;
    }
    for(const p of parts){
      const from=w;
      for(let i=p.o,end=i+p.n;i<end;i+=3){
        const a=I[i],b=I[i+1],c=I[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);
        idx[w++]=a;idx[w++]=x;idx[w++]=z;idx[w++]=x;idx[w++]=b;idx[w++]=y;
        idx[w++]=z;idx[w++]=y;idx[w++]=c;idx[w++]=x;idx[w++]=y;idx[w++]=z;
      }
      p.origN=p.n;p.origO=p.o;p.o=from;p.n=w-from;
    }
    m.v=out.subarray(0,n*VS);m.i=idx;m.n=n;return m;
  },
  /* The shell grows down over one eye. Strands start at a vertex on
     the actual cheek of each patron and use the head and jaw joints. */
  mask(k,D,skin,S,hc){
    const id=People.id(k);if(['wick','soldier','soldierB','kept'].includes(id))return;
    const random=mulberry([...k].reduce((u,ch)=>u*37+ch.charCodeAt(0)|0,5));
    const side=random()<.5?1:-1;
    const [ex,ey,ez]=D.eye, points=[],tri=[],P=skin.P;
    const wax=lin(0xdfca9e),sore=lin(0x541616);
    function start(x,y){
      let best=1e4,r=0;
      for(let i=0;i<P.length;i+=3){
        if(P[i+2]<ez-.052||P[i+1]<D.chin-.01)continue;
        let v=(P[i]-x)**2+(P[i+1]-y)**2-.00096*(P[i+2]-ez);
        if(v<best){best=v;r=i}
      }
      return [P[r],P[r+1],P[r+2]];
    }
    const strand=(x,y,len,rad,red,slant)=>{
      const [X,Y,Z]=start(x,y),seed=random()*7,base=points.length,seg=9,N=13;
      for(let j=0;j<=N;j++){
        const t=j/N, w=rad*(.39+.74*Math.exp(-t*7)+.46*Math.exp(-(((t-.90)*14)**2)))*(j===N?.02:1);
        const oy=Y-len*t,ox=X+slant*t+.0014*Math.sin(seed+t*6),oz=Z+.001+rad*.95*Math.sin(t*2.2)-t*t*.002;
        for(let i=0;i<seg;i++){
          const th=i*TAU/seg,C=Math.cos(th),B=Math.sin(th);
          points.push([ox+w*C,oy,oz+w*B,C,j===N?-1:j===N-1?-.25:.06,B,red,t,seed,Y]);
          if(j){const a=base+(j-1)*seg+i,b=base+(j-1)*seg+(i+1)%seg;tri.push(a,b,a+seg,b,b+seg,a+seg)}
        }
      }
    };
    for(let i=0;i<9;i++){
      const x=(.015+i*.00595+random()*.005)*side;
      if(i===3||i===7)continue;
      strand(x,ey-.012-random()*.025,.013+random()**1.5*.074,.0018+random()*.00325,false,side*(.009*random()-.003));
    }
    for(let i=0;i<4;i++)strand(-side*(.019+random()*.022),ey-.009-random()*.006,.022+random()*.055,.0006+random()*.00115,true,-side*.003);
    for(let i=0;i<5;i++)strand((i-2)*.009+side*.008,D.mouth-.016-random()*.013,.025+random()*.052,.0015+random()*.0028,i%3===2,side*.001);
    const s={p:skin,vs:points.map(()=>0),tri,m:points.length,part:{k:'lacquer',hc,g:.007},fill:(v,o)=>{
      const a=points[o/VS-s.m0],red=a[6],col=red?sore:wax;
      for(let j=0;j<3;j++){v[o+j]=a[j];v[o+3+j]=a[3+j];v[o+6+j]=col[j]*(.74+.16*Math.cos(a[8]))}
      v[o+10]=red?9:41;v[o+11]=red?.12:.26;v[o+12]=red?0:1;v[o+13]=.85;
    },bone:(v,o)=>{const a=points[o/VS-s.m0];v[o+14]=a[9]<D.mouth-.003?19:4;v[o+15]=255;v[o+16]=0;}};
    S.push(s);
  },
  // Separate sodium, projector, fluorescent and storm illumination. Keep room
  // failure flags, the scripted blackouts and the actual flashlight shadow map.
  light(sc,id,time) {
    if(!sc||!sc.grade||sc.hdDone)return;
    sc.hdDone=1;
    const select=G.mode==='select', outdoor=!!sc.out, t=ROOMS[id]&&famOf(ROOMS[id]),
      ice=t==='lab',flood=t==='water',dam=t==='dam',gold=t==='reel'||t==='estate',
      blu=ice?[.45,.78,1]:flood?[.44,.94,.88]:[.48,.78,1],
      cold=ice?[.59,.88,1.30]:flood?[.60,1.09,1.12]:[.58,.96,1.32];
    const dim=ROOMS[id]?.dark&&!G.flags[ROOMS[id].dark],prod=(a,b,f=1)=>a.map((v,i)=>v*b[i]*f);
    sc.rim=prod(blu,[.13,.125,.129],dim?.78:1);
    sc.ambT=prod(sc.ambT,cold,.73); sc.ambB=prod(sc.ambB,cold,.55);
    sc.fog=[...prod(sc.fog.slice(0,3),cold,outdoor?.93:1.02),sc.fog[3]*(outdoor?1.06:1.37)];
    const grade=sc.grade;
    sc.grade={...grade,exp:(grade.exp||1)*(select?.98:outdoor?.97:1.04),lo:ice?[.79,1,1.16]:flood?[.72,1.04,1.06]:[.86,1,1.10],hi:[1.05,1,.94],sat:select?.93:gold?.96:.92,vig:.83,bloom:.70};
    const change=l=>{
      const [r,g,b]=l.c;
      if(r>g*1.9||b>r*1.4)return {...l,c:l.c.map(v=>v*.97)};
      const warm=r>b*1.45;
      const k=warm?(gold?[1,.71,.51]:[1,.81,.64]):cold;
      return {...l,c:prod(l.c,k,select?.39:outdoor?.94:.76)};
    };
    sc.lights=sc.lights.map(l=>l.h===0?l:change(l));
    sc.still=sc.still.map(change);
    const key=sc.spots[0],torch=sc.spots[1];
    if(key?.on&&!select) {
      const tungsten=key.c[0]>key.c[2]*1.6;
      key.c=prod(key.c,tungsten?(gold?[1,.78,.58]:[.88,.92,1.05]):[.72,1,1.21],select?.76:.89);
      if(!outdoor&&key.out>.18&&!dim) key.in=Math.min(.966,key.in+.05);
    }
    if(torch?.on&&!select) {
      torch.c=prod(torch.c,[1.05,1.17,1.36],1.06);
      torch.in=.98;torch.out=.785;torch.air=.89;
    }
    const fill=(x,y,z,r,c,h=.8)=>({x,y,z,r,c,h});
    const add=(...lights)=>{sc.lights.unshift(...lights);sc.still.unshift(...lights)};
    if(select){
      /* a portrait, wherever it is taken: one lamp from the front, a cold edge from behind, a red one from the other side */
      const A=Select.at,f_=(x,y,z,r,c)=>{const a=A(x,y,z);return fill(a[0],a[1],a[2],r,c,0)},kp=A(-1.36,2.36,1.22),kt=A(0,1.58,-.09);
      sc.spots[1]={on:1,p:kp,d:nz_(kt.map((v,i)=>v-kp[i])),c:[2.2,1.78,1.52],in:.925,out:.70,range:7,near:.3,air:.4};
      sc.lights=[f_(.55,1.8,-.76,2.8,[.65,1.66,2.45]),f_(-.67,1.6,-.65,2.1,[1.38,.15,.052]),f_(.56,1.72,.63,2.2,[.058,.114,.166]),f_(1.4,2.42,-1.1,3.3,[.23,.34,.37]),...sc.lights].slice(0,10);
    }else if(id==='r_lobby'){
      // The failing emergency bulbs pick out the auditorium doors.
      const f=.94+.06*Math.sin(time*6.1)*Math.sin(time*3.1);
      add(fill(1.6,2.52,-4.61,3.55,[2.6*f,.103,.038]),fill(-4.16,2.51,-4.5,5.9,[.21,.78,1.16]),
          fill(4.62,1.48,-3.94,3.82,[.94,.218,.082]),fill(2.8,2.6,2.9,6,[.13,.46,.72]));
      if(key?.on){key.c=[2.55,1.37,.68];key.in=.909;key.out=.625;}
      sc.wet=.26;
    }else if(id==='w_foyer'){
      add(fill(-2.7,2.39,-3.32,4.7,[.13,1.09,1.13]),fill(3.1,2.09,-3.68,3.8,[1.88,.12,.048]));
      sc.wet=.45;
    }else if(likeRoom(id)==='r_aud'&&G.flags.film){
      add(fill(-6.98,2.58,-1.1,4.6,[1.29,.092,.036]),fill(5.9,2.59,-3.53,4.6,[.9,.08,.032]));
    }else if(id==='l_works'){
      add(fill(-1.2,2.2,-1.9,5.8,[.098,.51,.87]),fill(3.2,1.84,-2,3.1,[2.27,.12,.04]));
    }else if(id==='d_gate'){
      add(fill(2.9,2.48,-2.91,6.6,[.15,.52,.77]),fill(-3.4,1.25,-1.39,3.5,[1.25,.13,.05]));
    }
    // A slow change in colour and contrast, driven by a nearby pursuer.
    let pressure=0;
    const p=G.me;
    if(G.mode==='play'&&!Intro.shot&&p&&Opt.haunt)for(const e of G.foes)
      if(e.room===id&&['chase','wind','grab','strike','tear','lunge'].includes(e.st))
        pressure=Math.max(pressure,1-smooth(.55,4.7,hyp(e.x-p.x,e.z-p.z)));
    const th=pressure*(.75+.25*Math.sin(time*5.35));
    if(th){sc.grade.vig+=.15*th;sc.grade.lo[0]+=.42*th;sc.grade.lo[1]-=.17*th;sc.grade.lo[2]-=.2*th;sc.grade.sat-=.14*th;}
    sc.pressure=th;
    this.reveal(sc,id,time);
    if(R3.soft)sc.probe=null;
  },
  // A cast in the plaster is part of the set and never part of the enemy list.
  casts:{
    r_lobby:[['N',.18,1.65,1.1],['N',4.88,1.46,.95]],
    r_mezz:[['N',-3.6,1.65,1.02]],r_wash:[['W',-1.32,1.72,.97]],r_boil:[['N',3.14,1.73,1.18]],
    w_foyer:[['N',3.92,1.95,1.16]],w_show:[['N',-1.85,1.74,1.03]],w_change:[['S',-3.72,1.61,1.08]],
    w_turk:[['N',-.66,1.82,1.21],['N',-.17,1.55,.92],['N',.37,1.78,.98]],
    l_works:[['N',4.44,1.78,1.18]],l_spine:[['E',2.95,1.44,1.06],['E',2.54,1.64,.98],['W',-6.48,1.83,1.08]],
    l_four:[['N',1.68,1.61,.98]],l_kennel:[['S',-1.47,1.58,1.06]],
    d_gate:[['N',1.76,1.92,1]],d_lift:[['W',-2.44,1.42,.98]],d_drain:[['E',4.4,1.74,1.06]],d_cable:[['E',1.5,1.61,1.16]]
  },
  decorate(k,id){
    const R=k.R,m=k.o,seed=[...id].reduce((a,c)=>a*33+c.charCodeAt(0)|0,313),rand=mulberry(seed);
    const pale=S(0xb9ab8c,P.wax,.28),old=S(0x76624d,P.wax,.34),rust=S(0x463932,P.metal,.49,{m:.54});
    const wire=S(0x121618,P.smooth,.57);
    k.imprints=[];
    for(const [side,x,y,size] of this.casts[id]||[]){
      if(k.doorsOn(side).some(d=>Math.abs(d.at-x)<d.w*.5+.13))continue;
      const [X,Z,Yaw]=k.off(side,x,.057);
      k.imprints.push({X,Z,Yaw,y,size,phase:rand()*9});
      k.smear('k_run',side,x,y-.23,.62,.98,'old',{a:.68,out:.009});
      k.on(side,x,y,b=>{
        const a=x=>Math.max(0,1-Math.abs(x)*3.84);
        const loc=(x,y)=>({p:[x,y,.01+.055*a(x)*Math.exp(-y*y*4)],n:[0,0,1],b:[0,0,1]});
        sheet(b,loc,-.294,.273,.14,1.08,.06,old,rand,10);
        sheet(b,loc,-.213,.214,.16,.73,.038,pale,rand,9);
        for(let j=0;j<19;j++){
          const d=(rand()-.5)*.33,o=rand()*.20-.067,h=.06+.51*rand(),z=.016+rand()*.028,w=.003+rand()*.013;
          const col=rand()<.5?pale:old;
          b.rod([d,o,z],[d+.005,o-h,z*.74],w*.96,w*.47,col,7);
          b.ball(d+.005,o-h,z*.74,w*.54,col,7,5,1.66);
        }
        for(let j=0;j<16;j++){
          const t=j*TAU/16;
          b.ball(.097*Math.cos(t),.135*Math.sin(t),.02,.023+.018*rand(),j%3?pale:old,10,6,1.32,.87);
        }
      });
    }
    // The power leads and suspended fixtures cast real shadows.
    const cable=(A,B,sag,r=.009)=>{
      const pts=[];
      for(let i=0;i<=24;i++){
        const t=i/24;
        pts.push([lerp(A[0],B[0],t),lerp(A[1],B[1],t)-sag*4*t*(1-t),lerp(A[2],B[2],t)+Math.sin(t*PI)*.044]);
      }
      m.pipe(pts,r,wire,6);
    };
    const light=(x,y,z,width,c)=>{
      m.box(x,y-.046,z,width+.09,.102,.105,rust,.009);
      m.box(x,y-.025,z+.055,width,.054,.05,LAMP(c,5.6),.009);
      for(let j=0;j<=6;j++)m.box(x+width*(j/6-.5),y-.036,z+.086,.006,.074,.01,rust,.002);
    };
    if(id==='r_lobby'){
      light(1.6,2.71,-4.914,.58,0xff351b);
      light(-4.21,2.63,-4.93,.67,0xa6e2ec);
      cable([-6.78,3.29,-4.71],[-.12,3.89,-4.83],.57);
      cable([-6.78,3.29,-4.69],[-.12,3.96,-4.79],.79,.006);
      cable([2.73,4.19,-2.43],[6.89,3.6,-3.36],1.15);
      cable([2.7,4.21,-2.45],[6.89,3.6,-3.46],1.42,.013);
      k.smear('k_hands','N',.14,1.14,.49,.54,'wet',{out:.064});
      k.smear('k_smear','N',2.8,1.66,.28,.64,'wet',{out:.044});
      k.smear('k_claw','N',3.31,1.78,.42,.92,'bare');
      k.trail([[1.65,-4.91],[1.38,-3.84],[1.95,-2.36],[2.18,-.86],[2.94,.12]],{c:'wet',w:.62,y:.012});
      k.prints([[-3.83,-4.83],[-2.83,-3.04],[-.23,-1.47],[1.9,-.95]],{c:'wet',y:.011,fade:.96});
      k.glass(3.54,-2.39,.83,44,0x88a6a6,13);k.chips(-3,-3.44,.37,22,0x9c9878,119);
      k.shoe(2.38,-1.49,-.74,0x231718,{y:.01});
      // Scattered, individually punched two-tone admission stubs
      for(let j=0;j<36;j++){
        const x=2.59+(rand()-.5)*3.95,z=-1.17+(rand()-.5)*4.82;
        m.at(x,.009+.00007*j,z,rand()*6.28,mm=>{
          mm.box(0,0,0,.123,.001,.053,S(j%3?0x9e8e6e:0x8d4235,P.smooth,.74),0);
          const ink=S(0x341817,P.plain,.9);
          for(let i=0;i<3;i++)mm.box(.013,.001,-.011+i*.008,.069-i*.008,.0007,.003,ink,0);
          mm.box(-.031,.001,0,.002,.0007,.044,ink,0);
          mm.cyl(-.046,.0011,0,.006,.0005,ink,6);
        });
      }
    }else if(id==='w_foyer'){
      light(-2.18,2.67,-3.92,.99,0x90e3de);
      light(3.01,2.63,-3.925,.51,0xff4828);
      k.trail([[3.65,-3.46],[2.9,-1.2],[1.74,-.86],[1.44,-1.6],[1.23,-3.98]],{w:.33,c:'old',y:.009});
      k.smear('k_hands','N',.076,1.38,.65,.64,'wet',{out:.057});
      k.smear('k_run','N',.114,.78,.43,.98,'wet',{out:.06});
      k.glass(.24,-2.59,.52,35,0x86aaa0,293);
      k.tins(3.12,-3.36,4,194);
    }else if(id==='l_works'){
      cable([-4.2,4.24,-.92],[1.76,4.25,-3.6],1.2,.016);
      cable([-.44,4.22,-3.6],[5.9,4.19,-3.56],1.58,.026);
      for(const x of [3.66,4.21,5.17]){
        const y=2.23+rand()*.69;
        m.rod([x,4.2,-3.59],[x,y,-3.59],.008,.008,rust,7);
        m.pipe([[x,y,-3.59],[x+.06,y-.09,-3.57],[x+.04,y-.16,-3.55],[x-.05,y-.2,-3.57],[x-.097,y-.14,-3.59],[x-.08,y-.085,-3.61]],.011,rust,10);
      }
      k.prints([[4.79,-3.84],[3.31,-2.66],[2.88,-.89],[1.39,.35]],{c:'wet',step:.43,y:.009});
      k.smear('k_claw','N',3.47,1.55,.58,.93,'wet');
    }else if(id==='d_gate'){
      cable([1.13,3.31,-3.43],[4.26,2.79,-2.3],.88);
      light(2.98,2.64,-3.42,.76,0x82d8f6);
      k.smear('k_hands','N',-1.29,1.42,.55,.65,'wet',{out:.016});
      k.prints([[.16,-3.24],[-.54,-2.54],[.96,-.93],[2.88,-1.04]],{c:'wet',step:.39,y:.009});
    }else if(!R.out&&!R.calm&&R.h>=3.3&&R.h<6&&['lab','water','dam'].includes(famOf(R))){
      const Z=R.size[1]*.28,W=R.size[0]*.492,H=R.h-.07;
      cable([-W,H,-Z],[W,H,-Z+.06],.42+rand()*.45,.015);
      cable([-W,H-.01,-Z],[W,H-.08,-Z+.15],.36+rand()*.38,.008);
    }
  },
  reveal(sc,id,time){
    const list=Stage.cache[id]?.kit?.imprints;
    if(!list?.length)return;
    for(const {X,Z,Yaw,y,size,phase} of list){
      const dx=sc.eye[0]-X,dz=sc.eye[2]-Z,dist=hyp(dx,dz);
      if(dist>12)continue;
      const rel=angDiff(Yaw,Math.atan2(dx,dz));
      if(Math.abs(rel)>1.78)continue;
      const move=G.mode==='play'&&Opt.haunt&&!Intro.shot?(1-smooth(1.9,5.3,dist)):0;
      const yaw=Yaw+move*clamp(rel,-.42,.42),tilt=.22-move*(.29+.085*Math.sin(time*2.1+phase));
      const meshFace=mesh('thePlaster',()=>{
        const b=new MB(),iv=S(0xd0bd99,P.wax,.28);
        sunkFace(b,0,0,.026,0,0,1,iv,{age:.83,gaunt:1.45,open:1.48,lips:.4,brow:1.6});
        return b;
      });
      sc.items.push({mesh:meshFace,m:M4.trs(X,y,Z,tilt,yaw,.22*Math.sin(phase)+move*.16,size)});
    }
  },
  vapour(put,r,R,t,h){
    if(R.out||R.scn==='menu')return;
    const cold=famOf(R)==='lab',bath=famOf(R)==='water',steam=cold||bath;
    const floor=R.ht||(()=>0);
    for(let i=0;i<(steam?26:14);i++){
      const z=(h(i+225)-.5)*(R.size[1]-.5),x=(h(i+421)-.5)*(R.size[0]-1.8)+Math.sin(t*.19+i)*.71;
      const life=(t*.063+h(i+256))%1,height=.06+life*(steam?.52:.31);
      put(x,floor(x,z)+height,z,1.15+h(i+917)*.91,cold?[.22,.34,.42]:bath?[.21,.31,.28]:[.21,.22,.22],Math.sin(PI*life)*(steam?.048:.022)*(R.mist||1),.06*t+.5*i,0,0,2);
    }
    // Rain glimmering on the carpet of light below the emergency fixtures
    const pool={r_lobby:[[1.6,2.71,-4.80,1],[-4.21,2.63,-4.81,0]],w_foyer:[[-2.18,2.67,-3.8,0],[3.01,2.63,-3.8,1]],d_gate:[[2.98,2.64,-3.3,0]]}[r];
    if(pool)for(const [x,y,z,red] of pool){
      const c=red?[1.42,.09,.028]:[.22,.72,.89];
      put(x,y,z,.57,c,.093,0,0,0,0);
      for(let i=0;i<32;i++){
        const v=(t*.082+h(17+i))%1;
        put(x+1.2*(h(73+i)-.5)+.18*Math.sin(i+v*5),y-v*2.1,z+.42+h(89+i),.0045+h(i)*.0065,c,.57*Math.sin(PI*v),0,0,0,0);
      }
    }
  }
};
