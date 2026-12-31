/* ---------- WebGL2 renderer ---------- */
const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM; layout(location=4) in vec3 aB; layout(location=5) in vec2 aU;
uniform mat4 uVP,uMdl,uB[20]; uniform int uSkin; uniform float uT;
out vec3 vP,vN,vO,vON; out vec4 vC,vM; out vec2 vB;
void main(){
  vec4 p=vec4(aP,1.); vec3 n=aN;
  if(uSkin==1){ mat4 m=uB[int(aB.x+.5)]*aB.z+uB[int(aB.y+.5)]*(1.-aB.z); p=m*p; n=mat3(m)*n; }
  if(aM.x>13.5&&aM.x<14.5){ float a=p.x*.35+uT*1.1,b=p.z*.28-uT*.9+p.x*.12,c=(p.x+p.z)*.8+uT*1.9;
    p.y+=sin(a)*.28+sin(b)*.34+sin(c)*.07; n=normalize(vec3(-cos(a)*.1-cos(b)*.04-cos(c)*.05,1.,-cos(b)*.095-cos(c)*.05)); }
  p=uMdl*p; vP=p.xyz; vN=mat3(uMdl)*n; vO=aP; vON=aN; vC=aC; vM=aM; vB=aU; gl_Position=uVP*p; }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP,vN,vO,vON; in vec4 vC,vM; in vec2 vB;
