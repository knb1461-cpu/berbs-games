// What everything looks like up close. Light is added up in real proportions and turned into screen colors at the very end.
import {CROWD_VS} from './crowd.js';

// The same for every material: camera, lamp, surrounding light. 20 blocks of 4 numbers, filled once for each picture.
export const FRAME=`
layout(std140) uniform Frame{
  mat4 VP;          // world to screen
  vec4 Eye;         // camera, time
  vec4 Lamp;        // middle of the lamp, brightness
  vec4 LampB;       // half length, half width, round corners, how even the light is
  vec4 LampC;       // color, exposure
  vec4 Up;          // light from above, strength of reflections
  vec4 Down;        // light from below, 1 while the surroundings are photographed for reflections
  vec4 Fog;         // color, density
  vec4 KeyD;        // direction of the big light of the room, detail level 0 to 2
  vec4 KeyC;        // its color, white flash
  vec4 BoxA;        // the room, for reflections in floors
  vec4 BoxB;
  vec4 Cloth;       // color of the cloth, 1 if the table is there
  vec4 Wave;        // the slate as a trampoline: x, z, strength, time
};
const float HX=1.27,HZ=.635,PI=3.14159265;
`;
const COMMON=FRAME+`
uniform samplerCube uEnv;
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 env(vec3 r,float rough){vec3 c=textureLod(uEnv,r,sqrt(rough)*5.5).rgb;return c*c*8.*Up.w;}
// Light of the lamp on a point. The lamp is long, so three points of it are added up. 1 in the middle of the cloth.
float lampE(vec3 p,vec3 n){
  if(p.y>Lamp.y-.02)return 0.;float e=0.;
  for(int i=-1;i<2;i++){vec3 d=Lamp.xyz+vec3(float(i)*LampB.x*.66,0,0)-p;float q=dot(d,d);e+=max(dot(n,d)+.02,0.)*d.y/(q*q);}
  float a=e*.36,w=smoothstep(2.6,1.2,length(p.xz*vec2(.62,1.)));return mix(a,max(dot(n,normalize(vec3(clamp(p.x,-LampB.x,LampB.x),Lamp.y,Lamp.z)-p)),0.),LampB.w*w)*Lamp.w;
}
// How much of the lamp's glowing underside a mirror ray sees. s: how blurred the mirror is.
float lampSeen(vec3 p,vec3 r,float s){
  float h=Lamp.y-p.y;if(r.y<.02||h<.02)return 0.;float t=h/r.y;vec2 q=abs(p.xz+r.xz*t-Lamp.xz)-LampB.xy+LampB.z;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-LampB.z,w=.012+s*t,a=LampB.x*LampB.y*4.;
  return smoothstep(w,-w,d)*a/(a+w*w*3.)*Lamp.w;
}
// The floor and what stands on it see the lamp only past the table. 0: the table is in the way.
float past(vec3 p,vec3 r){if(p.y>-.3||r.y<.02)return 1.;vec2 b=vec2(1.42,.78),q=abs(p.xz+r.xz*(.04-p.y)/r.y)-b,u=abs(p.xz-r.xz*(p.y+.2)/r.y)-b;return smoothstep(-.04,.04,min(max(q.x,q.y),max(u.x,u.y)));}
vec3 around(vec3 n){return mix(Down.rgb,Up.rgb,n.y*.5+.5)+KeyC.rgb*max(dot(n,KeyD.xyz),0.);}
vec4 done(vec3 c,vec3 p){
  float f=1.-exp(-Fog.a*max(0.,distance(p,Eye.xyz)-1.5));c=mix(c,Fog.rgb,f);
  if(Down.w>.5)return vec4(sqrt(clamp(c/8.,0.,1.)),1);
  c=c*LampC.w;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,vec3(1),KeyC.w);
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;return vec4(c+g/255.,1);
}
vec3 waved(vec3 p){                                                     // the slate, the balls and the rails jump on the trampoline
  if(Wave.z==0.)return p;float d=distance(p.xz,Wave.xy),t=Wave.w-d*.22;if(t<0.)return p;
  return p+vec3(0,Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.),0);
}
`;

// 1 in the light, 0 in the shadow of a big guest. Eight looks around the place make the edge soft.
const SUN=`uniform sampler2DShadow uShadow;uniform mat4 uSun;
float sunlit(vec3 p){
  vec4 k=uSun*vec4(p,1);k.xyz=k.xyz/k.w*.5+.5;vec2 px=2.2/vec2(textureSize(uShadow,0));float s=0.;for(int i=0;i<8;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5);s+=textureLod(uShadow,vec3(k.xy+vec2(cos(a),sin(a))*r*px,k.z-.0012),0.);}
  return mix(1.,s*.125,step(abs(k.x-.5),.495)*step(abs(k.y-.5),.495)*step(k.z,1.)*step(0.,k.z));
}`;

