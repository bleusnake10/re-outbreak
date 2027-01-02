/* ---------- WebGL2 renderer ----------
   forward shading into an HDR target; contact-hardening shadows from three spot lights; a probe of
   every room for bounced light and reflections; light shafts; occlusion; glow; focus; film finish.
   Every material has a small program of its own. All of them in one would be tidier, and on Windows, where a picture
   looked up inside an "if" is looked up whether or not, every spot on the screen would then pay for the lot            */
/* what every surface has to know about the picture being drawn: sent in one parcel a picture, not piece by piece to each material */
const FRAME = `layout(std140) uniform Frame{mat4 uVP;mat4 uSM[3];vec4 uLP[10];vec4 uLC[10];vec4 uSP[3];vec4 uSD[3];vec4 uSC[3];vec4 uSA[3];vec4 uSB[3];vec4 uFog;vec4 uBox;vec4 uQ;vec4 uWr;vec4 uWet;vec4 uSee;vec4 uE_;vec4 uT_;vec4 uB_;vec4 uR_;vec4 uP_;vec4 uRs;vec4 uN;};
#define uEye uE_.xyz
#define uT uE_.w
#define uAT uT_.xyz
#define uClip uT_.w
#define uAB uB_.xyz
#define uRim uR_.xyz
#define uPr uP_.xyz
#define uRes uRs.xy
#define uLN int(uN.x)
#define uNS int(uN.y)`;
const FAT = { uVP: 0, uSM: 16, uLP: 64, uLC: 104, uSP: 144, uSD: 156, uSC: 168, uSA: 180, uSB: 192, uFog: 204, uBox: 208, uQ: 212, uWr: 216, uWet: 220, uSee: 224, uEye: 228, uT: 231, uAT: 232, uClip: 235, uAB: 236, uRim: 240, uPr: 244, uRes: 248, uN: 252 };
const BONES_ = `if(uSkin>0){ mat4 m=uB[aJ.x]*aW.x+uB[aJ.y]*aW.y+uB[aJ.z]*aW.z+uB[aJ.w]*aW.w; p=m*p; /*n*/ }`, SKEL = `layout(std140) uniform Bones{mat4 uB[32];};`;
/* what goes with a thing rather than with the picture: tint and whether it is alive; growth, deadness, rime, thinness; dye; hair */
const THING = `uniform vec4 uI_[4];
#define uTint uI_[0]
#define uGrow uI_[1].x
#define uDead uI_[1].y
#define uRi uI_[1].z
#define uKp uI_[1].w
#define uDy uI_[2].xyz
#define uHc uI_[3].xyz`;
const CORNER = `layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aM; layout(location=4) in uvec4 aJ; layout(location=5) in vec2 aU; layout(location=6) in vec4 aW;
vec3 od(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.xy+=vec2(n.x>=0.?-t:t,n.y>=0.?-t:t);return normalize(n);}`;
const VERT = p => `#version 300 es
precision highp float;
${CORNER}
${FRAME}
${SKEL}
uniform mat4 uMdl; uniform int uSkin; invariant gl_Position;
out vec3 vP,vN,vO,vON; out vec4 vC,vM; out vec2 vB;
void main(){
  vec4 p=vec4(aP,1.); vec3 n=od(aN);vON=n;
  ${BONES_.replace('/*n*/', 'n=mat3(m)*n;')}${p === 14 ? `
  { float a=p.x*.35+uT*1.1,b=p.z*.28-uT*.9+p.x*.12,c=(p.x+p.z)*.8+uT*1.9;
    p.y+=sin(a)*.28+sin(b)*.34+sin(c)*.07; n=normalize(vec3(-cos(a)*.1-cos(b)*.04-cos(c)*.05,1.,-cos(b)*.095-cos(c)*.05)); }` : ''}
  p=uMdl*p; vP=p.xyz; vN=mat3(uMdl)*n; vO=aP; vC=aC; vM=aM; vB=aU; gl_Position=uVP*p; }`;
