'use strict';
// pool24z: can you see the whole table from everywhere? Takes the corners of all maps and thousands of places where the camera can
// be, and looks along straight lines. No browser needed.
const {suite,ROOT}=require('../driver.cjs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const src=f=>import(pathToFileURL(path.join(ROOT,'games/pool24z/src',f)).href);
// Windows: width, height, and how much the buttons need on the left, at the top, on the right and at the bottom
const SIZES=[[1366,768,[60,66,86,62]],[2560,1080,[64,70,92,62]],[700,520,[52,54,72,62]],[768,1024,[60,66,86,62]],[420,820,[44,60,70,90]]];

(async()=>{
  const {Mesh}=await src('mesh.js'),{Camera,viewGoal,watchGoal,blocks}=await src('cameras.js'),{EX,EZ,RAIL_TOP}=await src('model.js'),{ITEMS}=await src('data.js'),{M4,sub,cross,dot,unit}=await src('math.js'),T=suite('pool24z: the table on every map'),ONLY=(process.env.MAPS||'').split(',').filter(Boolean),view=new Float32Array(16),lens=new Float32Array(16),both=new Float32Array(16),three=[0,1,2];
  const picture=(o,w,h)=>{M4.view(view,o.eye,o.at,o.up);M4.lens(lens,o.fov,w/h,.03,900,o.shift[0],o.shift[1]);return M4.mul(lens,view,both)},n2=l=>l.map(v=>v.toFixed(2)).join();
  // How far along the line from o in direction d is this triangle? 0: the line misses it.
  const hit=(o,d,[a,b,c])=>{const e=sub(b,a),f=sub(c,a),p=cross(d,f),k=dot(e,p);if(Math.abs(k)<1e-12)return 0;const s=sub(o,a),u=dot(s,p)/k;if(u<0||u>1)return 0;const q=cross(s,e),v=dot(d,q)/k;return v<0||u+v>1?0:dot(f,q)/k};
  // Every triangle of a room that the camera could come near to, with the lamp or column it belongs to, if that can fade
  const triangles=(room,walls)=>{const all=[],loose=[];for(const [make,top] of [[room.build,false],[room.top,true]]){if(!make)continue;const m=new Mesh();make(m);const parts=m.parts||[];loose.push(...parts);
    for(let i=0;i<m.tri.length;i+=3){const c=three.map(k=>m.pos.slice(m.tri[i+k]*3,m.tri[i+k]*3+3)),lo=three.map(k=>Math.min(c[0][k],c[1][k],c[2][k])),hi=three.map(k=>Math.max(c[0][k],c[1][k],c[2][k]));if(three.some(k=>hi[k]<walls[0][k]-.8||lo[k]>walls[1][k]+.8)||hi[1]<-.6)continue;all.push({c,lo,hi,top,part:parts.find(p=>i>=p.from&&i<p.from+p.count)||null})}}return [all,loose]};
  const cloth=[];for(let i=0;i<=8;i++)for(let k=0;k<=4;k++)cloth.push([(-1+i/4)*(EX-.02),RAIL_TOP+.004,(-1+k/2)*(EZ-.02)]);
  const SPOTS=[[0,0],[1.2,.56],[-1.2,-.56],[-1.2,.56],[1.2,-.56]];

  const open=async(id,part)=>part?(await src(`maps/${part}.js`)).rooms[id]:(await src(`rooms/${id}.js`)).room;
  for(const {id,name,part} of ITEMS.rooms){
    if(ONLY.length&&!ONLY.includes(id))continue;const room=await open(id,part),walls=room.look.walls;
    await T(`${name}: nothing between the camera and the table, nothing right in front of the camera, and the whole table in the picture`,async()=>{
      const [all,loose]=triangles(room,walls),bad=[],cam=new Camera();let views=0;cam.motion=false;T.ok(all.length>(part?300:5000),'the room is empty: '+all.length);
      for(const [w,h,area] of SIZES){cam.size(w,h,area);const tall=h>w;
        const look=(from,goal)=>{
          views++;cam.jump(goal);cam.step(1);const o=cam.out(walls),{eye,at,up,fov}=o,gone=new Set(loose.filter(p=>blocks(p,eye,at))),under=eye[1]<walls[1][1]+.12,say=t=>bad.push(`${from} in ${w}x${h}, camera at ${n2(eye)}: ${t}`);
          // the space between the camera and the table, and the space around the camera
          const to=[EX,RAIL_TOP,EZ],box=three.map(k=>[Math.min(eye[k],k===1?RAIL_TOP:-to[k]),Math.max(eye[k],to[k])]),between=[],close=[];
          for(const t of all){if(t.top&&!under||gone.has(t.part))continue;if(three.every(k=>t.lo[k]<box[k][1]&&t.hi[k]>box[k][0]))between.push(t);if(three.every(k=>t.lo[k]<eye[k]+.7&&t.hi[k]>eye[k]-.7))close.push(t)}
          let hidden=0,what='';for(const p of cloth){const d=sub(p,eye),t=between.find(t=>{const k=hit(eye,d,t.c);return k>.02&&k<.995});if(t){hidden++;what=n2(t.lo)+' to '+n2(t.hi)}}if(hidden)say(`${hidden} of ${cloth.length} points of the table are behind something at ${what}`);
          const f=unit(sub(at,eye)),s=unit(cross(f,up)),u=cross(s,f),y=Math.tan(fov/2),x=y*w/h,least=tall?.4:.7;let near=9;for(let i=0;i<=12;i++)for(let k=0;k<=8;k++){const a=(i/6-1)*x*1.05,b=(k/4-1)*y*1.05,d=unit(three.map(q=>f[q]+s[q]*a+u[q]*b));for(const t of close){const q=hit(eye,d,t.c);if(q>.02&&q<near){near=q;what=n2(t.lo)+' to '+n2(t.hi)}}}if(near<least)say(`something ${near.toFixed(2)} m in front of the camera at ${what}`);
          // what has faded comes back a little later than it went. Without that it would flicker.
          for(const p of loose)if(blocks(p,eye,at)&&!blocks(p,eye,at,.12))say('the thing at '+n2(p.lo)+' would flicker');
          // zoomed in, or down the cue, nobody expects to see all of it. A tall and narrow window may cut off a little.
          if(!goal.whole||goal.zoomed)return;const m=picture(o,w,h);let far=0;for(const a of [-1,1])for(const b of [-1,1]){const q=M4.point(m,[a*EX,RAIL_TOP,b*EZ]);far=Math.max(far,Math.abs(q[0]),Math.abs(q[1]))}if(far>(tall?1.2:1.002))say(`the table does not fit, ${far.toFixed(2)}`);
        };
        for(const zoom of [.75,1,1.7])for(const pitch of [-.5,-.26,0,.3,.7])for(let i=0;i<24;i++)look(`broadcast view turned by ${i*15} degrees, ${pitch} up, zoom ${zoom}`,{...viewGoal(cam,'wide',{x:0,z:0,zoom,yaw:i/12*Math.PI,pitch}),zoomed:zoom>1});
        for(let i=0;i<24;i++)look(`watching a shot at ${i*15} degrees`,watchGoal(cam,i/12*Math.PI));
        for(const [x,z] of SPOTS)for(const zoom of [.75,1])for(const pitch of [-.2,0,.5])for(let i=0;i<12;i++)look(`down the cue from ${x}/${z} at ${i*30} degrees, ${pitch} up, zoom ${zoom}`,viewGoal(cam,'cue',{x,z,angle:i/6*Math.PI,zoom,pitch}));
      }
      if(bad.length)throw Error(`${bad.length} of ${views} views: `+bad.slice(0,6).join(' | '));return views+' views'});
  }

  await T('turning, tilting and zooming slowly never makes the picture jump, and a change of view is a movement and not a cut',async()=>{
    const bad=[];let most=0;for(const {id,part} of ITEMS.rooms){if(ONLY.length&&!ONLY.includes(id))continue;const room=await open(id,part),walls=room.look.walls;
      for(const [w,h,area] of SIZES){const cam=new Camera();cam.size(w,h,area);cam.shakes=false;
        const points=()=>{const o=cam.out(walls),m=picture(o,w,h),l=[];for(const x of [-1,0,1])for(const z of [-1,0,1]){const q=M4.point(m,[x*EX,RAIL_TOP,z*EZ]);l.push(q[3]>.15&&Math.abs(q[0])<1.4&&Math.abs(q[1])<1.4?q:null)}return l},set=g=>{cam.jump(g);cam.motion=false;cam.step(1);cam.motion=true};
        // steps: how many pictures the whole movement takes. A point may move by 4 % of half a window from one to the next.
        const slow=(name,steps,goal)=>{let was=null;for(let i=0;i<=steps;i++){set(goal(i/steps));const l=points();if(was)l.forEach((q,j)=>{const p=was[j];if(!q||!p)return;const k=Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]));most=Math.max(most,k);if(k>.04)bad.push(`${id} ${w}x${h} ${name} at ${(i/steps).toFixed(3)}: ${k.toFixed(3)}`)});was=l}};
        for(let y=0;y<12;y++)slow(`tilting, turned by ${y*30}`,800,t=>viewGoal(cam,'wide',{x:0,z:0,zoom:1,yaw:y/6*Math.PI,pitch:-.45+t*1.35}));
        for(const pitch of [-.5,-.3,-.1,.1,.4])slow('turning, '+pitch+' up',2400,t=>viewGoal(cam,'wide',{x:0,z:0,zoom:1,yaw:t*Math.PI*2,pitch}));
        for(let y=0;y<4;y++)slow(`zooming, turned by ${y*90}`,600,t=>viewGoal(cam,'wide',{x:.4,z:.2,zoom:.75+t*1.85,yaw:y/2*Math.PI,pitch:-.25}));
        for(let y=0;y<8;y++){const angle=y/4*Math.PI,goals={cue:viewGoal(cam,'cue',{x:-.6,z:.2,angle,zoom:1}),watch:watchGoal(cam,angle),wide:viewGoal(cam,'wide',{x:0,z:0,zoom:1,yaw:angle,pitch:-.2}),top:viewGoal(cam,'top',{x:0,z:0,angle,zoom:1})};
          // The longest step of the camera, with 60 and with 240 pictures a second. With more pictures a movement has shorter steps. A cut has not.
          const longest=(a,b,fps)=>{set(goals[a]);let was=cam.out(walls).eye.slice(),far=0;for(let i=0;i<fps*2;i++){cam.go(goals[b],5);cam.step(1/fps);const e=cam.out(walls).eye;far=Math.max(far,Math.hypot(...sub(e,was)));was=e.slice()}return far};
          for(const a in goals)for(const b in goals){if(a===b)continue;const slow=longest(a,b,60),fast=longest(a,b,240);if(fast>.12&&fast>slow*.5)bad.push(`${id} ${w}x${h} from ${a} to ${b}: ${fast.toFixed(2)} m at once`)}}
      }}
    if(bad.length)throw Error(`${bad.length} jumps: `+bad.slice(0,8).join(' | '));return `at most ${(most*50).toFixed(1)} % of the window from one picture to the next`});
  process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