uniform vec3 uEye,uAT,uAB,uRim; uniform float uT; uniform vec4 uLP[10]; uniform vec3 uLC[10]; uniform int uLN;
uniform vec4 uFog; uniform mat4 uSM[2]; uniform vec3 uSP[2],uSD[2],uSC[2]; uniform vec4 uSA[2];
uniform sampler2DShadow uS0,uS1; uniform sampler2D uNz,uAt,uRf,uSk; uniform vec4 uWet; uniform vec2 uRes; uniform float uClip; uniform vec4 uTint; uniform float uGrow;
out vec4 o;
vec3 bump(vec3 P,vec3 N,float h,float s){vec3 dx=dFdx(P),dy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 a=cross(dy,N),b=cross(N,dx);float d=dot(dx,a);vec3 g=sign(d)*(hx*a+hy*b);return normalize(abs(d)*N-s*g+1e-9*N);}
float grid(vec2 u,float w){vec2 f=fwidth(u)*1.1+1e-5,d=.5-abs(fract(u)-.5);vec2 e=(1.-smoothstep(max(vec2(w),f*.5)-f*.5,max(vec2(w),f*.5)+f*.7,d))*clamp(vec2(w)/f*1.6,0.,1.);return max(e.x,e.y);}
float nr(vec2 u){return clamp(1.-max(fwidth(u.x),fwidth(u.y))*70.,0.,1.);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float sh(int i,vec3 P,vec3 N){vec4 q=uSM[i]*vec4(P+N*.03,1.);q.xyz/=q.w;q.xyz=q.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
  float a=h2(gl_FragCoord.xy)*6.28,s=0.;vec2 r=vec2(cos(a),sin(a))*.0016,t=vec2(-r.y,r.x);
  if(i==0){s=texture(uS0,vec3(q.xy+r,q.z))+texture(uS0,vec3(q.xy-r,q.z))+texture(uS0,vec3(q.xy+t,q.z))+texture(uS0,vec3(q.xy-t,q.z));}
  else{s=texture(uS1,vec3(q.xy+r,q.z))+texture(uS1,vec3(q.xy-r,q.z))+texture(uS1,vec3(q.xy+t,q.z))+texture(uS1,vec3(q.xy-t,q.z));}
  return s*.25;}
vec3 ACC_D,ACC_S; 
void lit(vec3 L,vec3 col,vec3 N,vec3 V,float r){float nl=dot(N,L);float d=clamp((nl+.12)/1.12,0.,1.);ACC_D+=col*d;if(nl<=0.)return;vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),a=r*r,a2=a*a,q=nh*nh*(a2-1.)+1.;float D=a2/(3.14*q*q+1e-5);float nv=max(dot(N,V),.05);ACC_S+=col*nl*min(D,60.)*.25/max(.12,nl*(1.-a)+a)/max(.2,nv*(1.-a)+a)*.6;}
void main(){
  if(uClip>.5&&vP.y<.012)discard;
  int p=int(vM.x+.5); float r=vM.y,mt=vM.z,al=vM.w; vec3 c=vC.rgb; float em=vC.a,h=0.,bs=0.; vec3 N=normalize(vN);
  vec3 a=abs(vON); vec2 u=a.y>.6?vO.xz:(a.x>a.z?vO.zy:vO.xy);
  vec3 V=normalize(uEye-vP);
  if(p==21){float f=abs(dot(N,V));float d=texture(uNz,vO.xz*.2+vec2(uT*.02,vO.y*.1-uT*.03)).r;o=vec4(c*em*(.6+.8*d),pow(f,2.)*(1.-vB.y)*(1.-vB.y)*al);o.rgb*=o.a;o.a=0.;return;}
  vec4 n=texture(uNz,u*.21),m=texture(uNz,u*1.3+.37);
  if(p==20){vec4 t=texture(uAt,vB.xy);c*=t.rgb*t.rgb;al*=t.a;if(al<.5)discard;r=mix(r,.9,m.r*.4);}
  else if(p==1){vec2 q=u/.3;float g=grid(q,.035);float v=h2(floor(q));c*=.84+.22*v;c=mix(c,c*.25,g);c*=.78+.4*n.r;r=mix(r+.25*(1.-m.r)*n.r,.9,g);h=-g*.5*nr(q)+m.b*.02;bs=.010;}
  else if(p==12){vec2 q=u/1.1;float g=grid(q,.012);c*=.86+.2*h2(floor(q));c=mix(c,c*.22,g);c*=.7+.55*n.r;r=mix(r+.2*(m.r-.5),.9,g);h=-g*nr(q)+m.b*.03;bs=.010;}
  else if(p==11){vec2 q=u/1.2;float g=grid(q,.006);vec4 k=texture(uNz,u*1.9);float ch=smoothstep(.62,.8,1.-k.g);c=mix(c,mix(vec3(.45,.4,.33),vec3(.1,.16,.17),h2(floor(u*6.))),ch*.55);c=mix(c,c*.3,g);c*=.7+.5*n.r;r+=.25*(m.r-.4);h=m.r*.05;bs=.004;}
  else if(p==2||p==15){float w=p==2?.14:.19;vec2 q=vec2(u.y/w,u.x);float id=floor(q.x),fw=fwidth(q.x)*1.1+1e-5,e=(1.-smoothstep(max(.03,fw*.5)-fw*.5,max(.03,fw*.5)+fw*.7,.5-abs(fract(q.x)-.5)))*clamp(.03/fw*1.8,0.,1.);float gr=texture(uNz,vec2(u.x*.18+id*.37,u.y*2.2)).a;float jn=smoothstep(.496,.5,abs(fract(u.x/2.4+h2(vec2(id,3.)))-.5))*step(fw,.12);e=max(e,jn);c*=.62+.35*h2(vec2(id,1.))+.35*gr;c=mix(c,c*.15,e);r+=.2*(gr-.5);h=-e*.5*step(fw,.07)+gr*.18;bs=.010;}
  else if(p==3){c*=.58+.7*n.r*.9+.12*m.b;float cr=smoothstep(.5,.72,texture(uNz,u*.07+.5).r);c*=1.-.35*cr;h=m.r*.35+m.b*.10;bs=.012;r+=.15*(m.r-.5);}
  else if(p==16){c*=.72+.45*n.r;float st=smoothstep(.55,.95,texture(uNz,vec2(u.x*.9,u.y*.05)).r)*.5;c*=1.-st*smoothstep(3.5,.0,u.y)*.8;h=m.b*.12+m.r*.1;bs=.006;}
  else if(p==4){float s=texture(uNz,vec2(u.x*.12,u.y*3.)).a;c*=.7+.5*s;float ru=smoothstep(.56,.75,n.r*.75+m.r*.35);c=mix(c,vec3(.16,.055,.02)*(.6+m.r),ru*.85);mt*=1.-ru;r=mix(r+.15*(s-.5),.92,ru);h=s*.05+ru*m.b*.35;bs=.008;}
  else if(p==5){float w=sin(u.x*420.)*sin(u.y*420.);c*=.8+.28*n.r+.1*m.b;h=m.r*.45+m.b*.08;bs=.012;r=.92;}
  else if(p==24){vec4 t=texture(uSk,vB);c*=pow(t.rgb,vec3(2.2));float ck=step(.7,r);h=mix(m.b*.04,n.r*.30+m.r*.25+m.b*.08,ck)+dot(t.rgb,vec3(.33))*.35;bs=.007;}
  else if(p==29){float g=texture(uNz,vec2(vO.y*.25,atan(vO.x,vO.z)*.42)).a,q=texture(uNz,vec2(vO.y*.5+.3,atan(vO.x,vO.z)*1.3)).a;c*=.35+1.0*g*q*1.6;h=g*.5+q*.4;bs=.010;r=.42+.3*q;}
  else if(p==25){float k=texture(uNz,vec2((vO.x+vO.z)*.8,vO.y*.22)).r,q=texture(uNz,vO.xy*.6+vO.z*.3).g;c*=.72+.5*k;c=mix(c,c*vec3(1.1,.8,.5),smoothstep(.45,.1,q)*.6);h=k*.8+q*.25;bs=.020;r=.32+.2*q;}
  else if(p==26){vec2 q=u/vec2(.24,.082);q.x+=.5*mod(floor(q.y),2.);float g=grid(q*vec2(1.,1.),.05);float v=h2(floor(q));c*=.62+.5*v;c=mix(c,vec3(.20,.18,.16),g);c*=.65+.6*n.r;float st=smoothstep(.5,.9,texture(uNz,vec2(u.x*.6,u.y*.05)).r);c*=1.-.45*st;h=-g*.8*nr(q)+m.b*.12;bs=.012;r=.9;}
  else if(p==27){vec2 q=u/.62;vec2 f=fract(q)-.5;float dm=abs(f.x)+abs(f.y);float w=fwidth(q.x)*1.5;float a1=smoothstep(.40+w,.40,dm)*smoothstep(.30-w,.30,dm),a2=smoothstep(.12+w,.12,dm);c=mix(c,c*vec3(2.4,1.9,.9)+vec3(.02,.012,.0),(a1*.55+a2*.6)*clamp(1.-w*2.,0.,1.));c*=.6+.55*n.r+.12*m.b;h=m.r*.4;bs=.008;r=.96;}
  else if(p==28){float t=uT;vec2 q=vB.xy;float j=floor(t*18.);float sc=step(.997-.01*h2(vec2(j,3.)),h2(vec2(floor(q.x*260.),j)));float bl=smoothstep(.02,.0,length((q-vec2(h2(vec2(j,1.)),h2(vec2(j,2.))))*vec2(1.6,1.))-.008*h2(vec2(j,7.)))*step(.6,h2(vec2(j,9.)));
    float hz=.38+.04*sin(q.x*5.+t*.1);float mn=smoothstep(.09,.08,length((q-vec2(.68,.70))*vec2(1.7,1.)));float tr=texture(uNz,vec2(q.x*.35+t*.006,.3)).r;float hill=step(q.y,hz-.12+tr*.30);float fig=smoothstep(.02,.012,abs(q.x-(.36+.02*sin(t*.3)))*(1.4+3.*step(.43,q.y)))*step(q.y,.50)*step(.12,q.y);
    float v=mix(.42+.2*q.y,.10,hill)+mn*.7;v=mix(v,.03,fig);v*=.80+.2*h2(vec2(j,4.));v+=(m.b-.5)*.16;v=mix(v,1.,max(sc*.5,bl));c=vec3(v*1.02,v*.95,v*.80);em*=1.;r=.9;}
  else if(p==7){c*=.86+.22*m.r;c.r*=1.+.12*(n.b-.5);h=m.b*.06;bs=.004;}
  else if(p==6){vec4 k=texture(uNz,(vO.xy+vO.zy)*2.1);float cc=k.g;c*=.35+1.1*cc;h=cc;bs=.018;r=.6+.35*cc;em*=smoothstep(.25,.9,cc)*(.7+.3*sin(uT*2.+vO.y*7.));}
  else if(p==8){float g=texture(uNz,vec2(u.x*.16,u.y*1.5)).a;c*=.6+.65*g;r+=.2*(g-.5);h=g*.12;bs=.005;}
  else if(p==10||p==14){float t=uT*.05;vec3 w1=texture(uNz,vP.xz*.12+vec2(t,t*.6)).rgb,w2=texture(uNz,vP.xz*.21-vec2(t*.7,-t)).rgb;h=w1.r+w2.r;N=bump(vP,N,h,p==14?.5:.05);}
  if(bs>0.&&p!=10&&p!=14)N=bump(vP,N,h,bs);
  float up=smoothstep(.75,.95,N.y);float pud=0.;
  if(uWet.x>0.&&vM.x<13.5&&p!=10&&uTint.w<.5){float q=texture(uNz,vP.xz*.085+.21).r;pud=smoothstep(.62-uWet.x*.42,.72-uWet.x*.3,q)*up*step(vP.y,.25);float damp_=uWet.x*(.35+.3*up);c*=1.-.45*max(pud,damp_*.6);r=mix(mix(r,r*.6,damp_),.06,pud);N=normalize(mix(N,vec3(0.,1.,0.),pud*.92));}
  r=clamp(r,.05,1.);
  ACC_D=mix(uAB,uAT,N.y*.5+.5); ACC_S=vec3(0.);
  for(int i=0;i<uLN;i++){vec3 L=uLP[i].xyz-vP;float d2=dot(L,L),R=uLP[i].w,f=clamp(1.-pow(d2/(R*R),2.),0.,1.);if(f<=0.)continue;float at=f*f/(1.+d2*.55);lit(L/sqrt(d2),uLC[i]*at,N,V,r);}
  for(int i=0;i<2;i++){if(uSA[i].w<=0.)continue;vec3 L=uSP[i]-vP;float d=length(L);L/=d;float ct=dot(-L,uSD[i]);float k=smoothstep(uSA[i].y,uSA[i].x,ct);if(k<=0.||d>uSA[i].z)continue;float at=k*pow(1.-d/uSA[i].z,1.2)/(1.+d*d*.045);at*=sh(i,vP,normalize(vN));lit(L,uSC[i]*at,N,V,r);}
  if(uWet.z>0.){float t=uT*.04;float k1=texture(uNz,vP.xz*.13+vP.y*.07+vec2(t,t*.4)).g,k2=texture(uNz,vP.xz*.17-vP.y*.05-vec2(t*.6,t)).g;ACC_D+=vec3(.12,.5,.62)*pow(clamp(1.-min(k1,k2)*1.5,0.,1.),3.)*uWet.z*(.4+.6*max(N.y,0.));}
  float F=pow(1.-max(dot(N,V),0.),5.);vec3 f0=mix(vec3(.04),c,mt),kd=c*(1.-mt*.85);
  vec3 R=reflect(-V,N);vec3 env=mix(uAB,uAT,R.y*.5+.5)*1.4;
  vec3 col=kd*ACC_D+ACC_S*mix(f0,vec3(1.),F*.6)+env*mix(f0,vec3(1.),F*(1.-r))*(1.-r*.8);
  if(uWet.y>.5&&vN.y>.85&&vP.y<.35&&uTint.w<.5){vec2 q=gl_FragCoord.xy/uRes+N.xz*vec2(.12,.2)*(p==10?1.4:1.);vec3 rf=vec3(0.);float bl=mix(.0015,.02,r);for(int i=0;i<4;i++){float an=float(i)*1.57+h2(gl_FragCoord.xy)*6.28;rf+=texture(uRf,q+vec2(cos(an),sin(an)*1.8)*bl).rgb;}rf*=.25;float k=mix(.03,1.,pow(1.-max(dot(vec3(0.,1.,0.),V),0.),3.))*(1.-smoothstep(.12,.75,r));if(p==10)k=max(k,.18);col+=rf*k*.95;}
  if(uTint.w>.5){float rim=pow(1.-max(dot(N,V),0.),3.);col+=uRim*rim*(.35+.65*max(N.y,0.));col=mix(col,uTint.rgb*2.,clamp(uTint.w-1.,0.,1.));}
  col+=c*em*uGrow;
  float d=length(uEye-vP);float fg=1.-exp(-d*uFog.w);if(p==14)fg=1.-exp(-d*uFog.w*1.3);
  if(p==22){float fr=.06+.7*F;vec3 g=env*1.2+ACC_S*2.;float dr=smoothstep(.72,.9,m.r);o=vec4(mix((g+c*.2*ACC_D)*(fr+dr*.1),uFog.rgb,fg*.4),clamp(al*(.35+fr),0.,1.));return;}
  if(p==23){float e=clamp(1.-dot(vB.xy,vB.xy),0.,1.);al*=smoothstep(.0,.45,e*(.55+.9*m.r)-.12);}
  col=mix(col,uFog.rgb,fg); o=vec4(col,al);
}`;
const DFRAG = `#version 300 es
precision mediump float; in vec4 vM; void main(){ if(vM.w<.6||vM.x>20.5)discard; }`;
const QVERT = `#version 300 es
out vec2 v; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const PVERT = `#version 300 es
layout(location=0) in vec4 aA; layout(location=1) in vec4 aC; layout(location=2) in vec4 aV;
uniform mat4 uVP; uniform vec3 uR,uU,uEye; out vec2 q; out vec4 c; flat out int k;
void main(){ vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=s; c=aC; k=int(aV.w+.5); vec3 p=aA.xyz;
  if(k==1){vec3 d=aV.xyz;float l=length(d);d/=max(l,1e-4);vec3 w=normalize(cross(d,uEye-p));p+=d*s.y*l+w*s.x*aA.w;}
  else if(k==4){p+=vec3(s.x,0.,s.y)*aA.w;}
  else{float a=aV.x,cs=cos(a),sn=sin(a);vec2 r=vec2(s.x*cs-s.y*sn,s.x*sn+s.y*cs);p+=(uR*r.x+uU*r.y)*aA.w;}
  gl_Position=uVP*vec4(p,1.); }`;
