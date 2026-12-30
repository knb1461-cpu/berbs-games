'use strict';
// Takes the seven pictures of the rooms for the Shop from the finished game and writes them to parts/<room>.jpg.
//   node games/pool24z/pictures.cjs [room ids]        needs Chrome or Edge, like the tests
const fs=require('node:fs'),path=require('node:path'),ROOT=path.join(__dirname,'../..'),{launch,sleep}=require(path.join(ROOT,'tests/driver.cjs')),{serve}=require(path.join(ROOT,'tools/serve.cjs')),{build}=require('./build.cjs');
const VIEWS={bay:['green',.3,.13],garage:['green',.34,.12],train:['teal',.42,.1],hangar:['blue',.16,.11],shanghai:['red',.3,.12],reef:['blue',.3,.1],lunar:['graphite',.12,.12]};
(async()=>{
  const want=process.argv.slice(2),ids=Object.keys(VIEWS).filter(id=>!want.length||want.includes(id)),files=await build({test:true,write:false}),extra={};for(const f in files)extra['/games/pool24z/'+f]=files[f];
  const port=9300+process.pid%400,s=await serve({port,extra}),b=await launch({args:['--autoplay-policy=no-user-gesture-required']}),url=`http://localhost:${port}/games/pool24z/`,out=path.join(__dirname,'parts');fs.mkdirSync(out,{recursive:true});
  try{
    const p=await b.open(null,[960,540]);await p.go(url);
    await p.eval(`localStorage.clear();localStorage.setItem('pool24z.save.1',JSON.stringify({v:1,welcomed:true,coins:0,settings:{camera:'wide',quality:'high',ambience:0,music:0,effects:0},owned:{balls:['classic'],cues:['maple'],cloth:['green','blue','red','teal','graphite','violet'],rooms:${JSON.stringify(Object.keys(VIEWS))}}}))`);
    await p.go(url);await p.until('globalThis.INSIDE&&INSIDE.app&&INSIDE.app.stage&&INSIDE.app.ui.loadBox&&INSIDE.app.ui.loadBox.hidden',20000);
    await p.eval(`globalThis.A=INSIDE.app;A.stop=true;A.start('practice',{force:true});document.getElementById('ui').style.visibility='hidden';0`);await sleep(300);
    for(const id of ids){
      const [cloth,yaw,pitch]=VIEWS[id];await p.eval(`(async()=>{await A.dress({balls:'classic',cue:'maple',cloth:'${cloth}',room:'${id}'});const S=A.stage;S.goal=()=>({t:[0,.24,0],yaw:${yaw},pitch:${pitch},dist:2.5,fov:52*Math.PI/180,area:[0,0,0,0]});S.speed=()=>60;for(let i=0;i<70;i++)A.advance(1/30)})()`);await sleep(120);
      const shot=await p.send('Page.captureScreenshot',{format:'jpeg',quality:80,clip:{x:0,y:0,width:960,height:540,scale:.5}});fs.writeFileSync(path.join(out,id+'.jpg'),Buffer.from(shot.data,'base64'));console.log(id.padEnd(9),Math.round(shot.data.length*.75/1024)+' KB');
    }
    if(p.problems.filter(x=>!/404/.test(x)).length)console.log('PROBLEMS',p.problems.slice(0,6).join('\n'));
  }finally{await b.close();s.close();process.exit(0)}
})().catch(e=>{console.error(e);process.exit(1)});