/* only the shape: for shadows, and for finding out what is in front before anything is painted. cut: hair, which has gaps in it */
const DVERT = cut => `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=4) in uvec4 aJ; ${cut ? 'layout(location=5) in vec2 aU; ' : ''}layout(location=6) in vec4 aW;
${SKEL}
uniform mat4 uVP,uMdl; uniform int uSkin; invariant gl_Position;${cut ? ' out vec2 vB;' : ''}
void main(){ vec4 p=vec4(aP,1.); ${BONES_} p=uMdl*p; ${cut ? 'vB=aU; ' : ''}gl_Position=uVP*p; }`;
const DFRAG = cut => cut ? `#version 300 es
precision highp float; in vec2 vB; uniform sampler2D uHa; void main(){ if(texture(uHa,vB).a<.45)discard; }` : `#version 300 es
precision mediump float; void main(){}`;
const NSPOT = 3, NLP = 10;
/* light and shadow shared by the surface and the air passes. The three lamps' shadows lie side by side in one picture */
const GLSH = `uniform highp sampler2DShadow uS0; uniform highp sampler2D uD0;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 tl(int i,vec2 c){return vec2((clamp(c.x,.002,.998)+float(i))/3.,c.y);}
float sc(int i,vec3 c){return textureLod(uS0,vec3(tl(i,c.xy),c.z),0.);}
float sd(int i,vec2 c){return textureLod(uD0,tl(i,c),0.).r;}`;
const FRAG = p_ => `#version 300 es
precision highp float; precision highp samplerCube;
in vec3 vP,vN,vO,vON; in vec4 vC,vM; in vec2 vB;
${FRAME}
#undef uClip
#define uClip 0.
${THING}
uniform sampler2D uNz,uAt,uRf,uSk,uHa,uHn; uniform highp sampler2DArray uMt,uDetail; uniform samplerCube uEn;
${GLSH}
const int p=${p_};
out vec4 o;
/* the same cloth in another dye: uDy.x turns the hue, uDy.y is how dark, uDy.z the hair */
vec3 dye(vec3 c){float l=dot(c,vec3(.30,.54,.16)),s=sin(uDy.x),k=cos(uDy.x);vec3 h=c-l;h=h*k+cross(vec3(.57735),h)*s+dot(h,vec3(.33333))*(1.-k);return max(h*(.76+.24*k)+l,vec3(0.))*uDy.y;}
/* tilt a normal by a height slope G measured along the surface coordinates u */
vec3 bg(vec3 P,vec3 N,vec2 G,vec2 u){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(u),uy=dFdy(u);vec3 a=cross(dy,N),b=cross(N,dx);float d=dot(dx,a);if(dot(ux,ux)+dot(uy,uy)>5.*(dot(dx,dx)+dot(dy,dy)))return N;vec3 g=sign(d)*(dot(G,ux)*a+dot(G,uy)*b);return normalize(abs(d)*N-g+1e-9*N);}
vec2 ng(vec2 p,vec4 k){float e=max(1./512.,.6*max(fwidth(p.x),fwidth(p.y)));float c=dot(k,texture(uNz,p));return vec2(dot(k,texture(uNz,p+vec2(e,0.)))-c,dot(k,texture(uNz,p+vec2(0.,e)))-c)/e;}
/* the same, along the side a figure's surface faces: the derivative is worked out for that side, so there is no line where sides meet */
vec2 gU,gX,gY;
vec4 nzu(vec2 k,vec2 o_){return textureGrad(uNz,gU*k+o_,gX*k,gY*k);}
vec2 ngu(vec2 k,vec2 o_,vec4 q){vec2 p=gU*k+o_,x=gX*k,y=gY*k;float e=max(1./512.,.6*max(abs(x.x)+abs(y.x),abs(x.y)+abs(y.y)));float c=dot(q,textureGrad(uNz,p,x,y));return vec2(dot(q,textureGrad(uNz,p+vec2(e,0.),x,y))-c,dot(q,textureGrad(uNz,p+vec2(0.,e),x,y))-c)/e;}
float grid(vec2 u,float w){vec2 f=fwidth(u)*1.1+1e-5,d=.5-abs(fract(u)-.5);vec2 e=(1.-smoothstep(max(vec2(w),f*.5)-f*.5,max(vec2(w),f*.5)+f*.7,d))*clamp(vec2(w)/f*1.6,0.,1.);return max(e.x,e.y);}
vec2 edge(vec2 q,float w,float b){vec2 c=fract(q)-.5,d=.5-abs(c),f=fwidth(q);return -sign(c)*smoothstep(w+b,w,d)*smoothstep(w*.3,w,d)*clamp(1.-max(f.x,f.y)*14.,0.,1.);}
float crk(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),w=i+g,r=g+fract(sin(vec2(dot(w,vec2(127.1,311.7)),dot(w,vec2(269.5,183.3))))*43758.5)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float RS=1.1,NO=1.;
/* the baked surfaces, and how each of them leans */
vec4 mx(vec2 q,float l){return texture(uMt,vec3(q,l));}
vec2 sl(vec4 t){return (t.xy-.50196)*2.;}
/* how far it is, in metres, to the nearest edge of the board or plate this is a face of; 9 when it is not one. Each corner carries the size of its face with it */
float edg(){if(vB.x<3.5)return 9.;if(dot(fwidth(vON),vec3(1.))>1e-3)return 0.;vec2 k=floor(vB*.25),t=vB-4.*k-1.,e=min(t,1.-t)*k*.005;return max(0.,min(e.x,e.y));}
/* uQ: first looks, edge samples, the size of a spot, how many looks for what is in the way; uN.z: all looks. Where the first few agree nobody asks the rest */
float sh(int i,vec3 P,vec3 N,vec3 L){
  vec4 q=uSM[i]*vec4(P+N*(.010+.026*(1.-clamp(dot(N,L),0.,1.)))*NO,1.);q.xyz/=q.w;q.xyz=q.xyz*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
  float a=ign(gl_FragCoord.xy)*6.2832,nr=uSB[i].x,fr=uSB[i].y,zr=nr*fr/(fr-q.z*(fr-nr)),R=.0016,s=0.,bn=99.;vec2 d0=vec2(cos(a),sin(a)),d=d0;const mat2 GA=mat2(-.737369,.675490,-.675490,-.737369);
  if(uQ.w>.5){float sr=uSB[i].w*uSB[i].z/zr*1.3,bl=0.;bn=0.;for(float j=.5;j<uQ.w;j+=1.){float e=sd(i,q.xy+d*sqrt(j/uQ.w)*sr);if(e<q.z-.00002){bl+=nr*fr/(fr-e*(fr-nr));bn+=1.;}d=GA*d;}
    if(bn<.5)return 1.;bl/=bn;R=clamp((zr-bl)/bl*uSB[i].w*uSB[i].z/zr,uQ.z*RS,.045);}
  float m=uN.z,st=floor(m/uQ.x+.5),z=q.z-R*.004,w=2.399963*st;mat2 G2_=mat2(cos(w),sin(w),-sin(w),cos(w));d=d0;
  for(float j=0.;j<m;j+=st){s+=sc(i,vec3(q.xy+d*sqrt((j+.5)/m)*R,z));d=G2_*d;}
  if(st<1.5||s<.01&&bn>uQ.w-.5)return s/uQ.x;
  for(float e=1.;e<st;e+=1.){float t=a+e*2.399963;d=vec2(cos(t),sin(t));for(float j=e;j<m;j+=st){s+=sc(i,vec3(q.xy+d*sqrt((j+.5)/m)*R,z));d=G2_*d;}}
  return s/m;}
/* the same from a relief picture, along the picture's own directions */
vec3 tn(vec3 P,vec3 N,vec2 q,vec3 m){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(q),uy=dFdy(q);vec3 a=cross(dy,N),b=cross(N,dx),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float k=inversesqrt(max(dot(T,T),dot(B,B))+1e-20);return normalize((T*m.x+B*m.y)*k+N*m.z);}
vec3 AD,AS,WR,HT,EX; float SHN,HAIRY,COAT,OC;
/* what a coat looks like when whoever is in it has lain in a cellar for a week */
vec2 fold(vec2 p,vec2 k,float w,float h){const float e=1./90.;p*=k;float c=textureLod(uNz,p,3.3).r,x=textureLod(uNz,p+vec2(e,0.),3.3).r-c,y=textureLod(uNz,p+vec2(0.,e),3.3).r-c,q=(c-.5)*w;return vec2(x,y)*k*(-2.*w*q*exp(-q*q))*h/e;}
/* cloth that has been worn all day: long soft folds, and sharper ones across them */
vec2 crease(vec2 p,vec3 a){return (fold(p+.23,vec2(1.05,.55),10.,.0042)+fold(p+.61,vec2(.62,1.55),11.,.0030)+fold(p+.37,vec2(2.6,1.7),9.,.0011))*smoothstep(.0,.16,abs(a.x-a.z))*(1.-smoothstep(.42,.60,a.y));}
vec3 soil(vec3 c,vec3 o,float n,float m,float f){vec2 k=o.xy+vec2(o.z*.7,0.);float s1=smoothstep(.40,.70,n*.5+m*.5),s2=smoothstep(.45,.60,texture(uNz,k*vec2(1.3,.5)).r),q=texture(uNz,k*vec2(2.3,1.3)+.7).r,sp=smoothstep(.87,.94,q+(m-.5)*.46+(f-.5)*.26),g=texture(uNz,k*3.3+.3).g+(m-.5)*.75+(f-.5)*.35,dr=smoothstep(.04,-.03,g-.10*q)*smoothstep(.56,.68,q);
  c=mix(vec3(dot(c,vec3(.30,.54,.16))),c,.80)*.70;c*=1.-.42*s1;c=mix(c,c*vec3(.55,.45,.34)+vec3(.006,.0045,.003),s2*.8);return mix(c,vec3(.021,.0052,.0036)*(.6+.8*f),max(sp*.90,dr*.85));}
void lit(vec3 L,vec3 col,vec3 N,vec3 V,float r){
  float nl=dot(N,L);AD+=col*clamp((nl+WR)/(1.+WR),0.,1.);if(nl<=0.&&HAIRY<.5)return;nl=max(nl,0.);vec3 H=normalize(L+V);float nv=max(dot(N,V),.05);
  if(HAIRY>.5){float t1=dot(HT,H),t2=dot(normalize(HT+N*.22),H);AS+=col*(.35+.65*nl)*max(0.,1.-SHN)*(pow(max(0.,1.-t1*t1),90.)*.55+vC.rgb*9.*pow(max(0.,1.-t2*t2),24.)*.30);return;}
  float nh=max(dot(N,H),0.),a=r*r,a2=a*a,q=nh*nh*(a2-1.)+1.,D=a2/(3.1416*q*q+1e-5);AS+=col*nl*min(D,90.)*.25/max(.10,nl*(1.-a)+a)/max(.16,nv*(1.-a)+a)*.7;
  if(COAT>0.){float b2=.012,q2=nh*nh*(b2-1.)+1.;AS+=col*nl*min(b2/(3.1416*q2*q2),40.)*COAT;}
  if(SHN>0.)AD+=col*nl*SHN*pow(1.-nv,3.);}
vec3 probe(vec3 d,float l){vec3 p=vec3(vP.x,vP.y-uBox.y,vP.z),k=(sign(d)*uBox.xyz-p)/(d+vec3(1e-5)*sign(d));float t=min(k.x,min(k.y,k.z));vec3 q=t>0.?p+vec3(0.,uBox.y,0.)+d*t-uPr:d;return textureLod(uEn,q,l).rgb;}
void main(){
  /* in front of whoever is being watched, or right up against the lens: thinned out */
  if(uSee.w>0.&&uKp<.5&&uClip<.5){vec3 q_=uSee.xyz-uEye,w_=vP-uEye;float t_=dot(w_,q_)/dot(q_,q_),k_=max(smoothstep(.56,1.,length(w_-q_*t_)/(uSee.w*(.34+.66*clamp(t_,0.,1.)))),smoothstep(.88,.95,t_));k_*=smoothstep(.12,.24,length(w_));if(k_<.995&&ign(floor(gl_FragCoord.xy))>=k_)discard;}
  /* and so is anybody standing where the lens is */
  if(uKp>1.001&&uClip<.5&&ign(floor(gl_FragCoord.xy))<uKp-1.)discard;
  float r=vM.y,mt=vM.z,al=vM.w; vec3 c=vC.rgb; float em=vC.a; vec3 N=normalize(vN); vec2 G=vec2(0.),G2=vec2(0.),uv2=vB;
  vec3 a=abs(vON); vec2 u=a.y>.6?vO.xz:(a.x>a.z?vO.zy:vO.xy); if(vM.x>4.5&&vM.x<5.5&&vM.z>1.5&&uTint.w<.5)u=vB; WR=vec3(.10); SHN=0.; HAIRY=0.; COAT=0.; HT=vec3(0.); EX=vec3(0.); OC=1.;
  vec3 V=normalize(uEye-vP); float dist=length(uEye-vP);
  if(p==21){float f=abs(dot(N,V));float d=texture(uNz,vO.xz*.2+vec2(uT*.02,vO.y*.1-uT*.03)).r;o=vec4(c*em*(.6+.8*d),pow(f,2.)*(1.-vB.y)*(1.-vB.y)*al);o.rgb*=o.a;o.a=0.;return;}
  vec4 n=texture(uNz,u*.21),m=texture(uNz,u*1.3+.37),f=texture(uNz,u*5.7+.11); float near=clamp(1.-dist*.10,0.,1.);
  const vec4 KR=vec4(1.,0.,0.,0.),KG=vec4(0.,1.,0.,0.),KA=vec4(0.,0.,0.,1.);
  /* people: skin 31, cloth and leather 32, hair 33, eyes 34, teeth 35, beard 36, burnt 37, tongue 38. vC.a is blood, vM.w contact shadow */
  if(p==18){vec3 D=normalize(vP-uEye);float t=uT*.0026,yy=max(D.y,0.),h=exp(-yy*4.2),hz=exp(-yy*11.);vec2 q=D.xz/(yy+.20);float n1=texture(uNz,q*.052+vec2(t,t*.4)).r,n2=texture(uNz,q*.127+vec2(t*1.8,-t*.3)+n1*.05).r,n3=texture(uNz,q*.33+vec2(t*2.6,t)).r,cl=mix(smoothstep(.36,.74,n1*.56+n2*.30+n3*.18),.45,hz*.85),dr=.5+.5*dot(normalize(D.xz+1e-4),uTint.yz);dr=mix(.30,1.,dr*dr);vec3 s=mix(uFog.rgb*.50,uFog.rgb*1.22,cl)+vec3(.046,.026,.0135)*uTint.x*dr*(h*(.35+.95*cl)+.12*cl),e=vec3(.30,.205,.150)*hz*dr+vec3(.120,.126,.144)*(.60+.40*h)-vec3(.062,.058,.052)*cl*(1.-.5*hz);s=mix(s,e,uGrow);s=mix(s,uFog.rgb,smoothstep(.035,-.10,D.y));o=vec4(s,1.);return;}
  if(p>30){{vec3 ox=dFdx(vO),oy=dFdy(vO),w_=a*a;w_*=w_;w_/=w_.x+w_.y+w_.z;gU=u;gX=a.y>.6?ox.xz:(a.x>a.z?ox.zy:ox.xy);gY=a.y>.6?oy.xz:(a.x>a.z?oy.zy:oy.xy);n=texture(uNz,vO.xz*.21)*w_.y+texture(uNz,vO.zy*.21)*w_.x+texture(uNz,vO.xy*.21)*w_.z;m=texture(uNz,vO.xz*1.3+.37)*w_.y+texture(uNz,vO.zy*1.3+.37)*w_.x+texture(uNz,vO.xy*1.3+.37)*w_.z;f=texture(uNz,vO.xz*5.7+.11)*w_.y+texture(uNz,vO.zy*5.7+.11)*w_.x+texture(uNz,vO.xy*5.7+.11)*w_.z;}em=0.;mt=0.;OC=vM.w;al=1.;RS=3.6;NO=p==44?2.1:1.35;bool bk=gl_FrontFacing==(uClip>.5);float ba=vC.a,dd=uDead;const vec3 LW=vec3(.35,.5,.15);vec4 t=texture(uHa,vB);
    if(p==31||p==37){vec2 e=1./vec2(textureSize(uHa,0));float l0=dot(t.rgb,LW),lx=dot(texture(uHa,vB+vec2(e.x,0.)).rgb,LW),ly=dot(texture(uHa,vB+vec2(0.,e.y)).rgb,LW);G2=vec2(lx-l0,ly-l0)/e*.0026;c*=pow(t.rgb,vec3(2.2));c=mix(vec3(dot(c,vec3(.32,.52,.16))),c,.86);
      G=ngu(vec2(7.),vec2(.3),KG)*.00022*(.2+near)+ngu(vec2(21.),vec2(0.),KR)*.00006*near;
      if(vM.z>.01){float q=texture(uNz,vB*173.).b*.55+texture(uNz,vB*97.+.3).a*.45,nq=clamp(1.-fwidth(vB.x)*600.,0.,1.);c=mix(c,uHc*uDy.z*.45+c*.18,vM.z*mix(.56,.22+.85*smoothstep(.38,.60,q),nq)*.80);}
      WR=mix(vec3(.225,.135,.105),vec3(.24,.19,.11),dd);r=mix(.50+.10*f.r,.36+.26*n.r,dd);COAT=mix(.030,.055,dd);
      if(dd>0.){float L_=dot(c,vec3(.3,.5,.2))*.90+.020,rt=vM.y,bl=rt+(m.r-.5)*.95+(n.g-.5)*.30+(f.r-.5)*.25;vec3 w=mix(vec3(L_)*vec3(1.14,1.05,.78),c,.26)*(.62+.56*n.r);float ve=smoothstep(.030,.0,abs(nzu(vec2(.9),vec2(.2)).r-.5))*smoothstep(.35,.7,nzu(vec2(.5),vec2(0.)).g),v2=smoothstep(.030,.004,abs(nzu(vec2(2.7),vec2(.63)).r-.5))*smoothstep(.38,.60,nzu(vec2(1.3),vec2(.21)).r);w*=(1.-.45*ve)*.56;
        w=mix(w,w*vec3(.42,.52,.56),v2*(.30+.70*rt)*.9);w=mix(w,w*vec3(1.05,.62,.54),smoothstep(.58,.80,f.g*.45+m.g*.35+rt*.3)*.45);w=mix(w,w*vec3(.46,.31,.37),smoothstep(.34,.80,bl)*.90);w=mix(w,vec3(.030,.018,.016)*(.55+.9*f.r),smoothstep(.84,1.18,bl)*.88);c=mix(c,w,dd);r=mix(r,r+.22*rt-.06,dd);
        G+=(ngu(vec2(2.1,1.3),vec2(.4),KR)*.0016+ngu(vec2(6.3,4.1),vec2(.1),KR)*.00042*near)*dd;}
      if(p==37){bool cl=vM.z>.5;vec2 w=vec2(vO.x+vO.z*.9,vO.y)+(n.rg-.5)*.05;float k1=crk(w*(cl?13.:22.)),k2=crk(w*61.+3.),hm=texture(uNz,vO.xy*.52+vO.z*.31+vec2(.1,-uT*.011)).g,ht=smoothstep(.40,.66,hm),fl_=.70+.30*sin(uT*5.3+hm*40.)*sin(uT*2.1+vO.y*7.),e1=smoothstep(cl?.055:.10,.0,k1),e2=smoothstep(.09,.0,k2);
        c=mix(vec3(.0105,.0085,.0078),vec3(.060,.052,.046),smoothstep(.52,.80,m.r*.6+f.r*.4))*(.55+.8*k1);if(cl)c=mix(c,c*vec3(1.,.9,.8)+t.g*t.g*.010,.6);c*=1.-.75*e1;G=ng(w*3.,KR)*.0030+ngu(vec2(7.),vec2(0.),KR)*.0010;G2=vec2(0.);r=.62+.25*m.g;COAT=.03;WR=vec3(.10,.05,.03);
        EX=vec3(3.6,.58,.055)*(e1*e1*1.5+.40*e2*e1+.030*(1.-k1))*ht*fl_*uGrow+vec3(1.5,.16,.01)*e2*smoothstep(.55,.75,hm)*.35*uGrow;}}
    else if(p==32){float d=t.g*2.,dr=fract(vM.z);bool me=vM.z>1.5;vec3 q=texture(uHn,vB).xyz*2.-1.;float sf=step(.7,vM.y)*(me?0.:1.);if(bk){N=-N;c*=.38;OC*=.7;}N=tn(vP,N,vB,vec3(vec2(q.x,-q.y)*(1.+.35*sf),max(q.z,.25)));c*=1.-.30*sf*smoothstep(.15,.75,length(q.xy));c=mix(c,uHc,smoothstep(.12,.30,t.g-t.b));c*=mix(1.,d,.92);c=mix(vec3(dot(c,vec3(.30,.54,.16))),c,.82);r=vM.y;WR=vec3(.14);
      if(me){mt=.9;r=vM.y;}else if(r>.7){c=dye(c);vec2 w=u*2300.;float wv=sin(w.x)*sin(w.y),fd=clamp(1.-max(fwidth(w.x),fwidth(w.y))*.55,0.,1.);c*=.90+.12*f.r+.13*wv*fd;G=ngu(vec2(5.7),vec2(.11),KR)*.0007+vec2(cos(w.x)*sin(w.y),sin(w.x)*cos(w.y))*.14*fd+crease(gU,a);SHN=.8;WR=vec3(.20);}
      else{r=clamp(r*(1.18-.32*(d-.6))+.14*(m.r-.5),.14,.9);G=ngu(vec2(5.7),vec2(.11),KG)*.0010+ngu(vec2(17.),vec2(0.),KR)*.00010*near;COAT=.03*(1.-r);}
      if(dd>.5&&!me){vec2 k=vec2(vO.x+vO.z*.8,vO.y)+(m.rg-.5)*.030+(n.gr-.5)*.05;float ms=smoothstep(.60,.72,texture(uNz,k*.43+uDy.zx*1.9).r)*step(uRi,.3),g_=texture(uNz,k*vec2(1.3,.50)+uDy.xz*3.1).g,tr_=g_+(m.r-.5)*.52+(f.r-.5)*.26,tr=smoothstep(.185,.150,tr_)*ms,rm=smoothstep(.29,.19,tr_)*ms*(1.-tr),s1=smoothstep(.44,.74,n.r*.45+m.r*.55),s2=smoothstep(.46,.62,texture(uNz,k*vec2(1.1,.45)+.31).r);
        c=mix(vec3(dot(c,vec3(.30,.54,.16))),c,.80)*.74;c*=1.-.42*s1;c=mix(c,c*vec3(.56,.47,.36)+vec3(.007,.0055,.0035),s2*.75);c=mix(c,c*1.5+.02,rm*f.r*.6);
        vec3 fl_=mix(vec3(.045,.008,.006),vec3(.115,.036,.023),smoothstep(.35,.75,m.g*.5+f.r*.5));c=mix(c,fl_*(.25+.75*smoothstep(.185,.05,tr_)),tr);r=mix(r,.30+.3*f.r,tr);COAT=mix(COAT,.16,tr);SHN*=1.-tr;G*=1.-tr;
        vec3 ex=dFdx(vP),ey=dFdy(vP),b1=cross(ey,N),b2=cross(N,ex);float dt_=dot(ex,b1),hh=1.-tr+.35*rm;N=normalize(abs(dt_)*N-sign(dt_)*(clamp(dFdx(hh),-.4,.4)*b1+clamp(dFdy(hh),-.4,.4)*b2)*.0035+1e-9*N);}
      float g1=smoothstep(.40,.78,n.r*.6+m.r*.4);c=mix(c,c*vec3(.50,.44,.37)+vec3(.005,.004,.003),g1*max(dr,.34));c*=1.-.14*smoothstep(.44,.72,n.r*.65+m.r*.35)*(1.-dd);c=mix(c,vec3(.040,.032,.024),smoothstep(.40,.02,vO.y+n.r*.24-.12)*dr*.75);}
    else if(p==33){float a_=t.a;vec2 z=vB*vec2(textureSize(uHa,0));float mp=max(0.,.5*log2(max(dot(dFdx(z),dFdx(z)),dot(dFdy(z),dFdy(z)))));a_*=1.+mp*.22;float st=.5,s2=.5,lk=.5;if(vM.z>.5)a_*=1.25*mix(1.,smoothstep(.30,.56,m.r*.6+f.r*.4)*.9,dd);else if(vM.z>.2)a_=1.;else{vec2 h_=vec2(vO.x+.010,vO.z+.030),hx=dFdx(vO.xz),hy=dFdy(vO.xz);float rr=max(dot(h_,h_),1e-5),an=atan(h_.x,h_.y)*.15915+(n.r-.5)*.030+(m.r-.5)*.010,ln=sqrt(rr)-vO.y,pk=smoothstep(.006,.050,sqrt(rr)),e_=textureLod(uHa,vB,5.4).a,ax=(h_.y*hx.x-h_.x*hx.y)/rr*.15915,ay=(h_.y*hy.x-h_.x*hy.y)/rr*.15915,lx=dot(h_,hx)/sqrt(rr)-dFdx(vO.y),ly=dot(h_,hy)/sqrt(rr)-dFdy(vO.y);
        st=textureGrad(uNz,vec2(ln*.90,an*7.),vec2(lx*.90,ax*7.),vec2(ly*.90,ay*7.)).a;s2=textureGrad(uNz,vec2(ln*1.3+.3,an*19.),vec2(lx*1.3,ax*19.),vec2(ly*1.3,ay*19.)).a;lk=textureGrad(uNz,vec2(ln*1.1+.6,an*2.+.3),vec2(lx*1.1,ax*2.),vec2(ly*1.1,ay*2.)).a;st=mix(.5,st,pk);s2=mix(.5,s2,pk);lk=mix(.5,lk,pk);
        if(dd>.5){float th=smoothstep(.52,.70,texture(uNz,vO.xz*1.7+vO.y*vec2(1.3,-1.6)+uDy.zx*2.7).r+(lk-.5)*.25);a_*=mix(1.,smoothstep(.50,.66,s2*.6+st*.4)*.95,th);}{float cu=(1.-smoothstep(mix(.30,.46,dd),mix(.80,.97,dd),e_))*mix(.40,1.,dd);a_*=smoothstep(cu*1.05-.10,cu*1.05+.06,s2*.55+st*.55);}}if(uQ.y<.5||uClip>.5){if(a_<.42)discard;}else{al=clamp((a_-.42)/max(fwidth(a_),.02)+.5,0.,1.);if(al<.02)discard;}
      if(bk&&(vM.z<.2||vM.z>.5))N=-N;if(vM.z<.5){c*=(.08+.98*mix(pow(max(t.g,mix(.36,.21,dd))*2.,1.7),.85,vM.z>.2?.8:0.))*.80*uDy.z;float k_=mix(.50,1.,dd);c*=mix(1.,(.16+.92*st+.80*s2)*mix(.58,1.12,smoothstep(.22,.66,lk)),k_);if(vM.z>.2)c*=mix(.62,.34,dd)+.50*vM.y;if(dd>.5){c=min(c,vec3(.17,.15,.13))*.58;c=mix(c,c*.72+vec3(.014,.012,.0085)*(.2+1.2*s2)*(vM.z>.2?.3:1.),.55);}vec2 e=1./vec2(textureSize(uHa,0));G2=vec2(texture(uHa,vB+vec2(e.x,0.)).g-t.g,texture(uHa,vB+vec2(0.,e.y)).g-t.g)/e*.0032;}OC=mix(.45,1.,OC);vec3 dn=vec3(0.,-1.,0.);float g3=texture(uNz,vB*vec2(9.,3.)).a;if(vM.z<.5)N=normalize(N+cross(N,dn)*((st-.5)*.55+(s2-.5)*.45)*mix(.55,1.,dd));HT=normalize(dn-N*dot(dn,N)+N*((t.g-.5)*.5+(s2-.5)*.7)+cross(N,dn)*((g3-.5)*.35+(st-.5)*.3)+vec3(1e-4));HAIRY=1.;WR=vec3(.32);r=.5;if(vM.z<.5)SHN=vM.z>.2?mix(.72,.94,dd):mix(.25,.55,dd)+.5*(1.-s2)*(1.-lk);}
    else if(p==34){float R=length(vB-.5),i_=smoothstep(.222,.196,R),pu=smoothstep(.060,.070,R);float l=dot(t.rgb,LW);vec3 sc_=pow(t.rgb,vec3(2.2))*vec3(1.02,.95,.90)*.86,ir=c*(.14+1.35*l*l)*pu;ir*=1.-.55*smoothstep(.15,.205,R);ir=mix(ir,vec3(.004),1.-pu);c=mix(sc_,ir,i_);c=mix(c,mix(vec3(.40,.34,.20)*(.55+.7*n.r),vec3(.44,.42,.33),i_)*(.75+.35*l),dd*.88);r=.09;COAT=.55;OC=mix(.42,1.,OC);WR=vec3(.22,.16,.13);}
    else if(p==48){vec3 o_=vO*11.;vec4 k=texture(uNz,o_.xy+o_.z*.6),k2=texture(uNz,o_.zy*.55+.3);float nv=max(dot(N,normalize(uEye-vP)),0.),co=smoothstep(.30,.95,nv+(k2.r-.5)*.5),vn=smoothstep(.040,.0,abs(k2.g-.5))*.9,bl=smoothstep(.50,.72,k.r*.6+k2.b*.4);c*=.30+.5*k.g;c=mix(c,vec3(.050,.006,.004),bl*.6);EX=vec3(1.75,.46,.045)*co*(.18+.82*(1.-bl))*(1.-.85*vn)*uGrow+vec3(.34,.055,.006)*(1.-co)*uGrow;r=.14+.12*k.g;COAT=.5;WR=vec3(.4,.2,.05);G=vec2(k.r-.5,k.g-.5)*.05;}
    else if(p==47){float R=length(vB-.5),i_=smoothstep(.235,.190,R),l=dot(t.rgb,LW),v_=smoothstep(.02,.0,abs(texture(uNz,vB*1.9).r-.5))*(1.-i_);c=mix(vec3(.50,.47,.40),c*1.35,i_*.75)*(.60+.45*l)*(.80+.3*n.r);c=mix(c,vec3(.30,.10,.07),v_*.45);c=mix(c,c*.80,smoothstep(.07,.05,R));r=.10;COAT=.60;OC=mix(.50,1.,OC);WR=vec3(.16,.13,.11);EX=vec3(.020,.021,.020)*i_;}
    else if(p==35){float q=vB.x*15.,k=abs(fract(q)-.5),gp=smoothstep(.40,.49,k),gm=smoothstep(.34,.24,vB.y-.10*cos((fract(q)-.5)*5.));c*=(.72+.35*h2(vec2(floor(q),3.)))*(1.-.75*gp);c=mix(c,vec3(.20,.045,.040)*mix(1.,.45,dd),gm);c*=mix(1.,(.30+.5*m.r)*mix(1.,.45,smoothstep(.45,.62,n.r+f.r*.2)),dd);c=mix(c,vec3(.055,.010,.008),dd*.8*smoothstep(.50,.66,m.g*.6+f.r*.5));G=vec2(0.);r=mix(.22,.42,dd);COAT=mix(.20,.07,dd);OC*=OC;}
    else if(p==36){vec2 q=vB*760.;q.x+=vM.y*.9;vec2 id=floor(q);float h=h2(id+3.),k=length(fract(q)-.5),fa=clamp(fwidth(q.x)*.9-.35,0.,1.);float on=step(vM.y*.80+(1.-vM.z)*.8,h)*smoothstep(.80-.55*vM.y,.66-.55*vM.y,k);float a_=mix(on,clamp((vM.z*1.3-vM.y)*1.25,0.,1.),fa);if(uQ.y<.5||uClip>.5){if(a_<.5)discard;}else{al=a_;if(al<.04)discard;}c*=(.22+.80*vM.y)*(.55+.8*h2(id+9.));HT=normalize(vec3(0.,-1.,0.)+N*.6);HAIRY=1.;WR=vec3(.3);r=.6;OC=mix(.4,1.,OC)*(.35+.65*vM.y);}
    else if(p==39){if(vM.z<0.)discard;c=dye(c);if(bk){N=-N;c*=.42;OC*=.7;}vec3 q=texture(uHn,vB).xyz*2.-1.;if(textureSize(uHn,0).x>8)N=tn(vP,N,vB,vec3(q.x,-q.y,max(q.z,.35)));r=vM.y;vec2 w=u*2300.;float wv=sin(w.x)*sin(w.y),fd=clamp(1.-max(fwidth(w.x),fwidth(w.y))*.55,0.,1.);c*=(.86+.2*f.r+.12*wv*fd)*(1.-.38*smoothstep(.0075,.0055,vM.z)+.22*smoothstep(.0016,.0,abs(vM.z-.0062)));G=ngu(vec2(5.7),vec2(.11),KR)*.0009+vec2(cos(w.x)*sin(w.y),sin(w.x)*cos(w.y))*.14*fd+crease(gU,a);SHN=.7;WR=vec3(.18);c=mix(c,c*vec3(.52,.46,.38),smoothstep(.45,.75,n.r*.6+m.r*.4)*.5);if(dd>.5)c=soil(c,vO,n.r,m.r,f.r);}
    else if(p==40){vec4 k=texture(uAt,vB);if(vM.z<0.||k.a<.5)discard;c=k.rgb*k.rgb*(.80+.25*f.r);if(bk)discard;r=.85;WR=vec3(.12);G=ngu(vec2(5.7),vec2(.11),KR)*.0007;}
    else if(p==41){float q=vM.z+(n.r-.5)*.20+(f.r-.5)*.08;bool cw=vM.y>.33;if(cw)q+=(texture(uNz,vec2(vO.y*.22,(a.x>a.z?vO.z:vO.x)*1.3+.4)).a-.55)*.55*(1.-vM.z);if(q<0.)discard;float e=smoothstep(0.,.20,q),ve=smoothstep(.030,0.,abs(nzu(vec2(.8),vec2(.4)).r-.5))*smoothstep(.35,.65,m.r);c*=.70+.36*m.r+.14*m.g;if(cw){vec2 k=vec2(a.y>.6?vO.z:vO.y*.34,(a.x>a.z?vO.z:vO.x)*.95);float s1=texture(uNz,k).a,s2=texture(uNz,k*vec2(2.2,2.9)+.3).a;c*=(.40+.52*s1+.34*s2)*.62;c=mix(c,c*vec3(.50,.40,.30),smoothstep(.56,.34,s1)*.60);c=mix(c,vec3(.050,.036,.022),smoothstep(.62,.80,s2*.5+m.g*.55)*.42);G2=vec2(0.);}if(vM.z>1.5){float s1=texture(uNz,vec2(atan(vO.z,vO.x)*1.43,vO.y*.09)).g,s2=texture(uNz,vec2(atan(vO.z,vO.x)*3.02+.3,vO.y*.21)).r;c*=.62+.42*s1+.30*s2;c=mix(c,vec3(.10,.060,.028),smoothstep(.60,.78,s2*.6+m.g*.45)*.55);}c=mix(c,c*vec3(.60,.36,.33),ve*.7*e);float wrm=smoothstep(1.10,1.55,vC.r/max(vC.b,.001));c=mix(mix(vec3(.040,.026,.030),vec3(.060,.014,.008),wrm)*(.7+.6*f.r),c,e);r=.22+.24*n.g;COAT=.20*e+.06;WR=mix(vec3(.25,.26,.25),vec3(.36,.24,.13),wrm);G=ngu(vec2(3.1),vec2(0.),KG)*.0022+ngu(vec2(9.),vec2(0.),KR)*.0004*near;if(vM.z>1.5)G+=ngu(vec2(.9,.40),vec2(0.),KG)*.014+ngu(vec2(2.2,1.),vec2(.3),KR)*.0035;else if(cw)G+=ngu(vec2(3.0,.55),vec2(.2),KR)*.0052+ngu(vec2(7.5,1.7),vec2(.5),KR)*.0011;OC*=mix(.55,1.,e);}
    /* the lurcher. 42 is hide: vM.y how much hair is left on it, vM.z wax, vB.x tooth and bone. 43 is the hair itself, a layer at a time: vB is how far out, and which layer */
    else if(p==42||p==43){vec3 n0=normalize(vON);float k_=max(smoothstep(.45,.30,vO.y),smoothstep(-.42,-.46,vO.z));vec3 cb=normalize(vec3(0.,mix(-.45,-1.,k_),mix(-1.,-.15,k_))),T0=normalize(cb-n0*dot(cb,n0)+vec3(0.,1e-5,0.));
      vec3 o1=dFdx(vO),o2=dFdy(vO);float A_=dot(o1,o1),B_=dot(o1,o2),C_=dot(o2,o2),d1=dot(T0,o1),d2=dot(T0,o2);vec3 TW=normalize(dFdx(vP)*(d1*C_-d2*B_)+dFdy(vP)*(d2*A_-d1*B_)+vec3(0.,1e-9,0.));c=dye(c);
      if(p==43){float h_=vB.y;vec3 b_=vO-n0*vB.x-T0*vB.x*h_*.9,q3=abs(n0);vec2 q=(q3.y>.6?b_.xz:q3.x>q3.z?b_.zy:b_.xy)*470.,id=floor(q);float h=h2(id+3.),k=length(fract(q)-.5-(vec2(h2(id+5.),h2(id+8.))-.5)*.5),fa=clamp(max(fwidth(q.x),fwidth(q.y))*.8-.30,0.,1.),de=smoothstep(.02,.30,vM.z),cl_=texture(uNz,b_.zy*9.+b_.x*4.).r;
        float a_=mix(step(h_*.86+(1.-de)*.6+(cl_-.5)*.5,h)*smoothstep(.64-.44*h_,.50-.40*h_,k),clamp(de*(1.12-h_)*(.55+.9*cl_)-.08,0.,1.),fa);if(uQ.y<.5||uClip>.5){if(a_<.5)discard;}else{al=a_;if(al<.05)discard;}
        c*=(.26+.98*h_)*(.58+.80*h2(id+9.));HT=normalize(TW+N*.25);HAIRY=1.;WR=vec3(.30);r=.6;OC=mix(.45,1.,OC)*(.35+.65*h_);}
      else{float fu=smoothstep(.03,.22,vM.y),w_=smoothstep(.28,.60,vM.z+(m.r-.5)*.20+(f.r-.5)*.10),hd=vB.x;vec2 dr=normalize(mix(a.y>.6?vec2(0.,-1.):a.x>a.z?vec2(-1.,-.45):vec2(0.,-1.),vec2(0.,-1.),k_)),pp=vec2(-dr.y,dr.x);if(a.y>.6)dr=vec2(0.,-1.),pp=vec2(1.,0.);
        vec2 sq=vec2(dot(u,pp)*6.,dot(u,dr)*.55),sg=ng(sq,KA);float st=texture(uNz,sq).a,s2=texture(uNz,sq*vec2(3.1,2.3)+.3).a,ve=smoothstep(.030,.0,abs(nzu(vec2(.9),vec2(.2)).r-.5))*smoothstep(.35,.7,nzu(vec2(.5),vec2(0.)).g);
        vec3 sk=c*(.72+.42*m.r+.16*f.g);sk*=1.-.40*ve;sk=mix(sk,sk*vec3(.60,.44,.46),smoothstep(.52,.76,n.r)*.6);sk=mix(sk,sk*vec3(.50,.46,.40),smoothstep(.55,.8,m.g)*.5);vec3 ct=c*(.46+.62*st+.42*s2);c=mix(sk,ct,fu);r=mix(.40+.18*f.r,.66,fu);COAT=mix(.10,.02,fu);WR=mix(vec3(.24,.16,.12),vec3(.22),fu);G=mix(ngu(vec2(7.),vec2(.3),KG)*.0006+ngu(vec2(21.),vec2(0.),KR)*.00016*near,(pp*sg.x*6.+dr*sg.y*.55)*.0012,fu);if(fu>.55&&w_<.4&&hd<.4){HAIRY=1.;HT=normalize(TW+N*.2);}
        if(w_>0.){float w1=texture(uNz,vec2(vO.y*.5,(a.x>a.z?vO.z:vO.x)*1.1)).a,w2=texture(uNz,vec2(vO.y*1.2+.3,(a.x>a.z?vO.z:vO.x)*3.1)).a;vec3 wc=vC.rgb*vec3(.74,.75,.84)*(.62+.44*m.r+.18*m.g+.12*n.r)*(.34+.50*w1+.34*w2)*.80;wc=mix(wc,wc*vec3(.50,.40,.30),smoothstep(.56,.34,w1)*.55);wc=mix(wc,vec3(.050,.036,.022),smoothstep(.62,.80,w2*.5+m.g*.55)*.40);wc=mix(wc,wc*vec3(.62,.40,.36),ve*.75);wc=mix(wc*vec3(.55,.42,.34),wc,smoothstep(.45,.95,vM.z));c=mix(c,wc,w_);r=mix(r,.20+.26*n.g,w_);COAT=mix(COAT,.24,w_);WR=mix(WR,vec3(.38,.26,.14),w_);G=mix(G,ngu(vec2(3.1),vec2(0.),KG)*.0026+ngu(vec2(9.),vec2(0.),KR)*.0005*near,w_);if(w_>.5)HAIRY=0.;}
        if(hd>.05){float e=smoothstep(.1,.6,hd);c=mix(c,vC.rgb*(.62+.55*m.r+.2*st),e);r=mix(r,.24+.14*f.r,e);COAT=mix(COAT,.22,e);G*=1.-.7*e;WR=mix(WR,vec3(.10,.08,.06),e);}}}
    /* the giants. 44 is dead skin: vM.y how far it has gone to black hide, vM.z how far it is laid open. 45 is a heavy coat: vM.y rough for wool and smooth for oilskin, vM.z how high the fold stands */
    else if(p==44){float My=bk?0.:vM.y,Mz=bk?1.:vM.z;vec2 e=1./vec2(textureSize(uHa,0));float l0=dot(t.rgb,LW),lx=dot(texture(uHa,vB+vec2(e.x,0.)).rgb,LW),ly=dot(texture(uHa,vB+vec2(0.,e.y)).rgb,LW);G2=vec2(lx-l0,ly-l0)/e*.0036;
      float L_=dot(pow(t.rgb,vec3(2.2)),vec3(.32,.52,.16)),ve=smoothstep(.030,.0,abs(nzu(vec2(.9),vec2(.2)).r-.5))*smoothstep(.36,.62,nzu(vec2(.5),vec2(0.)).g),v2=smoothstep(.022,.0,abs(nzu(vec2(2.3),vec2(.6)).g-.5))*smoothstep(.45,.7,n.g);
      c*=(.07+.95*L_)*(.56+.42*n.r+.24*m.r);c=mix(c,c*vec3(.50,.56,.72),clamp(ve*.8+v2*.45,0.,1.));c=mix(c,c*vec3(.66,.50,.56),smoothstep(.50,.76,n.g)*.60);c*=1.-.42*smoothstep(.52,.74,m.g*.55+f.r*.45);c=mix(c,c*1.35+.006,smoothstep(.66,.84,f.g*.6+m.r*.4)*.35);
      r=.36+.26*n.r+.06*f.g;COAT=.075;WR=vec3(.20,.17,.16);G=ngu(vec2(7.),vec2(.3),KG)*.00034*(.2+near)+ngu(vec2(21.),vec2(0.),KR)*.00010*near+ngu(vec2(2.1),vec2(0.),KR)*.0011;
      if(My>.01||Mz>.01){vec2 w=vec2(vO.x+vO.z*.9,vO.y)+(n.rg-.5)*.045;float k1=crk(w*17.),k2=crk(w*52.+3.),e1=smoothstep(.090,.0,k1),e2=smoothstep(.11,.0,k2),q=smoothstep(.34,.60,My+(n.r-.5)*.55+(m.r-.5)*.40+(f.r-.5)*.14),hd=smoothstep(.02,.40,My);
        c=mix(c,c*vec3(.62,.50,.48),hd*(1.-q)*(.4+.6*e2));vec3 h_=mix(vec3(.0085,.0072,.0074),vec3(.062,.054,.050),smoothstep(.48,.88,m.r*.55+f.r*.35+k1*.30))*(.50+.95*k1);h_*=1.-.78*e1-.35*e2;c=mix(c,h_,q);r=mix(r,.30+.40*m.g,q);COAT=mix(COAT,.13,q);
        vec2 d_=vec2(.0016,0.);float kx=crk((w+d_.xy)*17.),ky=crk((w+d_.yx)*17.);G=mix(G,-vec2(kx-k1,ky-k1)*1.1*smoothstep(.34,.10,k1)+ngu(vec2(7.),vec2(0.),KR)*.0016+ng(w*3.,KR)*.0020,q);G2*=1.-q;
        float hb=exp(-dot(vO-vec3(.02,1.27,.10),vO-vec3(.02,1.27,.10))*26.);c=mix(c,vec3(.060,.0075,.0050)*(.6+.8*m.g),e1*q*.75);r=mix(r,.20,e1*q);EX=vec3(3.0,.62,.07)*e1*e1*q*hb*hb*uGrow*.42;
        if(Mz>.01){float o_=smoothstep(.30,.62,Mz+(m.r-.5)*.35+(f.r-.5)*.18);vec3 fl=mix(vec3(.030,.0030,.0030),vec3(.155,.023,.017),smoothstep(.34,.74,m.g*.6+n.r*.45));float sr=texture(uNz,vec2(vO.y*9.+vO.x*3.,vO.x*1.3)).a;fl*=.55+.75*sr;fl=mix(fl,vec3(.21,.145,.080),smoothstep(.62,.76,f.g)*.35);c=mix(c,fl,o_);r=mix(r,.17+.16*n.g,o_);COAT=mix(COAT,.46,o_);WR=mix(WR,vec3(.35,.07,.05),o_);G=mix(G,ngu(vec2(6.),vec2(0.),KR)*.0040+ngu(vec2(17.),vec2(0.),KR)*.0010,o_);EX=mix(EX,vec3(.95,.20,.035)*hb*hb*uGrow*(.35+.65*sr)*.34,o_);}}}
    else if(p==45){if(vM.z<0.)discard;if(bk){N=-N;c*=.34;OC*=.62;}float wm=step(1.,vM.y),ro=vM.y-wm,fz=vM.z,wo=smoothstep(.60,.78,ro),nr=n.r*.6+m.r*.4;c*=.40+.66*fz+.30*(n.g-.5)+.16*(f.r-.5);vec2 w=u*1700.;float wv=sin(w.x)*sin(w.y),fd=clamp(1.-max(fwidth(w.x),fwidth(w.y))*.55,0.,1.);c*=1.+.20*wv*fd*wo+.16*(nzu(vec2(23.),vec2(0.)).a-.5)*wo;
      float rb=smoothstep(.70,1.02,fz+(f.r-.5)*.55+(m.r-.5)*.45)*(.30+.70*smoothstep(.40,.66,n.b));c=mix(c,c*1.55+vec3(.012,.010,.008),rb*.62);c=mix(c,c*vec3(.46,.42,.38)+vec3(.004,.0034,.0025),smoothstep(.42,.74,nr)*.62);
      float lo=smoothstep(.66,.14,vO.y+n.r*.40-.18);c=mix(c,vec3(.046,.038,.027)*(.45+1.0*m.r),lo*.74);float wx=0.;if(wm>.5&&!bk){for(int i=0;i<2;i++){float k_=i==0?4.3:7.9,q=(atan(vO.x,vO.z+1e-4)+3.2)*k_+(texture(uNz,vec2(vO.y*.9+float(i)*.37,.3)).r-.5)*1.5,j=floor(q),ha=h2(vec2(j,3.+float(i)*7.)),hb=h2(vec2(j,11.+float(i))),en=mix(1.36,.30,ha*ha),x=abs(fract(q)-.5-(hb-.5)*.4),wd=(.05+.11*hb)*(.75+.5*n.b)*(1.-.5*smoothstep(en+.5,en+.05,vO.y))+.10*exp(-pow((vO.y-en-.014)/.016,2.))*hb;wx=max(wx,step(mix(.52,i==0?.76:.90,smoothstep(.03,.06,vC.g)),h2(vec2(j,5.+float(i)*3.)))*smoothstep(wd,wd-.045,x)*smoothstep(en-.006,en+.006,vO.y));}wx=max(wx,smoothstep(.77,.80,f.r*.55+m.g*.45+.07*smoothstep(1.05,1.45,vO.y)));}
      r=clamp(ro*(1.08-.22*fz)+.16*(m.g-.5)+.10*lo,.14,.97);COAT=mix(.17,.010,wo)*(1.-.7*lo);SHN=.75*wo;WR=vec3(.15);G=ngu(vec2(5.7),vec2(.11),KR)*.0012+ngu(vec2(1.9),vec2(.3),KG)*.0026+vec2(cos(w.x)*sin(w.y),sin(w.x)*cos(w.y))*.15*fd*wo;
      if(wx>.01&&!bk){vec3 wc=mix(vec3(.062,.013,.008),vec3(.105,.048,.026),m.r*m.r);c=mix(c,wc,wx*.80);r=mix(r,.42+.25*n.g,wx);COAT=mix(COAT,.10,wx);SHN*=1.-wx;}}
    else if(p==46){float z_=vM.z,s1=texture(uNz,vec2(vB.x*1.7,vB.y*.30+.2)).a,s2=texture(uNz,vec2(vB.x*5.3+.4,vB.y*.9)).a;c*=mix(vec3(.16,.12,.10),vec3(1.),smoothstep(.02,.55,z_+(s1-.5)*.35))*(.62+.50*s1+.24*s2);c*=1.-.45*smoothstep(.62,.80,m.g*.6+f.r*.4);c=mix(c,c*vec3(.50,.16,.12),smoothstep(.22,.0,z_)*.8);r=.34+.22*s2;COAT=.11;G=ngu(vec2(6.),vec2(0.),KR)*.0012+(s1-.5)*vec2(.05,0.);WR=vec3(.18,.14,.10);}
    else if(p==38){r=.28+.2*m.r;COAT=.16;c*=.7+.5*m.g;WR=vec3(.3,.1,.08);OC*=OC;}
    if(ba>.02&&p!=33&&p!=34&&p!=41&&!(p==42&&vB.x>.5&&ba<.3)){float q=ba*1.12+(m.r-.5)*(p==31?1.05:.62)+(f.r-.5)*(p==31?.60:.34)+(p==31?(texture(uNz,vec2(vO.y*.9,vO.x*3.1+.2)).a-.5)*.55:0.),b=smoothstep(.46,.56,q),st=smoothstep(.24,.50,q)*(1.-b);bool sk=p!=32;c*=1.-st*(sk?.35:.62);c=mix(c,c*vec3(1.,.5,.42),st*.7);vec3 bc=mix(vec3(.070,.0050,.0035),vec3(.020,.0028,.0020),smoothstep(.35,.7,m.g+(q-.5)*.35));c=mix(c,bc,b*.95);r=mix(r,sk?.20+.25*n.g:.42+.2*n.g,b*.9);COAT=mix(COAT,sk?.30:.08,b);mt*=1.-b;G+=ngu(vec2(5.7),vec2(.11),KR)*.0012*b;SHN*=1.-b;float fl=smoothstep(.97,1.06,q);if(fl>0.){vec3 fc=mix(vec3(.060,.006,.0045),vec3(.150,.030,.018),smoothstep(.35,.75,m.g*.45+f.r*.3+n.r*.3));fc=mix(fc,vec3(.26,.17,.085),smoothstep(.60,.74,f.g)*.40);c=mix(c,fc,fl)*(1.-.8*smoothstep(0.,.4,fl)*smoothstep(1.,.5,fl));r=mix(r,.16,fl);COAT=mix(COAT,.40,fl);G+=ngu(vec2(7.),vec2(0.),KR)*.0034*fl;WR=mix(WR,vec3(.35,.08,.05),fl);}}
    if(uWet.w>.5){c*=.74;r*=.66;COAT+=.05;SHN=0.;}}
  /* a mark on a wall or a floor: the sheet says where, the colour is its own, and it is thinner at the edge than in the middle */
  else if(p==20&&mt>2.5){float k=texture(uAt,vB.xy).r,q=clamp(k*(.66+.68*m.r)+(f.r-.5)*.16*smoothstep(.03,.3,k),0.,1.);mt=0.;c*=mix(1.45,.80,q);r=clamp(mix(r+.16,r,q)+.08*(f.r-.5),.05,1.);al*=q;if(al<.008)discard;}
  else if(p==20&&mt>1.5){float k=texture(uAt,vB.xy).r,q=k*(.74+.56*m.r)+(f.r-.5)*.22*k,e=smoothstep(.10,.34,q),d=smoothstep(.30,.95,q);mt=0.;c*=mix(1.5,.74,d);r=clamp(mix(r+.22,r,d)+.10*(f.r-.5),.05,1.);al*=e*mix(.55,1.,d);COAT=.06*(1.-r);if(al<.012)discard;}
  else if(p==20){vec4 t=texture(uAt,vB.xy);c*=t.rgb*t.rgb;al*=t.a;if(al<.5)discard;r=mix(r,.9,m.r*.4);c*=.86+.22*f.r;}
  else if(p==1){float sz=mt>.01?mt:a.y>.6?.30:.15,W=uWr.x;mt=0.;vec2 q=u/sz,id=floor(q),fq=.5-abs(fract(q)-.5);float g=grid(q,a.y>.6?.0042/sz:.0026/sz),v=h2(id+7.),v2=h2(id+19.),e=min(fq.x,fq.y)*sz,rg=texture(uNz,u*.061+.27).r,ms=step(1.-.20*W*smoothstep(.52,.74,rg)-.006*W,h2(id*1.7+3.))*(a.y>.6?.0:1.);
    vec4 Z=mx((fract(q)*sz+vec2(v,v2)*5.)/.6,7.),K=mx(u*.9+.3,4.),F=mx(u/3.+.1,3.);c*=(.84+.24*v)*(.93+.12*Z.b);c*=1.-.34*Z.a*smoothstep(.25,.7,rg+v2*.3);
    float ch=smoothstep(.0,.0025,.026*pow(v2,4.)*(.4+1.2*W)+(m.r-.5)*.012-length(fq)*sz),gm=(smoothstep(.030,.0,e)*.55+.25)*smoothstep(.30,.72,n.r*.7+m.r*.3);c=mix(c,c*vec3(.50,.45,.35),gm*(.35+.65*uWr.z));c*=1.-.22*K.a*(a.y>.6?1.:.35);
    c=mix(c,a.y>.6?c*.42+vec3(.012,.010,.008):vec3(.22,.155,.105)*(.7+.5*f.r),ch);vec3 gc=mix(vec3(.105,.096,.078),vec3(.030,.027,.021),clamp((a.y>.6?.55:.0)+smoothstep(.35,.7,m.r)*.5+.3*gm,0.,1.));c=mix(c,gc,g);c=mix(c,vec3(.165,.150,.124)*(.50+.75*F.a)*(1.-.45*step(.5,fract(u.y*52.))*.6),ms*(1.-g));
    r=mix(r*.8+.34*gm+.10*f.r+.12*K.b*K.b,.93,max(max(g,ch),ms));G=edge(q,.0045/sz,.0065/sz)*(1.-ms)*.50+sl(Z)*.55*(1.-ms)+sl(F)*ms*2.2;COAT=.10*(1.-max(max(g,ch),ms))*(a.y>.6?.3:1.);N=normalize(N+(a.y>.6?vec3(h2(id+1.)-.5,0.,h2(id+2.)-.5)*.5:a.x>a.z?vec3(0.,h2(id+1.)-.5,h2(id+2.)-.5):vec3(h2(id+1.)-.5,h2(id+2.)-.5,0.))*.026*(1.-max(g,ms)));}
  else if(p==12){vec2 q=u/1.1;float g=grid(q,.011);c*=.80+.26*h2(floor(q)+5.);c*=.62+.55*n.r+.18*f.r;float cr=smoothstep(.05,.0,abs(texture(uNz,u*.43+.7).r-.5))*smoothstep(.55,.7,n.r);c*=1.-.55*cr;vec4 F=mx(u/3.+.4,3.);c*=(.74+.52*F.a)*(1.-.5*F.b);c=mix(c,c*.16,g);r=mix(r+.25*(m.r-.45),.92,g);G=edge(q,.011,.018)*.8+ng(u*1.3+.37,KR)*.0024+sl(F)*.7;}
  else if(p==11){vec2 q=u/1.2;float g=grid(q,.006);vec4 k=texture(uNz,u*1.9),k2=texture(uNz,u*4.3+.3);float ch=smoothstep(.64,.70,1.-k.g),c2=smoothstep(.70,.76,1.-k2.g);vec3 s1=mix(vec3(.42,.37,.30),vec3(.08,.13,.14),step(.5,h2(floor(u*7.)))),s2=mix(vec3(.34,.12,.07),vec3(.5,.46,.38),step(.45,h2(floor(u*17.))));c=mix(c,s2,c2*.45);c=mix(c,s1,ch*.60);c=mix(c,c*.25,g);vec4 F=mx(u/3.+.4,3.),K=mx(u*.8,4.);c*=(.62+.42*n.r)*(.80+.40*F.a)*(1.-.6*F.b*smoothstep(.4,.7,n.r))*(1.-.16*K.a);r=clamp(r+.32*(m.r-.45)*n.r*2.+.18*K.a+.10*(F.a-.5),.10,.9);G=ng(u*1.3+.37,KR)*.0006+sl(F)*.10;}
  else if(p==2||p==15){float w=p==2?.14:.19,ew=edg();vec2 q=vec2(u.y/w,u.x);float id=floor(q.x),fw=fwidth(q.x)*1.1+1e-5,e=(1.-smoothstep(max(.022,fw*.5)-fw*.5,max(.022,fw*.5)+fw*.7,.5-abs(fract(q.x)-.5)))*clamp(.022/fw*1.8,0.,1.);float h1=h2(vec2(id,1.)),h3=h2(vec2(id,5.));vec4 F=mx(vec2(u.x/1.6+h1*7.,(fract(q.x)*w+h3*3.)/.4),5.),K=mx(u*.8+.1,4.);float jn=smoothstep(.4985,.5,abs(fract(u.x/2.4+h2(vec2(id,3.)))-.5))*step(fw,.12);e=max(e,jn);
    c*=(.50+.46*h1)*(.58+.66*F.a)*(1.-.48*F.b);float wr=smoothstep(.40,.72,n.r),tr=p==15?0.:smoothstep(.45,.75,texture(uNz,u*.16+.3).r);c=mix(c,c*.72+vec3(.016,.013,.009),wr*.45);c*=1.-.24*K.a*(1.-.5*tr);float ed=smoothstep(.16,.03,.5-abs(fract(q.x)-.5));c*=1.-.30*ed;float e1=smoothstep(.014,.0,ew+(m.r-.5)*.016);c=mix(c,c*1.5+.012,e1*.5);c=mix(c,c*.10,e);r+=.22*(F.b-.4)+.14*wr+.10*K.a+.06*(m.g-.5);
    G=vec2(0.,edge(vec2(q.x,.5),.022,.05).x)*.75+sl(F)*vec2(1.,1.)*1.1+vec2(0.,(h2(vec2(id,8.))-.5)*.030);}
  else if(p==3){bool fl=vON.y>.6;float ew=edg();vec4 F=fl?mx(u/3.+.13,3.):mx(u/2.4+.07,2.),K=mx(u*.9+.31,4.);c*=(.40+.52*F.a+.36*n.r+.10*f.b)*(1.-.66*F.b);
    if(fl){float os=smoothstep(.57,.66,texture(uNz,u*.13+.4).r+.05*(m.r-.5));c*=1.-.34*os*uWr.z;r-=.20*os*uWr.z;c*=1.-.13*K.a;}else{float s1=smoothstep(.60,.92,texture(uNz,vec2(u.x*.83,u.y*.045)).r),s2=smoothstep(.70,.95,texture(uNz,vec2(u.x*2.3+.4,u.y*.06+.2)).r);c*=1.-.40*s1*(.3+.7*uWr.y);c=mix(c,vec3(.25,.24,.21)*(.6+.6*m.r),s2*.30*uWr.y);}
    float e1=smoothstep(.030,.0,ew+(m.r-.5)*.05+.004)*smoothstep(.35,.60,n.r+.1);c=mix(c,c*1.55+.018,e1*.6);r+=.16*(m.r-.5)+.10*F.b;r=mix(r,.96,e1);G=sl(F)*(fl?.95:1.2)+sl(K)*.45*near+ng(u*1.3+.37,KR)*.0018;}
  else if(p==16){bool cl=a.y>.6;float ew=edg(),pd=dot(vO,normalize(vON)),key=floor(pd*2.+.37)+(cl?vON.y*3.+9.:a.x>a.z?31.:77.);vec2 of=vec2(h2(vec2(key,1.)),h2(vec2(key,2.)))*9.;
    float W=uWr.x,rg=texture(uNz,u*.052+of).r,r2=texture(uNz,u*.113+of.yx+.3).r,Hf=vP.y,Hc=uBox.y>1.1?2.*uBox.y-vP.y:9.,cd=cl?min(uBox.x-abs(vP.x),uBox.z-abs(vP.z)):a.x>a.z?uBox.z-abs(vP.z):uBox.x-abs(vP.x),lo=cl?0.:smoothstep(1.1,.05,Hf),hi=cl?0.:smoothstep(.9,.0,Hc),co=smoothstep(.55,.0,abs(cd));
    vec4 F=mx(u*.5+of,0.),K=mx(u*.8+of.yx,4.);float T=1.0-W*(.10+.60*smoothstep(.45,.76,rg)+.24*lo*smoothstep(.35,.62,r2)+.20*hi*smoothstep(.45,.68,r2)+.10*co+.22*smoothstep(.040,.0,ew)),aw=fwidth(F.b)*.6+.003,l1=smoothstep(T-aw,T+aw,F.b),l2=smoothstep(T+.075-aw,T+.075+aw,F.b),lu=smoothstep(T-aw,T+aw,mx(u*.5+of+vec2(0.,.0012),0.).b),nq=clamp(1.-fwidth(u.y)*190.,0.,1.);
    c*=.82+.26*n.r+.08*f.r+.06*(F.b-.5);
    /* damp, up from the floor to a wavering line with the salt left along it; and down from the ceiling, brown at the edge where it dried */
    float td=cl?-1.:uWr.y*(.15+1.15*texture(uNz,vec2(u.x*.071+of.x,.31)).r),q_=Hf+(m.r-.5)*.16+(n.r-.5)*.22,dm=smoothstep(td+.03,td-.30,q_)*step(.02,uWr.y),sa=exp(-pow((q_-td)/.030,2.))*smoothstep(.1,.4,td);float lk=texture(uNz,u*.083+of*1.7).r+(cl?.02:.16*smoothstep(1.5,.0,Hc)-.10)+.05*(m.r-.5),l_=uWr.y*smoothstep(.60,.63,lk),ri=uWr.y*(smoothstep(.580,.607,lk)*smoothstep(.640,.609,lk));
    c*=mix(vec3(1.),vec3(.58,.55,.47),dm*.80);c=mix(c,c*vec3(.80,.66,.45),l_*.60);c*=1.-.42*ri*vec3(.55,.80,1.);
    float s1=smoothstep(.58,.95,texture(uNz,vec2(u.x*.9+of.x,u.y*.045)).r),s2=smoothstep(.72,.96,texture(uNz,vec2(u.x*3.3+of.y,u.y*.075+.4)).r);if(!cl)c*=1.-(s1*.20+s2*.22)*(.10+1.1*max(uWr.y,uWr.z))*smoothstep(-.2,1.2,Hf)*smoothstep(.38,.66,r2);
    /* soot under the ceiling, hands and trolleys at the height of hands and trolleys */
    float sb=cl?0.:(smoothstep(.30,.05,abs(Hf-.84))*.8+smoothstep(.34,.10,Hf)+.18)*(.4+.6*smoothstep(.4,.6,r2));c*=1.-uWr.z*(.34*hi*smoothstep(.25,.7,n.r+.2)+.26*co+.12*lo);c=mix(c,vec3(.050,.045,.038),K.a*sb*.55*uWr.z);c*=1.-.16*uWr.z*smoothstep(.45,.8,K.b)*sb;
    /* long cracks in the plaster itself */
    float kc=smoothstep(.0060,.0,abs(texture(uNz,u*.088+of.yx).r-.5))*smoothstep(.50,.66,r2)*(.25+.75*W);c*=1.-.55*kc;
    /* under the top coat an older one, and under that the plaster */
    vec3 uc=mix(c*1.30+.014,vec3(.150,.158,.128),.58)*(.84+.32*m.r),pc=vec3(.265,.235,.182)*(.56+.60*m.r+.14*f.r)*(1.-.30*dm);c*=1.-.62*F.a*smoothstep(T-.18,T-.02,F.b)*(1.-l1);c=mix(c,uc,l1);c=mix(c,pc,l2);c*=1.-.60*max(0.,l1-lu)*nq;c+=c*.50*max(0.,lu-l1)*nq;
    r=clamp(mix(r-.10*n.r+.10*K.b-.12*dm,.95,max(l1*.6,l2)),.3,.97);G=sl(F)*(1.-.5*l1)*1.05+ng(u*1.3+.37,KR)*.0026+sl(mx(u*.42+of,3.))*l2*.9;}
  else if(p==4){float ew=edg(),bm=smoothstep(.42,.70,mt),rs=smoothstep(.60,.82,vM.y)*(1.-bm),W=uWr.x,bx=step(3.5,vB.x);vec4 F=mx(u/1.2+.11,1.),K=mx(u*.9+.2,4.);float e1=smoothstep(.026,.0,ew+(m.r-.5)*.020),T=mix(.935-.40*W*smoothstep(.34,.72,n.r*.8+m.r*.2)-.26*e1*(.25+.9*W)-.34*rs,.99-.10*W,bm),aw=fwidth(F.b)*.6+.004,l1=smoothstep(T-aw,T+aw,F.b),l2=smoothstep(T+.030-aw,T+.030+aw*1.5,F.b);
    float s=texture(uNz,vec2(u.x*.12,u.y*3.)).a,dr=texture(uNz,vec2(u.x*1.7,u.y*.11)).a,db=texture(uNz,vec2(u.x*4.1+.3,u.y*.17)).a;c*=mix((.84+.16*n.r+.07*m.r+.05*f.r)*(1.-.34*smoothstep(.55,.82,dr)*(.3+.7*n.r)*(.5+.5*uWr.z))*(1.-.20*smoothstep(.62,.88,db)*uWr.z),.72+.5*s+.10*f.r,bm);
    c*=1.-.20*uWr.z*K.b*K.b;float sr=K.a*near;c=mix(c,mix(c*1.7+.010,vec3(.26,.26,.25),bm),sr*.34);
    vec3 rc=mix(vec3(.118,.046,.017),vec3(.026,.015,.010),smoothstep(.34,.68,m.r*.55+f.r*.45))*(.55+.75*n.b+.25*m.g),pr=mix(vec3(.090,.027,.015),c*.55,.30);c=mix(c,c*vec3(.58,.33,.19)+vec3(.007,.0025,.0006),F.a*smoothstep(.96,.70,T)*(1.-l1)*(1.-bm)*.85);c*=1.-.30*smoothstep(T-.05,T,F.b)*(1.-l1)*(1.-bm);c=mix(c,pr,l1*(1.-bm));c=mix(c,rc,l2*.96);
    /* and along an arris that is always being rubbed, nothing but the steel */
    float ba=bx*(1.-rs)*(1.-bm)*smoothstep(.0055,.0,ew+(m.r-.5)*.011)*smoothstep(.38,.62,n.b*.3+m.r*.7)*(.3+.7*W);c=mix(c,vec3(.20,.20,.19),ba*.75);mt=mix(mt*(1.-l2),.75,ba*.75);
    r=clamp(mix(r+.10*(n.r-.5)+.14*(K.b-.5)+mix(0.,.22*(s-.5),bm)+.10*sr,.94,l2),.10,.97);r=mix(r,.34,ba*.7);G=sl(F)*(1.+.0*bm)*.9+(ng(u*5.7+.11,KR)*.0020+ng(u*1.3+.37,KR)*.0026)*l2;}
  /* handled metal: fine brushing, small scratches, worn high spots and a few freckles of rust, all in its own space */
  else if(p==30){vec3 o=vO*9.;vec4 k=texture(uNz,o.xy+o.z*.7),k2=texture(uNz,vec2(o.z*1.3+o.x,o.y*2.9-o.x)*2.3);float sr=texture(uNz,vec2(o.z*.16+o.x*.1,(o.y+o.x)*3.7)).a,sc=smoothstep(.80,.88,texture(uNz,vec2(o.z*.22+o.y*.1,(o.y-o.x)*14.)+.4).a),fr=smoothstep(.72,.82,k2.g*.6+k.r*.45)*.45;c*=.86+.20*sr+.16*(k.r-.5);c=mix(c,c*1.3+.01,sc*.22);c=mix(c,vec3(.060,.030,.016),fr);mt*=1.-fr;r=clamp(r+.14*(sr-.5)+.20*(k.g-.5)+.06*sc,.12,.9);r=mix(r,.85,fr);}
  else if(p==5){if(mt>1.5)mt=0.;vec2 w=u*2600.;float wv=sin(w.x)*sin(w.y),fd=clamp(1.-max(fwidth(w.x),fwidth(w.y))*.55,0.,1.);c*=.74+.34*n.r+.14*f.r+.10*wv*fd;G=ng(u*1.3+.37,KR)*.0070+ng(u*5.7+.11,KR)*.0012+vec2(cos(w.x)*sin(w.y),sin(w.x)*cos(w.y))*.16*fd;r=.92;SHN=.9;WR=vec3(.22);}
  else if(p==24){vec4 t=texture(uSk,vB);vec2 e=1./vec2(textureSize(uSk,0))*max(1.,1.);vec3 LW=vec3(.35,.5,.15);float l0=dot(t.rgb,LW),lx=dot(texture(uSk,vB+vec2(e.x,0.)).rgb,LW),ly=dot(texture(uSk,vB+vec2(0.,e.y)).rgb,LW);c*=pow(t.rgb,vec3(2.2));
    if(r>.7){vec2 w=u*2900.;float wv=sin(w.x)*sin(w.y),fd=clamp(1.-max(fwidth(w.x),fwidth(w.y))*.55,0.,1.);c*=.84+.22*n.r+.14*f.r+.12*wv*fd;G=ng(u*1.3+.37,KR)*.0095+ng(u*3.1+.2,KR)*.0032+vec2(cos(w.x)*sin(w.y),sin(w.x)*cos(w.y))*.15*fd;G2=vec2(lx-l0,ly-l0)/e*.010*vec2(.30,.25);r=.90-.10*n.r;SHN=1.1;WR=vec3(.20);if(uDead>.5)r-=.25*smoothstep(.45,.65,m.r);}
    else{G=ng(u*7.+.3,KG)*.00020*(.2+near)+ng(u*21.,KR)*.00006*near+ng(u*2.3,KR)*.0006;G2=vec2(lx-l0,ly-l0)/e*.0035*vec2(.30,.27);if(uDead>.5){WR=vec3(.24,.19,.11);r=.46+.28*n.r;COAT=.05;c*=.58+.62*n.r+.12*m.r;c=mix(c,c*vec3(.66,.70,.72),smoothstep(.5,.75,m.r)*.6);}else{WR=vec3(.225,.135,.105);r=.46+.10*f.r;COAT=.035;}}}
  else if(p==7){c*=.88+.2*m.r;c.r*=1.+.12*(n.b-.5);G=ng(u*7.+.3,KG)*.00022*(.2+near)+ng(u*2.3,KR)*.0012;if(uDead>.5){WR=vec3(.24,.19,.11);r=.46+.28*n.r;COAT=.05;c*=.62+.6*n.r;}else{WR=vec3(.225,.135,.105);r=.46+.10*f.r;COAT=.035;}}
  else if(p==29){vec2 q=vec2(vO.y*.25,atan(vO.x,vO.z)*.52);float g=texture(uNz,q).a,g2=texture(uNz,q*vec2(2.,3.3)+.3).a,g3=texture(uNz,q*vec2(3.,9.)).a;c*=.30+1.15*g*g2*1.7+.25*g3;HT=normalize(cross(N,normalize(cross(dFdx(vP)*dFdy(vO.y)-dFdy(vP)*dFdx(vO.y),N)+1e-6))+N*(g2-.5)*.5+vec3(1e-5));vec3 dn=vec3(0.,-1.,0.);HT=normalize(dn-N*dot(dn,N)+N*(g3-.5)*.35+cross(N,dn)*(g2-.5)*.35);HAIRY=1.;WR=vec3(.3);r=.5;N=normalize(N+(g3-.5)*.5*cross(N,HT));}
  else if(p==25){float k=texture(uNz,vec2((vO.x+vO.z)*.8,vO.y*.22)).r,q=texture(uNz,vO.xy*.6+vO.z*.3).g;c*=.70+.55*k;c=mix(c,c*vec3(1.04,.84,.58),smoothstep(.45,.1,q)*.55);c*=.92+.16*f.r;float dz=smoothstep(.46,.74,texture(uNz,vO.xz*.73+vO.y*.41+.17).r);c=mix(c,c*vec3(.56,.55,.53),dz*.62);vec2 wu=vec2((vO.x+vO.z)*.8,vO.y*.22);G=ng(wu,KR)*vec2(.8,.22)*.006+ng(u*2.3,KR)*.0024+ng(u*7.,KR)*.0004*near;r=.34+.26*q+.10*f.r;WR=vec3(.36,.28,.16);COAT=.12;}
  else if(p==26){bool gz=mt>.3;mt=0.;vec4 F=mx(u/vec2(1.92,1.968)+(a.x>a.z?.37:.0),8.),K=mx(u*.9,4.);vec2 q=u/vec2(.24,.082);q.x+=.5*mod(floor(q.y),2.);float v=h2(floor(q)+4.),st=smoothstep(.5,.9,texture(uNz,vec2(u.x*.6,u.y*.05)).r),mo=smoothstep(.25,.75,F.b),e_=smoothstep(.0,.25,F.b);
    if(gz){vec4 Z=mx(u/.6+vec2(v,v*3.),7.);float ch=smoothstep(.80-.10*uWr.x,.84-.10*uWr.x,Z.b+.16*e_)*(1.-mo),gm=smoothstep(.35,.75,n.r*.7+m.r*.3);c*=(.82+.26*v)*(.90+.16*F.a);c*=1.-.30*Z.a;c=mix(c,c*vec3(.56,.50,.38),gm*(.25+.6*e_)*(.3+.7*uWr.z));c*=1.-.34*st*uWr.y;c=mix(c,vec3(.150,.072,.042)*(.6+.7*f.r),ch);c=mix(c,vec3(.060,.055,.045)*(.6+.6*f.r),mo);r=mix(r+.22*gm+.10*f.r,.92,max(mo,ch));COAT=.16*(1.-max(mo,ch));G=sl(F)*.62+sl(Z)*.5;}
    else{c*=(.34+.88*F.a)*(.72+.44*v);c=mix(c,c*vec3(.70,.62,.68),step(.80,h2(floor(q)+9.)));c*=.80+.30*f.r;c=mix(c,vec3(.165,.148,.122)*(.48+.55*f.r+.25*m.r),mo);c*=.56+.64*n.r;c*=1.-.44*st;c=mix(c,vec3(.24,.23,.20)*(.5+.8*m.r),smoothstep(.62,.80,texture(uNz,u*.19+.6).r)*uWr.y*.45*(.5+.5*mo));c*=1.-.22*uWr.z*K.b*K.b;r=.90-.15*st;G=sl(F)*1.05;}}
  else if(p==27){vec2 q=u/.62;vec2 k=fract(q)-.5;float dm=abs(k.x)+abs(k.y);float w=fwidth(q.x)*1.5;float a1=smoothstep(.40+w,.40,dm)*smoothstep(.30-w,.30,dm),a2=smoothstep(.12+w,.12,dm);c=mix(c,c*vec3(2.4,1.9,.9)+vec3(.02,.012,.0),(a1*.55+a2*.6)*clamp(1.-w*2.,0.,1.));float we=smoothstep(.42,.75,n.r);c*=.56+.42*n.r+.16*m.r+.20*(f.b-.5)*near;c=mix(c,c*.55+vec3(.012,.010,.007),we*.6);G=ng(u*5.7+.11,KR)*.006+ng(u*23.,KR)*.0012*near+ng(u*1.3+.37,KR)*.004;r=.96;SHN=.8;WR=vec3(.22);}
  else if(p==28){   /* film: a frame from the sheet, and everything that has happened to the print since */
    float sl=step(.5,uTint.w),ln=sl>.5?uTint.x*3.7:floor(uT*18.);vec2 q=vB.xy+(vec2(h2(vec2(ln,1.)),h2(vec2(ln,2.)))-.5)*vec2(.0022,.0042),w=clamp(q,vec2(.003),vec2(.997)),sz=vec2(textureSize(uHa,0)),cl=vec2(1./6.,sz.x/6.*.520588/sz.y);
    vec2 ca=vec2(mod(uTint.x+.5,6.),(uTint.x+.5)/6.),cb=vec2(mod(uTint.y+.5,6.),(uTint.y+.5)/6.);ca=floor(ca);cb=floor(cb);float dy=step(1.5,uTint.z);float v=mix(texture(uHa,(ca+w)*cl).r,texture(uHa,(cb+w)*cl).r,uTint.z-2.*dy);v=mix(pow(v,1.9)*1.15,pow(v,2.3)*.62,dy);
    v*=.93+.10*h2(vec2(ln,4.));v+=(texture(uNz,q*vec2(5.8,3.0)+h2(vec2(ln,5.))).b-.5)*(.05+.16*sqrt(v));
    float sx=floor(q.x*420.),sc=step(.9965-.004*h2(vec2(floor(uT*3.)*(1.-sl),3.)),h2(vec2(sx,floor(uT*5.)*(1.-sl))))*(.4+.6*h2(vec2(sx,floor(q.y*7.)+ln)));v=mix(v,h2(vec2(sx,9.))>.45?.95:.02,sc*.55);
    for(int i=0;i<3;i++){vec2 e=vec2(h2(vec2(ln,11.+float(i))),h2(vec2(ln,21.+float(i))));float on=step(.72,h2(vec2(ln,31.+float(i)))),s=.004+.012*h2(vec2(ln,41.+float(i)));vec2 dd=(q-e)*vec2(1.92,1.);dd.x+=.5*dd.y*sin(e.x*40.);v=mix(v,.02,on*.8*smoothstep(s,s*.55,length(dd)+.004*n.r));}
    if(uGrow>.5&&uGrow<1.5){float dd=length((q-vec2(.935,.10))*vec2(1.92,1.));v=mix(v,dd<.034?.01:.98,smoothstep(.047,.040,dd));}
    vec2 eg=smoothstep(vec2(0.),vec2(.012,.022),q)*smoothstep(vec2(1.),vec2(.988,.978),q);v*=eg.x*eg.y;v*=1.-.30*dot(q-.5,q-.5)*2.;c=vec3(1.02,.955,.83)*max(v,0.);
    if(uGrow>=2.){float b=fract(uGrow);if(uGrow>=3.)c=vec3(1.,.97,.90)*pow(1.-b,2.)*(.9+.1*h2(vec2(ln,6.)));else{float hl=length((q-vec2(.46,.55))*vec2(1.6,1.))*.55+texture(uNz,q*1.3).r*.35-.16,k=b*1.7;c=mix(c,vec3(1.,.96,.86),smoothstep(hl-.02,hl+.03,k));c=mix(c,vec3(.34,.115,.020)*(.35+1.1*texture(uNz,q*.9+.3).g),smoothstep(hl+.08,hl+.30,k));c*=1.-smoothstep(.45,.96,b);}}
    EX+=c*em;em=0.;r=.95;}
  else if(p==6){vec4 k=texture(uNz,(vO.xy+vO.zy)*2.1);float cc=k.g;c*=.35+1.1*cc;G=ng(u*2.1,KG)*.020;r=.55+.4*cc;em*=smoothstep(.25,.9,cc)*(.7+.3*sin(uT*2.+vO.y*7.));}
  else if(p==8){float ew=edg();bool sw=vB.x>3.5&&floor(vB.y*.25)>floor(vB.x*.25);vec2 g_=sw?u.yx:u;float pd=floor(dot(vO,normalize(vON))*9.+.4);vec4 F=mx(g_/vec2(1.6,.4)+vec2(h2(vec2(pd,1.)),h2(vec2(pd,2.))),5.),K=mx(u*.9+.4,4.);c*=(.62+.50*F.a)*(1.-.36*F.b)*(.84+.26*n.r);float wr=smoothstep(.5,.75,n.r),W=uWr.x,e1=smoothstep(.015,.0,ew+(m.r-.5)*.018)*(.30+.70*W);c=mix(c,mix(c*1.7,vec3(.185,.130,.074),.5),e1*.62);c=mix(c,c*1.5+.008,K.a*.30);c*=1.-.20*wr;c*=1.-.24*uWr.z*K.b*K.b;r+=.20*(F.b-.35)+.14*wr+.16*K.a+.10*(K.b-.5);r=mix(r,.86,e1);vec2 gs=sl(F),gc=sl(texture(uMt,vec3(g_/vec2(1.6,.4)+vec2(h2(vec2(pd,1.)),h2(vec2(pd,2.))),5.),2.6));float gf=clamp(1.3-max(fwidth(g_.x),fwidth(g_.y))/.0022,0.,1.);r=sqrt(r*r+(1.-gf)*.10+.55*dot(gs-gc,gs-gc));gs=mix(gc,gs,gf);G=(sw?gs.yx:gs)*.85+ng(u*1.3,KR)*.0006;COAT=.06*(1.-wr)*(1.-e1);}
  /* block ice: clear where it is thin, a white heart of air further in, and sheets of cracking that catch the light. Six looks into it, one behind the other */
  else if(p==13){vec3 rd=refract(-V,N,.76);float T=1.,S_=0.,cl_=mix(.26,1.,smoothstep(.16,.38,al));for(int i=0;i<6;i++){float z_=float(i),s=(.018+.040*z_*(1.+.35*z_))*(.6+mt);vec3 w=vO+rd*s;vec2 k=a.y>.6?w.xz:(a.x>a.z?w.zy:w.xy);vec4 t=texture(uNz,k*.83+z_*.137),t2=texture(uNz,k*2.9+z_*.31);float co=smoothstep(.02,.34,s),sh_=smoothstep(.026,.0,abs(t.r-.47-.03*z_))*smoothstep(.35,.62,t2.g),b=co*(.10+.62*smoothstep(.46,.72,t.r*.6+t2.r*.4))+.55*sh_+.5*co*smoothstep(.70,.80,t2.g)*smoothstep(.5,.6,t.g);b*=cl_;S_+=T*b;T*=exp(-b*1.15);}
    if(vC.a>.5){vec2 tv=a.y>.6?rd.xz:(a.x>a.z?rd.zy:rd.xy),cb=vB.xy*vec2(1.,1.05)+tv*.34;float l_=length(cb),an=atan(cb.y,cb.x),nd=texture(uNz,vec2(l_*.16,an*.95)).a,wv=.16*(m.r-.5)+.10*(n.r-.5),hh=smoothstep(.98,.18,l_+wv);S_=S_*(.30+.30*hh)+hh*(.15+.30*smoothstep(.40,.74,nd)*(.4+.9*m.r)+.30*smoothstep(.70,.05,l_+wv*1.6));}
    c=mix(c*vec3(.20,.42,.50),vec3(.37,.45,.49),clamp(S_*.95,0.,1.));al=clamp(.10+S_*.80,0.,.97)*mix(1.,al,.35);r=.045+.05*m.r;mt=0.;WR=vec3(.45,.65,.80);G=ng(u*.55+.1,KR)*.030+ng(u*1.9,KR)*.0035;}
  else if(p==17){float t=uT,tb=vM.z;vec2 q=vB.xy*vM.y*2.5;q.x+=(texture(uNz,vec2(q.y*.043-t*.09,q.x*.13)).r-.5)*.42;float s1=texture(uNz,vec2(q.y*.080-t*.27,q.x*.47)).a,s2=texture(uNz,vec2(q.y*.170-t*.55,q.x*1.37+.3)).a,s3=texture(uNz,vec2(q.y*.27-t*.62,q.x*.8)).r,s4=texture(uNz,vec2(q.y*.9-t*1.6,q.x*3.1)).r,d=s1*.42+s2*.38+s3*.32+(s4-.5)*.22;al=clamp(al,0.,1.);al=al*smoothstep(.70-.52*al,.98-.42*al,d+.16);if(tb>.5)al*=smoothstep(.04,.62,abs(dot(N,V)));if(al<.004)discard;c*=.34+.80*s2+.42*s4;mt=0.;r=.46;WR=vec3(.55);COAT=.03;N=normalize(N+vec3(s1-.5,s4-.5,s2-.5)*.7);}
  /* spilt on the floor: blood (vM.z 0), wax (1), soot (2). Thin at the edge, deep in the middle, with a lip that catches the light and a few drops thrown clear */
  else if(p==19){float e=1.-dot(vB,vB)*.61,kn=mt;vec2 q=vB*.19+em*vec2(7.3,13.7);em=0.;mt=0.;float n1=texture(uNz,q).r,n2=texture(uNz,q*3.1+.4).r,g=texture(uNz,q*1.6+.2).g,h=max(e,0.)*(1.15*n1+.45*n2-.12)*smoothstep(1.02,.66,length(vB)+(n1-.5)*.55)+.22*smoothstep(.45,1.,e),w=max(fwidth(h),.012),gw=max(fwidth(g),.03),k=max(smoothstep(.22,.22+w*1.6,h),smoothstep(.25+gw*.5,.25-gw*.5,g)*step(.52,n2)*smoothstep(.02,.12,e)),dp=smoothstep(.22,.52,h),H=smoothstep(.21,.38,h);
    vec3 dx=dFdx(vP),dy=dFdy(vP),a1=cross(dy,N),b1=cross(N,dx);float dt=dot(dx,a1);if(kn<1.5)N=normalize(abs(dt)*N-sign(dt)*(dFdx(H)*a1+dFdy(H)*b1)*.006+1e-9*N);
    if(kn>1.5){k=smoothstep(.12,.55,h);c*=.7+.6*f.r;}else if(kn>.5){c*=.80+.35*n2;c*=1.-.25*(1.-dp);COAT=.14;WR=vec3(.36,.28,.16);}else{c*=mix(vec3(1.),vec3(.42,.34,.36),dp);r=clamp(r+.10*(f.r-.5),.08,.9);COAT=.10;}
    al*=k;if(al<.01)discard;}
  else if(p==9){vec4 K=mx(u*.9+.5,4.);float ew=edg();r+=.10*(m.r-.5)+.16*K.b*K.b*uWr.z+.10*K.a;c*=.93+.12*n.r;c*=1.-.18*uWr.z*K.b*K.b;c=mix(c,c*1.35+.006,max(K.a*near*.25,smoothstep(.006,.0,ew+(m.r-.5)*.008)*.35));G=ng(u*1.3+.37,KR)*.0006+sl(K)*.10;}
  else if(p==10||p==14){float t=uT*.05,k=p==14?1.:.16;vec2 a1=vP.xz*.12+vec2(t,t*.6),a2=vP.xz*.31-vec2(t*.9,-t),a3=vP.xz*.93+vec2(-t*1.7,t*1.1);G=(ng(a1,KR)*.12+ng(a2,KR)*.31*.6+ng(a3,KR)*.93*.14)*k;u=vP.xz;r=.05;}
  if(p!=10&&p!=14&&p!=17&&p<20&&abs(vN.y)<.35)c*=mix(.58,1.,smoothstep(-.06,.42,vP.y+n.r*.22-.10));
  if(p==5&&uTint.w>.5)G+=crease(u,a)*1.25;
  if(uDead>.5&&p<31&&uTint.w>.5&&p!=20){c=soil(c,vO,n.r,m.r,f.r);em*=.4;}
  else if(p==5&&uTint.w>.5){c*=1.-.20*smoothstep(.42,.72,n.r*.6+m.r*.4);c=mix(c,c*vec3(.60,.47,.34),smoothstep(.50,.66,texture(uNz,vO.xy*vec2(1.5,.8)+.31).r+(m.r-.5)*.2)*.60);}
  if(uWr.w>.01&&p<30&&p!=10&&p!=13&&p!=14&&p!=22&&p!=23&&uTint.w<.5){vec2 w_=vec2(texture(uNz,u*.031+.1).r,texture(uNz,u*.031+.57).r)*1.9;vec4 Q=mx(u/.62+w_,6.);float ew=edg(),lf=texture(uNz,u*.043+.6).r,md=texture(uNz,u*.137+w_*.2+.15).r,sm=texture(uNz,u*.61+.33).r,am=uWr.w*(.52+.20*smoothstep(.1,.8,vN.y)+.26*smoothstep(.05,.0,ew)+.20*smoothstep(.55,.0,vP.y)),x_=am+(lf-.5)*1.25+(md-.5)*.95+(sm-.5)*.42+(Q.a-.45)*.24,fl_=smoothstep(.16,.86,x_),th=smoothstep(.58,1.10,x_+(m.r-.5)*.22),fr=clamp(fl_*.55+th*.55,0.,1.);c=mix(c,vec3(.33,.385,.41)*(.60+.50*Q.a+.30*th),fl_*(.20+.22*Q.a)+.50*th);em*=1.-.7*fr;mt*=1.-fr;r=mix(r,.46+.3*Q.a,fr);G=mix(G,sl(Q)*.80,fr);COAT=max(COAT*(1.-fr),.05*fr);r=mix(r,.12,step(.985,f.b)*fr*near*.8);}
  /* rime on somebody who has been lying in it: hair, brows and shoulders first */
  if(uRi>.01&&p>30&&p!=34&&p!=35&&p!=38&&p!=47&&p!=48){vec4 Q=mx(u/.34+.2,6.);float x_=uRi*(.40+.52*smoothstep(-.2,.9,N.y)+((p==33||p==36)?.30:0.))+(texture(uNz,u*.9+.3).r-.5)*.8+(n.r-.5)*.5+(Q.a-.45)*.30,fl_=smoothstep(.20,.95,x_),th=smoothstep(.62,1.20,x_+(m.r-.5)*.25),fr=clamp(fl_*.5+th*.5,0.,1.);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.84,.98,1.08),min(1.,.95*uRi));c=mix(c,vec3(.34,.39,.415)*(.62+.50*Q.a+.25*th),fl_*(.16+.22*Q.a)+.46*th);r=mix(r,.46+.3*Q.a,fr);G=mix(G,sl(Q)*.8,fr);G2*=1.-fr*.7;COAT*=1.-fr;r=mix(r,.12,step(.985,f.b)*fr*near*.8);}
  // The detail negatives are anchored in unposed space, so that cracks follow
  // a cheek when its owner turns. Resolve height on screen to keep UV seams shut.
  float relief=0.;
  if(p==16||p==3||p==26||p==12||p==4||p==11||p==8||p==1||p==27||p==2||p==15){
    bool wall=p==16||p==26, steel=p==4, cloth=p==27;
    float surf=dot(vO,normalize(vON)), h=vP.y;
    vec2 st=vec2(u.x,-u.y)+vec2(.237,-.421)*surf;
    vec2 neg=st*(wall?.37:steel?.79:cloth?.53:.43)+(n.rg-.5)*.053;
    vec3 scan=texture(uDetail,vec3(neg,wall||steel?0.:1.)).rgb;
    float lum=dot(scan,vec3(.27,.6,.13));
    float base=wall||steel?.68:.43;
    float grit=(lum-base);
    float stain=clamp((scan.r-scan.b)*4.-.25,0.,1.);
    float amount=wall?.95:steel?.43:p==3||p==12?.87:cloth?.65:.4;
    float dirty=smoothstep(.24,.69,n.r*.52+.28*m.g+.20*f.r +.23*(uWr.z-.36));
    float exposure=amount*(.38+.84*dirty);
    if(p==16){
      // nicotine yellow under earlier coats of wallpaper
      c=mix(c,vec3(.19,.153,.115)*scan,exposure*.19);
    }
    c*=max(vec3(.085),1.+exposure*(grit*vec3(1.8,1.96,2.04)-vec3(.06,.24,.40)*stain));
    r+=exposure*(base-lum)*.24;
    relief=grit*exposure*(wall?.013:steel?.005:.008);
    // old claret drying in drips, localized where the surface was struck
    float splash=0.;
    if((wall||p==1||p==3||p==4||p==27||p==11||p==12)&&uTint.w<.5){
      vec2 pt=vec2(u.x,-u.y);
      float side=abs(vN.y)<.28?1.:0.;
      vec3 blood=texture(uDetail,vec3(pt*vec2(.77,.73)+vec2(.216,.135)*surf+.034*(m.rg-.5),2.)).rgb;
      float scab=clamp(1.25-blood.g*1.68,0.,1.);
      float spl=smoothstep(.57,.70,texture(uNz,pt*.161+surf*.173+.719).r+.105*(m.r-.5));
      float lane=smoothstep(.03,.68,h)*(1.-smoothstep(1.32,2.22,h+n.g*.31));
      splash=scab*spl*mix(.64*(1.-smoothstep(.03,.1,abs(h))),lane,side);
      if(cloth){
        // A heel dragged along the cinema runner, interrupted at the turn
        float tr=abs(vP.x-1.56-sin(vP.z*1.04)*.25+(m.r-.5)*.22);
        float drag=(1.-smoothstep(.13,.68,tr))*(1.-smoothstep(3.4,4.6,abs(vP.z+1.7)));
        splash=max(splash,drag*min(1.,scab+.43*dirty));
      }
      r=mix(r,.21+.26*f.r,splash);COAT+=.135*splash;
      c=mix(c,vec3(.063,.0036,.0027)*(.43+.72*m.g),splash*.98);
      relief+=splash*.0016;
    }
    if(!cloth && vN.y>.72 && h<.15 && h>-.25){
      // thin discontinuous wet film separate from the deeper puddles
      float damp=smoothstep(.40,.77,n.g*.49+lum*.31+m.r*.20+.22*uWet.x);
      r=mix(r,.16+.12*f.r,damp*.79);
      c*=1.-.25*damp;COAT+=damp*.18;
    }
    if(p==27){
      // worn gilt fan border
      float dx=min(vP.x+.9,4.1-vP.x);
      vec2 q=vec2(dx,fract(u.y*3.)-.5);
      float line=abs(dx-.143),arc=abs(length(vec2((dx-.143)*3.7,q.y))-.32);
      float border=(1.-smoothstep(.001,.008+fwidth(dx),min(abs(line-.10),abs(line-.114))))+.58*(1.-smoothstep(.01,.04+fwidth(q.y),arc));
      c=mix(c,vec3(.265,.152,.048),clamp(border,0.,1.)*(.38+.5*m.r)*(1.-splash)*step(.005,dx)*step(dx,.36));
      c*=vec3(1.,.69,.74);r-=.08;
    }
  } else if(p==31||p==41||p==44||p==42||p==25||p==7){
    float flesh=p==31?uDead:1.;
    vec2 st=vec2(vO.x+vO.z*.68,-vO.y)+vec2(.04,.02)*(m.rg-.5);
    vec3 wax=texture(uDetail,vec3(st*vec2(4.65,3.8)+vec2(.67,.36),3.)).rgb;
    float vein=clamp((wax.r-wax.g)*5.5-.43,0.,1.),crust=clamp((.59-wax.g)*2.2,0.,1.);
    float scale=p==41||p==25?1.:p==42?.44:p==44?.72:.57;
    float fm=p==31?clamp(vM.y,0.,1.):.2;
    float rot=clamp(.9*fm+.35*vein+.44*crust,0.,1.);
    float wt=scale*flesh;
    c*=max(vec3(.13),1.+wt*((wax.g-.59)*vec3(1.45,1.8,1.9)-vein*vec3(.09,.48,.39)));
    relief=(wax.g-.59)*wt*.0042;
    if(p==41||p==25){
      c=mix(c,vec3(.51,.51,.42)*wax,.55*(1.-crust*.72));
      WR=vec3(.44,.32,.21);r=.20+.14*m.g+.11*crust;COAT=.21;
    } else if(p==31){
      if(uDead>.01){
        vec3 blood=texture(uDetail,vec3(st*vec2(3.6,2.8)+vec2(.241,.76),2.)).rgb;
        float split=clamp(1.07-1.47*blood.g,0.,1.);
        float wound=clamp(rot*.62+split*.83,0.,1.)*uDead;
        // A blue-grey death pallor, with dark maroon capillaries
        vec3 pale=vec3(.82,1.19,1.31)*c*1.31+vec3(.012,.018,.020)*(1.-fm);
        c=mix(c,pale,uDead*(1.-wound));
        c=mix(c,vec3(.046,.0035,.005)*(.18+f.r),wound*.85);
        c*=1.-.74*smoothstep(.55,.94,fm)*uDead;
        relief-=split*wt*.0017;r=mix(r,.22+.21*f.r,uDead);COAT+=.08*wound;
      }
      else{
        // soft complexion, tiny capillaries, oil sheen on the planes of the face
        float warm=smoothstep(.14,.78,vein)*.18;
        c*=vec3(1.+warm,.99-.53*warm,.985-.43*warm)*(.88+.18*m.r+.08*f.g);
        r=clamp(.38+.17*n.r+.09*(f.g-.5),.33,.58);COAT=.044;
        relief=(wax.g-.58)*.00044; WR=vec3(.265,.145,.09);
      }
    }
  } else if(p==32||p==39||(p==5&&uTint.w>.5)||p==45){
    vec2 cloth=vec2(vO.x+vO.z*.65,-vO.y+.1*vO.z);
    vec3 fibre=texture(uDetail,vec3(cloth*2.8+vec2(.96,.24),1.)).rgb;
    vec3 blood=texture(uDetail,vec3(cloth*1.47+vec2(.55,.18),2.)).rgb;
    float stains=smoothstep(.19,.73,.73-blood.g+.15*(f.r-.5));
    float dead=clamp(uDead,0.,1.),fl=stains*(.085+.88*dead);
    c*=.79+.59*fibre.g;
    c=mix(c,vec3(.070,.004,.003)*(.33+.88*m.g),fl);
    relief=(fibre.g-.4)*.0014; r=mix(r,.28+.15*f.g,fl);COAT+=fl*.11;
    if(r>.65) {r-=.053;SHN*=.68;}
  } else if(p==34||p==47){
    float rad=length(vB-.5),mask=smoothstep(.0,.16,rad);
    if(uDead>.1){
      vec3 glass=mix(vec3(.27,.41,.41),vec3(.62,.67,.57),mask);
      c=mix(c,glass*(1.-.66*smoothstep(.155,.25,rad)),uDead);
      EX+=vec3(.037,.065,.068)*(1.-smoothstep(.095,.23,rad))*uDead;
    }
    COAT=.6;r=.092;
    EX+=vec3(.42,.52,.63)*(1.-smoothstep(.006,.032,length(vB-vec2(.442,.446))));
  }
  vec3 dxHD=dFdx(vP),dyHD=dFdy(vP);
  vec3 gradHD=cross(dyHD,N)*dFdx(relief)+cross(N,dxHD)*dFdy(relief);
  float detHD=dot(dxHD,cross(dyHD,N));
  float normHD=abs(detHD)+.0000000001;
  N=normalize(N-sign(detHD)*gradHD/max(normHD,length(gradHD)*2.15));

  N=bg(vP,N,G,u); if((p==24||p==31||p==33)&&fwidth(vB.x)<.02)N=bg(vP,N,G2,vB);
  float up=smoothstep(.75,.95,vN.y);float pud=0.;
  if(uWet.x>0.&&vM.x<12.5&&p!=10&&uTint.w<.5){float q=texture(uNz,vP.xz*.085+.21).r*.86+texture(uNz,vP.xz*.51).r*.14;pud=smoothstep(.62-uWet.x*.42,.68-uWet.x*.32,q)*up*step(vP.y,.25);float da=uWet.x*(.35+.3*up);if(p==5||p==7){pud=0.;da*=.45;}c*=1.-.45*max(pud*1.1,da*.6);r=mix(mix(r,r*.6,da),.05,pud);N=normalize(mix(N,vec3(0.,1.,0.),pud*.94));COAT=max(COAT,da*.10*(1.-pud));
    if(uWet.w>.5&&up>.5){vec2 rg=vec2(0.);for(int j=0;j<3;j++){vec2 q2=vP.xz*(2.4+float(j)*.7)+float(j)*7.3,id=floor(q2);float ph=fract(uT*(.9+.2*float(j))+h2(id+float(j))),d2;vec2 dl=fract(q2)-.5-(vec2(h2(id+3.),h2(id+5.))-.5)*.4;d2=length(dl);rg+=dl/max(d2,.02)*sin((d2-ph*.42)*70.)*smoothstep(.10,.0,abs(d2-ph*.42))*(1.-ph);}N=normalize(N+vec3(rg.x,0.,rg.y)*.16*(.25+.75*pud));}}
  vec3 dnx=dFdx(N),dny=dFdy(N);r=clamp(r,.05,1.);r=sqrt(sqrt(min(1.,r*r*r*r+min(.16,.35*(dot(dnx,dnx)+dot(dny,dny))))));
  vec3 am=mix(uAB,uAT,N.y*.5+.5),R=reflect(-V,N),env=mix(uAB,uAT,R.y*.5+.5)*1.4;
  if(uBox.w>0.){am=am*.42+textureLod(uEn,normalize(N+vec3(0.,.0001,0.)),5.).rgb*uBox.w;env=probe(R,min(6.,r*7.5))*uBox.w;}
  AD=am*OC;AS=vec3(0.);env*=mix(1.,OC,.85);
  for(int i=0;i<uLN;i++){vec3 L=uLP[i].xyz-vP;float d2=dot(L,L),k=clamp(1.-pow(d2/(uLP[i].w*uLP[i].w),2.),0.,1.);if(k<=0.)continue;lit(L/sqrt(d2),uLC[i].rgb*k*k/(1.+d2*.55)*mix(1.,OC,.6),N,V,r);}
  vec3 sN=normalize(vN);if(p>30&&dot(sN,V)<-.05&&!gl_FrontFacing)sN=-sN;
  vec3 SH=vec3(1.);for(int i=0;i<uNS;i++){if(uSA[i].w<=0.)continue;vec3 L=uSP[i].xyz-vP;float d=length(L);L/=d;if(dot(-L,uSD[i].xyz)>uSA[i].y&&d<=uSA[i].z)SH-=(1.-sh(i,vP,sN,L))*vec3(i==0,i==1,i==2);}
  {vec2 qd=fract(gl_FragCoord.xy*.5)*2.-1.;SH-=dFdx(SH)*qd.x;SH-=dFdy(SH)*qd.y;SH=clamp(SH,0.,1.);}
  for(int i=0;i<uNS;i++){if(uSA[i].w<=0.)continue;vec3 L=uSP[i].xyz-vP;float d=length(L);L/=d;float ct=dot(-L,uSD[i].xyz),k=smoothstep(uSA[i].y,uSA[i].x,ct);if(k<=0.||d>uSA[i].z)continue;float at=k*pow(1.-d/uSA[i].z,1.2)/(1.+d*d*.045);if(i>0)at*=mix(.32,1.,smoothstep(.2,3.2,d));
    if(i==1){
      float theta=1.-ct;
      float beam=.29+.94*exp(-theta*29.)+.13*exp(-abs(theta-.038)*161.);
      at*=beam;
    }at*=dot(SH,vec3(i==0,i==1,i==2));if(at>.0005)lit(L,uSC[i].rgb*at*mix(1.,OC,.25),N,V,r);}
  if(uWet.z>0.){float t=uT*.04;float k1=texture(uNz,vP.xz*.13+vP.y*.07+vec2(t,t*.4)).g,k2=texture(uNz,vP.xz*.17-vP.y*.05-vec2(t*.6,t)).g;AD+=vec3(.12,.5,.62)*pow(clamp(1.-min(k1,k2)*1.5,0.,1.),3.)*uWet.z*(.4+.6*max(N.y,0.));}
  float nv=max(dot(N,V),0.),F=pow(1.-nv,5.);vec3 f0=mix(vec3(.04),c,mt),kd=c*(1.-mt*.9);float pl=0.;vec3 rf=vec3(0.);
  if(uWet.y>.5&&vN.y>.85&&abs(vP.y-uWet.y+10.)<.35&&uTint.w<.5){pl=1.-smoothstep(.10,.62,r);if(pl>0.){vec2 q=gl_FragCoord.xy/uRes+N.xz*vec2(.12,.2)*(p==10?1.2:1.);float bl=mix(.0008,.026,r),an=ign(gl_FragCoord.xy)*6.2832;for(int i=0;i<6;i++){float t=an+float(i)*2.39996,k=sqrt((float(i)+.5)/6.);rf+=texture(uRf,q+vec2(cos(t),sin(t)*1.9)*bl*k).rgb;}rf/=6.;}}
  vec3 ks=f0+(max(vec3(1.-r),f0)-f0)*F;if(HAIRY>.5)ks*=.35*(1.-.8*SHN);if(p==10)ks=max(ks,vec3(.10));
  vec3 col=kd*AD+AS*(f0+(1.-f0)*F*.6)*(1.+mt*.5)+mix(env,rf,pl)*ks*(1.-r*.25);
  if(uTint.w>.5){float rim=pow(1.-nv,3.);col+=uRim*(rim*(.12+.88*max(N.y,0.))*.6+kd*OC*(.2+.8*nv)*.85);col*=1.+uTint.rgb*4.*clamp(uTint.w-1.,0.,1.);}
  if(uTint.w>.5){
    vec3 sideHD=normalize(vec3(V.z,.0001,-V.x));
    float edgeHD=pow(clamp(1.-nv,0.,1.),2.2);
    float crossHD=dot(N,sideHD);
    vec3 splitHD=mix(vec3(.84,.22,.092),vec3(.34,.76,1.),smoothstep(-.60,.67,crossHD));
    float shoulder=smoothstep(-.28,.85,N.y);
    col+=splitHD*(.044+.10*shoulder)*edgeHD*OC*(.48+.65*abs(crossHD))*(.55+.45*smoothstep(.64,1.45,vO.y));
    col*=mix(.70,1.,OC);
  }
  col+=c*em*uGrow+EX;
  float fg=1.-exp(-dist*uFog.w);if(p==14)fg=1.-exp(-dist*uFog.w*1.3);
  if(p==22){float fr=.05+.75*F;float dr=smoothstep(.70,.9,m.r)+.3*smoothstep(.6,.8,n.r);o=vec4(mix((env*1.1+AS*2.)*fr+(c*.2*AD)*(fr+dr*.35),uFog.rgb,fg*.4),clamp(al*(.30+fr)+dr*.10,0.,1.));return;}
  if(p==13){vec3 sp=AS*(f0+(1.-f0)*F*.6)+env*ks*1.15;float A_=clamp(al+.50*F+dot(sp,vec3(.4)),.03,1.);o=vec4(mix(min((kd*AD*al+sp)/A_,vec3(60.)),uFog.rgb,fg),A_);return;}
  if(p==23){float e=clamp(1.-dot(vB.xy,vB.xy),0.,1.);float q=e*(.78+.46*m.r)+(n.r-.5)*.62-.10,b_=smoothstep(.02,.58,q);al*=b_*(.66+.24*n.r);c*=mix(1.8,1.05,b_);}
  float lower=(1.-smoothstep(.0,1.48,vP.y))*.18;
  float mistHD=(texture(uNz,vP.xz*.08+vec2(.008,-.005)*uT).r-.48)*lower;
  col=mix(col,uFog.rgb,clamp(fg*(1.+mistHD+lower),0.,1.)); o=vec4(min(col,vec3(60.)),al);
}`;
/* ---- the plain program: everything by one short one, each material no more than its usual colour. For what is seen in a wet floor, for the light a room
   throws back at itself, and for anything whose own program is still on its way. KT: what each material does to its colour on the average ---- */
