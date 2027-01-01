// Looking around in a room, free for every room: turn, come closer, touch things. A room lists what can be touched as spots:
// {id, name, at: [x,y,z] or a function of the state of the room, r: size, cam: where to stand (or a function), poke(state, app)}.
import {clamp,deg,wrap} from './math.js';
import {h,icon} from './dom.js';
import {item} from './save.js';

export const place=(s,state)=>typeof s.at==='function'?s.at(state):s.at;
// The spot at a place of the window, or nothing
export function spotUnder(view,room,x,y){
  let best=null,bd=1;for(const s of room.spots||[]){const p=place(s,room.s);if(!p)continue;const q=view.spot(...p);if(q[2]<.05)continue;const r=Math.max(20,s.r/(q[2]*Math.tan(view.cam.fov/2))*view.h/2),d=Math.hypot(q[0]-x,q[1]-y)/r;if(d<bd){bd=d;best=s}}return best;
}

export class Visit{
  constructor(app,shop){this.app=app;this.shop=shop;this.yaw=.3;this.pitch=.13;this.dist=2.5;this.t=[0,.22,0];this.held=null;this.over=null;this.idle=0;this.fast=0}
  leave(){this.app.canvas.style.cursor='';this.app.ui.labels([])}
  open(){
    const a=this.app,r=a.room,name=item('rooms',r.id).name;a.ui.show('shop visit',[a.ui.head(name,()=>this.back(),h('span',{})),
      h('aside',{class:'shelf looks'},h('h3',{},'Things to look at'),h('div',{class:'goods scroll'},this.list((r.spots||[]).filter(s=>!s.hidden)),(r.spots||[]).length?null:h('p',{class:'small'},'Nothing to touch here yet.')),
        h('div',{class:'row'},[['minus','Further away',1.2],['plus','Closer',1/1.2]].map(([ic,t,k])=>h('button',{type:'button',class:'round small','aria-label':t,title:t,onclick:()=>{this.near(k)}},icon(ic))),h('button',{type:'button',class:'btn',onclick:()=>{this.whole();a.sound.play('move')}},'Whole room'))),
      h('div',{class:'under'},h('p',{class:'mixing'},'Drag to look around. Click things.'))],{back:()=>this.back(),cls:'visit'});
  }
  // One button for each spot. Spots of a group, such as the keys of a machine, share a row.
  list(spots){
    const out=[],one=(s,cls)=>h('button',{type:'button',class:cls,'aria-label':s.name,data:{k:s.id},onclick:()=>this.go(s),onpointerenter:()=>{this.over=s},onpointerleave:()=>{this.over=null},onfocus:()=>{this.over=s},onblur:()=>{this.over=null}},s.short||s.name);let row=null,g=null;
    for(const s of spots)if(s.group){if(s.group!==g){g=s.group;out.push(h('p',{class:'small keys'},g),row=h('div',{class:'pad'}))}row.append(one(s,'key'))}else{g=null;out.push(one(s,'look'))}return out;
  }
  back(){this.shop.again()}
  whole(){this.t=[0,.22,0];this.dist=2.5;this.pitch=.13}
  near(k){this.dist=clamp(this.dist*k,.5,3.6);this.idle=0}
  // From the list: turn there if it cannot be seen, then touch it
  go(s){
    const a=this.app,p=place(s,a.room.s);if(p){const q=a.view.spot(...p),[l,t,r,b]=this.area(),seen=q[2]>.1&&q[0]>l+20&&q[0]<innerWidth-r-20&&q[1]>t+20&&q[1]<innerHeight-b-20;if(!seen||s.cam)this.face(p,s)}
    this.idle=0;s.poke(a.room.s,a);
  }
  face(p,s){this.fast=1.2;const c=typeof s.cam==='function'?s.cam(this.app.room.s):s.cam;if(c){Object.assign(this,{yaw:c.yaw,pitch:c.pitch,dist:c.dist,t:[...c.t]});return}this.t=[p[0]*.3,clamp(p[1]*.5,.1,1),p[2]*.3];this.yaw=Math.atan2(-p[0],-p[2]);this.pitch=clamp(.14-(p[1]-.5)*.12,-.05,.5);this.dist=2.3}
  area(){return this.shop.area.call({app:this.app,tab:'rooms'})}
  update(dt){
    this.idle+=dt;this.fast=Math.max(0,this.fast-dt);const k=this.app.hands.held,n=(k.has('d')||k.has('e')?1:0)-(k.has('a')||k.has('q')?1:0),m=(k.has('w')?1:0)-(k.has('s')?1:0);if(n||m){this.yaw=wrap(this.yaw+n*dt*1.3);this.pitch=clamp(this.pitch+m*dt*.8,-.2,1.2);this.idle=0}
    if(this.idle>6&&!this.held&&this.app.cam.motion)this.yaw=wrap(this.yaw+dt*.04);this.app.play.tick.sync();
  }
  goal(){return {t:this.t,yaw:this.yaw,pitch:this.pitch,dist:this.dist,fov:deg(52)}}
  speed(){return this.held?16:this.fast>0?4.5:5}
  scene(){return {...this.shop.scene(),noLamp:false,tour:true}}
  // The name of the thing under the pointer, between the card of a secret and the words at the bottom. If it does not fit there, there is none.
  labels(){
    const a=this.app,s=this.over,p=s&&place(s,a.room.s);if(!p){a.ui.labels([]);return}const q=a.view.spot(p[0],p[1],p[2]),[l,t,r,b]=this.area(),box=e=>e.getBoundingClientRect(),root=a.ui.root,card=root.querySelector('.secret');
    const top=Math.max(t,card?box(card).bottom:0)+16,low=Math.min(innerHeight-b,...[...root.querySelectorAll('#line.on,#caps span,.visit .mixing')].map(e=>box(e).top||1e4))-16,y=clamp(q[1]-26,top,low);
    a.ui.labels(q[2]>.05&&top<low&&Math.abs(y-q[1]+26)<90?[{text:s.name,x:q[0],from:l,to:innerWidth-r,y}]:[]);
  }
  hover(p){this.over=spotUnder(this.app.view,this.app.room,p.x,p.y);this.app.canvas.style.cursor=this.over?'pointer':'grab'}
  down(p){this.idle=0;this.held={yaw:this.yaw,pitch:this.pitch,x:p.x,y:p.y,far:0}}
  drag(p){const a=this.held;if(!a)return;a.far=Math.max(a.far,Math.hypot(p.x-a.x,p.y-a.y));if(a.far<6)return;this.app.canvas.style.cursor='grabbing';this.yaw=wrap(a.yaw-(p.x-a.x)*.0052);this.pitch=clamp(a.pitch+(p.y-a.y)*.0036,-.2,1.2);this.idle=0}
  up(p){const a=this.held;this.held=null;if(!a||a.far>=6)return;const s=spotUnder(this.app.view,this.app.room,p.x,p.y);if(s)s.poke(this.app.room.s,this.app);else this.app.sound.play('none')}
  drop(){this.held=null}
  wheel(dy){this.near(Math.exp(dy*.001))}
}
