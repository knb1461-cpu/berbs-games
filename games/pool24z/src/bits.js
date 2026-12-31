// Chalk dust, sparks, glow and confetti. A fixed number of places, used again and again, so nothing is thrown away while playing.
import {clamp} from './math.js';

export const PUFF=0,GLOW=1,PAPER=2,RING=3;
const N=700,F=18;
export class Bits{
  constructor(){this.d=new Float32Array(N*F);this.n=0;this.most=N;this.seed=1}
  rnd(){this.seed=Math.imul(this.seed^this.seed>>>15,2246822519)+0x6D2B79F5|0;return ((this.seed^this.seed>>>13)>>>0)/4294967296}
  // c: color 0 to 1 and more. o: kind, life, size, grow, gravity, drag, spin, floor (paper stops there), wide
  add(x,y,z,vx,vy,vz,c,o={}){
    if(this.n>=this.most)return;const i=this.n++*F,d=this.d;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=vx;d[i+4]=vy;d[i+5]=vz;d[i+6]=c[0];d[i+7]=c[1];d[i+8]=c[2];d[i+9]=c[3]??1;
    d[i+10]=0;d[i+11]=o.life||1;d[i+12]=o.size||.01;d[i+13]=o.grow||0;d[i+14]=o.gravity||0;d[i+15]=o.drag||0;d[i+16]=o.kind||0;d[i+17]=o.spin??this.rnd()*6.28;
  }
  chalk(x,y,z,n=8,k=1,c=[.35,.55,.75,.5]){for(let i=0;i<n;i++)this.add(x,y,z,(this.rnd()-.5)*.35*k,(this.rnd()*.3+.04)*k,(this.rnd()-.5)*.35*k,c,{life:.5+this.rnd()*.7,size:.006+this.rnd()*.008,grow:.05*k,drag:3})}
  sparks(x,y,z,n,c,k=1){for(let i=0;i<n;i++){const a=this.rnd()*6.28,s=(.3+this.rnd()*.9)*k;this.add(x,y,z,Math.cos(a)*s,this.rnd()*.9*k,Math.sin(a)*s,c,{life:.25+this.rnd()*.4,size:.012,kind:GLOW,gravity:2.4,drag:1.5})}}
  // A ring that grows, flat over the cloth
  ring(x,y,z,size,c,life=.5){this.add(x,y,z,0,0,0,c,{life,size:size*.3,grow:size/life,kind:RING,spin:0})}
  confetti(x,y,z,n,k=1,colors=[[.02,.02,.03],[.9,.88,.8],[.05,.05,.06]]){for(let i=0;i<n;i++){const a=this.rnd()*6.28,s=(.4+this.rnd()*2.2)*k,c=colors[Math.floor(this.rnd()*colors.length)];this.add(x,y,z,Math.cos(a)*s,(.8+this.rnd()*2.6)*k,Math.sin(a)*s,[...c,1],{life:2.4+this.rnd()*2,size:.011+this.rnd()*.012,kind:PAPER,gravity:2.2,drag:1.4})}}
  step(dt){
    const d=this.d;for(let k=0;k<this.n;k++){
      const i=k*F;d[i+10]+=dt;if(d[i+10]>=d[i+11]){const l=--this.n*F;if(l!==i)d.copyWithin(i,l,l+F);k--;continue}
      const q=Math.exp(-d[i+15]*dt);d[i+3]*=q;d[i+4]=d[i+4]*q-d[i+14]*dt;d[i+5]*=q;d[i]+=d[i+3]*dt;d[i+1]+=d[i+4]*dt;d[i+2]+=d[i+5]*dt;d[i+12]+=d[i+13]*dt;
      if(d[i+16]===PAPER){const low=Math.abs(d[i])<1.42&&Math.abs(d[i+2])<.78?.004:-.785;if(d[i+1]<low){d[i+1]=low;d[i+3]=d[i+4]=d[i+5]=0}else d[i+17]+=dt*7}
    }
  }
  paint(s){const d=this.d;for(let k=0;k<this.n;k++){const i=k*F,t=d[i+10]/d[i+11],kind=d[i+16],a=d[i+9]*(kind===PAPER?clamp((1-t)*4,0,1):(1-t)*(kind===PUFF?1-t*.5:1));s.add(d[i],d[i+1],d[i+2],d[i+12],d[i+6],d[i+7],d[i+8],a,kind,kind===PAPER?d[i+17]*.7:0,kind===PAPER?d[i+17]:kind===RING?1:0,1)}}
  clear(){this.n=0}
}
