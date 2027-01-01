/* ---------- what things are made of ----------
   nine square pictures worked out on the graphics chip while the title is up, so that not one of them is in the file:
   0 painted plaster, 1 painted steel, 2 concrete cast against boards, 3 a trodden floor, 4 dirt and scratches, 5 timber, 6 frost, 7 old glaze, 8 brick.
   Red and green are how the surface leans; blue is where it gives way first, or what lies deep; alpha is a second tale, a different one for each */
const STUFF = { n: 9, size: [[2, 2], [1.2, 1.2], [2.4, 2.4], [3, 3], [1, 1], [1.6, .4], [1.5, 1.5], [.6, .6], [1.92, 1.968]] };
const MFRAG = ly => `#version 300 es
precision highp float; in vec2 v; const int uLy=${ly}; out vec4 o;
float H(vec2 p,float s){p=fract((p+s*17.13)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float vn(vec2 u,vec2 q,float s){vec2 p=u*q,i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 j=mod(i+1.,q);i=mod(i,q);return mix(mix(H(i,s),H(vec2(j.x,i.y),s),f.x),mix(H(vec2(i.x,j.y),s),H(j,s),f.x),f.y);}
float fb(vec2 u,vec2 q,float s,int n){float f=0.,a=.5,w=0.;for(int i=0;i<n;i++){f+=a*vn(u,q,s+float(i)*3.7);w+=a;a*=.54;q*=2.;}return clamp((f/w-.5)*1.7+.5,0.,1.);}
/* cells: how far to the middle, how far to the nearest side, two numbers of its own; cr_ is the way to the middle */
vec2 cr_;
vec4 vo(vec2 u,vec2 q,float s){vec2 p=u*q,i=floor(p),f=p-i,mr=vec2(0.),mg=vec2(0.);float md=9.,me=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,q),r=g+vec2(H(c,s),H(c,s+.7))*.84+.08-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),c=mod(i+g,q),r=g+vec2(H(c,s),H(c,s+.7))*.84+.08-f,e=r-mr;if(dot(e,e)>1e-5)me=min(me,dot(.5*(mr+r),normalize(e)));}
  cr_=mr;vec2 c=mod(i+mg,q);return vec4(sqrt(md),me,H(c,s+3.),H(c,s+5.));}
/* scratches: one short, slightly bent stroke to a cell, each its own length, slant and weight; q cells across, w how wide in cells, t how many of them there are */
float scr(vec2 u,float q,float s,float w,float t){vec2 p=u*q,i=floor(p),f=p-i;float m=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,q);if(H(c,s)>t)continue;float a=H(c,s+.3)*3.1416,l=.12+.80*pow(H(c,s+.6),2.);vec2 d=vec2(cos(a),sin(a)),r=f-g-vec2(H(c,s+.9),H(c,s+1.2));float k=clamp(dot(r,d),-l,l),b=(H(c,s+1.5)-.5)*.5*k*k,e=abs(dot(r,vec2(-d.y,d.x))-b),n=abs(dot(r,d))-l;e=n>0.?length(vec2(e,n)):e;m=max(m,smoothstep(w,w*.25,e*(1.+1.4*abs(k)/l))*(.35+.65*H(c,s+1.8)));}return m;}
/* one frost flower: six arms, side arms on those, and short ones on the side arms. r from where it began, R how far it got, s from one side arm to the next, w how thick */
float fern(vec2 r,float R,float s,float w){float k=1.0472,l=length(r),t=abs(mod(atan(r.y,r.x)+k*.5,k)-k*.5);vec2 p=l*vec2(cos(t),sin(t));float e=clamp(1.-l/R,0.,1.),m=smoothstep(w*(.5+1.3*e),0.,p.y),xb=p.x-p.y*.577,f=abs(fract(xb/s)-.5)*s*.866,y=p.y*1.155,L=max(R-xb,0.)*(.34+.34*H(vec2(floor(xb/s),s*91.),79.)),n=abs(fract(y/(s*.46))-.5)*s*.40,o=step(y,L)*step(0.,xb);m=max(m,.86*smoothstep(w*(.35+.9*(1.-y/max(L,.001))),0.,f)*o);m=max(m,.60*smoothstep(w*.62,0.,n)*smoothstep(s*.42,s*.10,f)*o);return m*smoothstep(0.,.28,e);}
void main(){ vec2 u=v; float h=0.,b=0.,a=.5;
  if(uLy==0){
    vec2 w=u+(vec2(fb(u,vec2(14.),1.,4),fb(u,vec2(14.),2.,4))-.5)*.026;vec4 A=vo(w,vec2(17.),3.),B=vo(w,vec2(49.),4.);float lo=fb(u,vec2(4.),5.,5);
    b=.5+(lo-.5)*.62+(A.z-.5)*.26+(B.z-.5)*.16+(fb(u,vec2(120.),6.,3)-.5)*.06;
    a=max(smoothstep(.0021,.0005,A.y/17.),.7*smoothstep(.0015,.0004,B.y/49.));
    h=fb(u,vec2(250.),7.,2)*.00042+fb(u,vec2(46.),8.,3)*.0011+(exp(-A.y/17./.0042)*.0009+exp(-B.y/49./.0030)*.00045)*smoothstep(.40,.70,b);
  }else if(uLy==1){
    vec2 w=u+(vec2(fb(u,vec2(40.),16.,3),fb(u,vec2(40.),17.,3))-.5)*.012;vec4 A=vo(w,vec2(64.),13.);float lo=fb(u,vec2(5.),11.,4);
    b=.5+(lo-.5)*.50+(fb(u,vec2(30.),12.,4)-.5)*.50+(A.z-.5)*.15;h=fb(u,vec2(300.),14.,2)*.00010+fb(u,vec2(5.),15.,2)*.0034+fb(u,vec2(40.),18.,2)*.00016;
  }else if(uLy==2){
    float y=u.y*16.,i=floor(y),f=y-i,g=fb(vec2(u.x+H(vec2(i,2.),22.),u.y),vec2(4.,176.),23.,4),e=min(f,1.-f),dx=abs(fract(u.x-H(vec2(i,3.),25.)+.5)-.5);
    float fin=smoothstep(.055,.0,e)*(.25+.75*smoothstep(.35,.7,vn(u,vec2(24.,16.),24.))),bt=smoothstep(.0024,.0006,dx);
    vec4 V=vo(u,vec2(44.),26.);float R=.02+.17*pow(V.z,5.),ho=smoothstep(R,R-.05,V.x)*step(.45,V.w);
    vec2 w=u+(vec2(fb(u,vec2(9.),30.,5),fb(u,vec2(9.),31.,5))-.5)*.07;vec4 C=vo(w,vec2(3.),27.);float cr=smoothstep(.0021,.0005,C.y/3.)*smoothstep(.50,.62,fb(u,vec2(4.),28.,3));
    h=(H(vec2(i,1.),21.)-.5)*.0030+g*.0016+fb(u,vec2(150.),32.,3)*.0009+fin*.0016-bt*.0016-ho*.0045-cr*.004;b=clamp(ho+cr+bt*.45+fin*.16,0.,1.);a=.5+(fb(u,vec2(3.),29.,5)-.5)*.80+(H(vec2(i,4.),33.)-.5)*.26+(g-.5)*.30;
  }else if(uLy==3){
    vec2 w=u+(vec2(fb(u,vec2(8.),35.,6),fb(u,vec2(8.),36.,6))-.5)*.085;vec4 C=vo(w,vec2(3.),37.),V=vo(u,vec2(58.),38.);float br=fb(u,vec2(5.),39.,3),cr=smoothstep(.0024,.0005,C.y/3.)*smoothstep(.42,.56,br),R=.04+.20*pow(V.z,6.),ho=smoothstep(R,R-.06,V.x)*step(.5,V.w);
    float sc=max(max(scr(u,5.,40.,.011,.7),scr(u,9.,41.,.014,.5)),max(scr(u,14.,42.,.020,.5),.7*scr(u,27.,43.,.030,.5)));
    h=fb(u,vec2(6.),44.,3)*.0060+fb(u,vec2(90.),45.,4)*.0016-cr*.0060-ho*.0035-sc*.0004;b=clamp(cr+ho*.8,0.,1.);a=clamp(.5+(fb(u,vec2(3.),46.,6)-.5)*.85+(fb(u,vec2(24.),47.,4)-.5)*.35-sc*.22,0.,1.);
  }else if(uLy==4){
    float s=max(max(scr(u,3.,48.,.0060,.75),scr(u,6.,49.,.0095,.6)),max(.85*scr(u,11.,50.,.017,.55),.7*scr(u,23.,51.,.032,.5)));
    h=fb(u,vec2(180.),54.,3)*.00042-s*.00022;b=fb(u,vec2(7.),55.,6);a=s;
  }else if(uLy==5){
    float w=fb(u,vec2(2.,3.),56.,3),y=u.y+(w-.5)*.13,q=y*17.,i=floor(q),f=q-i,rg=smoothstep(.0,.80,f)*smoothstep(1.,.86,f)*(.20+.80*H(vec2(mod(i,17.),1.),57.)),fi=fb(u,vec2(5.,150.),58.,4),po=smoothstep(.72,.92,vn(u,vec2(36.,380.),59.));
    vec4 K=vo(u,vec2(2.,1.),60.);float kn=step(.60,K.z)*smoothstep(.016,.006,length(cr_*vec2(.42,.40)));
    h=rg*.0005+fi*.00035-po*.00030;b=clamp(rg*.55+po*.65+kn*.9,0.,1.);a=clamp(.5+(fi-.5)*.55+(fb(u,vec2(3.,9.),61.,3)-.5)*.6-kn*.35,0.,1.);
  }else if(uLy==6){
    vec2 w=u+(vec2(fb(u,vec2(6.),62.,4),fb(u,vec2(6.),63.,4))-.5)*.035;float f=0.;
    for(int i=0;i<3;i++){float q=i==0?5.:i==1?13.:31.;vec4 V=vo(w,vec2(q),64.+float(i)*4.);float an=V.z*6.2832,c=cos(an),s=sin(an),R=i==0?.34+.52*V.w:.40+.45*V.w;vec2 r=vec2(cr_.x*c-cr_.y*s,cr_.x*s+cr_.y*c);f=max(f,fern(r,R,i==0?.062:i==1?.115:.24,i==0?.0105:i==1?.021:.046)*(i==0?1.:i==1?.80:.62)*smoothstep(.0,.05,V.y));}
    float lo=fb(u,vec2(4.),70.,5),gr=fb(u,vec2(170.),77.,3),cl=fb(u,vec2(26.),78.,5),gn=clamp(gr*.62+cl*.55-.10,0.,1.);f=max(f*(.60+.55*gr),gn*.62);h=f*.0019+gn*.0016;b=clamp(.5+(lo-.5)*.75+(f-.5)*.45,0.,1.);a=clamp(f*1.05,0.,1.);
  }else if(uLy==7){
    vec2 w=u+(vec2(fb(u,vec2(9.),71.,3),fb(u,vec2(9.),72.,3))-.5)*.05;vec4 A=vo(w,vec2(15.),73.),B=vo(w,vec2(41.),74.);float ln=max(smoothstep(.0020,.0004,A.y/15.),.55*smoothstep(.0016,.0004,B.y/41.));
    h=fb(u,vec2(8.),75.,3)*.0011-ln*.00012;b=.5+(fb(u,vec2(13.),76.,5)-.5)*.75+(A.z-.5)*.25;a=ln;
  }else{
    vec2 w=u+(vec2(fb(u,vec2(34.),81.,4),fb(u,vec2(34.),82.,4))-.5)*.0058;vec2 q=vec2(w.x*8.,w.y*24.);q.x+=.5*mod(floor(q.y),2.);vec2 i=mod(floor(q),vec2(8.,24.)),f=fract(q);vec2 d=min(f,1.-f)*vec2(.24,.082),c=max(.014-d,0.);float e=.014-length(c),ch=fb(u,vec2(60.),83.,4),bm=smoothstep(.0046,.0074,e+(ch-.5)*.0052-.004*step(.86,H(i,84.))*smoothstep(.45,.75,fb(u,vec2(22.),85.,3)));
    vec4 V=vo(u,vec2(70.,70.),86.);float R=.05+.22*pow(V.z,5.),ho=smoothstep(R,R-.08,V.x)*step(.4,V.w)*bm,fa=fb(u,vec2(130.),87.,4);
    h=bm*(.0062+(H(i,88.)-.5)*.0026+((f.x-.5)*(H(i,89.)-.5)+(f.y-.5)*(H(i,90.)-.5)*.5)*.0040+fa*.0016)+(1.-bm)*fb(u,vec2(220.),91.,2)*.0012-ho*.0026;b=1.-bm;a=clamp(.5+(H(i,92.)-.5)*.82+(fa-.5)*.30+(fb(u,vec2(20.),93.,3)-.5)*.25-ho*.3,0.,1.);
  }
  o=vec4(h*100.,clamp(b,0.,1.),clamp(a,0.,1.),1.); }`;