const KT = [[1, 1, 1], [0.73, 0.69, 0.67], [0.5, 0.53, 0.57], [0.8, 0.79, 0.83], [0.9, 0.85, 0.86], [0.97, 0.96, 0.96], , [0.81, 0.74, 0.74], [0.73, 0.79, 0.89], [0.97, 0.97, 0.98], [1, 1, 1], [0.72, 0.72, 0.75], [0.62, 0.61, 0.62], , [1, 1, 1], [0.63, 0.54, 0.52], [0.76, 0.67, 0.63], , , , [0.98, 0.98, 0.98], , , , [0.9, 0.9, 0.9], [1.39, 1.41, 1.58], [0.6, 0.53, 0.48], [1.11, 1.1, 0.87], [1, 1, 1], , , [0.92, 0.96, 1.08], [0.76, 0.8, 0.8], [1.31, 1.31, 1.31], [1, 1, 1], , , , , , , [0.84, 0.66, 0.5]];
const VLITE = `#version 300 es
precision highp float;
${CORNER}
${FRAME}
${SKEL}
${THING}
uniform mat4 uMdl; uniform int uSkin;
const vec3 KT[50]=vec3[50](${Array.from({ length: 50 }, (_, i) => 'vec3(' + (KT[i] || [.8, .8, .8]).map(v => v.toFixed(3)).join() + ')').join()});
/* which baked surface, how big a piece of it, and how far from one joint to the next */
const vec4 KS[31]=vec4[31](${Array.from({ length: 31 }, (_, i) => 'vec4(' + ({ 1: [7, 1.67, 1.67, .15], 2: [5, .625, 2.5, -.14], 3: [3, .33, .33, 0], 4: [1, .83, .83, 0], 8: [5, .625, 2.5, 0], 9: [4, .9, .9, 0], 11: [3, .33, .33, 1.2], 12: [3, .33, .33, 1.1], 15: [5, .625, 2.5, -.19], 16: [0, .5, .5, 0], 26: [8, .5208, .5081, 0] }[i] || [-1, 1, 1, 0]).map(v => v.toFixed(4)).join() + ')').join()});
out vec3 vP,vN,vO,vON; out vec4 vC,vM,vS; out vec2 vB;
void main(){
  vec4 p=vec4(aP,1.); vec3 n=od(aN); vO=aP; vON=n; ${BONES_.replace('/*n*/', 'n=mat3(m)*n;')} int k=int(aM.x+.5); vS=k<31?KS[k]:vec4(-1.,1.,1.,0.); if(k==1&&aM.z>.01)vS.w=aM.z; else if(k==1&&abs(vON.y)>.6)vS.w=.30;
  p=uMdl*p; vP=p.xyz; vN=mat3(uMdl)*n; vC=aC; vC.rgb*=KT[k]; vM=aM; if(k>30){float d=uDead;vC.a=0.;if(k==31)vC.rgb*=mix(vec3(1.),vec3(.26,.35,.42),d);else if(k==32)vC.rgb*=uDy.y*mix(vec3(1.),vec3(.50,.39,.34),d);else if(k==33)vC.rgb*=uDy.z*mix(1.,.41,d);} vB=aU; gl_Position=uVP*p; }`;