// Rooms, table, props: everything made with mesh.js. BONES: characters. MANY: the same shape several times.
export const kitVS=(o='')=>o+FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aM;layout(location=4)in vec2 aUV;layout(location=5)in vec4 aL;
out vec3 vP,vN,vL;out vec4 vC;out vec2 vUV;flat out vec4 vM;uniform mat4 uModel;uniform float uWaved;uniform vec4 uSway;   // things that bend: how far, the height that stays still, speed, how different neighbors are
#ifdef BONES
uniform mat4 uBone[BONES];
#endif
#ifdef SOFT
layout(location=6)in vec4 aB;uniform mat4 uSkin[SOFT];
#endif
#ifdef COAT
out vec3 vQ;uniform float uFur;
#endif
#ifdef MOUTH
uniform vec4 uMouth;
#endif
#ifdef MANY
layout(location=8)in vec4 iA;layout(location=9)in vec4 iB;layout(location=10)in vec4 iC;layout(location=11)in vec4 iTint;
#endif
#ifdef CROWD
${CROWD_VS}
#endif
void main(){
  mat4 m=uModel;
#ifdef BONES
  m=m*uBone[int(aN.w*127.+.5)];
#endif
#ifdef SOFT
  float w=aB.z/255.;m=m*(uSkin[int(aB.x+.5)]*(1.-w)+uSkin[int(aB.y+.5)]*w);
#endif
#ifdef MANY
  m=m*transpose(mat4(iA,iB,iC,vec4(0,0,0,1)));
#endif
  vec3 at=aP,an=aN.xyz;
#ifdef CROWD
  int code=int(aN.w*127.+.5);person(code%16,iTint.w,Eye.w,at,an);
#endif
#ifdef MOUTH
  // open, wide, smile: every corner knows how far it goes up or down with the lips
  float lw=aN.w*127./63.-1.;at.y+=lw*uMouth.x*.3;at.x*=1.+uMouth.y*.16-uMouth.x*.12;at.y+=uMouth.z*at.x*at.x*.55;at.z+=uMouth.x*.03*(1.-abs(lw));
#endif
#ifdef COAT
  at+=(aN.xyz+vec3(-.7,-.35,0.)*uFur)*uFur*aUV.y*.013;
#endif
  vec4 p=m*vec4(at,1);vP=p.xyz;if(uSway.x!=0.){float h=abs(vP.y-uSway.y),a=Eye.w*uSway.z+(vP.x*1.7+vP.z*2.3)*uSway.w;h=h*h/(1.+h)*uSway.x;vP+=vec3(sin(a)+.35*sin(a*2.3+h*3.),0,.6*cos(a*.83))*h;}
  if(uWaved>0.&&Wave.z!=0.){float d=distance(vP.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)vP.y+=uWaved*Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
  vN=mat3(m)*an;vC=aC;vM=vec4(aM.xy/255.,aM.zw);vUV=aUV;vL=aL.rgb*aL.rgb*4.;
#ifdef CROWD
  vC.rgb=paint(code/16,aC.rgb,iTint.rgb,iTint.w);
#elif defined(MANY)
  vC.rgb*=iTint.rgb;vC.a*=iTint.a;
#endif
#ifdef COAT
  vQ=aP;
#endif
  gl_Position=VP*vec4(vP,1);
}`;
export const kitFS=(o='')=>o+COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;
uniform sampler2DArray uTex;uniform sampler2D uSign;uniform float uGlow[16];uniform float uOwn;uniform vec4 uTint;uniform float uBright;uniform vec4 uFx;uniform vec3 uFxC;
#ifdef SHADOW
${SUN}
#endif
#ifdef COAT
in vec3 vQ;uniform sampler2D uFelt;uniform float uFur;
float dark(float s,float th){float f=abs(fract(s)-.5)*2.,w=clamp(fwidth(s)*1.3,.03,.5);return smoothstep(th+w,th-w,f)*step(.02,th);}
// The stripes of a tiger, from the place on the resting animal. k: how strong they may be here
float stripes(vec3 p,float k){
  float az=abs(p.z),n=textureLod(uFelt,vec2(p.x+p.z*.4,p.y+az*.6)*1.2,3.).g-.5,m=textureLod(uFelt,vec2(p.x-p.z*.3,p.y)*2.9+.37,2.5).g-.5,low=smoothstep(.55,.36,p.y),up=smoothstep(.45,.52,p.y),x=p.x*12.+n*3.+.3*sin(p.y*21.+p.x*7.)-(p.y-.45)*1.3;
  float body=smoothstep(-.6,-.55,p.x)*smoothstep(.45,.37,p.x)*smoothstep(.27,.37,p.y),a=dark(x,(mix(.4,.17,low)-.16*smoothstep(.55,.6,p.y)+m*.5)*body*k),b=dark(x+.5+n,(.24*up+.2*smoothstep(.46,.4,p.y)+m*.5-.02)*body*k);
  float fore=smoothstep(.2,.26,p.x)*smoothstep(.42,.34,p.y),hind=smoothstep(-.2,-.27,p.x)*smoothstep(.44,.34,p.y)*smoothstep(-.6,-.54,p.x);
  float c=dark(p.y*19.+n*2.6+p.x*5.,(.24+m*.7)*fore*k*smoothstep(.05,.12,p.y)),e=dark(p.y*17.+n*3.-p.x*8.,(.36+m*.6)*hind*k*smoothstep(.04,.1,p.y));
  float tail=smoothstep(-.6,-.64,p.x),t=dark(p.x*9.2+n*.6,mix(.36,.62,smoothstep(-.7,-1.4,p.x))*tail),tip=smoothstep(-1.42,-1.44,p.x);
  vec3 q=p-vec3(.585,.602,0.);float head=smoothstep(-.075,-.045,q.x),top=smoothstep(.045,.07,q.y)*smoothstep(.105,.07,q.x),h=dark((q.x*1.1-az*.85)*30.+n*1.4,(.44+m*.5)*head*top*k),r=length(q-vec3(.14,-.01,0.)),g=dark(r*19.+n*1.6,(.42+m*.5)*head*k*smoothstep(.052,.07,az)*smoothstep(.105,.13,r)*smoothstep(.05,.03,q.y));
  float neck=smoothstep(.37,.42,p.x)*smoothstep(.54,.49,p.x)*smoothstep(.42,.48,p.y),w=dark(p.x*15.+n*2.6-az*3.,(.34+m*.6)*neck*k),lip=smoothstep(.0055,.002,abs(q.y+.0565-az*.3))*smoothstep(.09,.12,q.x);
  return clamp(max(max(max(a,b),max(c,e)),max(max(t,tip),max(max(h,g),max(w,lip)))),0.,1.);
}
#endif
// Light that moves over the walls. uFx.x: 1 water, 2 windows of a train at the place uFx.y; uFx.w: how strong
float web(vec2 p,float t){vec2 q=p+.4*vec2(sin(p.y*1.7+t),sin(p.x*1.9-t*.8))+.2*vec2(sin(p.y*4.1-t*1.3),cos(p.x*3.7+t*1.1));return pow(max(0.,1.-.62*abs(sin(q.x*1.9)+sin(q.y*2.1)+sin((q.x-q.y)*1.4+t*.5))),5.);}
vec3 moving(vec3 p,vec3 n){
  if(uFx.x<1.5){vec2 q=vec2(p.x+p.y*.55,p.z+p.y*.8)*uFx.z;float t=Eye.w*uFx.y;return uFxC*uFx.w*(web(q*1.6,t)+.6*web(q*2.7+4.,-t*1.2))*(.45+.55*max(0.,n.y+.4));}
  float x=(p.x-uFx.y)*uFx.z,b=smoothstep(.32,.12,abs(fract(x)-.5));return uFxC*uFx.w*b*exp(-max(0.,p.z+2.9)*.42)*max(0.,.35-n.z*.8)*smoothstep(1.7,.2,abs(p.y-.2));
}
void main(){
  vec3 n=normalize(gl_FrontFacing?vN:-vN),v=normalize(Eye.xyz-vP),a=lin(vC.rgb)*uTint.rgb;float rough=vM.x,metal=vM.y,glow=vC.a*4.*uGlow[int(vM.w+.5)];
  if(vM.z>254.){vec4 s=texture(uSign,vUV);a*=lin(s.rgb);if(s.a<.35)discard;}
  else if(vM.z>.5){vec4 t=texture(uTex,vec3(vUV,vM.z));a*=t.rgb*2.;rough=clamp(rough+(t.a-.5)*.7,.05,1.);}
#ifdef COAT
  if(uFur>0.){vec3 g=vQ*430.,c=floor(g),f=fract(g)-.5;float h=fract(sin(dot(c,vec3(12.9898,78.233,37.719)))*43758.5453);if(vUV.y<.05||h<uFur*1.02||dot(f,f)>.42*(1.15-uFur*.8))discard;a*=.62+.62*uFur;}
  float legs=smoothstep(.36,.3,vQ.y),ha=texture(uFelt,vec2(vQ.x*2.1,(vQ.y*.8+vQ.z)*17.)).g,hb=texture(uFelt,vec2((vQ.x+vQ.z)*17.,vQ.y*2.1)).g,hair=mix(ha,hb,legs),hide=stripes(vQ,vUV.x);a=mix(a,vec3(.013,.01,.009),hide*.96*step(.001,vUV.x));a*=mix(1.,.45+1.1*hair,vUV.y);
#endif
  float lit=1.;
#ifdef SHADOW
  lit=sunlit(vP+n*.012);
#endif
  vec3 l=vL*uBright*mix(.42,1.,lit);if(uOwn>.5)l=around(n)*mix(.7,1.,lit)+LampC.rgb*lampE(vP,n)*mix(.2,1.,lit)*.9;
  if(uFx.x>0.)l+=moving(vP,n);
  vec3 f0=mix(vec3(.04),a,metal),r=reflect(-v,n);float nv=max(dot(n,v),0.);vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
  vec3 r2=r;if(rough<.6){vec3 k=(mix(BoxA.xyz,BoxB.xyz,step(0.,r))-vP)/r;r2=vP+r*max(min(min(k.x,k.y),k.z),0.)-vec3(0,.3,0);}
  float seen=clamp(lum(l)*1.5+.08,.1,1.);vec3 s=env(r2,rough)*seen+LampC.rgb*lampE(vP,n)*metal*(.25+rough*.8)+LampC.rgb*lampSeen(vP,r,rough*rough*.8+.004)*5.*past(vP,r);
#ifdef COAT
  s*=1.-.9*vUV.y;l+=(l*.55+.06)*pow(1.-nv,2.5)*vUV.y;                      // fur catches the light at its edge and does not mirror
#endif
  o=done(a*(1.-metal)*l+F*s+a*glow,vP);o.a=uTint.a;
}`;

// The cloth, on the slate and on the cushions
const clothV=o=>o+FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;out vec3 vP,vN,vQ;uniform mat4 uModel;
#ifdef BONES
uniform mat4 uBone[BONES];
#endif
void main(){mat4 m=uModel;
#ifdef BONES
  m=m*uBone[int(aN.w*127.+.5)];
#endif
  vec4 p=m*vec4(aP,1);vP=p.xyz;vQ=aP;vN=mat3(m)*aN.xyz;
  if(Wave.z!=0.){float d=distance(vP.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)vP.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
  gl_Position=VP*vec4(vP,1);}`;
// FOLD: a cloth that flies through the air, a chain of so many strips
export const FOLD=40,clothVS=clothV(''),foldVS=clothV('#define BONES '+FOLD+'\n');
export const clothFS=COMMON+`
in vec3 vP,vN,vQ;out vec4 o;uniform sampler2D uFelt,uShade;uniform float uWear;   // uShade: the shadows of the balls, seen from above
#ifdef SHADOW
${SUN}
#endif
float dot1(vec2 p,vec2 c,float r){float d=length(p-c),w=fwidth(d);return smoothstep(r+w,r-w,d);}
void main(){
  vec3 n=normalize(vN),v=normalize(Eye.xyz-vP);vec2 q=vQ.xz;float flat1=step(.97,n.y)*step(vQ.y,.004);
  vec3 f=texture(uFelt,q/.022).rgb,g=texture(uFelt,q/1.1).rgb;float weave=mix(1.,f.r/.705,.55)*(.965+.07*g.g);
  float e=lampE(vP,n);
  vec2 d=vec2(HX,HZ)-abs(q);float edge=min(d.x+(1.-step(abs(q.y),HZ-.06))*.4,d.y+(1.-step(abs(q.x),HX-.06))*.4);
  float ao=mix(1.,.62+.38*smoothstep(-.012,.045,edge),flat1);if(vQ.y>.004)ao*=mix(.5,1.,smoothstep(.0,.034,vQ.y+max(0.,n.y)*.03));
#ifdef SHADOW
  float sun=sunlit(vP+n*.006);e*=.16+.84*sun;ao*=.72+.28*sun;
#endif
  vec3 c=Cloth.rgb*weave*(LampC.rgb*e+around(n)*.55)*ao;
  float marks=max(dot1(q,vec2(.635,0),.0062),dot1(q,vec2(-.635,0),.0045)*.7)*flat1,line=smoothstep(.0016,.0004,abs(q.x+.635))*flat1*.13;
  c=mix(c,c*.32,marks);c+=c*line;c*=1.+uWear*.09*(texture(uFelt,q*.37+.2).g-.5)*flat1;
  float nv=max(dot(n,v),0.);c+=Cloth.rgb*e*.22*pow(1.-nv,3.);
  o=done(c,vP);o.rgb*=mix(1.,texture(uShade,q/vec2(2.6,1.3)+.5).r,step(vQ.y,.004));
}`;
// The sheet for uShade. Dark where a ball touches the cloth, soft around it.
export const shadeVS=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aS;out vec2 vU;flat out vec4 vS;void main(){vU=aU;vS=aS;gl_Position=vec4(aP.x/1.3,aP.z/.65,0,1);}`;
export const shadeFS=`in vec2 vU;flat in vec4 vS;out vec4 o;void main(){float q=length(vU)/vS.y,h=vS.w,k=pow(1.+q*q*mix(1.,.5,h),-1.5)*mix(1.,.45,h);o=vec4(vec3(1.-vS.z*k*smoothstep(4.,2.6,q)),1);}`;

// The balls. uSet: which of the eight finishes.
export const ballVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec4 iI;
out vec3 vP,vN,vO;flat out vec4 vI;
vec3 turn(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vO=aP;vN=turn(iQ,aP);vec3 c=iP.xyz;if(Wave.z!=0.&&c.y>-.03){float d=distance(c.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)c.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
  vP=c+vN*iP.w;vI=vec4(iI.xyz,iP.w);gl_Position=VP*vec4(vP,1);}`;
export const ballFS=(o='')=>o+COMMON+`
in vec3 vP,vN,vO;flat in vec4 vI;out vec4 o;
uniform sampler2D uNum;uniform sampler3D uNoise;uniform int uSet;uniform vec3 uPal[16];uniform vec4 uBall[16];uniform float uDots,uPit;uniform vec3 uBare;   // uPit 1: there is a deep hole instead of a table
#ifdef SHADOW
${SUN}
#endif
struct Skin{vec3 a;vec3 glow;float rough,metal,coat,soft,thru;};
float vein(vec3 p,float k){vec4 w=texture(uNoise,p*.55);float a=texture(uNoise,p*.9+w.xyz*.5).x;return pow(1.-abs(a*2.-1.),k);}
Skin skin(int id,vec3 q,vec3 v){
  Skin s;s.rough=.05;s.metal=0.;s.coat=1.;s.soft=0.;s.thru=0.;s.glow=vec3(0);vec3 col=uPal[id],ivory=vec3(.86,.8,.66);
  float w=max(fwidth(q.y),.001)*.75,ink=id==0?0.:id>8?smoothstep(.5+w,.5-w,abs(q.y)):1.;
  float r=length(q.xy),rw=max(fwidth(r),.001)*.75,spot=id==0?0.:smoothstep(.375+rw,.375-rw,r),ring=0.,num=0.;
  vec2 u=vec2(q.x*sign(q.z),-q.y)/.375*.36;num=texture(uNum,(vec2(id&3,id>>2)+.5+clamp(u,-.48,.48))/4.).r;num=smoothstep(.3,.7,num)*spot;
  if(uSet==0){s.a=mix(ivory,col,ink);if(id==0)s.a=vec3(.9,.87,.78);s.a=mix(s.a,ivory,spot);s.a=mix(s.a,vec3(.012),num);}
  else if(uSet==1){                                                     // Sea Glass: frosted, light comes through
    float n=texture(uNoise,q*1.6).z;vec3 g=id==8?vec3(.03,.045,.045):mix(col,vec3(lum(col)),.18)*1.15+.05;s.a=mix(vec3(.66,.76,.72),g,ink)*(.86+.28*n);if(id==0)s.a=vec3(.8,.88,.85)*(.92+.16*n);
    s.rough=.42+.2*n;s.soft=1.;s.coat=.55;s.a=mix(s.a,vec3(.82,.88,.84),spot);s.a=mix(s.a,vec3(.01,.03,.04),num);}
  else if(uSet==2){                                                     // Candy Chrome: color over mirror, with flakes
    float n=texture(uNoise,q*9.).w,f=smoothstep(.62,.8,n);vec3 pearl=vec3(.82,.8,.78);s.a=mix(pearl,col*1.35+.02,ink)*(1.+.5*f);if(id==0)s.a=vec3(.93,.92,.9);if(id==8)s.a=vec3(.035)*(1.+3.*f);
    s.metal=id==0?.25:.82;s.rough=.16;s.a=mix(s.a,vec3(.86,.84,.8),spot);s.metal*=1.-spot;s.a=mix(s.a,vec3(.01),num);}
  else if(uSet==3){                                                     // Black Marble: fine veins under a clear coat
    float a=vein(q*.8+float(id)*.37,14.),b=vein(q*1.7+float(id)*.21,22.);vec3 stone=vec3(.012,.012,.014)+texture(uNoise,q*1.2).y*.012,white=vec3(.76,.74,.7)-a*.42-b*.24;
    vec3 dark=stone+col*(.34+.5*texture(uNoise,q*.8).x)+(col*.9+vec3(.32,.28,.2))*a*.7+col*b*.5;if(id==8)dark=stone+vec3(.75,.58,.3)*a*.8+vec3(.4)*b*.35;
    s.a=mix(white,dark,ink);if(id==0)s.a=vec3(.86,.84,.8)-a*.2;s.rough=.03;s.a=mix(s.a,vec3(.86,.82,.74),spot);s.a=mix(s.a,vec3(.01),num);}
  else if(uSet==4){                                                     // Porcelain Blue: painted by hand
    float an=atan(q.x,q.z),h=q.y,pt=0.;vec3 china=vec3(.88,.9,.92),blue=vec3(.02,.07,.34);float fl=abs(fract(an*8./6.2831853+.5)-.5)*2.;
    float vine=smoothstep(.05,.0,abs(h-.075*sin(an*8.))),leaf=smoothstep(.1,.02,length(vec2((fl-.5)*.42,h-.02)))+smoothstep(.09,.02,length(vec2((1.-fl)*.4,abs(h)-.22)));
    float rim=smoothstep(.02,.008,abs(abs(h)-.56))+smoothstep(.012,.004,abs(abs(h)-.62)),cap=smoothstep(.03,.0,abs(length(q.xz)-.42-.05*cos(an*10.)))*step(.62,abs(h));
    s.a=mix(china,mix(col*.9+.01,china,clamp(vine+leaf*.85,0.,1.)*.62),ink);s.a=mix(s.a,blue,clamp(rim+cap,0.,1.)*(1.-ink)*.9);if(ink>.5&&id<8)s.a=mix(s.a,china,clamp(rim+cap,0.,1.)*.7);
    if(id==0){s.a=mix(vec3(.93,.94,.94),blue,clamp(cap,0.,1.)*.5);}if(id==8)s.a=mix(vec3(.012,.014,.03),vec3(.2,.32,.75),clamp(vine+leaf+rim+cap,0.,1.)*.6);
    s.rough=.04;ring=smoothstep(.375+rw,.375-rw,r)-smoothstep(.335+rw,.335-rw,r);s.a=mix(s.a,china,spot);s.a=mix(s.a,blue,ring*.9);s.a=mix(s.a,vec3(.01,.02,.09),num);}
  else if(uSet==5){                                                     // Neon Circuit: rings under smoked resin
    float n=texture(uNoise,q*.7).x,inn=max(dot(normalize(vN),v),0.);vec3 lit=id==8?vec3(.55,.62,.7):normalize(col+.04)*1.25;
    float y=abs(q.y),e=id>8?abs(y-.42):abs(y-.0),g=exp(-e*e*900.)+.22*exp(-e*22.),an=atan(q.x,q.z)*7./PI,tr=smoothstep(.06,.02,abs(fract(an)-.5)*step(.1,y)*step(y,id>8?.3:.62)+step(y,.1)+step(id>8?.3:.62,y));
    vec3 body=mix(vec3(.36,.38,.42),vec3(.012,.014,.02)+lit*.05,ink);if(id<8&&id>0)body=vec3(.014,.015,.022)+lit*.11*(.6+.8*n);if(id==0)body=vec3(.74,.78,.82);
    s.a=body;s.glow=lit*(g*(id==8?1.1:2.1)+tr*.5)*(id==0?.35:1.)*(.5+.5*inn);if(id==0)s.glow=vec3(.25,.9,.85)*exp(-pow(abs(q.y)-.0,2.)*2600.)*.6;
    s.rough=.04;s.a=mix(s.a,vec3(.015),spot);s.glow=mix(s.glow,vec3(0),spot);s.glow+=vec3(.95,.97,1.)*num*1.15;}
  else if(uSet==6){                                                     // Solar Flare: moving fire
    float t=Eye.w*.035;vec4 n=texture(uNoise,q*.55+vec3(t,-t*.6,t*.4)),m=texture(uNoise,q*1.3+n.xyz*.7-vec3(0,t*1.4,0));float k=smoothstep(.25,.85,m.x*.65+n.z*.5),h=pow(1.-abs(m.y*2.-1.),5.);
    vec3 hot=col*1.5+vec3(.12,.03,.0),fire=mix(col*.16,hot,k)+(hot+vec3(.55,.35,.12))*h*.75,crust=vec3(.52,.47,.42)*(.55+.6*n.y)+vec3(1.,.45,.12)*h*.25;
    if(id==8)fire=vec3(.012)+vec3(1.,.42,.08)*h*.85;s.a=mix(crust,fire*.5,ink);s.glow=fire*ink*(id==8?.9:.62);if(id==0){s.a=vec3(.9,.86,.78);s.glow=vec3(1.,.6,.25)*h*.14;}
    s.rough=.12;s.a=mix(s.a,vec3(.9,.86,.76),spot);s.glow*=1.-spot;s.a=mix(s.a,vec3(.01),num);}
  else if(uSet==8){                                                     // Retro 74: warm, worn, a little yellow
    float n=texture(uNoise,q*1.1).x,k=texture(uNoise,q*6.).z;vec3 cream=vec3(.74,.62,.4);s.a=mix(cream,col*.72+cream*.07,ink)*(.84+.22*n);if(id==0)s.a=cream*(1.02+.14*n);s.rough=.16+.14*k;s.a=mix(s.a,cream*1.06,spot);s.a=mix(s.a,vec3(.05,.03,.02),num);}
  else if(uSet==9){                                                     // Minimalist: a full ball, or a white one with one thin ring
    float y=abs(q.y),line=id>8?smoothstep(.34-w,.34+w,y)*smoothstep(.54+w,.54-w,y):1.;s.a=mix(vec3(.9),col,line);if(id==0)s.a=vec3(.93);s.rough=.3;s.coat=.55;s.a=mix(s.a,id>8?col*.8:id==1?vec3(.02):vec3(.96),num);}
  else if(uSet==10){                                                    // Ice Cream: scoops with sprinkles
    float n=texture(uNoise,q*2.4).x,m=texture(uNoise,q*5.5+.3).y;vec3 van=vec3(.88,.79,.6);s.a=mix(van,id==8?vec3(.09,.035,.018):mix(col,vec3(.95,.86,.78),.3),ink)*(.72+.36*n+.16*m);if(id==0)s.a=van*(.84+.24*n);
    vec3 g=q*9.,c=floor(g),f=fract(g)-.5;float h=fract(sin(dot(c,vec3(12.98,78.23,37.72)))*43758.5);vec3 d=normalize(vec3(h-.5,fract(h*7.)-.5,fract(h*13.)-.5)+.001);float cap=length(f-d*clamp(dot(f,d),-.26,.26));
    s.a=mix(s.a,.5+.5*cos(6.28*(h*5.+vec3(0,.33,.67))),step(.62,h)*smoothstep(.16,.1,cap)*(1.-spot));s.rough=.55;s.coat=.3;s.soft=.8;s.a=mix(s.a,van*1.05,spot);s.a=mix(s.a,vec3(.12,.04,.02),num);}
  else if(uSet==11){                                                    // Metallic: brushed steel under lacquer
    float an=atan(q.x,q.z),b=texture(uNoise,vec3(q.y*7.,an*.18,.2)).z;s.a=mix(vec3(.6,.62,.65),id==8?vec3(.05):col*1.25+.03,ink)*(.72+.5*b);if(id==0)s.a=vec3(.78,.79,.8)*(.82+.3*b);s.metal=.94;s.rough=.24+.12*b;s.a=mix(s.a,vec3(.82),spot);s.metal*=1.-spot*.9;s.a=mix(s.a,vec3(.015),num);}
  else if(uSet==12){                                                    // Crystal Clear: you look through it
    float in1=max(dot(normalize(vN),v),0.);vec3 tone=id==8?vec3(.045,.05,.06):mix(col,vec3(.6),.06);s.a=mix(vec3(.78,.86,.9),tone,ink);if(id==0)s.a=vec3(.9,.95,.97);s.rough=.02;s.thru=.8*(1.-spot*.94);s.glow=s.a*(.05+.2*pow(1.-in1,2.))*(1.-spot);s.a=mix(s.a,vec3(.88),spot);s.a=mix(s.a,vec3(.01),num);}
  else if(uSet==13){                                                    // Glitch: the picture of the ball comes apart, slowly
    float t=floor(Eye.w*1.6),b=floor(q.y*9.),h=fract(sin(b*41.3+t*7.7+float(id)*3.1)*43758.5),cut=step(.72,h);vec3 o=floor(q*6.+t*.37)/6.;float k=mod(floor(q.x*6.)+floor(q.y*6.)+floor(q.z*6.),2.),miss=step(.86,fract(sin(dot(o,vec3(12.9,78.2,37.7)))*43758.5));
    s.a=mix(vec3(.8,.8,.82),col,ink);if(id==0)s.a=vec3(.9);if(id==8)s.a=vec3(.02);vec3 wrong=mix(vec3(0),vec3(.9,0.,.75),k);s.a=mix(s.a,s.a.brg*1.1,cut*.8);s.a=mix(s.a,wrong,miss);s.glow=vec3(0,.5,.55)*cut*.16+wrong*miss*.25;s.a*=.86+.14*step(.5,fract(q.y*26.));
    s.rough=.2;s.a=mix(s.a,vec3(.86),spot);s.glow*=1.-spot;s.a=mix(s.a,vec3(.01),num);}
  else{                                                                 // Deep Space: every ball its own nebula
    vec3 p=q*.6+float(id)*.31;vec4 n=texture(uNoise,p),m=texture(uNoise,p*1.7+n.xyz*.45);float cl=smoothstep(.35,.9,m.x*.7+n.y*.45),st=pow(texture(uNoise,q*3.1+float(id)).w,22.)*9.+pow(texture(uNoise,q*5.3).z,26.)*7.;
    vec3 sp=vec3(.006,.008,.02)+col*(.1+1.1*cl*cl)+vec3(.25,.18,.4)*pow(m.y,4.)*.5;if(id==8)sp=vec3(.004,.004,.01)+vec3(.24,.3,.5)*pow(cl,3.)*.35;
    if(id==9){float an=atan(q.z,q.x),rr=length(vec3(q.x,q.y*2.4,q.z));sp+=vec3(1.,.8,.5)*pow(max(0.,cos(an*2.+q.y*14.)),6.)*.35;}
    float cr=texture(uNoise,q*1.4).z,cr2=texture(uNoise,q*3.).x;vec3 moon=vec3(.56,.56,.58)*(.62+.55*cr)-.12*smoothstep(.62,.7,cr2);s.a=mix(moon,sp*.7,ink);s.glow=(sp*.35+vec3(.9,.95,1.)*st)*ink;if(id==0){s.a=vec3(.84,.85,.88)*(.8+.3*cr);s.glow=vec3(0);}
    s.rough=.05;s.a=mix(s.a,vec3(.82,.84,.9),spot);s.glow*=1.-spot;s.a=mix(s.a,vec3(.01,.01,.03),num);}
  return s;
}
void main(){
  vec3 n=normalize(vN),v=normalize(Eye.xyz-vP),q=normalize(vO);int id=int(vI.x+.5);float rad=vI.w,alpha=vI.y;Skin s=skin(id,q,v);
  // pixel sizes are measured outside of conditions: graphics drivers insist on that
  vec3 aq=abs(q);float dd=length(vec3(1.-max(aq.x,max(aq.y,aq.z)),aq.x+aq.y+aq.z-max(aq.x,max(aq.y,aq.z)),0.)),dw=fwidth(dd);s.a=mix(s.a,vec3(.75,.05,.04),smoothstep(.13+dw,.13-dw,dd)*uDots*(id==0?1.:0.));
  vec3 to=vec3(clamp(vP.x,Lamp.x-LampB.x,Lamp.x+LampB.x),Lamp.y,Lamp.z)-vP;float dl=dot(n,normalize(to)),E=lampE(vP-n*rad,vec3(0,1,0)),inside=vI.z;
#ifdef SHADOW
  E*=.2+.8*sunlit(vP+vec3(0,rad*.8,0));
#endif
  float wrap=mix(.22,.6,s.soft),di=max(0.,(dl+wrap)/(1.+wrap));
  // neighbors take away light, and mirror in this ball on the better settings
  float near1=1.;vec3 r=reflect(-v,n);float hitT=1e9;int hit=-1;
  for(int i=0;i<16;i++){vec4 b=uBall[i];if(b.w<=0.||i==id)continue;vec3 d=b.xyz-vP;float q2=dot(d,d);near1-=.75*max(0.,dot(n,d)/sqrt(q2)+.15)*b.w*b.w/q2;
#ifdef MIRROR
    float k=dot(d,r);if(k>0.){float h=k*k-q2+b.w*b.w;if(h>0.){float t=k-sqrt(h);if(t>0.&&t<hitT){hitT=t;hit=i;}}}
#endif
  }
  near1=max(near1,.25);
  float low=clamp(.5-n.y*.5,0.,1.),gap=clamp((vP.y)/rad*.5,0.,1.),onTable=step(-.02,vP.y)*Cloth.w;
  vec3 bounce=Cloth.rgb*(LampC.rgb*E+Up.rgb*.4)*low*(.25+.6*gap)*onTable,sky=around(n)*mix(1.,.35+.65*(n.y*.5+.5),onTable);
  vec3 light=(LampC.rgb*E*di*1.12+sky*.8)*near1+bounce*near1;
  float nv=max(dot(n,v),0.),fr=.045+.955*pow(1.-nv,5.);vec3 f0=mix(vec3(.045),s.a,s.metal),F=f0+(1.-f0)*pow(1.-nv,5.)*(1.-s.rough);
  vec3 m;if(r.y<0.&&onTable>.5){float t=vP.y/-r.y;vec3 h=vP+r*t;float on=step(abs(h.x),HX+.05)*step(abs(h.z),HZ+.05);m=mix(env(r,s.rough),Cloth.rgb*(1.-uPit*.97)*(LampC.rgb*lampE(h,vec3(0,1,0))+Up.rgb*.4)*smoothstep(0.,rad*1.3,t+rad*.25),on);}else m=env(r,s.rough);
  if(hit>=0){vec3 h=vP+r*hitT,hn=normalize(h-uBall[hit].xyz);m=mix(m,uPal[hit]*(LampC.rgb*E*max(0.,hn.y*.6+.4)+.02)+LampC.rgb*lampSeen(h,reflect(r,hn),.03)*2.5,.92);}
  float spec=lampSeen(vP,r,s.rough*s.rough*1.6+.0015)*(1.-.0*nv)*near1;
  vec3 c=s.a*(1.-s.metal)*light+F*(m*mix(1.,near1,.6)+LampC.rgb*spec*(s.metal>.1?4.2:9.))*mix(.4,1.,s.coat);
  if(s.thru>0.){vec3 k=refract(-v,n,.74),b=env(k,.06);if(k.y<0.&&onTable>.5){vec3 h=vP+k*(vP.y/-k.y);b=Cloth.rgb*(LampC.rgb*lampE(h,vec3(0,1,0))*1.5+Up.rgb*.5);}vec3 dye=mix(vec3(1),s.a*1.5,.9);c=mix(c,b*dye+dye*LampC.rgb*E*.14+F*m,s.thru*(1.-.5*pow(1.-nv,3.)));}
  if(s.soft>0.)c+=s.a*LampC.rgb*E*(.22*pow(1.-nv,2.)+.18*max(0.,-dl))*s.soft;
  if(s.metal>.1)c+=LampC.rgb*lampSeen(vP,r,.0015)*.35;
  c+=s.glow*mix(1.,.6,onTable);c*=mix(1.,.16,smoothstep(-.02,-.11,vP.y)*(1.-inside)*(1.-uPit))*mix(1.,exp(min(0.,vP.y)*1.1),uPit);c=mix(c,c*.55,inside);
  o=done(c,vP);o.a=alpha;if(alpha<1.){o.rgb=mix(uBare,o.rgb,.45);o.a=mix(alpha*.55,min(1.,alpha*1.6),pow(1.-nv,2.));}
}`;

// The cue
export const cueVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;out vec3 vP,vN;out vec2 vUV;uniform mat4 uModel;
void main(){vec4 p=uModel*vec4(aP,1);vP=p.xyz;vN=mat3(uModel)*aN;vUV=aUV;gl_Position=VP*vec4(vP,1);}`;
export const cueFS=COMMON+`
in vec3 vP,vN;in vec2 vUV;out vec4 o;uniform sampler2D uSkin,uSurf;uniform float uAlpha,uHot,uLit;
void main(){
  vec3 n=normalize(vN),v=normalize(Eye.xyz-vP),a=lin(texture(uSkin,vUV).rgb),q=texture(uSurf,vUV).rgb;float nv=max(dot(n,v),0.);
  vec3 l=LampC.rgb*lampE(vP,n)*.95+around(n)*.9+Cloth.rgb*LampC.rgb*lampE(vec3(vP.x,0,vP.z),vec3(0,1,0))*max(0.,-n.y)*.4+uLit*(.35+.65*max(0.,dot(n,normalize(v+vec3(0,.6,0)))));
  vec3 f0=mix(vec3(.045),a,q.g),F=f0+(max(vec3(1.-q.r),f0)-f0)*pow(1.-nv,5.),r=reflect(-v,n);
  float heat=q.b*mix(1.,.72+.28*sin(Eye.w*1.7+vUV.x*40.),uHot);
  vec3 c=a*(1.-q.g)*l+F*(env(r,q.r)+LampC.rgb*lampSeen(vP,r,q.r*q.r+.01)*4.+uLit*.5)+a*heat*2.6;
  o=done(c,vP);o.a=uAlpha;
}`;

// Flat things on the cloth: guides, rings, shadows, zones. Each is a small square that knows its own shape.
export const flatVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aS;layout(location=3)in vec4 aC;out vec2 vU;flat out vec4 vS;out vec4 vC;
void main(){vU=aU;vS=aS;vC=aC;vec3 p=aP;if(Wave.z!=0.){float d=distance(p.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)p.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}gl_Position=VP*vec4(p,1);}`;
export const flatFS=FRAME+`
in vec2 vU;flat in vec4 vS;in vec4 vC;out vec4 o;uniform sampler2D uFelt;uniform float uDark;
float W;float edge(float d){return smoothstep(W,-W,d);}
void main(){
  vec2 fw=max(fwidth(vU),vec2(1e-5));W=(fw.x+fw.y)*.38;float a=1.,t=vS.x;vec3 c=vC.rgb;
  if(t<.5){float d=abs(vU.y)-vS.y,k=fw.y;a=clamp(-d/k+.5,0.,1.)*min(1.,vS.y*2./k+.25);if(vS.z>0.){float s=abs(fract((vU.x+vS.w)/vS.z)-.5)*vS.z-vS.z*.29;a*=clamp(-s/fw.x+.5,0.,1.);}}
  else if(t<1.5){float d=abs(length(vU)-vS.y)-vS.z;a=edge(d);if(vS.w>0.){float an=atan(vU.y,vU.x)/6.2831853+.5;a*=step(fract(an*vS.w),.55);}}
  else if(t<2.5)a=smoothstep(vS.y,vS.y-vS.z,length(vU));
  else if(t<3.5){                                                       // shadow of a ball under a long lamp: dark where it touches, soft around it
    float q=length(vU)/vS.y,h=vS.w;float k=pow(1.+q*q*mix(1.,.5,h),-1.5)*mix(1.,.45,h);o=vec4(vec3(1.-vS.z*k*smoothstep(4.,2.6,q)),1);return;}
  else if(t<4.5){vec2 q=abs(vU)-vS.yz+.01;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.01;a=vS.w>0.?edge(abs(d)-vS.w):edge(d);}
  else if(t<5.5){vec2 q=abs(vU)-vS.yz;float n=texture(uFelt,vU*1.7).g,m=texture(uFelt,vU*3.9+.3).g,k=1.-abs(n*2.-1.),cr=smoothstep(.93,1.,k)+.6*smoothstep(.95,1.,1.-abs(m*2.-1.)),e=smoothstep(.0,-.03,max(q.x,q.y)+n*.02);a=(.34+.5*cr+.12*m)*e;c=mix(c,vec3(1),cr*.7);}   // ice
  else if(t<6.5){float k=fract(vU.x/vS.y+abs(vU.y)*vS.z-Eye.w*vS.w);a=smoothstep(.5,.44,k)*smoothstep(.0,.06,k);}                              // chevrons that run along
  else if(t<7.5){float l=length(vU),d=l/vS.y;a=max(0.,1.-d);a*=a*smoothstep(vS.z*.82,vS.z*1.02+.0001,l);}
  else if(t<8.5){vec2 q=vU;float d=max(abs(q.x)*.866+q.y*.5,-q.y)-vS.y*.5;a=vS.z>0.?edge(abs(d)-vS.z):edge(d);}                                  // triangle
  else{float d=min(max(abs(vU.x+vU.y)*.7071-vS.z,abs(vU.x-vU.y)*.7071-vS.y),max(abs(vU.x-vU.y)*.7071-vS.z,abs(vU.x+vU.y)*.7071-vS.y));a=edge(d);} // cross
  if(uDark>.5){o=vec4(mix(vec3(1),c,a*vC.a),1);return;}
  a*=vC.a;if(a<.004)discard;o=vec4(c,a);
}`;

// Ink and paint on the cloth: a sheet whose see-through part stays see-through, in one color, in the light of the lamp
export const inkVS=FRAME+`
layout(location=0)in vec2 aP;out vec2 vU;out vec3 vP;uniform vec4 uAt;uniform vec3 uBig;
void main(){vec2 q=aP*uBig.xy;vU=aP*.5+.5;vP=vec3(uAt.x+q.x*uAt.z-q.y*uAt.w,uBig.z,uAt.y+q.x*uAt.w+q.y*uAt.z);gl_Position=VP*vec4(vP,1);}`;
export const inkFS=COMMON+`
in vec2 vU;in vec3 vP;out vec4 o;uniform sampler2D uInk;uniform vec4 uColor;
void main(){vec3 up=vec3(0,1,0);o=done(uColor.rgb*(LampC.rgb*lampE(vP,up)*.95+around(up)*.9),vP);o.a=texture(uInk,vU).a*uColor.a;}`;

// Little pictures that always face you: chalk dust, sparks, glow, confetti. Only a ring can also lie flat, like a wave of dust.
export const spriteVS=FRAME+`
layout(location=0)in vec2 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iS;out vec2 vU;out vec4 vC;flat out float vT;uniform vec3 uRight,uTop;
void main(){vU=aP;vC=iC;vT=iS.x;float c=cos(iS.y),s=sin(iS.y);vec2 q=vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*iP.w;vec3 p=iP.xyz;
  if(iS.x>1.5&&iS.x<2.5){float f=cos(iS.z);p+=uRight*(aP.x*c-aP.y*f*s)*iP.w+uTop*(aP.x*s+aP.y*f*c)*iP.w*.62;}else if(iS.x>2.5&&iS.z>.5)p.xz+=q;else p+=uRight*q.x*iS.w+uTop*q.y;gl_Position=VP*vec4(p,1);if(iS.x>.5&&iS.x<1.5)gl_Position.z-=.0006*gl_Position.w;}`;
export const spriteFS=`
in vec2 vU;in vec4 vC;flat in float vT;out vec4 o;
void main(){float d=length(vU);vec3 c=vC.rgb;float a;
  if(vT<.5){a=smoothstep(1.,.1,d);a*=a*vC.a;o=vec4(c*a,a);}                                      // puff
  else if(vT<1.5){a=max(0.,1.-d);a=a*a*a*.8+.2*pow(max(0.,1.-d*2.6),2.);o=vec4(c*a*vC.a,0);}     // glow
  else if(vT<2.5){a=step(abs(vU.x),.98)*step(abs(vU.y),.98)*vC.a;o=vec4(c*a,a);}                 // confetti
  else if(vT<3.5){a=smoothstep(1.,.82,d)*smoothstep(.6,.8,d)*vC.a;o=vec4(c*a,a);}                // ring
  else{a=smoothstep(1.,.0,abs(vU.x))*smoothstep(1.,.3,abs(vU.y))*vC.a;o=vec4(c*a,0);}            // streak
}`;

// What is outside of a room. Every room brings its own function: vec3 sky(vec3 direction).
export const skyVS=`layout(location=0)in vec2 aP;out vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,1.,1.);}`;
export const skyFS=body=>COMMON+`
in vec2 vU;out vec4 o;uniform mat4 uBack;uniform sampler2D uFelt;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float clouds(vec2 p){return soft(p)*.5+soft(p*2.1+3.)*.27+soft(p*4.3+7.)*.15+soft(p*8.7)*.08;}
${body}
void main(){vec4 p=uBack*vec4(vU,1,1);vec3 d=normalize(p.xyz/p.w-Eye.xyz);vec3 c=sky(d);o=done(c,Eye.xyz);}`;

// Glass and water: a surface with its own function: vec4 pane(vec2 uv, vec3 place, vec3 view), color already times opacity.
export const paneFS=body=>COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;uniform sampler2D uFelt,uSign;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
${body}
void main(){vec3 v=normalize(Eye.xyz-vP);vec4 c=pane(vUV,vP,v);if(Down.w>.5&&c.a<.5)discard;o=done(c.rgb/max(c.a,.001),vP);o=vec4(o.rgb*c.a,c.a);}`;

// Only depth, for the shadows of the big guests in China Mode
export const depthFS=`void main(){}`;
