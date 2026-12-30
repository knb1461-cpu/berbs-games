'use strict';
// pool24z: every size of window. The whole table and all six pocket mouths in the view from above, and nothing on top of a shot.
const {table,rich,suite,sleep}=require('../pool24z.cjs');

(async()=>{
  const T=suite('pool24z: small, wide and tall windows'),J=JSON.stringify,none=(l,note='')=>{if(l.length)throw Error(`${l.length} problems: `+l.slice(0,14).join(' | '));return note},[a,b]=await Promise.all([table(),table()]);
  const SIZES=[[1366,768],[1920,1080],[1280,720],[1024,600],[1440,900],[2560,1080],[800,480],[700,520],[768,1024],[600,800],[420,820],[360,640]];
  // What lies on top of the picture: every visible part at the edge of the screen, with its words and buttons
  const parts=`[...document.querySelectorAll('.top>*,.lcol>*,.spinbox>*,.power,.pct,.shoot,.foot>*,.sidebox>*,.lesson')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect();return [e.getAttribute('aria-label')||e.className.baseVal||e.className||e.tagName,r.left,r.top,r.right,r.bottom]})`;
  // Points of the table that lie under one of these parts, or outside of the window. list: [name, x, y, z, room in pixels around it]
  const under=(g,list)=>g.get(`(()=>{const P=${parts},out=[];for(const [n,x,y,z,m] of ${J(list)}){const v=A.view.spot(x,y,z);if(v[2]<.05||v[0]<m-.5||v[1]<m-.5||v[0]>innerWidth-m+.5||v[1]>innerHeight-m+.5){out.push(n+' is outside of the window at '+v.slice(0,2).map(Math.round));continue}for(const p of P)if(v[0]>p[1]-m&&v[0]<p[3]+m&&v[1]>p[2]-m&&v[1]<p[4]+m){out.push(n+' lies under '+String(p[0]).slice(0,30));break}}return out})()`);
  await Promise.all([a.start(rich()),b.start(rich())]);const POCKETS=await a.get("INSIDE.get('table.js').POCKETS"),view=async(g,v)=>{await g.run(`S.zoom=1;S.yaw=S.pitch=0;S.act('view','${v}')`);await g.fast(.05);await g.run('A.cam.jump(S.goal())');await g.fast(.05)};
  // Whole mouths: the hole, and both ends of the opening between the cushions
  const mouths=POCKETS.flatMap(p=>[[`the ${p.name} pocket`,p.x,.03,p.z,3],...[-1,1].map(k=>[`one end of the mouth of the ${p.name} pocket`,p.mx-p.az*p.mouth/2*k,.03,p.mz+p.ax*p.mouth/2*k,2])]);
  const cloth=[];for(let i=0;i<=12;i++)for(let k=0;k<=6;k++)cloth.push([`the cloth at ${i}/${k}`,-1.24+i*2.48/12,.03,-.605+k*1.21/6,2]);

  const tables=async g=>{
    await g.start(rich({settings:{quality:'low'}}));for(const mode of ['normal','practice','crazy','china','tutorial']){
      await T(`${mode}: overhead and broadcast view show the whole cloth and six pocket mouths in ${SIZES.length} windows, with nothing on top`,async()=>{
        await g.size(1366,768);await g.mode(mode,mode==='tutorial'?{lesson:3}:{});await g.hold();if(mode==='crazy'){await g.fast(.1);await g.press('.tw',20)}await g.quick("['aim','place'].includes(y.phase)",10);if(await g.get("y.phase==='place'"))await g.run('y.confirm()');await g.fast(.3);const bad=[];
        for(const [w,h] of SIZES){await g.size(w,h);await g.fast(.1);for(const v of mode==='tutorial'?['top']:['top','wide']){await view(g,v);const l=await under(g,[...mouths,...cloth]);if(l.length)bad.push(`${v} ${w}x${h}: ${l.slice(0,3).join('; ')} (${l.length})`)}if(mode==='normal'||mode==='practice')await g.p.shot(`win-${mode}-${w}x${h}`)}none(bad)});
    }
    await T('no errors in the console, sizes',()=>T.same(g.p.problems,[]));
  };
  const shots=async g=>{
    await g.start(rich({settings:{quality:'low'}}));await T('the shot itself is never covered: cue ball, line, ball and called pocket, with the power bar, the spin ball and the pocket choice on the screen',async()=>{
      await g.mode('normal');await g.hold();await g.quick("y.phase==='place'",5);const bad=[];let n=0;
      for(const [w,h] of SIZES){await g.size(w,h);for(let k=0;k<6;k++){
        // the 8 somewhere, the cue ball somewhere else, and a pocket it can go into
        const o=await g.get(`(()=>{const {random}=INSIDE.get('math.js'),{shotLine}=INSIDE.get('coach.js'),{free,HX,HZ,POCKETS}=INSIDE.get('table.js'),rnd=random(${w*7+k*131});for(let t=0;t<900;t++){const p=rnd.int(6),x=rnd.range(-1.1,1.1),z=rnd.range(-.5,.5),L=shotLine(x,z,p,rnd.range(.3,1.1),rnd.range(-40,40)),q=POCKETS[p];if((q.mx-x)*q.ax+(q.mz-z)*q.az<.1||Math.abs(L.cue[0])>1.22||Math.abs(L.cue[1])>.59||Math.hypot(L.cue[0]-x,L.cue[1]-z)<.2)continue;return {p,x,z,c:L.cue,g:L.ghost,a:L.angle}}})()`);
        await g.run(`S.queue.length=0;S.brain=S.plan=null;Object.assign(S.match,S.match.fresh(),{breaking:false,hand:false,turn:0,open:false,group:['solid','stripe'],down:[1,2,3,4,5,6,7]});y.lay([{id:0,x:${o.c[0]},z:${o.c[1]}},{id:8,x:${o.x},z:${o.z}}],3);y.fillTray(S.match.down);S.turn();y.angle=${o.a};y.pocket=${o.p};S.hold()`);await g.fast(.05);
        const q=POCKETS[o.p],line=[1,2,3].map(i=>['the aiming line',o.c[0]+(o.g[0]-o.c[0])*i/4,.0286,o.c[1]+(o.g[1]-o.c[1])*i/4,2]);
        for(const v of ['cue','wide','top']){await view(g,v);const l=await under(g,[['the cue ball',o.c[0],.0286,o.c[1],8],['the ball',o.x,.0286,o.z,8],['the place to hit',o.g[0],.0286,o.g[1],6],...line,...(v==='cue'?[]:[['the called pocket',q.x,.04,q.z,8]])]);n++;if(l.length){bad.push(`${v} ${w}x${h} no ${k}: ${l.join('; ')}`);if(bad.length<5)await g.p.shot(`covered-${bad.length}`)}else if(k===0&&v==='cue')await g.p.shot(`win-cue-${w}x${h}`)}}}
      return none(bad,n+' looks')});
    await T('controls while playing: nothing covered, cut off or tiny, also with a called pocket, ball in hand and the tools of Practice',async()=>{
      const bad=[];for(const mode of ['normal','practice','crazy','china','tutorial']){await g.size(1366,768);await g.mode(mode,mode==='tutorial'?{lesson:5}:{});await g.hold();if(mode==='crazy'){await g.fast(.1);await g.press('.tw',20)}await g.fast(1.2);for(const [w,h] of SIZES){await g.size(w,h);await g.fast(.1);if(mode==='practice'&&w<620){const l=await g.look();bad.push(...l.bad.map(t=>`${mode} folded ${w}x${h}: ${t}`));await g.press('[data-k="fold"]',20);await g.fast(.05)}const l=await g.look();bad.push(...l.bad.map(t=>`${mode} ${w}x${h}: ${t}`));if(mode==='practice'&&w<620)await g.press('[data-k="fold"]',20)}}return none(bad)});
    await T('no errors in the console, shots',()=>T.same(g.p.problems,[]));
  };
  await Promise.all([tables(a),shots(b)]);await sleep(1);await Promise.all([a.close(),b.close()]);process.exitCode=T.done()?1:0;
})().catch(e=>{console.log('FAIL  '+(e.stack||e));process.exit(1)});