const PFRAG = `#version 300 es
precision highp float; in vec2 q; in vec4 c; flat in int k; uniform sampler2D uNz; out vec4 o;
void main(){ float d=dot(q,q),a;
  if(k==1)a=(1.-q.x*q.x)*(1.-abs(q.y));
  else if(k==2){a=clamp(1.-d,0.,1.);a*=a*smoothstep(.2,.8,texture(uNz,q*.22+c.a*.3).r+.15);}
  else if(k==3){float s=max(0.,1.-abs(q.x)*9.*(.2+abs(q.y)))*(1.-abs(q.y))+max(0.,1.-abs(q.y)*9.*(.2+abs(q.x)))*(1.-abs(q.x));a=s+.5*exp(-d*14.);}
  else if(k==4){a=smoothstep(.0,.35,clamp(1.-d,0.,1.)*(.5+.9*texture(uNz,q*.13+c.rg).r)-.18);}
  else a=clamp(1.-d,0.,1.);
  if(a<=.003)discard; bool add=k==1||k==3||k==0; o=vec4(c.rgb*c.a*a,add?0.:c.a*a); }`;
const AOFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uD; uniform vec4 uPj; uniform vec2 uPx; out vec4 o;
float z(vec2 u){float d=texture(uD,u).r*2.-1.;return uPj.y/(d+uPj.x);}
vec3 vp(vec2 u){float d=z(u);return vec3((u*2.-1.)*uPj.zw*d,-d);}
void main(){ vec3 p=vp(v); if(-p.z>60.){o=vec4(1.);return;} vec3 dx=dFdx(p),dy=dFdy(p); vec3 n=normalize(cross(dx,dy)); float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)*6.28,oc=0.; float R=.55/max(-p.z,.5);
  for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,t=a+float(i)*2.4;vec2 u=v+vec2(cos(t)*uPj.w/uPj.z,sin(t))*R*f*.5; vec3 s=vp(u)-p; float l=length(s); oc+=max(0.,dot(s/max(l,1e-4),n)-.12)*smoothstep(1.1,.15,l);}
  o=vec4(clamp(1.-oc*.2,0.,1.)); }`;
const BLFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform vec2 uPx; uniform float uTh; out vec4 o;
void main(){ vec3 s=vec3(0.); float w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float k=(x==0?2.:1.)*(y==0?2.:1.);s+=min(texture(uX,v+vec2(x,y)*uPx*1.25).rgb,vec3(14.))*k;w+=k;} s/=w; if(uTh>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uTh,uTh*2.2,l);} o=vec4(s,1.); }`;
const CFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX,uA,uB1,uB2,uB3,uD; uniform vec4 uG; uniform vec4 uH; uniform vec3 uGa,uGb; uniform float uT,uAO; uniform vec4 uPj; out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){ vec2 u=v,c=u-.5; float e=dot(c,c);
  if(uH.y>0.){u+=vec2(sin(u.y*17.+uT*2.1),cos(u.x*13.+uT*1.7))*.0035*uH.y*smoothstep(.02,.4,e);}
  float ab=(.0012+.006*uH.y+.01*uH.z)*e*4.; vec3 x=vec3(texture(uX,u-c*ab).r,texture(uX,u).g,texture(uX,u+c*ab).b);
  if(uAO>.5){vec2 p=1./vec2(textureSize(uA,0));float a=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++)a+=texture(uA,u+(vec2(i,j)-1.5)*p).r;a/=16.;x*=mix(1.,a,.85);}
  vec3 b=texture(uB1,u).rgb*.4+texture(uB2,u).rgb*.45+texture(uB3,u).rgb*.5; x+=b*uG.y;
  x*=uG.x; x=aces(x); float l=dot(x,vec3(.3,.59,.11));
  x=mix(x,x*mix(uGa,uGb,smoothstep(0.,.75,l)),1.); x=mix(vec3(l),x,uG.z*(1.-uH.x*.75));
  x*=1.-smoothstep(.12,.62,e)*uG.w; 
  float inf=uH.y*smoothstep(.1,.48,e+.04*sin(uT*1.6)); x=mix(x,x*vec3(1.05,.42,.36)+vec3(.05,.004,.0),inf*.75);
  x=mix(x,vec3(.55,.05,.03)*(.35+l),uH.z*smoothstep(.0,.5,e+.08)*.8);
  x*=uH.w; o=vec4(pow(x,vec3(1./2.2)),l); }`;
const FFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform vec2 uPx; uniform float uT,uGr; out vec4 o;
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){ vec3 m=texture(uX,v).rgb; float nw=L(texture(uX,v+vec2(-1,-1)*uPx).rgb),ne=L(texture(uX,v+vec2(1,-1)*uPx).rgb),sw=L(texture(uX,v+vec2(-1,1)*uPx).rgb),se=L(texture(uX,v+vec2(1,1)*uPx).rgb),mm=L(m);
  float lo=min(mm,min(min(nw,ne),min(sw,se))),hi=max(mm,max(max(nw,ne),max(sw,se))); vec3 c=m;
  if(hi-lo>max(.03,hi*.09)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03,.008);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*uPx;
    vec3 a=.5*(texture(uX,v+d*(1./3.-.5)).rgb+texture(uX,v+d*(2./3.-.5)).rgb),b=a*.5+.25*(texture(uX,v-d*.5).rgb+texture(uX,v+d*.5).rgb);float lb=L(b);c=(lb<lo||lb>hi)?a:b;}
  float g=fract(sin(dot(gl_FragCoord.xy+fract(uT*7.)*91.,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*uGr*(1.-.6*L(c)); o=vec4(c,1.); }`;

