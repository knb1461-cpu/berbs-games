// One scene of China Mode in pictures. The balls come from a finished take; everything else is worked out from the time alone,
// so a scene can run forward and backward, slowly, or stand still, and always looks the same.
import {Q,clamp,mix,ease,part,smooth} from '../math.js';
import {flow} from './pose.js';
import {Burst,BOARD,board} from './things.js';
import {count} from './take.js';

export const DEG=Math.PI/180;
// A camera: where it is, where it looks, how wide
export const cam=(eye,at,fov=.8,up=[0,1,0])=>({eye,at,fov,up,near:.03,far:900,shift:[0,0]});
// A camera that moves: [[time, eye x y z, look at x y z, field of view], …]. dir -1 is the same in a mirror.
export function ride(keys,t,dir=1){const k=flow(keys,t);return cam([k[0]*dir,k[1],k[2]],[k[3]*dir,k[4],k[5]],k[6])}
// One number along a few points in time: straight lines, or how(u)
export function level(keys,t,how=u=>u){const n=keys.length;if(t<=keys[0][0])return keys[0][1];for(let i=1;i<n;i++)if(t<keys[i][0])return mix(keys[i-1][1],keys[i][1],how(part(keys[i-1][0],keys[i][0],t)));return keys[n-1][1]}
// The real break, seen from the height of the cloth. Every scene begins with it, so the show can start before the rest is worked out.
export const felt=t=>ride([[-.5,.36,.085,.76,.34,.085,.0,.9],[0,.42,.078,.74,.46,.075,.0,.82],[.35,.45,.082,.73,.5,.07,.02,.76],[.62,.47,.09,.72,.52,.075,.03,.74]],t);

export class Act{
  constructor(show){this.show=show;this.app=show.app;this.v=show.app.view;this.g=show.g;this.paper=show.paper}
  // A finished take comes in: everything that depends on it is prepared here
  open(take){
    this.take=take;this.m=take.marks||{dir:1};this.dir=this.m.dir||1;this.burst=new Burst();this.many=this.v.level==='low'?.55:1;
    // the first hit has weight, and the last few clicks of the real break ease into slow motion
    const l=take.log.filter(e=>e.type==='hit'&&e.t>=0&&e.t<=.6).map(e=>e.t),last=clamp(l[Math.max(0,l.length-4)]??.3,.14,.4);this.clicks=[[-.06,1],[0,.5],[.02,.42],[.09,.62],[last-.04,.6],[last+.03,.25],[.57,.2]];this.make();
  }
  make(){}
  // ── what a scene can say, all of it for one moment ──
  pose(){}                                                               // where tiger and skeleton are
  cast(){}                                                               // draws what throws a shadow, besides the guests
  flats(){}                                                              // marks on the cloth
  first(){}                                                              // what is behind and below everything else
  solid(v,t){this.sign(t)}                                               // solid things
  glass(){}                                                              // see-through things
  change(){}                                                             // parts of the table that move
  lamp(){return [0,0,0]}                                                 // x, z, how much higher, and how much higher its light seems to be than that
  light(){return 1}
  wave(){return null}
  flap(t){return this.m.back!==undefined?smooth(this.m.back-.16,this.m.back,t)*(1-smooth(this.m.back+.5,this.m.back+.75,t)):0}
  shades(){return false}                                                 // are there real shadows now?
  sun(){return [0,0]}
  jolt(){return 0}                                                       // how much the picture shakes, in meters
  pace(t){return t<.6?level(this.clicks,t):this.tempo(t)}                // seconds of the show for one second of yours
  tempo(){return 1}
  words(){return ''}
  shots(){return [[-99,felt]]}                                           // [[from when, t => cam(…)], …]
  tall(){return this.shots()}                                            // the same for the upright highlight
  calm(){return cam([.75,1.72,2.75],[0,-.02,-.06],.66)}                  // the one quiet camera for people who want less motion
  low(){return cam([-.2,.1,.35],[.66,.36,0],.95)}                        // the camera down at the cloth, for replays
  shot(t,tall=false){const l=tall?this.tall():this.shots();let f=l[0];for(const s of l)if(s[0]<=t)f=s;return f?f[1](t):this.calm()}
  get cues(){return []}                                                  // [[time, sound => …], …]
  get music(){return []}                                                 // [[time, true, false or 'room'], …]
  get cuts(){return [[0,this.take.to]]}                                  // the parts that make up the highlight
  targets(){return []}                                                   // things you can tap in a replay: {id, x, y, z, r}
  // The prints of a tiger: all of them up to now. While one of its paws is on a cushion they are worth a closer look.
  trail(list,t,end=99){if(t>end)return [];const on=list.some(p=>p.y>.02&&t>=p.t&&t<=p.to);return list.filter(p=>t>=p.t).map(p=>({id:on?'paw':'print',x:p.x,y:p.y,z:p.z,r:.07}))}
  // The honest scoreboard: how many balls are really down
  sign(t,o={}){this.show.sign(count(this.take,t),{x:BOARD.x*this.dir,...o})}
  free(){}
}
// Turns around the upright axis
export const facing=a=>Q.axis(0,1,0,a);
export {Q,clamp,mix,ease,part,smooth,board};