const FLITE = `#version 300 es
precision highp float; precision highp samplerCube;
in vec3 vP,vN,vO,vON; in vec4 vC,vM,vS; in vec2 vB;
${FRAME}
${THING}
uniform sampler2D uNz,uAt,uHa; uniform samplerCube uEn; uniform highp sampler2DArray uMt;
${GLSH}
out vec4 o;
float hl(vec3 L,vec3 N,vec3 V,float r){float nl=max(dot(N,L),0.),nv=max(dot(N,V),.05),a=r*r,a2=a*a,nh=max(dot(N,normalize(L+V)),0.),q=nh*nh*(a2-1.)+1.;return nl*min(a2/(3.1416*q*q+1e-5),90.)*.175/max(.10,nl*(1.-a)+a)/max(.16,nv*(1.-a)+a);}
void main(){
  if(uClip>.5&&vP.y<uClip-99.988||uKp>1.001&&ign(floor(gl_FragCoord.xy))<uKp-1.)discard;
  float p=vM.x,r=vM.y,mt=vM.z,em=vC.a*uGrow; vec3 c=vC.rgb,N=normalize(vN),V=uEye-vP; float dist=length(V); V/=dist; if(dot(N,V)<0.)N=-N;
  if(p>17.5&&p<18.5){o=vec4(uFog.rgb,1.);return;}
  if(p>38.5&&p<41.5||p>42.5&&p<43.5||p>44.5&&p<45.5){if(vM.z<0.)discard;}
  if(p>39.5&&p<40.5){vec4 k=texture(uAt,vB);if(k.a<.5)discard;c=k.rgb*k.rgb;mt=0.;r=.85;}
  else if(p>30.5){vec4 t=texture(uHa,vB);mt=0.;if(p<31.5||p>36.5&&p<37.5||p>43.5&&p<44.5||p>33.5&&p<34.5)c*=pow(t.rgb,vec3(2.2));else if(p<32.5)c*=.08+1.84*t.g;else if(p<33.5){if(t.a<.42)discard;c*=.08+1.9*t.g*t.g;}else if(p>35.5&&p<36.5)discard;r=.6;}
  else if(p>19.5&&p<20.5){if(mt>1.5)discard;vec4 t=texture(uAt,vB);if(t.a*vM.w<.5)discard;c*=t.rgb*t.rgb;}
  else if(p>27.5&&p<28.5){vec2 z=vec2(textureSize(uHa,0)),k=floor(vec2(mod(uTint.x+.5,6.),(uTint.x+.5)/6.));float v=texture(uHa,(k+clamp(vB,.003,.997))*vec2(1./6.,z.x/6.*.520588/z.y)).r;c=vec3(1.02,.955,.83)*v*v;em=vC.a*step(uGrow,1.5);}
  else if(p>18.5&&p<19.5&&dot(vB,vB)>.8)discard;
  else if(p>26.5&&p<27.5){vec2 k=fract(vO.xz/.62)-.5;float d=abs(k.x)+abs(k.y);c*=vec3(.74,.77,.94);c=mix(c,c*vec3(2.4,1.9,.9)+vec3(.02,.012,.0),(step(.30,d)*step(d,.40)*.55+step(d,.12)*.6)*clamp(1.6-dist*.09,0.,1.));}
  if(p>.5&&p<1.5||p>25.5&&p<26.5||mt>1.)mt=0.;
  if(vS.x>-.5&&uN.w>.5){vec3 a=abs(vON);vec2 u=a.y>.6?vO.xz:(a.x>a.z?vO.zy:vO.xy);vec4 F=texture(uMt,vec3(u*vS.yz,vS.x));float l=vS.x;
    if(l<.5)c*=(.72+.56*F.b)*(1.-.5*F.a);else if(l<1.5)c=mix(c*(.80+.4*F.b),vec3(.10,.055,.03),.5*F.a);else if(l>7.5)c*=(.62+.76*F.a)*(1.-.45*F.b);else if(l>6.5)c*=(.86+.28*F.b)*(1.-.25*F.a);else if(l>3.5&&l<4.5)c*=1.-.18*uWr.z*F.b*F.b;else c*=(.55+.90*F.a)*(1.12-.45*F.b);
    if(vS.w!=0.){vec2 q=u/abs(vS.w),w=fwidth(q)+1e-4,e=(1.-smoothstep(vec2(.012),.012+w,.5-abs(fract(q)-.5)))*clamp(.022/w,0.,1.);c*=1.-.72*(vS.w<0.?e.y:max(e.x,e.y));}}
  /* hoar frost, on anything that stands still in a cold room */
  if(uWr.w>.01&&p<29.5&&(p<9.5||p>14.5)&&uTint.w<.5){vec3 a=abs(vN);vec2 u=a.y>.6?vP.xz:(a.x>a.z?vP.zy:vP.xy);float x_=uWr.w*(.52+.20*smoothstep(.1,.8,vN.y)+.20*smoothstep(.55,.0,vP.y))+(texture(uNz,u*.043+.6).r-.5)*1.25+(texture(uNz,u*.137+.15).r-.5)*.95,fl_=smoothstep(.16,.86,x_),th=smoothstep(.58,1.10,x_),fr=clamp(fl_*.55+th*.55,0.,1.);c=mix(c,vec3(.33,.385,.41)*(.85+.30*th),fl_*.31+.50*th);em*=1.-.7*fr;mt*=1.-fr;r=mix(r,.60,fr);}
  vec3 S=vec3(0.),A=mix(uAB,uAT,N.y*.5+.5),E=A*1.4; if(uBox.w>0.){A=A*.42+textureLod(uEn,N,5.).rgb*uBox.w;if(mt>.3||r<.3)E=textureLod(uEn,reflect(-V,N),min(6.,r*7.5)).rgb*uBox.w;}
  for(int i=0;i<uLN;i++){vec3 L=uLP[i].xyz-vP;float d2=dot(L,L),k=clamp(1.-pow(d2/(uLP[i].w*uLP[i].w),2.),0.,1.);if(k<=0.)continue;L/=sqrt(d2);vec3 w=uLC[i].rgb*k*k/(1.+d2*.55);A+=w*clamp((dot(N,L)+.1)/1.1,0.,1.);S+=w*hl(L,N,V,r);}
  for(int i=0;i<uNS;i++){if(uSA[i].w<=0.)continue;vec3 L=uSP[i].xyz-vP;float d=length(L);L/=d;float ct=dot(-L,uSD[i].xyz),k=smoothstep(uSA[i].y,uSA[i].x,ct),nl=clamp((dot(N,L)+.1)/1.1,0.,1.);if(k*nl<=0.||d>uSA[i].z)continue;k*=pow(1.-d/uSA[i].z,1.2)/(1.+d*d*.045);if(i>0)k*=mix(.32,1.,smoothstep(.2,3.2,d));if(i==1)k*=.29+.94*exp(-(1.-ct)*29.);
    vec4 q=uSM[i]*vec4(vP+N*.03,1.);q.xyz=q.xyz/q.w*.5+.5;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.&&q.z<1.)k*=sc(i,vec3(q.xy,q.z-.0002));A+=uSC[i].rgb*k*nl;S+=uSC[i].rgb*k*hl(L,N,V,r);}
  vec3 f=mix(vec3(.04),c,mt),col=c*(1.-mt*.9)*A+(E*(1.-r*.6)+S*(1.+mt*.5))*f+c*em; float fg=1.-exp(-dist*uFog.w); o=vec4(min(mix(col,uFog.rgb,fg),vec3(60.)),1.);
}`;
const QVERT = `#version 300 es
out vec2 v; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
/* one tiling texture carries all the grain in the world: clouds, cells, white noise, streaks */
const NFRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
float h(vec2 p,float s){p=fract((p+s*17.13)*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}
float vn(vec2 u,vec2 per,float s){vec2 p=u*per,i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 j=mod(i+1.,per);i=mod(i,per);return mix(mix(h(i,s),h(vec2(j.x,i.y),s),f.x),mix(h(vec2(i.x,j.y),s),h(j,s),f.x),f.y);}
void main(){ float f=0.,a=.5,k=0.,b=.5; vec2 P=vec2(4.),Q=vec2(2.,16.);
  for(int i=0;i<8;i++){f+=a*vn(v,P,float(i)+1.);a*=.52;P*=2.;} for(int i=0;i<5;i++){k+=b*vn(v,Q,float(i)+20.);b*=.56;Q*=2.;}
  vec2 c=v*14.,ic=floor(c);float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=ic+vec2(x,y),w=mod(g,14.);vec2 d=g+vec2(h(w,40.),h(w,41.))-c;m=min(m,dot(d,d));}
  o=vec4(clamp((f-.52)*1.75+.5,0.,1.),clamp(sqrt(m),0.,1.),h(gl_FragCoord.xy,50.),clamp((k-.56)*1.7+.5,0.,1.)); }`;
