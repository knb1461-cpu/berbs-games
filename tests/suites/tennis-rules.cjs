'use strict';
// Table tennis without a page: real sizes, real rules, and rivals that get harder one after the other.
const {suite}=require('../driver.cjs'),{source}=require('../server.cjs');
const Tennis=new Function(source('games/table-tennis/engine.js')+'\nreturn Tennis')();
// Always the same luck, so a failure can be repeated.
const luck=seed=>()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const rival=id=>Tennis.RIVALS.find(r=>r.id===id),near=(a,b,by)=>Math.abs(a-b)<=by;
// Plays until something happens. Returns that event.
function until(m,type,seconds=20){for(let t=0;t<seconds;t+=1/60)for(const e of m.step(1/60))if(e.type===type)return e;throw Error('no "'+type+'" in '+seconds+' seconds')}
(async()=>{const t=suite('Table tennis: the rules and the ball');

  await t('the table, the net and the ball have the official sizes, and the ball bounces the way it should',async()=>{
    t.same([Tennis.HALF*2,Tennis.SIDE*2,Tennis.NET,Tennis.BALL*2],[2.74,1.525,.1525,.04]);
    // Official: dropped from 30 cm onto the table, a ball comes back up to about 23 cm.
    const b={x:0,y:.32,z:-1,vx:0,vy:0,vz:0,ax:0,ay:-9.81,spin:0,side:0};let top=0,hit=false;for(let i=0;i<400;i++){if(Tennis.fly(b,1/240)==='table')hit=true;if(hit&&b.vy>0)top=Math.max(top,b.y-Tennis.BALL)}
    t.ok(near(top,.23,.015),'came back up to '+Math.round(top*100)+' cm');
  });
  await t('topspin makes a shot dip, backspin makes it float and stop, and a planned shot lands where it was planned',async()=>{
    const land=(spin,side=0)=>{const f=Tennis.path(0,.2,-1.6,.4,.9,.5,spin,side),b={x:0,y:.2,z:-1.6,vx:f.vu,vy:f.vy,vz:f.vw,ax:2.4*side,ay:-(9.81+4.6*spin),spin,side};let peak=0;for(let i=0;i<400;i++){peak=Math.max(peak,b.y);const h=Tennis.fly(b,1/240);if(h==='table')return {x:b.x,z:b.z,peak,after:b.vz};if(h)return {h}}};
    for(const s of [-.8,0,.8])for(const side of [-.7,0,.7]){const r=land(s,side);t.ok(!r.h&&near(r.x,.4,.03)&&near(r.z,.9,.04),'spin '+s+' '+side+' landed at '+JSON.stringify(r))}
    t.ok(land(.8).peak>land(0).peak&&land(0).peak>land(-.8).peak,'topspin has to be hit higher to land on the same spot');t.ok(land(.8).after>land(-.8).after,'backspin has to slow down on the table');
  });

  // ---- scoring: the page's own rules are checked against a second, very plain version of them
  await t('two serves each, one each from 10 : 10, eleven points and two ahead, the other one starts the next game',async()=>{
    let matches=0,deuces=0,games=0;
    for(let seed=1;seed<=60;seed++){
      const m=Tennis.create({players:[rival('star'),rival('star')],best:seed%3?1:3,first:seed%2,random:luck(seed)});let points=[0,0],first=seed%2,done=false;
      const server=()=>points[0]>=10&&points[1]>=10?(first+points[0]+points[1])%2:(first+Math.floor((points[0]+points[1])/2))%2,over=()=>Math.max(...points)>=11&&Math.abs(points[0]-points[1])>=2;
      t.same(m.server,first);
      for(let time=0;!done&&time<4000;time+=1/30)for(const e of m.step(1/30)){
        if(e.type==='point'){t.ok(!over(),'a point after the game was over');points[e.to]++;t.same(m.points,points);if(points[0]===10&&points[1]===10)deuces++}
        if(e.type==='ready'){t.ok(!over(),'played on at '+points);t.same(m.server,server(),'serve at '+points)}
        if(e.type==='game'){t.ok(over(),'game over at '+points);games++;points=[0,0];first=1-first}
        if(e.type==='match'){t.ok(over(),'match over at '+points);t.same(m.games[e.to],m.best===3?2:1);t.same(m.sets.length,m.games[0]+m.games[1]);done=true;matches++}
      }
      t.ok(done,'match '+seed+' never ended');
    }
    t.ok(deuces>3&&games>5,'the test saw only '+deuces+' times 10 : 10 and '+games+' extra games');return matches+' matches, '+deuces+' of them reached 10 : 10';
  });
  await t('who gets the point: net, out, a serve on the wrong side, a ball that bounces twice, a let',async()=>{
    // Player one serves; then the test bends the ball, and looks at what the umpire says.
    const serve=(bend,o={})=>{const m=Tennis.create({random:luck(5),...o});m.players[1].reach=0;m.toss(0,{});until(m,'hit');bend(m,m.ball);return m};
    const why=m=>{const e=until(m,'point');return [e.to,e.why]};
    t.same(why(serve((m,b)=>{b.vy=1.2;b.vz=6})),[1,'serve'],'a serve that skips the own half');
    t.same(why(serve((m,b)=>{until(m,'bounce');b.vy=1.4;b.vz=4})),[1,'net'],'a serve into the net');
    t.same(why(serve(()=>{})),[0,'miss'],'a good serve nobody reaches');
    const out=serve(()=>{});out.players[1].reach=.6;out.players[1].bot={...rival('star'),sight:0,miss:0,legs:9,wait:0};until(out,'hit');out.ball.vy=2.5;out.ball.vz=-9;t.same(why(out),[0,'out'],'a return over the end of the table');
    const back=serve(()=>{});back.players[1].reach=.6;back.players[1].bot={...rival('star'),sight:0,miss:0,legs:9,wait:0};until(back,'hit');back.ball.vy=-2;back.ball.vz=-.6;t.same(why(back),[0,'short'],'a return onto the own half');
    const m=serve((m)=>{until(m,'bounce');m.cord=true}),e=until(m,'let');t.same([e.by,m.points],[0,[0,0]],'the net was touched');until(m,'ready');t.same([m.server,m.points],[0,[0,0]],'the same serve again');
  });
  await t('nobody can serve for somebody else, or twice',async()=>{const m=Tennis.create({first:1});t.same([m.toss(0,{}),m.toss(1,{}),m.toss(1,{})],[false,true,false])});

  await t('Rally: every good shot counts, the first miss ends it, and it gets faster',async()=>{
    const m=Tennis.create({mode:'rally',random:luck(9)}),speeds=[];let e;
    for(let time=0;!e&&time<600;time+=1/60){const f=m.phase==='rally'&&m.by===1&&m.foresee(0);m.players[0].input={point:f?{u:f.u,w:f.w}:{u:0,w:-1.6}};m.players[0].reach=m.players[0].hits<60?.3:0;for(const x of m.step(1/60)){if(x.type==='hit'&&x.by===1)speeds.push(x.speed);if(x.type==='match')e=x}}
    t.ok(e&&m.players[0].hits>=60,'ended after '+m.players[0].hits);const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;t.ok(mean(speeds.slice(-15))>mean(speeds.slice(0,15))*1.2,'not faster at the end');t.same(m.points,[0,0]);return m.players[0].hits+' shots';
  });
  await t('keys aim: holding right plays to the right, left to the left, up is faster than down',async()=>{
    const shot=(dx,dz)=>{const m=Tennis.create({mode:'rally',random:luck(3)}),p=m.players[0];let e;for(let time=0;!e&&time<20;time+=1/120){const f=m.phase==='rally'&&m.by===1&&m.far&&m.foresee(0);if(m.phase==='rally'&&m.by===1&&!m.far)p.u=(m.foresee(0)||p).u;p.input=f?{dx,dz}:{};for(const x of m.step(1/120))if(x.type==='hit'&&x.by===0)e=x}const b=until(m,'bounce');return {x:b.x,speed:e.speed}};
    const right=shot(1,0),left=shot(-1,0),up=shot(0,1),down=shot(0,-1);t.ok(right.x>.25&&left.x<-.25,'landed at '+right.x.toFixed(2)+' and '+left.x.toFixed(2));t.ok(up.speed>down.speed*1.25,up.speed+' against '+down.speed);
  });

  await t('two people who do nothing do not play forever, and holding a key while the ball comes does not run past it',async()=>{
    let longest=0;for(let i=1;i<=30;i++){const m=Tennis.create({random:luck(i)});m.toss(0,{});const e=until(m,'point',600);longest=Math.max(longest,e.rally)}t.ok(longest>2&&longest<120,'longest rally without a single key: '+longest);
    let hit=0;for(let i=1;i<=40;i++){const m=Tennis.create({mode:'rally',random:luck(i)}),p=m.players[0];let n=0;for(let time=0;time<12&&!n&&m.phase!=='over';time+=1/60){if(m.by===1&&m.far&&m.phase==='rally')p.input={dx:i%2?1:-1};else{p.input={};if(m.phase==='rally'&&m.by===1)p.u=(m.foresee(0)||p).u}for(const e of m.step(1/60))if(e.type==='hit'&&e.by===0)n++}hit+=n}t.ok(hit>=36,'only '+hit+' of 40 balls were hit with the key held down');return 'longest '+longest+', '+hit+' of 40 hit';
  });
  await t('each rival is better than the one before',async()=>{
    const rate=(a,b)=>{let won=0;for(let i=0;i<40;i++){const m=Tennis.create({players:[rival(a),rival(b)],first:i%2,random:luck(100+i)});until(m,'match',4000);if(m.winner===1)won++}return won/40},ids=Tennis.RIVALS.map(r=>r.id),out=[];
    t.same(ids,['duck','love','pig','star','rage','shush']);
    for(let i=1;i<ids.length;i++){const r=rate(ids[i-1],ids[i]);out.push(ids[i]+' '+Math.round(r*100)+' %');t.ok(r>=.6,ids[i]+' beats '+ids[i-1]+' in only '+Math.round(r*100)+' % of the matches')}
    return out.join(', ');
  });
  await t('nothing odd comes out of long play: the ball stays a number, the players stay at the table',async()=>{
    for(const pair of [['duck','shush'],['pig','rage']]){const m=Tennis.create({players:pair.map(rival),best:3,random:luck(77)});for(let i=0;i<30000&&m.phase!=='over';i++){m.step(i%7?1/60:1/20);const b=m.ball;if(![b.x,b.y,b.z,b.vx,b.vy,b.vz,...m.players.flatMap(p=>[p.u,p.w,p.y])].every(Number.isFinite))throw Error('not a number');for(const p of m.players)if(Math.abs(p.u)>1.31||p.w>-.54||p.w<-2.11)throw Error('player at '+p.u+' '+p.w)}t.same(m.phase,'over')}
  });
  process.exitCode=t.done()?1:0;
})();