const R3 = {
  gl: null, scale: 1, q: { refl: 1, ao: 1, shadow: 1, max: 1 }, w: 0, h: 0, stats: { tris: 0 },
  init(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__shot });
    if (!gl) return false;
    this.cv = cv; this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear');
    this.main = this.prog(VERT, FRAG); this.depth = this.prog(VERT, DFRAG); this.part = this.prog(PVERT, PFRAG);
    this.pAO = this.prog(QVERT, AOFRAG); this.pBl = this.prog(QVERT, BLFRAG); this.pC = this.prog(QVERT, CFRAG); this.pF = this.prog(QVERT, FFRAG);
    this.noise = this.makeNoise(); this.empty = gl.createVertexArray();
    this.sh = [this.shadowTex(1024), this.shadowTex(1024)];
    this.pbuf = gl.createBuffer(); this.pvao = gl.createVertexArray(); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    this.pdata = new Float32Array(12 * 3000); gl.bufferData(gl.ARRAY_BUFFER, this.pdata.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null); return true;
  },
  prog(v, f) {
    const gl = this.gl, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader: ' + gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, v)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  },
  makeNoise() {
    const N = 256, d = new Uint8Array(N * N * 4), rg = mulberry(77), lat = {};
    const val = (per, x, y, s) => { const L = lat[per + '_' + s] || (lat[per + '_' + s] = Float32Array.from({ length: per * per }, rg)); const fx = x * per / N, fy = y * per / N, ix = Math.floor(fx), iy = Math.floor(fy); let tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); const g = (a, b) => L[((b % per + per) % per) * per + ((a % per + per) % per)]; return lerp(lerp(g(ix, iy), g(ix + 1, iy), tx), lerp(g(ix, iy + 1), g(ix + 1, iy + 1), tx), ty); };
    const C = 14, pts = []; for (let i = 0; i < C * C; i++) pts.push([rg(), rg()]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let f = 0, a = .5; for (let o = 0; o < 6; o++) { f += a * val(4 << o, x, y, 1); a *= .5; }
      const cx = x / N * C, cy = y / N * C, ix = Math.floor(cx), iy = Math.floor(cy); let m = 9;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = pts[((iy + j + C) % C) * C + (ix + i + C) % C]; const dx = ix + i + q[0] - cx, dy = iy + j + q[1] - cy; m = Math.min(m, dx * dx + dy * dy); }
      let s = 0; a = .5; for (let o = 0; o < 4; o++) { const L = 32 << o; s += a * val(Math.min(L, 256), x, y * 1, 5); a *= .5; }
      let k = 0; a = .55; for (let o = 0; o < 4; o++) { k += a * val(8 << o, y * 4 % N, x * .25, 9 + o); a *= .5; }
      const I = (y * N + x) * 4; d[I] = clamp((f - .5) * 1.7 + .5, 0, 1) * 255; d[I + 1] = clamp(Math.sqrt(m), 0, 1) * 255; d[I + 2] = rg() * 255; d[I + 3] = clamp((k - .5) * 1.5 + .5, 0, 1) * 255;
    }
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
  },
  setAtlas(canvas, slot = 'atlas') {
    const gl = this.gl, t = this[slot] || (this[slot] = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const a = gl.getExtension('EXT_texture_filter_anisotropic'); if (a) gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  },
  shadowTex(n) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, n };
  },
  target(w, h, hdr, depth) {
    const gl = this.gl, T = { w, h, t: gl.createTexture(), f: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, T.t);
    if (hdr && this.hdr) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const cl = () => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); cl();
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t, 0);
    if (depth) { T.d = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.d); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); cl(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.d, 0); }
    return T;
  },
  free(T) { if (!T) return; const gl = this.gl; gl.deleteTexture(T.t); if (T.d) gl.deleteTexture(T.d); gl.deleteFramebuffer(T.f); },
  resize(force) {
    const cw = this.cv.clientWidth || innerWidth, ch = this.cv.clientHeight || innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = Math.round(cw * dpr), H = Math.round(ch * dpr); const cap = Math.min(1, Math.sqrt(1920 * 1080 / (W * H))); W = Math.round(W * cap); H = Math.round(H * cap);
    const w = Math.max(64, Math.round(W * this.scale)), h = Math.max(64, Math.round(H * this.scale));
    if (!force && w === this.w && h === this.h && this.cv.width === W) return; this.cv.width = W; this.cv.height = H; this.w = w; this.h = h;
    for (const k of ['tS', 'tR', 'tA', 'b1', 'b2', 'b3', 'tL']) this.free(this[k]);
    const hw = w >> 1, hh = h >> 1; this.tS = this.target(w, h, 1, 1); this.tR = this.target(hw, hh, 1, 1); this.tA = this.target(hw, hh, 0); this.b1 = this.target(w >> 2, h >> 2, 1); this.b2 = this.target(w >> 3, h >> 3, 1); this.b3 = this.target(w >> 4, h >> 4, 1); this.tL = this.target(w, h, 0);
  },
  mesh(mb) {
    if (!mb.n) return null; const gl = this.gl, vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mb.i), gl.STATIC_DRAW);
    let o = 0;[3, 3, 4, 4, 3, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, VS * 4, o); o += n * 4; }); gl.bindVertexArray(null);
    return { vao, vb, ib, n: mb.i.length };
  },
  freeMesh(m) { if (!m) return; const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); },
  ID: M4.id(),
  drawItem(U, it) {
    const gl = this.gl; gl.uniformMatrix4fv(U.uMdl, false, it.m || this.ID); gl.uniform1i(U.uSkin, it.bones ? 1 : 0); if (it.bones) gl.uniformMatrix4fv(U.uB, false, it.bones);
    if (U.uTint) { const t = it.tint; gl.uniform4f(U.uTint, t ? t[0] : 0, t ? t[1] : 0, t ? t[2] : 0, it.char ? 1 + (t ? t[3] : 0) : 0); gl.uniform1f(U.uGrow, it.grow === undefined ? 1 : it.grow); }
    gl.bindVertexArray(it.mesh.vao); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0); this.stats.tris += it.mesh.n / 3;
  },
  spotVP(s) { const t = [s.p[0] + s.d[0], s.p[1] + s.d[1], s.p[2] + s.d[2]]; const up = Math.abs(s.d[1]) > .95 ? [0, 0, 1] : [0, 1, 0]; return M4.mul(M4.persp(Math.min(2.7, Math.acos(s.out) * 2 + .06), 1, s.near || .15, s.range), M4.look(s.p, t, up)); },
  /* camera roll, in radians */
  up(sc) { if (!sc.roll) return [0, 1, 0]; const f = sc.eye.map((v, i) => sc.target[i] - v), l = Math.hypot(f[0], f[2]) || 1, s = Math.sin(sc.roll); return [-f[2] / l * s, Math.cos(sc.roll), f[0] / l * s]; },
  /* sc: {eye,target,fov,lights,spots[2],ambT,ambB,fog,wet,refl,caustic,items,trans,parts,grade...} */
  render(sc) {
    const gl = this.gl; if (gl.isContextLost()) return; this.resize(); this.stats.tris = 0; const T = sc.time % 1000;
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.depthMask(true);
    const vps = [];
    gl.useProgram(this.depth.p); gl.uniform1f(this.depth.u.uT, T); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    for (let i = 0; i < 2; i++) {
      const s = sc.spots[i]; if (!s || !s.on) { vps.push(this.ID); continue; } const vp = this.spotVP(s); vps.push(vp);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh[i].f); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); if (!this.q.shadow) continue;
      gl.uniformMatrix4fv(this.depth.u.uVP, false, vp); for (const it of sc.items) if (!it.noShadow && it !== s.skip) this.drawItem(this.depth.u, it);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    const asp = this.w / this.h, near = .12, far = 140, pj = M4.persp(sc.fov, asp, near, far), vw = M4.look(sc.eye, sc.target, this.up(sc)), VP = M4.mul(pj, vw); sc.VP = VP;
    const U = this.main.u; gl.useProgram(this.main.p);
    const tex = (n, t, u) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u, n); };
    tex(0, this.sh[0].t, U.uS0); tex(1, this.sh[1].t, U.uS1); tex(2, this.noise, U.uNz); tex(3, this.atlas, U.uAt); tex(5, this.skins, U.uSk); gl.uniform1i(U.uRf, 4);
    gl.uniform1f(U.uT, T); gl.uniform3fv(U.uAT, sc.ambT); gl.uniform3fv(U.uAB, sc.ambB); gl.uniform4fv(U.uFog, sc.fog); gl.uniform3fv(U.uRim, sc.rim || [0, 0, 0]);
    const lp = new Float32Array(40), lc = new Float32Array(30), L = sc.lights.slice(0, 10); L.forEach((l, i) => { lp.set([l.x, l.y, l.z, l.r], i * 4); lc.set(l.c, i * 3); });
    gl.uniform4fv(U.uLP, lp); gl.uniform3fv(U.uLC, lc); gl.uniform1i(U.uLN, L.length);
    const sm = new Float32Array(32), sp = new Float32Array(6), sd = new Float32Array(6), scol = new Float32Array(6), sa = new Float32Array(8);
    for (let i = 0; i < 2; i++) { const s = sc.spots[i]; if (!s || !s.on) continue; sm.set(vps[i], i * 16); sp.set(s.p, i * 3); sd.set(s.d, i * 3); scol.set(s.c, i * 3); sa.set([s.in, s.out, s.range, 1], i * 4); }
    gl.uniformMatrix4fv(U.uSM, false, sm); gl.uniform3fv(U.uSP, sp); gl.uniform3fv(U.uSD, sd); gl.uniform3fv(U.uSC, scol); gl.uniform4fv(U.uSA, sa);
    const doR = this.q.refl && sc.refl, bg = sc.fog; gl.enable(gl.CULL_FACE);
    if (doR) {
      const mir = M4.id(); mir[5] = -1; mir[13] = 2 * (sc.reflY || 0); gl.bindFramebuffer(gl.FRAMEBUFFER, this.tR.f); gl.viewport(0, 0, this.tR.w, this.tR.h); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      tex(4, this.noise); gl.uniform4f(U.uWet, sc.wet || 0, 0, sc.caustic || 0, 0); gl.uniform2f(U.uRes, this.tR.w, this.tR.h); gl.uniform1f(U.uClip, 1); gl.uniform3f(U.uEye, sc.eye[0], 2 * (sc.reflY || 0) - sc.eye[1], sc.eye[2]);
      gl.uniformMatrix4fv(U.uVP, false, M4.mul(VP, mir)); gl.cullFace(gl.FRONT); for (const it of sc.items) if (!it.noRefl) this.drawItem(U, it); gl.cullFace(gl.BACK);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.tS.f); gl.viewport(0, 0, this.w, this.h); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    tex(4, doR ? this.tR.t : this.noise); gl.uniform4f(U.uWet, sc.wet || 0, doR ? 1 : 0, sc.caustic || 0, 0); gl.uniform2f(U.uRes, this.w, this.h); gl.uniform1f(U.uClip, 0); gl.uniform3fv(U.uEye, sc.eye); gl.uniformMatrix4fv(U.uVP, false, VP);
    for (const it of sc.items) this.drawItem(U, it);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); for (const it of sc.trans) if (!it.add) this.drawItem(U, it);
    gl.blendFunc(gl.ONE, gl.ONE); for (const it of sc.trans) if (it.add) this.drawItem(U, it);
    if (sc.parts && sc.parts.n) {
      const p = this.part; gl.useProgram(p.p); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(p.u.uVP, false, VP); gl.uniform3f(p.u.uR, vw[0], vw[4], vw[8]); gl.uniform3f(p.u.uU, vw[1], vw[5], vw[9]); gl.uniform3fv(p.u.uEye, sc.eye); tex(2, this.noise, p.u.uNz);
      gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pdata.subarray(0, sc.parts.n * 12)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sc.parts.n);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.bindVertexArray(this.empty);
    const pass = (P_, t, f) => { gl.useProgram(P_.p); gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : this.cv.width, t ? t.h : this.cv.height); f(P_.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const pjv = [-pj[10], pj[14], 1 / pj[0], 1 / pj[5]]; pjv[0] = pj[10]; pjv[1] = pj[14];
    if (this.q.ao) pass(this.pAO, this.tA, u => { tex(0, this.tS.d, u.uD); gl.uniform4f(u.uPj, pjv[0], pjv[1], pjv[2], pjv[3]); });
    const bl = (s, t, th) => pass(this.pBl, t, u => { tex(0, s.t, u.uX); gl.uniform2f(u.uPx, 1 / t.w * .5, 1 / t.h * .5); gl.uniform1f(u.uTh, th); });
    bl(this.tS, this.b1, .75); bl(this.b1, this.b2, 0); bl(this.b2, this.b3, 0);
    const g = sc.grade || {}, fx = sc.fx || {};
    pass(this.pC, this.tL, u => { tex(0, this.tS.t, u.uX); tex(1, this.tA.t, u.uA); tex(2, this.b1.t, u.uB1); tex(3, this.b2.t, u.uB2); tex(4, this.b3.t, u.uB3); gl.uniform1f(u.uAO, this.q.ao); gl.uniform1f(u.uT, T); gl.uniform4f(u.uG, (g.exp || 1) * (sc.gamma || 1), g.bloom === undefined ? .8 : g.bloom, g.sat || 1, g.vig === undefined ? .75 : g.vig); gl.uniform4f(u.uH, fx.grey || 0, fx.bloom || 0, fx.hurt || 0, fx.fade === undefined ? 1 : fx.fade); gl.uniform3fv(u.uGa, g.lo || [1, 1, 1]); gl.uniform3fv(u.uGb, g.hi || [1, 1, 1]); });
    pass(this.pF, null, u => { tex(0, this.tL.t, u.uX); gl.uniform2f(u.uPx, 1 / this.w, 1 / this.h); gl.uniform1f(u.uT, T); gl.uniform1f(u.uGr, sc.grain === undefined ? .055 : sc.grain); });
  }
};