const PVERT = `#version 300 es
layout(location=0) in vec4 aA; layout(location=1) in vec4 aC; layout(location=2) in vec4 aV;
uniform mat4 uVP; uniform vec3 uR,uU,uEye,uF; uniform float uBk; out vec2 q; out vec4 c; out vec3 kh; out float zd,wd;
void main(){ wd=aA.w; vec2 s=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q=s; c=aC; int k=int(aV.w+.5); kh=vec3(aV.w,aV.yz); vec3 p=aA.xyz; float d0=max(.05,(uVP*vec4(p,1.)).w),bl=uF.x>0.?abs(clamp((1./uF.x-1./d0)*uF.y,-1.,1.))*d0*uBk:0.,W=aA.w; if(k!=4){W=sqrt(W*W+bl*bl);c.a*=k==1?aA.w/W:(aA.w*aA.w)/(W*W);}
  if(k==6){vec3 d=aV.xyz;float l=length(d);d=l<1e-4?vec3(0.,1.,0.):d/l;vec3 w=cross(d,uEye-p);float n=length(w);w=n<1e-3?uR:w/n;p+=d*s.y*max(l,W)+w*s.x*W;}else
  if(k==1){vec3 d=aV.xyz;float l=length(d);d/=max(l,1e-4);vec3 w=normalize(cross(d,uEye-p));p+=d*s.y*l+w*s.x*W;}
  else if(k==4){p+=vec3(s.x,0.,s.y)*aA.w;}
  else{float a=aV.x,cs=cos(a),sn=sin(a);vec2 r=vec2(s.x*cs-s.y*sn,s.x*sn+s.y*cs);p+=(uR*r.x+uU*r.y*(k==5?1.7:1.))*W;}
  gl_Position=uVP*vec4(p,1.); zd=gl_Position.w; }`;