/* how it leans, from how high it stands; and rust, which runs down from wherever the paint went first */
const M2FRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform int uLy; uniform vec2 uPx,uPh; out vec4 o;
void main(){ vec4 t=texture(uX,v); float s=.01*.5; vec2 g=vec2(texture(uX,v+vec2(uPx.x,0.)).r-texture(uX,v-vec2(uPx.x,0.)).r,texture(uX,v+vec2(0.,uPx.y)).r-texture(uX,v-vec2(0.,uPx.y)).r)*s/uPh; float a=t.b;
  if(uLy==1){a=0.;for(int i=1;i<40;i++){float k=float(i)/40.,x=(texture(uX,vec2(v.x*2.+.3,v.y*.5+k*.2)).g-.5)*.012*k;for(int j=-1;j<=1;j++)a+=smoothstep(.735,.80,texture(uX,v+vec2(x+float(j)*(.0011+.0016*k),k*.26)).g)*pow(1.-k,1.6);}a=clamp(a*.075,0.,1.)*(.45+.85*texture(uX,vec2(v.x*3.,v.y*.06)).g);}
  o=vec4(clamp(g*.5+.50196,0.,1.),t.g,a); }`;
Object.assign(R3, {
  /* somewhere to put them */
  oven() {
    const gl = this.gl, N = this.soft ? 256 : window.__mt || (In.touch || Opt.quality === 'low' ? 512 : 1024), t = this.stuff = gl.createTexture(); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(N) + 1, gl.RGBA8, N, N, STUFF.n); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); this.slant(gl.TEXTURE_2D_ARRAY, 8); gl.activeTexture(gl.TEXTURE0); this.bk = { N, f: gl.createFramebuffer(), A: null, n: 0 };
  },
  /* one surface, whenever its program is done; the program is not wanted after that */
  bake(M) {
    const gl = this.gl, q = this.bk, N = q.N, i = M.bake, W = this.link(this.pM2); if (!q.A) { q.A = this.target(N, N, 1); gl.bindTexture(gl.TEXTURE_2D, q.A.t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, N, N); gl.bindVertexArray(this.empty); this.tex(11, this.noise); gl.useProgram(M.p); gl.bindFramebuffer(gl.FRAMEBUFFER, q.A.f); gl.drawArrays(gl.TRIANGLES, 0, 3); this.tex(11, q.A.t);
    gl.useProgram(W.p); gl.uniform1i(W.u.uLy, i); gl.uniform2f(W.u.uPx, 1 / N, 1 / N); gl.uniform2f(W.u.uPh, STUFF.size[i][0] / N, STUFF.size[i][1] / N); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.stuff, 0, i); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteProgram(M.p); this.tex(11, this.noise);
    if (++q.n < STUFF.n) return; gl.deleteFramebuffer(q.f); this.free(q.A); this.bk = null; gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.stuff); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.activeTexture(gl.TEXTURE0); this.baked = 1;
  }
});
