'use strict';
// Browser tests: opens the site in an invisible Chrome and really clicks, types and plays.
//   node tests/run.cjs                 everything, a few suites side by side
//   node tests/run.cjs menu look       only these (names of the files in tests/suites)
// In the environment: FULL=1 prints every line, SHOTS=<folder> saves pictures, LANES=1 runs one suite after the other,
// LIMIT=1200 gives each suite twenty minutes instead of ten, CHROME and GIT point at those programs.
const {spawn,execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {serve}=require('../tools/serve.cjs'),{build}=require('../tools/build.cjs');
const ORIGINAL='eb63279',LIMIT=(Number(process.env.LIMIT)||600)*1e3; // the last version before the new launcher; the most time one suite may take
// Somebody may be using this computer. Everything the tests start steps aside for other programs (a lower priority is
// handed on to the browsers), and 2 GB of memory stay free.
const SPARE=2e9;try{os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
// How much of the processor other programs are using right now, from 0 to 1.
const times=()=>os.cpus().reduce(([idle,all],{times:t})=>[idle+t.idle,all+t.idle+t.user+t.nice+t.sys+t.irq],[0,0]);
async function busy(){const a=times();await new Promise(r=>setTimeout(r,2000));const b=times();return 1-(b[0]-a[0])/(b[1]-a[1]||1)}

// The upgrade test plays on the original page first, then opens the new one from a folder called beta next to it,
// the way docs/PUBLISHING.md describes. git still has the original.
function originalPage(){
  try{return execFileSync(process.env.GIT||'git',['show',ORIGINAL+':index.html'],{cwd:path.dirname(__dirname),maxBuffer:1e8,stdio:['ignore','pipe','ignore'],windowsHide:true}).toString('utf8')}
  catch{return ''}
}
// Stops a suite that hangs, together with its browsers.
function stop(child){
  if(process.platform==='win32')try{execFileSync('taskkill',['/pid',String(child.pid),'/t','/f'],{stdio:'ignore',windowsHide:true});return}catch{}
  child.kill();
}
function run([name,half],env){
  return new Promise(done=>{
    const child=spawn(process.execPath,[path.join(__dirname,'suites',name+'.cjs'),...(half?[half]:[])],{env,windowsHide:true});
    let out='';child.stdout.on('data',x=>out+=x);child.stderr.on('data',x=>out+=x);
    const timer=setTimeout(()=>{out+='\nSTOPPED '+name+(half?' '+half:'')+' after '+LIMIT/1e3+' seconds';stop(child)},LIMIT);
    // Only an exit code of 0 is good. A program that was stopped has none.
    child.on('close',code=>{clearTimeout(timer);out=out.trim();const lines=out.split('\n'),good=code===0;
      console.log(!good||process.env.FULL?out:lines[0]+'  '+lines[lines.length-1]+(/SKIPPED/.test(out)?'  (part SKIPPED, use FULL=1 to see it)':''));done(good?'':name)});
  });
}
(async()=>{
  const all=fs.readdirSync(path.join(__dirname,'suites')).map(f=>path.basename(f,'.cjs')).sort(),asked=process.argv.slice(2),wrong=asked.filter(n=>!all.includes(n));
  if(wrong.length){console.error('No suite called '+wrong.join(', ')+'. There are: '+all.join(', '));process.exitCode=1;return}
  const jobs=(asked.length?asked:all).flatMap(n=>n==='mini-games'?[[n,'1'],[n,'2']]:[[n]]),start=Date.now(),old=originalPage();
  if(build()!==fs.readFileSync(path.join(path.dirname(__dirname),'index.html'),'utf8')){console.error('index.html is out of date. Run: node tools/build.cjs');process.exitCode=1;return}
  // The tests must never talk to the real account server, so they get the same page without its address.
  const site=build({backend:{url:'',key:''}});
  const server=await serve({port:0,extra:{'/index.html':site,...(old?{'/original.html':old,'/beta/index.html':site}:{})}}),BASE='http://localhost:'+server.address().port+'/';
  const env={...process.env,BASE,OLD_PAGE:old?BASE+'original.html':''},failed=[];
  // Every suite starts its own Chrome with about 700 MB, so only a few at a time: half of what is left of the processor, and
  // what fits in free memory. When it gets tight on the way, all lanes but the first one wait.
  const lanes=Math.max(1,Math.min(Number(process.env.LANES)||5,Math.floor(os.cpus().length/2*(1-await busy())),Math.floor((os.freemem()-SPARE)/7e8))),room=async lane=>{while(lane&&jobs.length&&os.freemem()<SPARE)await new Promise(r=>setTimeout(r,2000))};
  await Promise.all(Array.from({length:lanes},async(_,lane)=>{while(jobs.length){await room(lane);if(!jobs.length)break;const bad=await run(jobs.shift(),env);if(bad)failed.push(bad)}}));
  server.close();
  console.log((failed.length?'FAILED: '+failed.join(', '):'ALL SUITES PASS')+'  ('+Math.round((Date.now()-start)/1e3)+' s, '+lanes+' at a time)');
  process.exitCode=failed.length?1:0;
})();