const PFRAG = `#version 300 es
precision highp float; in vec2 q; in vec4 c; in vec3 kh; in float zd,wd; uniform sampler2D uNz,uD; uniform vec4 uPj; out vec4 o; vec4 c_;
void main(){ int k=int(kh.x+.5); vec2 ph=kh.yz; float d=dot(q,q),a,dz=textureLod(uD,gl_FragCoord.xy/vec2(textureSize(uD,0)),0.).r*2.-1.,zs=uPj.y/(dz+uPj.x),fd=k==4?step(zd,zs*1.012+.03):k==1||k>5?step(zd,zs):k==2?clamp((zs-zd)/max(.30,wd*.85)+.35*(1.-smoothstep(.5,1.,wd)),0.,1.):clamp((zs-zd)/(k==5?.05:.10)+(k==5?.6:.35),0.,1.); if(fd<=0.)discard; c_=c; c_.a*=fd;
  if(k==5){float y=q.y*.5+.5,n1=texture(uNz,vec2(q.x*.10+ph.x,y*.16-ph.y*.30)).r,n2=texture(uNz,vec2(q.x*.22-ph.x,y*.34-ph.y*.62)).g,w=(1.-y)*smoothstep(-.02,.20,y),e=w*(.42+.95*n1)-abs(q.x+(n2-.5)*.75*y)*.62,h=clamp(e*2.6,0.,1.);a=smoothstep(.0,.20,e);if(a<=.003)discard;
    vec3 f=mix(vec3(.85,.085,.008),mix(vec3(1.75,.50,.060),vec3(2.9,1.70,.52),smoothstep(.50,1.,h)),smoothstep(.05,.60,h));f=mix(f,vec3(.25,.32,.8),smoothstep(.16,.0,y)*.35);o=vec4(f*c_.rgb*c_.a*a,.72*c_.a*a);return;}
  if(k==1)a=(1.-q.x*q.x)*(1.-abs(q.y));
  else if(k==2){a=clamp(1.-d,0.,1.);a*=a*smoothstep(.2,.8,texture(uNz,q*.22+c.a*.3).r+.15);}
  else if(k==3){float s=max(0.,1.-abs(q.x)*9.*(.2+abs(q.y)))*(1.-abs(q.y))+max(0.,1.-abs(q.y)*9.*(.2+abs(q.x)))*(1.-abs(q.x));a=s+.5*exp(-d*14.);}
  else if(k==4){a=smoothstep(.0,.35,clamp(1.-d,0.,1.)*(.5+.9*texture(uNz,q*.13+c_.rg).r)-.18);}
  else if(k==6){a=smoothstep(1.,.62,d);c_.rgb*=.8+1.1*smoothstep(.34,.0,length(q-vec2(-.28,.34)));} /* a drop: solid, wet on one side */
  else if(k==7){float y=q.y*mix(1.5,6.,ph.x);a=step(abs(q.x+y*.12)+abs(y+q.x*.3)*.8,1.);c_.rgb*=.75+.4*y;} /* a chip, or a sliver */
  else {a=clamp(1.-d,0.,1.);a*=a;}
  if(a<=.003)discard; bool add=k==1||k==3||k==0; o=vec4(c_.rgb*c_.a*a,add?0.:c_.a*a); }`;
const AOFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uD; uniform vec4 uPj; out vec4 o;
float z(vec2 u){float d=textureLod(uD,u,0.).r*2.-1.;return uPj.y/(d+uPj.x);}
vec3 vp(vec2 u){vec2 sz=vec2(textureSize(uD,0));u=(floor(u*sz-.25)+.5)/sz;float d=z(u);return vec3((u*2.-1.)*uPj.zw*d,-d);}
void main(){ vec3 p=vp(v); if(-p.z>60.){o=vec4(1.);return;} vec2 px=1./vec2(textureSize(uD,0)); vec3 l=p-vp(v-vec2(px.x,0.)),r=vp(v+vec2(px.x,0.))-p,b=p-vp(v-vec2(0.,px.y)),t=vp(v+vec2(0.,px.y))-p; vec3 dx=abs(l.z)<abs(r.z)?l:r,dy=abs(b.z)<abs(t.z)?b:t; vec3 n=normalize(cross(dx,dy));
  vec2 g=mod(gl_FragCoord.xy,4.);float a=(g.x*4.+mod(g.y+floor(g.x)*2.,4.)+.5)/16.,oc=0.; float R=min(.30,.62/max(-p.z,.5));
  for(int i=0;i<12;i++){float f=(float(i)+a)/12.,th=a*6.2832+float(i)*2.39996;f*=f;vec2 u=v+vec2(cos(th)*uPj.w/uPj.z,sin(th))*R*(.03+f*.6); vec3 s=vp(u)-p; float k=length(s); oc+=max(0.,dot(s/max(k,1e-4),n)-.10)*smoothstep(1.0,.10,k);}
  /* a lone pixel on the outline of something has nothing beside it to say which way it faces: let it be */
  oc*=1.-smoothstep(.018,.045,max(min(abs(l.z),abs(r.z)),min(abs(b.z),abs(t.z)))/max(-p.z,.3)); o=vec4(clamp(1.-oc*.21,0.,1.)); }`;
/* light hanging in the air: the beams of the spots, cut by their shadows, and a halo round every lamp */
const VFRAG = `#version 300 es
precision highp float; in vec2 v; ${FRAME}
uniform sampler2D uD,uNz,uA; uniform mat4 uIV; uniform float uDn,uTh; uniform int uSt;
${GLSH}
out vec4 o;
void main(){ vec2 sz_=vec2(textureSize(uD,0)),v_=(floor(v*sz_-.25)+.5)/sz_; vec4 w=uIV*vec4(v_*2.-1.,textureLod(uD,v_,0.).r*2.-1.,1.); vec3 rd=w.xyz/w.w-uEye; float L=length(rd); rd/=L; L=min(L,26.); vec2 g=mod(gl_FragCoord.xy,4.); float j0=(g.x*4.+mod(g.y+floor(g.x)*2.,4.)+.5)/16.; vec3 A=vec3(0.);
  for(int i=0;i<uNS;i++){ if(uSA[i].w<=0.)continue; vec3 C=uEye-uSP[i].xyz,D=uSD[i].xyz; float ca=uSA[i].y*uSA[i].y,rd_=dot(rd,D),co=dot(C,D),a=rd_*rd_-ca,b=rd_*co-dot(rd,C)*ca,c=co*co-dot(C,C)*ca,q=b*b-a*c,t0=0.,t1=L; if(uSA[i].y>.05){ if(q<0.&&a<0.)continue; q=sqrt(max(q,0.)); float x=(-b-q)/a,y=(-b+q)/a,lo=min(x,y),hi=max(x,y); if(a<0.){t0=max(0.,lo);t1=min(L,hi);if(co+rd_*(lo+hi)*.5<0.)continue;}else if(rd_>0.)t0=max(0.,hi);else t1=min(L,lo); }
    float bb=dot(C,rd),cc=dot(C,C)-uSA[i].z*uSA[i].z,dd=bb*bb-cc; if(dd<=0.)continue; dd=sqrt(dd); t0=max(t0,-bb-dd); t1=min(t1,-bb+dd); if(t1<=t0)continue; float dt=(t1-t0)/float(uSt); vec3 S=vec3(0.);
    for(int k=0;k<uSt;k++){ vec3 P=uEye+rd*(t0+dt*(float(k)+j0)),l=P-uSP[i].xyz; float d=length(l),kk=smoothstep(uSA[i].y,uSA[i].x,dot(l/d,D)); if(kk<=0.)continue; vec4 s=uSM[i]*vec4(P,1.); s.xyz=s.xyz/s.w*.5+.5; float lit=s.x<0.||s.y<0.||s.x>1.||s.y>1.?1.:sc(i,s.xyz); S+=kk*pow(max(0.,1.-d/uSA[i].z),1.2)/(1.+d*d*.09)*lit*(.55+.9*textureLod(uNz,P.xz*.21+vec2(uT*.013,P.y*.17-uT*.01),1.).r); }
    float cs=dot(rd,-D); A+=uSC[i].rgb*S*dt*uSA[i].w*(.30+.70*pow(cs*.5+.5,3.)); }
  for(int i=0;i<uLN;i++){ vec3 C=uEye-uLP[i].xyz; float b=dot(C,rd),h=sqrt(max(dot(C,C)-b*b,0.)+.012); A+=uLC[i].rgb*(atan((L+b)/h)-atan(b/h))/h*.16*smoothstep(uLP[i].w,0.,h); }
  o=vec4(A*uDn,uTh>.5?textureLod(uA,v,0.).r:1.); }`;
/* occlusion and air, smoothed over the four by four they were sprinkled in, but never across an edge */
const BLFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX,uD; uniform vec4 uPj; uniform float uTh; out vec4 o;
float zz(vec2 u){vec2 s=vec2(textureSize(uD,0));float d=textureLod(uD,(floor(u*s-.25)+.5)/s,0.).r*2.-1.;return uPj.y/(d+uPj.x);}
void main(){ vec2 s=vec2(textureSize(uX,0)); float z0=zz(v),W=0.; vec4 a=vec4(0.); for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 q=v+vec2(i,j)/s;float w=(abs(i)==2?.5:1.)*(abs(j)==2?.5:1.)*(exp(-abs(zz(q)-z0)/z0*40.)+1e-4);a+=textureLod(uX,q,0.)*w;W+=w;} a/=W; o=uTh>.5?a:vec4(0.,0.,0.,a.r); }`;
const DNFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform vec2 uPx; uniform float uTh; out vec4 o;
vec3 g(vec2 d){vec3 c=min(textureLod(uX,v+d*uPx,0.).rgb,vec3(18.));if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh*.6,uTh*2.4,l)/(1.+l*.06);}return c;}
void main(){ o=vec4((g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.))+(g(vec2(-2.,0.))+g(vec2(2.,0.))+g(vec2(0.,-2.))+g(vec2(0.,2.)))*.5)/10.,1.); }`;
const UPFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform vec2 uPx; uniform float uTh; out vec4 o;
void main(){ vec3 s=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=textureLod(uX,v+vec2(x,y)*uPx,0.).rgb*float((2-abs(x))*(2-abs(y))); o=vec4(s/16.*uTh,1.); }`;
/* focus: a gather over the lens, so things near and far fall soft in story shots */
const LFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX,uD; uniform vec4 uPj; uniform vec3 uF; uniform int uSt; out vec4 o;
float z(vec2 u){float d=textureLod(uD,u,0.).r*2.-1.;return uPj.y/(d+uPj.x);}
float coc(float d){return clamp((1./uF.x-1./d)*uF.y,-1.,1.);}
void main(){ vec2 px=1./vec2(textureSize(uX,0)); float d0=z(v),c0=abs(coc(d0)),R=uF.z; vec3 s=textureLod(uX,v,0.).rgb; float w=1.,a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))*6.28;
  for(int i=0;i<uSt;i++){float t=a+float(i)*2.39996,r=sqrt((float(i)+.5)/float(uSt));vec2 u=v+vec2(cos(t),sin(t))*r*R*px;float d=z(u),c=abs(coc(d));if(d>d0)c=min(c,c0*1.3);float k=smoothstep(r-.12,r+.12,c);vec3 q=min(textureLod(uX,u,0.).rgb,vec3(12.));k*=1.+.35*max(q.r,q.g);s+=q*k;w+=k;}
  o=vec4(s/w,1.); }`;
const CFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX,uB1,uV,uD; uniform vec4 uPj,uG; uniform vec4 uH; uniform vec3 uGa,uGb; uniform float uT,uAO,uVo,uFw; out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float zz(vec2 u){vec2 s=vec2(textureSize(uD,0));float d=textureLod(uD,(floor(u*s-.25)+.5)/s,0.).r*2.-1.;return uPj.y/(d+uPj.x);}
vec4 bl_(vec2 u,float z0){vec2 s=vec2(textureSize(uV,0)),y=u*s-.5,b=floor(y),f=y-b;float W=0.;vec4 a=vec4(0.);
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 q=(b+vec2(i,j)+.5)/s;float w=((i==0?1.-f.x:f.x)+.01)*((j==0?1.-f.y:f.y)+.01)*(exp(-abs(zz(q)-z0)/z0*60.)+1e-5);a+=textureLod(uV,q,0.)*w;W+=w;}
  /* and if none of the four nearest is as far off as it is, look a step further out */
  if(W<.02)for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){vec2 q=(b+vec2(i,j)+.5)/s;float w=exp(-abs(zz(q)-z0)/z0*60.)+1e-5;a+=textureLod(uV,q,0.)*w;W+=w;}return a/W;}
vec4 box(vec2 u){vec2 px=1./vec2(textureSize(uD,0));
  /* a pixel on the rim of something near has the colour of both but the distance of one: give it most of the light behind, as a lens would */
  float d=textureLod(uD,u,0.).r*2.-1.,z0=uPj.y/(d+uPj.x),z1=z0;for(int i=0;i<4;i++){float d1=textureLod(uD,u+px*(i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.)),0.).r*2.-1.;z1=max(z1,uPj.y/(d1+uPj.x));}
  float rim=step(.10,(z1-z0)/z0);vec4 a=bl_(u,rim>.5?z1:z0);if(rim>.5)a.rgb=mix(bl_(u,z0).rgb,a.rgb,.7);
  /* what lies between lies in front of the dark corners too */
  a.a=mix(1.,a.a,exp(-(rim>.5?z1:z0)*uFw));return a;}
void main(){ vec2 u=v,c=u-.5; float e=dot(c,c);
  if(uH.y>0.){u+=vec2(sin(u.y*17.+uT*2.1),cos(u.x*13.+uT*1.7))*.0035*uH.y*smoothstep(.02,.4,e);}
  float ab=(.00015+.006*uH.y+.01*uH.z)*e*4.; vec3 x=vec3(textureLod(uX,u-c*ab,0.).r,textureLod(uX,u,0.).g,textureLod(uX,u+c*ab,0.).b);
  vec4 q_=uVo>.5||uAO>.5?box(u):vec4(0.,0.,0.,1.); if(uAO>.5)x*=mix(1.,q_.a,.9*(1.-.55*smoothstep(.4,3.,max(x.r,x.g)))); x+=q_.rgb;
  x+=textureLod(uB1,u,0.).rgb*uG.y; x*=uG.x; x=aces(x); float l=dot(x,vec3(.3,.59,.11));
  vec3 shade=mix(uGa,uGb,smoothstep(.012,.52,l));
  x=max(vec3(0.),x*shade);
  x=x*(.82+.25*smoothstep(.004,.32,l)) + vec3(.0001,.0004,.0007)*smoothstep(.0,.018,l);
  l=dot(x,vec3(.28,.61,.11)); x=mix(vec3(l),x,uG.z*(1.-uH.x*.75));
  x*=1.-smoothstep(.12,.62,e)*uG.w; 
  float inf=uH.y*smoothstep(.1,.48,e+.04*sin(uT*1.6)); x=mix(x,x*vec3(1.05,.42,.36)+vec3(.05,.004,.0),inf*.75);
  /* hurt: it comes in from the edges, dark and wet, the way it runs into an eye. The middle stays clear: you still have to see what did it */
  if(uH.z>.004){float n=n2(u*vec2(6.,4.)+2.3)*.55+n2(u*vec2(17.,11.)+7.1)*.30+n2(u*vec2(49.,33.))*.15,k=sqrt(e)*1.414+(n-.5)*.46,a=1.06-.66*uH.z,b=smoothstep(a,a+.30,k),w=smoothstep(a-.03,a+.06,k)*(1.-smoothstep(a+.06,a+.24,k));
    x=mix(x,x*vec3(.30,.045,.035)+vec3(.085,.005,.003)*(.35+.9*n),b*.94);x+=vec3(.10,.008,.004)*w*(.3+l)*uH.z;x=mix(x,vec3(l)*vec3(1.05,.93,.90),.30*uH.z);}
  x=max(vec3(0.),x*uH.w); o=vec4(pow(x,vec3(1./2.2)),l); }`;
const FFRAG = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D uX; uniform vec2 uPx; uniform float uT,uGr,uShp; out vec4 o;
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){ vec3 m=texture(uX,v).rgb,A=texture(uX,v+vec2(-1,-1)*uPx).rgb,B=texture(uX,v+vec2(1,-1)*uPx).rgb,C=texture(uX,v+vec2(-1,1)*uPx).rgb,D=texture(uX,v+vec2(1,1)*uPx).rgb;float nw=L(A),ne=L(B),sw=L(C),se=L(D),mm=L(m);
  float lo=min(mm,min(min(nw,ne),min(sw,se))),hi=max(mm,max(max(nw,ne),max(sw,se))); vec3 c=m;
  if(hi-lo>max(.045,hi*.12)){vec2 d=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float r=max((nw+ne+sw+se)*.03,.008);d=clamp(d/(min(abs(d.x),abs(d.y))+r),-8.,8.)*uPx;
    vec3 a=.5*(texture(uX,v+d*(1./3.-.5)).rgb+texture(uX,v+d*(2./3.-.5)).rgb),b=a*.5+.25*(texture(uX,v-d*.5).rgb+texture(uX,v+d*.5).rgb);float lb=L(b);c=(lb<lo||lb>hi)?a:b;}
  else{vec3 s=m+(m-(A+B+C+D)*.25)*uShp;c=clamp(s,min(min(A,B),min(C,D))-.02,max(max(A,B),max(C,D))+.02);}
  float g=fract(sin(dot(gl_FragCoord.xy+fract(uT*7.)*91.,vec2(12.9898,78.233)))*43758.5453)-.5,g2=fract(sin(dot(floor(gl_FragCoord.xy*.5)+fract(uT*5.)*37.,vec2(39.346,11.135)))*43758.5453)-.5; c+=(g*.7+g2*.5)*uGr*(1.-.55*L(c))+g/255.; o=vec4(c,1.); }`;

/* ---------- what a machine can afford ----------
   The ladder: every rung is a complete picture, a little dearer than the one under it. Each picture setting says which rungs it may stand on;
   how long the graphics chip takes over a picture says which of them it does stand on. px: dots painted, in millions; sh: a lamp's shadow,
   dots a side; b f t: looks for what is in the way, first looks, all looks; vol: steps through lit air; refl: how big the picture in a wet
   floor is; ao: dark corners; ms: samples to a dot; dof: looks through the lens; lite: the plain program for everything                    */
const RUNGS = [
  { px: .23, sh: 512, b: 0, f: 3, t: 3, vol: 0, refl: 0, ao: 0, ms: 0, dof: 0, lite: 1 },
  { px: .23, sh: 512, b: 0, f: 3, t: 3, vol: 0, refl: 0, ao: 0, ms: 0, dof: 0 },
  { px: .36, sh: 768, b: 0, f: 4, t: 4, vol: 0, refl: 0, ao: 0, ms: 0, dof: 0 },
  { px: .54, sh: 1024, b: 0, f: 4, t: 4, vol: 0, refl: .3, ao: 0, ms: 0, dof: 10 },
  { px: .78, sh: 1024, b: 4, f: 4, t: 8, vol: 5, refl: .3, ao: 1, ms: 0, dof: 12 },
  { px: 1.1, sh: 1024, b: 4, f: 4, t: 8, vol: 6, refl: .35, ao: 1, ms: 0, dof: 14 },
  { px: 1.5, sh: 1536, b: 6, f: 6, t: 12, vol: 7, refl: .4, ao: 1, ms: 0, dof: 16 },
  { px: 2.1, sh: 1536, b: 6, f: 6, t: 18, vol: 8, refl: .45, ao: 1, ms: 0, dof: 20 },
  { px: 2.1, sh: 2048, b: 8, f: 8, t: 24, vol: 10, refl: .5, ao: 1, ms: 4, dof: 24 },
  { px: 3.7, sh: 2048, b: 8, f: 8, t: 24, vol: 12, refl: .5, ao: 1, ms: 4, dof: 30 },
  { px: 8.3, sh: 2730, b: 12, f: 14, t: 56, vol: 16, refl: .7, ao: 1, ms: 4, dof: 30 }
];
/* the picture settings: the lowest, first and highest rung; tex: the biggest picture of a person; an: looks along a slant; env: the room's picture of itself */
const LEVELS = [
  { lo: 0, at: 3, hi: 3, tex: 1024, an: 2, env: 32 },
  { lo: 0, at: 5, hi: 7, tex: 1024, an: 4, env: 64 },
  { lo: 1, at: 8, hi: 9, tex: 2048, an: 8, env: 128 },
  { lo: 1, at: 10, hi: 10, tex: 4096, an: 8, env: 256 }
];
/* materials with holes in them, and those that let light through */
const HOLED = new Set([17, 19, 20, 33, 36, 39, 40, 41, 43, 45]), CLEAR_ = new Set([21, 22, 23, 13]), WAVES = 14;
/* numbers at half the length: eleven bits is plenty for a colour */
const HALF_ = (() => { const f = new Float32Array(1), u = new Uint32Array(f.buffer), b = new Uint16Array(512), s = new Uint8Array(512); for (let i = 0; i < 256; i++) { const e = i - 127; if (e < -24) { b[i] = 0; b[i | 256] = 0x8000; s[i] = s[i | 256] = 24; } else if (e < -14) { b[i] = 0x400 >> -e - 14; b[i | 256] = b[i] | 0x8000; s[i] = s[i | 256] = -e - 1; } else if (e <= 15) { b[i] = e + 15 << 10; b[i | 256] = b[i] | 0x8000; s[i] = s[i | 256] = 13; } else { b[i] = 0x7bff; b[i | 256] = 0xfbff; s[i] = s[i | 256] = 24; } } return v => { f[0] = v; const x = u[0], i = x >>> 23; return b[i] + ((x & 0x7fffff) >> s[i]); }; })();
/* the same surface with fewer corners: every corner goes to the first one found in its little cube of side g */
const coarse_ = (v, I, o, n, g, out) => { const mp = new Map(), rep = i => { const a = i * VS, k = ((Math.round(v[a] / g) & 1023) * 1024 + (Math.round(v[a + 1] / g) & 1023)) * 1024 + (Math.round(v[a + 2] / g) & 1023); let r = mp.get(k); if (r === undefined) mp.set(k, r = i); return r; }; for (let i = o; i < o + n; i += 3) { const a = rep(I[i]), b = rep(I[i + 1]), c = rep(I[i + 2]); if (a !== b && b !== c && a !== c) out.push(a, b, c); } };
/* nothing at all can be drawn without these, so they come first, and they are all short */
const ESSENTIAL = ['lite', 'depth', 'dcut', 'part', 'pDn', 'pUp', 'pC', 'pF', 'pNz'];
const R3 = {
  gl: null, sized: 0, level: 1, rung: 5, L: { ...LEVELS[1], ...RUNGS[5] }, w: 0, h: 0, stats: { tris: 0, draws: 0 }, lost: 0, gen: 0, need_: [],
  init(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__shot });
    if (!gl) return false;
    for (const k in this) if (this.own_ && !this.own_.has(k)) delete this[k]; /* a second start, after the chip has dropped everything: nothing made for the first one is any good */
    if (!this.own_) this.own_ = new Set(Object.keys(this).concat('own_')); this.gl = gl; this.cv = cv; this.gen++; this.w = this.h = 0;
    this.hdr = gl.getExtension('EXT_color_buffer_float') ? 2 : gl.getExtension('EXT_color_buffer_half_float') ? 1 : 0; gl.getExtension('OES_texture_float_linear'); const ms = this.hdr && gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES) || []; this.maxMS = Math.max(0, ...ms);
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); this.maxAn = this.aniso ? gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1; this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.clock = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const di = gl.getExtension('WEBGL_debug_renderer_info'); this.who = String(di ? gl.getParameter(di.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || ''); const slow = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(this.who); this.soft = slow && !window.__shot ? 1 : 0;
    /* drawn without a graphics chip, asking for this makes it prepare every variant of everything first */
    this.par = slow ? null : gl.getExtension('KHR_parallel_shader_compile'); this.mats = {}; this.todo = [];
    this.hurry = window.__shot ? 1 : 0; this.baked = 0; for (const k of ESSENTIAL) this[k] = this.start(k); gl.flush();
    /* then, in the order they will be looked at: the people on the next screen, the passes over the finished picture, what rooms are made of, and everything else */
    this.line = ['pB', 'pAO', 'pV', 'pL', 32, 31, 34, 33, 35, 36, 39, 40, 'pM2', ...Array.from({ length: STUFF.n }, (_, i) => 's' + i), 16, 4, 8, 3, 9, 5, 26, 2, 27, 1, 20, 30, 0, 23, 22, 21, 38, 41, 37, 11, 12, 15, 19, 28, 18, 17, 10, 14, 7, 24, 29, 25, 6, 13, 42, 43, 44, 45, 46, 47, 48]; this.all = this.line.length; return true;
  },
  /* ---- programs ----
     One to a material, so that none of them is long. They are made side by side where the browser can do that, and nobody asks how one went until it is done: asking is what makes a page stand still.
     Until a material's own program is here the plain one stands in */
  prog(v, f, o) {
    const gl = this.gl, p = gl.createProgram(), P = { p, u: null, t: performance.now(), s: [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); return o; }), ...o }; gl.linkProgram(p); this.todo.push(P); return P;
  },
  start(k) {
    if (typeof k === 'number') return this.mats[k] || (this.mats[k] = this.prog(VERT(k), FRAG(k), { m: k })); if (k[0] === 's') return this.prog(QVERT, MFRAG(+k.slice(1)), { bake: +k.slice(1) });
    const S = { lite: [VLITE, FLITE], depth: [DVERT(0), DFRAG(0)], dcut: [DVERT(1), DFRAG(1)], part: [PVERT, PFRAG], pDn: [QVERT, DNFRAG], pUp: [QVERT, UPFRAG], pC: [QVERT, CFRAG], pF: [QVERT, FFRAG], pNz: [QVERT, NFRAG], pM2: [QVERT, M2FRAG], pAO: [QVERT, AOFRAG], pB: [QVERT, BLFRAG], pV: [QVERT, VFRAG], pL: [QVERT, LFRAG] }[k]; return this[k] || (this[k] = this.prog(...S));
  },
  /* where the browser cannot say, a second and a half is taken for an answer */
  done(P) { return !!P.u || this.hurry || this.gl.isContextLost() || (this.par ? !!this.gl.getProgramParameter(P.p, this.par.COMPLETION_STATUS_KHR) : performance.now() - P.t > 1500); },
  link(P) {
    if (P.u) return P; const gl = this.gl, p = P.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('shaders: ' + P.s.map(o => gl.getShaderInfoLog(o)).join(' ') + gl.getProgramInfoLog(p));
    const u = P.u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); if (a && !/^(Frame|Bones)\b/.test(a.name)) { const q = gl.getUniformLocation(p, a.name); if (q) u[a.name.replace('[0]', '')] = q; } }
    for (const [k, i] of [['Frame', 0], ['Bones', 1]]) { const b = gl.getUniformBlockIndex(p, k); if (b !== gl.INVALID_INDEX && b !== null) gl.uniformBlockBinding(p, b, i); }
    /* every texture has its own unit, everywhere */
    gl.useProgram(p); const T = { uS0: 0, uD0: 1, uNz: 6, uAt: 7, uRf: 8, uSk: 9, uEn: 10, uX: 11, uD: 12, uHa: 11, uHn: 12, uA: 13, uB1: 14, uV: 15, uMt: 13, uDetail: 14 }; for (const k in T) if (u[k]) gl.uniform1i(u[k], T[k]);
    for (const s of P.s) { gl.detachShader(p, s); gl.deleteShader(s); } P.s = null; return P;
  },
  /* the program for a material, or nothing if it is not here yet. What a room is made of has to be baked before it can be used */
  mat(p) { if (this.L.lite) return null; const M = this.mats[p]; if (M && M.u) return this.baked || p > 30 ? M : null; if (this.hurry) { if (!this.baked) this.rest(); return this.link(this.start(p)); } if (!M) { const i = this.line.indexOf(p); if (i > 0) this.line.splice(i, 1); if (i) this.line.unshift(p); } return null; },
  /* a little at a time: what is done is joined up and tried once, and the next is started. How many are still to come */
  tend(ms = 5) {
    const gl = this.gl, t = performance.now(), W = this.todo, over = () => performance.now() - t > ms; if (gl.isContextLost()) return 1;
    for (let i = 0; i < W.length && !over();) { const P = W[i]; if (!this.done(P)) { i++; continue; } if (P.bake !== undefined && !(this.pM2 && this.pM2.u)) { i++; continue; } W.splice(i, 1); if (P.u) continue; this.link(P); if (P.bake !== undefined) this.bake(P); else if (P.m !== undefined) this.rub(P); }
    while (this.line.length && W.length < (this.par ? 12 : 3) && !over()) this.start(this.line.shift()); return this.left();
  },
  left() { return this.todo.length + this.line.length; },
  /* all of it, now */
  rest() { const h = this.hurry; this.hurry = 1; this.line = this.line.filter(k => typeof k !== 'string' || (this.start(k), 0)); for (const P of this.todo.filter(P => P.m === undefined)) { this.link(P); if (P.bake !== undefined) { this.link(this.pM2); this.bake(P); } } this.todo = this.todo.filter(P => !P.u); this.hurry = h; },
  /* a program's first picture is the slow one, because the driver does its own half of the work then. So the first is three dots in a corner, before anybody is looking */
  rub(P) {
    if (!this.tS) return; const gl = this.gl; if (!this.dots) { const b = new MB(), v = new Float32Array(3 * VS); [[-1, -1], [3, -1], [-1, 3]].forEach(([x, y], i) => v.set([x, y, 0, 0, 0, 1, .5, .5, .5, 0, 0, .5, 0, 1, 0, 0, 1, 0, 0], i * VS)); this.dots = [0, 1].map(k => { if (k) for (let i = 0; i < 3; i++) v[i * VS + 14] = 1; return this.mesh({ n: 3, v, i: [0, 1, 2] }); }); }
    const M = this.dots[P.m > 30 && P.m !== 40 ? 1 : 0], it = { mesh: M, m: this.ID, bones: M.sk ? this.b1_ || (this.b1_ = new Float32Array(512)) : null }; gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); this.hands(); this.tex(8, this.noise); this.tex(11, this.noise); this.tex(12, this.noise); this.F('uVP', this.ID); this.send(); gl.bindFramebuffer(gl.FRAMEBUFFER, (this.tM || this.tS).f); gl.viewport(0, 0, 2, 2); gl.useProgram(P.p); this.place(P.u, it, M); this.dress(P.u, it, 0); gl.bindVertexArray(M.vao); gl.drawElements(gl.TRIANGLES, 3, M.it, 0); gl.bindVertexArray(null); gl.bindSampler(1, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
  },
  ready(...ps) { return ps.every(P => P && P.u); },
  /* for the settings page: who is drawing this, how finely, and how fast */
  says() { if (!this.gl) return ''; const n = this.who.replace(/^ANGLE \([^,]*, /, '').replace(/ ?(\(0x[0-9a-f]+\))? ?(Direct3D|OpenGL|Vulkan|Metal).*$/i, '').replace(/^ANGLE Metal Renderer: /, '') || 'this machine', f = this.ease && this.ease.iv ? Math.round(1000 / this.ease.iv) : 0; return `Drawn by ${this.soft ? 'the browser itself, without a graphics chip,' : n} at ${this.w} by ${this.h}${f ? `, ${f} times a second` : ''}.`; },
  compiled() { return this.gl.isContextLost() || ESSENTIAL.every(k => this.done(this[k])); },
  finish() {
    const gl = this.gl; for (const k of ESSENTIAL) this.link(this[k]); this.todo = this.todo.filter(P => !P.u);
    gl.vertexAttribI4ui(4, 0, 0, 0, 0); gl.vertexAttrib4f(6, 1, 0, 0, 0); gl.vertexAttrib2f(5, 0, 0);
    this.fr = new Float32Array(256); this.fb = Array.from({ length: 24 }, () => { const b = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, b); gl.bufferData(gl.UNIFORM_BUFFER, 1024, gl.DYNAMIC_DRAW); return b; }); this.fi = 0;
    this.bn = new Float32Array(512 * 96); this.bb = [0, 1, 2].map(() => { const b = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, b); gl.bufferData(gl.UNIFORM_BUFFER, this.bn.byteLength, gl.DYNAMIC_DRAW); return b; }); this.bi = 0; this.slot = new Map(); this.boneUp([]);
    this.empty = gl.createVertexArray(); this.noise = this.makeNoise(); this.raw = gl.createSampler(); gl.samplerParameteri(this.raw, gl.TEXTURE_COMPARE_MODE, gl.NONE); gl.samplerParameteri(this.raw, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(this.raw, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.samplerParameteri(this.raw, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(this.raw, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.pbuf = gl.createBuffer(); this.pvao = gl.createVertexArray(); gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf);
    this.pdata = new Float32Array(12 * 3000); gl.bufferData(gl.ARRAY_BUFFER, this.pdata.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null); this.send(); this.oven(); if (this.hurry) this.rest();
  },
  /* ---- which rung ---- */
  set(o) {
    const V = LEVELS[o.level]; this.level = o.level; this.lo = o.lo ?? V.lo; this.hi = o.hi ?? V.hi; this.easy = 0; this.ease = { bad: 0, good: 0, n: 0, t: 0, wait: 4, was: 0 }; this.go(clamp(o.at ?? V.at, this.lo, this.hi), 1);
  },
  go(r, force) {
    const gl = this.gl, V = LEVELS[this.level]; if (r === this.rung && !force) return; this.rung = r; const L = this.L = { ...V, ...RUNGS[r] }; this.q = r; if (!gl || gl.isContextLost()) return; if (L.lite && this.soft) { const own = k => k === 'pM2' || /^s\d/.test(k); this.shy = (this.shy || []).concat(this.line.filter(k => !own(k))); this.line = this.line.filter(own); } else if (this.shy) { this.line.push(...this.shy); this.shy = null; } L.ms = Math.min(L.ms, this.maxMS); L.sh = Math.min(L.sh, Math.floor(this.maxTex / 3)); if (L.tex < 2048 && r > 7) L.tex = 2048;
    if (!this.sh || this.sh.n !== L.sh) { if (this.sh) { gl.deleteTexture(this.sh.t); gl.deleteFramebuffer(this.sh.f); } this.sh = this.shadowTex(L.sh); } if (!this.env || this.env.n !== L.env) { for (const E of [this.env, this.env2]) if (E) { gl.deleteTexture(E.t); gl.deleteTexture(E.d); E.f.forEach(f => gl.deleteFramebuffer(f)); } this.env = this.cube(L.env); this.env2 = this.cube(L.env); this.ek = ''; } this.resize(1);
  },
  /* how long the last pictures took, and whether that is too long. ms: from one picture to the next. Down at once, up only when it has been easy for a while, and never straight back to where it was too much */
  beat(ms, own, cut) {
    const E = this.ease; if (!E || this.gl.isContextLost()) return; this.time_(); const g = this.gms; E.t += ms / 1000; if (ms > 250) { E.bad = E.good = 0; return; } /* a page that was asleep */ E.iv = E.iv ? lerp(E.iv, ms, .07) : ms; E.ow = E.ow ? lerp(E.ow, own, .07) : own; if (E.t < (E.hold || 1.5)) return;
    const late = g ? g > 15.5 && E.iv > 19.5 : E.iv > 23 && E.ow < E.iv * .7, easy = g ? g < 9.5 && E.iv < 19 : E.iv < 17.6;
    E.bad = late ? E.bad + ms / 1000 : Math.max(0, E.bad - ms / 500); E.good = easy ? E.good + ms / 1000 : 0; if (E.back) { E.back -= ms / 1000; if (E.back <= 0) E.back = 0; }
    if (E.bad > .7 && this.rung > this.lo) { const k = g ? g / 15 : E.iv / 17; if (!g && E.was && E.iv > E.was * .94 && E.n > 2) { E.wait = 60; E.bad = 0; E.n = 0; return; } /* three rungs down and no quicker: it was never the picture */ E.was = E.iv; E.n++; if (E.back) { E.wait = Math.min(120, E.wait * 2.5); E.top = this.rung - 1; } this.step_(-(k > 3.4 ? 3 : k > 1.9 ? 2 : 1)); }
    else if (E.good > E.wait && this.rung < this.hi && (cut || g && E.good > E.wait * 2.5 || this.rung < 3)) { if (E.top !== undefined && this.rung >= E.top && E.good < 45) return; E.back = 6; E.n = 0; E.was = 0; this.step_(1); }
  },
  step_(d) { const E = this.ease, r0 = this.rung; let r = clamp(r0 + d, this.lo, this.hi); this.go(r); Object.assign(E, { bad: 0, good: 0, t: 0, hold: 1.2, iv: 0 }); this.gms = 0; if (r !== r0 && this.onRung) this.onRung(r); },
  /* the chip's own stopwatch, where the browser lets us read it */
  time_() { const gl = this.gl, X = this.clock, Q = this.tq; if (!X || !Q) return; while (Q.length && gl.getQueryParameter(Q[0], gl.QUERY_RESULT_AVAILABLE)) { const q = Q.shift(), v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); if (!gl.getParameter(X.GPU_DISJOINT_EXT) && v > 0 && v < 2000) this.gms = this.gms ? lerp(this.gms, v, .10) : v; } },
  tex(n, t, cube) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(cube ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, t); },
  slant(T, n) { if (this.aniso && !this.soft) this.gl.texParameterf(T, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.max(1, Math.min(n, this.maxAn))); },
  makeNoise() {
    const gl = this.gl, N = this.soft ? 512 : 1024, t = gl.createTexture(), f = gl.createFramebuffer(), p = this.pNz; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.useProgram(p.p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, N, N); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.slant(gl.TEXTURE_2D, 4); return t;
  },
  setAtlas(canvas, slot = 'atlas', most) {
    const gl = this.gl, t = this[slot] || (this[slot] = gl.createTexture()), mx = Math.min(this.maxTex, most || 1e9); if (canvas.height > mx) { const c = document.createElement('canvas'), k = mx / canvas.height; c.width = Math.round(canvas.width * k); c.height = mx; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, c.width, c.height); canvas = c; } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.slant(gl.TEXTURE_2D, 8);
  },
  shadowTex(n) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n * 3, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, n };
  },
  cube(n) {
    const gl = this.gl, t = gl.createTexture(), d = gl.createTexture(), C = { n, t, d, f: [] }; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t); const lv = Math.log2(n) + 1; gl.texStorage2D(gl.TEXTURE_CUBE_MAP, lv, this.hdr ? gl.RGBA16F : gl.RGBA8, n, n); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, d); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); for (let i = 0; i < 6; i++) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, t, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, d, 0); C.f.push(f); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); return C;
  },
  /* hdr: 1 with room for a see-through number, 2 without (half the size) */
  target(w, h, hdr, depth, ms) {
    const gl = this.gl, T = { w, h, f: gl.createFramebuffer() }, [fi, ff, ft] = hdr && this.hdr ? hdr > 1 && this.hdr > 1 ? [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]; gl.activeTexture(gl.TEXTURE0);
    if (ms) { gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); for (const [k, fmt, at] of [['rc', fi, gl.COLOR_ATTACHMENT0], ['rd', gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { T[k] = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T[k]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, T[k]); } return T; }
    T.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.t); gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, ff, ft, null);
    const cl = f => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); }; cl(gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t, 0);
    if (depth) { T.d = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.d); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); cl(gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.d, 0); }
    return T;
  },
  free(T) { if (!T) return; const gl = this.gl; if (T.t) gl.deleteTexture(T.t); if (T.d) gl.deleteTexture(T.d); if (T.rc) { gl.deleteRenderbuffer(T.rc); gl.deleteRenderbuffer(T.rd); } gl.deleteFramebuffer(T.f); },
  resize(force) {
    if (!force && this.w && this.sized-- > 0) return; this.sized = 15; const cw = this.cv.clientWidth || innerWidth, ch = this.cv.clientHeight || innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 3), L = this.L, px = L.px * 1e6; if (!force && cw === this.cw && ch === this.ch && dpr === this.dp) return;
    let W = Math.max(1, Math.round(cw * dpr)), H = Math.max(1, Math.round(ch * dpr)); this.cw = cw; this.ch = ch; this.dp = dpr;
    /* the page's own picture is never much bigger than what is painted into it */
    const cap = Math.min(1, Math.sqrt(Math.max(px * 2.3, 9e5) / (W * H)), this.maxTex / Math.max(W, H)); W = Math.round(W * cap); H = Math.round(H * cap); const k = Math.min(1, Math.sqrt(px / (W * H))), w = Math.max(64, Math.round(W * k / 4) * 4), h = Math.max(64, Math.round(H * k / 4) * 4);
    if (!force && w === this.w && h === this.h && this.cv.width === W && this.cv.height === H) return; if (this.cv.width !== W) this.cv.width = W; if (this.cv.height !== H) this.cv.height = H; this.w = w; this.h = h;
    for (const k of ['tM', 'tS', 'tR', 'tA', 'tV', 'tB', 'tF', 'b0', 'b1', 'b2', 'b3', 'b4', 'tL']) { this.free(this[k]); this[k] = null; }
    const hw = w >> 1, hh = h >> 1, fine = this.level > 1 || L.ms ? 1 : 2, T = (k, ...a) => { this[k] = this.target(...a); }; T('tS', w, h, fine, 1); if (L.ms) T('tM', w, h, fine, 1, L.ms); if (L.refl) T('tR', Math.round(w * L.refl), Math.round(h * L.refl), 2, 1); if (L.ao || L.vol) { T('tA', hw, hh, 0); T('tB', hw, hh, 1); } if (L.vol) T('tV', hw, hh, 1); T('b0', hw, hh, 2); T('b1', Math.max(2, w >> 2), Math.max(2, h >> 2), 2); T('b2', Math.max(2, w >> 3), Math.max(2, h >> 3), 2); T('b3', Math.max(2, w >> 4), Math.max(2, h >> 4), 2); T('b4', Math.max(2, w >> 5), Math.max(2, h >> 5), 2); T('tL', w, h, 0);
  },
  /* ---- things ---- */
  /* corners go up in two parcels: where they are (and which bones move them), which is all a shadow needs, and what they look like. Faces are put in order of what they are made of */
  mesh(mb) {
    if (!mb.n) return null; const gl = this.gl, V = mb.v, n = Math.min(mb.n, V.length / VS | 0), I = mb.i, M = { vao: gl.createVertexArray(), va: gl.createBuffer(), vb: gl.createBuffer(), ib: gl.createBuffer(), lo: [9e9, 9e9, 9e9], hi: [-9e9, -9e9, -9e9], pk: mb.pk, nv: n, gen: this.gen };
    let sk = 0; if (mb.pk) sk = 2; else for (let i = 0; i < n; i++) if (V[i * VS + 14] || V[i * VS + 15]) { sk = 1; break; } M.sk = sk; this.fill_(M, V, n, 1);
    /* which faces, in which of four weights: 0 close to, 1 in the room, 2 across it and in its shadow, 3 far off and in the wet floor */
    const out = [], forms = M.f = [], mid = i => { const p = Math.round(V[i * VS + 10]); return p < 31 && V[i * VS + 13] < .6 ? p + .5 : p; } /* and a half: too thin to cast a shadow */, done = new Map();
    const lay = (L, o, c, tag) => { /* faces o to o+c of list L, sorted by material, holes last */
      const key = tag + o + ',' + c, was = done.get(key); if (was) return was; const B = new Map(); for (let i = o; i < o + c; i += 3) { const p = mid(L[i]); let b = B.get(p); if (!b) B.set(p, b = []); b.push(L[i], L[i + 1], L[i + 2]); }
      const r = [...B.keys()].sort((a, b) => HOLED.has(a | 0) - HOLED.has(b | 0) || a - b).map(p => { const b = B.get(p), q = { p: p | 0, thin: p % 1, o: out.length, n: b.length }; for (let i = 0; i < b.length; i++) out.push(b[i]); return q; }); done.set(key, r); return r; };
    const P_ = mb.parts || [{ o: 0, n: I.length, all: 1 }], far3 = []; for (let f = 0; f < 4; f++) { const F = { runs: [], solid: [], shade: [] }; forms.push(F);
      for (const q of P_) {
        let L = I, o = q.o, c = q.n, tag = 'i'; if (!q.all) { if (f === 1 && q.origN) { o = q.origO; c = q.origN; } if (f > 1 && q.n2 !== undefined) { o = q.o2; c = q.n2; } if (f === 3 && q.g && c > 900) { if (!q.c3) { q.c3 = [far3.length, 0]; coarse_(V, I, o, c, q.g * 2.6, far3); q.c3[1] = far3.length - q.c3[0]; } L = far3; [o, c] = q.c3; tag = 'f'; } } if (!c) continue;
        for (const r of lay(L, o, c, tag)) { const hole = HOLED.has(r.p) || r.p === WAVES || CLEAR_.has(r.p), R = { p: r.p, o: r.o, n: r.n, q: q.all ? null : q, hole }, l = F.runs[F.runs.length - 1]; if (l && r.thin && l.p === R.p && l.q === R.q && l.o + l.n === R.o) l.n += R.n; else F.runs.push(R); const two = q.two ? 1 : 0, add = (L, cut) => { const e = L[L.length - 1]; if (e && e.o + e.n === r.o && e.two === two && !cut && !e.cut) e.n += r.n; else L.push({ o: r.o, n: r.n, two, cut: cut ? q : null }); };
          if (!hole) add(F.solid, 0); if (!r.thin && (q.all ? !CLEAR_.has(r.p) : !q.ns)) add(F.shade, q.cov); }
      } }
    for (const q of P_) delete q.c3; M.n = out.length; M.it = n < 65535 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT; M.is = n < 65535 ? 2 : 4; gl.bindVertexArray(M.vao); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, n < 65535 ? new Uint16Array(out) : new Uint32Array(out), gl.STATIC_DRAW); gl.bindVertexArray(null); return M;
  },
  /* first: make the parcels; after that, only what is in them changes */
  fill_(M, V, n, first) {
    const gl = this.gl, sk = M.sk, sa = sk ? 20 : 12, A = new ArrayBuffer(n * sa), af = new Float32Array(A), ab = new Uint8Array(A), B = new ArrayBuffer(n * 28), bs = new Int16Array(B), bh = new Uint16Array(B), bf = new Float32Array(B), { lo, hi } = M, H = HALF_;
    for (let i = 0, o = 0; i < n; i++, o += VS) {
      const a = i * sa / 4, b = i * 14; for (let k = 0; k < 3; k++) { const q = V[o + k]; af[a + k] = q; if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q; }
      if (sk) { const e = i * 20 + 12; if (sk > 1) { const j = V[o + 14] | 0, w = V[o + 15] | 0, y = V[o + 16] | 0; ab[e] = j & 31; ab[e + 1] = j >> 5 & 31; ab[e + 2] = j >> 10 & 31; ab[e + 3] = j >> 15 & 31; ab[e + 4] = w; ab[e + 5] = w >> 8; ab[e + 6] = y; ab[e + 7] = y >> 8; } else { const w = Math.round(V[o + 16] * 255); ab[e] = V[o + 14] + .5; ab[e + 1] = V[o + 15] + .5; ab[e + 4] = w; ab[e + 5] = 255 - w; } }
      /* which way it faces, folded flat */
      let x = V[o + 3], y = V[o + 4], z = V[o + 5], l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (t < 0 ? -1 : 1); y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1); } bs[b] = Math.round(x * 32767); bs[b + 1] = Math.round(y * 32767);
      for (let k = 0; k < 8; k++) bh[b + 2 + k] = H(V[o + 6 + k]); bf[i * 7 + 5] = V[o + 17]; bf[i * 7 + 6] = V[o + 18];
    }
    gl.bindVertexArray(M.vao); gl.bindBuffer(gl.ARRAY_BUFFER, M.va); if (first) { gl.bufferData(gl.ARRAY_BUFFER, A, first > 1 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, sa, 0); if (sk) { gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, sa, 12); gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, sa, 16); } } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, A);
    gl.bindBuffer(gl.ARRAY_BUFFER, M.vb); if (first) { gl.bufferData(gl.ARRAY_BUFFER, B, first > 1 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); for (const [i, c, t, nm, o] of [[1, 2, gl.SHORT, true, 0], [2, 4, gl.HALF_FLOAT, false, 4], [3, 4, gl.HALF_FLOAT, false, 12], [5, 2, gl.FLOAT, false, 20]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, nm, 28, o); } } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, B); gl.bindVertexArray(null);
  },
  /* the same thing with other corners in it (what has been spilt): n of its indices count */
  refill(M, V, nv, n) { this.fill_(M, V, nv, 0); for (const F of M.f) for (const L of [F.runs, F.solid, F.shade]) for (const r of L) r.n = n; },
  freeMesh(m) { if (!m || !m.vao || m.gen !== this.gen) return; const gl = this.gl; gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.va); gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); m.vao = null; },
  ID: M4.id(),
  /* a relief picture with no relief in it */
  level_() { if (this.flat) return this.flat; const gl = this.gl, t = this.flat = gl.createTexture(); gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 255, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); return t; },
  spotVP(s) { const t = [s.p[0] + s.d[0], s.p[1] + s.d[1], s.p[2] + s.d[2]]; const up = Math.abs(s.d[1]) > .95 ? [0, 0, 1] : [0, 1, 0]; return M4.mul(M4.persp(Math.min(2.7, Math.acos(s.out) * 2 + .06), 1, s.near || .15, s.range), M4.look(s.p, t, up)); },
  /* camera roll, in radians */
  up(sc) { if (!sc.roll) return [0, 1, 0]; const f = sc.eye.map((v, i) => sc.target[i] - v), l = Math.hypot(f[0], f[2]) || 1, s = Math.sin(sc.roll); return [-f[2] / l * s, Math.cos(sc.roll), f[0] / l * s]; },
  /* ---- who is in the picture ----
     every thing gets a ball round it, and anything whose ball is wholly outside is not drawn: for the lens, for the wet floor, for every lamp */
  ball(it) {
    const M = it.mesh, { lo, hi } = M, B = it.bones, m = B || it.m; if (B) { /* whoever it is, whatever they are doing: from the hips out, as far as an arm goes */
      const R = M.br || (M.br = 1.25 * Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => Math.hypot(i & 1 ? hi[0] : lo[0], (i & 2 ? hi[1] : lo[1]) - .95, i & 4 ? hi[2] : lo[2]))) + .12), s = Math.hypot(B[0], B[1], B[2]); return [B[4] * .95 + B[12], B[5] * .95 + B[13], B[6] * .95 + B[14], R * s]; }
    const x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2, z = (lo[2] + hi[2]) / 2, r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2; if (!m) return [x, y, z, r]; const s = Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10])); return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], r * s];
  },
  sides(VP) { const o = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const a = VP[3] + s * VP[i], b = VP[7] + s * VP[4 + i], c = VP[11] + s * VP[8 + i], d = VP[15] + s * VP[12 + i], l = Math.hypot(a, b, c) || 1; o.push([a / l, b / l, c / l, d / l]); } return o; },
  sees(S, b) { for (const s of S) if (s[0] * b[0] + s[1] * b[1] + s[2] * b[2] + s[3] < -b[3]) return 0; return 1; },
  /* bones: everybody's in one parcel, once a picture */
  boneUp(L) {
    const gl = this.gl; this.slot.clear(); let n = 0; for (const it of L) { const B = it.bones; if (!B || this.slot.has(B) || n > 95) continue; this.bn.set(B.length > 512 ? B.subarray(0, 512) : B, n * 512); this.slot.set(B, n++); } this.bi = (this.bi + 1) % 3; gl.bindBuffer(gl.UNIFORM_BUFFER, this.bb[this.bi]); if (n) gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.bn, 0, n * 512); this.bs = -1; this.bone(0);
  },
  bone(n) { if (n === this.bs) return; this.bs = n; const gl = this.gl; gl.bindBufferRange(gl.UNIFORM_BUFFER, 1, this.bb[this.bi], n * 2048, 2048); },
  /* one number or several for this picture; then the lot goes up at once */
  F(k, ...v) { this.fr.set(v.length === 1 && v[0].length ? v[0] : v, FAT[k]); },
  send() { const gl = this.gl, b = this.fb[this.fi = (this.fi + 1) % this.fb.length]; gl.bindBuffer(gl.UNIFORM_BUFFER, b); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.fr); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, b); },
  /* where it stands, and who is in it */
  place(U, it, M) { const gl = this.gl; gl.uniformMatrix4fv(U.uMdl, false, it.m || this.ID); const k = it.bones ? this.slot.get(it.bones) : undefined; gl.uniform1i(U.uSkin, k === undefined ? 0 : 1); if (k !== undefined) this.bone(k); },
  /* only the shape. L: which list of faces (solid, shade) */
  shape(it, F, L, cull) {
    const gl = this.gl, M = it.mesh; let P = null; for (const r of F[L]) { const D = r.cut ? this.dcut : this.depth; if (D !== this.cur) { this.cur = D; gl.useProgram(D.p); gl.uniformMatrix4fv(D.u.uVP, false, this.dvp); P = null; } if (P !== D) { P = D; this.place(D.u, it, M); gl.bindVertexArray(M.vao); } if (r.cut) this.tex(11, People.tx(r.cut.a) || this.noise); if (cull) { if (r.two) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); } gl.drawElements(gl.TRIANGLES, r.n, M.it, r.o * M.is); this.stats.tris += r.n / 3; this.stats.draws++; }
  },
  /* whatever goes with a thing into its material's program */
  dress(U, it, q) {
    const gl = this.gl, I = this.ii || (this.ii = new Float32Array(16)), t = it.tint, y = it.dye; I[0] = t ? t[0] : 0; I[1] = t ? t[1] : 0; I[2] = t ? t[2] : 0; I[3] = it.char ? 1 + (t ? t[3] || 0 : 0) : it.still ? 1 : 0; I[4] = it.grow === undefined ? 1 : it.grow; I[5] = +it.dead || 0; I[6] = it.rime || 0; I[7] = it.char || it.keep ? 1 + (it.fade || 0) : 0; I[8] = y ? y[0] : 0; I[9] = y ? y[1] : 1; I[10] = y ? y[2] : 1; const h = q && q.hc; I[12] = h ? h[0] : 0; I[13] = h ? h[1] : 0; I[14] = h ? h[2] : 0; gl.uniform4fv(U.uI_, I);
  },
  faces(it, r, cull, ms) {
    const gl = this.gl, M = it.mesh, q = r.q; if (q) { this.tex(11, People.tx(q.a) || this.noise); this.tex(12, People.tx(q.b) || this.level_()); } if (cull) { if (q && q.two) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); } const a = q && q.cov && ms; if (a) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(M.vao); gl.drawElements(gl.TRIANGLES, r.n, M.it, r.o * M.is); this.stats.tris += r.n / 3; this.stats.draws++; if (a) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  },
  /* the plain program: one pass over everything, for the wet floor, for the light a room throws back at itself, and for anything whose own program is not ready yet */
  plain(L, form, cull) {
    const gl = this.gl, U = this.lite.u; gl.useProgram(this.lite.p); for (const it of L) { const M = it.mesh, F = M.f[form]; this.place(U, it, M); this.dress(U, it, 0); let e = null; const go = () => { if (e) this.faces(it, e, cull, 0); e = null; }; for (const r of F.runs) { if (CLEAR_.has(r.p)) continue; if (e && e.q === r.q && e.o + e.n === r.o) e.n += r.n; else { go(); e = { q: r.q, o: r.o, n: r.n }; } } go(); }
  },
  /* the proper programs. J: [thing, run] in heaps by material */
  rich(J, cull, ms) {
    const gl = this.gl; for (const [p, L] of J) { const P = this.mat(p), U = (P || this.lite).u; gl.useProgram((P || this.lite).p); let was = null, h = null; for (const [it, r] of L) { if (it !== was) { this.place(U, it, it.mesh); h = null; } if (it !== was || (r.q && r.q.hc) !== h) { this.dress(U, it, r.q); h = r.q && r.q.hc; } was = it; this.faces(it, r, cull, ms); } }
  },
  heap(L, pick) { const J = new Map(); for (const it of L) for (const r of it.mesh.f[it.f_].runs) if (pick(it, r)) { let b = J.get(r.p); if (!b) J.set(r.p, b = []); b.push([it, r]); } return J; },
  /* the lamps */
  lamps(sc, vps, L) {
    const F = this.fr; L = L.slice(0, NLP); F.fill(0, FAT.uLP, FAT.uSP); L.forEach((l, i) => { F.set([l.x, l.y, l.z, l.r], FAT.uLP + i * 4); F.set(l.c, FAT.uLC + i * 4); }); let ns = 0; F.fill(0, FAT.uSP, FAT.uFog);
    for (let i = 0; i < NSPOT; i++) { const s = sc.spots[i]; if (!s || !s.on) continue; ns = i + 1; F.set(vps[i], FAT.uSM + i * 16); F.set(s.p, FAT.uSP + i * 4); F.set(s.d, FAT.uSD + i * 4); F.set(s.c, FAT.uSC + i * 4); F.set([s.in, s.out, s.range, s.air === undefined ? 1 : Math.max(1e-4, s.air)], FAT.uSA + i * 4); /* air: how much of it shows in the air */ F.set([s.near || .15, s.range, .5 / Math.tan(Math.min(2.7, Math.acos(s.out) * 2 + .06) / 2), s.size || (i ? .035 : .10)], FAT.uSB + i * 4); } F[FAT.uN] = L.length; F[FAT.uN + 1] = ns;
  },
  hands() { const gl = this.gl; this.tex(0, this.sh.t); this.tex(1, this.sh.t); gl.bindSampler(1, this.raw); this.tex(6, this.noise); this.tex(7, this.atlas || this.noise); this.tex(9, this.skins || this.noise); this.tex(10, this.env.t, 1); gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.stuff); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D_ARRAY, NightPrint.detail); },
  surface(sc, T) { const L = this.L, F = (k, v) => this.fr.set(v, FAT[k]); F('uAT', sc.ambT); F('uAB', sc.ambB); F('uFog', sc.fog); F('uRim', sc.rim || [0, 0, 0]); F('uPr', sc.probe || [0, 1.4, 0]); F('uQ', [L.f, 0, 1 / L.sh, L.b]); this.fr[FAT.uN + 3] = this.baked ? 1 : 0; F('uWr', sc.wear || [.4, .4, .4, 0]); this.fr[FAT.uT] = T; this.fr[FAT.uN + 2] = L.t; F('uSee', [0, 0, 0, 0]); },
  /* bounced light: the room seen from its middle, twice over so that light can bounce twice */
  CF: [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]],
  /* the whole of it when somebody walks in; a side a picture, behind the scenes, when only a door has moved. st counts the sides done */
  probe(sc, vps) {
    const gl = this.gl, Q = this.pq, room = sc.room || sc.probe.join(); if (this.ek === sc.pk && !Q) return; if (this.ek !== sc.pk && (!Q || Q.k !== sc.pk)) this.pq = { k: sc.pk, st: 0, all: this.er !== room }; const q = this.pq, at = sc.probe, bg = sc.fog, pj = this.pj9 || (this.pj9 = M4.persp(PI / 2, 1, .05, 60)), N = this.L.env;
    const [A, B] = [this.env2, this.env], F = this.fr; this.lamps(sc, vps, sc.still || sc.lights); this.F('uWet', 0, 0, 0, 0); F[FAT.uClip] = 0; this.F('uEye', at); const L = sc.items.filter(it => !it.char && !it.bones && it.mesh && it.mesh.vao).map(it => [it, this.ball(it)]);
    gl.viewport(0, 0, N, N); gl.disable(gl.CULL_FACE); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.depthMask(true);
    do { const pass = q.st / 6 | 0, i = q.st % 6, [d, u] = this.CF[i], vp = M4.mul(pj, M4.look(at, at.map((v, k) => v + d[k]), u)), S = this.sides(vp), T = pass ? B : A; /* the second time round it is lit by the first */ this.tex(10, pass ? A.t : B.t, 1); this.F('uBox', sc.box[0], sc.box[1], sc.box[2], pass ? .9 : 0); this.F('uVP', vp); this.send(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.f[i]); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.plain(L.filter(e => this.sees(S, e[1])).map(e => e[0]), 2, 0); if (i === 5) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.tex(10, T.t, 1); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); } q.st++; } while (q.all && q.st < 12);
    if (q.st >= 12) { this.ek = q.k; this.er = room; this.pq = null; } this.tex(10, this.env.t, 1);
  },
  /* how closely each of them will be looked at: a face across the table, somebody in the room, somebody across it, somebody far off */
  weigh(sc, L) {
    const k = Math.tan((sc.fov || .8) / 2) / .5, up = this.level, near = [1.6, 2.4, 3.4, 4.6][up] || 2.4; for (const it of L) { if (!it.mesh.pk) { it.f_ = it.bones && it.far ? 2 : 0; continue; } const b = it.b_, d = Math.hypot(b[0] - sc.eye[0], b[1] - sc.eye[1], b[2] - sc.eye[2]) * k, w = it.bones.w_ || 0, s = w ? 1.1 : 1; let f = d > 11 ? 3 : d > near * s ? 2 : d > (up > 1 ? 1.15 : .8) || up < 1 ? 1 : 0; if (it.far && f < 2) f = 2; it.f_ = f; it.bones.w_ = f < 2; }
  },
  /* sc: {eye,target,fov,lights,spots[3],ambT,ambB,fog,wet,refl,caustic,items,trans,parts,grade,probe,box,pk...} */
  render(sc) {
    const gl = this.gl; if (gl.isContextLost()) return; this.resize(); if (this.todo.length || this.line.length) this.tend(4); this.stats.tris = this.stats.draws = 0; const T = sc.time % 1000, L = this.L, q1 = v => gl.enable(v), q0 = v => gl.disable(v), F = this.fr; let tq = null; if (this.clock) { const Q = this.tq || (this.tq = []); if (Q.length < 4) { tq = gl.createQuery(); gl.beginQuery(this.clock.TIME_ELAPSED_EXT, tq); } }
    const asp = this.w / this.h, near = .1, far = 120, pj = M4.persp(sc.fov, asp, near, far), vw = M4.look(sc.eye, sc.target, this.up(sc)), VP = M4.mul(pj, vw); sc.VP = VP;
    const all = []; for (const it of sc.items) if (it.mesh && it.mesh.vao) { it.b_ = this.ball(it); all.push(it); } const clear = sc.trans.filter(it => it.mesh && it.mesh.vao && !(it.add === 1 && L.vol)); /* 1: the cone of a lamp, which real light in the air takes the place of. 2: a beam that is always there */ this.boneUp(all.concat(clear)); this.weigh(sc, all); for (const it of clear) { it.b_ = null; it.f_ = 0; }
    q1(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); q0(gl.BLEND); gl.depthMask(true); for (let i = 6; i < 13; i++) if (i !== 10) this.tex(i, this.noise); this.tex(0, null); this.tex(1, null);
    /* the lamps, side by side */
    const vps = []; q0(gl.CULL_FACE); q1(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh.f); gl.viewport(0, 0, L.sh * 3, L.sh); gl.clear(gl.DEPTH_BUFFER_BIT); this.cur = null;
    for (let i = 0; i < NSPOT; i++) {
      const s = sc.spots[i]; if (!s || !s.on) { vps.push(this.ID); continue; } const vp = this.spotVP(s), S = this.sides(vp); vps.push(vp); gl.viewport(i * L.sh, 0, L.sh, L.sh); this.dvp = vp; this.cur = null;
      for (const it of all) if (!it.noShadow && it !== s.skip && !(s.skips && s.skips.includes(it)) && this.sees(S, it.b_)) this.shape(it, it.mesh.f[it.mesh.pk ? it.f_ > 2 || this.rung < 4 ? 3 : 2 : 0], 'shade', 0);
    }
    q0(gl.POLYGON_OFFSET_FILL); this.hands(); this.surface(sc, T); if (sc.probe) this.probe(sc, vps); this.lamps(sc, vps, sc.lights); F.set(sc.box || [1, 1, 1], FAT.uBox); F[FAT.uBox + 3] = sc.probe ? sc.glow || 1 : 0;
    const doR = L.refl && sc.refl, bg = sc.fog, ry = sc.reflY || 0; q1(gl.CULL_FACE);
    if (doR) {
      const mir = M4.id(), t = this.tR; mir[5] = -1; mir[13] = 2 * ry; const mv = M4.mul(VP, mir), S = this.sides(mv); gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, t.w, t.h); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.F('uWet', sc.wet || 0, 0, sc.caustic || 0, 0); this.F('uRes', t.w, t.h); F[FAT.uClip] = 100 + ry; this.F('uEye', sc.eye[0], 2 * ry - sc.eye[1], sc.eye[2]); this.F('uVP', mv); this.send(); gl.cullFace(gl.FRONT); this.plain(all.filter(it => !it.noRefl && !it.hide && it.b_[1] + it.b_[3] > ry && this.sees(S, it.b_)), 3, 1); gl.cullFace(gl.BACK); this.tex(8, t.t);
    }
    /* what is in front, first; then only that is painted */
    const tm = this.tM || this.tS, S = this.sides(VP), seen = all.filter(it => !it.hide && this.sees(S, it.b_)), faded = it => it.fade > .001 || sc.see && !(it.char || it.keep); gl.bindFramebuffer(gl.FRAMEBUFFER, tm.f); gl.viewport(0, 0, this.w, this.h); { const k = sc.out ? 1 : 0; gl.clearColor(bg[0] * k, bg[1] * k, bg[2] * k, 1); } gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.F('uWet', sc.wet || 0, doR ? 10 + ry : 0, sc.caustic || 0, sc.rain ? 1 : 0); this.F('uRes', this.w, this.h); F[FAT.uClip] = 0; this.F('uEye', sc.eye); this.F('uVP', VP); this.F('uSee', ...(sc.see || [0, 0, 0, 0])); const ms = this.tM ? 1 : 0; F[FAT.uQ + 1] = ms; this.send();
    gl.colorMask(false, false, false, false); this.dvp = VP; this.cur = null; for (const it of seen) if (!faded(it)) this.shape(it, it.mesh.f[it.f_], 'solid', 1); gl.colorMask(true, true, true, true);
    gl.depthMask(false); q1(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-.03, -16); /* two programs need not agree to the last digit on where a thing is */ this.rich(this.heap(seen, (it, r) => !r.hole && !faded(it)), 1, ms); q0(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); this.rich(this.heap(seen, (it, r) => r.hole || faded(it)), 1, ms);
    q1(gl.BLEND); gl.depthMask(false); q1(gl.CULL_FACE);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE); this.each(clear.filter(it => !it.add)); gl.blendFunc(gl.ONE, gl.ONE); this.each(clear.filter(it => it.add));
    q0(gl.BLEND); q0(gl.DEPTH_TEST); q0(gl.CULL_FACE); gl.depthMask(true); gl.bindVertexArray(this.empty);
    if (this.tM) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.tM.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.tS.f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
    const pass = (P_, t, f) => { this.link(P_); gl.useProgram(P_.p); gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : this.cv.width, t ? t.h : this.cv.height); f(P_.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const pv = [pj[10], pj[14], 1 / pj[0], 1 / pj[5]], ao = L.ao && this.ready(this.pAO, this.pB), vol = L.vol && this.ready(this.pV, this.pB); this.tex(12, this.tS.d);
    if (ao) pass(this.pAO, this.tA, u => gl.uniform4f(u.uPj, ...pv));
    if (this.tA) this.tex(13, this.tA.t); if (vol) { this.lamps(sc, vps, sc.lights.filter(l => l.h !== 0)); this.send(); pass(this.pV, this.tV, u => { gl.uniformMatrix4fv(u.uIV, false, M4.inv(VP)); gl.uniform1i(u.uSt, L.vol); gl.uniform1f(u.uTh, ao ? 1 : 0); gl.uniform1f(u.uDn, (sc.air === undefined ? .012 + sc.fog[3] * .55 : sc.air) * (window.__air || .44)); }); }
    if (vol || ao) { this.tex(11, vol ? this.tV.t : this.tA.t); pass(this.pB, this.tB, u => { gl.uniform4f(u.uPj, ...pv); gl.uniform1f(u.uTh, vol ? 1 : 0); }); }
    let S_ = this.tS; const lens = sc.dof && L.dof && this.ready(this.pL); if (lens) { if (!this.tF) this.tF = this.target(this.w, this.h, this.level > 1 ? 1 : 2); this.tex(11, this.tS.t); pass(this.pL, this.tF, u => { gl.uniform4f(u.uPj, ...pv); gl.uniform1i(u.uSt, L.dof); gl.uniform3f(u.uF, sc.dof[0], sc.dof[0] * (sc.dof[0] < 1.22 ? .62 : 1.38) * (sc.dof[1] || 1), this.h * .0076); }); S_ = this.tF; }
    /* fire, smoke, sleet and dust go on after the lens has done its work, each soft or sharp by its own distance */
    if (sc.parts && sc.parts.n) {
      const p = this.part, fb = this.fp || (this.fp = gl.createFramebuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, S_.t, 0); gl.viewport(0, 0, this.w, this.h); this.tex(12, this.tS.d); q1(gl.BLEND); gl.useProgram(p.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(p.u.uVP, false, VP); gl.uniform3f(p.u.uR, vw[0], vw[4], vw[8]); gl.uniform3f(p.u.uU, vw[1], vw[5], vw[9]); gl.uniform3fv(p.u.uEye, sc.eye); gl.uniform4f(p.u.uPj, ...pv); gl.uniform3f(p.u.uF, lens ? sc.dof[0] : 0, lens ? sc.dof[0] * (sc.dof[0] < 1.22 ? .62 : 1.38) * (sc.dof[1] || 1) : 0, 0); gl.uniform1f(p.u.uBk, .022 / pj[5]);
      gl.bindVertexArray(this.pvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pdata.subarray(0, sc.parts.n * 12)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, sc.parts.n); q0(gl.BLEND); gl.bindVertexArray(this.empty);
    }
    const dn = (s, t, th) => { this.tex(11, s.t); pass(this.pDn, t, u => { gl.uniform2f(u.uPx, 1 / s.w, 1 / s.h); gl.uniform1f(u.uTh, th); }); }, up = (s, t, k) => { this.tex(11, s.t); q1(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pass(this.pUp, t, u => { gl.uniform2f(u.uPx, 1 / s.w, 1 / s.h); gl.uniform1f(u.uTh, k); }); q0(gl.BLEND); };
    dn(S_, this.b0, .8); dn(this.b0, this.b1, 0); dn(this.b1, this.b2, 0); dn(this.b2, this.b3, 0); dn(this.b3, this.b4, 0); up(this.b4, this.b3, 1.0); up(this.b3, this.b2, .9); up(this.b2, this.b1, .8); up(this.b1, this.b0, .7);
    const g = sc.grade || {}, fx = sc.fx || {}; this.tex(11, S_.t); this.tex(14, this.b0.t); this.tex(15, (this.tB || this.b4).t);
    this.tex(12, this.tS.d); pass(this.pC, this.tL, u => { gl.uniform4f(u.uPj, ...pv); gl.uniform1f(u.uAO, ao ? 1 : 0); gl.uniform1f(u.uVo, vol ? 1 : 0); gl.uniform1f(u.uFw, sc.fog[3] * 1.15); gl.uniform1f(u.uT, T); gl.uniform4f(u.uG, (g.exp || 1) * (sc.gamma || 1), (g.bloom === undefined ? .8 : g.bloom) * .30, g.sat || 1, g.vig === undefined ? .75 : g.vig); gl.uniform4f(u.uH, fx.grey || 0, fx.bloom || 0, fx.hurt || 0, fx.fade === undefined ? 1 : fx.fade); gl.uniform3fv(u.uGa, g.lo || [1, 1, 1]); gl.uniform3fv(u.uGb, g.hi || [1, 1, 1]); });
    this.tex(11, this.tL.t); pass(this.pF, null, u => { gl.uniform2f(u.uPx, 1 / this.w, 1 / this.h); gl.uniform1f(u.uT, T); gl.uniform1f(u.uGr, sc.grain === undefined ? .035 : sc.grain); gl.uniform1f(u.uShp, .59); });
    gl.bindSampler(1, null); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); if (tq) { gl.endQuery(this.clock.TIME_ELAPSED_EXT); this.tq.push(tq); }
  },
  /* glass and the like: in the order they come, each through its own program */
  each(L) { const gl = this.gl; for (const it of L) for (const r of it.mesh.f[0].runs) { const P = this.mat(r.p); if (!P) continue; gl.useProgram(P.p); this.place(P.u, it, it.mesh); this.dress(P.u, it, r.q); this.faces(it, r, 1, 0); } },
  /* every material this thing is made of */
  kinds(M, S = new Set()) { if (M && M.f) for (const r of M.f[0].runs) S.add(r.p); return S; },
  /* a picture of one thing, for the bag */
  thumb(m, n = 224, pose) {
    if (!m || !m.vao) return ''; const gl = this.gl, N = 720, t = this.tT || (this.tT = this.target(N, N, 1, 1)); let lo = m.lo, hi = m.hi; if (pose) { lo = [9, 9, 9]; hi = [-9, -9, -9]; for (let i = 0; i < 8; i++) M4.pt(pose, i & 1 ? m.hi[0] : m.lo[0], i & 2 ? m.hi[1] : m.lo[1], i & 4 ? m.hi[2] : m.lo[2]).slice(0, 3).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); }); }
    const c = lo.map((v, i) => (v + hi[i]) / 2), s = hi.map((v, i) => v - lo[i]), rad = Math.hypot(...s) / 2 || .1, sc = { spots: [], ambT: [.17, .175, .18], ambB: [.075, .06, .05], fog: [0, 0, 0, 0], rim: [0, 0, 0], still: 1 };
    const lights = [[-.9, 1.5, 1.1, 2.5, 2.2, 1.8], [1.5, .35, .9, .50, .62, .80], [.5, .9, -1.5, 2.6, 2.3, 1.9], [-1.6, -.2, .3, .28, .24, .20]].map(q => ({ x: c[0] + q[0] * rad * 1.7, y: c[1] + q[1] * rad * 1.7, z: c[2] + q[2] * rad * 1.7, r: 60, c: q.slice(3) }));
    /* look at the widest face, a little from above; posed things are already turned */
    const wide = pose || s[0] >= s[2] * .92, d = pose ? [0, .10, 1] : [wide ? .20 : .95, .60, wide ? .95 : .20], l = Math.hypot(...d), k = rad * 2.62, eye = c.map((v, i) => v + d[i] / l * k), VP = M4.mul(M4.persp(.80, 1, k * .1, k * 4), M4.look(eye, c, [0, 1, 0]));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true); this.hands(); this.tex(8, this.noise); this.surface(sc, 0); this.lamps(sc, [this.ID, this.ID, this.ID], lights); this.F('uBox', 1, 1, 1, 0); this.F('uWet', 0, 0, 0, 0); this.fr[FAT.uClip] = 0; this.F('uEye', eye); this.F('uVP', VP); this.F('uRes', N, N); this.send();
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.viewport(0, 0, N, N); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const it = { mesh: m, m: pose }; for (const r of m.f[0].runs) { const P = this.mat(r.p) || this.lite; gl.useProgram(P.p); this.place(P.u, it, m); this.dress(P.u, it, r.q); this.faces(it, r, 0, 0); }
    const f = new Float32Array(N * N * 4), hf = this.hdr; if (hf) gl.readPixels(0, 0, N, N, gl.RGBA, gl.FLOAT, f); else { const b = new Uint8Array(N * N * 4); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, b); for (let i = 0; i < b.length; i++) f[i] = b[i] / 255; } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindSampler(1, null); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), D = im.data; let x0 = N, y0 = N, x1 = 0, y1 = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, j = ((N - 1 - y) * N + x) * 4; if (f[i + 3] < .02) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; const Y = N - 1 - y; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; const lu = f[i] * .3 + f[i + 1] * .59 + f[i + 2] * .11; for (let e = 0; e < 3; e++) { const v = Math.max(0, lerp(lu, f[i + e], .80)) * .92; D[j + e] = Math.pow(clamp((v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14), 0, 1), 1 / 2.2) * 255; } D[j + 3] = 255; } g.putImageData(im, 0, 0);
    /* fill the frame, with a soft shadow behind */
    const o = document.createElement('canvas'); o.width = o.height = n; const h = o.getContext('2d'), w = Math.max(x1 - x0, y1 - y0, 40) * 1.12, X = (x0 + x1) / 2 - w / 2, Y = (y0 + y1) / 2 - w / 2; h.imageSmoothingEnabled = true; h.imageSmoothingQuality = 'high'; h.shadowColor = 'rgba(0,0,0,.6)'; h.shadowBlur = n * .035; h.shadowOffsetY = n * .018; const q = n / w; h.drawImage(cv, -X * q, -Y * q, N * q, N * q); return o.toDataURL('image/png');
  }
};
