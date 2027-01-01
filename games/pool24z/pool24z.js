/* pool24z 0.2 beta, build 2027.01.01.1. Made from games/pool24z/src by build.cjs: change the files there. */
(()=>{'use strict';
const BUILD='202701011';
const defs={},made={};const def=(n,f)=>{defs[n]=f},$=n=>made[n]||(made[n]=defs[n]?defs[n]():(()=>{throw new Error('missing '+n)})());
const P=globalThis.POOL24Z={add(name,f){f(def,$);waits[name]&&waits[name]($(name+'.js'))},load(name,turn){return new Promise((yes,no)=>{waits[name]=yes;const s=document.createElement('script');s.src='parts/'+name.split('/').pop()+'.js?b='+BUILD+(turn?'&t='+turn:'');s.onerror=()=>{s.remove();no(new Error('not loaded: '+name))};document.head.append(s)})}},waits={};
def('data.js',()=>{
const GAME={title:'pool24z',version:'0.2',stage:'beta',build:'2027.01.01.1',update:'The Massive Chaos Update',rev:'2027.01.01.1'};
const CHANGES=[{version:'0.2 beta: The Massive Chaos Update',date:'January 1, 2027',list:['China Mode is now a whole match with 33 chaos events. The three breaks are still there as Break Show','28 new maps, among them seven Backrooms and two secret ones','Six soundtracks with 24Z FM, the radio','Every key can be changed, and the whole game works without a mouse','Cheaper shop, new cues, ball sets, tables, pockets, lights, decals and effects','Achievements, a raised cue for curved shots, and two more lessons']},{version:'0.1 beta',date:'December 30, 2026',list:['First version: Normal, Crazy, China Mode, Practice and Tutorial','Seven rooms, eight ball sets, nine cues, six cloths, 30 hidden secrets','Multiplayer is not part of this version']}];
const PHYSICS={
step:1/120,              // the fixed time step
gravity:9.81,
ballRadius:.028575, ballMass:.17, cueMass:.54,
slide:.2,                // cloth friction while a ball slips
roll:.0115,              // resistance while a ball rolls
spinLoss:20,             // side spin that dies away per second, in radians per second
ballBounce:.96,          // 1 would lose nothing
ballGrip:[.0099,.108,1.088], // friction between balls: least, extra at slow slip, how fast the extra fades
cushionBounce:[.91,.032],// bounce of the rubber, and what it loses per meter per second
cushionGrip:.18, jawBounce:.7,
tipLimit:.5,             // how far off center the cue tip may hit, in ball radiuses
slowest:.12, fastest:6.4,// speed of the cue at the lowest and at the highest power
curve:1.9,               // above 1: gentle shots get more room on the power meter
calmSpeed:.004, calmSpin:.35, calmTime:.1 // below this for that long, a ball lies still
};
const TABLE={
length:2.54, width:1.27,       // between the cushion noses
noseHeight:.0355, cushion:.05, rail:.105, height:.79,
cornerMouth:.127, cornerCut:38, cornerShelf:.03, cornerHole:.062,
sideMouth:.14, sideCut:76, sideShelf:.006, sideHole:.062,
tipRound:.007
};
const MODES=[
{id:'normal',name:'Normal',line:'Clear your group. Call the 8.'},
{id:'crazy',name:'Crazy',line:'Read the twist. Take the shot.'},
{id:'china',name:'China Mode',line:'Eight-ball. Everything else went wrong.'},
{id:'practice',name:'Practice',line:'Set up any shot. Try it again.'},
{id:'tutorial',name:'Tutorial',line:'Learn in eight short lessons.'},
{id:'online',name:'Multiplayer',line:'Coming Soon',locked:true}
];
const RIVALS=[
{id:'rookie',name:'Rookie',line:'Spots the easy ones. Sometimes hits too hard.'},
{id:'regular',name:'Regular',line:'Thinks about where the cue ball stops.'},
{id:'expert',name:'Expert',line:'Cuts, banks, position and nasty leaves.'}
];
const START={coins:100,gift:150,balls:'classic',cue:'maple',cloth:'green',room:'bay'};
const KINDS={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room',tables:'table',pockets:'pocket',lights:'light',decals:'decal',effects:'effect'};
const ITEMS={
balls:[
{id:'classic',name:'Classic',price:0,line:'The set every pool hall has.'},
{id:'retro',name:'Retro 74',price:50,line:'Cream numbers, tired colors, good years.'},
{id:'minimal',name:'Minimalist',price:50,line:'Only a color and a number.'},
{id:'seaglass',name:'Sea Glass',price:75,line:'Frosted by a hundred years of waves.'},
{id:'icecream',name:'Ice Cream',price:100,line:'Fifteen scoops. Not for eating.'},
{id:'candy',name:'Candy Chrome',price:125,line:'Fifteen tiny custom paint jobs.'},
{id:'metallic',name:'Metallic',price:150,line:'Brushed steel under colored lacquer.'},
{id:'marble',name:'Black Marble',price:175,line:'Fine veins under a deep clear coat.'},
{id:'clear',name:'Crystal Clear',price:200,line:'You can almost see the other side.'},
{id:'porcelain',name:'Porcelain Blue',price:225,line:'Hand-painted. Please break anyway.'},
{id:'neon',name:'Neon Circuit',price:250,line:'Glowing rings under smoked resin.'},
{id:'solar',name:'Solar Flare',price:275,line:'Keep away from paper cups.'},
{id:'glitch',name:'Glitch',price:290,line:'These balls are having a moment.'},
{id:'space',name:'Deep Space',price:300,line:'There is a small galaxy in the 9.'}
],
cues:[
{id:'maple',name:'House Maple',price:0,line:'Straight. Honest. Slightly sticky.'},
{id:'chalkblue',name:'Chalk Blue',earned:'Finish all lessons',line:'You learned. It shows.'},
{id:'retrocue',name:'Coin Slot',price:60,line:'One play per game. Joystick not included.'},
{id:'rosewood',name:'Rosewood Brass',price:80,line:'Smells like an old piano.'},
{id:'cone',name:'Waffle Cone',price:100,line:'Holds chalk and two scoops.'},
{id:'carbon',name:'Carbon Ice',price:150,line:'Woven, cold, very quiet.'},
{id:'neoncue',name:'Neon Tube',price:200,line:'Hums a little when nobody plays.'},
{id:'midnight',name:'Midnight Express',price:240,line:'Runs all night, stops at every pocket.'},
{id:'clearcue',name:'Glass Joint',price:250,line:'You can see what you are doing wrong.'},
{id:'level0',name:'Level 0',price:300,line:'It smells like old carpet.'},
{id:'runway',name:'Runway Lights',price:300,line:'Cleared to break.'},
{id:'gold',name:'Solid Gold',price:500,line:'Heavy on the eyes only.'},
{id:'jade',name:'Jade Spiral',price:560,line:'One long carved turn from joint to bumper.'},
{id:'glitchcue',name:'Missing Texture',price:650,line:'The artist left early.'},
{id:'molten',name:'Molten Core',price:800,line:'Cools down in about a million years.'},
{id:'galaxy',name:'Galaxy',price:800,line:'Two hundred billion stars, one tip.'},
{id:'concorde',name:'Mach Two',price:1000,line:'White, pointed, and always late to London.'},
{id:'developer',name:'The Developer',earned:'Open the secret room',line:'It compiles on the first try.',secret:true},
{id:'afterhours',name:'After Hours',earned:'Find all 30 secrets',secret:true,line:'Thirty little symbols. You know every one.'}
],
cloth:[
{id:'green',name:'Tournament Green',price:0,color:'#12784a'},
{id:'blue',name:'Electric Blue',price:0,color:'#1766bf'},
{id:'tan',name:'Desert Tan',price:25,color:'#a5814f'},
{id:'olive',name:'Old Olive',price:25,color:'#5c6a2b'},
{id:'red',name:'Wine Red',price:60,color:'#8a1a2f'},
{id:'teal',name:'Deep Teal',price:60,color:'#0c6a70'},
{id:'graphite',name:'Graphite',price:60,color:'#3d434c'},
{id:'violet',name:'Violet',price:60,color:'#5a34a3'},
{id:'pink',name:'Arcade Pink',price:80,color:'#b8337f'},
{id:'yellow',name:'Level 0 Yellow',price:90,color:'#a8902f'},
{id:'ink',name:'Midnight Ink',price:100,color:'#1a1d35'}
],
tables:[
{id:'house',name:'House Walnut',price:0,line:'The table as it came.'},
{id:'oak',name:'Light Oak',price:100,line:'Bright wood, calm hands.',style:{wood:'#b98d55',body:'#8f6636',rough:.36,trim:'#c9a45a'}},
{id:'ebony',name:'Ebony',price:150,line:'So dark it has its own night.',style:{wood:'#1d181a',body:'#131012',rough:.2,trim:'#b9bec6',inlay:'#f3eee0'}},
{id:'cherry',name:'Cherry',price:200,line:'Red wood, warm lamp.',style:{wood:'#8a2f1e',body:'#571a12',rough:.22,trim:'#d8a848'}},
{id:'snow',name:'White Lacquer',price:250,line:'No drinks on this one. Really.',style:{wood:'#e6e8ea',body:'#cfd3d8',layer:'plain',rough:.1,trim:'#aeb6bf',inlay:'#20242b'}},
{id:'arcade',name:'Arcade Violet',price:300,line:'Insert coin. Or do not.',style:{wood:'#4a2a9c',body:'#1c1338',layer:'plain',rough:.14,trim:'#20d8e8',trimMetal:.7,trimRough:.2,inlay:'#ff5fd2',inlayGlow:1.2}},
{id:'chrome',name:'Brushed Chrome',price:400,line:'A kitchen, but fast.',style:{wood:'#b4bcc4',body:'#7c858e',layer:'brushed',woodMetal:1,rough:.3,trim:'#e8edf2',trimRough:.14,inlay:'#14181d'}},
{id:'royal',name:'Royal Gold',price:500,line:'The frame of a very serious painting.',style:{wood:'#20141c',body:'#2c1a22',layer:'marble',rough:.08,trim:'#f0c352',trimRough:.12,inlay:'#ffe7a0',inlayGlow:.25}}
],
pockets:[
{id:'leather',name:'Brass and Leather',price:0,line:'The classic.'},
{id:'black',name:'Night Rings',price:100,line:'Dark metal, quiet corners.',color:[.12,.12,.15],ring:{color:'#2b2d34',r:.24}},
{id:'copper',name:'Copper',price:125,line:'Goes green in fifty years.',color:[1,.52,.32],ring:{color:'#c8693c',r:.24}},
{id:'mint',name:'Mint Light',price:200,line:'Every pocket glows a little.',color:[.3,.95,.78],glow:.8,ring:{color:'#6ff5d2',glow:1.8}},
{id:'purple',name:'Purple Light',price:200,line:'As if the pockets had a party.',color:[.62,.3,1],glow:.9,ring:{color:'#b07aff',glow:1.9}},
{id:'portal',name:'Portals',price:350,line:'Nobody has come back to complain.',color:[1,.55,.15],glow:1.1,swirl:true,ring:{color:'#ff9a3a',glow:2.2}}
],
lights:[
{id:'none',name:'No extra light',price:0,line:'Just the lamp.'},
{id:'violet',name:'Violet Glow',price:100,line:'A strip under the frame.',color:[.55,.25,1]},
{id:'mint',name:'Mint Glow',price:100,line:'Fresh.',color:[.25,1,.75]},
{id:'ember',name:'Ember Glow',price:150,line:'Like a fire that is very well behaved.',color:[1,.42,.12]},
{id:'rainbow',name:'Slow Rainbow',price:300,line:'Every color, one after the other.',color:null}
],
decals:[
{id:'none',name:'Plain cloth',price:0,line:'Nothing on it but chalk.'},
{id:'eight',name:'Big Eight',price:100,line:'In case you forget what this is about.'},
{id:'moon',name:'Thin Moon',price:100,line:'The sign of the house.'},
{id:'bolt',name:'Lightning',price:125,line:'Two bolts and a lot of confidence.'},
{id:'grid',name:'Synth Grid',price:175,line:'Drive into the sunset, slowly.'},
{id:'stars',name:'Star Map',price:175,line:'None of these stars exist.'},
{id:'arrow',name:'This Way Up',price:150,line:'For very lost cue balls.'}
],
effects:[
{id:'none',name:'Just chalk',price:0,line:'A little blue dust.'},
{id:'puff',name:'Cloud of Chalk',price:100,line:'Much more chalk than needed.'},
{id:'sparks',name:'Sparks',price:200,line:'When balls hit hard.'},
{id:'confetti',name:'Confetti',price:250,line:'For every ball that drops.'},
{id:'comet',name:'Comet Tail',price:400,line:'The cue ball leaves a trail.'},
{id:'shock',name:'Shockwave',price:550,line:'A ring runs over the cloth.'},
{id:'glitch',name:'Broken Pixels',price:750,line:'The pocket forgets how to draw.'}
],
rooms:[
{id:'hall',name:'Classic Pool Hall',price:0,cat:'Classic',part:'town',line:'Green walls, old wood, a jukebox with opinions.',events:'The jukebox throws its records.'},
{id:'garage',name:'Garage',price:0,cat:'Classic',line:'Open door, half a coupe, orange sunset.',events:'The coupe is not the only car in here. Most crashes happen on this map.'},
{id:'bay',name:'Bay Lights',price:0,cat:'Classic',line:'A late-night hall above San Francisco Bay.',events:'Rush hour: small cars often drive over the cloth.'},
{id:'arcade',name:'Retro Arcade',price:100,cat:'Entertainment',part:'town',line:'Forty machines and no change.',events:'Every machine pays out its tokens at once.'},
{id:'cafeteria',name:'School Cafeteria',price:150,cat:'Urban',part:'town',line:'Square pizza, round balls.',events:'A food fight with square pizza.'},
{id:'basement',name:'Underground Basement',price:200,cat:'Urban',part:'town',line:'Do not touch the big pipe.',events:'Somebody touches the big pipe, and it bursts.'},
{id:'rooftop',name:'Rooftop',price:250,cat:'Urban',part:'town',line:'Lights on a string, a city below.',events:'Helicopters have it easy up here and come more often.'},
{id:'japan',name:'Japanese Arcade',price:300,cat:'Entertainment',part:'city',line:'Claw machines, drums, and very bright tiles.',events:'The claw machines let go of all their prizes.'},
{id:'train',name:'Last Train',price:300,cat:'Urban',line:'A closed platform. The trains did not get the note.',events:'The platform fills up, and everybody wants through one door.'},
{id:'mansion',name:'Luxury Mansion',price:350,cat:'Luxury',part:'city',line:'A fireplace, a piano, and a founder in oil.',events:'A house full of guests who were not invited.'},
{id:'mall',name:'Abandoned Mall',price:400,cat:'Urban',part:'city',line:'Closed forever. Back in five minutes.',events:'Shopping carts roll by themselves, and somebody walks upstairs.'},
{id:'hangar',name:'Hangar 08',price:440,cat:'Classic',line:'A little airfield at blue hour.',events:'Miniature airplanes take off from the cloth.'},
{id:'club',name:'Neon Nightclub',price:450,cat:'Entertainment',part:'city',line:'The floor glows and the bar knows your name.',events:'The disco takes over, and the floor fills up.'},
{id:'airport',name:'Airport Terminal',price:500,cat:'Urban',part:'city',line:'Gate 24. Boarding since 1998.',events:'Luggage carts, tiny airplanes and announcements nobody asked for.'},
{id:'lounge',name:'Casino Lounge',price:550,cat:'Luxury',part:'fun',line:'All glitter, no gambling. The machines are made of wood.',events:'Giant dice and a rain of paper money.'},
{id:'queen',name:'Dairy Queen',price:600,cat:'Entertainment',part:'fun',line:'A parody of an ice cream place. The table is the special.',events:'Talking mouths, flying ice cream and dancing employees.'},
{id:'shanghai',name:'Shanghai Midnight',price:600,cat:'Luxury',line:'Glass, red velvet, and the river below.',events:'Loose lanterns rise over the river.'},
{id:'chinatown',name:'Chinatown Rooftop',price:650,cat:'Urban',part:'fun',line:'Lanterns, noodles, and steam from the kitchen below.',events:'The lanterns come loose and fly away.'},
{id:'hub',name:'Backrooms Hub',price:750,cat:'Backrooms',part:'deep',line:'Many doors. None of them is the right one.',events:'Every Backrooms event can come through these doors.'},
{id:'lab',name:'Underwater Laboratory',price:800,cat:'Space',part:'far',line:'The pressure is on.',events:'A school of fish and a lot of bubbles, inside.'},
{id:'reef',name:'Glass Reef',price:840,cat:'Luxury',line:'The best seat under the sea.',events:'The fish come in, and they have questions.'},
{id:'stage',name:'Concert Stage',price:900,cat:'Entertainment',part:'fun',line:'Sold out. They came for the 8-ball.',events:'A very famous guest, concert lights, and a crowd that dances.'},
{id:'moonbase',name:'Moon Base',price:1000,cat:'Space',part:'far',line:'One small step, one long bank shot.',events:'Gravity takes a break, and balls float.'},
{id:'lunar',name:'Lunar Club',price:1200,cat:'Space',line:'The Earth comes up behind the bar.',events:'Low gravity for one shot, and balls that float through the bar.'},
{id:'apartment',name:'Overcrowded Apartment',price:1250,cat:'Urban',part:'far',line:'One bathroom. Forty-one roommates.',events:'Everybody comes home at the same time.'},
{id:'broken',name:'Broken Reality',price:1500,cat:'Space',part:'far',line:'Seven rooms tried to be one room.',events:'Rooms merge, furniture doubles, and the world glitches.'},
{id:'level0',name:'Level 0: Yellow Rooms',price:100,cat:'Backrooms',part:'deep',line:'The hum. The carpet. The yellow.',events:'The table falls through the floor. Somebody very famous got lost here.'},
{id:'level1',name:'Level 1: Abandoned Warehouse',price:150,cat:'Backrooms',part:'deep',line:'Concrete, fog, and boxes without a name.',events:'The lights go out for a moment, and a car looks for the exit.'},
{id:'level2',name:'Level 2: Pipe Dreams',price:200,cat:'Backrooms',part:'deep',line:'It is hot, and the pipes are talking.',events:'A mouth in the wall, and hundreds of people who only wanted to find the exit.'},
{id:'level37',name:'Level 37: Poolrooms',price:250,cat:'Backrooms',part:'deep',line:'White tiles, warm water, no lifeguard.',events:'Somebody very tall wants to play a round. It prefers stripes.'},
{id:'level94',name:'Level 94: Motion',price:300,cat:'Backrooms',part:'deep',line:'A cartoon town that waves back.',events:'Rooms inside of rooms inside of rooms, and a table that falls through the ground.'},
{id:'level188',name:'Level 188: Endless Windows',price:350,cat:'Backrooms',part:'deep',line:'A courtyard. Somebody is always looking.',events:'All windows open an eye and look at you.'},
{id:'levelrun',name:'Level !: Run For Your Life',price:400,cat:'Backrooms',part:'deep',line:'Red light, long hallway, short legs.',events:'A giant 8-ball chases everybody down the hallway.'},
{id:'exit',name:'The Exit',cat:'Secret',part:'home',secret:true,open:'Win a match on every Backrooms map',line:'Grass, wind, and no walls at all.',events:'Almost none. It is nice here.'},
{id:'kristoff',name:"Kristoff's Room",cat:'Developer',part:'home',secret:true,open:'Type the right name into the code box',line:'Four screens, one Concorde, and a table that just fits.',note:'Draft: built from a list of what is in the room, not from photos. The layout is not confirmed yet.',events:'The Concorde grows up. The screens start to talk.'}
]
};;
const PAY={
normal:{win:100,loss:25,perfect:25,quick:4},
crazy:{win:150,loss:25,goal:1500},
china:{win:200,loss:25,perfect:25,quick:4},
breaks:{run:10,breakHit:10,pointsPerCoin:100,most:20},
tutorial:100, secret:25, login:50
};
const CRAZY={shots:10,every:3,ball:100,mostCombo:5,bank:50,shotLeft:200,scratch:100,post:25,speedCap:9};
const CHINA={breaks:3,bullseye:300,pot:150,clean:100,trigger:250,show:150,realTime:.6};
const CHALLENGES=[
{id:'bank2',coins:50,goal:2,text:'Make 2 bank shots',on:'bank'},
{id:'pots10',coins:50,goal:10,text:'Pot 10 balls in Normal',on:'pot'},
{id:'practice5',coins:50,goal:5,text:'Land the cue ball in 5 target circles in Practice',on:'target'},
{id:'china2',coins:50,goal:2,text:'Hit 2 breaks in China Mode',on:'chinaHit'},
{id:'twists3',coins:75,goal:3,text:'Trigger 3 different Crazy twists',on:'twist',distinct:true},
{id:'run3',coins:75,goal:3,text:'Pot 3 balls in a row in Normal',on:'streak',best:true},
{id:'combo3',coins:75,goal:1,text:'Pot 3 balls with one Crazy shot',on:'combo3'},
{id:'bull',coins:75,goal:1,text:'Score 250 precision points with one China Mode break',on:'bull'},
{id:'clean',coins:100,goal:1,text:'Win a rack without scratching',on:'cleanWin'},
{id:'clear',coins:100,goal:1,text:'Clear the table in Crazy',on:'crazyClear'},
{id:'win2',coins:100,goal:2,text:'Win 2 racks against Regular or Expert',on:'winHard'},
{id:'score2500',coins:100,goal:2500,text:'Score 2,500 points in one Crazy run',on:'crazyScore',best:true}
];
const QUALITY={
potato:{name:'Potato',pixels:960*540,scale:1,shadow:256,balls:[24,14],lamps:1,detail:0,particles:90,crowd:.15,far:2.6,photo:false},
low:{name:'Low',pixels:1280*720,scale:1,shadow:512,balls:[32,20],lamps:1,detail:0,particles:220,crowd:.35,far:3.6},
mid:{name:'Medium',pixels:1600*900,scale:1.25,shadow:1024,balls:[48,30],lamps:3,detail:1,particles:420,crowd:.65,far:5},
high:{name:'High',pixels:2560*1440,scale:2,shadow:2048,balls:[64,40],lamps:3,detail:2,particles:700,crowd:1,far:8},
ultra:{name:'Ultra',pixels:3840*2160,scale:2.5,shadow:3072,balls:[80,52],lamps:3,detail:2,particles:1100,crowd:1.6,far:14}
};
return {CHALLENGES,CHANGES,CHINA,CRAZY,GAME,ITEMS,KINDS,MODES,PAY,PHYSICS,QUALITY,RIVALS,START,TABLE}});
def('gl.js',()=>{
class GPU{
constructor(canvas){
this.canvas=canvas;this.all=new Set();this.lost=false;this.onlost=this.onback=null;this.calls=0;this.tris=0;this.left=0;
const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:true,powerPreference:'high-performance'});
if(!gl)throw new Error('no-webgl2');
this.start();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onlost&&this.onlost()});
canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.start();for(const r of this.all)r.make();this.onback&&this.onback()});
}
start(){
const gl=this.gl;this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');this.maxAniso=this.aniso?gl.getParameter(this.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
this.side=gl.getExtension('KHR_parallel_shader_compile');gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.depthFunc(gl.LEQUAL);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);this.program=null;this.blendMode='';this.units=[];
}
name(){const gl=this.gl,e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
finished(p){return !this.side||this.gl.isContextLost()||!!this.gl.getProgramParameter(p.id,this.side.COMPLETION_STATUS_KHR)}
keep(r){this.all.add(r);r.make();return r}
drop(r){if(!r)return;this.all.delete(r);if(!this.lost)r.free()}
blend(mode){
if(mode===this.blendMode)return;const gl=this.gl;this.blendMode=mode;
if(mode==='off'){gl.disable(gl.BLEND);gl.depthMask(true);return}
gl.enable(gl.BLEND);gl.depthMask(false);
if(mode==='mix')gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);else if(mode==='add')gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
else if(mode==='darken')gl.blendFunc(gl.ZERO,gl.SRC_COLOR);else gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
bind(unit,texture){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(texture.target,texture.id)}
}
class Program{
constructor(gpu,name,vs,fs){this.gpu=gpu;this.name=name;this.vs=vs;this.fs=fs;gpu.keep(this)}
make(){
const gl=this.gpu.gl,part=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler3D;precision highp sampler2DShadow;\n'+text);gl.compileShader(s);return s};
const a=part(gl.VERTEX_SHADER,this.vs),b=part(gl.FRAGMENT_SHADER,this.fs),p=this.id=gl.createProgram();
gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);this.parts=[a,b];this.set=null;
}
ready(){
if(this.set)return;const gl=this.gpu.gl,p=this.id;
if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost()){const why=this.parts.map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(p);throw new Error('shader '+this.name+': '+why)}
const block=gl.getUniformBlockIndex(p,'Frame');if(block!==gl.INVALID_INDEX)gl.uniformBlockBinding(p,block,0);
this.set={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);let unit=0;
for(let i=0;i<n;i++){
const u=gl.getActiveUniform(p,i);if(!u)continue;const name=u.name.replace('[0]',''),at=gl.getUniformLocation(p,u.name),list=u.size>1;
const f={[gl.FLOAT]:v=>list?gl.uniform1fv(at,v):gl.uniform1f(at,v),[gl.INT]:v=>list?gl.uniform1iv(at,v):gl.uniform1i(at,v),[gl.BOOL]:v=>gl.uniform1i(at,v?1:0),
[gl.FLOAT_VEC2]:v=>gl.uniform2fv(at,v),[gl.FLOAT_VEC3]:v=>gl.uniform3fv(at,v),[gl.FLOAT_VEC4]:v=>gl.uniform4fv(at,v),[gl.FLOAT_MAT3]:v=>gl.uniformMatrix3fv(at,false,v),[gl.FLOAT_MAT4]:v=>gl.uniformMatrix4fv(at,false,v)}[u.type];
if(f)this.set[name]=f;else{const k=unit++;gl.useProgram(p);this.gpu.program=p;gl.uniform1i(at,k);this.set[name]=t=>this.gpu.bind(k,t)}
}
}
use(values){this.ready();const g=this.gpu;if(g.program!==this.id){g.program=this.id;g.gl.useProgram(this.id)}if(values)this.with(values);return this}
with(values){const s=this.set;for(const k in values){const f=s[k];if(f)f(values[k])}return this}
free(){const gl=this.gpu.gl;gl.deleteProgram(this.id);this.parts.forEach(s=>gl.deleteShader(s))}
}
const SIZES={float:4,byte:1,ubyte:1,short:2,ushort:2};
class Shape{
constructor(gpu,{layout,data,index=null,moving=false,each=null,mode='tris',room=0}){Object.assign(this,{gpu,layout,data,index,moving,each,mode,room});this.count=index?index.length:0;gpu.keep(this)}
make(){
const gl=this.gpu.gl,put=(layout,step)=>{
const types={float:gl.FLOAT,byte:gl.BYTE,ubyte:gl.UNSIGNED_BYTE,short:gl.SHORT,ushort:gl.UNSIGNED_SHORT},stride=layout.reduce((s,l)=>s+l[1]*SIZES[l[2]],0);let at=0;
for(const [place,n,type,norm,whole] of layout){gl.enableVertexAttribArray(place);if(whole)gl.vertexAttribIPointer(place,n,types[type],stride,at);else gl.vertexAttribPointer(place,n,types[type],!!norm,stride,at);if(step)gl.vertexAttribDivisor(place,step);at+=n*SIZES[type]}
return stride;
};
this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);this.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);
if(this.data)gl.bufferData(gl.ARRAY_BUFFER,this.data,this.moving?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);else gl.bufferData(gl.ARRAY_BUFFER,this.room,gl.DYNAMIC_DRAW);
this.stride=put(this.layout,0);if(!this.index)this.count=this.data?this.data.byteLength/this.stride:0;
if(this.index){this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,this.index,gl.STATIC_DRAW)}
if(this.each){this.eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferData(gl.ARRAY_BUFFER,this.each.room,gl.DYNAMIC_DRAW);put(this.each.layout,1)}
gl.bindVertexArray(null);
}
fill(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
fillEach(array,n=array.length){const gl=this.gpu.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.eb);gl.bufferSubData(gl.ARRAY_BUFFER,0,array,0,n)}
draw(count=this.count,from=0,copies=0){
if(!count)return;const gl=this.gpu.gl,mode=this.mode==='strip'?gl.TRIANGLE_STRIP:gl.TRIANGLES;gl.bindVertexArray(this.vao);this.gpu.calls++;this.gpu.tris+=count/3*(copies||1);
if(this.index){const big=this.index.BYTES_PER_ELEMENT===4,type=big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,at=from*(big?4:2);if(copies)gl.drawElementsInstanced(mode,count,type,at,copies);else gl.drawElements(mode,count,type,at)}
else if(copies)gl.drawArraysInstanced(mode,from,count,copies);else gl.drawArrays(mode,from,count);
}
free(){const gl=this.gpu.gl;gl.deleteVertexArray(this.vao);for(const b of [this.vb,this.ib,this.eb])if(b)gl.deleteBuffer(b)}
}
class Texture{
constructor(gpu,o){this.gpu=gpu;Object.assign(this,{kind:'2d',w:1,h:1,d:1,repeat:false,mips:true,smooth:true,srgb:false,aniso:true,source:null},o);const gl=gpu.gl;this.target={array:gl.TEXTURE_2D_ARRAY,'3d':gl.TEXTURE_3D,cube:gl.TEXTURE_CUBE_MAP}[this.kind]||gl.TEXTURE_2D;gpu.keep(this)}
make(){
const gl=this.gpu.gl,t=this.target,wrap=this.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;this.id=gl.createTexture();gl.bindTexture(t,this.id);this.levels=this.mips?Math.floor(Math.log2(Math.max(this.w,this.h)))+1:1;
const inside=this.kind==='depth'?gl.DEPTH_COMPONENT24:this.srgb?gl.SRGB8_ALPHA8:gl.RGBA8;
if(this.kind==='array'||this.kind==='3d')gl.texStorage3D(t,this.levels,inside,this.w,this.h,this.d);else if(!this.plain)gl.texStorage2D(t,this.levels,inside,this.w,this.h);
gl.texParameteri(t,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(t,gl.TEXTURE_WRAP_T,wrap);if(this.kind==='3d')gl.texParameteri(t,gl.TEXTURE_WRAP_R,wrap);
gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,this.smooth?gl.LINEAR:gl.NEAREST);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,this.mips?gl.LINEAR_MIPMAP_LINEAR:this.smooth?gl.LINEAR:gl.NEAREST);
if(this.kind==='depth'){gl.texParameteri(t,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(t,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)}
if(this.aniso&&this.mips&&this.gpu.aniso&&this.kind!=='3d'&&this.kind!=='cube')gl.texParameterf(t,this.gpu.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,this.gpu.maxAniso));
if(this.source)this.put(this.source);
}
put(source){
const gl=this.gpu.gl,t=this.target;this.source=source;gl.bindTexture(t,this.id);
if(this.kind==='array')source.forEach((s,i)=>s&&(s.data||s.BYTES_PER_ELEMENT?gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s.data||s):gl.texSubImage3D(t,0,0,0,i,this.w,this.h,1,gl.RGBA,gl.UNSIGNED_BYTE,s)));
else if(this.kind==='3d')gl.texSubImage3D(t,0,0,0,0,this.w,this.h,this.d,gl.RGBA,gl.UNSIGNED_BYTE,source);
else if(source.BYTES_PER_ELEMENT)gl.texSubImage2D(t,0,0,0,this.w,this.h,gl.RGBA,gl.UNSIGNED_BYTE,source);
else gl.texSubImage2D(t,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
if(this.mips)gl.generateMipmap(t);return this;
}
mip(){const gl=this.gpu.gl;gl.bindTexture(this.target,this.id);gl.generateMipmap(this.target)}
free(){this.gpu.gl.deleteTexture(this.id)}
}
class Target{
constructor(gpu,{color=null,depth=null,w,h,plain=false}){Object.assign(this,{gpu,color,depth,w,h,plain});gpu.keep(this)}   // plain: only color
make(){
const gl=this.gpu.gl;this.id=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);
if(this.depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.depth.id,0);
else if(!this.plain){this.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,this.w,this.h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.rb)}
if(this.color&&this.color.kind!=='cube')gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.color.id,0);
if(!this.color){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
begin(face=-1){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,this.id);if(face>=0)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+face,this.color.id,0);gl.viewport(0,0,this.w,this.h)}
end(){const gl=this.gpu.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
free(){const gl=this.gpu.gl;gl.deleteFramebuffer(this.id);if(this.rb)gl.deleteRenderbuffer(this.rb)}
}
return {GPU,Program,Shape,Target,Texture}});
def('math.js',()=>{
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const part=(a,b,v)=>clamp((v-a)/(b-a),0,1);
const deg=a=>a*Math.PI/180;
const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
const ease={
in:t=>t*t,out:t=>1-(1-t)*(1-t),both:t=>t*t*(3-2*t),
back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,
bounce:t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375},
spring:t=>1-Math.exp(-6*t)*Math.cos(14*t)
};
function random(seed){
let a=seed>>>0;const next=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
next.range=(lo,hi)=>lo+(hi-lo)*next();next.int=n=>Math.floor(next()*n);next.pick=l=>l[next.int(l.length)];
next.shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=next.int(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
next.bell=()=>{const u=1-next(),v=next();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v)};
return next;
}
const newSeed=()=>Math.floor(Math.random()*4294967296)>>>0;
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const size=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const l=size(a)||1;return [a[0]/l,a[1]/l,a[2]/l]},blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const M4={
one:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
mul(a,b,o=new Float32Array(16)){
for(let c=0;c<16;c+=4){const x=b[c],y=b[c+1],z=b[c+2],w=b[c+3];for(let r=0;r<4;r++)o[c+r]=a[r]*x+a[r+4]*y+a[r+8]*z+a[r+12]*w}
return o;
},
set(o,x,y,z,q,sx=1,sy=sx,sz=sx){
const [a,b,c,w]=q,x2=a+a,y2=b+b,z2=c+c,xx=a*x2,xy=a*y2,xz=a*z2,yy=b*y2,yz=b*z2,zz=c*z2,wx=w*x2,wy=w*y2,wz=w*z2;
o[0]=(1-yy-zz)*sx;o[1]=(xy+wz)*sx;o[2]=(xz-wy)*sx;o[3]=0;o[4]=(xy-wz)*sy;o[5]=(1-xx-zz)*sy;o[6]=(yz+wx)*sy;o[7]=0;
o[8]=(xz+wy)*sz;o[9]=(yz-wx)*sz;o[10]=(1-xx-yy)*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o;
},
view(o,eye,at,up=[0,1,0]){
const f=unit(sub(at,eye)),s=unit(cross(f,up)),u=cross(s,f);
o[0]=s[0];o[1]=u[0];o[2]=-f[0];o[3]=0;o[4]=s[1];o[5]=u[1];o[6]=-f[1];o[7]=0;o[8]=s[2];o[9]=u[2];o[10]=-f[2];o[11]=0;
o[12]=-dot(s,eye);o[13]=-dot(u,eye);o[14]=dot(f,eye);o[15]=1;return o;
},
lens(o,fov,aspect,near,far,shiftX=0,shiftY=0){
const f=1/Math.tan(fov/2);o.fill(0);o[0]=f/aspect;o[5]=f;o[8]=shiftX;o[9]=shiftY;o[10]=(far+near)/(near-far);o[11]=-1;o[14]=2*far*near/(near-far);return o;
},
flat(o,l,r,b,t,n,f){o.fill(0);o[0]=2/(r-l);o[5]=2/(t-b);o[10]=-2/(f-n);o[12]=-(r+l)/(r-l);o[13]=-(t+b)/(t-b);o[14]=-(f+n)/(f-n);o[15]=1;return o},
flip(m,o=new Float32Array(16)){
const a=m[0],b=m[1],c=m[2],d=m[3],e=m[4],f=m[5],g=m[6],h=m[7],i=m[8],j=m[9],k=m[10],l=m[11],p=m[12],q=m[13],r=m[14],s=m[15];
const A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*q-j*p,H=i*r-k*p,I=i*s-l*p,J=j*r-k*q,K=j*s-l*q,L=k*s-l*r;
let t=A*L-B*K+C*J+D*I-E*H+F*G;if(!t)return o;t=1/t;
o[0]=(f*L-g*K+h*J)*t;o[1]=(c*K-b*L-d*J)*t;o[2]=(q*F-r*E+s*D)*t;o[3]=(k*E-j*F-l*D)*t;o[4]=(g*I-e*L-h*H)*t;o[5]=(a*L-c*I+d*H)*t;o[6]=(r*C-p*F-s*B)*t;o[7]=(i*F-k*C+l*B)*t;
o[8]=(e*K-f*I+h*G)*t;o[9]=(b*I-a*K-d*G)*t;o[10]=(p*E-q*C+s*A)*t;o[11]=(j*C-i*E-l*A)*t;o[12]=(f*H-e*J-g*G)*t;o[13]=(a*J-b*H+c*G)*t;o[14]=(q*B-p*D-r*A)*t;o[15]=(i*D-j*B+k*A)*t;return o;
},
point:(m,p,w=1)=>{const [x,y,z]=p,k=(m[3]*x+m[7]*y+m[11]*z+m[15]*w)||1;return [(m[0]*x+m[4]*y+m[8]*z+m[12]*w)/k,(m[1]*x+m[5]*y+m[9]*z+m[13]*w)/k,(m[2]*x+m[6]*y+m[10]*z+m[14]*w)/k,k]}
};
const Q={
one:()=>[0,0,0,1],
axis(ax,ay,az,a){const l=Math.hypot(ax,ay,az)||1,s=Math.sin(a/2)/l;return [ax*s,ay*s,az*s,Math.cos(a/2)]},
mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],
euler:(x,y,z)=>Q.mul(Q.mul(Q.axis(0,1,0,y),Q.axis(1,0,0,x)),Q.axis(0,0,1,z)),
spin:(q,v)=>{const [x,y,z,w]=q,tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);return [v[0]+w*tx+y*tz-z*ty,v[1]+w*ty+z*tx-x*tz,v[2]+w*tz+x*ty-y*tx]},
between(a,b){a=unit(a);b=unit(b);const d=dot(a,b);if(d<-.99999){const c=Math.abs(a[0])<.9?[1,0,0]:[0,1,0],x=unit(cross(a,c));return [x[0],x[1],x[2],0]}const c=cross(a,b),w=1+d,l=Math.hypot(c[0],c[1],c[2],w);return [c[0]/l,c[1]/l,c[2]/l,w/l]},
blend(a,b,t){let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];const s=d<0?-1:1,q=[mix(a[0],b[0]*s,t),mix(a[1],b[1]*s,t),mix(a[2],b[2]*s,t),mix(a[3],b[3]*s,t)],l=Math.hypot(...q)||1;return [q[0]/l,q[1]/l,q[2]/l,q[3]/l]}
};
function track(keys,t,how=ease.both){
if(t<=keys[0][0])return keys[0].slice(1);const last=keys[keys.length-1];if(t>=last[0])return last.slice(1);
let i=1;while(keys[i][0]<t)i++;const a=keys[i-1],b=keys[i],k=how((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,n)=>mix(v,b[n+1],k));
}
return {M4,Q,TAU,add,blend,clamp,cross,deg,dot,ease,hash,mix,mul,newSeed,part,random,size,smooth,sub,track,unit,wrap}});
def('mesh.js',()=>{
const {Q,TAU,clamp,cross,dot,sub,unit,size,mix}=$('math.js');
const LAYERS={plain:1,wood:1.1,planks:2,brick:1.2,concrete:2.4,tile:.9,brushed:.5,leather:.5,velvet:.35,plaster:2,stone:2.4,ribs:.8,plate:.6,windows:12,carbon:.09,marble:1.4,rust:1.6,carpet:1.2};
const NAMES=Object.keys(LAYERS),SIGN=255;
const layerOf=name=>name==='sign'?SIGN:Math.max(0,NAMES.indexOf(name));
const hex=c=>{if(typeof c!=='string')return c;const n=parseInt(c.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
const LAYOUT=[[0,3,'float'],[1,4,'byte',true],[2,4,'ubyte',true],[3,4,'ubyte'],[4,2,'float'],[5,4,'ubyte',true]],BYTES=36;
class Mesh{
constructor({cut=.7}={}){
this.pos=[];this.nor=[];this.col=[];this.mat=[];this.uv=[];this.tri=[];this.bones=null;this.cut=cut;this.stack=[];
this.q=[0,0,0,1];this.t=[0,0,0];this.s=[1,1,1];this.now={c:[200,200,200],g:0,r:.7,m:0,t:0,w:1,f:0,b:0};
}
get count(){return this.pos.length/3}
move(x,y,z){const p=Q.spin(this.q,[x*this.s[0],y*this.s[1],z*this.s[2]]);this.t=[this.t[0]+p[0],this.t[1]+p[1],this.t[2]+p[2]];return this}
turn(x,y,z){this.q=Q.mul(this.q,Q.euler(x,y,z));return this}
scale(x,y=x,z=x){this.s=[this.s[0]*x,this.s[1]*y,this.s[2]*z];return this}
in(fn,x=0,y=0,z=0,rx=0,ry=0,rz=0){this.stack.push([this.q,this.t,this.s,this.now]);this.now={...this.now};if(x||y||z)this.move(x,y,z);if(rx||ry||rz)this.turn(rx,ry,rz);fn(this);[this.q,this.t,this.s,this.now]=this.stack.pop();return this}
loose(fn,name='',more=[]){const from=this.tri.length,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let i=this.pos.length;fn(this);for(;i<this.pos.length;i++){const k=i%3,v=this.pos[i];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}for(const p of more)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}(this.parts||(this.parts=[])).push({name,from,count:this.tri.length-from,lo,hi});return this}
use(c,o={}){const n=this.now={...this.now,g:0,m:0,r:.7,t:0,w:1,f:0,thin:0,...o,c:hex(c)};if(typeof n.t==='string')n.t=layerOf(n.t);return this}
vert(x,y,z,nx,ny,nz,u=0,v=0){
const s=this.s,p=Q.spin(this.q,[x*s[0],y*s[1],z*s[2]]),n=unit(Q.spin(this.q,[nx/s[0],ny/s[1],nz/s[2]])),o=this.now,k=o.t===SIGN?1:1/(LAYERS[NAMES[o.t]]*o.w);
this.pos.push(p[0]+this.t[0],p[1]+this.t[1],p[2]+this.t[2]);this.nor.push(n[0],n[1],n[2]);this.col.push(o.c[0],o.c[1],o.c[2],clamp(o.g/4*255,0,255));
this.mat.push(clamp(o.r,0,1)*255,clamp(o.m,0,1)*255,o.t,o.f);this.uv.push(u*k,v*k);if(this.bones)this.bones.push(o.b);if(o.thin)(this.thin||(this.thin=new Set())).add(this.count-1);return this.count-1;
}
face(a,b,c){const flip=this.s[0]*this.s[1]*this.s[2]<0;if(flip)this.tri.push(a,c,b);else this.tri.push(a,b,c)}
quad(a,b,c,d,{uv=null,cut=this.cut,n=null,turn=false}={}){
const e1=sub(b,a),e2=sub(d,a),lu=Math.max(size(e1),size(sub(c,d))),lv=Math.max(size(e2),size(sub(c,b))),nn=n||unit(cross(size(e1)>1e-9?e1:sub(c,d),size(e2)>1e-9?e2:sub(c,b)));
const S=Math.max(...this.s.map(Math.abs)),nu=Math.max(1,Math.ceil(lu*S/cut-1e-6)),nv=Math.max(1,Math.ceil(lv*S/cut-1e-6)),at=this.count;
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
const s=i/nu,t=j/nv,p=[0,1,2].map(k=>mix(mix(a[k],b[k],s),mix(d[k],c[k],s),t));
const U=uv?mix(uv[0],uv[2],s):s*lu*S,V=uv?mix(uv[3],uv[1],t):t*lv*S;this.vert(p[0],p[1],p[2],nn[0],nn[1],nn[2],turn?V:U,turn?U:V);
}
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=at+j*(nu+1)+i;this.face(k,k+1,k+nu+2);this.face(k,k+nu+2,k+nu+1)}
return this;
}
box(x,y,z,w,h,d,{bevel=0,skip='',uv=null,cut,turn=false}={}){
const a=x-w/2,b=x+w/2,c=y,e=y+h,f=z-d/2,g=z+d/2,k=Math.min(bevel,w/2.01,h/2.01,d/2.01),o=(face,extra)=>({cut:cut||this.cut,turn,uv:uv&&uv[face],...extra}),no=s=>skip.includes(s);
if(!no('+z'))this.quad([a+k,c+k,g],[b-k,c+k,g],[b-k,e-k,g],[a+k,e-k,g],o('+z'));
if(!no('-z'))this.quad([b-k,c+k,f],[a+k,c+k,f],[a+k,e-k,f],[b-k,e-k,f],o('-z'));
if(!no('+x'))this.quad([b,c+k,g-k],[b,c+k,f+k],[b,e-k,f+k],[b,e-k,g-k],o('+x'));
if(!no('-x'))this.quad([a,c+k,f+k],[a,c+k,g-k],[a,e-k,g-k],[a,e-k,f+k],o('-x'));
if(!no('+y'))this.quad([a+k,e,g-k],[b-k,e,g-k],[b-k,e,f+k],[a+k,e,f+k],o('+y'));
if(!no('-y'))this.quad([a+k,c,f+k],[b-k,c,f+k],[b-k,c,g-k],[a+k,c,g-k],o('-y'));
if(k>0){
const r=Math.SQRT1_2,E=(p,q,s,t,n)=>this.quad(p,q,s,t,{n,cut:9});
for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const p=[X-sx*k,c+k,Z],q=[X,c+k,Z-sz*k],s=[X,e-k,Z-sz*k],t=[X-sx*k,e-k,Z],n=[sx*r,0,sz*r];sx*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sy,Y] of [[1,e],[-1,c]]){
if(no(sy>0?'+y':'-y'))continue;
for(const [sz,Z] of [[1,g],[-1,f]]){const p=[a+k,Y-sy*k,Z],q=[b-k,Y-sy*k,Z],s=[b-k,Y,Z-sz*k],t=[a+k,Y,Z-sz*k],n=[0,sy*r,sz*r];sy*sz>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sx,X] of [[1,b],[-1,a]]){const p=[X,Y-sy*k,g-k],q=[X,Y-sy*k,f+k],s=[X-sx*k,Y,f+k],t=[X-sx*k,Y,g-k],n=[sx*r,sy*r,0];sy*sx>0?E(p,q,s,t,n):E(q,p,t,s,n)}
for(const [sx,X] of [[1,b],[-1,a]])for(const [sz,Z] of [[1,g],[-1,f]]){const n=[sx*.577,sy*.577,sz*.577],i=this.vert(X,Y-sy*k,Z-sz*k,...n),j=this.vert(X-sx*k,Y,Z-sz*k,...n),l=this.vert(X-sx*k,Y-sy*k,Z,...n);sx*sy*sz>0?this.face(i,j,l):this.face(i,l,j)}
}
}
return this;
}
lathe(outline,{sides=20,from=0,arc=TAU,sharp=.77,wave=null}={}){
const seg=[];for(let i=0;i+1<outline.length;i++){const [r1,y1]=outline[i],[r2,y2]=outline[i+1],l=Math.hypot(r2-r1,y2-y1)||1;seg.push([(y2-y1)/l,-(r2-r1)/l,l])}
let along=0;const rows=[];
seg.forEach((s,i)=>{
const p=seg[i-1],q=seg[i+1],soft=(a,b)=>a&&b&&a[0]*b[0]+a[1]*b[1]>sharp?unit([a[0]+b[0],a[1]+b[1],0]):null,n0=soft(p,s)||s,n1=soft(s,q)||s;
rows.push([outline[i],n0,along]);along+=s[2];rows.push([outline[i+1],n1,along]);
});
const at=this.count,n=sides+1;
for(const [[r,y],nn,l] of rows)for(let k=0;k<n;k++){const a=from+arc*k/sides,c=Math.cos(a),s=Math.sin(a),R=wave?r*wave(a,y):r;this.vert(R*c,y,R*s,nn[0]*c,nn[1],nn[0]*s,arc*k/sides*Math.max(r,.05),l)}
for(let i=0;i<rows.length;i+=2)for(let k=0;k<sides;k++){const a=at+i*n+k,b=a+1,c=a+n,d=c+1;if(rows[i][0][0]>1e-6)this.face(a,c,b);if(rows[i+1][0][0]>1e-6)this.face(b,c,d)}
return this;
}
rod(a,b,r1,r2=r1,{sides=12,caps=true}={}){
const d=sub(b,a),l=size(d);if(l<1e-6)return this;return this.in(()=>{this.q=Q.mul(this.q,Q.between([0,1,0],d));this.lathe([...(caps?[[0,0]]:[]),[r1,0],[r2,l],...(caps?[[0,l]]:[])],{sides})},a[0],a[1],a[2]);
}
ball(x,y,z,rx,ry=rx,rz=rx,{sides=16,rows=Math.max(4,Math.round(sides*.6)),from=0,to=1}={}){
return this.in(()=>{this.scale(rx,ry,rz);const o=[];for(let i=0;i<=rows;i++){const a=Math.PI*mix(from,to,i/rows);o.push([Math.max(0,Math.sin(a)),-Math.cos(a)])}this.lathe(o,{sides,sharp:-1})},x,y,z);
}
tube(points,radius,{sides=10,caps=true,closed=false,flat=1}={}){
const n=points.length,R=i=>Array.isArray(radius)?radius[i]:radius,dir=points.map((p,i)=>{const a=points[closed?(i-1+n)%n:Math.max(0,i-1)],b=points[closed?(i+1)%n:Math.min(n-1,i+1)];return unit(sub(b,a))});
let u=unit(cross(dir[0],Math.abs(dir[0][1])<.9?[0,1,0]:[1,0,0])),along=0;const at=this.count,N=sides+1,total=closed?n+1:n;
for(let k=0;k<total;k++){
const i=k%n,d=dir[i];if(k){along+=size(sub(points[i],points[(k-1)%n]));u=unit(sub(u,[d[0]*dot(u,d),d[1]*dot(u,d),d[2]*dot(u,d)]))}
const v=cross(d,u),r=R(i);for(let s=0;s<N;s++){const a=TAU*s/sides,c=Math.cos(a),e=Math.sin(a)*flat,x=u[0]*c+v[0]*e,y=u[1]*c+v[1]*e,z=u[2]*c+v[2]*e;this.vert(points[i][0]+x*r,points[i][1]+y*r,points[i][2]+z*r,x,y,z,a*r,along)}
}
for(let k=0;k<total-1;k++)for(let s=0;s<sides;s++){const a=at+k*N+s,b=a+1,c=a+N,d=c+1;this.face(a,b,c);this.face(b,d,c)}
if(caps&&!closed)for(const [k,sg] of [[0,-1],[n-1,1]]){const d=dir[k],c=this.vert(...points[k],d[0]*sg,d[1]*sg,d[2]*sg),first=this.count;for(let s=0;s<N;s++){const i=(at+k*N+s)*3;const l=this.pos.slice(i,i+3);this.pos.push(...l);this.nor.push(...this.nor.slice(c*3,c*3+3));this.col.push(...this.col.slice(c*4,c*4+4));this.mat.push(...this.mat.slice(c*4,c*4+4));this.uv.push(0,0);if(this.bones)this.bones.push(this.now.b)}
for(let s=0;s<sides;s++)sg>0?this.tri.push(c,first+s,first+s+1):this.tri.push(c,first+s+1,first+s)}
return this;
}
ring(x,y,z,R,r,{sides=24,tube=8,from=0,arc=TAU,rx=0,ry=0,rz=0}={}){const p=[],n=arc>=TAU-1e-6?sides:sides+1;for(let i=0;i<n;i++){const a=from+arc*i/sides;p.push([Math.cos(a)*R,0,Math.sin(a)*R])}return this.in(()=>this.tube(p,r,{sides:tube,closed:arc>=TAU-1e-6}),x,y,z,rx,ry,rz)}
prism(outline,y0,y1,{top=true,bottom=false,sides=true,smooth=false}={}){
let p=outline;if(area(p)<0)p=p.slice().reverse();                       // with z down the page, a positive area runs clockwise seen from above
const n=p.length;
if(sides){let u=0;for(let i=0;i<n;i++){const [ax,az]=p[i],[bx,bz]=p[(i+1)%n],l=Math.hypot(bx-ax,bz-az);if(l<1e-7)continue;
if(smooth){const N=(i0)=>{const a=p[(i0-1+n)%n],b=p[(i0+1)%n],d=[b[0]-a[0],b[1]-a[1]],q=Math.hypot(...d)||1;return [d[1]/q,0,-d[0]/q]},n0=N(i),n1=N((i+1)%n),k=this.vert(ax,y0,az,...n0,u,y0);this.vert(bx,y0,bz,...n1,u+l,y0);this.vert(bx,y1,bz,...n1,u+l,y1);this.vert(ax,y1,az,...n0,u,y1);this.face(k,k+2,k+1);this.face(k,k+3,k+2)}
else this.quad([bx,y0,bz],[ax,y0,az],[ax,y1,az],[bx,y1,bz]);u+=l}}
const cap=(y,up)=>{const at=this.count;for(const [x,z] of p)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(p))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
if(top)cap(y1,1);if(bottom)cap(y0,-1);return this;
}
slab(outline,y0,y1,bevel=.005,{bottom=false}={}){
let p=outline;if(area(p)<0)p=p.slice().reverse();const n=p.length,dir=p.map((a,i)=>{const b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l,l]});
const inner=p.map((a,i)=>{const d0=dir[(i-1+n)%n],d1=dir[i],k=bevel/Math.max(.35,1+d0[0]*d1[0]+d0[1]*d1[1]);return [a[0]-(d0[1]+d1[1])*k,a[1]+(d0[0]+d1[0])*k]});
const out=i=>[dir[i][1],-dir[i][0]],soft=(i,j)=>{const a=out(i),b=out(j);if(a[0]*b[0]+a[1]*b[1]<.8)return a;const s=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...s);return [s[0]/l,s[1]/l]},r=Math.SQRT1_2;let u=0;
for(let i=0;i<n;i++){
const j=(i+1)%n,a=p[i],b=p[j],c=inner[i],d=inner[j],na=soft(i,(i-1+n)%n),nb=soft(i,j),l=dir[i][2],parts=Math.max(1,Math.ceil(l/this.cut));if(l<1e-6)continue;
for(let k=0;k<parts;k++){
const s=k/parts,e=(k+1)/parts,A=[mix(a[0],b[0],s),mix(a[1],b[1],s)],B=[mix(a[0],b[0],e),mix(a[1],b[1],e)],C=[mix(c[0],d[0],s),mix(c[1],d[1],s)],D=[mix(c[0],d[0],e),mix(c[1],d[1],e)],N=q=>[mix(na[0],nb[0],q),mix(na[1],nb[1],q)],n0=N(s),n1=N(e),us=u+l*s,ue=u+l*e;
const v=[[A,y0,n0,0,us],[B,y0,n1,0,ue],[B,y1-bevel,n1,0,ue],[A,y1-bevel,n0,0,us],[A,y1-bevel,n0,1,us],[B,y1-bevel,n1,1,ue],[D,y1,n1,1,ue],[C,y1,n0,1,us]].map(([q,y,m,up,w])=>this.vert(q[0],y,q[1],up?m[0]*r:m[0],up?r:0,up?m[1]*r:m[1],w,y));
this.face(v[0],v[2],v[1]);this.face(v[0],v[3],v[2]);this.face(v[4],v[6],v[5]);this.face(v[4],v[7],v[6]);
}
u+=l;
}
const cap=(q,y,up)=>{const at=this.count;for(const [x,z] of q)this.vert(x,y,z,0,up,0,x,z);for(const [a,b,c] of ears(q))up>0?this.face(at+a,at+c,at+b):this.face(at+a,at+b,at+c)};
cap(inner,y1,1);if(bottom)cap(p,y0,-1);return this;
}
sheet(at,nu,nv,{both=false,uv=null,flip=false}={}){
const start=this.count,e=1e-3,su=size(sub(at(1,.5),at(0,.5)))||1,sv=size(sub(at(.5,1),at(.5,0)))||1;
for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
const u=i/nu,v=j/nv,p=at(u,v),a=at(Math.max(0,u-e),v),b=at(Math.min(1,u+e),v),c=at(u,Math.max(0,v-e)),d=at(u,Math.min(1,v+e));let n=unit(cross(sub(b,a),sub(d,c)));if(flip)n=[-n[0],-n[1],-n[2]];
this.vert(p[0],p[1],p[2],n[0],n[1],n[2],uv?mix(uv[0],uv[2],u):u*su,uv?mix(uv[3],uv[1],v):v*sv);
}
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=start+j*(nu+1)+i,l=k+nu+1;if(flip){this.face(k,l+1,k+1);this.face(k,l,l+1)}else{this.face(k,k+1,l+1);this.face(k,l+1,l)}}
if(both)return this.sheet(at,nu,nv,{uv,flip:!flip});return this;
}
add(o){const k=this.count;for(const a of ['pos','nor','col','mat','uv'])for(const v of o[a])this[a].push(v);for(const i of o.tri)this.tri.push(i+k);return this}
pack(light=null){
const n=this.count,buf=new ArrayBuffer(n*BYTES),f=new Float32Array(buf),b=new Int8Array(buf),u=new Uint8Array(buf);
for(let i=0;i<n;i++){
const k=i*9,o=i*BYTES;f[k]=this.pos[i*3];f[k+1]=this.pos[i*3+1];f[k+2]=this.pos[i*3+2];
for(let j=0;j<3;j++)b[o+12+j]=Math.round(clamp(this.nor[i*3+j],-1,1)*127);if(this.bones)b[o+15]=this.bones[i];
for(let j=0;j<4;j++){u[o+16+j]=this.col[i*4+j];u[o+20+j]=this.mat[i*4+j]}f[k+6]=this.uv[i*2];f[k+7]=this.uv[i*2+1];
for(let j=0;j<3;j++)u[o+32+j]=light?light[i*3+j]:128;u[o+35]=255;
}
return {layout:LAYOUT,data:new Uint8Array(buf),index:n<65536?new Uint16Array(this.tri):new Uint32Array(this.tri)};
}
}
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
function ears(p){
const n=p.length,left=[...Array(n).keys()],out=[],sg=Math.sign(area(p))||1,turn=(a,b,c)=>((p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]))*sg;
let guard=n*n+10;
while(left.length>3&&guard-->0){
let cut=-1;
for(let i=0;i<left.length;i++){
const a=left[(i-1+left.length)%left.length],b=left[i],c=left[(i+1)%left.length];if(turn(a,b,c)<=1e-12)continue;
let ok=true;for(const k of left){if(k===a||k===b||k===c)continue;if(turn(a,b,k)>-1e-12&&turn(b,c,k)>-1e-12&&turn(c,a,k)>-1e-12){const same=[a,b,c].some(q=>Math.hypot(p[q][0]-p[k][0],p[q][1]-p[k][1])<1e-9);if(!same){ok=false;break}}}
if(ok){cut=i;out.push(sg>0?[a,b,c]:[a,c,b]);break}
}
if(cut<0)cut=left.findIndex((b,i)=>Math.abs(turn(left[(i-1+left.length)%left.length],b,left[(i+1)%left.length]))<1e-10);
if(cut<0)break;left.splice(cut,1);
}
if(left.length===3)out.push(sg>0?[left[0],left[1],left[2]]:[left[0],left[2],left[1]]);
return out;
}
const circle=(r,n,x=0,z=0,from=0,arc=TAU)=>Array.from({length:arc>=TAU-1e-6?n:n+1},(_,i)=>{const a=from+arc*i/n;return [x+Math.cos(a)*r,z+Math.sin(a)*r]});
return {BYTES,LAYERS,LAYOUT,Mesh,circle,ears,hex,layerOf}});
def('table.js',()=>{
const {TABLE,PHYSICS}=$('data.js');
const {deg,random}=$('math.js');
const R=PHYSICS.ballRadius,HX=TABLE.length/2,HZ=TABLE.width/2,HEAD=-HX/2,FOOT=HX/2;
const A=TABLE.cornerMouth/Math.SQRT2,S=TABLE.sideMouth/2;
const corner=(sx,sz,name)=>{const a=Math.SQRT1_2,ax=sx*a,az=sz*a,m=TABLE.cornerMouth/2,out=TABLE.cornerShelf+TABLE.cornerHole-m;
return {name,side:false,ax,az,mx:sx*HX-ax*m,mz:sz*HZ-az*m,mouth:TABLE.cornerMouth,x:sx*HX+ax*out,z:sz*HZ+az*out,r:TABLE.cornerHole}};
const middle=(sz,name)=>({name,side:true,ax:0,az:sz,mx:0,mz:sz*HZ,mouth:TABLE.sideMouth,x:0,z:sz*(HZ+TABLE.sideShelf+TABLE.sideHole),r:TABLE.sideHole});
const POCKETS=[corner(-1,-1,'top left'),middle(-1,'top middle'),corner(1,-1,'top right'),corner(1,1,'bottom right'),middle(1,'bottom middle'),corner(-1,1,'bottom left')];
const noses=[[-HX+A,-HZ,-S,-HZ],[S,-HZ,HX-A,-HZ],[HX,-HZ+A,HX,HZ-A],[HX-A,HZ,S,HZ],[-S,HZ,-HX+A,HZ],[-HX,HZ-A,-HX,-HZ+A]];
const SIDE_OF=[0,0,1,2,2,3];      // which side of the table a cushion belongs to
const WALLS=[],TIPS=[],RAILS=[];
noses.forEach(([px,pz,qx,qz],rail)=>{
const l=Math.hypot(qx-px,qz-pz),tx=(qx-px)/l,tz=(qz-pz)/l,nx=-tz,nz=tx,from=rail,to=(rail+1)%6,rt=TABLE.tipRound;
const end=(x,z,dir,pocket)=>{
const cut=deg(POCKETS[pocket].side?TABLE.sideCut:TABLE.cornerCut),c=Math.cos(cut),s=Math.sin(cut),back=rt*Math.tan(cut/2),len=TABLE.cushion/s;
const fx=dir*tx*c-nx*s,fz=dir*tz*c-nz*s,wx=nx*c+dir*tx*s,wz=nz*c+dir*tz*s;
WALLS.push({ax:x+fx*back,az:z+fz*back,tx:fx,tz:fz,nx:wx,nz:wz,len:len-back,rail,jaw:pocket});
TIPS.push({x:x-dir*tx*back-nx*rt,z:z-dir*tz*back-nz*rt,r:rt,rail,jaw:pocket});
return {x,z,fx,fz,len,back};
};
const a=end(px,pz,-1,from),b=end(qx,qz,1,to);
WALLS.push({ax:px+tx*a.back,az:pz+tz*a.back,tx,tz,nx,nz,len:l-a.back-b.back,rail,jaw:-1});
RAILS.push({rail,px,pz,qx,qz,tx,tz,nx,nz,l,a,b,from,to});
});
function rack(seed){
const rnd=random(seed),solids=rnd.shuffle([1,2,3,4,5,6,7]),stripes=rnd.shuffle([9,10,11,12,13,14,15]),order=new Array(15).fill(0),left=rnd()<.5;
order[4]=8;order[10]=(left?solids:stripes).pop();order[14]=(left?stripes:solids).pop();const rest=rnd.shuffle([...solids,...stripes]);
for(let i=0;i<15;i++)if(!order[i])order[i]=rest.pop();
const gap=2*R+6e-5,spots=[];let k=0;
for(let row=0;row<5;row++)for(let i=0;i<=row;i++,k++)spots.push({id:order[k],x:FOOT+row*gap*Math.sqrt(.75)+rnd()*4e-5,z:(i-row/2)*gap+(rnd()-.5)*4e-5});
return spots;
}
function free(sim,x,z,{kitchen=false,ball=0,r=R}={}){
if(Math.abs(x)>HX-r||Math.abs(z)>HZ-r||(kitchen&&x>HEAD+1e-6))return false;
for(const p of POCKETS)if((x-p.mx)*p.ax+(z-p.mz)*p.az>-.004&&Math.hypot(x-p.mx,z-p.mz)<p.mouth)return false;
for(const t of TIPS)if(Math.hypot(x-t.x,z-t.z)<r+t.r)return false;
for(let i=0;i<16;i++)if(i!==ball&&(sim.state[i]===1||sim.state[i]===2)){const d=2*Math.sqrt(sim.r[i]*r);if(Math.hypot(x-sim.x[i],z-sim.z[i])<d+2e-4)return false}
return true;
}
function nearestFree(sim,x,z,opt={}){
if(free(sim,x,z,opt))return [x,z];
for(let d=.004;d<1.6;d+=.004)for(let k=0,n=Math.max(8,Math.round(d*500));k<n;k++){const a=k/n*Math.PI*2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(free(sim,px,pz,opt))return [px,pz]}
return [HEAD,0];
}
function respot(sim,ball){for(let x=FOOT;x<HX-R;x+=.001)if(free(sim,x,0,{ball}))return [x,0];for(let x=FOOT;x>-HX+R;x-=.001)if(free(sim,x,0,{ball}))return [x,0];return nearestFree(sim,FOOT,0,{ball})}
return {FOOT,HEAD,HX,HZ,POCKETS,R,RAILS,SIDE_OF,TIPS,WALLS,free,nearestFree,rack,respot}});
def('physics.js',()=>{
const {PHYSICS:P,TABLE}=$('data.js');
const {clamp}=$('math.js');
const {WALLS,TIPS,POCKETS,HX,HZ,R}=$('table.js');
const OFF=0,STILL=1,MOVING=2,FALLING=3,POTTED=4;
const NEAR=2.5e-4,HARD=4.4e9,CROWD=8,MOMENT=2e-5,NOSE=TABLE.noseHeight,CALM=Math.round(P.calmTime/P.step),DEEP=-.2;
const reach=r=>{const d=clamp((NOSE-r)/r,-.7,.7);return r*Math.sqrt(1-d*d)};
const cueSpeed=power=>P.slowest+(P.fastest-P.slowest)*clamp(power,0,1)**P.curve;
class Sim{
constructor(){
const f=()=>new Float64Array(16);
this.x=f();this.y=f();this.z=f();this.vx=f();this.vy=f();this.vz=f();this.wx=f();this.wy=f();this.wz=f();
this.r=f().fill(R);this.m=f().fill(P.ballMass);this.wall=f().fill(reach(R));
this.q=new Float64Array(64);for(let i=0;i<16;i++)this.q[i*4+3]=1;
this.state=new Uint8Array(16);this.calm=new Uint8Array(16);this.hole=new Int8Array(16).fill(-1);
this.time=0;this.log=[];this.fx=null;this.lite=false;this.when=-1;this.rush=0;
}
copy(o){
for(const k of ['x','y','z','vx','vy','vz','wx','wy','wz','r','m','wall','state','calm','hole'])this[k].set(o[k]);
if(!this.lite)this.q.set(o.q);this.time=o.time;this.log=[];this.fx=o.fx?o.fx.copy(this):null;this.when=o.when;this.rush=o.rush;return this;
}
size(i,r){this.r[i]=r;this.m[i]=P.ballMass*(r/R)**3;this.wall[i]=reach(r);if(this.state[i]===STILL)this.y[i]=r}
put(i,x,z){this.x[i]=x;this.z[i]=z;this.y[i]=this.r[i];this.vx[i]=this.vy[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.hole[i]=-1;this.calm[i]=0}
take(i){this.state[i]=OFF;this.vx[i]=this.vz[i]=this.vy[i]=0}
on(i){return this.state[i]===STILL||this.state[i]===MOVING}
get busy(){for(let i=0;i<16;i++)if(this.state[i]===MOVING||this.state[i]===FALLING)return true;return !!(this.fx&&this.fx.busy&&this.fx.busy(this))}
note(type,t,a,b,v){this.log.push({type,t,a,b,v,x:this.x[a],z:this.z[a]})}
strike(angle,speed,side=0,up=0,tilt=0){
const l=Math.hypot(side,up);if(l>P.tipLimit){side*=P.tipLimit/l;up*=P.tipLimit/l}
const v=2*speed/(1+P.ballMass/P.cueMass+2.5*(side*side+up*up)),dx=Math.cos(angle),dz=Math.sin(angle),w=2.5*v/this.r[0],flat=tilt?Math.cos(tilt):1,curl=tilt?w*side*Math.sin(tilt):0;
this.time=0;this.log=[];this.when=-1;this.rush=0;this.vx[0]=v*flat*dx;this.vz[0]=v*flat*dz;this.wx[0]=w*up*dz+curl*dx;this.wz[0]=-w*up*dx+curl*dz;this.wy[0]=w*side*flat;this.state[0]=MOVING;this.calm[0]=0;
if(this.fx&&this.fx.struck)this.fx.struck(this);this.note('cue',0,0,-1,v);
}
step(){
const dt=P.step,{x,z,vx,vz,state,fx}=this;let left=dt,guard=0;
if(fx&&fx.before)fx.before(this,dt);
const walls=fx&&fx.walls?fx.walls:NONE;
while(left>1e-12&&guard++<400){
let best=left,kind=0,A=-1,B=null;
for(let i=0;i<16;i++){
const si=state[i];if(si!==STILL&&si!==MOVING)continue;
const xi=x[i],zi=z[i],vxi=vx[i],vzi=vz[i];
for(let j=i+1;j<16;j++){
const sj=state[j];if(sj!==MOVING&&(si!==MOVING||sj!==STILL))continue;
const dx=x[j]-xi,dz=z[j]-zi,ux=vx[j]-vxi,uz=vz[j]-vzi,b=dx*ux+dz*uz;if(b>=0)continue;
const rr=this.r[i]*this.r[j],c=dx*dx+dz*dz-4*rr,a=ux*ux+uz*uz;let t;
if(c<=1e-13){if(b>-1e-9)continue;t=0}else{const d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
if(t<best){best=t;kind=1;A=i;B=j}
}
if(si!==MOVING)continue;
const w=this.wall[i];
if(Math.abs(xi)+Math.abs(vxi)*left>HX-w-1e-7||Math.abs(zi)+Math.abs(vzi)*left>HZ-w-1e-7){
for(const s of WALLS){
const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;
const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w)continue;
const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;
const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<0||k>s.len)continue;
best=t;kind=2;A=i;B=s;
}
for(const s of TIPS){const t=hit(xi-s.x,zi-s.z,vxi,vzi,w+s.r);if(t<best){best=t;kind=3;A=i;B=s}}
for(let k=0;k<6;k++){
const h=POCKETS[k];if(fx&&fx.closed&&fx.closed[k])continue;
const px=xi-h.x,pz=zi-h.z,c=px*px+pz*pz-h.r*h.r;let t;
if(c<=0)t=0;else{const b=px*vxi+pz*vzi;if(b>=0)continue;const a=vxi*vxi+vzi*vzi,d=b*b-a*c;if(d<=0)continue;t=(-b-Math.sqrt(d))/a}
if(t<best){best=t;kind=4;A=i;B=k}
}
}
for(const s of walls){const vn=vxi*s.nx+vzi*s.nz;if(vn>=0)continue;const px=xi-s.ax,pz=zi-s.az,d=px*s.nx+pz*s.nz-w;if(d<-w*1.5)continue;const t=d>0?d/-vn:0;if(t>=best||(t===0&&vn>-1e-7))continue;const k=(px+vxi*t)*s.tx+(pz+vzi*t)*s.tz;if(k<-w||k>s.len+w)continue;best=t;kind=2;A=i;B=s}
if(fx&&fx.next){const e=fx.next(this,i,best);if(e){best=e.t;kind=5;A=i;B=e}}
}
if(best>0){for(let i=0;i<16;i++)if(state[i]===MOVING){x[i]+=vx[i]*best;z[i]+=vz[i]*best}if(fx&&fx.move)fx.move(best)}
left-=best;const now=this.time+dt-left;
if(kind===1)this.crash(A,B,now);
else if(kind===2)this.bounce(A,B.nx,B.nz,now,B,fx&&fx.wall?fx.wall(this,A,B,now):null);
else if(kind===3){const w=this.wall[A]+B.r;this.bounce(A,(x[A]-B.x)/w,(z[A]-B.z)/w,now,B)}
else if(kind===4){state[A]=FALLING;this.hole[A]=B;this.vy[A]=0;this.note('pot',now,A,B,Math.hypot(vx[A],vz[A]))}
else if(kind===5)fx.hit(this,A,B,now);
}
this.time+=dt;
for(let i=0;i<16;i++){if(state[i]===MOVING)this.cloth(i,dt);else if(state[i]===FALLING)this.fall(i,dt)}
if(fx&&fx.after)fx.after(this,dt);
}
cloth(i,dt){
const r=this.r[i],grip=this.fx&&this.fx.grip?this.fx.grip(this.x[i],this.z[i]):1,slide=P.slide*P.gravity*grip;
let vx=this.vx[i],vz=this.vz[i],wx=this.wx[i],wz=this.wz[i],left=dt;
const ux=vx+r*wz,uz=vz-r*wx,u=Math.hypot(ux,uz);
if(u>1e-7){
const end=u/(3.5*slide),t=Math.min(end,dt),k=slide*t/u;
vx-=ux*k;vz-=uz*k;wx+=2.5/r*uz*k;wz-=2.5/r*ux*k;left=dt-t;
}
if(left>0){const s=Math.hypot(vx,vz),loss=P.roll*P.gravity*grip*left,k=s<=loss?0:1-loss/s;vx*=k;vz*=k;wx=vz/r;wz=-vx/r}
const wy=this.wy[i],drop=P.spinLoss*(.4+.6*grip)*dt;this.wy[i]=Math.abs(wy)<=drop?0:wy-Math.sign(wy)*drop;
this.vx[i]=vx;this.vz[i]=vz;this.wx[i]=wx;this.wz[i]=wz;if(!this.lite)this.turn(i,dt);
if(Math.hypot(vx,vz)<P.calmSpeed&&Math.abs(this.wy[i])<P.calmSpin&&u<.02){if(++this.calm[i]>=CALM)this.rest(i)}else this.calm[i]=0;
}
rest(i){this.vx[i]=this.vz[i]=this.wx[i]=this.wy[i]=this.wz[i]=0;this.state[i]=STILL;this.calm[i]=0;this.note('rest',this.time,i,-1,0)}
turn(i,dt){
const q=this.q,k=i*4,a=q[k],b=q[k+1],c=q[k+2],d=q[k+3],h=dt/2,x=this.wx[i]*h,y=this.wy[i]*h,z=this.wz[i]*h;
const A=a+x*d+y*c-z*b,B=b+y*d+z*a-x*c,C=c+z*d+x*b-y*a,D=d-x*a-y*b-z*c,l=1/Math.hypot(A,B,C,D);q[k]=A*l;q[k+1]=B*l;q[k+2]=C*l;q[k+3]=D*l;
}
fall(i,dt){
const h=POCKETS[this.hole[i]],room=Math.max(.006,h.r-this.r[i]*.8);
this.vy[i]-=P.gravity*dt;this.y[i]+=this.vy[i]*dt;this.x[i]+=this.vx[i]*dt;this.z[i]+=this.vz[i]*dt;
const dx=this.x[i]-h.x,dz=this.z[i]-h.z,d=Math.hypot(dx,dz);
if(d>room&&(dx*h.ax+dz*h.az>0||this.y[i]<0)){
const nx=dx/d,nz=dz/d,vn=this.vx[i]*nx+this.vz[i]*nz;this.x[i]=h.x+nx*room;this.z[i]=h.z+nz*room;
if(vn>0){this.vx[i]-=nx*vn*1.25;this.vz[i]-=nz*vn*1.25;this.vx[i]*=.6;this.vz[i]*=.6;if(vn>.25)this.note('leather',this.time,i,this.hole[i],vn)}
}
if(!this.lite)this.turn(i,dt);
if(this.y[i]<DEEP||this.lite){this.state[i]=POTTED;this.vx[i]=this.vy[i]=this.vz[i]=0;this.note('down',this.time,i,this.hole[i],0)}
}
bounce(i,nx,nz,t,wall,extra){
const r=this.r[i],m=this.m[i],sin=clamp((NOSE-r)/r,-.7,.7),cos=Math.sqrt(1-sin*sin),wx=this.wx[i],wy=this.wy[i],wz=this.wz[i];
const cx=this.vx[i]-r*(wy*cos*nz+wz*sin),cy=-r*(wz*cos*nx-wx*cos*nz),cz=this.vz[i]-r*(-wx*sin-wy*cos*nx),vn=cos*(this.vx[i]*nx+this.vz[i]*nz);
if(vn>=0)return 0;
let e=Math.max(.4,P.cushionBounce[0]+P.cushionBounce[1]*vn);if(wall&&wall.jaw>=0)e*=P.jawBounce;if(extra)e=extra(e,-vn);
const J=-(1+e)*vn*m,n=[cos*nx,-sin,cos*nz],back=cx*n[0]+cy*n[1]+cz*n[2],sx=cx-back*n[0],sy=cy-back*n[1],sz=cz-back*n[2],s=Math.hypot(sx,sy,sz);
const F=s>1e-9?-Math.min(P.cushionGrip*J,s*m/3.5)/s:0,fx=F*sx,fy=F*sy,fz=F*sz,k=-r/(.4*m*r*r);
this.vx[i]+=(J*n[0]+fx)/m;this.vz[i]+=(J*n[2]+fz)/m;
this.wx[i]+=k*(n[1]*fz-n[2]*fy);this.wy[i]+=k*(n[2]*fx-n[0]*fz);this.wz[i]+=k*(n[0]*fy-n[1]*fx);
const out=this.vx[i]*nx+this.vz[i]*nz;if(out<0){this.vx[i]-=nx*out;this.vz[i]-=nz*out}
if(wall)this.note(wall.jaw>=0?'jaw':'rail',t,i,wall.jaw>=0?wall.jaw:wall.rail,-vn);
return -vn;
}
crash(A,B,t){
const group=[A,B],inside=new Uint8Array(16),{x,z,r,m,vx,vz}=this;inside[A]=inside[B]=1;
const close=(i,j)=>Math.hypot(x[j]-x[i],z[j]-z[i])-2*Math.sqrt(r[i]*r[j]);
for(let g=0;g<group.length;g++){const i=group[g];for(let j=0;j<16;j++)if(!inside[j]&&this.on(j)&&close(i,j)<NEAR){inside[j]=1;group.push(j)}}
const pairs=[];
for(let a=0;a<group.length;a++)for(let b=a+1;b<group.length;b++){
const i=Math.min(group[a],group[b]),j=Math.max(group[a],group[b]);if(!(a===0&&b===1)&&close(i,j)>=NEAR*3)continue;
const dx=x[j]-x[i],dz=z[j]-z[i],d=Math.hypot(dx,dz);
pairs.push({i,j,nx:dx/d,nz:dz/d,d:2*Math.sqrt(r[i]*r[j]),k:1/(1/m[i]+1/m[j]),hard:HARD*Math.sqrt(r[i]*r[j]/(r[i]+r[j])),J:0,most:0,on:false,v0:1});
}
const p=pairs[0],v=(vx[p.i]-vx[p.j])*p.nx+(vz[p.i]-vz[p.j])*p.nz;if(t-this.when>MOMENT)this.rush=0;this.when=t;this.rush++;
if(group.length===2||v<.01){p.most=v;this.push(p,(1+P.ballBounce)*Math.max(0,v)*p.k)}
else if(this.rush>CROWD)this.settle(pairs);
else this.squeeze(group,pairs);
for(const p of pairs)if(p.J>0)this.grip(p);
for(const i of group)if(this.state[i]===STILL&&(vx[i]||vz[i])){this.state[i]=MOVING;this.calm[i]=0}
for(const p of pairs)if(p.J>1e-7)this.note('hit',t,p.i,p.j,p.most);
}
push(p,J){const {vx,vz,m}=this;p.J+=J;vx[p.i]-=J*p.nx/m[p.i];vz[p.i]-=J*p.nz/m[p.i];vx[p.j]+=J*p.nx/m[p.j];vz[p.j]+=J*p.nz/m[p.j]}
squeeze(group,pairs){
const {vx,vz,m}=this,h=4e-6,loss=.75*(1-P.ballBounce**2),px=new Float64Array(16),pz=new Float64Array(16);for(const i of group){px[i]=this.x[i];pz[i]=this.z[i]}
for(let n=0,met=false;n<2500;n++){
let touch=false;for(const i of group){px[i]+=vx[i]*h;pz[i]+=vz[i]*h}
for(const p of pairs){
const dx=px[p.j]-px[p.i],dz=pz[p.j]-pz[p.i],q=dx*dx+dz*dz;if(q>=p.d*p.d){p.on=false;continue}
const d=Math.sqrt(q),o=p.d-d,nx=dx/d,nz=dz/d,v=(vx[p.i]-vx[p.j])*nx+(vz[p.i]-vz[p.j])*nz;
if(!p.on){p.on=true;p.v0=Math.max(v,.001);p.most=Math.max(p.most,v)}
const F=p.hard*o*Math.sqrt(o)*(1+loss*v/p.v0)*h;touch=met=true;if(F<=0)continue;
p.J+=F;vx[p.i]-=F*nx/m[p.i];vz[p.i]-=F*nz/m[p.i];vx[p.j]+=F*nx/m[p.j];vz[p.j]+=F*nz/m[p.j];
}
if(!touch&&(met||n>5))break;
}
}
settle(pairs){
const {x,z,vx,vz}=this,near=pairs.filter(p=>Math.hypot(x[p.j]-x[p.i],z[p.j]-z[p.i])-p.d<1e-7);
for(let n=0,go=true;go&&n<2000;n++){go=false;for(const p of near){const v=(vx[p.i]-vx[p.j])*p.nx+(vz[p.i]-vz[p.j])*p.nz;if(v<=0)continue;go=true;p.most=Math.max(p.most,v);this.push(p,(v+1e-7)*p.k)}}
}
grip({i,j,nx,nz,J}){
const ri=this.r[i],rj=this.r[j],sx=ri*this.wx[i]+rj*this.wx[j],sy=ri*this.wy[i]+rj*this.wy[j],sz=ri*this.wz[i]+rj*this.wz[j];
let ux=this.vx[i]-this.vx[j]+sy*nz,uy=sz*nx-sx*nz,uz=this.vz[i]-this.vz[j]-sy*nx;const n=ux*nx+uz*nz;ux-=n*nx;uz-=n*nz;const u=Math.hypot(ux,uy,uz);if(u<1e-9||J<=0)return;
const [least,more,fade]=P.ballGrip,F=Math.min((least+more*Math.exp(-fade*u))*J,u/(3.5*(1/this.m[i]+1/this.m[j])))/u,fx=-F*ux,fy=-F*uy,fz=-F*uz;
this.vx[i]+=fx/this.m[i];this.vz[i]+=fz/this.m[i];this.vx[j]-=fx/this.m[j];this.vz[j]-=fz/this.m[j];
const tx=-nz*fy,ty=nz*fx-nx*fz,tz=nx*fy;
for(const [b,r] of [[i,ri],[j,rj]]){const k=2.5/(this.m[b]*r);this.wx[b]+=k*tx;this.wy[b]+=k*ty;this.wz[b]+=k*tz}
}
run(limit=40){let n=Math.round(limit/P.step);while(n-->0&&this.busy)this.step();return !this.busy}
energy(){let e=0;for(let i=0;i<16;i++)if(this.on(i))e+=.5*this.m[i]*(this.vx[i]**2+this.vz[i]**2)+.2*this.m[i]*this.r[i]**2*(this.wx[i]**2+this.wy[i]**2+this.wz[i]**2);return e}
}
class Ticker{
constructor(sim){this.sim=sim;this.rest=0;this.k=1;this.x=new Float64Array(16);this.y=new Float64Array(16);this.z=new Float64Array(16);this.sync()}
sync(){this.x.set(this.sim.x);this.y.set(this.sim.y);this.z.set(this.sim.z);this.rest=0;this.k=1}
run(seconds,each){
const s=this.sim;this.rest+=Math.min(seconds,.25);
while(this.rest>=P.step-1e-9){this.x.set(s.x);this.y.set(s.y);this.z.set(s.z);s.step();this.rest-=P.step;if(each&&each()===false){this.rest=0;break}}
this.k=clamp(this.rest/P.step,0,1);
}
at(i,out){const s=this.sim,k=Math.abs(s.x[i]-this.x[i])+Math.abs(s.z[i]-this.z[i])>.25?1:this.k;out[0]=this.x[i]+(s.x[i]-this.x[i])*k;out[1]=this.y[i]+(s.y[i]-this.y[i])*k;out[2]=this.z[i]+(s.z[i]-this.z[i])*k;return out}
}
const NONE=[];
function hit(px,pz,vx,vz,d){
const b=px*vx+pz*vz;if(b>=0)return Infinity;const c=px*px+pz*pz-d*d;if(c<=0)return b>-1e-9?Infinity:0;
const a=vx*vx+vz*vz,q=b*b-a*c;return q<=0?Infinity:(-b-Math.sqrt(q))/a;
}
const timeTo=hit;
function look(sim,x,z,angle,{r=sim.r[0],skip=0}={}){
const dx=Math.cos(angle),dz=Math.sin(angle);let best=Infinity,ball=-1,wall=null;const w=reach(r);
for(let i=0;i<16;i++)if(i!==skip&&sim.on(i)){const t=hit(x-sim.x[i],z-sim.z[i],dx,dz,2*Math.sqrt(r*sim.r[i]));if(t<best){best=t;ball=i;wall=null}}
for(const s of WALLS){const vn=dx*s.nx+dz*s.nz;if(vn>=0)continue;const px=x-s.ax,pz=z-s.az,d=px*s.nx+pz*s.nz-w;if(d<-1e-6)continue;const t=Math.max(0,d/-vn),k=(px+dx*t)*s.tx+(pz+dz*t)*s.tz;if(t<best&&k>=0&&k<=s.len){best=t;ball=-1;wall=s}}
for(const s of TIPS){const t=hit(x-s.x,z-s.z,dx,dz,w+s.r);if(t<best){best=t;ball=-1;wall=s}}
let pocket=-1;POCKETS.forEach((h,k)=>{const t=hit(x-h.x,z-h.z,dx,dz,h.r);if(t<best){best=t;ball=-1;wall=null;pocket=k}});
if(!Number.isFinite(best))best=3;
const gx=x+dx*best,gz=z+dz*best,o={t:best,x:gx,z:gz,ball,wall,pocket,nx:0,nz:0};
if(ball>=0){const ux=sim.x[ball]-gx,uz=sim.z[ball]-gz,l=Math.hypot(ux,uz)||1;o.nx=ux/l;o.nz=uz/l;o.cut=Math.acos(clamp(o.nx*dx+o.nz*dz,-1,1))}
return o;
}
return {FALLING,MOVING,OFF,POTTED,STILL,Sim,Ticker,cueSpeed,look,reach,timeTo}});
def('model.js',()=>{
const {TABLE}=$('data.js');
const {Mesh,circle,ears}=$('mesh.js');
const {R,HX,HZ,POCKETS,RAILS}=$('table.js');
const {clamp,deg,mix,TAU}=$('math.js');
const RAIL_TOP=.043,OUT=TABLE.cushion+TABLE.rail,EX=HX+OUT,EZ=HZ+OUT,TRAY={y:-.17,z:EZ-.062,x:-.4286},FLOOR=-TABLE.height;
const trayPlace=k=>[TRAY.x+R+k*2*R,TRAY.y+R,TRAY.z];           // where the k-th potted ball ends up, behind the little window
const FLAP=[.63,-.128,EZ-.012];                                // the flap of the ball return
const wide=TABLE.cushion,PROFILE=[[.03,0],[.004,.029],[.0012,.0335],[0,.0355],[.0008,.0375],[.004,.0395],[.014,.0408],[wide,RAIL_TOP]];
const edge=(depth,cut)=>{const rt=TABLE.tipRound,back=rt*Math.tan(cut/2),round=rt*(1-Math.cos(cut));if(depth>=round)return -depth/Math.tan(cut);return back-rt*Math.sin(Math.acos(clamp(1-depth/rt,-1,1)))};
function cushion(m,index){
const r=RAILS[index],ca=deg(POCKETS[r.from].side?TABLE.sideCut:TABLE.cornerCut),cb=deg(POCKETS[r.to].side?TABLE.sideCut:TABLE.cornerCut);
const at=(along,depth,y)=>[r.px+r.tx*along-r.nx*depth,y,r.pz+r.tz*along-r.nz*depth],from=d=>edge(d,ca),to=d=>r.l-edge(d,cb);
const nrm=PROFILE.map((p,i)=>{const s=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [-y/l,x/l]},a=i?s(PROFILE[i-1],p):null,b=i<PROFILE.length-1?s(p,PROFILE[i+1]):null,q=a&&b?[a[0]+b[0],a[1]+b[1]]:a||b,l=Math.hypot(...q);return [q[0]/l,q[1]/l]});
const parts=Math.ceil(r.l/.2),row=PROFILE.map(([d,y],i)=>{const k=m.count,[nd,ny]=nrm[i],s=nd<0?-1:1;for(let j=0;j<=parts;j++){const p=at(mix(from(d),to(d),j/parts),d,y);m.vert(...p,r.nx*Math.abs(nd)*(s<0?1:-1),ny,r.nz*Math.abs(nd)*(s<0?1:-1),p[0],p[2])}return k});
for(let i=0;i+1<row.length;i++)for(let j=0;j<parts;j++){const a=row[i]+j,b=row[i+1]+j;m.face(a,a+1,b+1);m.face(a,b+1,b)}
const rear=m.count;for(let j=0;j<=parts;j++)for(const y of [RAIL_TOP,.028]){const p=at(mix(from(wide),to(wide),j/parts),wide,y);m.vert(...p,-r.nx,0,-r.nz,p[0],p[2])}for(let j=0;j<parts;j++){const a=rear+j*2;m.face(a,a+3,a+1);m.face(a,a+2,a+3)}
const low=d=>d>=.03?0:d>=.004?mix(.029,0,(d-.004)/.026):d>=.0012?mix(.0335,.029,(d-.0012)/.0028):mix(.0355,.0335,d/.0012),high=d=>{for(let i=3;i+1<PROFILE.length;i++){const [a,y]=PROFILE[i],[b,z]=PROFILE[i+1];if(d<=b)return mix(y,z,(d-a)/(b-a))}return RAIL_TOP};
for(const [f,sg] of [[from,-1],[to,1]]){
const ds=[0,.0004,.0012,.0025,.004,.0055,.012,.03,wide],pts=ds.map(d=>[f(d),d]);
for(let i=0;i+1<pts.length;i++){
const [a0,d0]=pts[i],[a1,d1]=pts[i+1],l=Math.hypot(a1-a0,d1-d0),na=sg*(d1-d0)/l,nd=-sg*(a1-a0)/l,n=[r.tx*na-r.nx*nd,0,r.tz*na-r.nz*nd];
const v=[[a0,d0,low(d0)],[a1,d1,low(d1)],[a1,d1,high(d1)],[a0,d0,high(d0)]].map(([a,d,y])=>{const p=at(a,d,y);return m.vert(...p,...n,p[0],p[2])});
if(sg<0){m.face(v[0],v[2],v[1]);m.face(v[0],v[3],v[2])}else{m.face(v[0],v[1],v[2]);m.face(v[0],v[2],v[3])}
}
}
}
const LIP=.034;
function holeEdge(p,n=18){
const lx=HX+LIP,lz=HZ+LIP,out=[];if(p.side){const dz=lz-Math.abs(p.z),a=Math.asin(clamp(dz/p.r,-1,1)),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,TAU+a,i/n);out.push([p.x+Math.cos(t)*p.r,(Math.abs(p.z)+Math.sin(t)*p.r)*s])}if(s<0)return out;return out.reverse()}
const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin(clamp((lz-cz)/p.r,-1,1)),a1=TAU+Math.PI/2*-1+Math.asin(clamp((lx-cx)/p.r,-1,1));
for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);out.push([sx*(cx+Math.cos(t)*p.r),sz*(cz+Math.sin(t)*p.r)])}return sx*sz>0?out.reverse():out;
}
function bedOutline(n=18){const e=POCKETS.map(p=>holeEdge(p,n));return e.flat()}
function bed(m){
const o=bedOutline(),at=m.count;for(const [x,z] of o)m.vert(x,0,z,0,1,0,x,z);
const sign=o.reduce((s,a,i)=>{const b=o[(i+1)%o.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0;
for(const [a,b,c] of ears(o))sign?m.face(at+a,at+c,at+b):m.face(at+a,at+c,at+b);
for(const p of POCKETS){const e=holeEdge(p),rows=[[0,0,1],[.0035,-.0015,.7],[.005,-.012,0]].map(([d,y,ny])=>{const k=m.count;for(const [x,z] of e){const ux=(p.x-x)/p.r,uz=(p.z-z)/p.r,h=Math.sqrt(1-ny*ny);m.vert(x+ux*d,y,z+uz*d,ux*h,ny,uz*h,x,z)}return k});for(let r=0;r<2;r++)for(let i=0;i+1<e.length;i++){const a=rows[r]+i,b=rows[r+1]+i;m.face(a,a+1,b+1);m.face(a,b+1,b)}}
}
function clothMesh(){const m=new Mesh();m.use('#ffffff');bed(m);for(let i=0;i<6;i++)cushion(m,i);return m}
const long=.16,half=.098,hole=.0625;
const mirror=(p,sx,sz)=>p.map(([x,z])=>[x*sx,z*sz]);
function cornerPiece(){
const p=POCKETS[3],cx=p.x,cz=p.z,ix=HX+wide,iz=HZ+wide,a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole),o=[[HX-long,iz]];
for(let i=0;i<=22;i++){const t=mix(a0,a1,i/22);o.push([cx+Math.cos(t)*hole,cz+Math.sin(t)*hole])}
o.push([ix,HZ-long],[EX,HZ-long]);const r=.075;for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;o.push([EX-r+Math.cos(t)*r,EZ-r+Math.sin(t)*r])}o.push([HX-long,EZ]);return o;
}
function sidePiece(){const p=POCKETS[4],iz=HZ+wide,a=Math.asin((iz-p.z)/hole),o=[[-half,iz]];for(let i=0;i<=22;i++){const t=mix(Math.PI-a,a,i/22);o.push([Math.cos(t)*hole,p.z+Math.sin(t)*hole])}o.push([half,iz],[half,EZ],[-half,EZ]);return o}
const pocketRing=(p,r)=>{const iz=HZ+wide,ix=HX+wide,n=24,o=[];if(p.side){const a=Math.asin((iz-Math.abs(p.z))/hole),s=Math.sign(p.az);for(let i=0;i<=n;i++){const t=mix(Math.PI-a,a,i/n);o.push([Math.cos(t)*r,RAIL_TOP+.001,s*(Math.abs(p.z)+Math.sin(t)*r)])}return o}
const sx=Math.sign(p.ax),sz=Math.sign(p.az),cx=Math.abs(p.x),cz=Math.abs(p.z),a0=Math.PI-Math.asin((iz-cz)/hole),a1=-Math.PI/2+Math.asin((ix-cx)/hole);for(let i=0;i<=n;i++){const t=mix(a0,a1,i/n);o.push([sx*(cx+Math.cos(t)*r),RAIL_TOP+.001,sz*(cz+Math.sin(t)*r)])}return o};
const PLAIN_STYLE={wood:'#6b3d22',layer:'wood',rough:.34,trim:'#c9993f',trimRough:.3,body:'#3b2114',legs:'turned',inlay:'#efe6cf',leather:'#1d1512'};
function tableMesh(style={}){
const s={...PLAIN_STYLE,...style},m=new Mesh({cut:.22}),wood=()=>m.use(s.wood,{t:s.layer,r:s.rough,m:s.woodMetal||0}),trim=(g=0)=>m.use(s.trim,{r:s.trimRough,m:s.trimMetal??1,g}),body=()=>m.use(s.body,{t:s.layer,r:s.rough+.12,m:s.woodMetal||0}),dark=()=>m.use(s.leather,{r:.75,t:'leather'});
for(const sz of [-1,1])for(const sx of [-1,1]){wood();m.slab(mirror([[half+.0008,HZ+wide],[HX-long-.0008,HZ+wide],[HX-long-.0008,EZ],[half+.0008,EZ]],sx,sz),-.062,RAIL_TOP,.006);trim();m.slab(mirror(cornerPiece(),sx,sz),-.064,RAIL_TOP+.0008,.006)}
for(const sx of [-1,1]){wood();m.slab(mirror([[HX+wide,-HZ+long+.0008],[HX+wide,HZ-long-.0008],[EX,HZ-long-.0008],[EX,-HZ+long+.0008]],sx,1),-.062,RAIL_TOP,.006)}
for(const sz of [-1,1]){trim();m.slab(mirror(sidePiece(),1,sz),-.064,RAIL_TOP+.0008,.006)}
const gem=(x,z)=>{m.use(s.inlay,{r:.22,g:s.inlayGlow||0});m.slab(circle(1,4).map(([a,b])=>[x+a*(Math.abs(z)>HZ?.0115:.0065),z+b*(Math.abs(z)>HZ?.0065:.0115)]),RAIL_TOP-.002,RAIL_TOP+.0006,.0008)};
for(let k=1;k<8;k++)if(k!==4)for(const sz of [-1,1])gem(-HX+k*HX/4,sz*(HZ+wide+.053));for(let k=1;k<4;k++)for(const sx of [-1,1])gem(sx*(HX+wide+.053),-HZ+k*HZ/2);
for(const p of POCKETS){
if(s.ring)m.use(s.ring.color,{r:s.ring.r??.3,m:s.ring.glow?0:1,g:s.ring.glow||0});else trim();m.tube(pocketRing(p,hole+.0015),.0032,{sides:7});dark();
m.in(()=>m.lathe([[hole-.0005,.036],[hole-.0005,-.012]],{sides:26}),p.x,0,p.z);const near=p.side&&p.z>0;                                         // the ball return runs right below the near side pocket
m.use('#050404',{r:.95});m.in(()=>m.lathe(near?[[hole-.0005,-.012],[hole*.94,-.078],[0,-.082]]:[[hole-.0005,-.012],[hole*.96,-.13],[hole*.72,-.2],[0,-.215]],{sides:26}),p.x,0,p.z);
if(!near)m.use(s.leather,{r:.5,t:'leather'}).in(()=>m.lathe([[hole*.75,-.225],[hole+.004,-.13],[hole+.006,-.06]],{sides:22}),p.x,0,p.z);
}
const X=EX-.022,Z=EZ-.022,y0=-.215,y1=-.06,w=.47,ty=TRAY.y-.012,tt=-.088;body();
m.box(0,y0,-Z+.02,X*2,y1-y0,.04,{skip:'+y'});for(const sx of [-1,1])m.box(sx*(X-.02),y0,0,.04,y1-y0,Z*2-.08,{skip:'+y'});
m.box(-(X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box((X+w)/2,y0,Z-.02,X-w,y1-y0,.04,{skip:'+y'});m.box(0,y0,Z-.02,w*2,ty-y0,.04,{skip:'-x+x'});m.box(0,tt,Z-.02,w*2,y1-tt,.04,{skip:'-x+x+y'});
m.use('#0a0908',{r:.8});m.quad([-w,ty,Z-.1],[w,ty,Z-.1],[w,tt,Z-.1],[-w,tt,Z-.1]);m.use('#15120f',{r:.6});m.quad([-w,ty,Z],[w,ty,Z],[w,ty,Z-.1],[-w,ty,Z-.1]);m.quad([-w,tt,Z-.1],[w,tt,Z-.1],[w,tt,Z],[-w,tt,Z]);m.quad([-w,ty,Z],[-w,ty,Z-.1],[-w,tt,Z-.1],[-w,tt,Z]);m.quad([w,ty,Z-.1],[w,ty,Z],[w,tt,Z],[w,tt,Z-.1]);
trim();const f=.007;for(const [x,y,a,b] of [[0,ty-f,w*2+f*2,f],[0,tt,w*2+f*2,f],[-w-f/2,ty,f,tt-ty],[w+f/2,ty,f,tt-ty]])m.box(x,y,Z+.001,a,b,.008);
m.box(FLAP[0],FLAP[1]-.045,Z,.1,.09,.006,{bevel:.002});m.use('#0a0908',{r:.9});m.box(FLAP[0],FLAP[1]-.036,Z+.002,.082,.072,.0035);
m.use('#120d0a',{r:1});m.quad([-X,y0,Z],[-X,y0,-Z],[X,y0,-Z],[X,y0,Z]);m.quad([-HX,-.05,HZ],[HX,-.05,HZ],[HX,-.05,-HZ],[-HX,-.05,-HZ]);
if(s.legs==='turned')for(const x of [-1,0,1])for(const z of [-1,1]){m.in(()=>{wood();const h=FLOOR;m.lathe([[.055,h],[.06,h+.02],[.04,h+.05],[.036,h+.08],[.062,h+.2],[.07,h+.27],[.052,h+.34],[.044,h+.37],[.062,h+.4],[.062,h+.42]],{sides:18});m.box(0,h+.42,0,.13,y0-h-.42,.13,{bevel:.008});trim();m.lathe([[.045,h+.355],[.05,h+.362],[.045,h+.369]],{sides:18});m.lathe([[.064,h],[.066,h+.012],[.058,h+.022]],{sides:18})},x*(X-.12),0,z*(Z-.11))}
else if(s.legs==='block')for(const x of [-1,1])for(const z of [-1,1]){m.in(()=>{wood();m.box(0,FLOOR+.03,0,.17,y0-FLOOR-.03,.17,{bevel:.014});trim();m.box(0,FLOOR,0,.18,.03,.18,{bevel:.006});m.box(0,y0-.05,0,.178,.012,.178)},x*(X-.17),0,z*(Z-.13))}
else if(s.legs==='truss'){for(const x of [-1,1]){for(const z of [-1,1]){m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.2),y0,z*(Z-.2)],.034,.034,{sides:14});m.rod([x*(X-.12),FLOOR,z*(Z-.12)],[x*(X-.55),y0,z*(Z-.2)],.018,.018,{sides:10});m.use('#1b1e21',{r:.9});m.in(()=>m.lathe([[0,FLOOR],[.06,FLOOR],[.05,FLOOR+.024],[0,FLOOR+.028]],{sides:14}),x*(X-.12),0,z*(Z-.12))}m.use('#aeb7bf',{r:.32,m:1,t:'brushed'});m.rod([x*(X-.135),FLOOR+.18,-(Z-.135)],[x*(X-.135),FLOOR+.18,Z-.135],.018,.018,{sides:10})}m.use('#d2572c',{r:.5});m.box(0,FLOOR+.165,0,(X-.135)*2,.03,.05,{bevel:.004})}
else{for(const x of [-1,1])m.in(()=>{body();m.lathe([[.3,FLOOR],[.31,FLOOR+.02],[.2,FLOOR+.09],[.13,FLOOR+.2],[.13,y0-.1],[.24,y0]],{sides:30});trim(s.footGlow||0);m.lathe([[.312,FLOOR+.004],[.316,FLOOR+.012],[.31,FLOOR+.02]],{sides:30})},x*.72,0,0)}
return m;
}
const LAMP={hx:.8,hz:.155,y:.86,round:.05};
function lampMesh(kind='glass',o={}){
const m=new Mesh({cut:.3}),{hx,hz}=LAMP,brass=()=>m.use(o.trim||'#c9993f',{r:.28,m:1}),up=o.up||1.6;
if(kind==='glass'){
const h=.21,tx=hx-.16,tz=.045,W=hx+.03,D=hz+.03,g=o.glass||'#1f7a4d',n=9;
const side=(a,b,c,d,parts)=>{for(let i=0;i<parts;i++){const p=(q,r,t)=>q.map((v,k)=>mix(v,r[k],t)),s0=i/parts+.006,s1=(i+1)/parts-.006;m.use(i%3===1?(o.accent||'#d9902f'):g,{r:.2,g:i%3===1?.75:.42});m.quad(p(a,b,s0),p(a,b,s1),p(d,c,s1),p(d,c,s0))}};
side([-W,0,D],[W,0,D],[tx,h,tz],[-tx,h,tz],n);side([W,0,-D],[-W,0,-D],[-tx,h,-tz],[tx,h,-tz],n);side([W,0,D],[W,0,-D],[tx,h,-tz],[tx,h,tz],2);side([-W,0,-D],[-W,0,D],[-tx,h,tz],[-tx,h,-tz],2);
brass();for(const z of [-1,1]){m.rod([-W,0,z*D],[W,0,z*D],.007,.007,{sides:6});m.rod([-tx,h,z*tz],[tx,h,z*tz],.006,.006,{sides:6});for(let i=0;i<=n;i++){const t=i/n;m.rod([mix(-W,W,t),0,z*D],[mix(-tx,tx,t),h,z*tz],.0035,.0035,{sides:5})}}
for(const x of [-1,1]){m.rod([x*W,0,-D],[x*W,0,D],.007,.007,{sides:6});m.rod([x*tx,h,-tz],[x*tx,h,tz],.006,.006,{sides:6});m.rod([x*tx*.8,h,0],[x*tx*.8,h+up,0],.0045,.0045,{sides:6});}
m.box(0,h-.004,0,tx*2,.012,tz*2);m.use('#efe0c0',{r:.9,g:.35});m.quad([-W+.01,.03,D-.01],[-tx,h-.01,tz],[tx,h-.01,tz],[W-.01,.03,D-.01],{n:[0,-.6,-.8]});m.quad([W-.01,.03,-D+.01],[tx,h-.01,-tz],[-tx,h-.01,-tz],[-W+.01,.03,-D+.01],{n:[0,-.6,.8]});
}else{
m.use(o.shell||'#20242b',{r:.35,m:o.shellMetal??.8});m.slab(roundBox(hx+.03,hz+.03,.06),.006,.05,.012);m.slab(roundBox(hx+.03,hz+.03,.06).map(([x,z])=>[x,z]),-.012,.008,.002);
brass();for(const x of [-1,1])m.rod([x*hx*.7,.05,0],[x*hx*(o.spread||.7),.05+up,0],.005,.005,{sides:6});if(o.edge){m.use(o.edge,{g:2.4,r:.5});m.tube(roundBox(hx+.034,hz+.034,.062,6).map(([x,z])=>[x,.02,z]),.005,{sides:6,closed:true})}
}
m.use(o.light||'#fff1d6',{r:.9,g:3.4});const p=roundBox(hx,hz,LAMP.round,5),at=m.count;m.vert(0,.002,0,0,-1,0);for(const [x,z] of p)m.vert(x,.002,z,0,-1,0);for(let i=0;i<p.length;i++)m.face(at,at+1+i,at+1+(i+1)%p.length);
return m;
}
function roundBox(hx,hz,r,n=4){const o=[];for(const [sx,sz,a] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,Math.PI*1.5]])for(let i=0;i<=n;i++){const t=a+i/n*Math.PI/2;o.push([sx*(hx-r)+Math.cos(t)*r,sz*(hz-r)+Math.sin(t)*r])}return o}
const CUE=1.47;
const OUTLINE=[[0,.0002],[.0006,.0036],[.0022,.0058],[.0062,.0064],[.0064,.0066],[.03,.0066],[.0302,.0065],[.3,.0073],[.55,.0092],[.728,.0106],[.7285,.0112],[.752,.0112],[.7525,.0108],[.95,.0124],[1.17,.0138],[1.36,.0148],[1.44,.015],[1.4402,.0142],[1.462,.0138],[1.468,.0118],[1.47,.0004]];
function cueShape(sides=20){
const v=[],tri=[],n=sides+1;OUTLINE.forEach(([x,r],i)=>{const a=OUTLINE[Math.max(0,i-1)],b=OUTLINE[Math.min(OUTLINE.length-1,i+1)],[nx,nr]=(()=>{const q=[-(b[1]-a[1]),b[0]-a[0]],l=Math.hypot(...q);return [q[0]/l,q[1]/l]})();for(let k=0;k<n;k++){const t=k/sides*TAU;v.push(x,Math.cos(t)*r,Math.sin(t)*r,nx,Math.cos(t)*nr,Math.sin(t)*nr,x/CUE,k/sides)}});
for(let i=0;i+1<OUTLINE.length;i++)for(let k=0;k<sides;k++){const a=i*n+k,b=a+n;tri.push(a,a+1,b+1,a,b+1,b)}
return {layout:[[0,3,'float'],[1,3,'float'],[2,2,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
function ballShape(sides,rows){
const v=[],tri=[];for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){const a=i/sides*TAU,b=j/rows*Math.PI;v.push(Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a))}
for(let j=0;j<rows;j++)for(let i=0;i<sides;i++){const k=j*(sides+1)+i,l=k+sides+1;if(j)tri.push(k,k+1,l);if(j<rows-1)tri.push(k+1,l+1,l)}
return {layout:[[0,3,'float']],data:new Float32Array(v),index:new Uint16Array(tri)};
}
return {CUE,EX,EZ,FLAP,FLOOR,LAMP,OUT,PLAIN_STYLE,RAIL_TOP,TRAY,ballShape,bed,bedOutline,clothMesh,cueShape,cushion,lampMesh,roundBox,tableMesh,trayPlace}});
def('cameras.js',()=>{
const {clamp,mix,smooth,deg,wrap,dot,sub,cross}=$('math.js');
const {EX,EZ,RAIL_TOP}=$('model.js');
const {HX,HZ}=$('table.js');
const VIEWS=['cue','wide','top'];
const CORNERS=[];for(const x of [-1,1])for(const z of [-1,1])CORNERS.push([x*(EX+.012),RAIL_TOP,z*(EZ+.012)]);
const back=(yaw,pitch)=>[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
const top=(yaw,pitch)=>[-Math.sin(pitch)*Math.sin(yaw),Math.cos(pitch),-Math.sin(pitch)*Math.cos(yaw)];
class Camera{
constructor(){this.now=null;this.goal={t:[0,0,0],yaw:.3,pitch:.6,dist:3,fov:deg(38)};this.speed=5;this.w=1280;this.h=720;this.area=[0,0,0,0];this.kick=0;this.rumble=0;this.time=0;this.motion=true;this.shakes=true;this.sx=this.sy=0;this.o={eye:[0,0,0],at:[0,0,0],up:[0,1,0],fov:1,shift:[0,0]}}
size(w,h,area=this.area){this.w=w;this.h=h;this.area=area}
get aspect(){return this.w/this.h}
free(){const [l,t,r,b]=this.area;return [Math.max(.2,(this.w-l-r)/this.w),Math.max(.2,(this.h-t-b)/this.h)]}
go(goal,speed=5){this.goal=goal;this.speed=speed;if(!this.now)this.jump(goal)}
jump(goal){this.goal=goal;this.now={...goal,t:[...goal.t]}}
hit(k){this.kick=Math.min(1,this.kick+k)}
step(dt){
this.time+=dt;const n=this.now,g=this.goal,k=this.motion?1-Math.exp(-this.speed*dt):1;if(!n)return;
for(let i=0;i<3;i++)n.t[i]=mix(n.t[i],g.t[i],k);n.yaw+=wrap(g.yaw-n.yaw)*k;n.pitch=mix(n.pitch,g.pitch,k);n.dist=mix(n.dist,g.dist,k);n.fov=mix(n.fov,g.fov,k);n.whole=mix(n.whole||0,g.whole||0,k);n.cap=mix(n.cap||0,g.cap||0,k);
const [l,t,r,b]=g.area||this.area;this.sx=mix(this.sx,-(l-r)/this.w-(g.sx||0),k);this.sy=mix(this.sy,(t-b)/this.h-(g.sy||0),k);this.kick*=Math.exp(-7*dt);this.rumble*=Math.exp(-2.6*dt);
}
out(walls=null){
const n=this.now,o=this.o,b=back(n.yaw,n.pitch),u=top(n.yaw,n.pitch),q=this.shakes&&this.motion?this.kick*.012+this.rumble*.034:0;let d=n.cap?Math.min(n.dist,1/n.cap):n.dist,r=Math.tan(n.fov/2),sx=this.sx,sy=this.sy;
if(walls){
const low=walls[2],s=smooth(.3,.5,n.pitch);
for(let i=0;i<3;i++)if(b[i]){
const far=b[i]>0?1:0;let e=walls[far][i];if(low&&i!==1)e=mix(low[far*2+i/2],e,s);let m=(e-n.t[i])/b[i];
if(i===1&&n.pitch>.95)m=Math.max(m,mix(m,n.dist,smooth(.95,1.2,n.pitch)));if(m>.2&&m<d)d=m;
}
}
if(d<n.dist){
const wide=this.aspect,p=r,A=this.frame(b,u,n.dist),B=this.frame(b,u,d),w=n.whole*smooth(.1,.5,B[4]);r*=n.dist/d;
if(w)r=mix(r,p*Math.max((B[1]-B[0])/(A[1]-A[0]),(B[3]-B[2])/(A[3]-A[2])),w);r=Math.min(r,Math.tan(Math.min(1.9,1.35/Math.sqrt(Math.min(1,wide)))/2));
if(w){sx+=w*((B[0]+B[1])/r-(A[0]+A[1])/p)/2/wide;sy+=w*((B[2]+B[3])/r-(A[2]+A[3])/p)/2}
}
const j=q?[Math.sin(this.time*71)*q,Math.sin(this.time*93+1)*q,Math.sin(this.time*83+2)*q]:[0,0,0];
for(let i=0;i<3;i++){o.at[i]=n.t[i]+j[i];o.eye[i]=n.t[i]+b[i]*d+j[i]}o.up[0]=u[0];o.up[1]=u[1];o.up[2]=u[2];o.fov=2*Math.atan(r);o.shift[0]=sx;o.shift[1]=sy;return o;
}
frame(b,u,far){
const s=cross(u,b),f=[9,-9,9,-9,9];for(const p of CORNERS){const q=sub(p,this.now.t),z=far-dot(q,b),x=dot(q,s)/Math.max(.05,z),y=dot(q,u)/Math.max(.05,z);f[0]=Math.min(f[0],x);f[1]=Math.max(f[1],x);f[2]=Math.min(f[2],y);f[3]=Math.max(f[3],y);f[4]=Math.min(f[4],z)}return f;
}
fit(yaw,pitch,fov,points=CORNERS,t=[0,0,0],pad=1){
const b=back(yaw,pitch),u=top(yaw,pitch),s=cross(u,b),tan=Math.tan(fov/2),[fx,fy]=this.free(),X=tan*this.aspect*fx/pad,Y=tan*fy/pad;let d=1;t=[...t];
for(let k=0;k<5;k++){
d=0;const c=points.map(p=>{const q=sub(p,t);return [dot(q,s),dot(q,u),dot(q,b)]});for(const [x,y,z] of c)d=Math.max(d,z+Math.abs(x)/X,z+Math.abs(y)/Y);
if(k===4)break;let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y,z] of c){const w=d-z;x0=Math.min(x0,x/w);x1=Math.max(x1,x/w);y0=Math.min(y0,y/w);y1=Math.max(y1,y/w)}
const mx=(x0+x1)/2*d,my=(y0+y1)/2*d;for(let i=0;i<3;i++)t[i]+=s[i]*mx+u[i]*my;
}
return {t,yaw,pitch,dist:d,fov,whole:points===CORNERS?1:0};
}
}
function viewGoal(cam,kind,o){
const zoom=o.zoom||1,tall=cam.h>cam.w*1.08;
if(kind==='top'){const g=cam.fit(tall?Math.PI/2:0,Math.PI/2,deg(27)),k=1-1/zoom;g.dist/=zoom;g.t=[mix(g.t[0],clamp(o.x,-HX*k,HX*k),k),0,mix(g.t[2],clamp(o.z,-HZ*k,HZ*k),k)];return g}
if(kind==='wide'){const yaw=(tall?Math.PI/2-.12:.3)+(o.yaw||0),pitch=clamp(deg(tall?42:34)+(o.pitch||0),deg(9),deg(82)),g=cam.fit(yaw,pitch,deg(34));g.dist/=zoom;const k=(1-1/zoom)*.7;g.t=[mix(g.t[0],o.x,k),g.t[1],mix(g.t[2],o.z,k)];return g}
const dx=Math.cos(o.angle),dz=Math.sin(o.angle),far=tall?1.5:1.18,pitch=clamp(deg(15.5)+(o.pitch||0),deg(5),deg(80));
const lead=.44*(1-smooth(deg(20),deg(70),pitch)*.8);return {t:[o.x+dx*lead,.0,o.z+dz*lead],yaw:Math.atan2(-dx,-dz)+(o.yaw||0),pitch,dist:far/zoom,fov:deg(tall?52:43)};
}
const EDGE=[[-1,-1],[1,-1],[1,1],[-1,1]];
function blocks({lo,hi},eye,at,more=0,tour=false){
let d=0;for(let i=0;i<3;i++)d+=Math.max(lo[i]-eye[i],0,eye[i]-hi[i])**2;if(d<((tour?.4:.85)+more)**2)return true;if(tour)return false;
const m=.06+more;if(!at.every((v,i)=>v>lo[i]-m&&v<hi[i]+m)){let a=0,b=1;for(let i=0;i<3;i++){const s=at[i]-eye[i]||1e-9,p=(lo[i]-m-eye[i])/s,q=(hi[i]+m-eye[i])/s;a=Math.max(a,Math.min(p,q));b=Math.min(b,Math.max(p,q))}if(a<=b)return true}
if(eye[1]<=RAIL_TOP||hi[1]<=RAIL_TOP||lo[1]>=eye[1])return false;const g=.12+more,c=EDGE.map(([x,z])=>[x*(EX+g)-eye[0],RAIL_TOP-eye[1],z*(EZ+g)-eye[2]]),mid=[-eye[0],RAIL_TOP-eye[1],-eye[2]];
for(let i=0;i<4;i++){const n=cross(c[i],c[(i+1)%4]),s=dot(n,mid)<0?-1:1;let far=0;for(let k=0;k<3;k++)far+=Math.max(s*n[k]*((k===1?Math.max(lo[1],RAIL_TOP):lo[k])-eye[k]),s*n[k]*((k===1?Math.min(hi[1],eye[1]):hi[k])-eye[k]));if(far<0)return false}
return true;
}
function watchGoal(cam,angle,o={}){const yaw=Math.atan2(-Math.cos(angle),-Math.sin(angle)),g=cam.fit(yaw+(o.yaw||0),deg(30),deg(40),CORNERS,[0,0,0],.94);g.cap=1/3.1;return g}
return {Camera,VIEWS,back,blocks,viewGoal,watchGoal}});
def('paint.js',()=>{
const {LAYERS}=$('mesh.js');
const {random,TAU,clamp,mix,smooth}=$('math.js');
const FONT="'Pool24','Arial Narrow','Roboto Condensed',Impact,sans-serif",TEXT="'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const N=256;let clouds=null;
function noise(){
if(clouds)return clouds;const rnd=random(77),out=new Float32Array(N*N);let sum=0;
for(const [cells,amp] of [[4,1],[8,.6],[16,.38],[32,.24],[64,.15],[128,.1]]){
const g=new Float32Array(cells*cells).map(()=>rnd()),k=cells/N;sum+=amp;
for(let y=0;y<N;y++){const gy=y*k,y0=Math.floor(gy),fy=gy-y0,ty=fy*fy*(3-2*fy),a=y0%cells*cells,b=(y0+1)%cells*cells;for(let x=0;x<N;x++){const gx=x*k,x0=Math.floor(gx),fx=gx-x0,tx=fx*fx*(3-2*fx),i=x0%cells,j=(x0+1)%cells;out[y*N+x]+=amp*((g[a+i]*(1-tx)+g[a+j]*tx)*(1-ty)+(g[b+i]*(1-tx)+g[b+j]*tx)*ty)}}
}
for(let i=0;i<out.length;i++)out[i]=clamp((out[i]/sum-.5)*1.7+.5,0,1);return clouds=out;
}
const at=(x,y)=>noise()[((Math.round(y)%N+N)%N)*N+((Math.round(x)%N+N)%N)];
const grain=random(5),dust=new Float32Array(N*N).map(()=>grain());
const speck=(x,y)=>dust[((y%N+N)%N)*N+((x%N+N)%N)];
const lines=(v,every,wide,soft=1)=>{const d=Math.abs((v%every+every)%every-every/2)-(every/2-wide/2);return clamp(d/soft+.5,0,1)};
const paint={
plain:()=>[1,1,1,.5],
wood:(x,y)=>{const w=at(x*.35,y*.06)*9+at(x*.1+40,y*.03)*5,r=.5+.5*Math.sin(w*TAU*.5),f=at(x*2.9,y*.12+90),p=speck(x,y>>4)*.12,v=.74+.26*r+.26*(f-.5)+p-.06;return [v*1.05,v,v*.9,.42+.2*(1-r)]},
planks:(x,y)=>{const b=Math.floor(x/32),j=lines(x+16,32,1.6),off=(b*97)%N,e=lines(y+off,N,1.8),w=at((x%32)*1.1+b*37,(y+off)*.09)*7,r=.5+.5*Math.sin(w*TAU*.6),t=.82+.3*speck(b*13,b*7),v=(.76+.2*r+.2*(at(x*3,y*.2+b*30)-.5))*t*(1-.62*Math.max(j,e));return [v*1.04,v,v*.92,.42+.25*Math.max(j,e)+.12*(at(x,y)-.5)]},
brick:(x,y)=>{const row=Math.floor(y/21.34),sx=x+(row%2)*21.34,b=Math.floor(sx/42.67),m=Math.max(lines(sx,42.67,3,1.4),lines(y,21.34,3,1.4)),t=.72+.46*speck(b*17+row*5,row*11+b),v=mix(t*(.86+.3*at(x*1.4,y*1.4)),.92+.2*at(x,y),m);return [mix(v*1.02,v*1.15,m),mix(v*.96,v*1.15,m),mix(v*.93,v*1.12,m),.62+.2*m]},
concrete:(x,y)=>{const v=.84+.3*at(x,y)+.1*(speck(x,y)-.5)-.22*smooth(.64,.7,at(x*2+50,y*2+9))*.4;const c=lines(x,128,1.2)*.25+lines(y,128,1.2)*.25;return [v*(1-c),v*(1-c),v*(1-c)*1.01,.42+.3*at(x+100,y+30)]},
tile:(x,y)=>{const sx=x+(Math.floor(y/21.34)%2)*21.34,m=Math.max(lines(sx,42.67,2.2,1.2),lines(y,21.34,2.2,1.2)),b=Math.floor(sx/42.67)*31+Math.floor(y/21.34)*7,v=mix(.95+.12*speck(b,b*3),.55,m);return [v,v,v*.985,.18+.6*m]},
brushed:(x,y)=>{const v=.9+.22*(at(x*.12,y*6)-.5)+.08*(speck(x>>4,y)-.5);return [v,v,v,.42+.3*speck(x>>5,y)]},
leather:(x,y)=>{const a=at(x*3,y*3),c=smooth(.42,.55,Math.abs(at(x*4+7,y*4)-.5)*2+a*.3),v=.82+.3*c*a;return [v,v,v,.5+.25*(1-c)]},
velvet:(x,y)=>{const v=.82+.36*at(x*2,y*5)+.1*(speck(x,y)-.5);return [v,v,v,.95]},
plaster:(x,y)=>{const v=.95+.1*at(x*.8,y*.8)+.05*(speck(x,y)-.5);return [v,v,v,.8]},
stone:(x,y)=>{const m=Math.max(lines(x,64,1.6),lines(y,64,1.6)),b=Math.floor(x/64)*5+Math.floor(y/64)*3,v=(.82+.22*speck(b*9,b)+.24*(at(x*1.3,y*1.3)-.5))*(1-.5*m);return [v,v,v*1.02,.3+.5*m+.3*(at(x*.7+60,y*.7)-.4)]},
ribs:(x,y)=>{const a=Math.sin(x/N*TAU*8),v=.86+.2*a+.05*(at(x,y)-.5);return [v,v,v,.4]},
plate:(x,y)=>{const u=x%64,w=y%64,d=(cx,cy,s)=>{const a=(u-cx)*s+(w-cy),b=(u-cx)-(w-cy)*s;return Math.max(Math.abs(a)/15,Math.abs(b)/4)},k=Math.min(d(16,16,1),d(48,48,1),d(48,16,-1),d(16,48,-1)),b=smooth(1.15,.8,k),v=.84+.32*b+.08*(at(x,y)-.5);return [v,v,v,.36+.2*(1-b)]},
windows:(x,y)=>{const i=Math.floor(x/8),j=Math.floor(y/8),u=x%8,w=y%8,lit=speck(i*7+3,j*13+5)>.52&&u>1&&u<6&&w>1&&w<6,t=.6+.8*speck(i+9,j*3),v=lit?1.9*t:.1;return [v,v*.93,v*.78,.3]},
carbon:(x,y)=>{const u=x>>4&3,w=y>>4&3,k=(u+w&3)<2,s=k?(x&15)/16:(y&15)/16,v=k?.62+.5*Math.sin(s*Math.PI):.34+.36*Math.sin(s*Math.PI);return [v,v,v*1.04,.3]},
marble:(x,y)=>{const w=at(x*.9,y*.9)*5+(x+y)/N*TAU*0,k=Math.abs(Math.sin(w*Math.PI+at(x*2,y*2)*3)),v=1.06-.5*Math.pow(1-k,5)-.12*at(x+30,y+90);return [v,v,v*1.01,.2]},
rust:(x,y)=>{const a=smooth(.45,.62,at(x*1.4,y*1.4)),v=.8+.3*at(x*3,y*3);return [mix(v,v*1.35,a),mix(v,v*.8,a),mix(v,v*.5,a),.4+.5*a]},
carpet:(x,y)=>{const a=(Math.floor(x/64)+Math.floor(y/64))%2,u=x%64-32,w=y%64-32,r=Math.hypot(u,w),d=a?smooth(20,17,r)-smooth(13,10,r):smooth(26,23,Math.abs(u)+Math.abs(w))-smooth(19,16,Math.abs(u)+Math.abs(w)),v=.74+.2*speck(x,y);return [v+d*.5,v+d*.36,v+d*.12,1]}
};
function layer(name){
const f=paint[name]||paint.plain,px=new Uint8Array(N*N*4);for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i+=4){const c=f(x,N-1-y);px[i]=clamp(c[0]*128,0,255);px[i+1]=clamp(c[1]*128,0,255);px[i+2]=clamp(c[2]*128,0,255);px[i+3]=clamp(c[3]*255,0,255)}
return px;
}
const LAYER_NAMES=Object.keys(LAYERS),LAYER_SIZE=N;
function felt(){
const n=256,px=new Uint8Array(n*n*4);for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){const w=.5+.25*Math.sin((x+y)*TAU/8)+.25*Math.sin((x-y)*TAU/8),v=.42+.3*w+.28*speck(x,y);px[i]=v*255;px[i+1]=clamp(at(x,y),0,1)*255;px[i+2]=speck(y*3,x)*255;px[i+3]=255}return px;
}
function noise3(n=32){
const px=new Uint8Array(n*n*n*4),rnd=random(9);
for(let ch=0;ch<4;ch++){
const acc=new Float32Array(n*n*n);let sum=0;
for(const [c,amp] of ch<2?[[4,1],[8,.55],[16,.3]]:[[8,1],[16,.6],[32,.35]]){
const g=new Float32Array(c*c*c).map(()=>rnd()),k=c/n;sum+=amp;const s=t=>t*t*(3-2*t);
for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){const X=x*k,Y=y*k,Z=z*k,a=X|0,b=Y|0,d=Z|0,u=s(X-a),v=s(Y-b),w=s(Z-d),q=(p,q2,r)=>g[(r%c)*c*c+(q2%c)*c+p%c];
acc[i]+=amp*mix(mix(mix(q(a,b,d),q(a+1,b,d),u),mix(q(a,b+1,d),q(a+1,b+1,d),u),v),mix(mix(q(a,b,d+1),q(a+1,b,d+1),u),mix(q(a,b+1,d+1),q(a+1,b+1,d+1),u),v),w)}
}
for(let i=0;i<acc.length;i++)px[i*4+ch]=clamp((acc[i]/sum-.5)*1.6+.5,0,1)*255;
}
return px;
}
function numbers(size=1024){
const c=canvas(size),g=c.getContext('2d'),s=size/4;g.fillStyle='#000';g.fillRect(0,0,size,size);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
for(let i=1;i<16;i++){const x=(i%4+.5)*s,y=(Math.floor(i/4)+.5)*s,t=String(i),px=s*(t.length>1?.78:.86);g.font=`${px}px ${FONT}`;g.fillText(t,x,y+px*.35);if(i===6||i===9){g.fillRect(x-px*.16,y+px*.4,px*.32,px*.07)}}
return c;
}
const CW=2048,CH=128,X=m=>m/1.47*CW;
const CUE_SIZE=[CW,CH];
const box2=(l,f,x,y,w,h)=>l.forEach((g,i)=>{g.fillStyle=f[i];g.fillRect(x,y,w,h)});
const MORE={
retrocue(q){q.shaft();q.band(.752,1.44,'#17171c',.35);const C=['#ff4f4f','#ffb03a','#ffe95c','#45d18a','#3fa9ff'];C.forEach((k,i)=>q.band(.79+i*.018,.805+i*.018,k,.3));q.wrap(1.02,1.22,'#26262e','#3c3c48');C.forEach((k,i)=>q.band(1.27+i*.018,1.285+i*.018,k,.3));
const inv=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000'];for(const y0 of [16,80])for(let j=0;j<8;j++)for(let i=0;i<11;i++)if(inv[j][i]==='1')box2([q.c,q.s],['#7dff9a','rgb(90,0,120)'],X(.91)+i*7,y0+j*4,7,4);q.joint('#d9d2c2',.2);for(const x of [1.02,1.22])q.ring(x,.005,'#d9d2c2');q.front()},
cone(q){q.shaft('#f3dcae','#b98345');q.band(.752,1.44,'#d79a4c',.6);q.c.strokeStyle='#9c5f24';q.c.lineWidth=5;for(let i=-40;i<90;i++)for(const k of [-1,1]){q.c.beginPath();q.c.moveTo(X(.752)+i*32,k>0?0:CH);q.c.lineTo(X(.752)+i*32+CH,k>0?CH:0);q.c.stroke()}
q.band(.752,.83,'#f7b7c6',.45);for(let i=0;i<9;i++){q.c.fillStyle='#f7b7c6';q.c.beginPath();q.c.ellipse(X(.83),(i+.5)*CH/9,18+q.rnd()*26,9,0,0,TAU);q.c.fill()}for(let i=0;i<70;i++){q.c.save();q.c.translate(X(.757+q.rnd()*.07),q.rnd()*CH);q.c.rotate(q.rnd()*3);q.c.fillStyle=['#ff5470','#4cc3ff','#ffe066','#7be08a','#ffffff'][i%5];q.c.fillRect(-5,-1.6,10,3.2);q.c.restore()}q.band(.7285,.752,'#6b3a1c',.3);q.band(1.42,1.44,'#6b3a1c',.3);q.front()},
neoncue(q){q.band(.0302,.7285,'#15121f',.3);q.band(.752,1.44,'#120f1b',.3);for(const [o,col] of [[0,'#ff3fd0'],[.5,'#35d6ff']]){for(const [g,f,w] of [[q.c,col,9],[q.s,'rgb(70,0,255)',9]]){g.strokeStyle=f;g.lineWidth=w;for(const k of [-1,0,1]){g.beginPath();for(let x=X(.04);x<=X(1.43);x+=6){const y=((x/CW*9+o)%1)*CH;if(x<X(.04)+1||((x/CW*9+o)%1)<.027)g.moveTo(x,y+k*CH);else g.lineTo(x,y+k*CH)}g.stroke()}}}q.joint('#c9b6ff',1);q.wrap(1.02,1.22,'#191426','#3a2d5c');for(const x of [1.02,1.22,1.42])q.ring(x,.005,'#ff8ae6',.3,.2,1);q.front('#e9dcff')},
clearcue(q){q.band(.0302,.7285,'#cfe6ee',.04);q.band(.752,1.44,'#bfe0ea',.04);q.c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<120;i++){q.c.beginPath();q.c.arc(X(.76+q.rnd()*.66),q.rnd()*CH,1+q.rnd()*3.4,0,TAU);q.c.fill()}q.joint('#eef6fa',1);for(const x of [.76,1.02,1.22,1.42])q.ring(x,.007,'#8fd8ea',.1,.8);q.front('#eefaff')},
level0(q){q.band(.0302,.7285,'#d9c26a',.6);q.band(.752,1.44,'#c9b04c',.75);for(const [f,t] of [[.04,.7285],[.752,1.44]])for(let x=X(f);x<X(t);x+=22)for(let y=0;y<CH;y+=16){q.c.strokeStyle='#a98d34';q.c.lineWidth=2;q.c.beginPath();q.c.moveTo(x,y+12);q.c.lineTo(x+11,y+4);q.c.lineTo(x+22,y+12);q.c.stroke()}q.wrap(1.02,1.22,'#8a7740','#6f5e2f',.95);for(const x of [1.02,1.22])q.ring(x,.008,'#efe6b8',.6,0);for(let i=0;i<4;i++)box2([q.c,q.s],['#fbffe6','rgb(120,0,210)'],X(.82+i*.045),CH*.42,X(.028),12);q.joint('#8f8a70',.3);q.front('#f4efd0')},
gold(q){q.band(.0302,.7285,'#e8bf5c',.16,1);q.band(.752,1.44,'#d9a93a',.14,1);for(let i=0;i<5;i++)q.ring(.79+i*.05,.006,'#8a6120',.3,1);q.points(.84,1.0,'#fff0b8',6,{metal:1,rough:.08,wide:.5});q.wrap(1.02,1.22,'#8c6420','#f0cf78',.4);q.points(1.26,1.42,'#8a6120',8,{metal:1,wide:.4});q.joint('#fff0c0',1);q.front('#fff6dc')},
glitchcue(q){const k=CH/8;for(const [f,t] of [[.0302,.7285],[.752,1.44]])for(let x=X(f),i=0;x<X(t);x+=k,i++)for(let j=0;j<8;j++)box2([q.c,q.s],[(i+j)%2?'#ff00d4':'#08080a','rgb(80,0,'+((i+j)%2?70:0)+')'],x,j*k,Math.min(k,X(t)-x),k);for(let i=0;i<26;i++)box2([q.c,q.s],[['#00ffe0','#ffffff','#ffee00'][i%3],'rgb(60,0,200)'],X(.76+q.rnd()*.6),Math.floor(q.rnd()*16)*8,20+q.rnd()*120,5);q.joint('#ffffff',0);q.c.fillStyle='#fff';q.c.font='26px monospace';for(const y of [40,104])q.c.fillText('cue_final_v2.png',X(1.03),y);q.front('#00ffe0')},
galaxy(q){q.shaft('#3a3350','#1a1628');q.band(.752,1.44,'#0a0820',.1);for(let i=0;i<90;i++){const x=X(.76+q.rnd()*.66),y=q.rnd()*CH,r=20+q.rnd()*70,g=q.c.createRadialGradient(x,y,0,x,y,r),k=['120,60,255','255,70,170','40,150,255'][i%3];g.addColorStop(0,'rgba('+k+',.3)');g.addColorStop(1,'rgba('+k+',0)');q.c.fillStyle=g;q.c.fillRect(x-r,y-r,r*2,r*2)}for(let i=0;i<420;i++){const x=X(.755+q.rnd()*.68),y=q.rnd()*CH,w=q.rnd()<.08?3.4:1.6;box2([q.c,q.s],['#fff','rgb(40,0,255)'],x,y,w,w)}q.joint('#bda8ff',1);for(const x of [.76,1.02,1.22,1.43])q.ring(x,.005,'#d8c8ff',.2,1);q.front('#efe8ff')},
concorde(q){q.band(.0302,.7285,'#f2f4f6',.16);q.band(.752,1.44,'#eef1f4',.16);for(const y of [CH*.24,CH*.74]){for(let i=0;i<30;i++)box2([q.c,q.s],['#1d2a3c','rgb(40,40,0)'],X(.79+i*.0125),y,X(.006),6);box2([q.c,q.s],['#1c3f94','rgb(50,0,0)'],X(.76),y+12,X(.62),4);box2([q.c,q.s],['#d8232f','rgb(50,0,0)'],X(.76),y+18,X(.62),3)}q.wrap(1.02,1.22,'#cfd6dd','#aab4be',.6);q.points(1.27,1.44,'#1c3f94',2,{wide:.7});q.points(1.33,1.44,'#d8232f',2,{wide:.5});q.joint('#aeb8c2',1);q.front('#20262e')},
developer(q){q.band(.0302,.7285,'#10151c',.3);q.band(.752,1.44,'#0c1016',.3);const L=['if(pot){win()}','while(1)shoot();','// aim later','let luck=0/0','git push --pray','return ball[8]','fix(fix(fix))'],K=['#7ee787','#79c0ff','#ffa657','#d2a8ff'];q.c.font=q.s.font='15px monospace';for(let i=0;i<46;i++){const x=X(.76+q.rnd()*.6),y=14+Math.floor(q.rnd()*8)*15.5,t=L[i%L.length];q.c.fillStyle=K[i%4];q.s.fillStyle='rgb(70,0,150)';q.c.fillText(t,x,y);q.s.fillText(t,x,y)}q.joint('#7ee787',.2);q.wrap(1.02,1.22,'#161c25','#263140');for(const x of [1.02,1.22,1.42])q.ring(x,.005,'#7ee787',.3,0,.8);q.front('#d6ffe0')}
};
function cueSheets(id){
const a=canvas(CW,CH),b=canvas(CW,CH),c=a.getContext('2d'),s=b.getContext('2d'),rnd=random(id.length*977+id.charCodeAt(0));
const band=(from,to,color,rough=.3,metal=0,glow=0)=>{if(color){c.fillStyle=color;c.fillRect(X(from),0,X(to)-X(from),CH)}s.fillStyle=`rgb(${rough*255},${metal*255},${glow*255})`;s.fillRect(X(from),0,X(to)-X(from),CH)};
const wood=(from,to,base,dark,n=60,rough=.24)=>{band(from,to,base,rough);c.save();c.beginPath();c.rect(X(from),0,X(to)-X(from),CH);c.clip();for(let i=0;i<n;i++){c.globalAlpha=.06+.16*rnd();c.strokeStyle=dark;c.lineWidth=.6+rnd()*2.4;const y=rnd()*CH,x=X(from)-40+rnd()*(X(to)-X(from)),l=120+rnd()*700;for(const o of [-CH,0,CH]){c.beginPath();c.moveTo(x,y+o);c.bezierCurveTo(x+l*.3,y+o+rnd()*8-4,x+l*.6,y+o+rnd()*8-4,x+l,y+o);c.stroke()}}c.restore();c.globalAlpha=1};
const ring=(at,w,color,rough=.2,metal=1,glow=0)=>band(at-w/2,at+w/2,color,rough,metal,glow);
const points=(from,to,color,n=4,{off=0,rough=.22,metal=0,glow=0,wide=.86}={})=>{for(const [g,f] of [[c,color],[s,`rgb(${rough*255},${metal*255},${glow*255})`]]){g.fillStyle=f;for(let i=-1;i<=n;i++){const y=(i+off)/n*CH,h=CH/n*wide/2;g.beginPath();g.moveTo(X(from),y);g.lineTo(X(to),y-h);g.lineTo(X(to),y+h);g.closePath();g.fill()}}};
const wrap=(from,to,base,thread,rough=.85)=>{band(from,to,base,rough);c.fillStyle=thread;for(let x=X(from);x<X(to);x+=3)c.fillRect(x,0,1.2,CH)};
const front=(ferrule='#f3efe4')=>{band(0,.0063,'#3d6f93',.95);band(.0063,.0302,ferrule,.25)},back=()=>band(1.44,1.47,'#17171a',.8);
const joint=(color='#c9993f',metal=1)=>{band(.7285,.752,color,.22,metal);ring(.7265,.002,'#111',.4,0);ring(.754,.002,'#111',.4,0)};
const shaft=(base='#ead2a2',dark='#a9793e')=>wood(.0302,.7285,base,dark,50);
if(id==='maple'){shaft();wood(.752,1.44,'#c98f4e','#7d4a1c',90);joint('#d9d2c2',.2);points(.86,1.0,'#5a2f18',4);wrap(1.02,1.22,'#2b2f38','#4b515e');ring(1.02,.004,'#c9993f');ring(1.22,.004,'#c9993f');ring(1.36,.004,'#5a2f18',.3,0)}
else if(id==='chalkblue'){shaft();wood(.752,1.44,'#2f74b8','#163f6d',80);joint('#eef4fb',.1);points(.84,1.0,'#dcebf7',4);points(.88,1.0,'#7fb6e6',4,{wide:.5});wrap(1.02,1.22,'#dfe9f2','#9fc0dc');for(const x of [1.02,1.22,1.4])ring(x,.005,'#eef4fb',.3,0);c.fillStyle='#ffffff';for(let i=0;i<260;i++){c.globalAlpha=.1+.25*rnd();c.fillRect(X(1.23)+rnd()*X(.2),rnd()*CH,1+rnd()*3,1+rnd()*2)}c.globalAlpha=1}
else if(id==='rosewood'){shaft();wood(.752,1.44,'#5b1f1a','#1d0806',110,.18);joint();points(.82,1.0,'#c9993f',4,{metal:1,wide:.9});points(.832,1.0,'#5b1f1a',4,{wide:.76});points(.87,1.0,'#d8b168',4,{metal:1,wide:.36});wrap(1.02,1.22,'#3a1c12','#6f4128');for(const x of [1.02,1.22,1.3,1.42])ring(x,.006,'#d0a24a');for(let i=0;i<8;i++){c.fillStyle='#d0a24a';s.fillStyle='rgb(50,255,0)';for(const g of [c,s]){g.beginPath();const x=X(1.36),y=(i+.5)*CH/8;g.moveTo(x-16,y);g.lineTo(x,y-6);g.lineTo(x+16,y);g.lineTo(x,y+6);g.fill()}}}
else if(id==='carbon'){
band(.0302,.7285,'#23272c',.28);band(.752,1.44,'#1d2126',.26);for(const [f,t] of [[.04,.7285],[.752,1.44]])for(let x=X(f);x<X(t);x+=8)for(let y=0;y<CH;y+=8){c.fillStyle=((x-X(f))/8+y/8)%4<2?'#343b43':'#171a1e';c.fillRect(x,y,8,8)}
joint('#bfe9ff',.9);wrap(1.02,1.22,'#0f1114','#2a3037',.7);for(const x of [.78,1.02,1.22,1.4])ring(x,.004,'#9fe6ff',.2,.4,.35);points(.8,.98,'#9fe6ff',2,{wide:.12,glow:.3});front('#dff6ff')}
else if(id==='midnight'){
shaft('#dcc79a','#94703c');band(.752,1.44,'#101a3a',.16);joint('#c8ccd6',1);for(let i=0;i<70;i++){c.fillStyle=`rgba(255,240,200,${.3+.6*rnd()})`;const x=X(.76+rnd()*.24);c.fillRect(x,rnd()*CH,1.6,1.6)}
for(const y of [CH*.2,CH*.7]){c.fillStyle='#b9202b';c.fillRect(X(.8),y-9,X(.19),18);s.fillStyle='rgb(60,40,0)';s.fillRect(X(.8),y-9,X(.19),18);for(let i=0;i<13;i++){c.fillStyle='#ffe7a6';s.fillStyle='rgb(80,0,190)';for(const g of [c,s])g.fillRect(X(.808+i*.014),y-5,X(.009),8)}}
wrap(1.02,1.22,'#1b1f2e','#343b55');for(const x of [1.02,1.22,1.42])ring(x,.006,'#cfd4de');c.fillStyle='#d9b45a';s.fillStyle='rgb(60,255,0)';for(const g of [c,s])for(const y of [CH*.25,CH*.42]){g.fillRect(X(1.24),y,X(.17),2);for(let i=0;i<18;i++)g.fillRect(X(1.242+i*.0095),y-3,2,8)}}
else if(id==='runway'){
shaft('#d9d3c6','#9b9384');band(.752,1.44,'#2a2e34',.45);for(let i=0;i<900;i++){c.fillStyle=rnd()<.5?'#343940':'#22262b';c.fillRect(X(.76)+rnd()*X(.68),rnd()*CH,2,1.4)}joint('#aeb6be',1);
for(let i=0;i<9;i++){const x=X(.79+i*.024);for(const y of [CH*.1,CH*.4]){c.fillStyle=y<CH*.2?'#ffffff':'#ffd27a';s.fillStyle='rgb(80,0,230)';for(const g of [c,s]){g.beginPath();g.arc(x,y,3.4,0,TAU);g.fill()}}c.fillStyle='#e8e8e0';if(i%2)c.fillRect(x,CH*.25-1.5,X(.016),3)}
wrap(1.02,1.22,'#191c20','#33383f');for(const x of [1.02,1.22])ring(x,.005,'#aeb6be');c.fillStyle='#f0efe8';c.font=`44px ${FONT}`;c.textAlign='center';c.save();c.translate(X(1.32),CH*.3);c.fillText('24',0,14);c.fillText('06',0,14+CH/2);c.restore();ring(1.42,.008,'#48b3ff',.4,0,.9)}
else if(id==='jade'){
shaft('#e8dcc0','#b39a68');band(.752,1.44,'#1c6b4c',.14);joint('#d9b45a');for(let i=0;i<400;i++){c.globalAlpha=.08;c.fillStyle=rnd()<.5?'#9fe0bf':'#0c3f2c';c.beginPath();c.ellipse(X(.76)+rnd()*X(.68),rnd()*CH,20+rnd()*50,2+rnd()*8,rnd(),0,TAU);c.fill()}c.globalAlpha=1;
for(const [w,col,su] of [[26,'#0d4a33','rgb(70,0,0)'],[15,'#6fd0a2','rgb(40,0,0)'],[3.4,'#e2bd62','rgb(50,255,0)']])for(const [g,f] of [[c,col],[s,su]]){g.strokeStyle=f;g.lineWidth=w;for(const o of [-1,0,1]){g.beginPath();for(let x=X(.755);x<=X(1.44);x+=8){const t=(x-X(.755))/X(.685);const y=((t*5)%1)*CH;if(x===X(.755)||((t*5)%1)<8/X(.685)*5)g.moveTo(x,y+o*CH);else g.lineTo(x,y+o*CH)}g.stroke()}}
for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#e2bd62')}
else if(id==='molten'){
shaft('#4a4442','#1d1918');band(.752,1.44,'#17100e',.55);joint('#5a5250',1);
const web=(w,col,su)=>{const r=random(31);for(const [g,f] of [[c,col],[s,su]]){const q=random(31);g.strokeStyle=f;g.lineWidth=w;for(let i=0;i<64;i++){let x=X(.76)+q()*X(.66),y=q()*CH;for(const o of [-CH,0,CH]){const p=random(i*7+3);let u=x,v=y+o;g.beginPath();g.moveTo(u,v);for(let k=0;k<6;k++){u+=(p()-.3)*34;v+=(p()-.5)*30;g.lineTo(u,v)}g.stroke()}}}return r};
web(9,'#7a1c06','rgb(140,0,60)');web(4,'#ff5a12','rgb(140,0,200)');web(1.6,'#ffd36a','rgb(140,0,255)');for(const x of [1.02,1.22])ring(x,.006,'#3a3431',.4,1)}
else if(MORE[id])MORE[id]({c,s,rnd,band,wood,ring,points,wrap,joint,shaft,front});
else{
shaft('#d8c79c','#8a6d3e');band(.752,1.44,'#0a0f22',.14);joint('#35e0c2',.6,.4);wrap(1.02,1.22,'#0d1430','#1c2a58',.6);for(const x of [.76,1.02,1.22,1.43])ring(x,.005,'#35e0c2',.3,.4,.7);
const g1=[c,s];for(let i=0;i<30;i++){const col=i%15,row=i<15?0:1,x=X(1.032+col*.0132),y=(row+.5)*CH/2+(col%2?9:-9);for(const g of g1){g.strokeStyle=g===c?(i%3?'#f1d38a':'#7ff5dd'):'rgb(70,60,200)';g.fillStyle=g.strokeStyle;g.lineWidth=2;symbol(g,i,x,y,6.5)}}
points(.8,1.0,'#35e0c2',3,{wide:.16,glow:.7});points(.84,1.0,'#f1d38a',3,{wide:.1,off:.5,metal:1})}
if(id!=='carbon'&&!MORE[id])front(id==='molten'?'#2a2523':id==='afterhours'?'#dffbf4':undefined);back();return [a,b];
}
function symbol(g,i,x,y,r){
const L=(...p)=>{g.beginPath();g.moveTo(x+p[0]*r,y+p[1]*r);for(let k=2;k<p.length;k+=2)g.lineTo(x+p[k]*r,y+p[k+1]*r);g.stroke()},O=(a,b,q,f)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,0,TAU);f?g.fill():g.stroke()},A=(a,b,q,s,e)=>{g.beginPath();g.arc(x+a*r,y+b*r,q*r,s,e);g.stroke()};
[()=>{A(0,0,.9,.6,5.7);A(.45,0,.75,1.1,5.2)},()=>{O(0,0,.9);L(-.5,0,.5,0)},()=>{L(-.6,-.9,.6,-.9,.6,.9,.2,.6,-.2,.9,-.6,.6,-.6,-.9);L(-.3,-.3,.3,-.3)},()=>{L(0,-1,0,1);O(0,0,.35)},()=>{L(-.8,-.5,.8,-.5,.8,.1,-.8,.1,-.8,-.5);L(0,.1,0,1)},()=>{L(-.7,0,.7,0,.7,.9,-.7,.9,-.7,0);A(0,0,.5,Math.PI,TAU)},
()=>{L(-.9,.5,-.9,-.5,.9,-.5,.9,.5,-.9,.5);O(-.4,.8,.18);O(.4,.8,.18)},()=>{L(-.6,1,-.6,-1);L(.6,1,.6,-1);A(0,-1,.6,0,Math.PI);L(-1,.5,1,.5)},()=>{O(-.4,0,.45);L(.05,0,1,0,1,.4);L(.6,0,.6,.3)},()=>{O(0,0,.95);O(0,0,.4)},()=>{L(-.6,-1,.6,-1,.6,1,-.6,1,-.6,-1);L(-.3,.5,.3,.5)},()=>{O(0,0,.95);L(0,-.6,0,0,.5,.2)},
()=>{L(-1,.1,1,-.8,.1,.9,-.1,.2,-1,.1)},()=>{L(-.9,-1,-.9,1);L(-.9,-.7,.9,-.2,-.9,.2)},()=>{L(-.6,-.1,0,-.8,.6,-.1);L(-.6,.3,0,1,.6,.3)},()=>{L(-1,.2,1,.2,.6,.8,-.6,.8,-1,.2);L(0,.2,0,-.9,.6,-.2)},()=>{for(let a=0;a<3;a++)for(let b=0;b<=a;b++)O((b-a/2)*.75,(a-1)*.65,.28)},()=>{O(0,-.1,.75);L(-.4,.9,.4,.9)},
()=>{L(-.6,-.9,-.6,.9);L(.6,-.9,.6,.9);O(0,0,.3,1)},()=>{L(-.9,-.6,.9,-.6,.9,.6,-.9,.6,-.9,-.6);L(-.9,-.6,0,.1,.9,-.6)},()=>{L(-.9,.8,-.9,-.8,.9,-.8,.9,.8,-.1,.8,.2,.4)},()=>{O(-.6,.4,.33);O(.6,.4,.33);O(0,-.5,.33)},()=>{L(-.9,-.9,-.9,.9);L(.9,-.9,.9,.9);A(0,-.6,.95,.35,2.8)},()=>{O(0,-.45,.42);O(0,.45,.5)},()=>{L(-.9,-.6,.9,-.6,.9,.7,-.9,.7,-.9,-.6);O(0,.05,.4)},
()=>{A(-.45,0,.5,1.2,5.1);A(.45,0,.5,-1.9,1.9)},()=>{L(-.9,.4,-.9,-.4,.4,-.4,.9,.4,-.9,.4);O(-.4,.7,.2);O(.4,.7,.2)},()=>{L(-.9,-.3,-.3,-.3,.2,.1,.9,.3,.9,.6,-.9,.6,-.9,-.3)},()=>{O(0,.3,.5,1);for(const a of [-.75,-.25,.25,.75])O(a,-.45+Math.abs(a)*.4,.2,1)},()=>{O(0,0,.95);O(0,0,.6);O(0,0,.25,1)}][i]();
}
return {CUE_SIZE,FONT,LAYER_NAMES,LAYER_SIZE,TEXT,canvas,cueSheets,felt,layer,noise3,numbers,symbol}});
def('props.js',()=>{
const {TAU,mix,random}=$('math.js');
const F=-.79;
const BRASS='#c9993f',STEEL='#aab2ba';
const brass=(m,o={})=>m.use(BRASS,{r:.3,m:1,...o}),steel=(m,o={})=>m.use(STEEL,{r:.32,m:1,...o}),black=(m,o={})=>m.use('#15161a',{r:.6,...o});
const at=(m,x,z,ry,fn,y=F)=>m.in(fn,x,y,z,0,ry,0);
function wall(m,x0,x1,y0,y1,holes=[],cut=.42){
const xs=[...new Set([x0,x1,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),ys=[...new Set([y0,y1,...holes.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<ys.length;j++){const cx=(xs[i]+xs[i+1])/2,cy=(ys[j]+ys[j+1])/2;if(cx<x0||cx>x1||cy<y0||cy>y1||holes.some(h=>cx>h[0]&&cx<h[1]&&cy>h[2]&&cy<h[3]))continue;m.quad([xs[i],ys[j],0],[xs[i+1],ys[j],0],[xs[i+1],ys[j+1],0],[xs[i],ys[j+1],0],{cut,uv:null})}
}
function reveal(m,x0,x1,y0,y1,d){m.quad([x0,y0,0],[x0,y0,-d],[x0,y1,-d],[x0,y1,0]);m.quad([x1,y0,-d],[x1,y0,0],[x1,y1,0],[x1,y1,-d]);m.quad([x0,y0,0],[x1,y0,0],[x1,y0,-d],[x0,y0,-d]);m.quad([x0,y1,-d],[x1,y1,-d],[x1,y1,0],[x0,y1,0])}
function bars(m,x0,x1,y0,y1,nx,ny,t=.035,d=.05,frame=.06){
m.box((x0+x1)/2,y0,0,x1-x0,frame,d);m.box((x0+x1)/2,y1-frame,0,x1-x0,frame,d);m.box(x0+frame/2,y0+frame,0,frame,y1-y0-frame*2,d);m.box(x1-frame/2,y0+frame,0,frame,y1-y0-frame*2,d);
for(let i=1;i<nx;i++)m.box(mix(x0,x1,i/nx),y0+frame,0,t,y1-y0-frame*2,d*.7,{skip:'+y-y'});for(let j=1;j<ny;j++)m.box((x0+x1)/2,mix(y0,y1,j/ny)-t/2,0,x1-x0-frame*2,t,d*.7,{skip:'+x-x'});
}
const floor=(m,x0,x1,z0,z1,y=F,cut=.24)=>m.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],{cut});
const ceiling=(m,x0,x1,z0,z1,y,cut=.6)=>m.quad([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],{cut});
function stool(m,x,z,{h=.74,seat='#7a1f22',r=.17,leg=brass,ry=0,y=F}={}){at(m,x,z,ry,()=>{leg(m);m.lathe([[.19,0],[.2,.008],[.19,.02],[.03,.034],[.022,.06],[.022,h-.06]],{sides:16});m.ring(0,.24,0,.135,.009,{sides:16,tube:5});for(let i=0;i<3;i++){const a=i/3*TAU;m.rod([Math.cos(a)*.02,.24,Math.sin(a)*.02],[Math.cos(a)*.135,.24,Math.sin(a)*.135],.006,.006,{sides:5,caps:false})}m.lathe([[r*.8,h-.06],[r+.006,h-.045],[r+.006,h-.02]],{sides:18});m.use(seat,{r:.42,t:'leather'});m.lathe([[r,h-.03],[r+.012,h],[r-.01,h+.028],[r*.5,h+.036],[0,h+.034]],{sides:18})},y)}
function chair(m,x,z,ry,{wood='#4a2c1a',seat='#7a1f22'}={}){at(m,x,z,ry,()=>{m.use(wood,{t:'wood',r:.45});for(const sx of [-1,1]){m.rod([sx*.18,0,.18],[sx*.165,.44,.165],.014,.019,{sides:7});m.rod([sx*.19,0,-.2],[sx*.165,.46,-.165],.014,.019,{sides:7});m.rod([sx*.165,.46,-.165],[sx*.15,.86,-.235],.018,.013,{sides:7})}m.box(0,.41,0,.38,.045,.38,{bevel:.012});m.in(()=>{m.box(0,.74,0,.31,.1,.018,{bevel:.006});m.box(0,.62,0,.3,.04,.014,{bevel:.004})},0,0,-.21,-.12);m.use(seat,{r:.45,t:'leather'});m.box(0,.455,0,.36,.04,.36,{bevel:.018})})}
function roundTable(m,x,z,{r=.34,h=.72,top='#5a341e',leg=black,surface='wood'}={}){at(m,x,z,0,()=>{leg(m);m.lathe([[.2,0],[.2,.012],[.05,.03],[.026,.06],[.026,h-.05],[.09,h-.03]],{sides:14});m.use(top,{t:surface,r:.3});m.lathe([[0,h-.032],[r-.01,h-.032],[r,h-.022],[r,h-.008],[r-.008,h],[0,h]],{sides:26})})}
function booth(m,x,z,ry,w,{seat='#7a1f22',base='#2a1a10',h=.95,depth=.55}={}){at(m,x,z,ry,()=>{m.use(base,{t:'wood',r:.45});m.box(0,0,depth/2,w,.3,depth-.06,{skip:'-y-z'});m.box(0,0,.05,w+.06,h+.05,.05,{bevel:.012});m.use(seat,{r:.42,t:'leather'});const n=Math.max(2,Math.round(w/.55));for(let i=0;i<n;i++){const c=(i+.5)/n*w-w/2,k=w/n;m.box(c,.3,depth/2+.03,k-.008,.15,depth-.04,{bevel:.035});m.in(()=>m.box(0,0,0,k-.008,h-.5,.11,{bevel:.035}),c,.47,.125,-.09)}m.use(base,{t:'wood',r:.35});m.box(0,h,.07,w+.06,.035,.1,{bevel:.008})})}
function plant(m,x,z,{h=1.1,pot='#7d4630',leaf='#2f6a3a',n=13,seed=1,y=F}={}){at(m,x,z,0,()=>{const rnd=random(seed);m.use(pot,{r:.8});m.lathe([[0,.001],[.13,0],[.17,.25],[.18,.27],[.165,.28],[.15,.26],[0,.24]],{sides:16});for(let i=0;i<n;i++){const a=i*2.4+rnd()*.5,l=h*(.55+.45*rnd()),lean=.25+rnd()*.75,wide=.05+.05*rnd();m.use(leaf,{r:.55});m.sheet((u,v)=>{const s=v,r=lean*l*s*s*.75,y=.26+l*Math.sin(s*1.45)*.72+(1-s)*0,w=wide*Math.sin(Math.PI*Math.min(1,s*.92+.06))*(u-.5)*2,c=Math.cos(a),e=Math.sin(a);return [c*r-e*w,y-Math.abs(u-.5)*wide*.5,e*r+c*w]},2,5,{both:true})}},y)}
const SHAPES=[[[0,0],[.037,.002],[.038,.02],[.038,.17],[.03,.2],[.013,.225],[.012,.29],[.015,.292],[.015,.305],[0,.306]],[[0,0],[.043,.002],[.045,.02],[.045,.13],[.04,.155],[.016,.18],[.014,.24],[.018,.245],[.018,.262],[0,.264]],[[0,0],[.032,.001],[.033,.03],[.033,.19],[.024,.225],[.011,.26],[.011,.32],[.014,.325],[0,.334]]];
function bottle(m,x,y,z,kind,color,label='#e9dcc0'){m.in(()=>{m.use(color,{r:.12});m.lathe(SHAPES[kind%3],{sides:8});if(label){const r=[.0385,.0455,.0335][kind%3];m.use(label,{r:.7});m.lathe([[r,.06],[r,.125]],{sides:8})}},x,y,z)}
function bottles(m,x0,x1,y,z,seed=1,step=.092){const r=random(seed),C=['#5b2a10','#7a4a12','#23451f','#1a3550','#8a2a1c','#c9b27a','#3a1d10','#9aa7ad'],L=['#e9dcc0','#d9b36a','#b8473a','#f3efe2',null];for(let x=x0;x<=x1;x+=step)if(r()>.1)bottle(m,x+(r()-.5)*.02,y,z+(r()-.5)*.03,r.int(3),r.pick(C),r.pick(L))}
function glass(m,x,y,z,{r=.036,h=.1,fill='#b9741c'}={}){m.in(()=>{m.use('#c8d4d6',{r:.08});m.lathe([[0,.001],[r*.86,0],[r,h],[r-.003,h],[r*.84,.008]],{sides:10});if(fill){m.use(fill,{r:.1,g:.12});m.lathe([[0,h*.62],[r*.93,h*.62]].reverse(),{sides:10})}},x,y,z)}
function framed(m,x,y,w,h,uv,{frame=null,t=.03,d=.03}={}){(frame||(()=>m.use('#2a1a10',{t:'wood',r:.4})))(m);m.box(x,y-h/2-t,d/2,w+t*2,t,d);m.box(x,y+h/2,d/2,w+t*2,t,d);m.box(x-w/2-t/2,y-h/2,d/2,t,h,d);m.box(x+w/2+t/2,y-h/2,d/2,t,h,d);m.use('#ffffff',{t:'sign',r:.5});m.quad([x-w/2,y-h/2,d*.4],[x+w/2,y-h/2,d*.4],[x+w/2,y+h/2,d*.4],[x-w/2,y+h/2,d*.4],{uv,cut:.6})}
const poster=(m,x,y,w,h,uv,o={})=>{m.use('#ffffff',{t:'sign',r:.6,...o});m.quad([x-w/2,y-h/2,.004],[x+w/2,y-h/2,.004],[x+w/2,y+h/2,.004],[x-w/2,y+h/2,.004],{uv,cut:.8})};
function cueRack(m,x,y,n=6,{wood='#3b2114'}={}){m.use(wood,{t:'wood',r:.4});const w=n*.11+.12;m.box(x,y-.62,.05,w,.05,.1,{bevel:.008});m.box(x,y+.34,.03,w,.06,.05,{bevel:.008});m.box(x,y-.6,.008,w-.06,1,.012);const C=['#c98f4e','#5b1f1a','#1d2126','#2f74b8','#101a3a','#7d4a1c','#1c6b4c'];for(let i=0;i<n;i++){const X=x-w/2+.115+i*.11;m.use(C[i%7],{r:.25});m.rod([X,y-.57,.06],[X,y+.1,.055],.0148,.0115,{sides:7,caps:false});m.use('#ead2a2',{r:.3});m.rod([X,y+.1,.055],[X,y+.86,.05],.0112,.0066,{sides:7});m.use('#3d6f93',{r:.9});m.rod([X,y+.86,.05],[X,y+.868,.05],.0064,.0056,{sides:6})}}
function pendant(m,x,y,z,{r=.16,shade='#1f5a43',inside='#efe0c0',up=1,g=3,bulb='#ffdfae',cord='#101010'}={}){m.in(()=>{m.use(cord,{r:.8});m.rod([0,.16,0],[0,up,0],.004,.004,{sides:5,caps:false});brass(m);m.lathe([[.018,.12],[.03,.125],[.03,.165],[.012,.175]],{sides:10});m.use(shade,{r:.3});m.lathe([[r,0],[r*.94,.05],[r*.55,.115],[.03,.135]],{sides:18});m.use(inside,{r:.7,g:.55});m.lathe([[.03,.13],[r*.53,.11],[r*.92,.048],[r*.985,.001]],{sides:18});m.use(bulb,{r:.9,g});m.ball(0,.045,0,.034,.038,.034,{sides:10})},x,y,z)}
function sconce(m,x,y,{g=2.2,color='#ffd49a'}={}){m.in(()=>{brass(m);m.lathe([[0,0],[.05,0],[.05,.008],[0,.012]].map(([r,h])=>[r,h]),{sides:12});m.rod([0,.01,0],[0,.075,0],.007,.007,{sides:6});m.in(()=>{m.use(color,{r:.8,g});m.lathe([[.042,-.09],[.058,.09]],{sides:14});m.use(color,{r:.8,g});m.lathe([[.057,.09],[.041,-.09]],{sides:14});brass(m);m.ring(0,-.09,0,.043,.004,{sides:14,tube:5});m.ring(0,.09,0,.059,.004,{sides:14,tube:5})},0,.095,0,-Math.PI/2)},x,y,0,Math.PI/2)}
function radiator(m,x,z,ry,w=1.1,color='#8d8574',h=.5){at(m,x,z,ry,()=>{m.use(color,{r:.5,m:.2});const n=Math.round(w/.07);for(let i=0;i<n;i++)m.box((i+.5)/n*w-w/2,.09,.08,.045,h,.12,{bevel:.018});m.rod([-w/2,.14,.08],[w/2,.14,.08],.018,.018,{sides:7});for(const s of [-1,1])m.box(s*(w/2-.06),0,.08,.03,.1,.09)})}
function neon(m,lines,color,{x=0,y=0,z=.04,r=.0085,g=3.2,f=0}={}){m.use(color,{r:.5,g,f});for(const l of lines)m.tube(l.map(([a,b])=>[x+a,y+b,z]),r,{sides:6})}
const arcLine=(x,y,r,a0,a1,n=12,ry=r)=>Array.from({length:n+1},(_,i)=>{const a=mix(a0,a1,i/n);return [x+Math.cos(a)*r,y+Math.sin(a)*ry]});
function crate(m,x,z,ry,s=.42,color='#8a6238',y=F){at(m,x,z,ry,()=>{m.use(color,{t:'wood',r:.8});for(let i=0;i<4;i++)for(const [a,b] of [[0,1],[0,-1]])m.box(0,.02+i*s/4,b*s/2,s,s/4-.02,.018);for(let i=0;i<4;i++)for(const b of [-1,1])m.box(b*s/2,.02+i*s/4,0,.018,s/4-.02,s);m.box(0,.02,0,s-.03,.015,s-.03)},y)}
function book(m,x,y,z,w,h,d,color,ry=0){m.in(()=>{m.use(color,{r:.6});m.box(0,0,0,w,h,d,{bevel:.003});m.use('#e9e1cc',{r:.9});m.box(.004,.004,0,w-.002,h-.008,d-.006)},x,y,z,0,ry,0)}
function person(m,x,y,z,ry,{coat='#26334d',skin='#b98863',cap=null,sit=false,arm=.5}={}){m.in(()=>{const h=sit?-.42:0;m.use(coat,{r:.9});if(!sit){for(const s of [-1,1])m.rod([s*.085,0,0],[s*.09,.82,0],.055,.075,{sides:7})}else for(const s of [-1,1]){m.rod([s*.09,.44,0],[s*.1,.46,.4],.075,.06,{sides:7});m.rod([s*.1,.46,.4],[s*.1,.04,.42],.055,.045,{sides:7})}
m.lathe([[.13,.8+h],[.16,1+h],[.19,1.28+h],[.17,1.4+h],[.07,1.46+h],[0,1.47+h]],{sides:12,wave:a=>.78+.22*Math.abs(Math.cos(a))});for(const s of [-1,1]){m.rod([s*.19,1.38+h,0],[s*.23,1.1+h,.04+.1*arm],.05,.045,{sides:7});m.rod([s*.23,1.1+h,.04+.1*arm],[s*.17,1.0+h+.18*arm,.3],.042,.034,{sides:7})}
m.use(skin,{r:.75});m.rod([0,1.44+h,0],[0,1.52+h,.01],.045,.045,{sides:7});m.ball(0,1.62+h,.015,.088,.112,.1,{sides:12});for(const s of [-1,1])m.ball(s*.17,1.0+h+.18*arm,.32,.035,.035,.045,{sides:7});if(cap){m.use(cap,{r:.7});m.lathe([[.1,1.665+h],[.11,1.72+h],[.1,1.745+h],[0,1.75+h]],{sides:12});m.box(0,1.665+h,.1,.13,.012,.1)}else{m.use('#2a1c14',{r:.9});m.ball(0,1.65+h,-.012,.094,.1,.1,{sides:10,from:.45})}},x,y,z,0,ry,0)}
const tire=(m,r=.32,w=.2)=>{const i=r*.6;m.use('#1a1b1d',{r:.86});m.lathe([[i,.01],[r*.9,0],[r*.985,w*.12]],{sides:22});m.lathe([[r*.985,w*.88],[r*.9,w],[i,w-.01],[i,.01]],{sides:22});m.use('#141517',{r:.95,t:'ribs',w:.3});m.lathe([[r*.985,w*.12],[r,w*.2],[r,w*.8],[r*.985,w*.88]],{sides:22})};
const wheel=(m,r=.32,w=.2,rim='#b9c0c6',spokes=5)=>{tire(m,r,w);const i=r*.62;m.use(rim,{r:.3,m:.9});m.lathe([[i,w*.98],[i*.93,w*.96],[i*.9,w*.6]],{sides:20});m.lathe([[0,w*.86],[i*.3,w*.84],[i*.3,w*.6]].reverse().map(([a,b])=>[a,b]),{sides:12});for(let k=0;k<spokes;k++)m.in(()=>m.box(i*.6,w*.66,0,i*.66,w*.14,i*.24,{bevel:.006}),0,0,0,0,k/spokes*TAU,0);m.use('#24272b',{r:.7});m.lathe([[0,w*.5],[i*.92,w*.5]].reverse(),{sides:16})};
function car(m,color,{glass='#20262e',lights=true}={}){
const side=[[-2,.3],[-1.98,.62],[-1.86,.74],[-1.1,.8],[-.72,1.22],[.42,1.24],[.98,.82],[1.8,.72],[1.98,.56],[2,.3]],n=side.length;m.use(color,{r:.32,m:.2});for(const s of [-1,1]){const at0=m.count;m.vert(0,.55,s*.8,0,0,s);for(const [x,y] of side)m.vert(x,y,s*(y>.8?.8-(y-.8)*.42:.8),0,.15,s);for(let i=0;i<n-1;i++)s>0?m.face(at0,at0+2+i,at0+1+i):m.face(at0,at0+1+i,at0+2+i)}
for(let i=0;i<n-1;i++){const [x1,y1]=side[i],[x2,y2]=side[i+1],w=y=>y>.8?.8-(y-.8)*.42:.8;m.use(i===3||i===5?glass:color,{r:i===3||i===5?.08:.32,m:.2});m.quad([x1,y1,w(y1)],[x2,y2,w(y2)],[x2,y2,-w(y2)],[x1,y1,-w(y1)],{cut:3})}
m.use(glass,{r:.08});for(const s of [-1,1])for(const [a,b] of [[-.92,-.18],[-.1,.7]]){const p=(x,y)=>[x,y,s*(.808-(y-.8)*.42)],q=[p(a,.84),p(b,.84),p(Math.min(b,.42),1.17),p(Math.max(a,-.68),1.17)];s>0?m.quad(...q,{cut:3}):m.quad(q[1],q[0],q[3],q[2],{cut:3})}
for(const x of [-1.24,1.24])for(const s of [-1,1])m.in(()=>wheel(m,.31,.2,'#9aa2a8'),x,.31,s*.64,s*Math.PI/2);
if(lights){m.use('#fff0c8',{r:.6,g:3.6});for(const s of [-1,1])m.box(1.97,.52,s*.58,.05,.13,.24);m.use('#ff3a26',{r:.6,g:2.4});for(const s of [-1,1])m.box(-1.98,.56,s*.58,.05,.12,.26)}
}
function house(m,x,z,ry,{w=8,d=6,h=3,wall:c='#b9a58c',roof='#4a3230',lit=[1,1,0,1],door='#5b2a22',y=F}={}){at(m,x,z,ry,()=>{
m.use(c,{r:.9});m.box(0,0,0,w,h,d,{skip:'-y',cut:3});m.use(roof,{r:.85,t:'planks'});const o=.35,t=h+d*.36;m.quad([-w/2-o,h-.12,d/2+o],[w/2+o,h-.12,d/2+o],[w/2+o,t,0],[-w/2-o,t,0],{cut:3});m.quad([w/2+o,h-.12,-d/2-o],[-w/2-o,h-.12,-d/2-o],[-w/2-o,t,0],[w/2+o,t,0],{cut:3});m.use(c,{r:.9});for(const s of [-1,1]){const k=m.count;m.vert(s*w/2,h,-s*-d/2,s,0,0);m.vert(s*w/2,h,-s*d/2,s,0,0);m.vert(s*w/2,t-.1,0,s,0,0);m.face(k,k+1,k+2)}
m.use('#7d4b3a',{t:'brick',r:.9});m.box(w*.28,h,-.6,.7,d*.36+.7,.6,{cut:3});m.use(door,{r:.6});m.box(-w*.06,0,d/2,.95,2.1,.06,{cut:3});m.use('#d8cbb4',{r:.8});for(let i=0;i<4;i++){const X=[-w*.38,-w*.22,w*.16,w*.35][i];m.use('#e6dccb',{r:.7});m.box(X,.95,d/2,1.16,1.2,.05,{cut:3});m.use(lit[i]?'#ffc067':'#39424f',{r:.4,g:lit[i]?1.5:0});m.quad([X-.48,1.03,d/2+.04],[X+.48,1.03,d/2+.04],[X+.48,2.07,d/2+.04],[X-.48,2.07,d/2+.04],{cut:3});m.use('#e6dccb',{r:.7});m.box(X,1.53,d/2+.04,.96,.04,.02,{cut:3});m.box(X,1.03,d/2+.04,.04,1.04,.02,{cut:3})}
m.use('#ffd9a0',{r:.8,g:3});m.ball(-w*.06+.75,1.95,d/2+.1,.09,.12,.09,{sides:8})},y)}
function tree(m,x,z,h=4,{leaf='#3d5a34',trunk='#4a3626',seed=1,y=F}={}){const r=random(seed);at(m,x,z,seed,()=>{m.use(trunk,{r:.95});m.rod([0,0,0],[.05,h*.5,0],h*.035,h*.02,{sides:7,caps:false});for(let i=0;i<5;i++){m.use(leaf,{r:.95});const a=i*1.3+r(),k=h*(.16+.1*r());m.ball(Math.cos(a)*h*.14,h*(.52+.1*i),Math.sin(a)*h*.14,k*1.15,k,k*1.1,{sides:9,rows:6})}},y)}
return {F,arcLine,at,bars,black,book,booth,bottle,bottles,brass,car,ceiling,chair,crate,cueRack,floor,framed,glass,house,neon,pendant,person,plant,poster,radiator,reveal,roundTable,sconce,steel,stool,tire,tree,wall,wheel}});
def('roomkit.js',()=>{
const {F,wall,floor,ceiling,black,steel,at}=$('props.js');
const {TAU,Q,clamp,mix,random}=$('math.js');
const {FONT,TEXT}=$('paint.js');
const {EX,EZ,LAMP}=$('model.js');
function quickLight(room,m){
const L=room.look||{},up=L.up||[.2,.2,.24],down=L.down||[.08,.07,.07],key=L.key||{d:[0,1,0],c:[0,0,0]},kl=Math.hypot(...key.d)||1,lamp=L.lamp||[1,.86,.66],pw=L.hang?0:L.power??1,box=L.box,P=m.pos,N=m.nor,n=m.count,out=new Uint8Array(n*3),ls=(room.lights||[]).map(l=>{const a=l.p,b=l.to||l.p,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];return {a,d,q:d[0]*d[0]+d[1]*d[1]+d[2]*d[2],c:l.c,n:l.n,r:(l.r||.3)**2+.12}}),bx=EX+.04,bz=EZ+.04;
const hidden=(x,y,z,a,b,c)=>{if((y>.05)===(b>.05))return 0;const t=(-.06-y)/(b-y);if(t<0||t>1)return 0;const u=Math.abs(x+(a-x)*t)-bx,w=Math.abs(z+(c-z)*t)-bz,k=Math.max(u,w);return k<-.12?1:k>.12?0:(.12-k)/.24};
for(let i=0;i<n;i++){
const j=i*3,x=P[j],y=P[j+1],z=P[j+2],nx=N[j],ny=N[j+1],nz=N[j+2],h=ny*.5+.5;let ao=1;
if(box){const d=[x-box[0][0],box[1][0]-x,z-box[0][2],box[1][2]-z,y-box[0][1],box[1][1]-y];for(let k=0;k<6;k++)if(d[k]>-.05&&d[k]<.9){const f=k<2?nx*(k?-1:1):k<4?nz*(k===3?-1:1):ny*(k===5?-1:1);if(f<.6)ao*=1-.3*Math.exp(-Math.max(0,d[k])*3.4)}}
const under=Math.abs(x)<bx&&Math.abs(z)<bz&&y<-.05?clamp(1-Math.min(bx-Math.abs(x),bz-Math.abs(z))*1.5,.22,1):1;ao*=under;
let r=mix(down[0],up[0],h)*ao,g=mix(down[1],up[1],h)*ao,b=mix(down[2],up[2],h)*ao;const kd=nx*key.d[0]/kl+ny*key.d[1]/kl+nz*key.d[2]/kl;if(kd>0&&!hidden(x,y,z,x+key.d[0]*40,y+key.d[1]*40,z+key.d[2]*40)){r+=key.c[0]*kd;g+=key.c[1]*kd;b+=key.c[2]*kd}
if(pw&&y<LAMP.y){const dx=clamp(x,-LAMP.hx,LAMP.hx)-x,dy=LAMP.y-y,dz=-z,q=dx*dx+dy*dy+dz*dz,l=Math.sqrt(q),e=(nx*dx+ny*dy+nz*dz)/l;if(e>0){const k=e*dy/l*.75/(q*.9+.05)*(1-hidden(x,y,z,x+dx,LAMP.y,0))*pw;r+=lamp[0]*k;g+=lamp[1]*k;b+=lamp[2]*k}}
for(const s of ls){let t=s.q?((x-s.a[0])*s.d[0]+(y-s.a[1])*s.d[1]+(z-s.a[2])*s.d[2])/s.q:0;t=clamp(t,0,1);const a=s.a[0]+s.d[0]*t,c=s.a[1]+s.d[1]*t,d=s.a[2]+s.d[2]*t,dx=a-x,dy=c-y,dz=d-z,q=dx*dx+dy*dy+dz*dz,l=Math.sqrt(q)||1;let e=(nx*dx+ny*dy+nz*dz)/l;e=(e+.12)/1.12;if(e<=0)continue;let k=e/(q*.55+s.r);if(s.n){const o=-(dx*s.n[0]+dy*s.n[1]+dz*s.n[2])/l;k*=clamp(o*1.1+.25,0,1)}if(k<.002)continue;k*=(1-hidden(x,y,z,a,c,d));r+=s.c[0]*k;g+=s.c[1]*k;b+=s.c[2]*k}
out[j]=Math.min(255,Math.sqrt(Math.max(0,r)/4)*255);out[j+1]=Math.min(255,Math.sqrt(Math.max(0,g)/4)*255);out[j+2]=Math.min(255,Math.sqrt(Math.max(0,b)/4)*255);
}
return out;
}
function sheet(size,list){
const uv=(n,k=0)=>{const [x,y,w,h]=list[n];return [(x+k)/size,(y+k)/size,(x+w-k)/size,(y+h-k)/size]};
return {uv,size,paint(g){g.fillStyle='#808080';g.fillRect(0,0,size,size);for(const n in list){const [x,y,w,h,f]=list[n];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g,w,h);g.restore()}}};
}
const words=(text,{bg='#14161c',c='#ffffff',font=FONT,size=null,edge=null,sub=null,y=0}={})=>(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);const l=[].concat(text),s=size||Math.min(h*.72/l.length,w*1.75/Math.max(...l.map(t=>t.length)));g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.font=`${font===TEXT?'700 ':''}${s}px ${font}`;l.forEach((t,i)=>g.fillText(t,w/2,h/2+(i-(l.length-1)/2)*s*1.02+y+(sub?-s*.18:0),w*.94));if(sub){g.font=`600 ${s*.3}px ${TEXT}`;g.fillText(sub,w/2,h/2+s*.62,w*.92)}if(edge){g.strokeStyle=edge;g.lineWidth=Math.max(3,h*.04);g.strokeRect(g.lineWidth,g.lineWidth,w-g.lineWidth*2,h-g.lineWidth*2)}};
const K={
panel(m,x,y,z,w,d,{c='#f4ffe6',g=3}={}){m.use('#d8dad0',{r:.7});m.box(x,y-.03,z,w+.06,.035,d+.06,{skip:'+y'});m.use(c,{r:.9,g});m.quad([x-w/2,y-.034,z-d/2],[x+w/2,y-.034,z-d/2],[x+w/2,y-.034,z+d/2],[x-w/2,y-.034,z+d/2],{cut:2})},
tube(m,x,y,z,l,{c='#e9f4ff',g:gg=3.2,ry=0}={}){m.in(()=>{m.use('#c9ccd0',{r:.5});m.box(0,0,0,l+.08,.05,.1);m.use(c,{r:.9,g:gg});m.rod([-l/2,-.02,0],[l/2,-.02,0],.018,.018,{sides:6})},x,y,z,0,ry,0)},
arcade(m,x,z,ry,{c='#3a1f78',s='#35d6ff',uv=null,top='#ff3fd0',y=F}={}){at(m,x,z,ry,()=>{m.use(c,{r:.35});m.box(0,0,0,.68,.86,.72,{bevel:.01});m.box(0,.86,-.14,.68,.92,.44,{bevel:.01});m.in(()=>{m.use('#101014',{r:.4});m.box(0,0,0,.62,.05,.34);for(const [a,q] of [[-.17,'#ffdf3a'],[.06,'#ff4040'],[.15,'#3aff7a'],[.24,'#3a9aff']]){m.use(q,{r:.3,g:.5});if(a<0)m.rod([a,.05,0],[a,.13,0],.012,.012,{sides:6}),m.ball(a,.14,0,.026,.026,.026,{sides:8});else m.rod([a,.05,0],[a,.062,0],.02,.02,{sides:8})}},0,.86,.2,.16);if(uv)m.use('#ffffff',{t:'sign',r:.3,g:1.5});else m.use(s,{r:.3,g:1.3});m.quad([-.27,1.02,.085],[.27,1.02,.085],[.27,1.42,.0825],[-.27,1.42,.0825],{uv,cut:1});m.use(top,{r:.5,g:2});m.box(0,1.62,.1,.6,.14,.06);m.use('#0a0a0c',{r:.8});for(const a of [-.1,.1])m.box(a,.42,.362,.1,.14,.01)},y)},
sofa(m,x,z,ry,w=1.8,c='#3a4a7a',{y=F}={}){at(m,x,z,ry,()=>{m.use(c,{r:.85,t:'velvet'});m.box(0,.08,0,w,.3,.8,{bevel:.05});m.box(0,.3,-.33,w,.5,.22,{bevel:.07});for(const s of [-1,1])m.box(s*(w/2-.09),.26,.02,.2,.32,.76,{bevel:.06});const n=Math.max(2,Math.round(w/.8));for(let i=0;i<n;i++)m.box((i+.5)/n*(w-.36)-w/2+.18,.36,.07,(w-.36)/n-.02,.12,.58,{bevel:.045})},y)},
column(m,x,z,r,top,c='#c9c2b2',o={}){m.loose(()=>{m.use(c,{r:.7,...o});m.in(()=>m.lathe([[r*1.35,0],[r*1.35,.1],[r,.16],[r*.94,top-F-.2],[r*1.3,top-F-.08],[r*1.3,top-F]],{sides:16}),x,F,z)})},
pillar(m,x,z,w,top,c,o={}){m.loose(()=>{m.use(c,{r:.85,...o});m.box(x,F,z,w,top-F,w,{skip:'-y+y'})})},
shelf(m,x,z,ry,w=1.2,h=1.8,{c='#6b4a2c',n=4,fill=null,y=F,d=.32}={}){at(m,x,z,ry,()=>{m.use(c,{r:.6,t:'wood'});for(const s of [-1,1])m.box(s*(w/2-.015),0,0,.03,h,d);for(let i=0;i<=n;i++)m.box(0,i*(h-.03)/n,0,w,.03,d);if(fill)for(let i=0;i<n;i++)fill(m,i,i*(h-.03)/n+.03,(h-.03)/n-.03,w-.06)},y)},
desk(m,x,z,ry,w=1.6,d=.7,{c='#3a2a20',leg='#15161a',h=.74,y=F,t='wood'}={}){at(m,x,z,ry,()=>{m.use(c,{r:.45,t});m.box(0,h-.04,0,w,.04,d,{bevel:.006});m.use(leg,{r:.5,m:.3});for(const s of [-1,1]){m.box(s*(w/2-.05),0,-d/2+.05,.05,h-.04,.05);m.box(s*(w/2-.05),0,d/2-.05,.05,h-.04,.05)}},y)},
screen(m,x,y,z,ry,w,h,{uv=null,c='#4aa8ff',g=1.5,stand=true,rx=0,f=0,rim='#0c0d10'}={}){m.in(()=>{m.use(rim,{r:.4});m.box(0,-h/2-.012,-.02,w+.024,h+.024,.03,{bevel:.004});if(stand){m.box(0,-h/2-.12,-.03,.05,.14,.03);m.box(0,-h/2-.13,-.02,.26,.012,.18)}m.use(uv?'#ffffff':c,{t:uv?'sign':'plain',r:.3,g,f});m.quad([-w/2,-h/2,-.003],[w/2,-h/2,-.003],[w/2,h/2,-.003],[-w/2,h/2,-.003],{uv,cut:3})},x,y,z,rx,ry,0)},
vending(m,x,z,ry,{c='#b3202c',uv=null,g=1.6}={}){at(m,x,z,ry,()=>{m.use(c,{r:.35});m.box(0,0,0,.92,1.85,.78,{bevel:.015});m.use(uv?'#ffffff':'#dff4ff',{t:uv?'sign':'plain',r:.3,g});m.quad([-.38,.66,.394],[.2,.66,.394],[.2,1.72,.394],[-.38,1.72,.394],{uv});if(!uv){const q=['#e8323c','#2f7bff','#ffb02a','#3ac26a','#9a4dff'];for(let j=0;j<5;j++)for(let i=0;i<5;i++){m.use(q[(i+j)%5],{r:.3,g:.5});m.box(-.32+i*.115,.74+j*.2,.4,.07,.12,.02)}}m.use('#14161a',{r:.5});m.box(-.09,.24,.392,.5,.22,.02);m.box(.32,1.0,.392,.13,.42,.02);m.use('#5affa0',{r:.5,g:2});m.box(.32,1.33,.4,.08,.03,.01)})},
lockers(m,x,z,ry,n=5,c='#35618c'){at(m,x,z,ry,()=>{for(let i=0;i<n;i++){const X=(i-(n-1)/2)*.32;m.use(c,{r:.45,m:.3});m.box(X,.06,0,.31,1.74,.36,{bevel:.006});m.use('#0e1216',{r:.8});for(let k=0;k<4;k++)m.box(X,1.5+k*.05,.182,.16,.014,.004);steel(m);m.box(X+.1,.92,.184,.022,.09,.014)}})},
door(m,x,y,w,h,{c='#5a3b25',frame='#d9d2c2',glow=null,uv=null}={}){m.use(frame,{r:.7});m.box(x-w/2-.05,y,.02,.1,h+.1,.06);m.box(x+w/2+.05,y,.02,.1,h+.1,.06);m.box(x,y+h,.02,w,.1,.06);m.use(c,{r:.6});m.box(x,y,.01,w,h,.04);m.use('#c9a24a',{r:.3,m:1});m.ball(x+w*.38,y+h*.47,.05,.03,.03,.03,{sides:8});if(glow){m.use(glow,{g:2.6,r:.6});m.box(x,y+h+.16,.03,w*.5,.14,.04)}if(uv){m.use('#ffffff',{t:'sign',r:.5,g:1.4});m.quad([x-w*.4,y+h+.14,.06],[x+w*.4,y+h+.14,.06],[x+w*.4,y+h+.34,.06],[x-w*.4,y+h+.34,.06],{uv})}},
sign(m,x,y,w,h,uv,{g=0,z=.02,r=.5,frame=null}={}){if(frame){m.use(frame,{r:.5});m.box(x,y-h/2-.03,z/2-.005,w+.06,h+.06,z)}m.use('#ffffff',{t:'sign',r,g});m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],{uv,cut:1.2})},
window(m,x0,x1,y0,y1,nx,ny,{c='#2a2d33',t=.04,d=.08}={}){m.use(c,{r:.5,m:.4});const w=x1-x0;m.box((x0+x1)/2,y0,0,w,t*1.4,d);m.box((x0+x1)/2,y1-t*1.4,0,w,t*1.4,d);for(let i=0;i<=nx;i++)m.box(mix(x0,x1,i/nx),y0,0,t,y1-y0,d*.8);for(let j=1;j<ny;j++)m.box((x0+x1)/2,mix(y0,y1,j/ny),0,w,t,d*.7)},
speaker(m,x,z,ry,h=1.3,y=F){at(m,x,z,ry,()=>{black(m,{r:.8});m.box(0,0,0,.62,h,.55,{bevel:.015});const n=Math.max(1,Math.round(h/.5));for(let i=0;i<n;i++)m.in(()=>{m.use('#26272c',{r:.7});m.lathe([[.21,0],[.2,.015],[.06,-.04],[0,-.03]].reverse(),{sides:18});m.use('#5a5d66',{r:.4,m:.6});m.ring(0,.004,0,.215,.012,{sides:18,tube:4})},0,(i+.5)*h/n,.278,Math.PI/2)},y)},
truss(m,a,b,w=.24){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),n=Math.max(2,Math.round(l/.45)),o=Math.abs(d[1])>l*.7?[[w/2,0,w/2],[-w/2,0,w/2],[w/2,0,-w/2],[-w/2,0,-w/2]]:Math.abs(d[0])>l*.7?[[0,w/2,w/2],[0,-w/2,w/2],[0,w/2,-w/2],[0,-w/2,-w/2]]:[[w/2,w/2,0],[-w/2,w/2,0],[w/2,-w/2,0],[-w/2,-w/2,0]],p=(k,t)=>[0,1,2].map(i=>a[i]+d[i]*t+o[k][i]);steel(m,{r:.45});for(let k=0;k<4;k++)m.rod(p(k,0),p(k,1),.018,.018,{sides:5});for(let i=0;i<n;i++)for(const [q,r] of [[0,1],[2,3],[0,2],[1,3]])m.rod(p(i%2?q:r,i/n),p(i%2?r:q,(i+1)/n),.009,.009,{sides:4,caps:false})},
cart(m,x,z,ry,{c='#aab2ba',y=F,fill=false}={}){at(m,x,z,ry,()=>{m.use(c,{r:.3,m:1});const R=(a,b)=>m.rod(a,b,.008,.008,{sides:4,caps:false}),A=[[-.24,.45,-.35],[.24,.45,-.35],[.2,.5,.4],[-.2,.5,.4]],B=[[-.3,.92,-.45],[.3,.92,-.45],[.25,.86,.45],[-.25,.86,.45]];for(let i=0;i<4;i++){const j=(i+1)%4;for(let k=0;k<=3;k++)R(A[i].map((v,q)=>mix(v,B[i][q],k/3)),A[j].map((v,q)=>mix(v,B[j][q],k/3)));for(let k=0;k<6;k++)R(A[i].map((v,q)=>mix(v,A[j][q],k/6)),B[i].map((v,q)=>mix(v,B[j][q],k/6)))}for(let k=0;k<6;k++)R([mix(-.24,.24,k/5),.45,-.35],[mix(-.2,.2,k/5),.5,.4]);for(const s of [-1,1]){R([s*.22,.45,-.33],[s*.24,.1,-.38]);R([s*.24,.14,-.38],[s*.2,.12,.42]);m.rod([s*.3,.92,-.45],[s*.3,1.0,-.56],.01,.01,{sides:5})}m.use('#c8202c',{r:.5});m.rod([-.3,1.0,-.56],[.3,1.0,-.56],.018,.018,{sides:7});black(m);for(const s of [-1,1])for(const b of [-1,1])m.in(()=>m.rod([-.012,0,0],[.012,0,0],.055,.055,{sides:10}),s*.22,.055,b*.4);if(fill){const r=random(7);for(let i=0;i<9;i++){m.use(['#e8323c','#ffb02a','#3a7bff','#3ac26a'][i%4],{r:.5});m.box((r()-.5)*.3,.5+r()*.16,(r()-.5)*.5,.14,.16,.12)}}},y)},
bed(m,x,z,ry,{w=1.5,l=2.05,c='#2f4f8a',wood='#4a2f1e'}={}){at(m,x,z,ry,()=>{m.use(wood,{r:.5,t:'wood'});m.box(0,.12,0,w+.06,.2,l+.04,{bevel:.01});m.box(0,.1,-l/2-.03,w+.1,.9,.06,{bevel:.012});m.use('#e9e6de',{r:.95});m.box(0,.32,0,w,.2,l,{bevel:.05});m.use(c,{r:.95,t:'velvet'});m.box(0,.44,.24,w+.05,.13,l*.74,{bevel:.045});m.use('#f4f1ea',{r:.95});for(const s of w>1.2?[-1,1]:[0])m.box(s*w*.24,.5,-l/2+.27,w>1.2?w*.42:w*.7,.13,.38,{bevel:.055})})},
lantern(m,x,y,z,r=.16,c='#d8202a',up=.5){m.in(()=>{m.use('#1a1210',{r:.8});m.rod([0,r*.9,0],[0,r+up,0],.004,.004,{sides:4,caps:false});m.use(c,{r:.7,g:1.5});m.ball(0,0,0,r,r*.82,r,{sides:12});m.use('#e9b94a',{r:.4,m:.8});for(const s of [-1,1])m.lathe([[r*.4,s*r*.76-.014],[r*.42,s*r*.76+.014]],{sides:10});m.rod([0,-r*.8,0],[0,-r*1.5,0],.012,.006,{sides:5})},x,y,z)},
rug(m,x,z,w,d,c,{edge='#e2c98a',t='carpet'}={}){m.use(edge,{r:.95,t,thin:1});m.quad([x-w/2,F+.006,z+d/2],[x+w/2,F+.006,z+d/2],[x+w/2,F+.006,z-d/2],[x-w/2,F+.006,z-d/2],{cut:.5});m.use(c,{r:.95,t,thin:1});m.quad([x-w/2+.1,F+.009,z+d/2-.1],[x+w/2-.1,F+.009,z+d/2-.1],[x+w/2-.1,F+.009,z-d/2+.1],[x-w/2+.1,F+.009,z-d/2+.1],{cut:.5})},
skyline(m,{y=-26,near=34,far=120,n=40,seed=3,from=0,to=TAU,tall=34,g=.28,lit=['#ffcf8a','#ffe2b0','#c9dcff','#ffd0b8'],edge=['#ff4f8a','#5fe0d0','#ffc05a','#8f7bff']}={}){const r=random(seed);for(let i=0;i<n;i++){const a=mix(from,to,(i+r()*.6)/n),d=near+(far-near)*r(),w=8+r()*12,h=14+r()*tall;m.in(()=>{m.use(r.pick(lit),{t:'windows',g:g*(.5+r()),r:.5,w:5+r()*4});m.box(0,y,0,w,h,w*(.6+.5*r()),{skip:'-y',cut:300});if(r()<.3){m.use(r.pick(edge),{r:.6,g:2});m.box(0,y+h,0,w,.5,w*.6,{cut:400})}},Math.sin(a)*d,0,Math.cos(a)*d,0,a+r()*.5)}},
railing(m,x0,z0,x1,z1,h=.95,c='#2b2f36'){const l=Math.hypot(x1-x0,z1-z0),n=Math.max(2,Math.round(l/.9));m.use(c,{r:.5,m:.6});for(let i=0;i<=n;i++){const x=mix(x0,x1,i/n),z=mix(z0,z1,i/n);m.rod([x,F,z],[x,F+h,z],.022,.022,{sides:6})}for(const q of [1,.66,.33])m.rod([x0,F+h*q,z0],[x1,F+h*q,z1],q===1?.028:.012,q===1?.028:.012,{sides:6})},
ball(m,x,y,z,r,c,o={}){m.use(c,{r:.08,...o});m.ball(x,y,z,r,r,r,{sides:20})}
};
function concorde(m,s=1,{white='#f2f3f1',blue='#1c3f8f',red='#c8202c'}={}){m.in(()=>{m.scale(s);const w=()=>m.use(white,{r:.28});w();m.in(()=>m.lathe([[0,-.5],[.006,-.47],[.016,-.42],[.026,-.34],[.029,-.25],[.029,.3],[.02,.42],[.004,.5],[0,.5]],{sides:14}),0,0,0,0,0,-Math.PI/2);
const W=[[-.2,.03],[-.06,.075],[.08,.135],[.2,.22],[.28,.255],[.345,.25]];for(const q of [1,-1])for(let i=0;i<W.length-1;i++){const [a,b]=W[i],[c,d]=W[i+1],t=(x,z,y)=>[x,y-.016,z*q],l=[t(a,.01,.004),t(c,.01,.004),t(c,d,.001),t(a,b,.001)],u=[t(a,b,-.003),t(c,d,-.003),t(c,.01,-.006),t(a,.01,-.006)];if(q<0){l.reverse();u.reverse()}l.reverse();u.reverse();m.quad(...l);m.quad(...u)}
m.quad([.24,.02,.004],[.47,.02,.004],[.47,.15,.002],[.4,.15,.002]);m.quad([.47,.02,-.004],[.24,.02,-.004],[.4,.15,-.002],[.47,.15,-.002]);m.use(blue,{r:.3});m.quad([.4,.06,.0052],[.47,.06,.0052],[.47,.11,.0042],[.423,.11,.0042]);m.quad([.47,.06,-.0052],[.4,.06,-.0052],[.423,.11,-.0042],[.47,.11,-.0042]);m.use(red,{r:.3});m.quad([.423,.112,.0045],[.47,.112,.0045],[.47,.147,.0035],[.447,.147,.0035]);m.quad([.47,.112,-.0045],[.423,.112,-.0045],[.447,.147,-.0035],[.47,.147,-.0035]);
m.use('#8d9299',{r:.4,m:.4});for(const q of [-1,1]){m.box(.27,-.05,q*.11,.17,.03,.055,{bevel:.004});m.use('#1a1b1e',{r:.8});m.box(.357,-.046,q*.11,.006,.022,.045);m.use('#8d9299',{r:.4,m:.4})}m.use('#15181d',{r:.2});m.box(-.405,.012,0,.02,.009,.022);for(let i=0;i<24;i++)for(const q of [-1,1])m.box(-.3+i*.025,.009,q*.0275,.008,.005,.004);w();for(let i=0;i<26;i++)m.box(-.32+i*.026,.0275,0,.014,.006,.014)})}
function make(o){
const [X,Z,TOP]=o.size,keep=o.keep??1,S=o.signs,m3=(a,l)=>{const [c,t='plain',r=.8,w=1]=l;a.use(c,{t,r,w})},open=o.open||[],H=o.holes||{};
const build=m=>{
if(o.floor){m3(m,o.floor);floor(m,-X,X,-Z,Z,F,.3)}
const side=(n,a,b)=>{const q=n==='e'||n==='w'?Z:X,holes=H[n]||[];if(open.includes(n))return;m.in(()=>{const y1=o.low?F+o.low[4]:F;if(o.low){m3(m,o.low);wall(m,-q,q,F,y1,holes,.46);if(o.rail){m.use(o.rail,{r:.5});m.box(0,y1-.02,.012,q*2,.06,.03,{skip:'-z-x+x'})}}m3(m,(o.walls&&o.walls[n])||o.wall);wall(m,-q,q,y1,TOP,holes,.5);if(o.skirt){m.use(o.skirt,{r:.7});if(!holes.some(h=>h[2]<=F+.02))m.box(0,F,.012,q*2,.1,.024,{skip:'-z-x+x-y'})}if(o.side)o.side(m,n)},a[0],0,a[1],0,b,0)};
if(o.wall){side('n',[0,-Z],0);side('s',[0,Z],Math.PI);side('e',[X,0],-Math.PI/2);side('w',[-X,0],Math.PI/2)}
o.fit&&o.fit(m);
};
const top=o.ceil||o.over?m=>{if(o.ceil){m3(m,o.ceil);ceiling(m,-X,X,-Z,Z,TOP,.7)}o.over&&o.over(m)}:null,L=o.look||{},fix=(q,d)=>q??d;
const def={style:{},lamp:{kind:'glass',up:1.4},state:()=>({t:0}),...o,build,top,quick:true,
look:{exposure:1.05,up:[.24,.24,.27],down:[.12,.11,.1],env:1,fog:[0,0,0,0],lamp:[1,.9,.74],box:[[-X,F,-Z],[X,TOP,Z]],walls:[[-X+keep*.45,F+.22,-Z+keep*.45],[X-keep*.45,fix(L.roof,o.ceil?TOP-.3:TOP+2),Z-keep*.45],[-X+keep,-Z+keep,X-keep,Z-keep]],...L},
signSize:S?S.size:undefined,signs:S?g=>S.paint(g):undefined,sound:o.sound||{hum:[['lowpass',140,.6,.07]],now:[]}};
delete def.fit;delete def.over;if(!S)delete def.signs;return def;
}
const SKY={
night:`vec3 night(vec3 d,vec3 low,vec3 high){float h=max(0.,d.y);vec3 c=mix(low,high,pow(h,.45));vec2 q=d.xz/(abs(d.y)+.25)*26.;vec2 i=floor(q);float s=hash(i),r=length(fract(q)-.5-.3*vec2(hash(i+3.)-.5,hash(i+7.)-.5));c+=vec3(.9,.95,1.)*smoothstep(.16,.0,r)*step(.93,s)*smoothstep(.04,.3,d.y)*(.4+.6*hash(i+1.));float m=clouds(d.xz/(h+.3)*1.3+Eye.w*.004);return c+low*.5*smoothstep(.45,.8,m)*smoothstep(0.,.3,h);}
`,
day:`vec3 day(vec3 d,vec3 low,vec3 high,vec3 sun,vec3 sc){float h=max(0.,d.y);vec3 c=mix(low,high,pow(h,.55));float s=max(0.,dot(d,normalize(sun)));c+=sc*(pow(s,900.)*9.+pow(s,26.)*.35+pow(s,5.)*.12);float m=clouds(d.xz/(h+.22)*1.1+Eye.w*.006);return mix(c,sc*.55+high*.5,smoothstep(.5,.78,m)*smoothstep(.02,.28,h)*.75);}
`,
dark:`vec3 sky(vec3 d){return vec3(.004,.005,.008);}`
};
return {K,SKY,concorde,make,quickLight,sheet,words}});
def('crowd.js',()=>{
const {Mesh}=$('mesh.js');
const {Shape}=$('gl.js');
const {QUALITY}=$('data.js');
const {TAU,random,hash}=$('math.js');
const EACH=[[8,4,'float'],[9,4,'float'],[10,4,'float'],[11,4,'float']];
class Many{
constructor(build,max,{people=false,small=null}={}){this.build=build;this.small=small;this.max=max;this.n=0;this.people=people;this.data=new Float32Array(max*16)}
clear(){this.n=0;return this}
put(x,y,z,{yaw=0,rx=0,rz=0,s=1,sy=s,c=[1,1,1],w=1,q=null}={}){
if(this.n>=this.max)return;const i=this.n++*16,d=this.data;let a,b,e,f,g,h,j,k,l;
if(q){const [X,Y,Z,W]=q;a=1-2*(Y*Y+Z*Z);b=2*(X*Y-Z*W);e=2*(X*Z+Y*W);f=2*(X*Y+Z*W);g=1-2*(X*X+Z*Z);h=2*(Y*Z-X*W);j=2*(X*Z-Y*W);k=2*(Y*Z+X*W);l=1-2*(X*X+Y*Y)}
else{const cy=Math.cos(yaw),ny=Math.sin(yaw),cx=Math.cos(rx),nx=Math.sin(rx),cz=Math.cos(rz),nz=Math.sin(rz);a=cy*cz+ny*nx*nz;b=-cy*nz+ny*nx*cz;e=ny*cx;f=cx*nz;g=cx*cz;h=-nx;j=-ny*cz+cy*nx*nz;k=ny*nz+cy*nx*cz;l=cy*cx}
d[i]=a*s;d[i+1]=b*sy;d[i+2]=e*s;d[i+3]=x;d[i+4]=f*s;d[i+5]=g*sy;d[i+6]=h*s;d[i+7]=y;d[i+8]=j*s;d[i+9]=k*sy;d[i+10]=l*s;d[i+11]=z;d[i+12]=c[0];d[i+13]=c[1];d[i+14]=c[2];d[i+15]=w;
}
draw(v,o={}){
if(!this.n)return;if(!this.shape){this.shape=this.form(v,this.build,true);if(this.small)this.tiny=this.form(v,this.small);this.show=new Float32Array(this.max*16)}
const d=this.data,q=this.show,c=this.mid,e=v.eye,far=this.tiny?QUALITY[v.level].far**2:1e9;let n=0,f=this.max;
for(let k=0;k<this.n*16;k+=16){const x=d[k]*c[0]+d[k+1]*c[1]+d[k+2]*c[2]+d[k+3],y=d[k+4]*c[0]+d[k+5]*c[1]+d[k+6]*c[2]+d[k+7],z=d[k+8]*c[0]+d[k+9]*c[1]+d[k+10]*c[2]+d[k+11],s=Math.max(d[k]**2+d[k+4]**2+d[k+8]**2,d[k+1]**2+d[k+5]**2+d[k+9]**2);if(!v.sees(x,y,z,this.reach*Math.sqrt(s)))continue;const o=((x-e[0])**2+(y-e[1])**2+(z-e[2])**2>far*s?--f:n++)*16;for(let i=0;i<16;i++)q[o+i]=d[k+i]}
this.near=n;this.away=this.max-f;if(n+this.away===0)return;v.kit('#define MANY\n'+(this.people?'#define CROWD\n':'')).with({uOwn:1,uModel:v.one,...(this.people?{uCrowd:v.cam&&v.calm?.35:1}:{}),...o});
if(n){this.shape.fillEach(q,n*16);this.shape.draw(this.shape.count,0,n)}if(this.away){const l=q.subarray(f*16);this.tiny.fillEach(l,l.length);this.tiny.draw(this.tiny.count,0,this.away)}v.kit();
}
form(v,build,look){const m=new Mesh();if(this.people)m.bones=[];build(m);if(look){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],p=m.pos;for(let i=0;i<p.length;i++){lo[i%3]=Math.min(lo[i%3],p[i]);hi[i%3]=Math.max(hi[i%3],p[i])}this.mid=lo.map((a,i)=>(a+hi[i])/2);this.reach=Math.hypot(...lo.map((a,i)=>hi[i]-a))/2+(this.people?.7:.05)}return new Shape(v.gpu,{...m.pack(),each:{layout:EACH,room:this.max*64}})}
free(v){if(this.shape){v.gpu.drop(this.shape);this.shape=null}if(this.tiny){v.gpu.drop(this.tiny);this.tiny=null}}
}
const DO={stand:0,walk:1,dance:2,cheer:3,run:4,sit:5,argue:6,carry:7,film:8,bones:9};
function figure(m,{suit=false}={}){
const P=(limb,what,c='#ffffff',o={})=>m.use(c,{r:.85,b:limb+what*16,...o}),s6={sides:7};
P(4,3);m.rod([-.09,.84,0],[-.095,.07,0],.078,.05,s6);P(5,3);m.rod([.09,.84,0],[.095,.07,0],.078,.05,s6);P(4,0,'#1a1a1e');m.box(-.095,0,.035,.1,.08,.24);P(5,0,'#1a1a1e');m.box(.095,0,.035,.1,.08,.24);
P(0,1);m.lathe([[.14,.8],[.165,.95],[.19,1.25],[.175,1.4],[.07,1.47],[0,1.48]],{sides:9,wave:a=>.74+.26*Math.abs(Math.cos(a))});if(suit){P(0,0,'#f2f2f2');m.box(0,1.15,.125,.09,.27,.02);P(0,0,'#a01c28');m.box(0,1.14,.137,.03,.25,.012)}
for(const [l,sx] of [[2,-1],[3,1]]){P(l,1);m.rod([sx*.21,1.4,0],[sx*.24,1.12,0],.058,.046,{sides:6});P(l,suit?1:2);m.rod([sx*.24,1.12,0],[sx*.245,.86,.02],.042,.034,{sides:6});P(l,2);m.ball(sx*.245,.82,.025,.042,.05,.04,{sides:6})}
P(1,2);m.rod([0,1.44,0],[0,1.54,.005],.046,.046,{sides:6,caps:false});m.ball(0,1.64,.01,.092,.118,.104,{sides:9,rows:7});P(1,0,'#111114');for(const sx of [-1,1])m.ball(sx*.036,1.655,.106,.013,.018,.008,{sides:5,rows:3});m.box(0,1.585,.1,.045,.011,.012);
P(1,4);m.ball(0,1.675,-.014,.101,.11,.108,{sides:9,rows:6,from:.46});
}
function small(m,{suit=false}={}){
const P=(limb,what,c='#ffffff')=>m.use(c,{r:.85,b:limb+what*16});
for(const [l,x] of [[4,-1],[5,1]]){P(l,3);m.rod([x*.09,.84,0],[x*.095,.05,0],.078,.05,{sides:4,caps:false});P(l,0,'#1a1a1e');m.box(x*.095,0,.035,.1,.08,.24,{skip:'-y'})}
P(0,1);m.lathe([[.14,.8],[.19,1.25],[.07,1.47],[0,1.48]],{sides:5,wave:a=>.74+.26*Math.abs(Math.cos(a))});if(suit){P(0,0,'#f2f2f2');m.box(0,1.15,.125,.09,.27,.02)}
for(const [l,x] of [[2,-1],[3,1]]){P(l,1);m.rod([x*.21,1.4,0],[x*.24,1.12,0],.058,.046,{sides:4,caps:false});P(l,suit?1:2);m.rod([x*.24,1.12,0],[x*.245,.78,.02],.042,.036,{sides:4})}
P(1,2);m.ball(0,1.62,.01,.092,.13,.104,{sides:6,rows:4});P(1,4);m.ball(0,1.675,-.014,.104,.113,.111,{sides:6,rows:3,from:.46});
}
function skeleton(m){
const B=(limb,c='#efe9d6')=>m.use(c,{r:.6,b:limb,g:.12}),r=(a,b,w=.018)=>m.rod(a,b,w*1.3,w,{sides:5});
for(const [l,sx] of [[4,-1],[5,1]]){B(l);r([sx*.09,.84,0],[sx*.095,.46,0]);r([sx*.095,.45,0],[sx*.095,.06,0]);m.ball(sx*.095,.455,0,.03,.03,.03,{sides:6});m.box(sx*.095,0,.04,.06,.035,.2)}
B(0);m.ball(0,.86,0,.13,.07,.07,{sides:8});r([0,.9,0],[0,1.45,-.01],.02);for(let i=0;i<5;i++)m.ring(0,1.08+i*.075,0,.13-Math.abs(i-2)*.012,.013,{sides:12,tube:4,rx:.16});m.rod([-.2,1.41,0],[.2,1.41,0],.018,.018,{sides:5});
for(const [l,sx] of [[2,-1],[3,1]]){B(l);r([sx*.21,1.4,0],[sx*.24,1.12,0]);r([sx*.24,1.11,0],[sx*.245,.84,.02],.015);m.ball(sx*.245,.8,.02,.035,.05,.02,{sides:6})}
B(1);m.ball(0,1.66,0,.1,.115,.11,{sides:10});m.box(0,1.52,.05,.1,.05,.08,{bevel:.015});B(1,'#15120f');for(const sx of [-1,1])m.ball(sx*.04,1.655,.09,.026,.03,.02,{sides:6});m.ball(0,1.615,.105,.013,.018,.01,{sides:5});for(let i=0;i<5;i++)m.box(-.036+i*.018,1.545,.088,.004,.03,.01);
}
const COATS=[[.85,.25,.2],[.2,.45,.85],[.95,.75,.2],[.25,.65,.4],[.6,.3,.75],[.92,.5,.25],[.9,.9,.88],[.15,.16,.2],[.3,.75,.78],[.95,.45,.65]];
const coat=i=>COATS[((i%COATS.length)+COATS.length)%COATS.length];
class Crowd{
constructor(max=320){this.many=new Many(figure,max,{people:true,small});this.list=[]}
fill(n,spread,act=DO.stand,seed='crowd',o={}){const r=random(hash(seed));for(let i=0;i<n;i++){const [x,z,yaw=0]=spread(i,r);this.list.push({x,y:o.y??-.79,z,yaw,a:typeof act==='function'?act(i,r):act,p:r(),s:.9+r()*.2,c:o.c||coat(Math.floor(r()*99)),i})}return this}
add(p){this.list.push({y:-.79,yaw:0,a:0,p:Math.random()*.98,s:1,c:coat(Math.floor(Math.random()*99)),...p});return this.list[this.list.length-1]}
draw(v,share=1,o){const m=this.many.clear(),e=v.eye,n=Math.round(this.list.length*Math.min(1,share));for(let i=0;i<n;i++){const p=this.list[i],dx=p.x-e[0],dz=p.z-e[2];if(dx*dx+dz*dz<.5&&Math.abs(p.y+1-e[1])<1.3)continue;m.put(p.x,p.y,p.z,{yaw:p.yaw,rx:p.rx||0,rz:p.rz||0,s:p.s,c:p.c,w:p.a+Math.min(.98,p.p)})}m.draw(v,o)}
free(v){this.many.free(v);this.list.length=0}
}
const around=(x0,z0,x1,z1,{face=[0,0],keep=[2.3,1.6]}={})=>(i,r)=>{for(let k=0;k<12;k++){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(Math.abs(x)<keep[0]&&Math.abs(z)<keep[1])continue;return [x,z,Math.atan2(face[0]-x,face[1]-z)]}return [x0,z0,0]};
const CROWD_VS=`
uniform float uCrowd;
vec3 bend(vec3 p,vec2 at,float a){float c=cos(a),s=sin(a);vec2 q=p.yz-at;return vec3(p.x,at.x+q.x*c-q.y*s,at.y+q.x*s+q.y*c);}
vec3 lean(vec3 p,vec2 at,float a){float c=cos(a),s=sin(a);vec2 q=p.xy-at;return vec3(at.x+q.x*c-q.y*s,at.y+q.x*s+q.y*c,p.z);}
void person(int b,float w,float t,inout vec3 p,inout vec3 n){
float act=floor(w),ph=fract(w)*6.2831853,T=t*uCrowd+ph*7.,lift=0.,legL=0.,legR=0.,armL=.06*sin(T*1.3),armR=.06*sin(T*1.1+1.),outL=.05,outR=.05,roll=0.,nod=0.;
if(act==1.){float k=sin(T*6.);legL=k*.55;legR=-legL;armL=-k*.5;armR=k*.5;lift=abs(k)*.02;}
else if(act==2.){float k=sin(T*5.),q=sin(T*2.5);lift=abs(k)*.07;roll=q*.12;legL=max(0.,k)*.35;legR=max(0.,-k)*.35;armL=-1.5-1.1*sin(T*5.+1.);armR=-1.5+1.1*sin(T*5.+1.);outL=.5+.4*q;outR=.5-.4*q;nod=k*.18;}
else if(act==3.){float k=sin(T*7.);lift=max(0.,k)*.16;armL=-2.7+.3*sin(T*9.);armR=-2.7+.3*cos(T*9.);outL=outR=.35;nod=-.15;}
else if(act==4.){float k=sin(T*11.);legL=k*.95;legR=-legL;armL=-2.5+k*.5;armR=-2.5-k*.5;outL=outR=.3;lift=abs(k)*.05;}
else if(act==5.){legL=legR=-1.45;armL=armR=-.5;nod=.06*sin(T*2.);}
else if(act==6.){armR=-1.5+.5*sin(T*6.);armL=-.5+.4*sin(T*4.+2.);roll=.05*sin(T*3.);nod=.12*sin(T*6.);}
else if(act==7.){armL=armR=-1.35;float k=sin(T*6.);legL=k*.45;legR=-legL;}
else if(act==8.){armL=armR=-1.75;outL=outR=-.16;nod=-.04;roll=.03*sin(T*2.);}
else if(act==9.){float k=sin(T*13.);legL=k*1.1;legR=cos(T*11.)*1.1;armL=-1.6+k*1.5;armR=-1.6+cos(T*9.)*1.5;outL=outR=.7;nod=sin(T*8.)*.4;}
#define BOTH(f,at,a) p=f(p,at,a);n=f(n,vec2(0),a);
if(b==1){BOTH(bend,vec2(1.47,0.),nod)}
else if(b==2){BOTH(bend,vec2(1.4,0.),armL)BOTH(lean,vec2(-.2,1.4),-outL)}
else if(b==3){BOTH(bend,vec2(1.4,0.),armR)BOTH(lean,vec2(.2,1.4),outR)}
else if(b==4){BOTH(bend,vec2(.84,0.),legL)}
else if(b==5){BOTH(bend,vec2(.84,0.),legR)}
if(b<4){BOTH(lean,vec2(0.,.84),roll)}
p.y+=lift-(act==5.?.42:0.);
}
vec3 paint(int what,vec3 c,vec3 own,float w){float h=fract(fract(w)*97.3),k=fract(fract(w)*41.7);
if(what==1)return own;if(what==2)return h<.5?mix(vec3(.98,.8,.67),vec3(.78,.56,.42),h*2.):mix(vec3(.72,.49,.35),vec3(.33,.21,.15),h*2.-1.);if(what==3)return mix(vec3(.13,.15,.22),vec3(.36,.34,.33),k);if(what==4)return k<.72?mix(vec3(.07,.05,.05),vec3(.36,.22,.12),k):mix(vec3(.75,.58,.3),vec3(.55,.55,.58),h);return c;}
`;
return {CROWD_VS,Crowd,DO,Many,around,coat,figure,skeleton,small}});
def('shaders.js',()=>{
const {CROWD_VS}=$('crowd.js');
const FRAME=`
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
float lampE(vec3 p,vec3 n){
if(p.y>Lamp.y-.02)return 0.;float e=0.;
for(int i=-1;i<2;i++){vec3 d=Lamp.xyz+vec3(float(i)*LampB.x*.66,0,0)-p;float q=dot(d,d);e+=max(dot(n,d)+.02,0.)*d.y/(q*q);}
float a=e*.36,w=smoothstep(2.6,1.2,length(p.xz*vec2(.62,1.)));return mix(a,max(dot(n,normalize(vec3(clamp(p.x,-LampB.x,LampB.x),Lamp.y,Lamp.z)-p)),0.),LampB.w*w)*Lamp.w;
}
float lampSeen(vec3 p,vec3 r,float s){
float h=Lamp.y-p.y;if(r.y<.02||h<.02)return 0.;float t=h/r.y;vec2 q=abs(p.xz+r.xz*t-Lamp.xz)-LampB.xy+LampB.z;
float d=length(max(q,0.))+min(max(q.x,q.y),0.)-LampB.z,w=.012+s*t,a=LampB.x*LampB.y*4.;
return smoothstep(w,-w,d)*a/(a+w*w*3.)*Lamp.w;
}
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
const SUN=`uniform sampler2DShadow uShadow;uniform mat4 uSun;
float sunlit(vec3 p){
vec4 k=uSun*vec4(p,1);k.xyz=k.xyz/k.w*.5+.5;vec2 px=2.2/vec2(textureSize(uShadow,0));float s=0.;for(int i=0;i<8;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5);s+=textureLod(uShadow,vec3(k.xy+vec2(cos(a),sin(a))*r*px,k.z-.0012),0.);}
return mix(1.,s*.125,step(abs(k.x-.5),.495)*step(abs(k.y-.5),.495)*step(k.z,1.)*step(0.,k.z));
}`;
const kitVS=(o='')=>o+FRAME+`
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
const kitFS=(o='')=>o+COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;
uniform sampler2DArray uTex;uniform sampler2D uSign;uniform float uGlow[16];uniform float uOwn;uniform vec4 uTint;uniform float uBright;uniform vec4 uFx;uniform vec3 uFxC;
#ifdef SHADOW
${SUN}
#endif
#ifdef COAT
in vec3 vQ;uniform sampler2D uFelt;uniform float uFur;
float dark(float s,float th){float f=abs(fract(s)-.5)*2.,w=clamp(fwidth(s)*1.3,.03,.5);return smoothstep(th+w,th-w,f)*step(.02,th);}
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
const FOLD=40,clothVS=clothV(''),foldVS=clothV('#define BONES '+FOLD+'\n');
const clothFS=COMMON+`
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
const shadeVS=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aS;out vec2 vU;flat out vec4 vS;void main(){vU=aU;vS=aS;gl_Position=vec4(aP.x/1.3,aP.z/.65,0,1);}`;
const shadeFS=`in vec2 vU;flat in vec4 vS;out vec4 o;void main(){float q=length(vU)/vS.y,h=vS.w,k=pow(1.+q*q*mix(1.,.5,h),-1.5)*mix(1.,.45,h);o=vec4(vec3(1.-vS.z*k*smoothstep(4.,2.6,q)),1);}`;
const ballVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec4 iI;
out vec3 vP,vN,vO;flat out vec4 vI;
vec3 turn(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vO=aP;vN=turn(iQ,aP);vec3 c=iP.xyz;if(Wave.z!=0.&&c.y>-.03){float d=distance(c.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)c.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}
vP=c+vN*iP.w;vI=vec4(iI.xyz,iP.w);gl_Position=VP*vec4(vP,1);}`;
const ballFS=(o='')=>o+COMMON+`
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
vec3 aq=abs(q);float dd=length(vec3(1.-max(aq.x,max(aq.y,aq.z)),aq.x+aq.y+aq.z-max(aq.x,max(aq.y,aq.z)),0.)),dw=fwidth(dd);s.a=mix(s.a,vec3(.75,.05,.04),smoothstep(.13+dw,.13-dw,dd)*uDots*(id==0?1.:0.));
vec3 to=vec3(clamp(vP.x,Lamp.x-LampB.x,Lamp.x+LampB.x),Lamp.y,Lamp.z)-vP;float dl=dot(n,normalize(to)),E=lampE(vP-n*rad,vec3(0,1,0)),inside=vI.z;
#ifdef SHADOW
E*=.2+.8*sunlit(vP+vec3(0,rad*.8,0));
#endif
float wrap=mix(.22,.6,s.soft),di=max(0.,(dl+wrap)/(1.+wrap));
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
const cueVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;out vec3 vP,vN;out vec2 vUV;uniform mat4 uModel;
void main(){vec4 p=uModel*vec4(aP,1);vP=p.xyz;vN=mat3(uModel)*aN;vUV=aUV;gl_Position=VP*vec4(vP,1);}`;
const cueFS=COMMON+`
in vec3 vP,vN;in vec2 vUV;out vec4 o;uniform sampler2D uSkin,uSurf;uniform float uAlpha,uHot,uLit;
void main(){
vec3 n=normalize(vN),v=normalize(Eye.xyz-vP),a=lin(texture(uSkin,vUV).rgb),q=texture(uSurf,vUV).rgb;float nv=max(dot(n,v),0.);
vec3 l=LampC.rgb*lampE(vP,n)*.95+around(n)*.9+Cloth.rgb*LampC.rgb*lampE(vec3(vP.x,0,vP.z),vec3(0,1,0))*max(0.,-n.y)*.4+uLit*(.35+.65*max(0.,dot(n,normalize(v+vec3(0,.6,0)))));
vec3 f0=mix(vec3(.045),a,q.g),F=f0+(max(vec3(1.-q.r),f0)-f0)*pow(1.-nv,5.),r=reflect(-v,n);
float heat=q.b*mix(1.,.72+.28*sin(Eye.w*1.7+vUV.x*40.),uHot);
vec3 c=a*(1.-q.g)*l+F*(env(r,q.r)+LampC.rgb*lampSeen(vP,r,q.r*q.r+.01)*4.+uLit*.5)+a*heat*2.6;
o=done(c,vP);o.a=uAlpha;
}`;
const flatVS=FRAME+`
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aS;layout(location=3)in vec4 aC;out vec2 vU;flat out vec4 vS;out vec4 vC;
void main(){vU=aU;vS=aS;vC=aC;vec3 p=aP;if(Wave.z!=0.){float d=distance(p.xz,Wave.xy),t=Wave.w-d*.22;if(t>0.)p.y+=Wave.z*exp(-t*2.6)*exp(-d*.55)*-sin(t*15.);}gl_Position=VP*vec4(p,1);}`;
const flatFS=FRAME+`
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
const inkVS=FRAME+`
layout(location=0)in vec2 aP;out vec2 vU;out vec3 vP;uniform vec4 uAt;uniform vec3 uBig;
void main(){vec2 q=aP*uBig.xy;vU=aP*.5+.5;vP=vec3(uAt.x+q.x*uAt.z-q.y*uAt.w,uBig.z,uAt.y+q.x*uAt.w+q.y*uAt.z);gl_Position=VP*vec4(vP,1);}`;
const inkFS=COMMON+`
in vec2 vU;in vec3 vP;out vec4 o;uniform sampler2D uInk;uniform vec4 uColor;
void main(){vec3 up=vec3(0,1,0);o=done(uColor.rgb*(LampC.rgb*lampE(vP,up)*.95+around(up)*.9),vP);o.a=texture(uInk,vU).a*uColor.a;}`;
const spriteVS=FRAME+`
layout(location=0)in vec2 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iS;out vec2 vU;out vec4 vC;flat out float vT;uniform vec3 uRight,uTop;
void main(){vU=aP;vC=iC;vT=iS.x;float c=cos(iS.y),s=sin(iS.y);vec2 q=vec2(aP.x*c-aP.y*s,aP.x*s+aP.y*c)*iP.w;vec3 p=iP.xyz;
if(iS.x>1.5&&iS.x<2.5){float f=cos(iS.z);p+=uRight*(aP.x*c-aP.y*f*s)*iP.w+uTop*(aP.x*s+aP.y*f*c)*iP.w*.62;}else if(iS.x>2.5&&iS.z>.5)p.xz+=q;else p+=uRight*q.x*iS.w+uTop*q.y;gl_Position=VP*vec4(p,1);if(iS.x>.5&&iS.x<1.5)gl_Position.z-=.0006*gl_Position.w;}`;
const spriteFS=`
in vec2 vU;in vec4 vC;flat in float vT;out vec4 o;
void main(){float d=length(vU);vec3 c=vC.rgb;float a;
if(vT<.5){a=smoothstep(1.,.1,d);a*=a*vC.a;o=vec4(c*a,a);}                                      // puff
else if(vT<1.5){a=max(0.,1.-d);a=a*a*a*.8+.2*pow(max(0.,1.-d*2.6),2.);o=vec4(c*a*vC.a,0);}     // glow
else if(vT<2.5){a=step(abs(vU.x),.98)*step(abs(vU.y),.98)*vC.a;o=vec4(c*a,a);}                 // confetti
else if(vT<3.5){a=smoothstep(1.,.82,d)*smoothstep(.6,.8,d)*vC.a;o=vec4(c*a,a);}                // ring
else{a=smoothstep(1.,.0,abs(vU.x))*smoothstep(1.,.3,abs(vU.y))*vC.a;o=vec4(c*a,0);}            // streak
}`;
const skyVS=`layout(location=0)in vec2 aP;out vec2 vU;void main(){vU=aP;gl_Position=vec4(aP,1.,1.);}`;
const skyFS=body=>COMMON+`
in vec2 vU;out vec4 o;uniform mat4 uBack;uniform sampler2D uFelt;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float clouds(vec2 p){return soft(p)*.5+soft(p*2.1+3.)*.27+soft(p*4.3+7.)*.15+soft(p*8.7)*.08;}
${body}
void main(){vec4 p=uBack*vec4(vU,1,1);vec3 d=normalize(p.xyz/p.w-Eye.xyz);vec3 c=sky(d);o=done(c,Eye.xyz);}`;
const paneFS=body=>COMMON+`
in vec3 vP,vN,vL;in vec4 vC;in vec2 vUV;flat in vec4 vM;out vec4 o;uniform sampler2D uFelt,uSign;uniform vec4 uP[4];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
${body}
void main(){vec3 v=normalize(Eye.xyz-vP);vec4 c=pane(vUV,vP,v);if(Down.w>.5&&c.a<.5)discard;o=done(c.rgb/max(c.a,.001),vP);o=vec4(o.rgb*c.a,c.a);}`;
const depthFS=`void main(){}`;
return {FOLD,FRAME,ballFS,ballVS,clothFS,clothVS,cueFS,cueVS,depthFS,flatFS,flatVS,foldVS,inkFS,inkVS,kitFS,kitVS,paneFS,shadeFS,shadeVS,skyFS,skyVS,spriteFS,spriteVS}});
def('view.js',()=>{
const {GPU,Program,Shape,Texture,Target}=$('gl.js');
const {Mesh,hex,LAYOUT}=$('mesh.js');
const {M4,Q,clamp,mix}=$('math.js');
const {R}=$('table.js');
const {QUALITY}=$('data.js');
const {FALLING,POTTED,OFF}=$('physics.js');
const {tableMesh,clothMesh,lampMesh,cueShape,ballShape,LAMP,FLAP,EZ}=$('model.js');
const {blocks}=$('cameras.js');
const {layer,LAYER_NAMES,LAYER_SIZE,felt,noise3,numbers,cueSheets,CUE_SIZE,canvas}=$('paint.js');
const {quickLight}=$('roomkit.js');
const S=$('shaders.js');
const HOT=new Set(['molten','runway','afterhours','neoncue','galaxy','glitchcue','developer']);
const NONE=[0,0,0,0],NONE3=[0,0,0];
const reach=m=>{const p=m.pos;if(!p)return 1e9;let r=0;for(let i=0;i<p.length;i+=3)r=Math.max(r,p[i]*p[i]+p[i+1]*p[i+1]+p[i+2]*p[i+2]);return Math.sqrt(r)},big=s=>Array.isArray(s)?Math.max(Math.abs(s[0]),Math.abs(s[1]),Math.abs(s[2])):Math.abs(s);
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
const linear=c=>hex(c).map(lin);
const base=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#8a1d24','#0b0b0c'];
const sets={seaglass:['#f3f3ee','#e9c04a','#4a86c9','#d8625c','#8b6cbe','#ee955a','#4aa57c','#a34f59','#101a1a'],candy:['#f3ead2','#ffb700','#0f49e0','#ea0f1c','#7a21c9','#ff5a00','#00994a','#a10a2a','#101012'],
porcelain:['#f3f3f3','#d99a00','#143c9c','#bb2020','#59329a','#dc6312','#10764a','#7c1d2c','#0b0d18'],neon:['#f3f3f3','#ffc400','#1767ff','#ff2234','#a13cff','#ff7a1a','#12d67a','#d1224f','#c9d4e2'],retro:['#efdcae','#d39a1c','#31508f','#a9382c','#5d3f74','#c8662a','#3f6d43','#6e2b2c','#1a1614'],minimal:['#f6f6f6','#ffc21a','#2158e8','#e8303a','#7c3fe0','#ff7a1f','#12a861','#a3263a','#15161a'],icecream:['#fbeccb','#f6cf62','#7fb2ea','#f0788c','#b58ae0','#f8a566','#8fd3a4','#c0566b','#4b2a1c'],metallic:['#eeeeee','#f0b020','#2458d8','#dc2a2a','#7a3ec8','#f0721c','#159a5a','#9a2038','#1c1d20'],clear:['#f5fbff','#ffcb2e','#2f7bff','#ff3d47','#9b55ff','#ff8a2e','#1fc97a','#c9304e','#2a2d33'],glitch:['#f3f3f3','#ffcf1a','#2a55ff','#ff2a3a','#a326ff','#ff7a14','#0fbf6a','#b01c46','#0b0b0c'],space:['#f3f3f3','#ffb52a','#2a62ff','#ff3a3a','#9a4dff','#ff7d2a','#1fc487','#d93a68','#1a1c28']};
const SETS=['classic','seaglass','candy','marble','porcelain','neon','solar','space','retro','minimal','icecream','metallic','clear','glitch'];
const palette=id=>{const c=sets[id]||base;return Array.from({length:16},(_,i)=>c[i>8?i-8:i])};
const QUADS=700,SHEET=[1024,512];
class Flats{
constructor(gpu,QUADS){
const idx=new Uint16Array(QUADS*6);for(let i=0;i<QUADS;i++)idx.set([0,1,2,0,2,3].map(k=>k+i*4),i*6);
const layout=[[0,3,'float'],[1,2,'float'],[2,4,'float'],[3,4,'ubyte',true]];this.buf=new ArrayBuffer(QUADS*160);this.f=new Float32Array(this.buf);this.u=new Uint8Array(this.buf);
this.shape=new Shape(gpu,{layout,index:idx,room:QUADS*160,moving:true});this.lists={dark:[],mix:[],add:[],top:[]};this.n=0;
}
clear(){this.n=0;for(const k in this.lists)this.lists[k].length=0}
put(list,x,y,z,hx,hz,turn,s0,s1,s2,s3,color,alpha,ux=hx,uz=hz,u0=0){
if(this.n>=QUADS)return;const n=this.n++,c=Math.cos(turn),s=Math.sin(turn),f=this.f,u=this.u;this.lists[list].push(n);
for(let k=0;k<4;k++){const a=k===0||k===3?-1:1,b=k<2?1:-1,i=n*40+k*10,px=a*hx,pz=b*hz;f[i]=x+px*c-pz*s;f[i+1]=y;f[i+2]=z+px*s+pz*c;f[i+3]=a*ux+u0;f[i+4]=b*uz;f[i+5]=s0;f[i+6]=s1;f[i+7]=s2;f[i+8]=s3;const j=i*4+36;u[j]=color[0];u[j+1]=color[1];u[j+2]=color[2];u[j+3]=clamp(alpha,0,1)*255}
}
line(x1,z1,x2,z2,w,color,alpha=1,{dash=0,shift=0,y=.0012,list='mix'}={}){const l=Math.hypot(x2-x1,z2-z1);if(l<1e-5)return;this.put(list,(x1+x2)/2,y,(z1+z2)/2,l/2,w/2+.002,Math.atan2(z2-z1,x2-x1),0,w/2,dash,shift,color,alpha,l/2,w/2+.002,l/2)}
path(list,w,color,alpha=1,dash=0,o={}){let shift=0;for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i];this.line(a[0],a[1],b[0],b[1],w,color,alpha,{dash,shift,...o});shift+=Math.hypot(b[0]-a[0],b[1]-a[1])}}
ring(x,z,r,w,color,alpha=1,{dashes=0,y=.0012,list='mix',turn=0}={}){const s=r+w+.003;this.put(list,x,y,z,s,s,turn,1,r,w/2,dashes,color,alpha)}
disc(x,z,r,color,alpha=1,{soft=.002,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,0,2,r,soft,0,color,alpha)}
shadow(x,z,r,k,high,y=.0006){this.put('dark',x,y,z,r*4,r*4,0,3,r,k,high,[0,0,0],1)}
box(x,z,hx,hz,color,alpha=1,{w=0,turn=0,y=.0012,list='mix'}={}){this.put(list,x,y,z,hx+w+.002,hz+w+.002,turn,4,hx,hz,w,color,alpha)}
ice(x,z,hx,hz,color,alpha){this.put('mix',x,.0009,z,hx,hz,0,5,hx,hz,0,color,alpha)}
arrows(x1,z1,x2,z2,w,color,alpha,{size=.06,speed=3,y=.0012,list='add'}={}){const l=Math.hypot(x2-x1,z2-z1);this.put(list,(x1+x2)/2,y,(z1+z2)/2,l/2,w/2,Math.atan2(z2-z1,x2-x1),6,size,1/w*.6,speed,color,alpha,l/2,w/2,l/2)}
glow(x,z,r,color,alpha=1,{y=.0014,list='add',hole=0}={}){this.put(list,x,y,z,r,r,0,7,r,hole,0,color,alpha)}
tri(x,z,r,turn,color,alpha=1,{w=0,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,turn,8,r*.9,w,0,color,alpha)}
cross(x,z,r,color,alpha=1,{w=.0025,y=.0012,list='mix'}={}){this.put(list,x,y,z,r,r,0,9,w,r*.8,0,color,alpha)}
draw(list){const l=this.lists[list];for(let i=0;i<l.length;){let j=i+1;while(j<l.length&&l[j]===l[j-1]+1)j++;this.shape.draw((j-i)*6,l[i]*6);i=j}}
}
class Sprites{
constructor(gpu,max){this.max=max;this.data=new Float32Array(max*12);this.n=0;this.shape=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,1,-1,-1,1,1,1]),mode:'strip',each:{layout:[[1,4,'float'],[2,4,'float'],[3,4,'float']],room:max*48}})}
add(x,y,z,size,r,g,b,a,kind=0,turn=0,flip=0,wide=1){if(this.n>=this.max)return;const i=this.n++*12,d=this.data;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=size;d[i+4]=r;d[i+5]=g;d[i+6]=b;d[i+7]=a;d[i+8]=kind;d[i+9]=turn;d[i+10]=flip;d[i+11]=wide}
}
class View{
constructor(el){
const gpu=this.gpu=new GPU(el),gl=gpu.gl;this.el=el;this.time=0;this.frame=new Float32Array(68);this.vp=new Float32Array(16);this.back=new Float32Array(16);this.v=new Float32Array(16);this.p=new Float32Array(16);
this.eye=[0,1,2];this.shift=[0,0];this.level='mid';this.wave=[0,0,0,0];this.glow=new Float32Array(16).fill(1);this.tint=[1,1,1,1];this.one=M4.one();this.lampSwing=[0,0,0,0,0,0];this.lampOn=1;this.flash=0;this.w=this.h=1;this.cloth=[.02,.2,.08];
this.ubo={gpu,make:()=>{this.ub=gl.createBuffer();gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferData(gl.UNIFORM_BUFFER,272,gl.DYNAMIC_DRAW)},free(){}};gpu.keep(this.ubo);
this.programs={};this.flats=new Flats(gpu,QUADS);this.shades=new Flats(gpu,90);this.shaded=-1;this.sprites=new Sprites(gpu,QUALITY.high.particles+260);
this.felt=new Texture(gpu,{w:256,h:256,repeat:true,source:felt()});this.noise=new Texture(gpu,{kind:'3d',w:32,h:32,d:32,repeat:true,source:noise3()});this.nums=new Texture(gpu,{w:1024,h:1024,source:numbers()});
this.layers=new Texture(gpu,{kind:'array',w:LAYER_SIZE,h:LAYER_SIZE,d:LAYER_NAMES.length,repeat:true,source:LAYER_NAMES.map(layer)});
this.noEnv=new Texture(gpu,{kind:'cube',w:1,h:1,mips:false});this.noEnv.make=function(){Texture.prototype.make.call(this);const g=this.gpu.gl;for(let i=0;i<6;i++)g.texSubImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([40,40,46,255]))};this.noEnv.make();
this.env=new Texture(gpu,{kind:'cube',w:128,h:128});this.envTarget=new Target(gpu,{color:this.env,w:128,h:128});this.white=new Texture(gpu,{w:2,h:2,source:new Uint8Array(16).fill(255)});
this.sheet=new Texture(gpu,{w:SHEET[0],h:SHEET[1],mips:false});this.sheetTarget=new Target(gpu,{color:this.sheet,w:SHEET[0],h:SHEET[1],plain:true});
this.quad=new Shape(gpu,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,3,-1,-1,3])});
this.clothShape=new Shape(gpu,clothMesh().pack());this.cues={};this.meshes=new Map();this.balls={};for(const k in QUALITY)this.ballsFor(k);
this.ballData=new Float32Array(40*12);this.ballPos=new Float32Array(64);this.setBalls('classic');this.quality('mid');this.resize(el.clientWidth||1280,el.clientHeight||720,1);
gpu.onback=()=>{this.shaded=-1;this.capture()};
}
ballsFor(k){const [a,b]=QUALITY[k].balls;return this.balls[k]=new Shape(this.gpu,{...ballShape(a,b),each:{layout:[[1,4,'float'],[2,4,'float'],[3,4,'float']],room:40*48}})}
program(name,vs,fs){return this.programs[name]||(this.programs[name]=new Program(this.gpu,name,vs,fs))}
quality(level){this.level=level;this.detail=QUALITY[level].detail;return this}
resize(w,h,dpr){                                                       // the picture may be smaller than the window, never the buttons
const q=QUALITY[this.level],want=Math.min(dpr,q.scale||1)*(this.soften||1),k=Math.min(want,Math.sqrt(q.pixels*(this.soften||1)**2/(w*h)));this.w=w;this.h=h;const W=Math.max(2,Math.round(w*k)),H=Math.max(2,Math.round(h*k));
if(this.el.width!==W||this.el.height!==H){this.el.width=W;this.el.height=H}
}
setBalls(id){this.set=Math.max(0,SETS.indexOf(id));this.pal=new Float32Array(palette(id).flatMap(linear))}
setCloth(color){this.cloth=linear(color);const l=this.cloth[0]*.3+this.cloth[1]*.59+this.cloth[2]*.11;this.guide=l>.16?[20,22,30]:[255,252,240]}
cue(id){return this.cues[id]||(this.cues[id]=cueSheets(id).map(c=>new Texture(this.gpu,{w:CUE_SIZE[0],h:CUE_SIZE[1],source:c})))}
mesh(key,build){let s=this.meshes.get(key);if(!s){const m=build();s=new Shape(this.gpu,m.pack?m.pack():m);s.reach=reach(m);this.meshes.set(key,s)}return s}
setRoom(room,light={}){
const old=this.room;if(old)for(const s of old.shapes)this.gpu.drop(s);if(old&&old.sign)this.gpu.drop(old.sign);if(old)for(const p of old.own)this.gpu.drop(p);
const g=this.gpu,shapes=[],own=[],keep=s=>{shapes.push(s);return s},fits=(m,l)=>l&&l.length===m.count*3?l:null,quick=room.quick&&!light.room,make=(fn,l,q=false)=>{const m=new Mesh();fn(m);const s=keep(new Shape(g,m.pack(fits(m,l)||(q?quickLight(room,m):null))));s.parts=m.parts||[];s.reach=reach(m);return s};
const o=this.room={def:room,shapes,own,baked:!!light.room||quick,tableBaked:!!light.table};
o.main=make(m=>room.build(m),light.room,quick);o.top=room.top?make(m=>room.top(m),light.top,quick):null;
o.loose=[o.main,o.top].flatMap(s=>s?s.parts.map(p=>Object.assign(p,{shape:s,see:1})):[]);o.halos=(room.halos||[]).map(h=>[h,o.loose.find(p=>[0,1,2].every(k=>h[k]>p.lo[k]-.05&&h[k]<p.hi[k]+.05))]);
const t=tableMesh({...room.style,...this.frameStyle});o.tableLight=light.table;if(light.table&&!fits(t,light.table))console.warn('The light of the room '+room.id+' is out of date: run bake.cjs');o.table=keep(new Shape(g,t.pack(fits(t,light.table))));o.lamp=keep(new Shape(g,lampMesh(room.lamp?.kind||'glass',room.lamp||{}).pack()));
o.props={};for(const k in room.props||{})o.props[k]=make(room.props[k]);
if(room.signs){const c=canvas(room.signSize||1024);room.signs(c.getContext('2d'),c.width,c);o.sign=new Texture(g,{w:c.width,h:c.height,source:c});o.signCanvas=c}
o.sky=new Program(g,'sky '+room.id,S.skyVS,S.skyFS(room.sky||'vec3 sky(vec3 d){return vec3(.01);}'));own.push(o.sky);
o.panes=(room.panes||[]).map(p=>{const pr=new Program(g,'pane '+room.id,S.kitVS(),S.paneFS(p.glsl));own.push(pr);return {...p,program:pr,shape:make(p.build)}});
this.params=new Float32Array(16);this.glow.fill(1);const x=room.look&&room.look.fx;this.fx=x?x.v:null;this.fxColor=x?x.c:null;this.capture();return o;
}
get share(){return this.crowd??QUALITY[this.level].crowd}
setFrame(style){const k=JSON.stringify(style);if(k===this.frameKey)return;this.frameKey=k;this.frameStyle=style;const o=this.room;if(!o)return;const t=tableMesh({...o.def.style,...style}),l=o.tableLight,s=new Shape(this.gpu,t.pack(l&&l.length===t.count*3?l:null)),i=o.shapes.indexOf(o.table);this.gpu.drop(o.table);o.shapes[i]=s;o.table=s;this.fresh=true}
repaint(){if(this.room?.sign)this.room.sign.put(this.room.signCanvas)}
look(){return this.room?.def.look||{}}
fill(vp,eye,photo=false,L=this.look()){
const f=this.frame,l=L.lamp||[1,.86,.66],set=(i,a,b,c,d)=>{f[i]=a;f[i+1]=b;f[i+2]=c;f[i+3]=d};f.set(vp);
const up=L.up||[.2,.2,.24],down=L.down||[.08,.07,.07],fog=L.fog||[0,0,0,0],key=L.key||{d:[0,1,0],c:[0,0,0]},box=L.box||[[-6,-.79,-5],[6,2.6,5]],H=L.hang,kl=Math.hypot(...key.d)||1;
set(16,...eye,this.time);if(H){set(20,H[0],H[1],H[2],L.power??1);set(24,H[3],H[4],H[5],L.even??0)}else{set(20,this.lampSwing[0]+(this.lampSwing[4]||0),LAMP.y+(this.lampSwing[2]||0)+(this.lampSwing[3]||0),this.lampSwing[1],this.lampOn*(L.power??1));set(24,LAMP.hx,LAMP.hz,LAMP.round,L.even??.62)}set(28,...l,(L.exposure??1)*(photo?1:this.dim??1));set(32,...up,L.env??1);set(36,...down,photo?1:0);set(40,...fog);
set(44,key.d[0]/kl,key.d[1]/kl,key.d[2]/kl,this.detail);set(48,...key.c,this.flash);set(52,...box[0],0);set(56,...box[1],0);set(60,...this.cloth,1);set(64,...this.wave);
this.sides(vp);const gl=this.gpu.gl;gl.bindBuffer(gl.UNIFORM_BUFFER,this.ub);gl.bufferSubData(gl.UNIFORM_BUFFER,0,f);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,this.ub);
}
sides(m){const p=this.planes||(this.planes=new Float32Array(16));for(let i=0;i<4;i++){const a=i>>1,s=i%2?-1:1,o=i*4;let l=0;for(let k=0;k<4;k++){p[o+k]=m[k*4+3]+s*m[k*4+a];if(k<3)l+=p[o+k]**2}l=Math.sqrt(l)||1;for(let k=0;k<4;k++)p[o+k]/=l}}
sees(x,y,z,r){const p=this.planes;for(let i=0;i<16;i+=4)if(p[i]*x+p[i+1]*y+p[i+2]*z+p[i+3]<-r){this.gpu.left++;return false}return true}
capture(){
if(!this.room)return;const gl=this.gpu.gl,eye=[0,.42,0],view=new Float32Array(16),lens=M4.lens(new Float32Array(16),Math.PI/2,1,.05,400),vp=new Float32Array(16),keep=this.env;this.env=this.noEnv;const w=this.wave;this.wave=[0,0,0,0];
const dirs=[[[1,0,0],[0,-1,0]],[[-1,0,0],[0,-1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,-1,0]],[[0,0,-1],[0,-1,0]]];
dirs.forEach(([d,up],i)=>{this.envTarget.begin(i);M4.view(view,eye,[d[0],eye[1]+d[1],d[2]],up);M4.mul(lens,view,vp);this.fill(vp,eye,true);this.gpu.blend('off');gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.drawRoom(eye,vp,true)});
this.envTarget.end();keep.mip();this.env=keep;this.wave=w;
}
kit(variant=''){
const p=this.program('kit'+variant,S.kitVS(variant),S.kitFS(variant));return p.use({uEnv:this.env,uTex:this.layers,uSign:this.room?.sign||this.white,uGlow:this.glow,uModel:this.one,uOwn:0,uTint:this.tint,uBright:1,uWaved:0,uSway:NONE,uFx:this.fx||NONE,uFxC:this.fxColor||NONE3,...(this.shadow&&variant.includes('SHADOW')?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});
}
drawRoom(eye,vp,photo){
const o=this.room,k=this.kit();k.with({uOwn:o.baked?0:1});this.solid(o.main,photo);if(o.top&&(photo||this.under))this.solid(o.top,photo);
if(o.def.draw){this.kitNow=k.with({uOwn:1});o.def.draw(this,photo,o.def.s||{})}
if(photo){k.use().with({uModel:this.one,uOwn:1,uTint:this.tint});if(!this.noLamp)o.lamp.draw()}
o.sky.use({uEnv:this.env,uBack:M4.flip(vp,this.back),uFelt:this.felt,uP:this.params});this.quad.draw();
if(photo&&o.panes.length)this.drawPanes(eye);
}
get under(){const w=this.look().walls;return this.eye[1]<(w?w[1][1]+.12:1.75)}
solid(s,photo){let at=0;if(!photo)for(const p of s.parts)if(p.see<1){s.draw(p.from-at,at);at=p.from+p.count}s.draw(s.count-at,at)}
fade(o,tour){const t=this.time,e=this.eye,w=o.was||(o.was=[99,0,0]),k=Math.hypot(e[0]-w[0],e[1]-w[1],e[2]-w[2])>.8?1:clamp((t-o.faded)*5,0,1);o.faded=t;for(let i=0;i<3;i++)w[i]=e[i];for(const p of o.loose)p.see=clamp(p.see+(blocks(p,this.eye,this.cam.at,p.see<.5?.12:0,tour)?-k:k),0,1)}
seen(name){const p=this.room.loose.find(q=>q.name===name);return p?this.left(p):1}
left(p){return p.shape===this.room.top&&!this.under?0:p.see}
drawFading(o){
const l=o.loose.filter(p=>p.see<1&&this.left(p)>.02);if(!l.length)return;const g=this.gpu,gl=g.gl,k=this.kit(),[r,e,b]=this.tint;
for(const p of l){g.blend('off');gl.colorMask(false,false,false,false);p.shape.draw(p.count,p.from);gl.colorMask(true,true,true,true);g.blend('mix');k.with({uOwn:o.baked?0:1,uTint:[r,e,b,p.see]});p.shape.draw(p.count,p.from)}
k.with({uTint:this.tint});g.blend('off');
}
prop(name,x,y,z,q=null,s=1,o=null){const sh=this.room.props[name];if(!sh||!this.sees(x,y,z,sh.reach*big(s)+(o&&o.uSway?1e9:.1)))return;const k=this.kitNow.use();M4.set(this.v2||(this.v2=new Float32Array(16)),x,y,z,q||[0,0,0,1],...(Array.isArray(s)?s:[s]));k.with({uModel:this.v2,...(o||{})});sh.draw();if(o)k.with({uTint:this.tint,uBright:1,uSway:NONE})}
ribbon(name,pts,half,{color='#f4ecd8',uv=null,glow=0}={}){
const n=pts.length;let r=(this.strips||(this.strips={}))[name];if(!r||r.n!==n){const idx=[];for(let i=0;i<n-1;i++){const a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2)}const buf=new ArrayBuffer(n*2*36);r=this.strips[name]={n,f:new Float32Array(buf),b:new Int8Array(buf),u:new Uint8Array(buf),s:new Shape(this.gpu,{layout:LAYOUT,index:new Uint16Array(idx),room:n*72,moving:true})}}
const c=hex(color);for(let i=0;i<n;i++){const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],m=[half[1]*t[2]-half[2]*t[1],half[2]*t[0]-half[0]*t[2],half[0]*t[1]-half[1]*t[0]],l=Math.hypot(...m)||1;
for(let k=0;k<2;k++){const v=i*2+k,g=k?1:-1,q=v*9,o=v*36;r.f[q]=p[0]+half[0]*g;r.f[q+1]=p[1]+half[1]*g;r.f[q+2]=p[2]+half[2]*g;for(let j=0;j<3;j++){r.b[o+12+j]=m[j]/l*127;r.u[o+16+j]=c[j]}r.u[o+19]=glow/4*255;r.u[o+20]=200;r.u[o+21]=0;r.u[o+22]=uv?255:0;r.u[o+23]=0;r.f[q+6]=uv?mix(uv[0],uv[2],k):0;r.f[q+7]=uv?mix(uv[3],uv[1],i/(n-1)):0}}
r.s.fill(r.f,n*18);const k=this.kitNow.use(),gl=this.gpu.gl;k.with({uModel:this.one,uOwn:1});gl.disable(gl.CULL_FACE);r.s.draw();gl.enable(gl.CULL_FACE);
}
thing(key,build,x,y,z,q=[0,0,0,1],s=1,o=null){const sh=this.mesh(key,build);if(!this.sees(x,y,z,sh.reach*big(s)+(o&&o.uSway?1e9:.1)))return;const k=this.kit();M4.set(this.v3||(this.v3=new Float32Array(16)),x,y,z,q,...(Array.isArray(s)?s:[s]));k.with({uOwn:1,uModel:this.v3,...(o||{})});sh.draw()}
build(fn){const m=new Mesh();fn(m);return m}
ink(sheet,x,z,hw,hh,turn,color,alpha=1){
if(alpha<.01)return;const g=this.gpu,gl=g.gl;this.square||(this.square=new Shape(g,{layout:[[0,2,'float']],data:new Float32Array([-1,-1,1,-1,-1,1,1,1]),mode:'strip'}));g.blend('mix');gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
this.program('ink',S.inkVS,S.inkFS).use({uInk:sheet,uAt:[x,z,Math.cos(turn),Math.sin(turn)],uBig:[hw,hh,.0011],uColor:[...color.map(lin),alpha]});this.square.draw();gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);g.blend('off');
}
get reading(){return Math.atan2(this.v[8],this.v[0])}
early(){this.program('ink',S.inkVS,S.inkFS)}
halo(x,y,z,r,c,a=1){const e=this.eye,dx=e[0]-x,dy=e[1]-y,dz=e[2]-z,l=Math.hypot(dx,dy,dz)||1,k=Math.min(r*.6,l*.3)/l,far=clamp((l/r-1.3)/1.3,0,1);if(far)this.sprites.add(x+dx*k,y+dy*k,z+dz*k,r,c[0],c[1],c[2],a*far,1)}
drawPanes(eye){for(const p of this.room.panes){if(p.when&&!p.when(eye))continue;this.gpu.blend('glass');p.program.use({uEnv:this.env,uFelt:this.felt,uSign:this.room.sign||this.white,uModel:this.one,uP:this.params,uWaved:0});if(p.both)this.gpu.gl.disable(this.gpu.gl.CULL_FACE);p.shape.draw();this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}this.gpu.blend('off')}
photo(w,h,cam,scene){const k=Math.min(1,this.el.width/w,this.el.height/h);w=Math.round(w*k);h=Math.round(h*k);if(!scene.keep){this.flats.clear();this.sprites.n=0}this.camera(cam,w,h);this.draw({bare:true,noLamp:true,alone:true,...scene},[0,0,w,h]);const c=canvas(w,h);c.getContext('2d').drawImage(this.el,0,this.el.height-h,w,h,0,0,w,h);return c}
camera(cam,w=this.w,h=this.h){
M4.view(this.v,cam.eye,cam.at,cam.up);M4.lens(this.p,cam.fov,w/h,cam.near||.03,cam.far||900,cam.shift?cam.shift[0]:0,cam.shift?cam.shift[1]:0);M4.mul(this.p,this.v,this.vp);M4.flip(this.vp,this.back);this.eye=cam.eye;this.cam=cam;this.thin=Math.hypot(cam.eye[0]-cam.at[0],cam.eye[1]-cam.at[1],cam.eye[2]-cam.at[2])*2*Math.tan(cam.fov/2)/h;
}
spot(x,y,z){const p=M4.point(this.vp,[x,y,z]);return [(p[0]*.5+.5)*this.w,(.5-p[1]*.5)*this.h,p[3]]}
ray(px,py){const x=px/this.w*2-1,y=1-py/this.h*2,a=M4.point(this.back,[x,y,-1]),b=M4.point(this.back,[x,y,.9]),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);return [[a[0],a[1],a[2]],[d[0]/l,d[1]/l,d[2]/l]]}
onPlane(px,py,y=R){const [o,d]=this.ray(px,py);if(Math.abs(d[1])<1e-4)return null;const t=(y-o[1])/d[1];return t>0?[o[0]+d[0]*t,o[2]+d[2]*t]:null}
draw(scene,area=null){
const gl=this.gpu.gl,g=this.gpu;if(g.lost||!this.room)return;g.calls=0;g.tris=0;g.left=0;const o=this.room;
this.collect(scene);const sheet=!scene.bare&&!scene.noCloth&&this.shadeBalls();
const W=this.el.width,H=this.el.height;if(scene.frame){gl.viewport(0,0,W,H);gl.clearColor(.018,.03,.066,1);gl.clear(gl.COLOR_BUFFER_BIT)}if(area){gl.enable(gl.SCISSOR_TEST);gl.scissor(...area);gl.viewport(...area)}else gl.viewport(0,0,W,H);
this.fill(this.vp,this.eye);g.blend('off');gl.clearColor(...(scene.paper||[0,0,0]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
const T=scene.sway,home=()=>this.fill(this.vp,this.eye);              // sway: the whole table with its balls is somewhere else for a moment (China Mode)
if(scene.first)scene.first(this);if(!scene.alone)this.fade(o,scene.tour);if(T)this.shifted(T);
if(!scene.bare)this.drawTable(scene,o,sheet);
this.drawBalls(scene);this.drawCues(scene);if(scene.twins&&scene.twins.length)for(const m of scene.twins){this.shifted(m);this.drawTable({...scene,wear:0},o,true)}if(T||scene.twins)home();
const lift=this.lampSwing[2]||0,lampSeen=!scene.noLamp&&(scene.lampSeen||this.eye[1]<LAMP.y+.12+lift);   // lift: a lamp that swings far also rises
if(lampSeen&&!this.noLamp){const k=this.kit();M4.set(this.v2||(this.v2=new Float32Array(16)),this.lampSwing[0],LAMP.y+lift,this.lampSwing[1],Q.euler(-this.lampSwing[1]*.7,0,this.lampSwing[5]||this.lampSwing[0]*.7));k.with({uOwn:1,uModel:this.v2,uTint:this.tint});o.lamp.draw()}
if(scene.solid)scene.solid(this);
if(!scene.alone)this.drawRoom(this.eye,this.vp,false);if(scene.rooms&&scene.rooms.length){for(const m of scene.rooms){this.shifted(m);this.kit().with({uOwn:o.baked?0:1});this.solid(o.main,false)}home()}
if(T)this.shifted(T);g.blend('mix');this.drawFlats('mix');g.blend('add');this.drawFlats('add');if(T)home();
if(o.panes.length&&!scene.alone)this.drawPanes(this.eye);
if(scene.ghost)for(const q of [].concat(scene.ghost))this.drawGhost(q);
if(scene.glass)scene.glass(this);if(!scene.alone)for(const [h,p] of o.halos)this.halo(h[0],h[1],h[2],h[3],h[4],(h[5]??1)*(p?this.left(p):1));
this.drawSprites();if(!scene.alone)this.drawFading(o);gl.disable(gl.DEPTH_TEST);g.blend('mix');this.drawFlats('top');gl.enable(gl.DEPTH_TEST);
g.blend('off');if(area)gl.disable(gl.SCISSOR_TEST);
}
shifted(m){const a=M4.mul(this.vp,m,this.vpT||(this.vpT=new Float32Array(16))),e=M4.point(M4.flip(m),this.eye);this.fill(a,[e[0],e[1],e[2]])}
drawTable(scene,o,sheet=false){
const g=this.gpu,sh=this.shade(),k=this.kit(sh);k.with({uOwn:o.tableBaked&&!scene.live?0:1,uWaved:.8});if(!scene.noBody){o.table.draw();this.thing('flap',()=>this.build(m=>{m.use('#c9993f',{r:.32,m:1});m.box(0,-.07,0,.08,.07,.004,{bevel:.0015});m.use('#8a6522',{r:.4,m:1});m.rod([0,-.056,.002],[0,-.056,.011],.006,.007,{sides:10})}),FLAP[0],FLAP[1]+.035,EZ-.0145,Q.axis(1,0,0,-(this.flap||0)*1.25));if(this.decor)this.decor.solid(this)}
if(!scene.noCloth){const c=this.program('cloth'+sh,S.clothVS,sh+S.clothFS);c.use({uEnv:this.env,uFelt:this.felt,uModel:this.one,uWear:scene.wear??1,uShade:sheet?this.sheet:this.white,...(sh?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});(scene.clothShape||this.clothShape).draw();if(this.decor&&!scene.clothShape)this.decor.ink(this)}
if(!sheet){g.blend('darken');this.drawFlats('dark');g.blend('off')}
}
shadeBalls(){
const g=this.gpu,gl=g.gl,f=this.flats,l=f.lists.dark,s=this.shades,w=s.f,n=Math.min(l.length,90);let same=this.shaded===n;for(let i=0,k=0;i<n;i++)for(let j=l[i]*40,e=j+40;j<e;j++,k++)if(w[k]!==f.f[j]){w[k]=f.f[j];same=false}
if(same)return true;this.shaded=n;this.sheetTarget.begin();gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
if(n){s.shape.fill(w,n*40);g.blend('darken');gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);this.program('shade',S.shadeVS,S.shadeFS).use();s.shape.draw(n*6);gl.enable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);g.blend('off')}
this.sheetTarget.end();return true;
}
shade(){return this.shadow&&this.shadow.on?'#define SHADOW\n':''}
drawFlats(list){
const f=this.flats,l=f.lists[list];if(!l.length)return;if(this.flatsAt!==f.stamp){f.shape.fill(f.f,f.n*40);this.flatsAt=f.stamp}
const gl=this.gpu.gl;this.program('flat',S.flatVS,S.flatFS).use({uFelt:this.felt,uDark:list==='dark'?1:0});gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);f.draw(list);gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);
}
collect(scene){
const s=scene.sim,d=this.ballData,bp=this.ballPos,f=this.flats;let n=0;bp.fill(0);const at=this.tmp||(this.tmp=[0,0,0]);
if(s)for(let i=0;i<16;i++){
const st=s.state[i];if(st===OFF)continue;let x,y,z,tray=0;const r=s.r[i];
if(st===POTTED){const k=scene.tray?scene.tray(i):null;if(!k)continue;[x,y,z]=k;tray=1}else{scene.at(i,at);[x,y,z]=at}
const o=n++*12,q=i*4;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=r;d[o+4]=s.q[q];d[o+5]=s.q[q+1];d[o+6]=s.q[q+2];d[o+7]=s.q[q+3];d[o+8]=i;d[o+9]=1;d[o+10]=tray;d[o+11]=0;
if(!tray){bp[q]=x;bp[q+1]=y;bp[q+2]=z;bp[q+3]=st===FALLING?0:r;if(st!==FALLING&&y<.6&&!scene.bare&&!scene.noShade){const h=clamp((y-r)/.25,0,1);f.shadow(x,z,r,.86*(1-h),h);const dx=(x-clamp(x,-.5,.5))*.07,dz=z*.09;f.shadow(x+dx*(1+h*4),z+dz*(1+h*4),r*(1.15+h*2),.42*(1-h*.6),h)}}
}
if(scene.more)n=scene.more(d,n);                                     // balls that are not part of the game: title, shop, shows
this.ballCount=n;f.stamp=(f.stamp||0)+1;
}
drawBalls(scene){
if(!this.ballCount)return;const lv=this.level,sh=this.balls[lv],mirror=(this.detail>0?'#define MIRROR\n':'')+this.shade();sh.fillEach(this.ballData,this.ballCount*12);
this.program('ball'+mirror,S.ballVS,S.ballFS(mirror)).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:this.set,uPal:this.pal,uBall:this.ballPos,uDots:this.dots||0,uPit:scene.noShade?1:0,uBare:[1,1,1],...(this.shade()?{uShadow:this.shadow.map,uSun:this.shadow.vp}:{})});sh.draw(sh.count,0,this.ballCount);
}
drawGhost(gh){
const d=this.gd||(this.gd=new Float32Array(12)),lv=this.level,sh=this.balls[lv];d.set([gh.x,gh.y??gh.r??R,gh.z,gh.r||R,...(gh.q||[0,0,0,1]),gh.id||0,gh.a??.5,0,0]);sh.fillEach(d,12);this.gpu.blend('mix');
this.program('ball',S.ballVS,S.ballFS('')).use({uEnv:this.env,uNum:this.nums,uNoise:this.noise,uSet:0,uPal:this.pal,uBall:this.noBalls||(this.noBalls=new Float32Array(64)),uDots:0,uPit:0,uBare:gh.color||[1,1,1]});sh.draw(sh.count,0,1);
}
drawCues(scene){
if(!scene.cues||!scene.cues.length)return;const shape=this.cueMesh||(this.cueMesh=new Shape(this.gpu,cueShape(24))),p=this.program('cue',S.cueVS,S.cueFS),m=this.cm||(this.cm=new Float32Array(16));
for(const c of scene.cues){const [a,b]=this.cue(c.id),q=c.q||Q.mul(Q.between([1,0,0],[-c.dx,-c.dy,-c.dz]),Q.axis(1,0,0,c.roll||0));M4.set(m,c.x,c.y,c.z,q,c.size||1);const alpha=(c.alpha??1)*(c.id==='clearcue'?.62:1),see=alpha<.99;this.gpu.blend(see?'mix':'off');p.use({uEnv:this.env,uSkin:a,uSurf:b,uModel:m,uAlpha:alpha,uHot:HOT.has(c.id)?1:0,uLit:c.lit||0});shape.draw()}
this.gpu.blend('off');
}
drawSprites(){const s=this.sprites;if(!s.n)return;const v=this.v;s.shape.fillEach(s.data,s.n*12);this.gpu.blend('glass');this.program('sprite',S.spriteVS,S.spriteFS).use({uRight:[v[0],v[4],v[8]],uTop:[v[1],v[5],v[9]]});this.gpu.gl.disable(this.gpu.gl.CULL_FACE);s.shape.draw(4,0,s.n);this.gpu.gl.enable(this.gpu.gl.CULL_FACE)}
}
return {SETS,View,linear,palette}});
def('bits.js',()=>{
const {clamp}=$('math.js');
const PUFF=0,GLOW=1,PAPER=2,RING=3;
const N=700,F=18;
class Bits{
constructor(){this.d=new Float32Array(N*F);this.n=0;this.most=N;this.seed=1}
rnd(){this.seed=Math.imul(this.seed^this.seed>>>15,2246822519)+0x6D2B79F5|0;return ((this.seed^this.seed>>>13)>>>0)/4294967296}
add(x,y,z,vx,vy,vz,c,o={}){
if(this.n>=this.most)return;const i=this.n++*F,d=this.d;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=vx;d[i+4]=vy;d[i+5]=vz;d[i+6]=c[0];d[i+7]=c[1];d[i+8]=c[2];d[i+9]=c[3]??1;
d[i+10]=0;d[i+11]=o.life||1;d[i+12]=o.size||.01;d[i+13]=o.grow||0;d[i+14]=o.gravity||0;d[i+15]=o.drag||0;d[i+16]=o.kind||0;d[i+17]=o.spin??this.rnd()*6.28;
}
chalk(x,y,z,n=8,k=1,c=[.35,.55,.75,.5]){for(let i=0;i<n;i++)this.add(x,y,z,(this.rnd()-.5)*.35*k,(this.rnd()*.3+.04)*k,(this.rnd()-.5)*.35*k,c,{life:.5+this.rnd()*.7,size:.006+this.rnd()*.008,grow:.05*k,drag:3})}
sparks(x,y,z,n,c,k=1){for(let i=0;i<n;i++){const a=this.rnd()*6.28,s=(.3+this.rnd()*.9)*k;this.add(x,y,z,Math.cos(a)*s,this.rnd()*.9*k,Math.sin(a)*s,c,{life:.25+this.rnd()*.4,size:.012,kind:GLOW,gravity:2.4,drag:1.5})}}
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
return {Bits,GLOW,PAPER,PUFF,RING}});
def('keys.js',()=>{
const A=(id,where,name,keys,o={})=>({id,where,name,keys,...o});
const ACTIONS=[
A('aimLeft','game','Turn the aim left',['a'],{hold:true}),A('aimRight','game','Turn the aim right',['d'],{hold:true}),
A('powerUp','game','More power',['w'],{hold:true}),A('powerDown','game','Less power',['s'],{hold:true}),
A('shoot','game','Hold to charge, let go to shoot',['Space']),A('shootBar','game','Shoot with the power on the bar, or confirm',['Enter']),
A('fine','game','Precision aiming (hold)',['Shift'],{hold:true}),
A('tiltUp','game','Raise the back of the cue',['q'],{hold:true}),A('tiltDown','game','Lower the back of the cue',['e'],{hold:true}),
A('spinUp','game','Topspin',['ArrowUp'],{hold:true}),A('spinDown','game','Backspin',['ArrowDown'],{hold:true}),A('spinLeft','game','Left spin',['ArrowLeft'],{hold:true}),A('spinRight','game','Right spin',['ArrowRight'],{hold:true}),
A('spinReset','game','Spin back to the middle',['x']),A('pin','game','Keep the spin after the shot',['Shift+x']),
A('view','game','Next camera',['c']),A('overhead','game','Overhead camera',['v']),A('inspect','game','Look at the remaining balls',['b']),
A('next','game','Next ball (or next pocket for the 8)',['Tab']),A('prev','game','Ball before (or pocket before)',['Shift+Tab']),
...Array.from({length:9},(_,i)=>A('ball'+(i+1),'game','Choose ball '+(i+1),[String(i+1)],{ball:i+1})),...Array.from({length:6},(_,i)=>A('ball'+(i+10),'game','Choose ball '+(i+10),['Shift+'+(i+1)],{ball:i+10})),
A('ball0','game','Choose the cue ball',['0'],{ball:0}),
A('reset','game','Reset the preparation of the shot',['r']),A('guide','game','Aiming line: full, short, off',['h']),A('touch','game','Touch something in the room',['f']),A('pause','game','Pause',['Escape']),
A('camLeft','game','Turn the camera left',['j'],{hold:true}),A('camRight','game','Turn the camera right',['l'],{hold:true}),A('camUp','game','Raise the camera',['i'],{hold:true}),A('camDown','game','Lower the camera',['k'],{hold:true}),
A('zoomIn','game','Zoom in',['+','=']),A('zoomOut','game','Zoom out',['-']),A('camReset','game','Camera back to normal',['Home']),
A('chaos','china','Chaos events on or off',['g']),A('cinema','china','Cinematic camera',['z']),A('memes','china','Meme captions on or off',['u']),A('npcs','china','Background people on or off',['t']),
A('remove','practice','Take the chosen ball away',['Delete','Backspace']),A('spawn','practice','Put a new ball on the table',['Insert','Shift+i']),A('undo','practice','Undo',['Ctrl+z']),A('redo','practice','Redo',['Ctrl+y']),
A('tableReset','practice','Rack the table again',['Ctrl+r','Shift+r']),A('edit','practice','Move balls, or shoot again',['Shift+b']),A('circle','practice','A circle for the cue ball',['Shift+t']),
A('showMe','learn','Show me',['Shift+h']),
A('mute','all','Music on or off',['m']),A('muteAll','all','All sound on or off',['Shift+m']),A('track','all','Next radio track',['n']),A('music','all','Pause or play the music',['p']),
A('help','all','All keys',['F1','?']),A('settings','all','Settings',['F2','Shift+o']),A('shop','all','Shop',['F3','Shift+p']),A('maps','all','Maps',['F4','Shift+l']),A('full','all','Full screen',['Shift+f'])
];
const GROUPS=[['game','At the table'],['china','Crazy and China Mode'],['practice','Practice'],['learn','Tutorial'],['all','Everywhere']];
const action=id=>ACTIONS.find(a=>a.id===id);
const meet=(a,b)=>a===b||a==='all'||b==='all'||a==='game'||b==='game';
const RESERVED=['Ctrl+r','Ctrl+w','Ctrl+t','Ctrl+n','F5','F11','F12'];
const PRESETS={both:{name:'Mouse and keyboard',line:'The mouse aims, and every key works too.'},keyboard:{name:'Keyboard only',line:'The mouse never moves the aim.'}};
const SHOW={Space:'Space',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Escape:'Esc',Delete:'Del',Insert:'Ins',Backspace:'Backspace'};
const label=key=>key.split('+').filter((p,i,l)=>p||i===l.length-1).map(p=>SHOW[p]||(p===''?'+':p.length===1?p.toUpperCase():p)).join(' + ');
function spell(e){
let k=e.key;const d=/^(?:Digit|Numpad)([0-9])$/.exec(e.code||'');if(d)k=d[1];else if(k===' ')k='Space';else if(k&&k.length===1)k=k.toLowerCase();
if(!k||k==='Control'||k==='Alt'||k==='Meta'||k==='Dead'||k==='Unidentified')return '';if(k==='Shift')return 'Shift';
const sign=k.length===1&&!/[a-z0-9]/.test(k);return (e.ctrlKey||e.metaKey?'Ctrl+':'')+(e.altKey?'Alt+':'')+(e.shiftKey&&!sign?'Shift+':'')+k;
}
const KEY=/^(Ctrl\+)?(Alt\+)?(Shift\+)?(.|[A-Z][A-Za-z0-9]{1,15})$/;
const valid=key=>typeof key==='string'&&KEY.test(key);
function tidyKeys(raw){const out={};if(raw&&typeof raw==='object')for(const a of ACTIONS){const l=raw[a.id];if(Array.isArray(l)){const k=[...new Set(l.filter(valid))].slice(0,3);if((k.length||!l.length)&&k.join()!==a.keys.join())out[a.id]=k}}return out}
class Keys{
constructor(get,put){this.get=get;this.put=put;this.held=new Set()}        // get(): {preset, binds}, put(): store it
of(id){return this.get().binds[id]||action(id).keys}
label(id){const k=this.of(id)[0];return k?label(k):'no key'}
find(key,places){
if(!key)return null;for(const k of key.includes('Shift+')&&!key.includes('Ctrl+')?[key,key.replace('Shift+','')]:[key])for(const p of places)for(const a of ACTIONS)if(a.where===p&&this.of(a.id).includes(k))return a;return null;
}
down(key){const k=key.replace(/^(Ctrl\+|Alt\+|Shift\+)+(?=.)/,'');this.held.add(k||key)}
up(key){const k=key.replace(/^(Ctrl\+|Alt\+|Shift\+)+(?=.)/,'');this.held.delete(k||key)}
clear(){this.held.clear()}
is(id){if(!this.held.size)return false;for(const k of this.of(id))if(this.held.has(k.replace('Shift+','')))return true;return false}
axis(a,b){return (this.is(b)?1:0)-(this.is(a)?1:0)}
conflicts(id,key){const me=action(id);return ACTIONS.filter(a=>a.id!==id&&meet(a.where,me.where)&&!(a.where==='game'&&me.where==='game'&&a.ball!==undefined&&a.ball===me.ball)&&this.of(a.id).includes(key))}
bind(id,key,{take=false}={}){
if(!valid(key))return [];const all=this.get(),other=this.conflicts(id,key);if(other.length&&!take)return other;
for(const a of other){const rest=this.of(a.id).filter(k=>k!==key);all.binds[a.id]=rest.length?rest:[]}const now=this.of(id);all.binds[id]=[key,...now.slice(1).filter(k=>k!==key)];if(all.binds[id].join()===action(id).keys.join())delete all.binds[id];this.put();return null;
}
reset(id=null){const all=this.get();if(id)delete all.binds[id];else all.binds={};this.put()}
lost(){return ACTIONS.filter(a=>!this.of(a.id).length)}
}
return {ACTIONS,GROUPS,Keys,PRESETS,RESERVED,action,label,spell,tidyKeys,valid}});
def('more.js',()=>{
const {clamp}=$('math.js');
const {tidyKeys}=$('keys.js');
const REV=1;
const AUDIO={master:.8,music:.35,balls:.85,cue:.8,menu:.5,ambience:.25,special:.6,muteMusic:false,clean:false};
const CHAOS={level:1,crowd:1,shake:1,sounds:1,particles:1,animations:1,horror:true,memes:true,npcs:true,events:true,cinema:true};
const STEPS=[0,.25,.5,1,1.5,2];
const blankMore=()=>({
rev:REV,audio:{...AUDIO},radio:{mode:'auto',shuffle:false,repeat:'all',track:'friday',small:true,open:false},heard:{idk:false},
controls:{preset:'both',binds:{},auto:true,hints:true},chaos:{...CHAOS},access:{marks:false,big:false},
done:{},n:{},seen:{},fav:{rooms:[],items:[]},open:{kristoff:false,exit:false},wonIn:[],login:{day:'',n:0},welcome:false,lessonsPaid:false,bed:{rgb:0,night:true,screens:true}
});
const is=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(v,d,lo,hi)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):d,word=(v,most=40)=>typeof v==='string'&&v.length>0&&v.length<=most;
const counts=(raw,most)=>{const o={};if(is(raw))for(const k of Object.keys(raw).slice(0,most))if(word(k)&&typeof raw[k]==='number'&&Number.isFinite(raw[k])&&raw[k]>0)o[k]=Math.min(raw[k],9e15);return o};
function repairMore(raw,old=null){
const o=blankMore();
if(!is(raw)){                                                          // the first time: what somebody had changed stays changed
if(is(old)){if(old.muted===true)o.audio.muteMusic=false;if(typeof old.music==='number'&&Math.abs(old.music-.55)>.001)o.audio.music=clamp(old.music,0,1);if(typeof old.ambience==='number'&&Math.abs(old.ambience-.6)>.001)o.audio.ambience=clamp(old.ambience,0,1);if(typeof old.effects==='number'&&Math.abs(old.effects-.85)>.001)o.audio.balls=o.audio.cue=clamp(old.effects,0,1)}
return o;
}
for(const [k,list] of [['audio',AUDIO],['chaos',CHAOS]])if(is(raw[k]))for(const i in list)o[k][i]=typeof list[i]==='number'?num(raw[k][i],list[i],0,i==='level'?2:1):typeof raw[k][i]==='boolean'?raw[k][i]:list[i];
const r=raw.radio;if(is(r)){if(['auto','manual'].includes(r.mode))o.radio.mode=r.mode;if(['off','one','all'].includes(r.repeat))o.radio.repeat=r.repeat;if(word(r.track))o.radio.track=r.track;for(const k of ['shuffle','small','open'])if(typeof r[k]==='boolean')o.radio[k]=r[k]}
o.heard.idk=is(raw.heard)&&raw.heard.idk===true;const c=raw.controls;if(is(c)){if(['both','keyboard'].includes(c.preset))o.controls.preset=c.preset;o.controls.binds=tidyKeys(c.binds);for(const k of ['auto','hints'])if(typeof c[k]==='boolean')o.controls[k]=c[k]}
if(is(raw.access))for(const k in o.access)o.access[k]=raw.access[k]===true;o.done=counts(raw.done,200);o.n=counts(raw.n,200);o.seen=counts(raw.seen,200);
if(is(raw.fav))for(const k in o.fav)if(Array.isArray(raw.fav[k]))o.fav[k]=[...new Set(raw.fav[k].filter(v=>word(v)))].slice(0,80);if(is(raw.open))for(const k in o.open)o.open[k]=raw.open[k]===true;
if(Array.isArray(raw.wonIn))o.wonIn=[...new Set(raw.wonIn.filter(v=>word(v)))].slice(0,60);if(is(raw.login)){if(word(raw.login.day,10))o.login.day=raw.login.day;o.login.n=num(raw.login.n,0,0,1e6)}
o.welcome=raw.welcome===true;o.lessonsPaid=raw.lessonsPaid===true;const b=raw.bed;if(is(b)){o.bed.rgb=Math.floor(num(b.rgb,0,0,5));for(const k of ['night','screens'])if(typeof b[k]==='boolean')o.bed[k]=b[k]}
return o;
}
return {AUDIO,CHAOS,REV,STEPS,blankMore,repairMore}});
def('rules.js',()=>{
const {POCKETS}=$('table.js');
const SOLIDS=[1,2,3,4,5,6,7],STRIPES=[9,10,11,12,13,14,15];
const kind=b=>b===0?'cue':b===8?'eight':b<8?'solid':'stripe';
const ballsOf=g=>g==='solid'?SOLIDS:g==='stripe'?STRIPES:[],other=g=>g==='solid'?'stripe':'solid',WORD={solid:'solids',stripe:'stripes'};
function facts(log){
const f={first:0,firstT:Infinity,pots:[],scratch:false,railed:new Set(),cueRails:0,banks:[],jaws:0,cueRailsBefore:[]},rail={};
for(const e of log){
if(e.type==='hit'&&e.a===0&&!f.first){f.first=e.b;f.firstT=e.t;f.spot=[e.x,e.z]}
else if(e.type==='rail'||e.type==='jaw'){
if(e.t>=f.firstT)f.railed.add(e.a);if(e.a===0){f.cueRails++;if(!f.first&&e.type==='rail')f.cueRailsBefore.push(e.b)}
if(e.type==='rail')(rail[e.a]=rail[e.a]||[]).push(e.b);
}
else if(e.type==='pot'){if(e.a===0)f.scratch=true;else{f.pots.push({ball:e.a,pocket:e.b,t:e.t,rails:(rail[e.a]||[]).slice()});if((rail[e.a]||[]).length)f.banks.push(e.a)}}
}
return f;
}
class Match{
constructor(o={}){
Object.assign(this,{id:'m'+Date.now().toString(36),rival:'regular',best:1,seed:1,rack:0,turn:0,starter:0,names:['You','Computer'],wins:[0,0],over:false,took:[99,99],perfect:false},o);if(!o.down)this.fresh();   // took: shots of each player in this rack. A match from an older save does not know, so it counts as many
}
fresh(){this.breaking=true;this.open=true;this.group=[null,null];this.hand='kitchen';this.offer=null;this.down=[];this.by={};this.shots=0;this.winner=-1;this.scratches=[0,0];this.streak=0;this.line='';this.why='';this.took=[0,0];this.perfect=false;return this}
get rackId(){return this.id+'.'+this.rack}
left(p=this.turn){const g=this.group[p];return g?ballsOf(g).filter(b=>!this.down.includes(b)):[]}
onEight(p=this.turn){return !this.breaking&&!!this.group[p]&&!this.left(p).length}
legal(p=this.turn){const up=b=>!this.down.includes(b);if(this.breaking)return [...SOLIDS,8,...STRIPES].filter(up);if(!this.group[p])return [...SOLIDS,...STRIPES].filter(up);const l=this.left(p);return l.length?l:[8]}
next(){this.rack++;this.starter=1-this.starter;this.turn=this.starter;return this.fresh()}
save(){const {id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line,took,perfect}=this;return JSON.parse(JSON.stringify({id,rival,best,seed,rack,turn,starter,names,wins,breaking,open,group,hand,offer,down,by,shots,winner,scratches,streak,over,line,took,perfect}))}
judge(log,called=-1){
const f=facts(log),p=this.turn,them=1-p,me=this.names[p],you=p===0,mine=this.group[p],eight=f.pots.find(q=>q.ball===8),balls=f.pots.filter(q=>q.ball!==8),wasEight=this.onEight(p),r={facts:f,foul:null,respot:[],cue:false,keep:false,assigned:null,win:-1,line:''};
const has=you?'You':me;this.shots++;this.took[p]++;this.offer=null;for(const q of balls)if(!this.down.includes(q.ball))this.down.push(q.ball);
const give=(line)=>{this.turn=them;this.hand='any';r.cue=true;r.line=line;this.streak=0},stop=()=>{this.line=r.line;return r};
if(f.scratch)this.scratches[p]++;
if(this.breaking){
const legal=balls.length>0||!!eight||[...f.railed].filter(b=>b>0).length>=4;if(eight)r.respot.push(8);
if(!f.scratch&&f.first)for(const q of balls)this.by[q.ball]=p;
if(f.scratch){r.foul='scratch';this.breaking=false;give(`The cue ball went in on the break. Ball in hand for ${you?this.names[1]:'you'}.`)}
else if(!f.first||!legal){r.foul='break';r.line=!f.first?`${has} missed the rack.`:'Not enough balls reached a cushion on the break.';this.turn=them;this.offer='break';r.cue=true;this.streak=0}
else{this.breaking=false;this.hand=false;if(balls.length||eight){r.keep=true;if(you&&balls.length>1)this.perfect=r.perfect=true;r.line=r.perfect?`Perfect break: ${count(balls.length).toLowerCase()} down, and the table is open.`:eight&&!balls.length?'The 8 goes back on its spot. Shoot again.':`${count(balls.length)} down on the break. The table stays open.`}else{this.turn=them;r.line='Fair break. The table is open.'}}
return stop();
}
const okFirst=!!f.first&&this.legalAt(p,f.first,wasEight),foul=f.scratch?'scratch':!f.first?'miss':!okFirst?'wrong':!f.pots.length&&!f.railed.size?'rail':null;r.foul=foul;this.hand=false;
if(eight){
const good=wasEight&&!foul&&eight.pocket===called;this.winner=good?p:them;this.wins[this.winner]++;r.win=this.winner;this.down.push(8);if(good)this.by[8]=p;
r.line=good?`${has} sank the 8 in the ${POCKETS[called].name} pocket.`:!wasEight?`The 8 went in too early. ${you?'You lose':me+' loses'} the rack.`:foul?`Foul while sinking the 8. ${you?'You lose':me+' loses'} the rack.`:`The 8 dropped in the wrong pocket. ${you?'You lose':me+' loses'} the rack.`;
if(this.wins[this.winner]>this.best/2)this.over=true;return stop();
}
if(foul){give({scratch:'The cue ball went in.',miss:'No ball was hit.',wrong:mine?`Wrong ball first: ${wasEight?'the 8 was next':`${you?'you are':me+' is'} on ${WORD[mine]}`}.`:'The 8 cannot be hit first on an open table.',rail:'No ball reached a cushion after the hit.'}[foul]+` Ball in hand for ${you?this.names[1]:'you'}.`);return stop()}
for(const q of balls)this.by[q.ball]=p;
if(!mine&&balls.length){const g=kind(balls[0].ball);this.group[p]=g;this.group[them]=other(g);this.open=false;r.assigned=g;const n=balls.filter(q=>kind(q.ball)===g).length;r.keep=true;this.streak+=n;r.line=`${has} ${you?'are':'is'} on ${WORD[g]}.`;return stop()}
const own=balls.filter(q=>kind(q.ball)===mine).length;
if(own){r.keep=true;this.streak+=own;r.line=this.left(p).length?`${count(own)} down. ${you?'Keep going':me+' keeps shooting'}.`:you?'Your group is clear. Call a pocket for the 8.':`${me} is on the 8.`}
else{this.turn=them;this.streak=0;const turn=you?this.names[1]+"'s turn.":'Your turn.';r.line=balls.length?`That was ${you?'their':'your'} ball. ${turn}`:turn}
return stop();
}
legalAt(p,ball,wasEight){const g=this.group[p];if(!g)return ball!==8;return wasEight?ball===8:kind(ball)===g}
choose(again){this.offer=null;if(again){const {wins}=this;this.fresh();this.wins=wins;this.starter=this.turn}else{this.breaking=false;this.hand='any'}return this}
legalPots(p=0){const g=this.group[p];return Object.entries(this.by).filter(([b,q])=>q===p&&kind(+b)===g).length}
}
const count=n=>['No ball','One ball','Two balls','Three balls','Four balls','Five balls','Six balls'][n]||n+' balls';
return {Match,SOLIDS,STRIPES,facts,kind}});
def('twists.js',()=>{
const {CRAZY}=$('data.js');
const {random}=$('math.js');
const {POCKETS,HX,HZ,R,free,nearestFree}=$('table.js');
const {STILL,MOVING,FALLING,timeTo}=$('physics.js');
const {facts}=$('rules.js');
const TWISTS=[
{id:'portal',name:'Portal Pair',icon:'◎',rule:'Roll into one ring, come out of the other. Same speed, new direction.'},
{id:'pinball',name:'Pinball Night',icon:'●',rule:'Three rubber posts kick balls away. Each pays +25 once per shot.'},
{id:'ice',name:'Ice Rink',icon:'❄',rule:'Balls glide on the frozen strip. Normal cloth starts again at its edge.'},
{id:'boost',name:'Boost Rail',icon:'»',rule:'The lit cushion kicks hard for the first two touches of each shot.'},
{id:'planet',name:'Tiny Planet',icon:'☽',rule:'A little moon bends the path of moving balls near it for two seconds.'},
{id:'train',name:'Rush Hour',icon:'▤',rule:'A toy train crosses the middle once, right after you shoot.'},
{id:'big',name:'Big Trouble',icon:'⬤',rule:'The cue ball is twice as wide. If its middle crosses a pocket mouth, it counts as a scratch.'},
{id:'shuffle',name:'Pocket Shuffle',icon:'✕',rule:'Two pockets are closed. After every pot, two others close.'},
{id:'gravity',name:'Sideways Gravity',icon:'⇣',rule:'For two and a half seconds after your shot, gravity also pulls along the arrows.'},
{id:'layout',name:'Odd Table',icon:'▚',rule:'Extra cushions stand on the cloth. Balls bounce off every side of them.'},
{id:'sizes',name:'Mixed Sizes',icon:'∘',rule:'Half of the balls are tiny and light. They fly far and drop easily.'}
];
const twist=id=>TWISTS.find(t=>t.id===id);
const PORTAL=.046,POST=.023,ICE_GRIP=.1,TRAIN={half:.034,long:.2,speed:.6,start:.45,end:1.02},PLANET={range:.46,time:2,pull:1.5},GRAVITY={time:2.5,pull:.26},BLOCK_H=.045,SMALL=.64*R;
const OUT=.0006;
class Fx{
constructor(id,data){this.id=id;this.d=data;this.t=0;this.live=false;this.cool=new Float64Array(16);this.trips=new Uint8Array(16);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed=new Uint8Array(16);this.events=[];this.used=false;
this.closed=id==='shuffle'?POCKETS.map((_,i)=>data.closed.includes(i)):null;this.walls=id==='shuffle'?data.closed.map(plug):null}
copy(){const f=new Fx(this.id,this.d);f.t=this.t;f.live=this.live;f.cool.set(this.cool);f.trips.set(this.trips);f.posts=[...this.posts];f.charges=this.charges;f.train=this.train;f.pushed.set(this.pushed);return f}
reset(){this.t=0;this.live=false;this.cool.fill(0);this.trips.fill(0);this.posts=[0,0,0];this.charges=2;this.train=-TRAIN.end;this.pushed.fill(0);this.events=[];this.used=false}
struck(){this.reset();this.live=true;this.used=this.id==='big'||this.id==='shuffle'}
say(type,t,o){this.used=true;this.events.push({type,t,...o})}
free(x,z,r){return this.id==='layout'?this.d.b.every(b=>Math.abs(b.x-x)>b.hx+r+.002||Math.abs(b.z-z)>b.hz+r+.002):this.id==='pinball'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>POST+r+.002):this.id==='portal'?this.d.p.every(p=>Math.hypot(p.x-x,p.z-z)>PORTAL+.004):true}
get trainOn(){return this.id==='train'&&this.live&&this.t>=TRAIN.start&&this.train<TRAIN.end}
busy(){return this.id==='train'&&this.live&&this.train<TRAIN.end}
grip(x,z){if(this.id!=='ice')return 1;const d=this.d;if(Math.abs(x-d.x)>=d.hx||Math.abs(z-d.z)>=d.hz)return 1;this.used=true;return ICE_GRIP}
before(sim,dt){
this.t+=dt;if(!this.live)return;
if(this.id==='gravity'&&this.t<GRAVITY.time){const k=GRAVITY.pull*Math.min(1,(GRAVITY.time-this.t)*3)*dt,x=Math.cos(this.d.a)*k,z=Math.sin(this.d.a)*k;this.used=true;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){sim.vx[i]+=x;sim.vz[i]+=z}}
if(this.id==='planet'&&this.t<PLANET.time){const p=this.d;for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const dx=p.x-sim.x[i],dz=p.z-sim.z[i],q=Math.hypot(dx,dz);if(q>PLANET.range||q<1e-4)continue;this.used=true;const a=PLANET.pull*(1-q/PLANET.range)*Math.min(1,q/.05)*Math.min(1,(PLANET.time-this.t)*4);sim.vx[i]+=dx/q*a*dt;sim.vz[i]+=dz/q*a*dt}}
if(this.trainOn)for(let i=0;i<16;i++)if(sim.state[i]===STILL&&Math.abs(sim.x[i])<TRAIN.half+sim.r[i]&&sim.z[i]-this.train>0&&sim.z[i]-this.train<TRAIN.long/2+sim.r[i]+TRAIN.speed*dt*2){sim.state[i]=MOVING;sim.calm[i]=0}
for(let i=0;i<16;i++)if(this.cool[i]>0)this.cool[i]-=dt;
}
move(t){if(this.trainOn)this.train+=TRAIN.speed*t}
after(sim){
for(let i=0;i<16;i++)if(sim.state[i]===MOVING){const v=Math.hypot(sim.vx[i],sim.vz[i]);if(v>CRAZY.speedCap&&i){sim.vx[i]*=CRAZY.speedCap/v;sim.vz[i]*=CRAZY.speedCap/v}}
if(this.id==='layout')for(let i=0;i<16;i++)if(sim.on(i))for(const b of this.d.b){const r=sim.wall[i],dx=sim.x[i]-b.x,dz=sim.z[i]-b.z,ox=b.hx+r-Math.abs(dx),oz=b.hz+r-Math.abs(dz);if(ox>OUT&&oz>OUT){if(ox<oz)sim.x[i]+=Math.sign(dx||1)*Math.min(ox,.002);else sim.z[i]+=Math.sign(dz||1)*Math.min(oz,.002)}}
if(this.trainOn)for(let i=0;i<16;i++)if(sim.on(i)){const r=sim.wall[i],dz=sim.z[i]-this.train,ox=TRAIN.half+r-Math.abs(sim.x[i]),oz=TRAIN.long/2+r-Math.abs(dz);if(ox>1e-4&&oz>1e-4&&ox<oz&&ox<.02)sim.x[i]+=Math.sign(sim.x[i]||1)*Math.min(ox,.002)}
}
next(sim,i,limit){
const x=sim.x[i],z=sim.z[i],vx=sim.vx[i],vz=sim.vz[i],d=this.d;let best=limit,e=null;
if(this.id==='portal'&&this.cool[i]<=0)for(let k=0;k<2;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,PORTAL);if(t<best){best=t;e={t,what:'portal',k}}}
if(this.id==='pinball')for(let k=0;k<3;k++){const p=d.p[k],t=timeTo(x-p.x,z-p.z,vx,vz,POST+sim.r[i]*.98);if(t<best){best=t;e={t,what:'post',k}}}
if(this.id==='layout')for(const o of d.b){const b=slab(x-o.x,z-o.z,vx,vz,o.hx+sim.wall[i],o.hz+sim.wall[i],best);if(b){best=b.t;e={t:b.t,what:'block',n:b.n}}}
if(this.trainOn){const w=TRAIN.half+sim.wall[i],l=TRAIN.long/2+sim.wall[i],px=x,pz=z-this.train,ux=vx,uz=vz-TRAIN.speed;
if(Math.abs(px)<w&&Math.abs(pz)<l){const ox=w-Math.abs(px),oz=l-Math.abs(pz),n=ox<oz?[Math.sign(px)||1,0]:[0,Math.sign(pz)||1];if(ux*n[0]+uz*n[1]<-1e-6){best=0;e={t:0,what:'train',n}}}
else{let a=0,b=best,n=null;for(const [p,u,h,k] of [[px,ux,w,0],[pz,uz,l,1]]){if(Math.abs(u)<1e-9){if(Math.abs(p)>=h){a=1e9;break}continue}let t0=(-h-p)/u,t1=(h-p)/u;const s=u>0?-1:1;if(t0>t1)[t0,t1]=[t1,t0];if(t0>a){a=t0;n=k?[0,s]:[s,0]}b=Math.min(b,t1)}if(n&&a<b&&a<best){best=a;e={t:a,what:'train',n}}}}
if(this.id==='big'&&i===0&&sim.r[0]>R*1.5)for(let k=0;k<6;k++){const p=POCKETS[k],s=(x-p.mx)*p.ax+(z-p.mz)*p.az,u=vx*p.ax+vz*p.az;if(u<=0||s>.02)continue;const t=Math.max(0,-s/u),side=Math.abs(-(x+vx*t-p.mx)*p.az+(z+vz*t-p.mz)*p.ax);if(t<best&&side<p.mouth/2){best=t;e={t,what:'mouth',k}}}
return e;
}
hit(sim,i,e,now){
if(e.what==='portal'){
const from=this.d.p[e.k],to=this.d.p[1-e.k],a=this.d.turn*(e.k?-1:1),c=Math.cos(a),s=Math.sin(a),vx=sim.vx[i],vz=sim.vz[i],wx=sim.wx[i],wz=sim.wz[i];
for(let j=0;j<16;j++)if(j!==i&&sim.on(j)&&Math.hypot(sim.x[j]-to.x,sim.z[j]-to.z)<2*Math.sqrt(sim.r[i]*sim.r[j])+.002){this.cool[i]=.12;this.say('blocked',now,{ball:i,k:e.k});return}
sim.x[i]=to.x;sim.z[i]=to.z;sim.vx[i]=vx*c-vz*s;sim.vz[i]=vx*s+vz*c;sim.wx[i]=wx*c-wz*s;sim.wz[i]=wx*s+wz*c;this.cool[i]=.4;this.trips[i]++;sim.jumped=true;sim.note('portal',now,i,e.k,Math.hypot(vx,vz));this.say('portal',now,{ball:i,k:e.k,from,to});
}else if(e.what==='post'){
const p=this.d.p[e.k],dx=sim.x[i]-p.x,dz=sim.z[i]-p.z,l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,vn=sim.vx[i]*nx+sim.vz[i]*nz,out=Math.min(CRAZY.speedCap*.8,Math.max(-vn*1.15,1.5));
sim.vx[i]+=nx*(out-vn);sim.vz[i]+=nz*(out-vn);const first=!this.posts[e.k];this.posts[e.k]++;sim.note('post',now,i,e.k,out);this.say('post',now,{ball:i,k:e.k,first});
}else if(e.what==='train'){
const [nx,nz]=e.n,un=sim.vx[i]*nx+(sim.vz[i]-TRAIN.speed)*nz,out=Math.max(.25,-un*.75);sim.vx[i]+=nx*(out-un);sim.vz[i]+=nz*(out-un);if(!this.pushed[i])this.say('train',now,{ball:i});this.pushed[i]=1;sim.note('train',now,i,0,out);
}else if(e.what==='block'){const [nx,nz]=e.n,vn=sim.vx[i]*nx+sim.vz[i]*nz,out=Math.max(.03,-vn*.78);sim.vx[i]+=nx*(out-vn);sim.vz[i]+=nz*(out-vn);sim.note('block',now,i,0,-vn);this.say('block',now,{ball:i,x:sim.x[i],z:sim.z[i]});
}else if(e.what==='mouth'){sim.state[i]=FALLING;sim.hole[i]=e.k;sim.vy[i]=0;sim.note('pot',now,i,e.k,Math.hypot(sim.vx[i],sim.vz[i]))}
}
wall(sim,i,w,now){
if(this.id!=='boost'||w.jaw>=0||w.rail!==this.d.rail||this.charges<=0)return null;this.charges--;this.say('boost',now,{ball:i,left:this.charges,x:sim.x[i],z:sim.z[i]});return (e,v)=>Math.min(CRAZY.speedCap/Math.max(v,.01),Math.max(e*1.75,1.6/Math.max(v,.2)));
}
}
function slab(px,pz,ux,uz,w,l,best){
if(Math.abs(px)<w&&Math.abs(pz)<l){const ox=w-Math.abs(px),oz=l-Math.abs(pz),n=ox<oz?[Math.sign(px)||1,0]:[0,Math.sign(pz)||1];return ux*n[0]+uz*n[1]<-1e-6?{t:0,n}:null}
let a=0,b=best,n=null;for(const [p,u,h,k] of [[px,ux,w,0],[pz,uz,l,1]]){if(Math.abs(u)<1e-9){if(Math.abs(p)>=h)return null;continue}let t0=(-h-p)/u,t1=(h-p)/u;const s=u>0?-1:1;if(t0>t1)[t0,t1]=[t1,t0];if(t0>a||t0>=-1e-9&&!n){a=Math.max(0,t0);n=k?[0,s]:[s,0]}b=Math.min(b,t1)}
return n&&a<b&&a<best?{t:a,n}:null;
}
function plug(k){
const p=POCKETS[k],m=p.mouth/2+.004,back=p.side?.004:.012;return {ax:p.mx+p.az*m+p.ax*back,az:p.mz-p.ax*m+p.az*back,tx:-p.az,tz:p.ax,nx:-p.ax,nz:-p.az,len:m*2,rail:-1,jaw:-1,plug:k};
}
function spots(sim,rnd,n,{apart=.35,edge=.13,clear=.02}={}){
const out=[];for(let tries=0;tries<4000&&out.length<n;tries++){
const loose=tries>1500?.5:1,x=rnd.range(-HX+edge,HX-edge),z=rnd.range(-HZ+edge,HZ-edge);if(out.some(o=>Math.hypot(o.x-x,o.z-z)<apart*loose))continue;if(POCKETS.some(p=>Math.hypot(p.mx-x,p.mz-z)<.2*loose))continue;
let ok=true;for(let i=0;i<16&&ok;i++)if(sim.on(i)&&Math.hypot(sim.x[i]-x,sim.z[i]-z)<R*2+clear)ok=false;if(ok)out.push({x,z});
}
while(out.length<n)out.push({x:(out.length-1)*.4,z:.3});return out;
}
function setTwist(sim,id,seed,opt={}){
clearTwist(sim);const d=twistData(sim,id,seed,opt);sim.fx=new Fx(id,d);
if(id==='big'){const big=2*R,ok=free(sim,sim.x[0],sim.z[0],{r:big});if(sim.on(0)){sim.size(0,big);if(!ok){const [x,z]=nearestFree(sim,sim.x[0],sim.z[0],{r:big});sim.put(0,x,z);sim.y[0]=big}}else sim.size(0,big)}
if(id==='sizes')shrink(sim,d);return sim.fx;
}
function shrink(sim,d){for(const i of d.small)sim.size(i,SMALL)}
function twistData(sim,id,seed,opt={}){
const rnd=random(seed);let d={};
if(id==='portal'){const p=spots(sim,rnd,2,{apart:.7});d={p,turn:(rnd()<.5?-1:1)*rnd.pick([60,90,120])*Math.PI/180}}
else if(id==='pinball')d={p:spots(sim,rnd,3,{apart:.38,edge:.16,clear:.03})};
else if(id==='ice')d=rnd()<.5?{x:rnd.range(-.3,.35),z:0,hx:.2,hz:HZ}:{x:0,z:rnd.range(-.2,.2),hx:HX*.86,hz:.15};
else if(id==='boost')d={rail:rnd.int(6)};
else if(id==='planet')d=spots(sim,rnd,1,{edge:.3,clear:-.02})[0];
else if(id==='shuffle')d={closed:closePair(rnd,opt.avoid)};
else if(id==='gravity')d={a:rnd.pick([0,1,2,3,4,5,6,7])*Math.PI/4};
else if(id==='sizes')d={small:rnd.shuffle([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]).slice(0,8)};
else if(id==='layout')d={b:layout(sim,rnd)};
return d;
}
function closePair(rnd,avoid=[]){const pairs=[[0,3],[2,5],[1,4],[0,1],[2,1],[3,4],[5,4],[0,5],[2,3]].filter(p=>p.join()!==avoid.join());return rnd.pick(pairs)}
function layout(sim,rnd){
const T=[[[0,-.4,.02,.17],[0,.4,.02,.17]],[[-.42,-.34,.02,.2],[.42,.34,.02,.2]],[[0,0,.2,.03]],[[-.5,0,.02,.16],[.5,0,.02,.16]],[[-.36,.22,.16,.02],[.36,-.22,.16,.02]],[[0,0,.05,.05],[-.62,.3,.05,.05],[.62,-.3,.05,.05]]];
for(let n=0;n<400;n++){const k=n<200?1:n<300?.7:.45,f=rnd()<.5?1:-1,ox=rnd.range(-.3,.3),oz=rnd.range(-.06,.06),b=rnd.pick(T).map(([x,z,hx,hz])=>({x:x+ox,z:z*f+oz,hx:Math.max(.02,hx*k),hz:Math.max(.02,hz*k)}));if(b.every(q=>Math.abs(q.x)+q.hx<HX-.17&&Math.abs(q.z)+q.hz<HZ-.07&&sim.x.every((x,i)=>!sim.on(i)||Math.abs(x-q.x)>q.hx+R*1.25||Math.abs(sim.z[i]-q.z)>q.hz+R*1.25)))return b}
return spots(sim,rnd,1,{edge:.2,clear:.04}).map(p=>({...p,hx:.02,hz:.02}));
}
function clearTwist(sim){
sim.fx=null;const grow=[];for(let i=1;i<16;i++)if(sim.r[i]!==R){sim.size(i,R);if(sim.on(i)){sim.y[i]=R;grow.push(i)}}
for(const i of grow)if(!POCKETS.some(p=>Math.hypot(sim.x[i]-p.x,sim.z[i]-p.z)<.16)){const w=sim.wall[i];sim.x[i]=Math.max(w-HX,Math.min(HX-w,sim.x[i]));sim.z[i]=Math.max(w-HZ,Math.min(HZ-w,sim.z[i]))}
for(const i of grow)if(sim.x.some((x,j)=>j!==i&&sim.on(j)&&Math.hypot(x-sim.x[i],sim.z[j]-sim.z[i])<2*R)){const x=sim.x[i],z=sim.z[i];sim.take(i);sim.put(i,...nearestFree(sim,x,z,{r:R}))}
if(sim.r[0]!==R){sim.size(0,R);if(sim.on(0))sim.y[0]=R}}
const EXTRAS={gold:{name:'Golden ball',points:200},double:{name:'Double shot',points:0},dark:{name:'Lights out',points:60},rush:{name:'Hurry up',points:100,time:12}};
class CrazyRun{
constructor(o={}){Object.assign(this,{id:'c'+Date.now().toString(36),seed:1,shot:0,score:0,twist:null,twistSeed:0,until:0,offer:null,last:null,bag:[],down:[],over:false,cleared:false,hand:true,best:0,combo:0,pots:0,seen:[]},o);if(!o.bag)this.ask()}
get left(){return CRAZY.shots-this.shot}
draw(){                                                               // a shuffled bag: everything comes once before anything repeats
if(!this.bag.length){const rnd=random((this.seed^(this.shot+1)*7919)>>>0);this.bag=rnd.shuffle(TWISTS.map(t=>t.id));if(this.bag[this.bag.length-1]===this.last)this.bag.unshift(this.bag.pop())}
return this.bag.pop();
}
ask(){const a=this.draw();let b=this.draw();if(b===a)b=this.draw();if(a===this.twist){this.bag.unshift(a);this.offer=[b,this.draw()]}else if(b===this.twist){this.bag.unshift(b);this.offer=[a,this.draw()]}else this.offer=[a,b];if(this.offer[0]===this.offer[1])this.offer[1]=TWISTS.map(t=>t.id).find(t=>!this.offer.includes(t))}
seedFor(id){return (this.seed*31+this.shot*977+TWISTS.findIndex(t=>t.id===id)*131)>>>0}
choose(id){this.twist=this.last=id;if(!this.seen.includes(id))this.seen.push(id);this.twistSeed=this.seedFor(id);this.until=this.shot+CRAZY.every;this.offer=null}
judge(log,fx,extra=null,inTime=true){
const f=facts(log),lines=[];let mult=0,got=0;for(const q of f.pots){mult=Math.min(CRAZY.mostCombo,mult+1);let v=CRAZY.ball*mult;lines.push({text:`Ball ${q.ball}`+(mult>1?` ×${mult}`:''),points:v});if(q.rails.length){v+=CRAZY.bank;lines.push({text:'Bank',points:CRAZY.bank})}got+=v;this.down.push(q.ball)}
for(const n of fx?fx.posts:[])if(n){got+=CRAZY.post;lines.push({text:'Post',points:CRAZY.post})}
if(extra&&f.pots.length&&!f.scratch){const v=extra.id==='gold'?(f.pots.some(q=>q.ball===extra.ball)?extra.points:0):extra.id==='double'?got:extra.id==='dark'?extra.points*f.pots.length:inTime?extra.points:0;if(v){got+=v;lines.push({text:extra.name,points:v})}}
this.shot++;this.combo=f.pots.length;this.pots+=f.pots.length;this.score+=got;this.hand=false;
if(f.scratch){const lose=Math.min(this.score,CRAZY.scratch);this.score-=lose;lines.push({text:'Scratch',points:-lose});this.hand=true}
this.cleared=this.down.length>=15;if(this.cleared&&this.left>0){const v=this.left*CRAZY.shotLeft;this.score+=v;lines.push({text:`${this.left} ${this.left===1?'shot':'shots'} left`,points:v})}
this.over=this.cleared||this.left<=0;if(!this.over&&this.shot>=this.until)this.ask();
return {facts:f,lines,got,scratch:f.scratch,line:f.pots.length?`${f.pots.length===1?'One ball':f.pots.length+' balls'}${f.pots.length>1?`, combo ×${Math.min(5,f.pots.length)}`:''}. +${got}`:f.scratch?'Scratch. Ball in hand.':got?`+${got}`:'Nothing dropped.'};
}
get extra(){
if(this.shot<1||this.over||this.offer)return null;const rnd=random((this.seed*17+this.shot*6151)>>>0);if(rnd()>.42)return null;const left=Array.from({length:15},(_,i)=>i+1).filter(i=>!this.down.includes(i)),id=rnd.pick(['gold','double','dark','rush']);return {id,ball:rnd.pick(left),...EXTRAS[id]};
}
save(){return JSON.parse(JSON.stringify(this))}
}
return {BLOCK_H,CrazyRun,EXTRAS,Fx,GRAVITY,ICE_GRIP,PLANET,PORTAL,POST,SMALL,TRAIN,TWISTS,clearTwist,closePair,plug,setTwist,shrink,twist,twistData}});
def('stored.js',()=>{
const {MODES,RIVALS,CRAZY}=$('data.js');
const {HX,HZ,R,POCKETS}=$('table.js');
const {TWISTS,SMALL}=$('twists.js');
const {reach}=$('physics.js');
const clone=v=>JSON.parse(JSON.stringify(v)),is=v=>!!v&&typeof v==='object'&&!Array.isArray(v),num=(...l)=>l.every(v=>typeof v==='number'&&Number.isFinite(v)),whole=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi,yes=(...l)=>l.every(v=>typeof v==='boolean'),
list=(l,most,ok)=>Array.isArray(l)&&l.length<=most&&l.every(ok),once=l=>new Set(l).size===l.length,pair=(l,ok)=>list(l,2,ok)&&l.length===2,text=(v,most)=>typeof v==='string'&&v.length<=most,ids=l=>list(l,15,b=>whole(b,1,15))&&once(l),kind=id=>TWISTS.some(t=>t.id===id);
const lies=(x,z,r=R)=>Math.abs(x)<=HX-reach(r)*.93&&Math.abs(z)<=HZ-reach(r)*.93||POCKETS.some(p=>Math.hypot(x-p.x,z-p.z)<.16),ball=(b,small=[])=>is(b)&&whole(b.id,0,15)&&num(b.x,b.z)&&lies(b.x,b.z,small.includes(b.id)?SMALL:R)&&(b.q===undefined||list(b.q,4,v=>num(v))&&b.q.length===4&&Math.abs(Math.hypot(...b.q)-1)<.01),balls=(l,small)=>list(l,16,b=>ball(b,small))&&once(l.map(b=>b.id));
const fits=(l,down,hand)=>l.every(b=>!down.includes(b.id))&&(!!hand||l.some(b=>b.id===0));
const match=m=>is(m)&&text(m.id,40)&&RIVALS.some(r=>r.id===m.rival)&&[1,3].includes(m.best)&&num(m.seed,m.winner)&&whole(m.rack,0,99)&&whole(m.shots,0,1e5)&&whole(m.streak,0,99)&&[0,1].includes(m.turn)&&[0,1].includes(m.starter)&&pair(m.names,t=>text(t,24))&&pair(m.wins,v=>whole(v,0,9))&&pair(m.scratches,v=>whole(v,0,1e5))
&&yes(m.breaking,m.open)&&m.over===false&&pair(m.group,g=>g===null||g==='solid'||g==='stripe')&&['kitchen','any',false].includes(m.hand)&&(m.offer===null||m.offer==='break')&&ids(m.down)&&is(m.by)&&Object.values(m.by).every(v=>v===0||v===1)&&text(m.line,200);
const run=r=>is(r)&&text(r.id,40)&&num(r.seed,r.score,r.twistSeed,r.best,r.combo,r.pots)&&whole(r.shot,0,CRAZY.shots)&&whole(r.until,0,99)&&(r.twist===null||kind(r.twist))&&(r.last===null||kind(r.last))&&(r.offer===null?r.over||r.twist!==null:pair(r.offer,kind)&&once(r.offer))&&list(r.bag,TWISTS.length,kind)&&list(r.seen,TWISTS.length,kind)&&ids(r.down)&&yes(r.over,r.cleared,r.hand);
const spot=p=>is(p)&&num(p.x,p.z),THINGS={portal:d=>pair(d.p,spot)&&num(d.turn),pinball:d=>list(d.p,3,spot)&&d.p.length===3,ice:d=>num(d.x,d.z,d.hx,d.hz),boost:d=>whole(d.rail,0,5),planet:spot,train:()=>true,big:()=>true,shuffle:d=>pair(d.closed,k=>whole(k,0,5)),gravity:d=>num(d.a),sizes:d=>ids(d.small),layout:d=>list(d.b,3,b=>spot(b)&&num(b.hx,b.hz)&&b.hx>0&&b.hz>0&&b.hx<=.4&&b.hz<=.4)&&d.b.length>0},things=(f,id)=>is(f)&&f.id===id&&is(f.d)&&THINGS[id](f.d);
function openGame(o){
if(!is(o))return null;const few=o.mode==='crazy'&&is(o.fx)&&o.fx.id==='sizes'&&is(o.fx.d)&&Array.isArray(o.fx.d.small)?o.fx.d.small:[];if(!balls(o.balls,few))return null;   // tiny balls come closer to a cushion
if(o.mode==='normal'||o.mode==='china'){const m=o.match,mode=o.mode;if(!match(m))return null;if(m.next===true)return clone({mode,match:m,balls:[]});return m.next===undefined&&m.winner<0&&o.balls.length&&fits(o.balls,m.down,m.hand)?clone({mode,match:m,balls:o.balls}):null}
if(o.mode==='crazy'){const r=o.run;return run(r)&&fits(o.balls,r.down,r.hand)&&o.balls.length&&(r.offer||r.over||things(o.fx,r.twist))?clone({mode:'crazy',run:r,balls:o.balls,fx:r.offer||r.over?null:o.fx}):null}
return null;
}
function lastMode(o){
if(!is(o)||o.mode!=='breaks'&&!MODES.some(m=>m.id===o.mode&&!m.locked))return null;const l={mode:o.mode};if(o.mode==='normal'||o.mode==='china'){if(RIVALS.some(r=>r.id===o.rival))l.rival=o.rival;if([1,3].includes(o.best))l.best=o.best}return l;
}
function layout(o){
if(!is(o)||!Array.isArray(o.balls))return null;const seen=new Set(),l=o.balls.filter(b=>ball(b,[])&&!seen.has(b.id)&&seen.add(b.id)).map(b=>({id:b.id,x:b.x,z:b.z})),t=o.target;return {balls:l,target:is(t)&&num(t.x,t.z,t.r)&&Math.abs(t.x)<=HX&&Math.abs(t.z)<=HZ&&t.r>=.05&&t.r<=.3?{x:t.x,z:t.z,r:t.r}:null};
}
return {lastMode,layout,openGame}});
def('save.js',()=>{
const {START,ITEMS,PAY,CHALLENGES,KINDS,QUALITY}=$('data.js');
const {blankMore,repairMore}=$('more.js');
const {random,hash,clamp}=$('math.js');
const {openGame,lastMode,layout}=$('stored.js');
const KEY='pool24z.save.1',BACKUP=KEY+'.backup',BEFORE=KEY+'.before-chaos',VERSION=1;   // BEFORE: the save as it was before the Massive Chaos Update, written once
const clone=v=>JSON.parse(JSON.stringify(v)),is=v=>v&&typeof v==='object'&&!Array.isArray(v);
const blank=()=>({
v:VERSION,n:0,coins:START.coins,earned:0,
settings:{quality:'auto',music:.55,effects:.85,ambience:.6,muted:false,captions:true,shake:true,flashes:true,motion:true,guide:'full',aim:'drag',numbers:false,fast:false,camera:'cue',board:'classic'},
owned:Object.fromEntries(Object.keys(KINDS).map(k=>[k,ITEMS[k].filter(i=>i.price===0).map(i=>i.id)])),gear:Object.fromEntries(Object.entries(KINDS).map(([k,g])=>[g,START[g]||ITEMS[k][0].id])),
sets:[{name:'Loadout 1',gear:null},{name:'Loadout 2',gear:null},{name:'Loadout 3',gear:null}],pin:null,paid:[],
lessons:[0,0,0,0,0,0,0,0],lessonsPaid:false,secrets:{},hints:{},daily:{day:'',list:[]},best:{crazy:0,china:0,run:0,combo:0},
stats:{racks:0,wins:0,won:{rookie:0,regular:0,expert:0},crazy:0,china:0,pots:0},last:null,resume:null,layouts:[null,null,null],china:{hit:false,scenes:[]},welcomed:false,more:blankMore()
});
const CHOICES={quality:['auto',...Object.keys(QUALITY)],guide:['full','short','off'],aim:['drag','click'],camera:['cue','wide','top'],board:['classic','midnight']};
const item=(kind,id)=>Array.isArray(ITEMS[kind])?ITEMS[kind].find(i=>i.id===id):undefined;
function repair(raw){
const o=blank();if(!is(raw)||raw.v!==VERSION)return null;const num=(v,d,lo=0,hi=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,lo,hi):d;
o.n=num(raw.n,0);o.coins=Math.floor(num(raw.coins,o.coins));o.earned=Math.floor(num(raw.earned,0));
if(is(raw.settings))for(const k in o.settings){const v=raw.settings[k];if(typeof o.settings[k]==='number')o.settings[k]=num(v,o.settings[k],0,1);else if(CHOICES[k]?CHOICES[k].includes(v):typeof v==='boolean')o.settings[k]=v}
for(const k in o.owned)if(is(raw.owned)&&Array.isArray(raw.owned[k]))for(const id of raw.owned[k])if(item(k,id)&&!o.owned[k].includes(id))o.owned[k].push(id);
for(const k in KINDS){const g=KINDS[k];if(is(raw.gear)&&o.owned[k].includes(raw.gear[g]))o.gear[g]=raw.gear[g]}
if(Array.isArray(raw.sets))raw.sets.slice(0,3).forEach((s,i)=>{if(!is(s))return;if(typeof s.name==='string'&&s.name.trim())o.sets[i].name=s.name.slice(0,18);if(!is(s.gear))return;const g=Object.fromEntries(Object.entries(KINDS).map(([k,n])=>[n,s.gear[n]===undefined?ITEMS[k][0].id:s.gear[n]]));if(Object.keys(KINDS).every(k=>o.owned[k].includes(g[KINDS[k]])))o.sets[i].gear=g});   // a loadout from before the update has no table or lights yet
if(typeof raw.pin==='string'&&item(...raw.pin.split(':')))o.pin=raw.pin;if(Array.isArray(raw.paid))o.paid=raw.paid.filter(p=>typeof p==='string').slice(-300);
if(Array.isArray(raw.lessons))o.lessons=o.lessons.map((_,i)=>num(raw.lessons[i],0,0,9));o.lessonsPaid=raw.lessonsPaid===true;
for(let i=1;i<=30;i++){if(is(raw.secrets)&&raw.secrets[i])o.secrets[i]=num(raw.secrets[i],1,1,9e15);if(is(raw.hints)&&raw.hints[i])o.hints[i]=num(raw.hints[i],1,1,2)}
if(is(raw.daily)&&typeof raw.daily.day==='string'&&Array.isArray(raw.daily.list))o.daily={day:raw.daily.day,list:raw.daily.list.filter(c=>is(c)&&CHALLENGES.some(q=>q.id===c.id)).slice(0,3).map(c=>({id:c.id,have:num(c.have,0),got:c.got===true,seen:Array.isArray(c.seen)?c.seen.filter(s=>typeof s==='string').slice(0,20):[]}))};
for(const k in o.best)o.best[k]=Math.floor(num(raw.best&&raw.best[k],0));if(is(raw.stats)){for(const k of ['racks','wins','crazy','china','pots'])o.stats[k]=num(raw.stats[k],0);if(is(raw.stats.won))for(const k in o.stats.won)o.stats.won[k]=num(raw.stats.won[k],0)}
o.last=lastMode(raw.last);o.resume=openGame(raw.resume);if(Array.isArray(raw.layouts))o.layouts=[0,1,2].map(i=>layout(raw.layouts[i]));
if(is(raw.china)){o.china.hit=raw.china.hit===true;if(Array.isArray(raw.china.scenes))o.china.scenes=raw.china.scenes.filter(s=>typeof s==='string').slice(-8)}o.welcomed=raw.welcomed===true;o.more=repairMore(raw.more,raw.settings);if(!is(raw.more))o.more.welcome=o.welcomed;
return o;
}
class Save{
constructor(storage,{now=()=>Date.now(),day=null}={}){this.storage=storage;this.now=now;this.day=day||(()=>{const d=new Date(this.now());return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});this.works=true;this.newer=false;this.onchange=null;this.load()}
read(key){try{const t=this.storage.getItem(key);return t?JSON.parse(t):null}catch{return null}}
load(){
this.from='new';let d=null;
try{if(!this.storage)throw 0;const t=KEY+'.test';this.storage.setItem(t,'1');this.storage.removeItem(t)}catch{this.works=false}
if(this.works){const raw=this.read(KEY);if(is(raw)&&raw.v>VERSION){this.newer=true;this.works=false}else{d=repair(raw);if(d&&!is(raw.more)){this.old=true;try{if(!this.storage.getItem(BEFORE))this.storage.setItem(BEFORE,JSON.stringify(raw))}catch{}}if(d)this.from='save';else{d=repair(this.read(BACKUP));if(d)this.from='backup'}}}
this.data=d||blank();this.today();return this;
}
write(){
this.data.n++;if(this.works)try{const old=this.storage.getItem(KEY);if(old&&repair(this.read(KEY)))this.storage.setItem(BACKUP,old);this.storage.setItem(KEY,JSON.stringify(this.data))}catch{this.works=false;this.onblocked&&this.onblocked()}
this.onchange&&this.onchange(this.data);return this;
}
refresh(){const d=this.works&&repair(this.read(KEY));if(d&&d.n>this.data.n){this.data=d;this.onchange&&this.onchange(d);return true}return false}
set(k,v){this.data.settings[k]=v;return this.write()}
owns(kind,id){return this.data.owned[kind].includes(id)}
pay(id,lines){const total=lines.reduce((s,l)=>s+l.coins,0);if(this.data.paid.includes(id))return {paid:false,total:0,lines};this.data.paid.push(id);if(this.data.paid.length>300)this.data.paid.splice(0,this.data.paid.length-300);this.data.coins+=total;this.data.earned+=total;this.write();return {paid:true,total,lines}}
buy(kind,id){const it=item(kind,id);if(!it)return 'unknown';if(this.owns(kind,id))return 'owned';if(it.price===undefined)return 'earned';if(this.data.coins<it.price)return 'poor';this.data.coins-=it.price;this.data.owned[kind].push(id);if(this.data.pin===kind+':'+id)this.data.pin=null;this.write();return 'ok'}
give(kind,id){if(this.owns(kind,id))return false;this.data.owned[kind].push(id);this.write();return true}
equip(kind,id){if(!this.owns(kind,id))return false;this.data.gear[KINDS[kind]]=id;this.write();return true}
storeSet(i,name){const s=this.data.sets[i];s.gear=clone(this.data.gear);if(name)s.name=name.slice(0,18);this.write()}
wearSet(i){const s=this.data.sets[i];if(!s.gear)return false;this.data.gear=clone(s.gear);this.write();return true}
take(kind,id){if(this.data.gear[KINDS[kind]]!==id)return false;const n=ITEMS[kind][0].id;this.data.gear[KINDS[kind]]=this.owns(kind,n)?n:id;this.write();return true}
gift(id,coins){if(this.data.paid.includes(id))return 0;this.data.coins+=coins;this.data.earned+=id==='welcome'?0:coins;if(id.startsWith('day'))this.data.paid=this.data.paid.filter(p=>!p.startsWith('day'));this.data.paid.push(id);this.write();return coins}
login(){const day=this.day(),l=this.data.more.login;if(l.day===day)return 0;if(l.day&&l.day>day)return 0;l.day=day;l.n++;this.data.coins+=PAY.login;this.data.earned+=PAY.login;this.write();return PAY.login}
get found(){return Object.keys(this.data.secrets).length}
secret(id){if(this.data.secrets[id])return null;this.data.secrets[id]=this.now();this.data.coins+=PAY.secret;this.data.earned+=PAY.secret;const n=this.found;if(n===30&&!this.owns('cues','afterhours'))this.data.owned.cues.push('afterhours');this.write();return {n,mark:n===10||n===20||n===30?n:0,coins:PAY.secret}}
today(){const day=this.day(),d=this.data.daily;if(d.day===day&&d.list.length===3)return d.list;const rnd=random(hash('pool24z '+day));this.data.daily={day,list:[50,75,100].map(c=>({id:rnd.pick(CHALLENGES.filter(q=>q.coins===c)).id,have:0,got:false,seen:[]}))};return this.data.daily.list}
track(on,amount=1,key=''){
let changed=false;const done=[];for(const c of this.today()){const q=CHALLENGES.find(x=>x.id===c.id);if(q.on!==on||c.have>=q.goal)continue;if(q.distinct){if(c.seen.includes(key))continue;c.seen.push(key);c.have=c.seen.length}else if(q.best)c.have=Math.max(c.have,amount);else c.have+=amount;c.have=Math.min(c.have,q.goal);changed=true;if(c.have>=q.goal)done.push(q)}
if(changed)this.write();return done;
}
collect(id){const c=this.today().find(x=>x.id===id),q=CHALLENGES.find(x=>x.id===id);if(!c||c.got||c.have<q.goal)return 0;c.got=true;this.data.coins+=q.coins;this.data.earned+=q.coins;this.write();return q.coins}
export(data=this.data){const t=btoa(unescape(encodeURIComponent(JSON.stringify(data))));return 'POOL24Z-1-'+hash(t).toString(36)+'-'+t}
before(){const d=this.works?this.read(BEFORE):null;return is(d)?this.export(d):''}
inspect(text){const m=/^POOL24Z-1-([0-9a-z]+)-([A-Za-z0-9+/=]+)$/.exec(String(text).replace(/\s+/g,''));if(!m||hash(m[2]).toString(36)!==m[1])return null;try{return repair(JSON.parse(decodeURIComponent(escape(atob(m[2])))))}catch{return null}}
import(text){const d=this.inspect(text);if(!d)return false;d.n=Math.max(d.n,this.data.n);this.data=d;this.today();this.write();return true}
}
const payNormal=({balls=0,won,shots=99,perfect=false},p=PAY.normal)=>{const l=[];if(won)l.push({text:'You won',coins:p.win});else if(shots<p.quick)l.push({text:`Lost after ${shots} shot${shots===1?'':'s'}: no pay`,coins:0});else l.push({text:'Rack finished',coins:p.loss});if(perfect)l.push({text:'Perfect break',coins:p.perfect});return l};
const payCrazy=({points,cleared,shots=99})=>{const p=PAY.crazy,won=cleared||points>=p.goal;return [won?{text:cleared?'Table cleared':`More than ${p.goal.toLocaleString('en-US')} points`,coins:p.win}:{text:points?'Run finished':'No points, no pay',coins:points?p.loss:0}]};
const payBreaks=({hits,skill})=>{const p=PAY.breaks;if(!hits)return [{text:'No break hit the rack',coins:0}];const l=[{text:'Three breaks finished',coins:p.run},{text:hits===1?'1 good break':hits+' good breaks',coins:hits*p.breakHit}],b=Math.min(p.most,Math.floor(skill/p.pointsPerCoin));if(b)l.push({text:skill.toLocaleString('en-US')+' skill points',coins:b});return l};
return {BACKUP,BEFORE,KEY,Save,VERSION,blank,item,payBreaks,payCrazy,payNormal,repair}});
def('sound.js',()=>{
const {clamp,mix,random}=$('math.js');
const note=n=>440*2**((n-69)/12);
const TUNES={
bay:{bpm:82,swing:.62,chords:[[50,57,60,65,69],[55,59,65,69,74],[48,55,59,64,71],[57,61,67,70,76]],scale:[62,64,65,67,69,71,72,74,77],keys:'rhodes',lead:'vibes',drums:'brush'},
garage:{bpm:90,swing:.56,chords:[[52,59,62,67,71],[52,59,62,66,69],[45,52,60,64,67],[47,54,57,62,66]],scale:[64,67,69,71,74,76,79],keys:'organ',lead:'pluck',drums:'break'},
train:{bpm:74,swing:.5,chords:[[45,52,55,60,64],[45,52,55,60,62],[41,48,57,60,64],[43,50,55,59,62]],scale:[69,72,74,76,79,81],keys:'pad',lead:'pluck',drums:'dub'},
hangar:{bpm:86,swing:.5,chords:[[42,54,57,61,64],[38,50,57,61,66],[45,52,57,61,64],[40,52,56,59,66]],scale:[66,69,71,73,76,78],keys:'pad',lead:'soft',drums:'drive'},
shanghai:{bpm:94,swing:.58,chords:[[41,53,56,60,63,67],[46,53,56,60,62],[39,51,55,58,62,65],[44,51,56,60,63]],scale:[65,67,68,70,72,75,77],keys:'rhodes',lead:'soft',drums:'house'},
reef:{bpm:60,swing:.5,chords:[[41,53,57,60,64,71],[43,55,59,62,66],[45,52,57,60,64],[40,52,59,62,67]],scale:[69,71,72,76,79,81,83],keys:'pad',lead:'vibes',drums:''},
lunar:{bpm:70,swing:.54,chords:[[48,55,59,64,66],[50,57,60,64,69],[45,52,59,62,66],[43,55,59,62,64]],scale:[71,74,76,78,79,83],keys:'rhodes',lead:'soft',drums:'dub'},
show:{bpm:148,swing:.5,chords:[[38,50,53,57],[38,50,53,58],[36,48,52,55],[41,53,57,60]],scale:[62,65,67,69,72,74],keys:'stab',lead:'',drums:'rush'}
};
const MENU=new Set(['move','click','back','no','coin','cash','buy','tap']);
class Sound{
constructor(settings,more){this.s=settings;this.a=more;this.way=null;this.ctx=null;this.ear=[1,0];this.voices=0;this.last=new Map();this.tune=null;this.room=null;this.oncaption=null;this.rnd=random(24);this.asleep=false}
unlock(){
if(!this.opened){this.opened=true;setTimeout(()=>this.onunlock&&this.onunlock(),0)}if(this.ctx){if(this.ctx.state==='suspended'&&!this.asleep)this.ctx.resume().catch(()=>{});return}
const A=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!A)return;
try{
const c=this.ctx=new A({latencyHint:'interactive'}),bus=(to)=>{const g=c.createGain();g.connect(to);return g};
const press=c.createDynamicsCompressor();press.threshold.value=-12;press.ratio.value=5;press.release.value=.18;
const half=c.createGain(),end=c.createWaveShaper(),round=new Float32Array(1025);half.gain.value=.5;for(let i=0;i<1025;i++){const v=(i/512-1)*2,a=Math.abs(v);round[i]=Math.sign(v)*(a<.72?a:.72+.25*Math.tanh((a-.72)/.25))}end.curve=round;press.connect(half);half.connect(end);end.connect(c.destination);this.end=end;this.all=bus(press);this.fx=bus(this.all);this.mu=bus(this.all);this.am=bus(this.all);this.balls=bus(this.all);this.cue=bus(this.all);this.menu=bus(this.all);
const n=c.sampleRate*2,b=this.noise=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=this.rnd()*2-1;
const l=Math.round(c.sampleRate*1.3),ir=c.createBuffer(2,l,c.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<l;i++)q[i]=(this.rnd()*2-1)*(1-i/l)**3.4*(i<200?i/200:1)}this.hall=c.createConvolver();this.hall.buffer=ir;const wet=c.createGain();wet.gain.value=.16;this.hall.connect(wet);wet.connect(this.all);
const r=this.rollSrc=c.createBufferSource();r.buffer=b;r.loop=true;this.rollF=c.createBiquadFilter();this.rollF.type='bandpass';this.rollF.frequency.value=340;this.rollF.Q.value=.8;this.rollG=c.createGain();this.rollG.gain.value=0;r.connect(this.rollF);this.rollF.connect(this.rollG);this.rollG.connect(this.balls);r.start();
this.levels();if(this.wantTune)this.music(this.wantTune);if(this.room)this.ambience(this.room);
}catch{this.ctx=null}
}
levels(){if(!this.ctx)return;const a=this.a(),t=this.ctx.currentTime,set=(g,v)=>g.gain.setTargetAtTime(v,t,.04);set(this.all,this.s.muted?0:a.master*1.1);set(this.fx,a.special**1.2*1.5);set(this.balls,a.balls**1.2*1.15);set(this.cue,a.cue**1.2*1.2);set(this.menu,a.menu**1.2*1.9);set(this.mu,this.song());set(this.am,a.ambience**1.2*1.3)}
song(){const a=this.a();return this.hush||a.muteMusic?0:a.music**1.2*.95}
sleep(on){this.asleep=on;if(!this.ctx)return;if(on)this.ctx.suspend().catch(()=>{});else this.ctx.resume().catch(()=>{})}
say(text){if(text&&this.oncaption)this.oncaption(text)}
get on(){return !!this.ctx&&this.ctx.state==='running'&&!this.s.muted}
out(pan=0,gain=1,bus=this.way||this.fx,wet=0){const c=this.ctx,g=c.createGain();g.gain.value=gain;let to=g;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-.9,.9);g.connect(p);to=p}to.connect(bus);if(wet&&this.hall){const w=c.createGain();w.gain.value=wet;to.connect(w);w.connect(this.hall)}return g}
tone(f,{t=0,d=.2,g=.2,type='sine',to=0,pan=0,a=.002,bus,wet=0,det=0,cut=0}={}){
if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,o=c.createOscillator(),e=c.createGain(),end=this.out(pan,1,bus,wet);o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(8,to),at+d);o.detune.value=det;
e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);if(cut){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=cut;o.connect(f2);f2.connect(e)}else o.connect(e);e.connect(end);o.start(at);o.stop(at+a+d+.03);this.voices++;o.onended=()=>{this.voices--;end.disconnect()};
}
hiss(f,{t=0,d=.1,g=.2,q=1,type='bandpass',to=0,pan=0,a=.001,bus,wet=0}={}){
if(!this.on||this.voices>70)return;const c=this.ctx,at=c.currentTime+t,s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain(),end=this.out(pan,1,bus,wet);s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,at);if(to)b.frequency.exponentialRampToValueAtTime(to,at+d);
e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.exponentialRampToValueAtTime(.0001,at+a+d);s.connect(b);b.connect(e);e.connect(end);s.start(at,this.rnd()*1.5);s.stop(at+a+d+.03);this.voices++;s.onended=()=>{this.voices--;end.disconnect()};
}
pan(x,z){return clamp((x*this.ear[0]+z*this.ear[1])/1.5,-.85,.85)}
hear(e){if(!this.on)return;this.way=e.type==='cue'?this.cue:['portal','post','train'].includes(e.type)?this.fx:this.balls;this.sound(e);this.way=null}
sound(e){
const p=this.pan(e.x||0,e.z||0),v=e.v||0,now=this.ctx.currentTime;
if(e.type==='cue'){const k=clamp(v/7,.08,1);this.hiss(1500+900*k,{d:.016+.012*k,g:.5*k**.7,q:.9,pan:p,wet:.4});this.tone(230-60*k,{d:.05,g:.4*k**.6,to:120,pan:p});this.tone(1150,{d:.02,g:.12*k,type:'triangle',pan:p})}
else if(e.type==='hit'){
const key=Math.round(now*160);if(this.last.get('h')===key&&(this.many=(this.many||0)+1)>3)return;if(this.last.get('h')!==key){this.last.set('h',key);this.many=0}
const k=clamp(v/5,.012,1),g=k**.72,b=2350+(e.a*37+e.b*61)%240;this.tone(b,{d:.02+.022*g,g:.34*g,pan:p,wet:.5});this.tone(b*1.72,{d:.014+.014*g,g:.2*g*k**.25,pan:p});if(k>.12)this.tone(b*2.66,{d:.012,g:.12*g*k**.4,pan:p});this.hiss(4600,{d:.006+.006*g,g:.35*g,q:.6,pan:p,wet:.5});if(k>.5)this.tone(420,{d:.03,g:.2*k,to:240,pan:p});
}
else if(e.type==='rail'){const k=clamp(v/4,.02,1);this.tone(118,{d:.07+.05*k,g:.42*k**.7,to:72,pan:p});this.hiss(420,{d:.045,g:.32*k**.8,q:.8,pan:p});if(k>.4)this.tone(56,{d:.13,g:.25*k,pan:p})}
else if(e.type==='jaw'){const k=clamp(v/3,.05,1);this.tone(196,{d:.05,g:.32*k**.7,to:120,pan:p});this.hiss(900,{d:.03,g:.3*k,q:1.1,pan:p,wet:.4})}
else if(e.type==='pot'){const k=clamp(v/3,.12,1);this.hiss(520,{d:.13,g:.5*k**.5,q:.7,type:'lowpass',pan:p,wet:.4});this.tone(92,{d:.16,g:.5*k**.4,to:52,pan:p,t:.015})}
else if(e.type==='leather'){this.hiss(700,{d:.05,g:.22,q:.7,pan:p})}
else if(e.type==='down'){this.hiss(260,{t:.1,d:.7,g:.12,q:2.4,pan:p*.6,to:340});this.tone(1500,{t:.95,d:.02,g:.06,pan:-.2});this.tone(170,{t:.95,d:.05,g:.1,pan:-.2})}
else if(e.type==='portal'){this.tone(420,{d:.35,g:.16,to:1300,type:'triangle',pan:p,wet:.8});this.tone(840,{d:.3,g:.08,to:2500,pan:p,wet:.8})}
else if(e.type==='post'){this.tone(660+110*e.b,{d:.18,g:.22,type:'square',cut:2400,pan:p,wet:.4});this.tone(1320+220*e.b,{d:.25,g:.14,pan:p});this.hiss(300,{d:.05,g:.3,pan:p})}
else if(e.type==='train'){this.tone(300,{d:.09,g:.2,to:180,type:'square',cut:900,pan:p})}
}
rolling(sim){if(!this.on||!this.rollG)return;let e=0,f=0;if(sim)for(let i=0;i<16;i++)if(sim.state[i]===2){const v=Math.hypot(sim.vx[i],sim.vz[i]);e+=v;f=Math.max(f,v)}const t=this.ctx.currentTime;this.rollG.gain.setTargetAtTime(clamp(e*.016,0,.075),t,.05);this.rollF.frequency.setTargetAtTime(240+clamp(f,0,5)*150,t,.06)}
play(name,o={}){
if(o.say)this.say(o.say);if(!this.on)return;this.way=MENU.has(name)?this.menu:this.fx;const T=(...a)=>this.tone(...a),H=(...a)=>this.hiss(...a),p=o.pan||0,k=o.k??1,t=o.t||0;
const bell=(f,d=1.4,g=.16,at=0)=>{for(const [m,q] of [[1,1],[2.01,.5],[2.99,.32],[4.2,.2],[5.4,.1]])T(f*m,{t:t+at,d:d/(m**.6),g:g*q*k,pan:p,wet:.6})};
({
move:()=>T(520,{d:.03,g:.05,type:'triangle'}),click:()=>{T(660,{d:.05,g:.1,type:'triangle'});H(2600,{d:.012,g:.1})},back:()=>T(430,{d:.07,g:.09,to:330,type:'triangle'}),no:()=>{T(170,{d:.14,g:.16,type:'square',cut:700});T(150,{t:.09,d:.16,g:.16,type:'square',cut:700})},
coin:()=>{T(1318,{t,d:.12,g:.13,type:'triangle'});T(1976,{t:t+.07,d:.38,g:.15,type:'triangle',wet:.5})},cash:()=>{H(3000,{d:.05,g:.25});bell(2093,.9,.16,.06);H(1800,{t:.16,d:.12,g:.2,q:3})},buy:()=>{bell(1047,.8,.13);bell(1568,1,.13,.09);T(131,{d:.2,g:.2})},
win:()=>[0,4,7,11,14].forEach((n,i)=>T(note(62+n),{t:i*.09,d:.8,g:.13,type:'triangle',wet:.7})),lose:()=>[0,-3,-7].forEach((n,i)=>T(note(57+n),{t:i*.16,d:.5,g:.13,type:'triangle',wet:.5})),
good:()=>{T(784,{d:.12,g:.11,type:'triangle'});T(1175,{t:.08,d:.3,g:.12,type:'triangle',wet:.5})},foul:()=>{T(220,{d:.16,g:.16,to:165,type:'triangle'});T(165,{t:.13,d:.28,g:.16,to:124,type:'triangle'})},
secret:()=>[0,7,12,16,19,24].forEach((n,i)=>T(note(72+n),{t:i*.07,d:.7-.05*i,g:.1,wet:.8})),mark:()=>[0,4,7,12,16,19,24].forEach((n,i)=>{T(note(60+n),{t:i*.1,d:1,g:.12,type:'triangle',wet:.8});T(note(48+n),{t:i*.1,d:.6,g:.08})}),
tram:()=>{bell(1244,.7,.16);bell(1244,.7,.16,.24)},bell:()=>bell(o.f||880,1.6,.2),knock:()=>{for(const a of [0,.16])H(700,{t:a,d:.05,g:.3,q:2})},print:()=>{for(let i=0;i<9;i++)H(2300,{t:i*.055,d:.03,g:.13,q:4})},paper:()=>H(3200,{d:.22,g:.12,q:.7,to:1800}),pop:()=>T(300,{d:.08,g:.25,to:820}),
riff:()=>[0,3,7,10].forEach((n,i)=>bell(note(74+n),.9,.12,i*.17)),engine:()=>{for(let i=0;i<14;i++)T(48+i*4,{t:.05+i*.06,d:.12,g:.28,type:'sawtooth',cut:420});H(200,{t:.05,d:1.1,g:.3,q:.8,type:'lowpass',to:700})},whirr:()=>H(500,{d:.9,g:.16,q:3,to:240}),
squeak:()=>{T(1400,{d:.16,g:.09,to:2300,type:'triangle',pan:p});T(1900,{t:.14,d:.12,g:.07,to:1500,type:'triangle',pan:p})},clunk:()=>{T(140,{d:.12,g:.35,to:70});H(900,{d:.05,g:.25})},horn:()=>{T(155,{d:1.5,g:.14,type:'sawtooth',cut:600,a:.12,wet:.8});T(196,{d:1.5,g:.12,type:'sawtooth',cut:600,a:.12,wet:.8})},
chime:()=>{bell(988,1.3,.14);bell(784,1.6,.14,.32)},bubbles:()=>{for(let i=0;i<12;i++)T(300+this.rnd()*500,{t:this.rnd()*.8,d:.07,g:.07,to:900+this.rnd()*600})},plane:()=>{H(260,{d:2.2,g:.24,q:1.4,to:900,a:.5});T(92,{d:2.2,g:.12,to:190,type:'sawtooth',cut:500,a:.4})},wind:()=>H(420,{d:1.6,g:.2,q:.8,to:900,a:.5}),
tap:()=>{T(1720,{d:.03,g:.14,pan:p});T(2600,{d:.02,g:.06,pan:p})},stamp:()=>{T(90,{d:.12,g:.5,to:50});H(1200,{d:.05,g:.3})},rope:()=>{H(500,{d:.3,g:.12,to:900});bell(1760,.5,.08,.22)},camera:()=>{H(3500,{d:.03,g:.3});H(2500,{t:.08,d:.04,g:.25})},tick:()=>H(3800,{d:.01,g:.2,q:2}),
train:()=>{for(let i=0;i<8;i++){H(500,{t:i*.16,d:.05,g:.13,q:2,pan:p});H(380,{t:i*.16+.06,d:.05,g:.13,q:2,pan:p})}},toot:()=>{T(740,{d:.22,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{d:.22,g:.08,type:'square',cut:2200,pan:p,a:.02});T(740,{t:.3,d:.34,g:.1,type:'square',cut:2200,pan:p,a:.02});T(932,{t:.3,d:.34,g:.08,type:'square',cut:2200,pan:p,a:.02})},
crossing:()=>{T(698,{d:.12,g:.06,type:'square',cut:1800});T(587,{t:.36,d:.12,g:.06,type:'square',cut:1800})},charge:()=>T(110,{d:.25,g:.24,to:660,type:'sawtooth',cut:1600,pan:p}),
boom:()=>{T(74,{d:1.5,g:1*k,to:22});H(130,{d:1.1,g:.95*k,q:.5,type:'lowpass',to:46});H(1700,{d:.24,g:.4*k,q:.4});T(150,{d:.25,g:.5*k,to:45,type:'triangle'})},shadow:()=>{T(41,{d:1.1,g:.55,a:.5,type:'sawtooth',cut:160});H(180,{d:1,g:.3,a:.6,q:.7,to:420})},fall:()=>T(1250,{d:.75,g:.14,to:210,type:'triangle',a:.04}),crack:()=>{H(2400,{d:.2,g:.6,q:.5});for(let i=0;i<8;i++)T(1500+this.rnd()*2600,{t:this.rnd()*.2,d:.05,g:.14})},
paw:()=>{const f=[64,55,72,49][(o.n||0)%4];T(f*1.7,{d:.15,g:.75*k,to:f*.7,pan:p});H(240,{d:.07,g:.35*k,type:'lowpass',pan:p})},roar:()=>{for(const [f,g] of [[86,.42],[131,.3],[173,.22]])T(f,{d:.85,g:g*k,to:f*.62,type:'sawtooth',cut:760,a:.06,pan:p,wet:.5});H(560,{d:.8,g:.5*k,q:.8,to:240,a:.05,pan:p,wet:.5})},whoosh:()=>H(500,{d:.34,g:.4*k,q:1.2,to:1900,a:.1,pan:p}),
bones:()=>{for(let i=0;i<4;i++)T([620,820,700,930][(i+(o.n||0))%4],{t:i*.028,d:.035,g:.17*k,type:'triangle',pan:p})},slip:()=>{T(1700,{d:.5,g:.16,to:340,type:'triangle',pan:p});H(1100,{d:.45,g:.2,q:3,to:600,pan:p})},shoe:()=>{T(210,{d:.07,g:.36*k,to:150,pan:p});H(1300,{d:.04,g:.2*k,pan:p})},ramp:()=>{T(180,{d:.18,g:.16,to:420,type:'square',cut:900,pan:p});H(900,{d:.12,g:.2,pan:p})},
plop:()=>T(note([62,65,69,72,74,77][(o.n||0)%6]),{t,d:.18,g:.2,type:'triangle',pan:p,wet:.4}),lift:()=>{H(170,{d:1.5,g:.35,q:.8,a:.3});for(let i=0;i<9;i++)H(900,{t:i*.16,d:.03,g:.12,q:3})},ding:()=>bell(1175,1.5,.22),rip:()=>H(1500,{d:.5,g:.5,q:.6,to:3800,a:.05}),creak:()=>{for(let i=0;i<16;i++)T(120+i*6,{t:i*.05,d:.04,g:.12,type:'sawtooth',cut:900})},
punch:()=>{H(900,{d:.2,g:.6,q:.5});T(110,{d:.3,g:.7,to:45})},fingertap:()=>{T(2350,{d:.05,g:.34,wet:1});H(4600,{d:.01,g:.3})},hop:()=>T(260,{d:.1,g:.16,to:520,type:'triangle'})
}[name]||(()=>{}))();this.way=null;
}
voice(syllables=9,o={}){
if(o.say)this.say(o.say);if(!this.on)return;const c=this.ctx,b=o.bus||this.am;let t=.06;for(let i=0;i<syllables;i++){const f=o.f||132,h=f*(1+.13*Math.sin(i*1.9)),d=.1+this.rnd()*.09,[a,e]=[[700,1200],[320,2200],[500,900],[400,1900],[620,1050]][Math.floor(this.rnd()*5)];
const at=c.currentTime+t,osc=c.createOscillator(),g=c.createGain(),end=this.out(o.pan||0,.75,b,.9);osc.type='sawtooth';osc.frequency.setValueAtTime(h,at);osc.frequency.linearRampToValueAtTime(h*.93,at+d);for(const [fr,q] of [[a,.8],[e,.4]]){const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fr;bp.Q.value=6;const w=c.createGain();w.gain.value=q;osc.connect(bp);bp.connect(w);w.connect(g)}g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.5,at+.02);g.gain.setValueAtTime(.5,at+d*.7);g.gain.linearRampToValueAtTime(0,at+d);g.connect(end);osc.start(at);osc.stop(at+d+.02);t+=d+(this.rnd()<.22?.13:.025)}
}
music(name){this.wantTune=name;if(!this.ctx)return;if(!name){this.tune=null;return}if(this.tuneName===name&&this.tune)return;this.tuneName=name;this.tune={...TUNES[name]||TUNES.bay,step:0,at:this.ctx.currentTime+.25,rnd:random(name.length*97+3),last:4,motif:[]}}
quiet(on,fast=.03){this.hush=on;if(!this.ctx)return;this.mu.gain.cancelScheduledValues(this.ctx.currentTime);this.mu.gain.setTargetAtTime(this.song(),this.ctx.currentTime,fast)}
pump(){
const m=this.tune;if(!this.on||!m)return;const now=this.ctx.currentTime,q=60/m.bpm/4;if(m.at<now-.5)m.at=now+.1;
while(m.at<now+.22){const s=m.step%64,bar=s>>4,b=s%16,late=b%2?(m.swing-.5)*2*q:0;this.band(m,bar,b,m.at+late-now,q);m.step++;m.at+=q}
}
band(m,bar,b,t,q){
const c=m.chords[bar%m.chords.length],r=m.rnd,B=this.mu,T=(f,o)=>this.tone(f,{...o,bus:B,t:o.t??t}),H=(f,o)=>this.hiss(f,{...o,bus:B,t:o.t??t}),sec=m.step>>6,full=m.drums==='rush';
if(m.keys==='pad'){if(b===0)c.slice(1).forEach((n,i)=>{T(note(n),{d:q*15,g:.034,type:'sawtooth',cut:620,a:q*3,det:i%2?6:-6});T(note(n),{d:q*15,g:.05,a:q*2})})}
else if(m.keys==='stab'){if(b%4===2)c.slice(1).forEach(n=>T(note(n+12),{d:.09,g:.05,type:'sawtooth',cut:1700}))}
else if((b===0||(b===6&&r()<.6)||(b===10&&r()<.35))&&c)c.slice(1).forEach((n,i)=>{const g=(b?.6:1)*.062;if(m.keys==='organ'){T(note(n),{d:q*(b?2:5),g:g*.8,type:'triangle',a:.008});T(note(n+12),{d:q*(b?2:4),g:g*.3})}else{T(note(n),{d:q*(b?5:12),g,t:t+i*.008,wet:.3});T(note(n)*2.003,{d:q*3,g:g*.3,t:t+i*.008});T(note(n)*7.01,{d:.05,g:g*.12,t:t+i*.008})}});
const low=c[0]-(c[0]>47?12:0),walk=[low,low+7,low+12,low+7];if(full?b%2===0:m.drums==='house'?b%4===2||b===0:b===0||b===8&&r()<.8||b===11&&r()<.4)T(note(full?low+(b%8===6?12:0):b?walk[(b>>2)%4]:low),{d:q*(full?1.4:b?3:6),g:.2,type:'triangle',cut:520,a:.006});
const d=m.drums;if(d==='brush'){if(b%4===0)H(5200,{d:.12,g:.045,q:.5});if(b%8===4)H(2600,{d:.14,g:.075,q:.6});if(b%4===3&&r()<.7)H(7000,{d:.05,g:.035,q:.7});if(b===0)T(62,{d:.12,g:.16,to:44})}
else if(d==='break'){if(b===0||b===10||b===7&&r()<.5)T(88,{d:.14,g:.3,to:42});if(b===4||b===12)H(1700,{d:.12,g:.17,q:.6});if(b%2===0)H(8000,{d:.03,g:.045,q:.8})}
else if(d==='dub'){if(b===0||b===10)T(70,{d:.2,g:.26,to:38});if(b===8)H(1300,{d:.18,g:.1,q:.9,wet:.9});if(b%4===2)H(7500,{d:.035,g:.03,q:.8})}
else if(d==='drive'||d==='house'){if(b%4===0)T(96,{d:.13,g:.25,to:44});if(b%8===4)H(1900,{d:.1,g:.1,q:.6});if(b%4===2)H(8200,{d:.05,g:.05,q:.7})}
else if(full){if(b%4===0)T(120,{d:.12,g:.42,to:44});if(b%8===4)H(1800,{d:.13,g:.26,q:.5});H(8800,{d:.025,g:b%2?.03:.055,q:.8});if(bar===3&&b>11)T(180-b*6,{d:.08,g:.2,to:80})}
if(!m.lead||sec%4===0)return;if(m.step%16===0&&bar%2===0){m.motif=[];let i=m.last;for(let k=0;k<16;k++)if(k%2===0&&r()<.3){i=clamp(i+Math.round((r()-.5)*4.4),0,m.scale.length-1);m.motif.push([k,i])}m.last=i}
for(const [k,i] of m.motif)if(k===b&&r()<.92){const f=note(m.scale[i]+(bar%4===3&&k>10?-12:0));if(m.lead==='vibes'){T(f,{d:1.1,g:.055,wet:.7});T(f*3.98,{d:.16,g:.018})}else if(m.lead==='pluck'){T(f,{d:.26,g:.055,type:'triangle',wet:.6});T(f*2,{d:.08,g:.02})}else{T(f,{d:.6,g:.045,type:'triangle',a:.03,wet:.8,cut:2400})}}
}
ambience(room){
this.room=room;if(!this.ctx)return;for(const n of this.hums||[]){try{n.g.gain.setTargetAtTime(0,this.ctx.currentTime,.25);n.s.stop(this.ctx.currentTime+1.4)}catch{}}this.hums=[];if(!room||!room.sound)return;const c=this.ctx;
for(const [type,f,q,g] of room.sound.hum||[]){const s=c.createBufferSource(),b=c.createBiquadFilter(),e=c.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;e.gain.value=0;e.gain.setTargetAtTime(g,c.currentTime,.6);s.connect(b);b.connect(e);e.connect(this.am);s.start(0,this.rnd());this.hums.push({s,g:e})}
this.next=(room.sound.now||[]).map(([a,b,f])=>({a,b,f,t:mix(a,b,this.rnd())*.6}));
}
life(dt,calm=false){if(!this.room||!this.next)return;for(const n of this.next){n.t-=dt;if(n.t<=0){n.t=mix(n.a,n.b,this.rnd());if(!calm)n.f(this)}}}
far(f,o){this.tone(f,{...o,bus:this.am})}
farHiss(f,o){this.hiss(f,{...o,bus:this.am})}
}
return {Sound,TUNES}});
def('dom.js',()=>{
const h=(tag,o={},...kids)=>{
const e=document.createElement(tag);
for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='css')e.style.cssText=v;else if(k==='data')Object.assign(e.dataset,v);else e.setAttribute(k,v===true?'':v)}
put(e,kids);return e;
};
const put=(e,kids)=>{for(const k of kids.flat(9))if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));return e};
const MARK=`<g class="moon"><circle cx="50" cy="50" r="50" fill="transparent"/><path d="M64.6 6.2A46 46 0 1 0 96 50 46 46 0 0 0 64.6 6.2Z" fill="#5fe0d0"/></g><g class="eight"><circle cx="55" cy="47" r="40.5" fill="#07080c"/><path d="M27 30A33 33 0 0 1 57 13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><circle cx="57" cy="45" r="19" fill="#f3ead6"/><path d="M57 32.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 12a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z" fill="none" stroke="#07080c" stroke-width="4.4"/></g>`;
const logo=(size=64,cls='')=>`<svg class="mark ${cls}" viewBox="-2 -2 104 104" width="${size}" height="${size}" aria-hidden="true">${MARK}</svg>`;
const LETTERS={p:['M0 0V74M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],o:['M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],l:['M0-28V50',0],2:['M0-10V-14A14 14 0 0 1 28-14C28 8 0 20 0 50H30',30],4:['M22 57V-28L-4 30H34',34],z:['M0 0H26L0 50H28',28]};
function wordmark(title){
const all=[...title].every(c=>LETTERS[c]);if(!all)return `<span class="word plain">${title.replace(/[<&]/g,'')}</span>`;let x=0;const out=[];for(const c of title){const [d,w]=LETTERS[c];out.push(`<path d="${d}" transform="translate(${x+(c==='4'?4:0)} 0)"${c==='2'||c==='4'?' class="num"':''}/>`);x+=w+(c==='4'?4:0)+21}
return `<svg class="word" viewBox="-8 -37 ${x-21+16} 119" role="img" aria-label="${title}"><g fill="none" stroke="currentColor" stroke-width="13.5" stroke-linejoin="round">${out.join('')}</g></svg>`;
}
const favicon=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112"><rect x="-6" y="-6" width="112" height="112" rx="26" fill="#0b1326"/>${MARK}</svg>`;
const I={
remote:'<rect x="7" y="2.5" width="10" height="19" rx="3"/><circle cx="12" cy="7.5" r="1.6"/><path d="M10 12h.01M14 12h.01M10 15h.01M14 15h.01M10 18h.01M14 18h.01"/>',
shuffle:'<path d="M3 7h4l10 10h4M17 7h4M3 17h4l3-3M18 4l3 3-3 3M18 14l3 3-3 3"/>',repeat:'<path d="M5 12V9a3 3 0 0 1 3-3h11M16 3l3 3-3 3M19 12v3a3 3 0 0 1-3 3H5M8 21l-3-3 3-3"/>',prev:'<path d="M18 5v14L8 12Z" fill="currentColor"/><path d="M6 5v14"/>',skip:'<path d="M6 5v14l10-7Z" fill="currentColor"/><path d="M18 5v14"/>',speaker:'<path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',radio:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8 17 3"/><circle cx="8.5" cy="14" r="2.6"/><path d="M14 12h4M14 16h4"/>',map:'<path d="m3 6 6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5ZM9 3.5V18M15 6v14.5"/>',cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 5H3.5v2A3.5 3.5 0 0 0 7 10.5M17 5h3.5v2a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20.5h8"/>',heart:'<path d="M12 20S4 15 4 9.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 15 12 20 12 20Z"/>',dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5v.1M15.5 15.5v.1M12 12v.1M15.5 8.5v.1M8.5 15.5v.1" stroke-width="2.8"/>',search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',key:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10v.1M10 10v.1M14 10v.1M18 10v.1M7 14h10"/>',people:'<circle cx="8.5" cy="8" r="3"/><path d="M3 19c0-3.5 2.5-5.5 5.5-5.5S14 15.5 14 19"/><circle cx="16.5" cy="9" r="2.4"/><path d="M16.5 13.8c2.6 0 4.5 1.9 4.5 4.7"/>',bolt:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z" fill="currentColor"/>',
pause:'<path d="M8 5v14M16 5v14"/>',cue:'<path d="M3 21 15 9"/><circle cx="18" cy="6" r="3.2"/>',wide:'<path d="M5 18 8 7h8l3 11Z"/><circle cx="12" cy="13" r="1.4" fill="currentColor"/>',top:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M12 6.5v2M12 15.5v2"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
pin:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3Z"/><path d="M12 14v7"/>',replay:'<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>',lock:'<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',play:'<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',back:'<path d="M14.5 5 7.5 12l7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
coin:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6v8.8M9.4 9.6h3.9a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 0 0 3.6"/>',star:'<path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9Z"/>',book:'<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2ZM5 20a2 2 0 0 0 2 2h12"/>',shop:'<path d="M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
locker:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M9.5 11v2M14.5 11v2"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>',slow:'<path d="M4 17a8 8 0 1 1 16 0M12 17l-3.5-5"/>',undo:'<path d="M8 6 4 10l4 4"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/>',redo:'<path d="m16 6 4 4-4 4"/><path d="M20 10H10a5 5 0 0 0 0 10h3"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4-1.500-6-5l-1.500-2.600a1.500 1.500 0 0 1 2.500-1.500L8 13.500"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>',tall:'<rect x="7.500" y="3" width="9" height="18" rx="2"/>'
};
const icon=(name,cls='')=>h('span',{class:'i '+cls,html:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]||''}</svg>`});
const ball=(x,y,c,n='',cls='')=>`<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="9" fill="${c}"/>${n?`<circle cx="${x}" cy="${y}" r="4.600" fill="#f3ead6"/><text x="${x}" y="${y+2.300}" font-size="6.500" text-anchor="middle" fill="#0b0c10" font-weight="700">${n}</text>`:''}<path d="M${x-5} ${y-3}a6 6 0 0 1 4-3.400" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" fill="none" stroke-linecap="round"/></g>`;
const felt=(c='#12784a')=>`<rect width="160" height="90" fill="${c}"/><rect width="160" height="90" fill="url(#lamp)"/>`,DEFS='<defs><radialGradient id="lamp" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>';
const PREVIEW={
normal:felt()+'<circle cx="150" cy="10" r="15" fill="#050608" stroke="#c9993f" stroke-width="2"/><path d="M38 66 92 39" stroke="#fff" stroke-opacity=".7" stroke-dasharray="4 4"/>'+ball(34,68,'#f3ead6','','p-cue')+ball(100,35,'#0a0b0e','8','p-eight'),
crazy:felt('#28306b')+'<ellipse cx="44" cy="60" rx="17" ry="17" fill="none" stroke="#5fe0d0" stroke-width="4" class="p-ring"/><ellipse cx="118" cy="28" rx="17" ry="17" fill="none" stroke="#ffb84d" stroke-width="4" class="p-ring"/>'+ball(44,60,'#ea6a14','5','p-portal')+ball(118,28,'#ea6a14','5','p-portal b'),
china:felt()+'<rect x="44" y="70" width="72" height="6" rx="2" fill="#07331f"/><path d="M52 90h56" stroke="#000" stroke-opacity=".3" stroke-width="8"/>'+[0,1,2,3,4].map(i=>ball(56+i*12,68,['#d0201d','#1b45b0','#f3b50b','#0c7a43','#5a2f97'][i],'','p-jump j'+i)).join('')+'<g class="p-giant"><circle cx="80" cy="20" r="34" fill="#07080c"/><circle cx="80" cy="24" r="15" fill="#f3ead6"/><text x="80" y="31" font-size="20" text-anchor="middle" font-weight="800" fill="#07080c">8</text><path d="M56 8a28 28 0 0 1 16-14" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></g>',
practice:felt('#1766bf')+'<path d="M30 70 84 40 126 74" stroke="#fff" stroke-dasharray="5 5" fill="none" class="p-dash"/><path d="M84 40 140 12" stroke="#5fe0d0" stroke-width="2" fill="none"/><circle cx="126" cy="70" r="13" fill="#5fe0d0" fill-opacity=".25" stroke="#5fe0d0"/>'+ball(30,70,'#f3ead6')+ball(92,35,'#f3b50b','1'),
tutorial:felt()+'<path d="M34 45h50" stroke="#fff" stroke-dasharray="3 4"/><circle cx="92" cy="45" r="9" fill="#fff" fill-opacity=".25" stroke="#fff" class="p-ghost"/>'+ball(34,45,'#f3ead6','','p-cue2')+ball(110,45,'#1b45b0','2')+'<circle cx="152" cy="45" r="12" fill="#050608"/>',
online:'<rect width="160" height="90" fill="#141a2c"/><path d="M0 74h160" stroke="#26304c" stroke-width="2"/>'
};
const preview=id=>`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${PREVIEW[id]}</svg>`;
return {MARK,PREVIEW,favicon,h,icon,logo,preview,put,wordmark}});
def('loading.js',()=>{
const {h,wordmark}=$('dom.js');
const {GAME}=$('data.js');
const {clamp,smooth,TAU}=$('math.js');
const LINES=['RACKING THE BALLS...','POLISHING THE 8-BALL...','CALCULATING QUESTIONABLE PHYSICS...','COUNTING YOUR MONEY...','DOWNLOADING MORE RAM...','CLEANING THE POOL TABLE...','FINDING THE MISSING CUE STICK...','LOADING UNNECESSARY CHAOS...','DEFINITELY NOT RIGGING THE GAME...','TEACHING THE BALLS HOW TO ROLL...','PREPARING ABSOLUTELY NORMAL GAMEPLAY...'];
const RARE=[['warning',.00001],['exe',.0001],['figure',.001],['red',.005],['eight',.01]];
function rare(rnd=Math.random){const x=rnd();let sum=0;for(const [id,p] of RARE){sum+=p;if(x<sum)return id}return ''}
const COLORS=['#f3ead6','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ea6a14','#0c7a43','#7a1625','#0a0b0e','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ea6a14','#0c7a43','#7a1625'];
class Loader{
constructor(ui){this.ui=ui;this.box=null;this.k=0;this.open=false;this.rnd=Math.random;this.onrare=()=>{};this.still=false}
show(dest=''){
if(this.open)return;this.open=true;this.t=0;this.k=this.seen=0;this.kind=rare(this.rnd);if(this.kind)this.onrare(this.kind);if(this.box)this.box.remove();const line=LINES[Math.floor(this.rnd()*LINES.length)];this.line=line;
this.cv=h('canvas',{width:480,height:270,'aria-hidden':'true'});this.box=h('div',{class:'loader '+this.kind,role:'status','aria-label':'Loading'},this.cv,h('div',{class:'scan','aria-hidden':'true'}),h('div',{class:'ltext'},h('div',{class:'llogo',html:this.kind==='exe'?'<span class="word plain">POOL24Z.exe</span>':wordmark(GAME.title)}),this.kind==='warning'?h('p',{class:'lwarn'},'YOU ARE NOT SUPPOSED TO BE HERE.'):null),
h('div',{class:'lfoot'},this.msg=h('b',{},line),h('div',{class:'bar'},this.bar=h('i')),h('div',{class:'lrow'},this.step=h('span',{},dest),this.pct=h('span',{},'0%'))),h('div',{class:'lver'},`${GAME.version} ${GAME.stage} · ${GAME.update}`));
this.ui.root.append(this.box);this.last=performance.now();this.since=this.last;const run=()=>{if(!this.box)return;const t=performance.now();if(t-this.drawn<30){this.raf=requestAnimationFrame(run);return}const dt=Math.min(.1,(t-this.last)/1000);this.last=this.drawn=t;this.t+=dt;this.paint(dt);this.raf=requestAnimationFrame(run)};this.drawn=0;this.paint(0);this.raf=requestAnimationFrame(run);
}
set(k,text){if(!this.open)return;this.k=Math.max(this.k,clamp(k,0,1));if(text)this.step.textContent=text;this.bar.style.width=Math.round(this.k*100)+'%';this.pct.textContent=Math.round(this.k*100)+'%'}
hide(){if(!this.open)return;this.set(1);this.open=false;const b=this.box,raf=()=>{if(this.box===b){this.box=null;cancelAnimationFrame(this.raf)}b.remove()};b.classList.add('gone');setTimeout(raf,this.still?60:480)}
paint(){
const c=this.cv.getContext('2d',{alpha:false}),W=480,H=270,t=this.t,red=this.kind==='red',f=300,cz=-4.6+(this.still?0:Math.sin(t*.12)*.25),cy=1.62,cx=this.still?0:Math.sin(t*.09)*.3;
const P=(x,y,z)=>{const d=Math.max(.12,z-cz);return [W/2+(x-cx)*f/d,H*.46-(y-cy)*f/d,d]},poly=(l,s)=>{c.fillStyle=s;c.beginPath();l.forEach((p,i)=>{const q=P(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fill()},flick=i=>this.still?1:(Math.sin(t*(1.1+i*.37)+i*9)>.985||(i===2&&Math.sin(t*23)*Math.sin(t*3.1)>.72)?.35:1),tint=red?'255,40,30':'214,232,205';
c.fillStyle='#030309';c.fillRect(0,0,W,H);const X=4.4,top=3,far=17;
for(let z=-3;z<far;z+=2){const a=Math.exp(-(z+3)*.1),q=red?[46,8,8]:[24,26,30],k=(a*(.9+.1*((z/2)&1)));const s=m=>`rgb(${q.map(v=>Math.round(v*k*m)).join()})`;poly([[-X,0,z],[X,0,z],[X,0,z+2],[-X,0,z+2]],s(.85));poly([[-X,top,z],[X,top,z],[X,top,z+2],[-X,top,z+2]],s(.55));for(const q1 of [-X,X])poly([[q1,0,z],[q1,top,z],[q1,top,z+2],[q1,0,z+2]],s(z%4?1.25:1.1));for(const q1 of [-X,X])poly([[q1,0,z],[q1,1.05,z],[q1,1.05,z+2],[q1,0,z+2]],red?`rgba(60,6,10,${.5*a})`:`rgba(70,34,120,${.4*a})`)}
poly([[-X,0,far],[X,0,far],[X,top,far],[-X,top,far]],'#020206');
for(let i=0;i<7;i++){const z=-2+i*2.7,a=Math.exp(-(z+3)*.085)*flick(i);poly([[-.75,top-.03,z],[.75,top-.03,z],[.75,top-.03,z+.36],[-.75,top-.03,z+.36]],`rgba(${tint},${.95*a})`);poly([[-1.5,.01,z-.5],[1.5,.01,z-.5],[1.5,.01,z+.9],[-1.5,.01,z+.9]],`rgba(${tint},${.05*a})`)}
if(this.kind==='figure'){const [x,y,d]=P(1.35,0,13.2),s=f/d;c.fillStyle='#000';c.fillRect(x-.17*s,y-1.35*s,.34*s,1.35*s);c.beginPath();c.arc(x,y-1.52*s,.15*s,0,TAU);c.fill();c.fillRect(x-.3*s,y-1.3*s,.1*s,.85*s);c.fillRect(x+.2*s,y-1.3*s,.1*s,.85*s)}
const L=1.35,D=.68,y=.8,z0=.35,box=(x0,x1,y0,y1,za,zb,front,up)=>{poly([[x0,y0,za],[x1,y0,za],[x1,y1,za],[x0,y1,za]],front);if(up)poly([[x0,y1,za],[x1,y1,za],[x1,y1,zb],[x0,y1,zb]],up)};
for(const sx of [-1,1])box(sx*L-.1,sx*L+.1,0,y-.1,z0-D+.05,z0-D+.2,'#150b07');box(-L-.16,L+.16,y-.2,y+.05,z0-D-.14,z0+D+.14,'#24130b','#3b2213');poly([[-L,y+.055,z0-D],[L,y+.055,z0-D],[L,y+.055,z0+D],[-L,y+.055,z0+D]],red?'#5a1a14':'#0e6a43');
const g=P(0,y+.06,z0),glow=c.createRadialGradient(g[0],g[1],4,g[0],g[1],120);glow.addColorStop(0,`rgba(${red?'255,90,60':'255,236,180'},.42)`);glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.save();c.beginPath();[[-L,y+.055,z0-D],[L,y+.055,z0-D],[L,y+.055,z0+D],[-L,y+.055,z0+D]].forEach((p,i)=>{const q=P(...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.clip();c.fillRect(0,0,W,H);c.restore();
for(const sx of [-1,0,1])for(const sz of [-1,1]){const q=P(sx*L*.985,y+.06,z0+sz*D*.97);c.fillStyle='#020203';c.beginPath();c.ellipse(q[0],q[1],f/q[2]*.075,f/q[2]*.04,0,0,TAU);c.fill()}
const list=[];for(let i=0;i<15;i++){const id=i+1;if(id===8)continue;const k=(i>7?i-1:i)/14*TAU+(this.still?0:t*.55);list.push([Math.cos(k)*.92,y+.5+Math.sin(k*2+t*.6)*.05,z0+Math.sin(k)*.5,.062,id])}list.push([0,y+.56+(this.still?0:Math.sin(t*1.3)*.03),z0,.115,8]);
const gone=this.kind==='eight'?smooth(.35,.9,t):0;list.sort((a,b)=>b[2]-a[2]);for(const [x,by,z,r,id] of list){const q=P(x,by,z),s=f/q[2]*r*(id===8?1:1-gone);if(s<.3)continue;const m=c.createRadialGradient(q[0]-s*.3,q[1]-s*.42,s*.06,q[0],q[1],s),col=red&&id!==8?'#a02018':COLORS[id];m.addColorStop(0,'#fff');m.addColorStop(.17,id>8?'#f3ead6':col);m.addColorStop(.75,col);m.addColorStop(1,'#050508');c.fillStyle=m;c.beginPath();c.arc(q[0],q[1],s,0,TAU);c.fill();
const a=t*1.4+id*1.7,nx=Math.sin(a)*(id===8?.25:.75);if(Math.cos(a)>.05||id===8){const e=id===8?1:Math.cos(a);c.fillStyle='#f3ead6';c.beginPath();c.ellipse(q[0]+nx*s*.55,q[1]+s*.05,s*.44*Math.max(.25,e),s*.44,0,0,TAU);c.fill();c.fillStyle='#0a0b0e';c.font=`700 ${Math.max(4,s*.62)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(id,q[0]+nx*s*.55,q[1]+s*.09)}}
const l=P(0,2.06,z0),s=f/l[2],cone=c.createLinearGradient(0,l[1],0,g[1]);cone.addColorStop(0,`rgba(${red?'255,70,50':'255,236,190'},.2)`);cone.addColorStop(1,'rgba(255,236,190,0)');c.fillStyle=cone;c.beginPath();c.moveTo(l[0]-.5*s,l[1]);c.lineTo(l[0]+.5*s,l[1]);c.lineTo(g[0]+1.35*s,g[1]);c.lineTo(g[0]-1.35*s,g[1]);c.fill();c.fillStyle='#123527';c.beginPath();c.moveTo(l[0]-.55*s,l[1]);c.lineTo(l[0]+.55*s,l[1]);c.lineTo(l[0]+.3*s,l[1]-.2*s);c.lineTo(l[0]-.3*s,l[1]-.2*s);c.fill();c.fillStyle=red?'#ff6a50':'#fff1c8';c.fillRect(l[0]-.5*s,l[1]-1,s,2.4);c.strokeStyle='#0a0a0c';c.beginPath();c.moveTo(l[0],l[1]-.2*s);c.lineTo(l[0],0);c.stroke();
for(const sx of [0,W]){const q=c.createRadialGradient(sx,H*.62,0,sx,H*.62,210);q.addColorStop(0,red?'rgba(160,10,10,.3)':'rgba(128,52,220,.34)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,W,H)}
if(!this.still){for(let i=0;i<150;i++){const v=Math.random()*255|0;c.fillStyle=`rgba(${v},${v},${v},.13)`;c.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*3,1)}const y1=(t*37)%(H+60)-30;c.fillStyle='rgba(220,220,255,.045)';c.fillRect(0,y1,W,16);if(Math.sin(t*2.3)>.97)c.drawImage(this.cv,0,y1,W,10,3,y1,W,10)}
const n=Math.floor(t/1.5);if(n!==this.turned){this.turned=n;if(n){let m;do m=LINES[Math.floor(Math.random()*LINES.length)];while(m===this.line);this.line=m;this.msg.textContent=m}}
}
}
return {LINES,Loader,RARE,rare}});
def('chaos/config.js',()=>{
const RATE={
quiet:15,                                                              // seconds between two events in stage 1 at 100 percent
hold:.2,shot:.13,                                                      // chance per turn and per shot in stage 1 at 100 percent
first:5,                                                               // seconds of peace after the match has started
most:[[0,0],[.25,1],[.5,2],[1,3],[1.5,4],[2,6]],                       // how many at once, for each intensity
work:{potato:2,low:4,mid:7,high:10,ultra:13}                           // how much work at once, for each picture quality
};
const BACK=['hub','level0','level1','level2','level37','level94','level188','levelrun'];
const STAGES=['','Something Feels Wrong','Brainrot Begins','Complete Disorder','Reality Is Broken','The Final 8-Ball'];
const LEVELS=[[0,'No chaos'],[.25,'Occasional chaos'],[.5,'Moderate chaos'],[1,'The intended China Mode'],[1.5,'Extreme chaos'],[2,'Maximum Brainrot']];
const E=(n,id,name,o)=>({n,id,name,kind:'any',stage:1,w:6,cool:60,time:9,tags:[],not:[],cost:1,say:[],...o});
const EVENTS=[
E(1,'car','Car Crash',{stage:3,w:9,cool:75,time:9.5,tags:['side','floor'],cost:2,likely:{garage:4},say:['BRO FORGOT HOW TO DRIVE.','THAT WAS A PARKING SPOT. ALLEGEDLY.']}),
E(2,'crowd','Overcrowded Room',{stage:2,w:8,cool:80,time:15,tags:['floor','crowd'],cost:3,people:true,likely:{apartment:4,club:2,mansion:4,train:2},say:['WHY ARE THERE 847 PEOPLE IN HERE?']}),
E(3,'celebrity','Internet Celebrity',{stage:2,w:6,cool:120,time:12,tags:['side','star'],cost:2,people:true,say:['HE IS FAMOUS. NOBODY KNOWS WHAT FOR.','PLEASE STOP FILMING THE CUE BALL.']}),
E(4,'giant8','Giant 8-Ball',{kind:'hold',stage:3,w:9,cool:90,time:5.2,tags:['table'],say:['THE 8-BALL HAS DECLARED BANKRUPTCY.','THAT ONE COUNTS. PROBABLY.']}),
E(5,'tiger','Tiger Invasion',{stage:3,w:9,cool:90,time:6.5,tags:['over'],cost:2,say:['WHO INVITED THE TIGER?']}),
E(6,'skeletons','Skeleton Invasion',{stage:2,w:8,cool:80,time:11,tags:['ring'],cost:2,say:['THEY ARE ALL BONE. NO CUE.','TAG. YOU ARE IT. FOREVER.']}),
E(7,'towers','Pool Ball Towers',{stage:3,w:7,cool:100,time:11,tags:['side','swarm'],not:['heli','miniplane','concorde'],cost:3,say:['TEN OUT OF TEN. SEVEN WOULD STACK AGAIN.','SOMEBODY SPENT FOUR YEARS ON THAT.']}),
E(8,'cart','Shopping Cart',{stage:2,w:8,cool:55,time:8,tags:['ring'],likely:{mall:4,cafeteria:1.5},say:['CLEAN-UP ON AISLE POOL.','HE ONLY CAME FOR MILK.']}),
E(9,'double','Double Table',{stage:3,w:7,cool:90,time:9,tags:['side'],cost:2,say:['BUY ONE TABLE, GET ONE DROPPED.','THE OTHER TABLE IS JUST SHY.']}),
E(10,'vacuum','Vacuum Cleaner',{stage:1,w:8,cool:70,time:11,tags:['ring','swarm'],say:['DO NOT MIND HIM. HE IS ON THE CLOCK.','THE BAG IS FULL. THE BAG IS VERY FULL.']}),
E(11,'hand','Giant Hand',{kind:'hold',stage:3,w:8,cool:90,time:5.4,tags:['table'],say:['YOUR BALLS HAVE BEEN REORGANIZED.','THE DEVELOPER HAS LOST CONTROL.']}),
E(12,'heli','Helicopter Lift',{kind:'hold',stage:3,w:7,cool:110,time:7,tags:['table','sky'],not:['towers'],cost:2,likely:{rooftop:4},say:['THE TABLE HAS BEEN EVICTED.','YOUR TABLE IS NOW BOARDING.']}),
E(13,'band','Marching Band',{stage:2,w:7,cool:100,time:13,tags:['ring','music'],cost:2,people:true,say:['NOBODY BOOKED THEM. NOBODY CAN STOP THEM.']}),
E(14,'traffic','Miniature Traffic',{stage:2,w:8,cool:75,time:13,tags:['cloth'],likely:{bay:4},say:['RUSH HOUR ON THE HEAD STRING.','TURN LEFT AT THE 7-BALL.']}),
E(15,'rain','Ball Rain',{stage:2,w:8,cool:70,time:8,tags:['swarm'],cost:2,say:['TODAY: CLOUDY WITH A CHANCE OF 9-BALLS.']}),
E(16,'rage','Rage Quit',{stage:1,w:8,cool:60,time:7,tags:['guest'],say:['YOUR OPPONENT IS EXPERIENCING TECHNICAL DIFFICULTIES.','SKILL ISSUE DETECTED.']}),
E(17,'quake','Earthquake',{kind:'shot',stage:3,w:8,cool:60,time:7,tags:['force'],say:['THE TABLE WOULD LIKE TO LEAVE.']}),
E(18,'zerog','Zero Gravity',{kind:'shot',stage:3,w:8,cool:60,time:8,tags:['force'],likely:{moonbase:2,lunar:3},say:['PHYSICS ENGINE HAS LEFT THE CHAT.']}),
E(19,'hole','Black Hole',{kind:'shot',stage:4,w:8,cool:60,time:7,tags:['force'],cost:2,say:['IT IS JUST A VERY CONFIDENT POCKET.']}),
E(20,'longcue','Infinite Cue Stick',{stage:2,w:7,cool:80,time:9,tags:['over'],cost:2,say:['REGULATION LENGTH. TRUST ME.','THE CUE HAS REACHED OHIO.']}),
E(21,'sport','Wrong Sport',{stage:2,w:7,cool:80,time:11,tags:['side'],cost:2,say:['WRONG SPORT. GREAT FORM.','THREE POINTS FOR POOL.']}),
E(22,'jam','NPC Traffic Jam',{stage:2,w:7,cool:80,time:11,tags:['side'],cost:2,people:true,likely:{apartment:3,mall:1.5,train:4},say:['ONE DOOR. FORTY PEOPLE. NO PLAN.']}),
E(23,'money','Money Rain',{stage:1,w:7,cool:70,time:9,tags:['swarm'],likely:{lounge:4},say:['THIS MONEY IS DECORATIVE.','TAXES WILL FIND YOU.']}),
E(24,'disco','Disco Takeover',{stage:2,w:7,cool:110,time:13,tags:['light','music','floor'],cost:2,people:true,likely:{club:4},say:['THE TABLE HAS BOOGIE RIGHTS.']}),
E(25,'chalk','Giant Chalk',{stage:1,w:7,cool:70,time:7,tags:['over'],say:['YOU CAN NEVER HAVE TOO MUCH CHALK.']}),
E(26,'flip','Table Flip',{kind:'hold',stage:3,w:8,cool:90,time:5,tags:['table'],say:['ABSOLUTELY CALCULATED.','THE TABLE HAS BEEN EVICTED.']}),
E(27,'tiny','Tiny Pool',{kind:'hold',stage:2,w:7,cool:90,time:6,tags:['table'],cost:2,say:['TRAVEL SIZE.','WHO WASHED THE TABLE AT 60 DEGREES?']}),
E(28,'court','NPC Courtroom',{stage:2,w:7,cool:100,time:13,tags:['side'],cost:2,people:true,say:['ALL RISE FOR THE HONORABLE JUDGE RACK.']}),
E(29,'glitch','Reality Glitch',{stage:4,w:8,cool:70,time:6,tags:['light'],cost:2,likely:{broken:4},say:['THIS IS STILL A POOL GAME. PROBABLY.','HAVE YOU TRIED TURNING REALITY OFF AND ON?']}),
E(30,'brainrot','Absolute Brainrot',{stage:4,w:5,cool:120,time:10,tags:['all'],cost:0,say:['THE DEVELOPER HAS LOST CONTROL.','MAXIMUM BRAINROT ACHIEVED.']}),
E(31,'kanye','Kanye West Takeover',{stage:1,w:0,chance:.02,at:{stage:.25,queen:.08,level0:.08,kristoff:.08},time:15,cool:999,tags:['star','side'],cost:3,say:['LADIES AND GENTLEMEN. THE COLLEGE POOLOUT.']}),
E(32,'dq','Dairy Queen Takeover',{stage:1,w:0,chance:.05,at:{queen:.5},time:15,cool:999,tags:['restaurant'],cost:3,say:['DQ HAS ACQUIRED THE POOL TABLE.']}),
E(33,'mouth','Giant Talking Mouth',{stage:1,w:0,chance:.05,at:{queen:.5,kristoff:.1},time:15,cool:999,tags:['mouth'],cost:2,horror:true,say:['IT HAS OPINIONS.']}),
E(0,'dqbrainrot','DQ Brainrot',{stage:1,w:0,cool:999,time:12,tags:['all'],cost:0,say:['SIR, THIS IS A DAIRY QUEEN.']}),
E(0,'wronguniverse','Wrong Universe',{stage:2,w:.5,cool:400,time:6,tags:['music'],hidden:true}),
E(0,'silence','The Silence',{stage:2,w:.5,cool:400,time:8,tags:['music'],hidden:true}),
E(0,'luggage','Luggage Carts',{maps:['airport'],w:12,cool:45,time:10,tags:['ring'],say:['BAGGAGE CLAIM IS EVERYWHERE NOW.']}),
E(0,'miniplane','Miniature Airplanes',{maps:['airport','hangar'],w:11,cool:45,time:11,tags:['sky'],not:['towers'],say:['CLEARED FOR TAKEOFF ON CLOTH ONE.']}),
E(0,'announce','Airport Announcement',{maps:['airport'],w:10,cool:40,time:6,tags:['voice'],say:['LAST CALL FOR THE 3-BALL.','GATE 8 IS NOW A SIDE POCKET.','UNATTENDED CUES WILL BE CHALKED.']}),
E(0,'mouths','Hungry Mouths',{maps:['queen'],w:10,cool:60,time:9,tags:['mouth'],horror:true,cost:2,say:['THEY WOULD LIKE TO ORDER.']}),
E(0,'icecream','Flying Ice Cream',{maps:['queen'],w:12,cool:40,time:8,tags:['swarm'],say:['FREE SAMPLES. INCOMING.']}),
E(0,'staff','Dancing Employees',{maps:['queen'],w:10,cool:55,time:11,tags:['side'],people:true,say:['THE SHIFT MANAGER APPROVES.']}),
E(0,'concert','Concert Lights',{maps:['stage'],w:12,cool:50,time:12,tags:['light'],cost:2,say:['SECTION C, LET ME HEAR YOU CHALK.']}),
E(0,'pit','Dancing Crowd',{maps:['stage'],w:11,cool:60,time:12,tags:['floor','crowd'],cost:3,people:true,say:['THE FRONT ROW HAS NO IDEA WHAT THE RULES ARE.']}),
E(0,'shutters','Empty Storefronts',{maps:['mall'],w:10,cool:60,time:8,tags:['side'],say:['EVERYTHING MUST GO. EVERYTHING WENT.']}),
E(0,'mannequins','Mysterious Shoppers',{maps:['mall'],w:10,cool:60,time:13,tags:['guest'],people:true,horror:true,say:['THEY ONLY MOVE WHEN YOU AIM.']}),
E(0,'cartrace','Shopping Cart Race',{maps:['mall'],w:11,cool:50,time:9,tags:['ring'],say:['LAP THREE. NO SURVIVORS IN THE CEREAL AISLE.']}),
E(0,'lowg','Low Gravity',{kind:'shot',maps:['moonbase','lunar'],w:14,cool:30,time:9,tags:['force'],say:['ONE SMALL STEP FOR THE 4-BALL.']}),
E(0,'floaters','Floating Balls',{maps:['moonbase','lunar'],w:12,cool:45,time:10,tags:['swarm'],say:['HOUSTON, WE HAVE A RACK.']}),
E(0,'couch','Furniture Collision',{maps:['apartment'],w:12,cool:45,time:8,tags:['side','floor'],cost:2,say:['PIVOT. PIVOT. PIVOT.']}),
E(0,'hallway','Crowded Hallway',{maps:['apartment'],w:11,cool:55,time:12,tags:['floor','crowd'],cost:3,people:true,say:['THE LANDLORD SAID MAX FOUR GUESTS.']}),
E(0,'merge','Merged Worlds',{maps:['broken'],w:12,cool:45,time:11,tags:['side'],cost:2,say:['TWO ROOMS ENTER. ONE ROOM LEAVES.']}),
E(0,'furniture','Endless Furniture',{maps:['broken'],w:12,cool:45,time:9,tags:['floor'],cost:2,say:['CTRL C. CTRL V. CTRL V. CTRL V.']}),
E(0,'records','Flying Records',{maps:['hall'],w:12,cool:50,time:9,tags:['swarm'],say:['THE JUKEBOX HAS OPINIONS. ROUND ONES.']}),
E(0,'tokens','Everybody Wins',{maps:['arcade'],w:12,cool:50,time:8,tags:['swarm'],say:['TOKENS. WORTH NOTHING SINCE 1989.']}),
E(0,'food','Food Fight',{maps:['cafeteria'],w:13,cool:50,time:8.6,tags:['swarm'],say:['THE PIZZA IS SQUARE. IT STILL FLIES.']}),
E(0,'pipe','The Big Pipe',{maps:['basement'],w:12,cool:55,time:9.4,tags:['swarm'],say:['SOMEBODY TOUCHED THE BIG PIPE.']}),
E(0,'capsules','The Claws Let Go',{maps:['japan'],w:12,cool:50,time:8.4,tags:['swarm'],say:['THIRTY YEARS OF PRIZES. ALL AT ONCE.']}),
E(0,'dice','Giant Dice',{maps:['lounge'],w:12,cool:50,time:8,tags:['floor'],say:['SEVEN DICE. NO BETS. NO IDEA.']}),
E(0,'lanterns','Loose Lanterns',{maps:['chinatown','shanghai'],w:12,cool:55,time:10.5,tags:['sky'],say:['THE LANTERNS HAVE SOMEWHERE TO BE.']}),
E(0,'fish','School Is Out',{maps:['reef','lab'],w:12,cool:55,time:10,tags:['ring'],say:['THE GLASS WAS ONLY A SUGGESTION.']}),
E(0,'eyes','All Windows Look At You',{maps:['level188'],w:12,cool:60,time:9,tags:['light'],horror:true,say:['THEY THINK YOU SHOULD AIM LEFT.']}),
E(0,'noclip','Table Noclip',{kind:'hold',maps:['BACK'],w:12,cool:80,time:5.6,tags:['table'],say:['THE TABLE HAS NOCLIPPED.']}),
E(0,'lost','Lost In The Hallways',{maps:['BACK'],w:11,cool:70,time:14,tags:['floor','crowd'],cost:3,people:true,say:['THEY CAME IN FOR ONE GAME IN 1994.']}),
E(0,'kanye0','Kanye In Level 0',{maps:['level0'],w:1.2,cool:400,time:14,tags:['star','side'],cost:3,say:['HE SAYS THE CARPET IS GENIUS.']}),
E(0,'wallmouth','The Mouth In The Wall',{maps:['level0','hub','level2'],w:8,cool:90,time:12,tags:['mouth'],horror:true,cost:2,say:['THE WALLPAPER WOULD LIKE A WORD.']}),
E(0,'carrooms','Through Several Rooms',{maps:['BACK'],w:9,cool:80,time:7,tags:['side','floor'],cost:2,say:['HE HAS BEEN LOOKING FOR THE EXIT SINCE 2019.']}),
E(0,'toPool','Into The Poolrooms',{maps:['BACK'],w:9,cool:90,time:11,tags:['light'],say:['FINALLY. POOL.']}),
E(0,'entity','The Entity Plays Pool',{maps:['BACK'],w:9,cool:100,time:12,tags:['guest'],horror:true,say:['IT WANTS STRIPES.','PLEASE LET IT WIN.']}),
E(0,'copies','Infinite Rooms',{maps:['BACK'],w:9,cool:80,time:7,tags:['room'],cost:3,say:['ROOM. ROOM. ROOM. ROOM. ROOM.']}),
E(0,'dark','Lights Out',{maps:['BACK'],w:9,cool:80,time:7,tags:['light'],horror:true,say:['WHO FORGOT THE ELECTRICITY BILL?']}),
E(0,'chase','Runaway 8-Ball',{maps:['BACK'],w:11,cool:60,time:9,tags:['ring'],cost:2,say:['RUN. IT IS ON THE 8.']}),
E(0,'gamerkanye','Kanye In The Gaming Chair',{maps:['kristoff'],w:1.2,cool:400,time:14,tags:['star','side'],cost:3,say:['HE IS LIVE. HE HAS ONE VIEWER.']}),
E(0,'concorde','The Concorde Grows',{maps:['kristoff'],w:11,cool:90,time:11,tags:['sky'],not:['towers'],cost:2,say:['SOME ASSEMBLY REQUIRED. 2,083 PIECES.']}),
E(0,'squeeze','Everybody In The Bedroom',{maps:['kristoff'],w:11,cool:80,time:13,tags:['floor','crowd'],cost:3,people:true,say:['MOM SAID TWO FRIENDS.']}),
E(0,'pcerror','The Computer Gives Up',{maps:['kristoff'],w:12,cool:60,time:8,tags:['swarm'],say:['HAVE YOU TRIED UNPLUGGING THE 8-BALL?']}),
E(0,'monitormouth','Mouths On Every Monitor',{maps:['kristoff'],w:9,cool:90,time:11,tags:['mouth'],horror:true,cost:2,say:['FOUR MONITORS. ONE OPINION.']}),
E(0,'bednoclip','Bedroom Noclip',{maps:['kristoff'],w:9,cool:90,time:10,tags:['light','room'],cost:2,say:['YOUR BEDROOM IS NOW LEVEL 0.']}),
E(0,'tinycar','Tiny Car On The Desk',{maps:['kristoff'],w:12,cool:50,time:9,tags:['guest'],say:['HE IS LATE FOR WORK. HIS WORK IS SMALL.']})
];
const event=id=>EVENTS.find(e=>e.id===id);
const MAIN=EVENTS.filter(e=>e.n);
const MEMES=['BRO THINKS HE IS HIM','SKILL ISSUE','NOT THE 7-BALL','+10 AURA','-400 AURA','EMOTIONAL DAMAGE (TO THE CUSHION)','WHO LET HIM COOK','ANGLES?','THIS IS FINE','CERTIFIED POOL MOMENT','BONK','LORE ACCURATE 9-BALL','MY HONEST REACTION','GAME DEV HAS NOT SLEPT','TOUCH CHALK','SIDE QUEST ACCEPTED','WHAT THE GEOMETRY','OUTPLAYED BY FURNITURE','SPONSORED BY NOBODY','404: POCKET NOT FOUND'];
const COMBOS=['','','DOUBLE KNOCK','TRIPLE RACK','ABSOLUTE QUAD','FIVE? FIVE!','ILLEGAL AMOUNT OF BALLS'];
const GOOD=['ABSOLUTELY CALCULATED.','THAT WAS ON PURPOSE. SOMEHOW.','GEOMETRY TEACHERS ARE CRYING.','ABSOLUTE CINEMA.'];
const BAD=['THE CUE BALL HAS LEFT THE MEETING.','WE DO NOT TALK ABOUT THAT SHOT.','THE CUSHION SAYS OW.','IT WAS THE WIND.'];
const ERRORS=[['pool24z.exe','The 8-ball has stopped responding.','Wait for it'],['Physics Error','Gravity could not be found. Searching the sofa.','Retry'],['Update required','Your cue needs 47 updates. Now is a bad time.','Later'],['Low storage','Not enough space for this much chaos.','Delete System Pocket'],['Warning','A tiger would like to use your table.','Allow once'],['Are you still there?','The balls are getting worried.','Yes'],['Runtime error','Expected: pool. Received: this.','OK'],['Battery low','The 4-ball is at 2%.','Ignore']];
const SPEECH={
kanye:['THE TABLE HAS SIX POCKETS. I ASKED FOR SEVEN.','I DO NOT MISS. THE HOLE MOVES.','THIS FELT IS THE GREATEST FELT OF ALL FELT.','I AM THE CUE. I AM ALSO THE BALL.','EVERYBODY CALM DOWN. I AM ABOUT TO BANK THIS.','POOL IS JUST GOLF THAT BELIEVES IN ITSELF.'],
kanyeMiss:['WHO DESIGNED THIS TABLE? A RECTANGLE? IN THIS YEAR?','THE SHOT WAS PERFECT. THE TABLE WAS NOT READY.'],kanyeHit:['THAT IS ART. FRAME THE POCKET.'],kanyeBye:['I AM LEAVING. THE TABLE KNOWS WHY.'],
mouth:['OOOH. IS THAT THE 6-BALL? DELICIOUS ANGLE.','HIT IT SOFTLY. OR DO NOT. I AM A MOUTH.','I CAN TASTE YOUR BACKSPIN.','BLUE CHALK. EXCELLENT YEAR.','THAT CUE BALL LOOKS LIKE A MINT.'],
mouthMiss:['AAAAAH! MY TEETH SAW THAT!','NOOOOO! I BIT MY OWN LIP!'],mouthHit:['MMMMM. CRUNCHY.'],
court:['OBJECTION! THE 3-BALL IS A MINOR.','OVERRULED. IT TOUCHED THE CUSHION.','THE DEFENSE RESTS. ON THE RAIL.','LET THE RECORD SHOW: HE CLOSED HIS EYES.'],
verdict:['VERDICT: GUILTY OF EXCESSIVE ENGLISH.','VERDICT: THE SHOT IS LEGAL. THE HAIRCUT IS NOT.','VERDICT: EVERYBODY PAYS FOR PARKING.'],
entity:['...','IS THIS... BILLIARDS?','I HAVE WAITED 600 MILLION SQUARE MILES FOR THIS.','(it missed)','GOOD GAME.'],
dq:['ORDER NUMBER 8! ORDER NUMBER 8!','THE MACHINE WORKS. WE ARE AS SURPRISED AS YOU.','UPSIDE DOWN OR IT IS FREE!','THE MACHINE NO LONGER WORKS.']
};
return {BACK,BAD,COMBOS,ERRORS,EVENTS,GOOD,LEVELS,MAIN,MEMES,RATE,SPEECH,STAGES,event}});
def('ui.js',()=>{
const {h,put,icon,logo,wordmark,preview}=$('dom.js');
const {GAME,MODES,RIVALS,CHALLENGES,ITEMS,CHANGES,START,PAY}=$('data.js');
const {palette}=$('view.js');
const {clamp}=$('math.js');
const {Loader}=$('loading.js');
const {EVENTS,LEVELS,BACK}=$('chaos/config.js');
const {label}=$('keys.js');
const fmt=n=>Math.round(n).toLocaleString('en-US'),SVG='http://www.w3.org/2000/svg';
const coins=(n,cls='')=>h('span',{class:'coins '+cls},icon('coin'),h('b',{},typeof n==='string'?n:fmt(n)));
const button=(text,act,o={})=>h('button',{type:'button',...o,class:'btn '+(o.class||''),onclick:act},o.icon?icon(o.icon):null,h('span',{},text));
const chip=(id,o={})=>h('i',{class:'chip'+(id>8?' stripe':'')+(o.off?' off':'')+(o.on?' on':''),css:`--c:${palette('classic')[id]}`},id?h('b',{},id):null);
class UI{
constructor(app,root){
this.app=app;this.root=root;this.hudKey={};this.back=null;this.onkey=null;this.flash=null;
root.append(this.hud=h('div',{id:'hud',hidden:true}),this.screen=h('div',{id:'screen',hidden:true}),this.film=h('div',{id:'film',hidden:true}),this.modal=h('div',{id:'modal',hidden:true}),this.extra=h('div',{id:'extra'}),
h('div',{id:'deck'},this.line=h('div',{id:'line',role:'status','aria-live':'polite'}),this.foot=h('div',{class:'foot'}),this.tips=h('div',{class:'hints','aria-hidden':'true'})),this.caps=h('div',{id:'caps','aria-live':'off'}),this.tags=h('div',{id:'tags','aria-hidden':'true'}),this.words=h('div',{id:'words','aria-hidden':'true'}));
this.buildHud();addEventListener('pointerdown',()=>{app.pointed++;this.byKeys=false;root.classList.remove('keys')},true);addEventListener('keydown',e=>{if(e.key==='Tab'||e.key.startsWith('Arrow')){this.byKeys=true;root.classList.add('keys')}},true);
}
get sound(){return this.app.sound}
get open(){return !this.modal.hidden||!this.screen.hidden}
hold(on){this.hud.inert=this.foot.inert=on}
show(name,kids,{back=null,cls='',focus=true,key=null}={}){
this.fm&&this.fm.away();
this.screen.className=name+' '+cls;this.screen.replaceChildren();put(this.screen,[kids]);this.screen.hidden=false;this.name=name;this.root.dataset.screen=name.split(' ')[0];this.back=back;this.onkey=key;this.hold(true);if(/over/.test(cls))for(const e of this.extra.querySelectorAll('.pop'))e.remove();   // no number over a window
if(focus){const f=this.screen.querySelector('[autofocus]')||this.screen.querySelector('button:not([disabled]),[tabindex="0"]');if(f)f.focus({preventScroll:true})}this.app.layout&&this.app.layout();
}
close(){this.screen.hidden=true;this.screen.replaceChildren();this.name='';this.root.dataset.screen='';this.back=null;this.onkey=null;this.hold(false);this.app.layout&&this.app.layout()}
ask({title,text='',body=null,buttons=[['OK',true,'main']],cls='',escape}){
this.fm&&this.fm.away();return new Promise(done=>{
const before=document.activeElement,end=v=>{if(this.modal.hidden)return;this.modal.hidden=true;this.modal.replaceChildren();this.screen.inert=this.film.inert=false;this.hold(!this.screen.hidden);this.modalEnd=null;this.sound.play(v?'click':'back');if(before&&before.isConnected)before.focus({preventScroll:true});done(v)};
this.modalEnd=()=>end(escape===undefined?buttons[buttons.length-1][1]:escape);
this.modal.replaceChildren(h('div',{class:'box '+cls,role:'dialog','aria-modal':'true','aria-label':title},h('h2',{},title),text?h('p',{},text):null,body,h('div',{class:'row end'},buttons.map(([t,v,c],i)=>button(t,()=>end(v),{class:c||'',autofocus:i===0})))));
this.modal.hidden=false;this.hold(true);this.screen.inert=this.film.inert=true;const f=this.modal.querySelector('[autofocus]');f&&f.focus({preventScroll:true});this.modalClose=end;
});
}
key(e){
const f=document.activeElement,back=e.key==='Escape'||(e.key==='Backspace'&&!(f&&f.matches('textarea,select,input:not([type=checkbox])')));
if(!this.modal.hidden){if(back){this.modalEnd&&this.modalEnd();return true}return this.walk(e,this.modal)}
const fm=this.fm,inside=fm&&fm.shown&&fm.box.contains(f);if(fm&&fm.shown&&(e.key==='Escape'||back&&inside)){fm.close();const b=this.screen.hidden?null:this.screen.querySelector('[data-id="fm"]');if(b)b.focus({preventScroll:true});else if(inside)f.blur();return true}if(inside)return this.walk(e,fm.box);
if(this.screen.hidden)return false;if(this.onkey&&this.onkey(e))return true;
if(back&&this.back){this.sound.play('back');this.back();return true}return this.walk(e,this.screen);
}
walk(e,box){
const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],a=document.activeElement;if(!d||(a&&(a.matches('input:not([type=checkbox]),select,textarea,[role=slider]'))))return false;
const all=[...box.querySelectorAll('button:not([disabled]),input,select,a[href],[tabindex="0"]')].filter(b=>b.offsetParent&&!b.closest('[inert]'));if(!all.length)return false;if(!all.includes(a)){all[0].focus();return true}
const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let best=null,bd=1e9;for(const b of all)if(b!==a){const q=b.getBoundingClientRect(),dx=q.left+q.width/2-x,dy=q.top+q.height/2-y,along=dx*d[0]+dy*d[1],side=Math.abs(dx*d[1])+Math.abs(dy*d[0]);if(along<4)continue;const w=along+side*2.2;if(w<bd){bd=w;best=b}}
if(best){best.focus();this.sound.play('move')}return true;
}
home(o){
const s=this.app.save.data,point=id=>this.app.point&&this.app.point(id),item=(id,text,ic,act,note,cls='')=>h('button',{type:'button',class:'item '+cls,data:{id},onclick:e=>{this.sound.play('click');act(e)},onpointerenter:()=>point(id),onfocus:()=>point(id)},icon(ic),h('span',{},text),note?h('em',{},note):null);
const waiting=s.daily.list.filter(c=>!c.got&&c.have>=CHALLENGES.find(q=>q.id===c.id).goal).length;
this.show('home',[
h('div',{class:'left'},h('h1',{class:'title'},h('button',{type:'button',class:'logo',tabindex:'-1','aria-hidden':'true',html:logo(92),onclick:e=>o.logo(e)}),h('span',{html:wordmark(GAME.title)})),h('p',{class:'tag'},'Eight-ball after midnight.'),
h('nav',{'aria-label':'Main menu'},
h('button',{type:'button',class:'item big',data:{id:'play'},autofocus:true,onclick:()=>{this.sound.play('click');o.play()},onpointerenter:()=>point('play'),onfocus:()=>point('play')},icon('play'),h('span',{},'Play')),
o.again?item('again',o.again.text,'replay',o.again.act,o.again.note):null,
h('div',{class:'pair'},item('maps','Maps','map',o.maps),item('shop','Shop','shop',o.shop),item('locker','Inventory','locker',o.locker),item('cups','Achievements','cup',o.cups),item('challenges','Challenges','star',o.challenges,waiting?waiting+' ready':null),item('secrets','Secrets','book',o.secrets,this.app.save.found+'/30'),item('fm','24Z FM','radio',o.fm),item('settings','Settings','gear',o.settings),item('online','Multiplayer','people',()=>this.say('Multiplayer is coming soon. Not in this version.','',3),'Coming soon','soon'),item('credits','Credits','info',o.credits)))),
h('div',{class:'corner'},coins(s.coins),this.badge()),h('button',{type:'button',class:'dj8','aria-label':'A small 8-ball',html:logo(50),onclick:e=>o.dj8(e)}),o.lobby||null,
h('footer',{},h('b',{class:'beta'},'Beta'),h('button',{type:'button',class:'plain',onclick:()=>this.news()},`${GAME.version} · ${GAME.update}`),this.app.save.works?null:h('span',{class:'warn'},this.app.save.newer?'This browser holds a save from a newer version. Nothing will be changed in it.':'This browser does not let games save. Your progress lasts until you close the page.'))
],{cls:o.cls||'',focus:this.byKeys});
}
badge(){return this.app.save.found>=10?h('span',{class:'badge',role:'img',title:'10 secrets found','aria-label':'Brass badge: ten secrets found'},icon('star')):null}
news(){this.ask({title:'What is new',cls:'wide',body:h('div',{class:'news'},CHANGES.map(c=>[h('h3',{},`${c.version} · ${c.date}`),h('ul',{},c.list.map(t=>h('li',{},t)))]))})}
welcome(o){this.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(76)}),h('h2',{},'Good evening.'),h('p',{},'The table is free. New here, or do you know how to hold a cue?'),h('div',{class:'stack'},button('Learn in eight short lessons',o.learn,{class:'main',icon:'next',autofocus:true}),button('Play right away',o.play,{icon:'play'})),h('p',{class:'small'},`You start with $${START.coins+START.gift} of play money. The tutorial pays $${PAY.tutorial} and a cue. You can start it any time.`)),{back:o.play})}
modes(o){
const s=this.app.save.data;this.show('modes',[this.head('Choose your table',o.back),h('div',{class:'tiles'},MODES.map(m=>{
const best=m.id==='crazy'&&s.best.crazy?`Best ${fmt(s.best.crazy)}`:m.id==='china'&&s.best.china?`Best ${fmt(s.best.china)}`:m.id==='tutorial'?`${s.lessons.filter(Boolean).length} of ${s.lessons.length}`:m.id==='normal'&&s.stats.wins?`${s.stats.wins} won`:null;
if(m.locked)return h('div',{class:'tile locked',role:'group','aria-label':`${m.name}, coming soon`},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},`${m.name} — ${m.line}`),h('p',{},'Not in this version.')),h('button',{type:'button',class:'padlock','aria-label':'Look at the padlock',onclick:e=>o.lock(e)},icon('lock')));
return h('button',{type:'button',class:'tile',data:{id:m.id},autofocus:m.id===(s.last&&MODES.some(q=>q.id===s.last.mode&&!q.locked)?s.last.mode:'normal'),onclick:()=>{this.sound.play('click');o.pick(m.id)}},h('div',{class:'pic',html:preview(m.id)}),h('div',{class:'txt'},h('h3',{},m.name),h('p',{},m.line)),best?h('em',{},best):null)}))],{back:o.back});
}
setup(o){                                                              // who, and one rack or best of three
let rival=o.rival,best=o.best;const draw=()=>{this.show('setup',[this.head(o.name||'Normal',o.back),h('div',{class:'panel'},h('h3',{},'Against the computer'),h('div',{class:'pick'},RIVALS.map(r=>h('button',{type:'button',class:'card'+(r.id===rival?' on':''),'aria-pressed':String(r.id===rival),onclick:()=>{rival=r.id;this.sound.play('move');draw();this.screen.querySelector('.card.on').focus()}},h('b',{},r.name),h('span',{},r.line),h('em',{},`A win pays $${o.bonus}`)))),h('h3',{},'How long'),h('div',{class:'seg'},[[1,'One rack'],[3,'Best of three']].map(([n,t])=>h('button',{type:'button',class:n===best?'on':'','aria-pressed':String(n===best),onclick:e=>{best=n;this.sound.play('move');draw();this.screen.querySelector('.seg .on').focus()}},t))),
o.chaos?[h('h3',{},'Chaos intensity'),this.intensity(o.chaos)]:null,h('p',{class:'small'},o.chaos?'A real match with real rules. The events never take a ball that decides it, and every match can be finished.':'House rules: ball in hand after a foul. Call only the pocket for the 8.'),h('div',{class:'row end'},o.breaks?button('The Break Show: three breaks',o.breaks,{icon:'replay'}):null,button('Rack them up',()=>o.start(rival,best),{class:'main',icon:'play'})))],{back:o.back,focus:false});const m=this.screen.querySelector('.main');if(this.byKeys&&!this.screen.contains(document.activeElement))m.focus()};draw();
}
intensity(set){
const at=()=>LEVELS.reduce((b,l)=>Math.abs(l[0]-set.level)<Math.abs(b[0]-set.level)?l:b),line=h('p',{class:'small lvl','aria-live':'polite'},at()[1]+'.'),seg=h('div',{class:'seg chaosseg',role:'group','aria-label':'Chaos intensity'},LEVELS.map(l=>h('button',{type:'button',class:l===at()?'on':'','aria-pressed':String(l===at()),'aria-label':`${l[0]*100} percent: ${l[1]}`,onclick:e=>{set.level=l[0];this.app.save.write();this.sound.play('move');line.textContent=l[1]+'.';for(const b of seg.children){const on=b===e.currentTarget;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}}},l[0]*100+'%')));return h('div',{class:'intensity'},seg,line);
}
remote(o){
const tile=e=>{const no=o.can(e),off=no==='people'||no==='horror'||no==='map',n=o.seen[e.id]||0;return h('button',{type:'button',class:'ev'+(n?' seen':''),disabled:off,data:{id:e.id},onclick:()=>{this.sound.play('click');o.start(e.id)}},h('i',{},e.n?String(e.n):'+'),h('b',{},e.name),h('span',{},off?(no==='people'?'Background people are off':'Horror effects are off'):e.kind==='shot'?'With the next shot':e.kind==='hold'?'Before the next shot':n?`Seen ${n}×`:'Now'))};
const back=BACK.includes(o.room),here=EVENTS.filter(e=>e.maps&&(e.maps.includes(o.room)||back&&e.maps.includes('BACK')));
this.show('remote',[this.head('Chaos Remote',o.back,h('span',{})),h('div',{class:'panel scroll'},h('p',{class:'small'},'Press one and watch. What you start here does not count for achievements.'),this.intensity(o.set),here.length?[h('h3',{},'Only on this map'),h('div',{class:'evs'},here.map(tile))]:null,h('h3',{},'The 33 main events'),h('div',{class:'evs'},EVENTS.filter(e=>e.n).map(tile)),h('h3',{},'All together'),h('div',{class:'evs'},EVENTS.filter(e=>e.id==='dqbrainrot').map(tile)))],{back:o.back});
}
head(title,back,extra=null){return h('header',{},back?h('button',{type:'button',class:'round','aria-label':'Back',onclick:()=>{this.sound.play('back');back()}},icon('back')):null,h('h2',{},title),h('div',{class:'gap'}),extra||coins(this.app.save.data.coins))}
challenges(o){
const s=this.app.save,p=s.data.pin,[k,id]=p?p.split(':'):[],pin=p?ITEMS[k].find(i=>i.id===id):null;
this.show('challenges',[this.head('Challenges',o.back),h('div',{class:'panel'},h('p',{class:'small'},'Three new ones every day. No streaks, nothing to lose.'),h('div',{class:'list'},s.today().map(c=>{const q=CHALLENGES.find(x=>x.id===c.id),done=c.have>=q.goal;return h('div',{class:'job'+(done?' done':'')},h('div',{},h('b',{},q.text),h('div',{class:'bar',role:'img','aria-label':`${c.have} of ${q.goal}`},h('i',{css:`width:${clamp(c.have/q.goal,0,1)*100}%`})),h('span',{},`${fmt(c.have)} of ${fmt(q.goal)}`)),c.got?h('span',{class:'ok'},icon('check'),'Collected'):done?button('Collect $'+q.coins,()=>{const n=s.collect(c.id);if(n){this.sound.play('coin');this.challenges(o)}},{class:'main'}):coins(q.coins))})),
pin?h('div',{class:'pinned'},icon('pin'),h('div',{},h('b',{},pin.name),h('div',{class:'bar'},h('i',{css:`width:${clamp(s.data.coins/pin.price,0,1)*100}%`})),h('span',{},s.data.coins>=pin.price?'You can buy it now.':`$${fmt(pin.price-s.data.coins)} to go`)),button('Shop',o.shop)):h('p',{class:'small'},'Pin something in the Shop to see here how much you still need.'))],{back:o.back});
}
settings(o){return this.app.menus.settings(o)}
controls(){
const K=this.app.keys,k=(...ids)=>ids.map(i=>K.label(i)).join(' / '),all=i=>K.of(i).map(label).join(' or ')||'no key',rows=[['Mouse','Aim. Press, pull back, let go: shoot'],['Right of the screen','Power bar and Shoot button'],
[k('aimLeft','aimRight'),'Turn the aim'],[k('fine')+', hold','Precision aiming, and small steps'],[k('powerUp','powerDown'),'Power'],[all('shoot'),'Hold to charge, let go to shoot'],[all('shootBar'),'Shoot with the power on the bar, or confirm'],[k('spinUp','spinDown','spinLeft','spinRight'),'Spin'],[k('spinReset'),'Spin back to the middle'],[k('tiltUp','tiltDown'),'Raise or lower the back of the cue'],[all('next'),'Next ball, or next pocket for the 8'],[k('ball1')+' to '+k('ball9'),'Choose ball 1 to 9'],[k('ball10')+' to '+k('ball15'),'Choose ball 10 to 15'],[all('ball0'),'Choose the cue ball'],[all('inspect'),'Look at the remaining balls'],[all('reset'),'Reset the shot'],[all('guide'),'Aiming line'],[all('touch'),'Touch something in the room'],
[k('view')+' / '+k('overhead'),'Next camera, camera from above'],[k('camLeft','camRight','camUp','camDown'),'Turn and raise the camera'],[k('zoomIn','zoomOut','camReset'),'Zoom, and camera back to normal'],[k('chaos','cinema','memes','npcs'),'China Mode: events, cinema, memes, people'],[all('edit'),'Practice: move balls'],[all('spawn'),'Practice: new ball'],[all('remove'),'Practice: take the chosen ball away'],[k('undo','redo'),'Practice: undo and redo'],[all('tableReset'),'Practice: rack again'],[all('circle'),'Practice: circle for the cue ball'],[all('showMe'),'Tutorial: show me'],[k('mute','track','music'),'Music off, next track, pause the music'],[all('help'),'This list'],[all('settings'),'Settings'],[all('shop'),'Shop'],[all('maps'),'Maps'],[all('full'),'Full screen'],[all('pause'),'Cancel a drawn shot, or pause']],half=Math.ceil(rows.length/2);
return this.ask({title:'All keys',cls:'wider',body:h('div',{class:'keys2'},[rows.slice(0,half),rows.slice(half)].map(l=>h('table',{class:'keys'},l.map(([a,b])=>h('tr',{},h('th',{},a),h('td',{},b)))))),buttons:[['OK',true,'main'],['Change the keys','set']],escape:true}).then(v=>{if(v==='set'){const a=this.app,was=this.back,home=this.name==='home'||!this.name;a.menus.settings({back:home?()=>a.home():a.paused&&a.pauseShow?a.pauseShow:was||(()=>a.home()),tab:'keys'})}});
}
copySave(text=''){const t=text||this.app.save.export(),area=h('textarea',{readonly:true,rows:5,'aria-label':'Your save'});area.value=t;const p=this.ask({title:'Copy save',text:'This text is your whole save. Keep it somewhere, or paste it on another computer.',body:h('div',{class:'copy'},area,button('Copy',async e=>{const b=e.currentTarget.lastChild;area.select();try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{b.textContent=document.execCommand&&document.execCommand('copy')?'Copied':'Press Ctrl+C'}})),buttons:[['Done',true,'main']]});area.select();return p}
async loadSave(text=''){
const area=h('textarea',{rows:5,placeholder:'POOL24Z-1-…','aria-label':'Paste a save here'}),note=h('p',{class:'small',role:'status'},'Paste the text of a copied save.');area.addEventListener('input',()=>{const d=this.app.save.inspect(area.value);note.textContent=!area.value.trim()?'Paste the text of a copied save.':d?`Found: $${fmt(d.coins)}, ${Object.values(d.owned).reduce((a,l)=>a+l.length,0)} things, ${Object.keys(d.secrets).length} secrets.`:'This is not a complete save.'});
if(text){area.value=text;area.dispatchEvent(new Event('input'))}
const ok=await this.ask({title:'Load a save',text:'The save in this browser will be replaced. Copy it first if you want to keep it.',body:h('div',{class:'copy'},area,note),buttons:[['Replace my save',true,'main'],['Cancel',false]],escape:false});if(!ok)return;
if(this.app.save.import(area.value)){this.sound.play('coin');this.app.changed('all');this.say('Save loaded.','good')}else{this.sound.play('no');this.ask({title:'That did not work',text:'The text is not a complete save. Nothing was changed.'})}
}
pause(o){this.show('pause',h('div',{class:'box'},h('h2',{},'Paused'),h('p',{},o.text||''),h('div',{class:'stack'},button('Resume',o.resume,{class:'main',icon:'play',autofocus:true}),o.settings?button('Settings',o.settings,{icon:'gear'}):null,(o.extra||[]).map(([t,f,c])=>button(t,f,{icon:c})),button('Controls',()=>this.controls(),{icon:'info'}),o.restart?button(o.restartText||'Restart',o.restart,{icon:'replay'}):null,button('Exit',o.exit,{icon:'back'}))),{back:o.resume,cls:'over'})}
results(o){
const rows=o.lines||[];this.show('results',h('div',{class:'box '+(o.tone||'')},o.over?h('p',{class:'over'},o.over):null,h('h2',{},o.title),o.text?h('p',{},o.text):null,o.score?h('div',{class:'score'},o.score):null,
rows.length?h('table',{class:'pay'},rows.map(l=>h('tr',{},h('th',{},l.text),h('td',{},l.points!==undefined?fmt(l.points):'+$'+fmt(l.coins)))),o.total!==undefined?h('tr',{class:'sum'},h('th',{},o.paid===false?'Already paid':'Together'),h('td',{},coins(o.total))):null):null,
o.balance!==undefined?h('p',{class:'small'},`You have $${fmt(o.balance)}.`+(o.pin?' '+o.pin:'')):null,o.extra||null,h('div',{class:'row'},o.buttons.map(([t,act,c,ic],i)=>button(t,()=>{this.sound.play('click');act()},{class:c||'',icon:ic,autofocus:i===0})))),{cls:'over',back:o.back||null});
}
buildHud(){
const A=this.app,b=(cls,ic,text,act)=>h('button',{type:'button',class:'round '+cls,'aria-label':text,title:text,onclick:e=>{this.sound.play('click');act(e);if(!this.byKeys)e.currentTarget.blur()}},icon(ic));
this.cards=[h('div',{class:'card l'}),h('div',{class:'mid'}),h('div',{class:'card r'})];
this.views={cue:b('','cue','View down the cue',()=>A.act('view','cue')),wide:b('','wide','Broadcast view',()=>A.act('view','wide')),top:b('','top','Overhead view',()=>A.act('view','top'))};
this.replayB=b('replay','replay','Replay the last shot',()=>A.act('replay'));this.pinB=b('pin small','pin','Keep the spin after the shot',()=>A.act('pin'));
const ns=(t,o)=>{const e=document.createElementNS(SVG,t);for(const k in o)e.setAttribute(k,o[k]);return e},spin=this.spin=ns('svg',{viewBox:'-50 -50 100 100',class:'spin',role:'slider',tabindex:'0','aria-label':'Where the cue hits the ball','aria-valuenow':'0'});
spin.innerHTML='<defs><radialGradient id="sb" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf4"/><stop offset=".7" stop-color="#e3d9bf"/><stop offset="1" stop-color="#a89b7c"/></radialGradient></defs><circle r="46" fill="url(#sb)"/><circle r="26" fill="none" stroke="#0b1326" stroke-opacity=".35" stroke-dasharray="3 3"/><path d="M-9 0H9M0-9V9" stroke="#0b1326" stroke-opacity=".35"/><circle class="tiphint" r="10.5" fill="none" stroke="#12805f" stroke-width="3.5" hidden/><circle class="dot" r="7.5" fill="#2f7fd6" stroke="#0b1326" stroke-width="2"/>';this.dot=spin.querySelector('.dot');this.tipHint=spin.querySelector('.tiphint');
const tipAt=e=>{const r=spin.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100-50,y=(e.clientY-r.top)/r.height*100-50;A.act('spin',[x/52,-y/52])};spin.addEventListener('pointerdown',e=>{spin.setPointerCapture(e.pointerId);this.spinning=true;tipAt(e);e.preventDefault()});spin.addEventListener('pointermove',e=>{if(this.spinning)tipAt(e)});spin.addEventListener('pointerup',()=>{this.spinning=false});spin.addEventListener('pointercancel',()=>{this.spinning=false});spin.addEventListener('dblclick',()=>A.act('spin',[0,0]));
const power=this.power=ns('svg',{viewBox:'0 0 66 260',class:'power',role:'slider',tabindex:'0','aria-label':'Power','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'}),arc='M56 250Q6 130 56 10';
power.innerHTML=`<path d="${arc}" class="back"/><path d="${arc}" class="fill" pathLength="100"/><g class="ticks">${[.25,.5,.75].map(t=>{const y=250-240*t,x=(1-t)**2*56+2*t*(1-t)*6+t*t*56;return `<path d="M${x-11} ${y}h22"/>`}).join('')}</g><circle class="knob" r="7"/>`;this.fill=power.querySelector('.fill');this.knob=power.querySelector('.knob');
const powerAt=e=>{const r=power.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*260;A.act('power',clamp((250-y)/240,.01,1))};power.addEventListener('pointerdown',e=>{power.setPointerCapture(e.pointerId);this.powering=true;powerAt(e);e.preventDefault()});power.addEventListener('pointermove',e=>{if(this.powering)powerAt(e)});power.addEventListener('pointerup',()=>{this.powering=false});power.addEventListener('pointercancel',()=>{this.powering=false});
power.addEventListener('keydown',e=>{const d={ArrowUp:.01,ArrowRight:.01,ArrowDown:-.01,ArrowLeft:-.01,PageUp:.1,PageDown:-.1}[e.key];if(d){A.act('power',clamp((this.lastPower||0)+d,.01,1));e.preventDefault();e.stopPropagation()}});
this.pct=h('b',{class:'pct'},'0%');this.shootB=h('button',{type:'button',class:'btn main shoot',onclick:e=>{A.act('shoot');if(!this.byKeys)e.currentTarget.blur()}},h('span',{},'Shoot'));this.sideBox=h('div',{class:'sidebox'});
const lean=d=>()=>A.act('lean',d*Math.PI/36);this.tiltT=h('b',{},'0°');this.tiltBox=h('div',{class:'tiltbox',role:'group','aria-label':'How high the back of the cue is'},b('small','plus','Raise the back of the cue',lean(1)),this.tiltT,b('small','minus','Lower the back of the cue',lean(-1)));this.strip=h('div',{class:'strip'},this.stripA=h('p',{}),this.stripB=h('p',{}),this.stripC=h('p',{class:'pick1'}));this.ballBox=h('div',{class:'ballbox',hidden:true,role:'group','aria-label':'Balls on the table'});
put(this.hud,[h('div',{class:'top'},this.cards,b('pause','pause','Pause (Escape)',()=>A.act('pause'))),h('div',{class:'lcol'},this.views.cue,this.views.wide,this.views.top,h('hr'),b('small','plus','Zoom in (+)',()=>A.act('zoom',1.18)),b('small','minus','Zoom out (−)',()=>A.act('zoom',1/1.18)),this.replayB),h('div',{class:'spinbox'},spin,this.pinB),h('div',{class:'rcol'},power,this.pct,this.shootB),this.tiltBox,this.strip,this.ballBox,this.sideBox]);
}
tells(){
const K=this.app.keys,l=['view','overhead','pin','tiltUp','tiltDown','spinReset'].map(i=>K.label(i));this.set('tells',l,()=>{const put1=(e,text,k)=>{const s=k==='no key'?text:`${text} (${k})`;e.title=s;e.setAttribute('aria-label',s)},[v,o,p,u,d,x]=l;
put1(this.views.cue,'View down the cue',v);put1(this.views.wide,'Broadcast view',v);put1(this.views.top,'Overhead view',o);put1(this.pinB,'Keep the spin after the shot',p);put1(this.tiltBox.firstChild,'Raise the back of the cue',u);put1(this.tiltBox.lastChild,'Lower the back of the cue',d);this.spin.setAttribute('aria-label',`Where the cue hits the ball. Arrow keys move it${x==='no key'?'':`, ${x} puts it in the middle`}.`)});
}
set(part,key,fn){const k=JSON.stringify(key??null);if(this.hudKey[part]===k)return;this.hudKey[part]=k;fn()}
play(s){
if(this.hud.hidden){this.hud.hidden=false;this.app.layout()}this.tells();
const card=(n,c)=>this.set('c'+n,c,()=>{const e=this.cards[n];e.hidden=!c;if(!c)return;e.className=(n===1?'mid':'card '+(n?'r':'l'))+(c.on?' on':'')+(c.cls?' '+c.cls:'');e.replaceChildren();put(e,[c.name?h('div',{class:'who'},h('b',{},c.name),c.note?h('span',{},c.note):null):null,c.balls?h('div',{class:'chips'},c.balls.map(b=>chip(b[0],{off:b[1]}))):null,c.big!==undefined?h('div',{class:'big'},c.big):null,c.text?h('p',{},c.text):null,c.facts?h('dl',{class:'facts'},c.facts.map(([k,v,b])=>h('div',{},h('dt',{},k),h('dd',{class:b?'hit':''},b?chip(b):null,b&&!v?`Ball ${b}`:v)))):null,c.dots?h('div',{class:'dots',...(c.title?{title:c.title,role:'img','aria-label':c.title}:{})},c.dots.map(d=>h('u',{class:d}))):null])});
card(0,s.left);card(1,this.flash||s.mid);card(2,s.right);
this.set('view',[s.view,s.replay,s.pin,s.hide],()=>{for(const k in this.views){this.views[k].classList.toggle('on',s.view===k);this.views[k].setAttribute('aria-pressed',String(s.view===k))}this.replayB.hidden=!s.replay;this.pinB.classList.toggle('on',!!s.pin);this.pinB.setAttribute('aria-pressed',String(!!s.pin));const no=s.hide||[];this.hud.querySelector('.spinbox').hidden=no.includes('spin');this.hud.querySelector('.rcol').hidden=no.includes('power');this.hud.querySelector('.lcol').hidden=no.includes('views')});
const p=Math.round((s.live??s.power)*100);if(p!==this.shown||this.pulling!==s.pulling){this.shown=p;this.pulling=s.pulling;const t=p/100;this.fill.style.strokeDasharray=`${p} 200`;this.knob.setAttribute('cx',(1-t)**2*56+2*t*(1-t)*6+t*t*56);this.knob.setAttribute('cy',250-240*t);this.pct.textContent=p+'%';this.power.setAttribute('aria-valuenow',p);this.power.classList.toggle('hot',!!s.pulling)}this.lastPower=s.power;
this.dot.setAttribute('cx',(s.side*52).toFixed(1));this.dot.setAttribute('cy',(-s.up*52).toFixed(1));this.set('tip',[Math.round(s.side*20),Math.round(s.up*20)],()=>this.spin.setAttribute('aria-valuetext',s.side||s.up?`${s.up>0?'top':'bottom'} ${Math.abs(Math.round(s.up*200))}%, ${s.side>0?'right':'left'} ${Math.abs(Math.round(s.side*200))}%`:'middle'));
this.set('hint',[s.hint??null],()=>{const on=s.hint!=null;this.tipHint.toggleAttribute('hidden',!on);if(on)this.tipHint.setAttribute('cy',(-s.hint*52).toFixed(1))});
this.lower(s);this.set('shoot',[s.shoot],()=>{this.shootB.disabled=!s.shoot});
this.set('foot',[(s.foot||[]).map(f=>[f[0],f[2],f[3]])],()=>{if(!this.line.classList.contains('on'))this.line.classList.add('gone');this.foot.replaceChildren();put(this.foot,(s.foot||[]).map(([t,act,c,ic])=>button(t,e=>{this.sound.play('click');act();if(!this.byKeys&&e.currentTarget)e.currentTarget.blur()},{class:c||'',icon:ic})))});
}
lower(s){
const no=s.hide||[],off=no.includes('strip'),spin=no.includes('spin');this.set('low',[off,spin],()=>{this.strip.hidden=off;this.tiltBox.hidden=spin});
const deg=Math.round((s.tilt||0)*180/Math.PI);this.set('deg',[deg],()=>{this.tiltT.textContent=deg+'°';this.tiltBox.classList.toggle('up',deg>0)});
if(!off){const t=Math.floor(s.time||0),c=s.chaos;this.set('sa',[s.mode,c],()=>{this.stripA.textContent=s.mode+(c===undefined?'':c?` · chaos ${c}%`:' · chaos off')});this.set('sb',[t,s.rest],()=>{this.stripB.textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')} · ${s.rest} ball${s.rest===1?'':'s'} left`});
this.set('sc',[s.sel,s.ok],()=>{this.stripC.replaceChildren();if(s.sel>0)put(this.stripC,[chip(s.sel),h('span',{class:s.ok?'':'bad'},s.ok?'legal target':'not legal now')]);else if(s.sel===0)put(this.stripC,[chip(0),h('span',{},'cue ball')])})}
this.set('balls',[s.balls,s.sel],()=>{const l=s.balls;this.ballBox.hidden=!l;if(!l)return;this.ballBox.replaceChildren();put(this.ballBox,[h('p',{},'Balls on the table. ',h('small',{},'A bright ring: may be hit first.')),h('div',{},l.map(([id,gone,ok])=>h('button',{type:'button',class:(ok&&!gone?'ok ':'')+(s.sel===id?'on':''),disabled:gone,'aria-label':`Ball ${id}, ${gone?'potted':ok?'may be hit first':'not first'}`,onclick:e=>{this.app.stage.chooseBall&&this.app.stage.chooseBall(id);if(!this.byKeys)e.currentTarget.blur()}},chip(id,{off:gone}))))])});
const K=this.app.keys,l=s.hints;this.set('hints',[l&&l.map(([ids,t])=>[ids.map(i=>K.label(i)),t])],()=>{this.tips.replaceChildren();if(l)put(this.tips,l.map(([ids,t])=>h('span',{},[...new Set(ids.map(i=>K.label(i)))].map(x=>h('kbd',{},x)),t)))});
}
hideHud(){this.hud.hidden=true;this.tips.replaceChildren();this.sideBox.replaceChildren();this.foot.replaceChildren();this.hudKey={};this.say('')}
area(){
if(this.hud.hidden)return [0,0,0,0];const w=innerWidth,b=s=>{const e=this.hud.querySelector(s);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width?r:null},t=b('.top'),l=b('.lcol'),r=b('.rcol'),sp=b('.spinbox'),side=this.sideBox.childElementCount?this.sideBox.getBoundingClientRect():null;
const narrow=w<620;return [Math.max(l?l.right+4:0,!narrow&&sp?sp.right+4:0,side&&side.left<w/2&&!narrow?side.right+8:0),(t?t.bottom:0)+4,r?w-r.left+2:0,this.deckRoom??(narrow?90:62)];
}
say(text,tone='',seconds=4.5){clearTimeout(this.sayT);this.line.className=tone;this.line.textContent=text;this.line.classList.toggle('on',!!text);if(text&&seconds)this.sayT=setTimeout(()=>this.line.classList.remove('on'),seconds*1000);this.place()}
place(){const l=this.line,on=l.classList.contains('on'),s=this.root.style,c=this.root.querySelector('.secret');if(on||!this.caps.childElementCount)s.setProperty('--msg',on?l.offsetHeight+6+'px':'0px');if(c)s.setProperty('--below',c.offsetTop+c.offsetHeight+8+'px');else s.removeProperty('--below')}
pop(text,x,y,tone=''){const [l,t,r]=this.area();x=Math.max(l+24,Math.min(innerWidth-r-24,x));y=Math.max(t+44,y);const e=h('div',{class:'pop '+tone,css:`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px`},text);this.extra.append(e);setTimeout(()=>e.remove(),1500);return e}
caption(text){if(!this.app.save.data.settings.captions)return;this.place();const was=this.caps.lastElementChild,e=h('span',{},text);if(was&&was.textContent===text)was.remove();this.caps.append(e);while(this.caps.childElementCount>3)this.caps.firstChild.remove();setTimeout(()=>e.remove(),3600)}
numbers(list){const t=this.tags;while(t.childElementCount<list.length)t.append(h('i',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){const s=`translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px)`;if(e.style.transform!==s)e.style.transform=s;const c=(b.id>8?'s':'')+(b.on?' on':'');if(e.textContent!==String(b.id)||e.className!==c){e.textContent=b.id;e.className=c}}})}
labels(list){const t=this.words;if(!list.length&&!t.childElementCount)return;while(t.childElementCount<list.length)t.append(h('span',{}));[...t.children].forEach((e,i)=>{const b=list[i];e.hidden=!b;if(b){if(e.className!==(b.cls||''))e.className=b.cls||'';if(e.textContent!==b.text){e.textContent=b.text;e.wide=0}let x=b.x;if(b.to!==undefined){const w=(e.wide||(e.wide=e.offsetWidth))/2+6;x=Math.max(b.from+w,Math.min(b.to-w,x))}e.style.transform=`translate(${x.toFixed(1)}px,${b.y.toFixed(1)}px) translate(-50%,-50%)`}})}
cinema(dest){this.cine=this.cine||new Loader(this);this.cine.still=!this.app.save.data.settings.motion||!this.app.more.chaos.animations;this.cine.onrare=k=>this.app.rareLoad&&this.app.rareLoad(k);this.cine.show(dest);if(this.app.radio)this.app.radio.go('load')}
loading(text,k=0,thin=false){if(this.cine&&this.cine.open){this.cine.set(k,text);return}if(this.loadBox===undefined||!this.loadBox.isConnected)this.root.append(this.loadBox=h('div',{id:'load',role:'status'},h('div',{class:'spin8',html:logo(72)}),h('b',{}),h('div',{class:'bar'},h('i'))));this.loadBox.className=thin?'thin':'';this.loadBox.querySelector('b').textContent=text;this.loadBox.querySelector('i').style.width=Math.round(k*100)+'%';this.loadBox.hidden=false}
loaded(){if(this.loadBox)this.loadBox.hidden=true;if(this.cine&&this.cine.open&&!this.cineHold)this.cine.hide()}
}
return {UI,button,chip,coins,fmt}});
def('input.js',()=>{
const {spell}=$('keys.js');
class Hands{
constructor(app,el){
this.app=app;this.el=el;this.held=new Set();this.p={x:innerWidth/2,y:innerHeight/2,dx:0,dy:0,touch:false,sx:0,sy:0,down:false,inside:false};this.id=null;
const p=this.p,at=e=>{p.dx=e.clientX-p.x;p.dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.touch=e.pointerType==='touch';p.shift=e.shiftKey},stage=()=>app.stage;
el.addEventListener('pointerdown',e=>{
if(e.button>0||this.id!==null)return;app.sound.unlock();at(e);p.dx=p.dy=0;p.sx=p.x;p.sy=p.y;p.down=true;this.id=e.pointerId;try{el.setPointerCapture(e.pointerId)}catch{}if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();const s=stage();s&&s.down&&s.down(p);e.preventDefault();
});
el.addEventListener('pointermove',e=>{if(this.id!==null&&e.pointerId!==this.id)return;p.inside=true;at(e);const s=stage();if(!s)return;if(p.down)s.drag&&s.drag(p);else if(!p.touch)s.hover&&s.hover(p)});
el.addEventListener('pointerup',e=>{if(e.pointerId!==this.id)return;at(e);this.id=null;p.down=false;const s=stage();s&&s.up&&s.up(p)});
el.addEventListener('pointercancel',()=>this.drop());el.addEventListener('pointerleave',()=>{p.inside=false});el.addEventListener('contextmenu',e=>e.preventDefault());
el.addEventListener('wheel',e=>{const s=stage();if(s&&s.wheel){s.wheel(e.deltaY);e.preventDefault()}},{passive:false});
addEventListener('keydown',e=>{
const typing=e.target&&e.target.matches&&e.target.matches('textarea,input:not([type=range]):not([type=checkbox]),select'),k=e.key.length===1?e.key.toLowerCase():e.key,say=spell(e);
if(app.grabKey&&say&&say!=='Shift'){app.grabKey(say);e.preventDefault();return}   // the settings wait for a new key
if(e.ctrlKey||e.metaKey||e.altKey){const s=app.stage,a=!typing&&!app.ui.open&&s&&s.places&&app.keys.find(say,s.places());if(a){app.sound.unlock();s.perform(a,e);e.preventDefault()}return}
app.sound.unlock();if(!typing){this.held.add(k);app.keys.down(say)}if(app.key(e,k,typing,say))e.preventDefault();
});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;this.held.delete(k);app.keys.up(spell(e)||k);if(k==='Shift')app.keys.up('Shift');const s=stage();if(s&&s.keyup)s.keyup(e,k)});
addEventListener('blur',()=>this.drop());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.drop()});
}
drop(){this.id=null;this.p.down=false;this.held.clear();this.app.keys.clear();const s=this.app.stage;s&&s.drop&&s.drop()}
}
return {Hands}});
def('replay.js',()=>{
const {PHYSICS:P}=$('data.js');
const {clamp}=$('math.js');
const {Sim,Ticker,cueSpeed}=$('physics.js');
const LEAD=.7,EVERY=60;                                          // seconds of cue movement before the hit; steps between two copies
class Film{
constructor(sim,cmd,o={}){this.start=new Sim().copy(sim);this.cmd={...cmd};this.keys=[];this.log=[];this.steps=0;Object.assign(this,o)}
step(sim){this.steps++;if(this.steps%EVERY===0&&this.keys.length<120){const k=new Sim().copy(sim);k.stepNo=this.steps;this.keys.push(k)}}
end(log){this.log=log.slice();return this}
get length(){return this.steps*P.step}
}
class Projector{
constructor(film){this.film=film;this.sim=new Sim();this.tick=new Ticker(this.sim);this.speed=1;this.playing=true;this.seek(-LEAD)}
get length(){return this.film.length}
seek(t){
const f=this.film;this.t=clamp(t,-LEAD,f.length);const want=Math.max(0,Math.round(this.t/P.step));let key=null;for(const k of f.keys)if(k.stepNo<=want)key=k;
this.sim.copy(key||f.start);this.n=key?key.stepNo:0;this.struck=!!key;if(!key&&this.t>=0)this.strike();while(this.n<want){this.sim.step();this.n++}this.tick.sync();return this;
}
strike(){const c=this.film.cmd;this.sim.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);this.struck=true}
run(dt){
if(!this.playing)return [];const from=this.t,f=this.film;let t=this.t+dt*this.speed;if(t>=f.length){t=f.length;this.playing=false}
if(!this.struck&&t>=0){this.strike();this.tick.sync()}
if(this.struck&&t>0){this.tick.run(t-Math.max(0,from),()=>{this.n++;return this.n<f.steps})}
this.t=t;return f.log.filter(e=>e.t>=(from<0&&t>=0?-1:from)&&(e.t<t||!this.playing)&&!(from>=0&&e.t<from));
}
at(i,out){return this.tick.at(i,out)}
}
return {EVERY,Film,LEAD,Projector}});
def('play.js',()=>{
const {PHYSICS:P}=$('data.js');
const {clamp,mix,deg,wrap,random,Q,TAU,smooth}=$('math.js');
const {R,HX,HZ,HEAD,POCKETS,free,nearestFree}=$('table.js');
const {Sim,Ticker,look,cueSpeed,MOVING,POTTED}=$('physics.js');
const {RAIL_TOP,trayPlace,TRAY,EX,EZ}=$('model.js');
const {Film,LEAD}=$('replay.js');
const MINT=[127,227,196],HOT=[255,106,43],GOLD=[255,196,60];   // gold: what a ball really did
const GAP=.0085,DRAW=.3,STEEP=deg(42);
const MOST=deg(60);                                            // how far somebody can raise the back of the cue
function inTray(sim,list,i,clock){
const k=list.findIndex(b=>b.id===i);if(k<0)return null;const [x,y,z]=trayPlace(k),far=Math.max(0,TRAY.x+.9-x-Math.max(0,clock-list[k].t-.25)*.62),r=sim.r[i]||R;
const q=Q.mul(Q.axis(0,0,1,far/r),Q.euler(-.22,(i*37%7-3)*.08,(i*53%9-4)*.07));sim.q.set(q,i*4);return [x+far,y,z];
}
function steepness(sim,x,z,angle,up){
const dx=Math.cos(angle),dz=Math.sin(angle),tip=R+up*R;let e=deg(2.4);
for(let q=.05;q<1.44;q+=.05){const px=x-dx*q,pz=z-dz*q;if((Math.abs(px)>HX-.01||Math.abs(pz)>HZ-.01)&&Math.abs(px)<EX+.02&&Math.abs(pz)<EZ+.02)e=Math.max(e,Math.atan((RAIL_TOP+.0165-tip)/q))}
for(let i=1;i<16;i++)if(sim.on(i)){const rx=sim.x[i]-x,rz=sim.z[i]-z,along=-(rx*dx+rz*dz),side=Math.abs(rx*dz-rz*dx);if(along>.02&&along<1.45&&side<sim.r[i]+.014)e=Math.max(e,Math.atan((sim.r[i]*2+.011-tip)/along))}
return Math.min(e,STEEP);
}
function cuePose(id,x,y,z,angle,side,up,e,gap,o={}){
const r=o.r||R,l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1,s=side*k*r,u=up*k*r,deep=Math.sqrt(Math.max(0,r*r-s*s-u*u)),c=Math.cos(e),n=Math.sin(e),ax=Math.cos(angle),az=Math.sin(angle),d=[ax*c,-n,az*c],g=deep+gap;
return {id,x:x-d[0]*g-az*s+ax*n*u,y:y-d[1]*g+c*u,z:z-d[2]*g+ax*s+az*n*u,dx:d[0],dy:d[1],dz:d[2],alpha:1,...o};
}
const strokeGap=(t,power)=>{const back=GAP+DRAW*power*.9+.02,hit=.14-.07*power;return t>-hit?back*(1-((t+hit)/hit)**1.8):t<-LEAD+.1?GAP:mix(GAP,back,smooth(-LEAD+.1,-hit-.06,t))};
class Play{
constructor(app){
this.app=app;this.sim=new Sim();this.tick=new Ticker(this.sim);this.probe=new Sim();this.probe.lite=true;this.rolled=[];this.films=[];this.clock=0;this.steep=deg(3);
this.phase='off';this.power=.4;this.pulled=0;this.side=0;this.up=0;this.tilt=0;this.pin=false;this.angle=0;this.pocket=-1;this.call=false;this.legal=null;this.who=null;this.spot=[HEAD,0];this.hand=false;this.alpha=0;this.cueId='maple';this.heard=0;this.after=null;this.until=null;this.line=null;this.key='';this.paths=null;
}
lay(list,seed=1,{keep=false,face=false}={}){
const s=this.sim,rnd=random(seed^77);for(let i=0;i<16;i++){s.take(i);if(s.r[i]!==R)s.size(i,R)}for(const b of list){s.put(b.id,b.x,b.z);if(b.q)s.q.set(b.q,b.id*4);else this.tumble(b.id,rnd,face)}
if(!keep)this.rolled=[];this.tick.sync();this.phase='off';this.key='';this.paths=null;this.heard=s.log.length;
}
tumble(i,rnd,face=false){this.sim.q.set(face?Q.mul(Q.axis(0,1,0,.3+(rnd()-.5)*.5),Q.euler(-.85+(rnd()-.5)*.3,0,(rnd()-.5)*.4)):Q.mul(Q.axis(0,1,0,rnd()*TAU),Q.euler(-.5-rnd()*.75,0,(rnd()-.5)*.9)),i*4)}
fillTray(ids){this.rolled=ids.map(id=>({id,t:-99}));for(const id of ids)this.sim.state[id]=POTTED}
put(i,x,z){this.rolled=this.rolled.filter(b=>b.id!==i);this.sim.put(i,x,z);this.tick.sync();this.key=''}
balls(){const s=this.sim,o=[];for(let i=0;i<16;i++)if(s.on(i))o.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)].map(v=>Math.round(v*1e5)/1e5)});return o}
turn(o){
this.who=o;this.legal=o.legal||null;this.call=!!o.eight;this.pocket=-1;this.cueId=o.cue||'maple';this.pulled=0;this.key='';this.hand=o.hand||false;if(!this.pin){this.side=0;this.up=0;this.tilt=0}
if(o.hand){this.pick()}else{this.phase='aim';if(!o.keep)this.faceNearest()}
}
pick(){const s=this.sim,k=this.hand==='kitchen',r=s.r[0];let p=s.on(0)?[s.x[0],s.z[0]]:this.spot;s.take(0);if(!free(s,p[0],p[1],{kitchen:k,r}))p=nearestFree(s,k?HEAD:p[0],k?0:p[1],{kitchen:k,r});this.spot=p;this.spotOk=!s.fx||!s.fx.free||s.fx.free(p[0],p[1],r);this.phase='place'}
move(x,z){const k=this.hand==='kitchen',r=this.sim.r[0];x=clamp(x,-HX+r+.0005,(k?HEAD:HX-r-.0005));z=clamp(z,-HZ+r+.0005,HZ-r-.0005);this.spot=[x,z];const q=this.sim.fx;this.spotOk=free(this.sim,x,z,{kitchen:k,r})&&(!q||!q.free||q.free(x,z,r))}
confirm(){if(this.phase!=='place'||!this.spotOk)return false;this.put(0,...this.spot);this.sim.y[0]=this.sim.r[0];this.phase='aim';this.faceNearest();return true}
faceNearest(){
const s=this.sim,x=s.x[0],z=s.z[0];let best=null,d=1e9;for(const i of this.legal||[...Array(15).keys()].map(i=>i+1))if(s.on(i)){const l=Math.hypot(s.x[i]-x,s.z[i]-z),a=Math.atan2(s.z[i]-z,s.x[i]-x),h=look(s,x,z,a),w=l+(h.ball===i?0:3);if(w<d){d=w;best=a}}
this.angle=best===null?0:best;this.key='';
}
get aiming(){return this.phase==='aim'||this.phase==='pull'}
aimAt(x,z){const s=this.sim,dx=x-s.x[0],dz=z-s.z[0];if(Math.hypot(dx,dz)>s.r[0]*.9)this.angle=Math.atan2(dz,dx)}
nudge(a){if(this.phase==='aim')this.angle=wrap(this.angle+a)}
spin(side,up){const l=Math.hypot(side,up),k=l>P.tipLimit?P.tipLimit/l:1;this.side=side*k;this.up=up*k}
lean(a){this.tilt=clamp(a,0,MOST)}
pull(p){if(this.phase!=='aim'&&this.phase!=='pull')return;this.phase='pull';this.pulled=clamp(p,0,1)}
letGo(){if(this.phase!=='pull')return false;const p=this.pulled;this.charge=0;if(p<.03){this.cancel();return false}return this.shoot(p)}
cancel(){if(this.phase==='pull'){this.phase='aim';this.pulled=0;this.charge=0;return true}return false}
hold(on){if(on&&this.phase==='aim'){this.phase='pull';this.charge=1e-4;this.pulled=0}else if(!on&&this.charge)this.letGo()}
shoot(power=this.power){
if(!this.aiming)return false;if(this.call&&this.pocket<0){this.cancel();this.app.needPocket&&this.app.needPocket();return false}
if(this.app.mayShoot&&this.app.mayShoot()===false){this.cancel();return false}
this.shot={angle:this.angle,power:clamp(power,.03,1),side:this.side,up:this.up,tilt:this.tilt,pocket:this.pocket};this.gap0=Math.max(this.gap||GAP,GAP+.02);this.phase='stroke';this.t=0;return true;
}
auto(cmd,{fast=false}={}){this.plan=cmd;this.phase='show';this.t=0;this.from=this.angle;this.fast=fast;this.pocket=cmd.pocket??-1;this.side=0;this.up=0;this.tilt=0}
hit(){
const c=this.shot,s=this.sim;this.film=new Film(s,c,{cue:this.cueId,rolled:this.rolled.map(b=>({id:b.id,t:-99})),steep:this.steep,clock:this.clock});
s.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);this.heard=0;this.tick.sync();this.phase='roll';this.t=0;this.quiet=0;this.where=[s.x[0],s.z[0]];this.paths=this.wantPaths?{cue:[[s.x[0],s.z[0]]],ball:[],id:0}:null;this.app.struck&&this.app.struck(c);
}
update(dt){
this.clock+=dt;const s=this.sim;
if(this.charge&&this.phase==='pull'){this.charge+=dt/1.7;const c=this.charge%2;this.pulled=c<1?c:2-c}
if(this.phase==='show'){
this.t+=dt*(this.fast?3.2:1);const c=this.plan,k=smooth(0,.55,this.t);this.angle=this.from+wrap(c.angle-this.from)*k;this.side=c.side*k;this.up=c.up*k;this.pulled=c.power*smooth(.75,1.3,this.t);
if(this.t>1.42){this.angle=c.angle;this.side=c.side;this.up=c.up;this.shot={angle:c.angle,power:c.power,side:c.side,up:c.up,pocket:this.pocket};this.gap0=this.gap;this.phase='stroke';this.t=0;this.pulled=0}
}else if(this.phase==='stroke'){
this.t+=dt;const T=.14-.07*this.shot.power;this.gap=this.gap0*(1-Math.min(1,this.t/T)**1.8);if(this.t>=T){this.gap=0;this.hit()}
}else if(this.phase==='roll'){
this.t+=dt;let n=0;this.tick.run(dt,()=>{this.film.step(s);if(this.paths&&++n%2===0)this.trace();return !(this.until&&this.until(s))});this.listen();if(this.phase!=='roll')return;
if(this.t>38)for(let i=0;i<16;i++)if(s.state[i]===MOVING&&(this.t>48||Math.hypot(s.vx[i],s.vz[i])<.02))s.rest(i);
if(!s.busy){this.quiet+=dt;if(this.quiet>.32){this.phase='off';if(!this.pin){this.side=0;this.up=0;this.tilt=0}this.film.end(s.log);this.films.push(this.film);if(this.films.length>2)this.films.shift();const f=this.after;f&&f(s.log,this.shot,this.film)}}
}
const see=this.aiming||this.phase==='show'||this.phase==='stroke'||(this.phase==='roll'&&this.t<.12);this.alpha=clamp(this.alpha+(see?dt*6:-dt*4.5),0,1);
}
listen(){const s=this.sim;while(this.heard<s.log.length){const e=s.log[this.heard++];if(e.type==='down'&&e.a>0)this.rolled.push({id:e.a,t:this.clock});this.app.heard&&this.app.heard(e,s)}}
trace(){const s=this.sim,p=this.paths,add=(l,i)=>{const q=l[l.length-1],x=s.x[i],z=s.z[i];if(!q||Math.hypot(q[0]-x,q[1]-z)>.012)l.push([x,z])};if(s.on(0))add(p.cue,0);if(!p.id){const h=s.log.find(e=>e.type==='hit'&&e.a===0);if(h)p.id=h.b}if(p.id&&s.on(p.id))add(p.ball,p.id)}
promise(long=1){
const s=this.sim,key=[this.angle.toFixed(5),this.power.toFixed(2),this.side.toFixed(2),this.up.toFixed(2),this.tilt.toFixed(2),s.x[0].toFixed(4),s.z[0].toFixed(4),long,s.r[0]].join();if(key===this.key)return this.line;this.key=key;if(s.fx||this.tilt*Math.abs(this.side)>.03)return this.line=this.trail(long);
const h=look(s,s.x[0],s.z[0],this.angle),g=this.probe,o=this.line={...h,cue:[],obj:null,legal:h.ball<0||!this.legal||this.legal.includes(h.ball)};
for(let i=0;i<16;i++)g.take(i);g.r.set(s.r);g.m.set(s.m);g.wall.set(s.wall);g.put(0,s.x[0],s.z[0]);if(h.ball>0)g.put(h.ball,s.x[h.ball],s.z[h.ball]);g.fx=null;g.strike(this.angle,cueSpeed(this.power),this.side,this.up,this.tilt);
let met=-1,went=0,px=0,pz=0;const reach=.56*long;for(let n=0;n<1400&&g.on(0)&&g.busy;n++){
const v=[g.vx[0],g.vz[0]];g.step();if(met<0){if(g.log.some(e=>e.type==='hit'||e.type==='rail'||e.type==='jaw')){met=n;o.cue.push([h.x,h.z]);px=h.x;pz=h.z;if(h.ball>0){const l=Math.hypot(g.vx[h.ball],g.vz[h.ball]);if(l>.001)o.obj=this.short([g.vx[h.ball]/l,g.vz[h.ball]/l,clamp(l/Math.hypot(...v)*.5,.08,.42)*long],h.ball)}}continue}
const x=g.x[0],z=g.z[0],d=Math.hypot(x-px,z-pz);if(d>.02){went+=d;o.cue.push([x,z]);px=x;pz=z;if(went>reach)break}if(n-met>130)break;
}
return o;
}
short(o,i){const s=this.sim,l=look(s,s.x[i],s.z[i],Math.atan2(o[1],o[0]),{r:s.r[i],skip:i});o[2]=Math.max(.012,Math.min(o[2],l.t-.004));return o}
trail(long){
const s=this.sim,g=this.probe,h={x:s.x[0],z:s.z[0],t:0,ball:-1,cue:[],obj:null,legal:true,lead:[[[s.x[0],s.z[0]]]]};g.copy(s);g.strike(this.angle,cueSpeed(this.power),this.side,this.up,this.tilt);let met=false,went=0,px=s.x[0],pz=s.z[0],after=0;
for(let n=0;n<1100&&g.on(0)&&g.busy;n++){
const from=g.log.length,sp=Math.hypot(g.vx[0],g.vz[0]);g.step();
if(!met){
let l=h.lead[h.lead.length-1];for(const e of g.log.slice(from)){if(e.a!==0)continue;if(e.type==='portal'){const p=g.fx.d.p[e.b];l.push([p.x,p.z]);h.lead.push(l=[[e.x,e.z]]);px=e.x;pz=e.z}else if(e.type==='post'||e.type==='train')l.push([e.x,e.z]);else if(['hit','rail','jaw','pot'].includes(e.type)){l.push([e.x,e.z]);h.x=px=e.x;h.z=pz=e.z;h.cue.push([px,pz]);met=true;if(e.type==='hit'){h.ball=e.b;const v=Math.hypot(g.vx[e.b],g.vz[e.b]);if(v>.001)h.obj=this.short([g.vx[e.b]/v,g.vz[e.b]/v,clamp(v/Math.max(sp,.01)*.5,.08,.42)*long],e.b)}break}}
if(met)continue;const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.03){l.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0]}continue;
}
const d=Math.hypot(g.x[0]-px,g.z[0]-pz);if(d>.25){px=g.x[0];pz=g.z[0];break}if(d>.02){went+=d;h.cue.push([g.x[0],g.z[0]]);px=g.x[0];pz=g.z[0];if(went>.56*long)break}if(++after>130)break;
}
if(!met){h.x=g.x[0];h.z=g.z[0];h.lead[h.lead.length-1].push([h.x,h.z])}h.t=met?9:9;return h;
}
forecast(power=this.power){
const key='f'+[this.angle.toFixed(5),power.toFixed(3),this.side.toFixed(2),this.up.toFixed(2),this.tilt.toFixed(2)].join()+this.balls().map(b=>b.x.toFixed(3)+b.z.toFixed(3)).join('');if(key===this.fkey)return this.plan2;this.fkey=key;
const g=this.probe;g.copy(this.sim);g.strike(this.angle,cueSpeed(power),this.side,this.up,this.tilt);const o=this.plan2={cue:[[g.x[0],g.z[0]]],ball:[],id:0,end:null};
for(let n=0;n<1500&&g.busy;n++){g.step();if(n%4===0){if(g.on(0))o.cue.push([g.x[0],g.z[0]]);if(!o.id){const h=g.log.find(e=>e.type==='hit'&&e.a===0);if(h)o.id=h.b}if(o.id&&g.on(o.id))o.ball.push([g.x[o.id],g.z[o.id]])}}
o.end=g.on(0)?[g.x[0],g.z[0]]:null;return o;
}
poseCue(dt){
const s=this.sim,id=this.cueId;if(this.alpha<=0||this.phase==='place')return null;const want=this.aiming||this.phase==='show'?Math.max(this.tilt,steepness(s,s.x[0],s.z[0],this.angle,this.up)):this.steep;this.steep=this.cueWas===undefined?want:mix(this.steep,want,1-Math.exp(-14*dt));this.cueWas=1;
let gap=this.gap||0,x=s.x[0],z=s.z[0];if(this.aiming||this.phase==='show'){const p=this.pulled,sway=p>0?0:Math.sin(this.clock*1.7)*.0024;gap=this.gap=mix(this.gap??GAP,GAP+p*DRAW+sway,1-Math.exp(-28*dt))}
else if(this.phase==='roll'){[x,z]=this.where;gap=-Math.min(.05,this.t*.6)*(this.shot.up<0?.35:1)}
else if(this.phase==='off')return null;
return cuePose(id,x,s.r[0],z,this.angle,this.side,this.up,this.steep+(this.phase==='roll'?this.t*.25:0),gap,{alpha:this.alpha,r:s.r[0]});
}
paint(v,o){
const f=v.flats,s=this.sim,g=v.guide,person=o.own!==false,t=this.clock;
if(this.phase==='place'){
const [x,z]=this.spot,k=this.hand==='kitchen',r=s.r[0],ok=this.spotOk;if(k)f.box((-HX+HEAD)/2,0,(HX+HEAD)/2-.006,HZ-.006,MINT,.13);f.box(k?(-HX+HEAD)/2:0,0,(k?(HX+HEAD)/2:HX)-.006,HZ-.006,MINT,.55+.2*Math.sin(t*3),{w:.0022});
f.ring(x,z,r+.012,.003,ok?MINT:HOT,.95);if(!ok)f.cross(x,z,r*1.5,HOT,1,{w:.004,list:'top',y:r*2});this.ghost={x,z,y:r,r,a:ok?.62:.5,color:ok?[.9,1,.97]:[1,.42,.2]};
}else this.ghost=null;
if(this.call&&(this.aiming||this.phase==='show'||this.phase==='stroke'||this.phase==='roll')){
POCKETS.forEach((p,i)=>{const on=i===this.pocket,y=RAIL_TOP+.0036;if(on){f.ring(p.x,p.z,.071,.007,MINT,1,{y});f.glow(p.x,p.z,.19,MINT,.55+.15*Math.sin(t*4),{y})}else if(person&&this.aiming&&this.pocket<0)f.ring(p.x,p.z,.071,.004,MINT,.4+.35*Math.sin(t*4+i),{y,dashes:12})});
}
const help=o.help||'full';
if(person&&this.aiming&&this.legal&&help!=='off'&&!o.quiet)for(const i of this.legal)if(s.on(i))f.ring(s.x[i],s.z[i],s.r[i]+.007,Math.max(.0016,(v.thin||0)*1.2),g,.5,{dashes:i>8?10:0,turn:t*.2});
if(this.aiming||(this.phase==='show'&&this.t>.3)){
const x=s.x[0],z=s.z[0],dx=Math.cos(this.angle),dz=Math.sin(this.angle),r=s.r[0],w1=Math.max(.0019,(v.thin||0)*1.7),w2=Math.max(.0016,(v.thin||0)*1.35);
if(help==='off'&&person){f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*(r+.06),z+dz*(r+.06),w1,g,.7);return}
const full=help==='full'||!person,h=this.promise(full?1:.42),a=person?1:.55,bad=!h.legal,len=full?h.t:Math.min(h.t,.55);
if(h.lead){let left=full?99:.55;for(const l of h.lead)for(let i=1;i<l.length&&left>0;i++){const p=l[i-1],q=l[i];f.line(p[0],p[1],q[0],q[1],w1,g,.85*a);left-=Math.hypot(q[0]-p[0],q[1]-p[1])}}
else f.line(x+dx*(r+.004),z+dz*(r+.004),x+dx*Math.max(r+.005,len-(full?r:0)),z+dz*Math.max(r+.005,len-(full?r:0)),w1,g,.85*a);
if(full||h.t<.56){
f.ring(h.x,h.z,r-.0008,w2,bad?HOT:g,.95*a);if(h.ball>0){if(bad)f.cross(h.x,h.z,r*.52,HOT,1,{w:.0032});else f.disc(h.x,h.z,.0042,MINT,.95*a)}
if(h.obj&&!bad){const [ux,uz,l]=h.obj,q=s.r[h.ball]+.004,bx=s.x[h.ball],bz=s.z[h.ball];f.line(bx+ux*q,bz+uz*q,bx+ux*(q+l),bz+uz*(q+l),w1*1.1,g,.9*a);f.tri(bx+ux*(q+l+.006),bz+uz*(q+l+.006),Math.max(.0085,w1*4),Math.atan2(uz,ux)-Math.PI/2,g,.9*a)}
for(let i=1;i<h.cue.length;i++){const p=h.cue[i-1],q=h.cue[i];f.line(p[0],p[1],q[0],q[1],w2,g,(.6-.45*i/h.cue.length)*a)}
if(full&&person)this.touch={x:h.x,z:h.z,y:r,r,a:.2,color:[1,1,1]};
}
}else this.touch=null;
if(!this.aiming)this.touch=null;
}
scene(o={}){const s=this.sim,c=this.poseCue(o.dt||0);return {sim:s,at:(i,p)=>this.tick.at(i,p),cues:c?[c]:[],ghost:this.ghost||(o.top?null:this.touch),tray:i=>inTray(s,this.rolled,i,this.clock)}}
}
const pocketNear=(x,z)=>POCKETS.findIndex(p=>Math.hypot(p.x-x,p.z-z)<(p.side?.1:.115));
return {GOLD,HOT,MINT,MOST,Play,cuePose,inTray,pocketNear,steepness,strokeGap}});
def('title.js',()=>{
const {Q,clamp,mix,sub,unit,smooth,deg}=$('math.js');
const {FLAP,FLOOR,EZ}=$('model.js');
const {h}=$('dom.js');
const BALLS=[[8,.44,.3],[1,.56,.2],[9,.3,.23],[3,.62,.36],[12,.18,.36],[2,.72,.12],[15,.2,.05],[5,.46,.03],[10,.78,.3],[6,.34,-.16],[14,-.02,.2],[7,.62,-.14],[11,.04,-.22],[4,-.3,.02],[13,-.24,.32]];
const BOARD=['LUCKY CUES','HOT SOUP','BAD PUNS'],WORD='CHALK';
class Title{
constructor(app){
this.app=app;const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay([{id:0,x:.12,z:.5},...BALLS.map(([id,x,z])=>({id,x,z}))],24);p.phase='off';p.alpha=0;this.t=0;this.at=null;this.tip=null;this.flap=0;this.flapT=-9;this.opened=0;this.coin=-1;this.taps=0;this.back=0;this.letters='';this.wide=0;this.turns=BALLS.map((_,i)=>.22+(i*37%11)*.022);
}
leave(){this.app.view.flap=0}
point(id){this.want=id}
update(dt){
this.t+=dt;const s=this.app.play.sim;BALLS.forEach(([id],i)=>{const q=[...s.q.subarray(id*4,id*4+4)];s.q.set(Q.mul(Q.axis(0,1,0,dt*this.turns[i]*(i%2?1:-1)),q),id*4)});
this.flap=mix(this.flap,this.t-this.flapT<(this.coin>=0?5.5:1)?1:0,1-Math.exp(-9*dt));this.app.view.flap=this.flap;if(this.coin>=0){this.coin+=dt;if(this.coin>7)this.coin=-1}this.runClock(dt);
}
goal(){
const c=this.app.cam,tall=c.h>c.w*1.05,sway=this.app.cam.motion?Math.sin(this.t*.13)*.05:0;if(tall)return {t:[.1,-.02,.1],yaw:.62+sway,pitch:.5,dist:3.3,fov:deg(46),area:[0,0,0,0],sy:.42};
return {t:[.26,-.06,.12],yaw:.62+sway,pitch:.36+sway*.2,dist:2.36,fov:deg(41),area:[0,0,0,0],sx:.34*clamp(c.aspect-.4,0,1.2)}
}
speed(){return 2.2}
hud=null;
cue(dt){
const v=this.app.view,ui=this.app.ui,box=ui.name==='home'&&this.want?ui.screen.querySelector(`[data-id="${this.want}"]`):null;if(innerWidth<760||!box)return null;for(const b of ui.screen.querySelectorAll('.item'))b.classList.toggle('at',b===box);
const r=box.getBoundingClientRect(),to=[Math.min(r.right+26,innerWidth*.45),r.top+r.height/2],k=1-Math.exp(-9*dt);this.tip=this.tip?[mix(this.tip[0],to[0],k),mix(this.tip[1],to[1],k)]:to;
const at=(x,y,d)=>{const [o,q]=v.ray(x,y);return [o[0]+q[0]*d,o[1]+q[1]*d,o[2]+q[2]*d]},breath=this.app.cam.motion?Math.sin(this.t*1.6)*4:0,a=at(this.tip[0]+breath,this.tip[1],1.12),b=at(innerWidth*.86,innerHeight*1.24,.78),d=unit(sub(a,b));return {id:this.app.gear.cue,x:a[0],y:a[1],z:a[2],dx:d[0],dy:d[1],dz:d[2],alpha:1,lit:.35,roll:.3};
}
scene(dt){const p=this.app.play,c=this.cue(dt);return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),cues:c?[c]:[],solid:v=>this.solid(v)}}
solid(v){
const t=this.coin;if(t<0)return;const y0=FLAP[1],z0=EZ-.02,rad=.052,half=s=>m=>{m.use('#d9a441',{r:.3,m:1});const n=12,o=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI;o.push([Math.cos(a)*rad*s,Math.sin(a)*rad])}m.turn(Math.PI/2,0,0);m.slab(o,-.003,.003,.0012,{bottom:true});m.use('#f3cf7c',{r:.35,m:1});m.slab(o.map(([x,z])=>[x*.72,z*.72]),-.0042,.0042,.0008,{bottom:true})};
let x=FLAP[0],y=y0,z=z0-.03,fold=0,roll=0,tilt=0;if(t<.5){z=mix(z0-.12,z0-.012,smooth(0,.5,t))}else if(t<1.7){z=z0-.012+Math.sin(t*46)*.004*(1-smooth(1.3,1.7,t));roll=Math.sin(t*38)*.1}else if(t<2.4){z=z0-.012;fold=smooth(1.7,2.3,t)*1.42}else if(t<2.9){fold=1.42;z=mix(z0-.012,z0+.09,smooth(2.4,2.9,t))}
else{const q=t-2.9,g=y0-4.9*q*q,low=FLOOR+rad;fold=1.42*(1-smooth(.35,.6,q));z=z0+.09+Math.min(q,1.6)*.24;y=Math.max(low,g);if(g<low){const u=q-.36;y=low+Math.abs(Math.sin(u*9))*.12*Math.exp(-u*3.4)}roll=-q*3;x+=q*.05;if(t>5.4)tilt=smooth(5.4,5.9,t)*1.5,y=mix(y,FLOOR+.006,smooth(5.4,5.9,t))}
const q=Q.mul(Q.axis(1,0,0,tilt),Q.axis(0,1,0,Math.PI/2*smooth(2.95,3.3,t)));for(const s of [-1,1])v.thing('coin'+s,()=>v.build(half(s)),x,y,z,Q.mul(q,Q.mul(Q.axis(0,1,0,s*fold),Q.axis(0,0,1,fold>.01?0:roll))));
}
down(p){
const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]),r=Math.max(34,v.w*.026);this.grab=null;if(Math.hypot(f[0]-p.x,f[1]-p.y)<r){this.openFlap();return}
}
hover(p){const v=this.app.view,f=v.spot(FLAP[0],FLAP[1],FLAP[2]);this.app.canvas.style.cursor=Math.hypot(f[0]-p.x,f[1]-p.y)<Math.max(34,v.w*.026)?'pointer':''}
openFlap(){if(this.t-this.flapT<.7||this.coin>=0)return;this.flapT=this.t;this.opened++;this.app.sound.play('clunk',{k:.5,say:'The flap of the ball return opens'});if(this.opened>=2){this.opened=0;this.coin=0;const s=this.app.sound;setTimeout(()=>s.play('clunk'),480);setTimeout(()=>s.play('creak'),1750);setTimeout(()=>s.play('coin'),3300);this.app.found(2,{wait:2.6})}}
lobby(){
const sign=this.sign=h('div',{class:'sign'},'Open late');this.clockEl=h('div',{class:'clock',html:'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="#0b1326" stroke="#c9993f" stroke-width="5"/>'+Array.from({length:12},(_,i)=>`<path d="M0-38V-32" stroke="#f4ecd8" stroke-width="3" transform="rotate(${i*30})"/>`).join('')+'<path class="hh" d="M0 5V-22" stroke="#f4ecd8" stroke-width="5" stroke-linecap="round"/><path class="mm" d="M0 8V-32" stroke="#f4ecd8" stroke-width="3.4" stroke-linecap="round"/><path class="ss" d="M0 12V-35" stroke="#7fe3c4" stroke-width="1.6"/><circle r="3.4" fill="#c9993f"/></svg>'});
const board=h('div',{class:'board',role:'group','aria-label':'Chalkboard in the lobby. Today: lucky cues, hot soup, bad puns.'},BOARD.map(l=>h('div',{},[...l].map(c=>c===' '?h('i',{class:'sp'}):h('button',{type:'button',tabindex:'-1',onclick:e=>this.letter(c,e.currentTarget)},c)))));return h('div',{class:'lobby'},board,h('div',{css:'display:grid;gap:.6rem;justify-items:center'},this.clockEl,sign));
}
runClock(dt){
if(!this.clockEl||!this.clockEl.isConnected)return;if(this.back>0){this.back-=dt;this.spun=(this.spun||0)-dt*(this.back>1?5200:5200*Math.max(0,this.back))}else if(this.spun){this.spun=Math.abs(this.spun)<20?0:this.spun*Math.exp(-2.2*dt)}
const d=new Date(),s=(d.getHours()%12)*3600+d.getMinutes()*60+d.getSeconds()+(this.spun||0),set=(c,a)=>{const e=this.clockEl.querySelector(c);e.setAttribute('transform',`rotate(${(a*360).toFixed(1)})`)};set('.hh',s/43200%1);set('.mm',s/3600%1);set('.ss',s/60%1);
}
moon(e){
const b=e.currentTarget;b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),130);this.app.sound.play('bell',{f:660+this.taps*70,k:.4});if(++this.taps>=8){this.taps=0;this.nightShift();this.app.found(1)}
}
nightShift(){this.back=6;const s=this.sign;if(!s)return;s.classList.add('flip');setTimeout(()=>{s.innerHTML='Open till<br>yesterday';s.classList.remove('flip')},340);setTimeout(()=>{if(s.isConnected){s.classList.add('flip');setTimeout(()=>{s.textContent='Open late';s.classList.remove('flip')},340)}},9000)}
letter(c,el){this.app.sound.play('tap');el.classList.add('on');this.spell(c.toLowerCase());setTimeout(()=>el.classList.remove('on'),900)}
spell(k){this.letters=(this.letters+k).slice(-5);if(this.letters.toUpperCase()===WORD){this.letters='';this.receipt();this.app.found(3,{wait:1.7});return true}return false}
receipt(){
const box=this.app.ui.screen.querySelector('.lobby'),s=this.app.sound;s.play('print');setTimeout(()=>s.play('print'),520);setTimeout(()=>s.play('print'),1040);if(!box)return;for(const e of box.querySelectorAll('.receipt'))e.remove();const row=(a,b)=>h('p',{},h('span',{},a),h('b',{},b));
const r=h('div',{class:'receipt',role:'img','aria-label':'A receipt: one cube of chalk, free. Chalk handling, 400 percent.'},h('div',{},h('h4',{},'Pool Hall 24'),row('1 cube of chalk','FREE'),row('Chalk handling, 400%','0.00'),row('Total','0.00'),h('small',{},'Not valid for real chalk.'),h('i',{})));box.append(r);setTimeout(()=>{r.classList.add('torn');s.play('rip',{k:.4})},9000);setTimeout(()=>r.remove(),9900);
}
typed(k){return k.length===1&&/[a-z]/.test(k)&&this.app.ui.name==='home'?(this.spell(k),false):false}
lock(e){const b=e.currentTarget;b.classList.remove('knock');void b.offsetWidth;b.classList.add('knock');this.app.sound.play('knock');this.locks=(this.locks||0)+1;if(this.locks>=3){this.locks=0;this.peek(b);this.app.found(6,{wait:2.5})}}
peek(b){
const tile=b.closest('.tile'),s=this.app.sound;for(const t of [220,640,1060])setTimeout(()=>s.play('knock'),t);setTimeout(()=>s.play('paper',{say:'A note slides out'}),1500);if(!tile)return;for(const e of tile.querySelectorAll('.peek'))e.remove();
const p=h('div',{class:'peek','aria-hidden':'true'},h('span',{class:'note'},'still buffering.'),h('i',{class:'c1'}),h('i',{class:'c2'}));tile.append(p);tile.scrollIntoView({block:'nearest'});setTimeout(()=>p.remove(),11000);
}
}
return {Title}});
def('ai.js',()=>{
const {PHYSICS:P}=$('data.js');
const {clamp,deg}=$('math.js');
const {POCKETS,HX,HZ,R,HEAD,FOOT,free,nearestFree}=$('table.js');
const {Sim,look,reach}=$('physics.js');
const {facts,kind}=$('rules.js');
const LEVELS={
rookie:{aim:deg(1.05),power:.13,tries:4,plans:1,next:.12,banks:false,safe:false,spins:[[0,0]]},
regular:{aim:deg(.42),power:.06,tries:7,plans:2,next:.8,banks:false,safe:false,spins:[[0,0],[0,-.3]]},
expert:{aim:deg(.14),power:.025,tries:9,plans:3,next:1.35,banks:true,safe:true,spins:[[0,0],[0,.32],[0,-.36]]}
};
const D=2*R,W=reach(R);
const powerFor=v=>clamp((Math.max(0,v/(2/(1+P.ballMass/P.cueMass))-P.slowest)/(P.fastest-P.slowest))**(1/P.curve),.06,1);
const erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y};
function open(sim,x1,z1,x2,z2,skip,w=D*.985){
const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1e-6;for(let i=1;i<16;i++){if(i===skip||!sim.on(i))continue;const px=sim.x[i]-x1,pz=sim.z[i]-z1,t=clamp((px*dx+pz*dz)/(l*l),0,1);if(Math.hypot(px-dx*t,pz-dz*t)<w)return false}return true;
}
function shots(sim,targets,cx=sim.x[0],cz=sim.z[0]){
const out=[];
for(const b of targets){if(!sim.on(b))continue;const bx=sim.x[b],bz=sim.z[b];
POCKETS.forEach((p,k)=>{
const tx=p.mx+p.ax*.012-bx,tz=p.mz+p.az*.012-bz,d2=Math.hypot(tx,tz)||1e-6,ux=tx/d2,uz=tz/d2,in1=ux*p.ax+uz*p.az;if(in1<(p.side?.5:.62)&&d2>.05)return;
const gx=bx-ux*D,gz=bz-uz*D;if(Math.abs(gx)>HX-W+.001||Math.abs(gz)>HZ-W+.001)return;const dx=gx-cx,dz=gz-cz,d1=Math.hypot(dx,dz)||1e-6,cos=(dx*ux+dz*uz)/d1;if(cos<.17)return;
if(!open(sim,bx,bz,p.mx,p.mz,b)||!open(sim,cx,cz,gx,gz,b))return;
const room=Math.max(.004,p.mouth/2*(p.side?in1*.92:.55+.45*in1)-R*.82),ease=room/Math.max(d2,.04)*D*cos/Math.max(d1,.06);
out.push({ball:b,pocket:k,angle:Math.atan2(dz,dx),cos,d1,d2,ease:Math.min(ease,.2)});
})}
return out.sort((a,b)=>b.ease-a.ease);
}
const chance=(ease,aim)=>clamp(erf(ease/(aim*1.55+.0012)),0,1);
const best=(sim,targets,aim)=>{if(!sim.on(0))return .85;const s=shots(sim,targets)[0];return s?chance(s.ease,aim):0};
function* think(sim,ctx,level,rnd){
const L=LEVELS[level]||LEVELS.regular,t=new Sim();t.lite=true;const err=p=>({...p,angle:p.angle+rnd.bell()*L.aim,power:clamp(p.power*(1+rnd.bell()*L.power),.05,1),aimed:p.angle});
const run=(place,angle,power,side,up,stop)=>{t.copy(sim);if(place)t.put(0,place[0],place[1]);t.strike(angle,P.slowest+(P.fastest-P.slowest)*power**P.curve,side,up);let n=1900;while(n-->0&&t.busy){t.step();if(stop&&stop())break}return t};
if(ctx.breaking){
const z=rnd.range(.06,.2)*(rnd()<.5?-1:1),place=[HEAD-rnd.range(.02,.1),z];yield;
return {place,angle:Math.atan2(-z,FOOT-D*.98-place[0])+rnd.bell()*L.aim*.35,power:clamp(.97-Math.abs(rnd.bell())*L.power*.6,.7,1),side:0,up:.05,pocket:-1,why:'break'};
}
const legal=ctx.legal,after=b=>{const rest=legal.filter(x=>x!==b);return rest.length?rest:ctx.eight?[]:ctx.mine?[8]:rest};
let starts=[null];
if(ctx.hand){
const spots=[];for(const b of legal)for(const p of POCKETS){const tx=p.mx-sim.x[b],tz=p.mz-sim.z[b],d=Math.hypot(tx,tz);if(!sim.on(b)||(tx*p.ax+tz*p.az)/d<.7||!open(sim,sim.x[b],sim.z[b],p.mx,p.mz,b))continue;
for(const back of [.3,.18])for(const turn of [0,.28,-.28]){const a=Math.atan2(tz,tx)+turn,x=sim.x[b]-Math.cos(a)*(D+back),z=sim.z[b]-Math.sin(a)*(D+back);if(free(sim,x,z,{kitchen:ctx.hand==='kitchen'})&&open(sim,x,z,sim.x[b],sim.z[b],b)){spots.push([x,z,d+Math.abs(turn)*.3+(back<.2?.02:0)]);break}}}
spots.sort((a,b)=>a[2]-b[2]);starts=spots.length?spots.slice(0,level==='rookie'?1:level==='regular'?3:6).map(s=>[s[0],s[1]]):[nearestFree(sim,HEAD,0)];yield;
}
let list=[];for(const place of starts){const q=place||[sim.x[0],sim.z[0]];for(const s of shots(sim,legal,q[0],q[1]))list.push({...s,place})}
list.sort((a,b)=>b.ease-a.ease);if(level==='rookie'&&list.length>2&&rnd()<.3)list.splice(0,1);
let top=null;const consider=p=>{if(!top||p.value>top.value)top=p};
for(const s of list.slice(0,L.tries)){
const need=Math.sqrt(.5+.23*s.d2)/Math.max(.25,s.cos*.96),v0=Math.sqrt(need*need+.23*s.d1)*1.4;
const goes=(a,v)=>{const r=run(s.place,a,powerFor(v),0,0,()=>t.state[s.ball]===3||t.state[s.ball]===4||t.log.length>40||t.log.some(e=>e.type==='rail'&&e.a===s.ball));return r.log.some(e=>e.type==='pot'&&e.a===s.ball&&e.b===s.pocket)};
let line=null;const e=Math.min(s.ease*.6,.03);const hits=[];for(const k of [0,1,-1,2,-2,3,-3]){if(goes(s.angle+k*e*.5,v0*1.25))hits.push(k);yield;if(level==='rookie'&&hits.length)break;if(hits.length>1&&Math.abs(k)>=2)break}
if(!hits.length)continue;line=s.angle+hits.reduce((a,b)=>a+b,0)/hits.length*e*.5;
const speeds=L.plans===1?[1.35]:L.plans===2?[1.2,1.75]:[1.12,1.55,2.2];
for(const m of speeds)for(const [side,up] of L.spins){
const power=powerFor(v0*m*(up<0?1.12:1)*(1+.6*up*up)),r=run(s.place,line,power,side,up),f=facts(r.log);yield;
const ok=f.first===undefined?false:legal.includes(f.first)&&!f.scratch,mine=f.pots.some(q=>q.ball===s.ball&&q.pocket===s.pocket),early=f.pots.some(q=>q.ball===8)&&!ctx.eight;if(!ok||!mine||early)continue;
const c=chance(s.ease*(hits.length>1?1:.7),L.aim)*(1-.1*Math.max(0,m-1.2)),rest=after(s.ball).filter(b=>r.on(b)),nx=ctx.eight?1:rest.length?best(r,rest,L.aim):.5,extra=f.pots.filter(q=>q.ball!==s.ball).reduce((a,q)=>a+(kind(q.ball)===ctx.mine||!ctx.mine?.12:-.1),0);
consider({angle:line,power,side,up,place:s.place,ball:s.ball,pocket:s.pocket,sure:c,value:c*(1+L.next*nx)+extra-(1-c)*(level==='expert'?.35:.1),why:'pot'});
}
}
if(L.banks&&(!top||top.sure<.55)&&sim.on(0)&&!ctx.hand)for(const b of legal){if(!sim.on(b))continue;
const bx=sim.x[b],bz=sim.z[b],tried=[];
POCKETS.forEach((p,k)=>{for(const [ax,at] of [[0,HX-W],[0,-HX+W],[1,HZ-W],[1,-HZ+W]]){if((ax===0&&Math.sign(p.mx)===Math.sign(at)&&!p.side)||(ax===1&&Math.sign(p.mz)===Math.sign(at)))continue;const mx=ax===0?2*at-p.mx:p.mx,mz=ax===1?2*at-p.mz:p.mz,dx=mx-bx,dz=mz-bz,l=Math.hypot(dx,dz),gx=bx-dx/l*D,gz=bz-dz/l*D,cx=gx-sim.x[0],cz=gz-sim.z[0],d1=Math.hypot(cx,cz),cos=(cx*dx+cz*dz)/(d1*l);
if(cos<.55||l>2.4||!open(sim,sim.x[0],sim.z[0],gx,gz,b))continue;const q=(at-(ax===0?bx:bz))/(ax===0?dx:dz),rx=bx+dx*q,rz=bz+dz*q;if(!open(sim,bx,bz,rx,rz,b)||!open(sim,rx,rz,p.mx,p.mz,b))continue;tried.push({k,a:Math.atan2(cz,cx),l,cos,d1})}});
tried.sort((a,b)=>a.l+a.d1-b.l-b.d1);
for(const s of tried.slice(0,3)){const v=powerFor(Math.sqrt(1.6+.5*s.l)/s.cos*1.5);let win=[];for(let j=-6;j<=6;j++){const a=s.a+j*.004*Math.min(2,.5/s.d1),r=run(null,a,v,0,0),f=facts(r.log);yield;if(!f.scratch&&legal.includes(f.first)&&f.pots.some(q=>q.ball===b&&q.pocket===s.k)&&(ctx.eight||!f.pots.some(q=>q.ball===8)))win.push([a,r.on(0)?best(r,after(b).filter(x=>r.on(x)),L.aim):0])}
if(win.length){const m=win[win.length>>1],c=chance(win.length*.002*Math.min(2,.5/s.d1),L.aim)*.9;consider({angle:m[0],power:v,side:0,up:0,place:null,ball:b,pocket:s.k,sure:c,value:c*(1+L.next*m[1])-(1-c)*.35,why:'bank'})}}
}
if(top&&(top.sure>(L.safe?.34:.12)||!L.safe))return err(top);
const place=starts[0],q=place||[sim.x[0],sim.z[0]],them=ctx.theirs||[],seen=[];if(place){t.copy(sim);t.put(0,q[0],q[1])}else t.copy(sim);
for(let k=0;k<180;k++){const a=k/180*Math.PI*2,l=look(t,q[0],q[1],a);if(l.ball>0&&legal.includes(l.ball))seen.push([a,l.cut||0])}yield;
const pick=[];if(seen.length){const step=Math.max(1,Math.floor(seen.length/(L.safe?14:5)));for(let i=Math.floor(step/2);i<seen.length;i+=step)pick.push(seen[i][0])}
else for(let k=0;k<72;k++){pick.push(k/72*Math.PI*2+.02)}                                    // hidden behind other balls: over a cushion
let safe=null;const powers=L.safe?[.3,.42,.56]:seen.length?[.42]:[.55];
for(const a of pick)for(const pw of seen.length?powers:[.52]){const r=run(place,a,pw,0,0),f=facts(r.log);yield;if(!legal.includes(f.first)||f.scratch||(!f.pots.length&&!f.railed.size)||(!ctx.eight&&f.pots.some(x=>x.ball===8))||(ctx.eight&&f.pots.some(x=>x.ball===8)))continue;
const theirs=them.filter(b=>r.on(b)),v=-best(r,theirs.length?theirs:[8],L.aim)+(f.pots.some(x=>kind(x.ball)===ctx.mine)?.5:0)+rnd()*.02;if(!safe||v>safe.value)safe={angle:a,power:pw,side:0,up:0,place,ball:f.first,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:v,why:'safe'};if(!L.safe&&safe)break}
if(top&&(!safe||top.value>safe.value+.4))return err(top);
if(safe)return err(safe);
let b=legal.find(i=>sim.on(i))||1,d=1e9;for(const i of legal){const l=Math.hypot(sim.x[i]-q[0],sim.z[i]-q[1]);if(sim.on(i)&&l<d){d=l;b=i}}
return err({angle:Math.atan2(sim.z[b]-q[1],sim.x[b]-q[0]),power:.5,side:0,up:0,place,ball:b,pocket:ctx.eight?nearestPocket(sim,8):-1,sure:0,value:-1,why:'hope'});
}
const nearestPocket=(sim,b)=>{let k=0,d=1e9;POCKETS.forEach((p,i)=>{const l=Math.hypot(sim.x[b]-p.mx,sim.z[b]-p.mz);if(l<d){d=l;k=i}});return k};
const contextOf=match=>{const p=match.turn,e=match.onEight(p);return {legal:match.legal(p),eight:e,mine:match.group[p],theirs:match.legal(1-p),hand:match.hand,breaking:match.breaking}};
return {LEVELS,contextOf,shots,think}});
def('reel.js',()=>{
const {h,put,icon}=$('dom.js');
const {clamp,wrap}=$('math.js');
const {Projector,LEAD}=$('replay.js');
const {cuePose,strokeGap,inTray}=$('play.js');
const {viewGoal,watchGoal}=$('cameras.js');
const time=s=>s.toFixed(1)+' s';
function reelBar(ui,o){
const range=h('input',{type:'range',min:0,max:1000,value:0,'aria-label':'Place in the replay',oninput:e=>o.seek(o.from+(o.length-o.from)*e.target.value/1000)}),clock=h('span',{class:'t'}),play=h('button',{type:'button',class:'round on','aria-label':'Play or stop (Space)',onclick:()=>o.toggle()},icon('play')),
seg=(list,on,act,label)=>h('div',{class:'seg',role:'group','aria-label':label},list.map(([v,t])=>h('button',{type:'button',class:v===on?'on':'','aria-pressed':String(v===on),data:{v},onclick:e=>{act(v);mark(e.currentTarget.parentNode,v)}},t))),
mark=(box,v)=>{for(const b of box.children){const y=b.dataset.v===String(v);b.className=y?'on':'';b.setAttribute('aria-pressed',String(y))}},cams=o.cameras?seg(o.cameras,o.cam,o.camera,'Camera'):null,speeds=seg(o.speeds||[[.25,'¼×'],[.5,'½×'],[1,'1×']],o.now||1,o.speed,'Speed');
ui.film.replaceChildren();put(ui.film,[h('div',{class:'mark2'},o.title),h('div',{class:'reel'},play,range,clock,speeds,cams,o.more||null,h('button',{type:'button',class:'btn',onclick:()=>o.close()},'Close'))]);ui.film.hidden=false;if(ui.byKeys)play.focus();
let was=null;return {update(){const t=o.at(),p=o.playing();if(document.activeElement!==range||p)range.value=(t-o.from)/(o.length-o.from)*1000;clock.textContent=`${time(Math.max(0,t))} / ${time(o.length)}`;if(p!==was){was=p;play.replaceChildren(icon(p?'pause':'play'))}},cam(v){if(cams)mark(cams,v)},speed(v){mark(speeds,v)},close(){ui.film.hidden=true;ui.film.replaceChildren()}};
}
class Reel{
constructor(session,films,{index=films.length-1,cam='wide',speed=1}={}){this.s=session;this.app=session.app;this.films=films;this.cam=cam;this.speed0=speed;this.yaw=0;this.pitch=0;this.zoom=1;this.open(index)}
open(i){
this.index=i;const speed=this.p?this.p.speed:this.speed0;this.p=new Projector(this.films[i]);this.p.speed=speed;this.bar&&this.bar.close();
this.bar=reelBar(this.app.ui,{title:'Replay',length:this.p.length,from:-LEAD,at:()=>this.p.t,playing:()=>this.p.playing,toggle:()=>this.toggle(),seek:t=>{this.p.playing=false;this.p.seek(t)},speed:v=>{this.p.speed=v},now:speed,cameras:[['wide','Table'],['cue','Cue'],['ball','Ball'],['top','Above']],cam:this.cam,camera:v=>{this.cam=v;this.yaw=this.pitch=0},
more:this.films.length>1?h('div',{class:'seg',role:'group','aria-label':'Shot'},this.films.map((_,k)=>h('button',{type:'button',class:k===i?'on':'',onclick:()=>this.open(k)},k===this.films.length-1?'Last shot':'Before'))):null,close:()=>this.s.closeReel()});
}
toggle(){const p=this.p;if(!p.playing&&p.t>=p.length-.01)p.seek(-LEAD);p.playing=!p.playing}
update(dt){const p=this.p;for(const e of p.run(dt))this.app.sound.hear(e);this.app.sound.rolling(p.playing?p.sim:null);this.bar.update()}
close(){this.bar.close();this.app.sound.rolling(null)}
goal(){
const c=this.app.cam,p=this.p,f=p.film,s=p.sim,on=s.on(0)||s.state[0]===3,o={x:on?s.x[0]:0,z:on?s.z[0]:0,angle:f.cmd.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
if(this.cam==='cue')return p.t<.12?viewGoal(c,'cue',{...o,x:f.start.x[0],z:f.start.z[0]}):watchGoal(c,f.cmd.angle,{yaw:this.yaw});
if(this.cam==='ball'){const k=this.follow(s,f);return {t:[k[0],.02,k[1]],yaw:Math.atan2(-Math.cos(f.cmd.angle),-Math.sin(f.cmd.angle))+.7+this.yaw,pitch:clamp(.3+this.pitch,.08,1.4),dist:.85/this.zoom,fov:.72}}
if(this.cam==='top')o.x=o.z=0;return viewGoal(c,this.cam,o);
}
follow(s,f){const h=f.log.find(e=>e.type==='hit'&&e.a===0),i=h&&this.p.t>=h.t?h.b:0;return [clamp(s.x[i],-1.2,1.2),clamp(s.z[i],-.56,.56)]}
speed(){return this.held?14:this.cam==='ball'?6:3.5}
scene(){
const p=this.p,f=p.film,c=f.cmd,s=p.sim,b=f.start,out=p.t<.25;const cue=out?cuePose(f.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,f.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:clamp(1-p.t*5,0,1)}):null;
const list=f.rolled.slice();for(const e of f.log)if(e.type==='down'&&e.a>0&&e.t<=p.t)list.push({id:e.a,t:e.t});this.s.decorate(this.app.view,s,0,f);return this.s.dressScene({sim:s,at:(i,o)=>p.at(i,o),cues:cue?[cue]:[],tray:i=>inTray(s,list,i,p.t)},s,f);
}
down(p){this.held=[this.yaw,this.pitch,p.x,p.y]}
drag(p){const a=this.held;if(!a)return;this.yaw=wrap(a[0]-(p.x-a[2])*.0055);this.pitch=clamp(a[1]+(p.y-a[3])*.0035,-.6,1);if(this.cam==='top'&&Math.hypot(p.x-a[2],p.y-a[3])>5){this.cam='wide';this.bar.cam('wide')}}
up(p){const a=this.held;this.held=null;if(a&&Math.hypot(p.x-a[2],p.y-a[3])<6)this.tap&&this.tap(p)}
key(e,k){
if(k==='Escape'){this.s.closeReel();return true}if(k===' '){if(!e.repeat)this.toggle();return true}const onRange=document.activeElement&&document.activeElement.type==='range';
if((k==='ArrowLeft'||k==='ArrowRight')&&!onRange){this.p.playing=false;this.p.seek(this.p.t+(k==='ArrowRight'?1:-1)*(e.shiftKey?.02:.1));return true}if(k==='c'){const l=['wide','cue','ball','top'];this.cam=l[(l.indexOf(this.cam)+1)%4];this.bar.cam(this.cam);return true}return false;
}
act(n,v){if(n==='zoom')this.zoom=clamp(this.zoom*v,.7,2.4)}
}
return {Reel,reelBar}});
def('session.js',()=>{
const {clamp,wrap}=$('math.js');
const {RAIL_TOP}=$('model.js');
const {R,HX,HZ,POCKETS}=$('table.js');
const {VIEWS,viewGoal,watchGoal}=$('cameras.js');
const {Reel}=$('reel.js');
const {MINT,HOT,pocketNear}=$('play.js');
class Session{
constructor(app,id){
this.app=app;this.id=id;this.play=app.play;this.ui=app.ui;this.queue=[];this.mine=false;this.paused=false;this.reel=null;this.zoom=1;this.yaw=0;this.pitch=0;this.held=null;this.locked=false;this.rested=null;this.still=null;this.quiet=false;this.said='';this.sel=null;this.began=0;
const p=this.play;p.after=(log,shot,film)=>this.settled(log,shot,film);p.wantPaths=false;p.until=null;p.films=[];p.sim.fx=null;app.hearer=this;
}
get set(){return this.app.save.data.settings}
get gear(){return this.app.save.data.gear}
get camera(){return this.set.camera}
settled(){}
tick(){}
decorate(){}
dressScene(o){return o}
cards(){return {}}
leave(){this.reel&&this.reel.close();this.play.phase='off';this.play.alpha=0;this.play.sim.fx=null;this.play.until=null;this.app.hearer=null;this.ui.foot.hidden=false;this.ui.sideBox.replaceChildren();this.ui.hudKey={};this.ui.numbers([]);this.ui.labels([])}
later(t,fn){this.queue.push({t,fn})}
say(text,tone,time){this.said=text;this.ui.say(text,tone,time)}
update(dt){
if(this.paused)return;if(this.reel){this.reel.update(dt);return}
for(const q of this.queue.slice()){q.t-=dt;if(q.t<=0){this.queue.splice(this.queue.indexOf(q),1);q.fn()}}
this.began+=dt;this.keys(dt);this.play.update(dt);this.tick(dt);
}
keys(dt){
const k=this.app.keys,p=this.play,ui=this.ui;if(ui.open||!k.held.size&&!this.edge()){this.keyT=0;return}
const n=k.axis('aimLeft','aimRight'),shift=k.is('fine');if(p.phase==='place'&&this.mine&&this.slide(dt,k,shift))return;
if(n&&p.phase==='aim'&&this.mine){this.keyT=(this.keyT||0)+dt;const fast=shift?.0045:clamp(.05+(this.keyT-.25)*.35,.05,.6);p.nudge(n*fast*dt);this.hold()}else if(!n)this.keyT=0;
const w=k.axis('powerDown','powerUp');if(w&&this.mine){this.powT=(this.powT||0)+dt;p.power=clamp(p.power+w*dt*(shift?.05:clamp(.1+this.powT*.35,.1,.6)),.01,1)}else this.powT=0;
const q=k.axis('camLeft','camRight'),up=k.axis('camDown','camUp');if(q)this.yaw=wrap(this.yaw+q*dt*1.5);if(up)this.pitch=clamp(this.pitch+up*dt*.7,-.5,.9);if((q||up)&&this.camera==='top')this.act('view','wide');
const t=k.axis('tiltDown','tiltUp');if(t&&this.mine&&p.phase==='aim')p.lean(p.tilt+t*dt*(shift?.16:.6));
const s=k.axis('spinLeft','spinRight'),u=k.axis('spinDown','spinUp');if((s||u)&&this.mine)p.spin(p.side+s*dt*.55,p.up+u*dt*.55);
const e=this.edge();if(e){p.nudge(e*dt*.8)}
}
slide(dt,k,slow){const x=k.axis('aimLeft','aimRight')+k.axis('spinLeft','spinRight'),y=k.axis('powerDown','powerUp')+k.axis('spinDown','spinUp');if(!x&&!y)return false;const a=Math.round(this.app.cam.now.yaw/(Math.PI/2))*Math.PI/2,m=dt*(slow?.05:.5),c=Math.cos(a),s=Math.sin(a),p=this.play;p.move(p.spot[0]+(x*c-y*s)*m,p.spot[1]+(-x*s-y*c)*m);this.set1=true;return true}
edge(){const h=this.app.hands.p;if(this.onlyKeys||this.camera!=='cue'||!this.mine||this.locked||this.play.phase!=='aim'||!h.inside||h.touch||h.down||this.still)return 0;return h.x<14?-1:h.x>innerWidth-15?1:0}
hold(){const h=this.app.hands.p;this.still=[h.x,h.y];this.rested=this.play.angle}
spotAt(p){return this.app.view.onPlane(p.x,p.y,R)}
ballUnder(p,more=1.3){const [o,d]=this.app.view.ray(p.x,p.y),s=this.play.sim;let best=-1,near=1e9;for(let i=0;i<16;i++)if(s.on(i)){const a=s.x[i]-o[0],b=s.r[i]-o[1],c=s.z[i]-o[2],t=a*d[0]+b*d[1]+c*d[2],q=Math.hypot(a-d[0]*t,b-d[1]*t,c-d[2]*t);if(t>0&&t<near&&q<s.r[i]*more){near=t;best=i}}return best}
onTable(q,more=0){return !!q&&Math.abs(q[0])<HX+more&&Math.abs(q[1])<HZ+more}
hover(p){
const y=this.play;if(this.reel){this.reel.hover&&this.reel.hover(p);return}if(this.paused||!this.mine)return;if(this.over&&this.over(p))return;
if(y.phase==='place'&&!this.set1){const q=this.spotAt(p);if(q)y.move(q[0],q[1]);return}
if(y.phase!=='aim'||this.locked||this.onlyKeys)return;if(this.still){if(Math.hypot(p.x-this.still[0],p.y-this.still[1])<9)return;this.still=null}
this.app.pointed++;this.steer(p,p.shift?.2:1);clearTimeout(this.restT);this.restT=setTimeout(()=>{if(this.play.phase==='aim')this.rested=this.play.angle},170);
}
get onlyKeys(){return this.app.more.controls.preset==='keyboard'}
steer(p,k=1){
const y=this.play;if(this.camera==='cue'&&!this.freeAim){y.nudge(p.dx*this.app.cam.now.fov/innerHeight*1.05*k);return}
const q=this.spotAt(p);if(q&&this.onTable(q,.3))y.aimAt(q[0],q[1]);
}
down(p){
if(this.reel){this.reel.down(p);return}if(this.paused)return;const y=this.play,q=this.spotAt(p);this.held={kind:'orbit',yaw:this.yaw,pitch:this.pitch};if(this.grab&&this.grab(p,q)){this.held={kind:'own'};return}
if(!this.mine)return;
if(y.phase==='place'){if(this.onTable(q,.06)){y.move(q[0],q[1]);this.held={kind:'place'};this.set1=false}return}
if(y.phase!=='aim')return;
if(y.call){const r=this.app.view.onPlane(p.x,p.y,RAIL_TOP),k=r?pocketNear(r[0],r[1]):-1;if(k>=0){this.choosePocket(k);this.held={kind:'none'};return}}
if(!this.onTable(q,.02)&&!(this.camera==='cue'&&this.onTable(q,.35)))return;
if(p.touch){this.held={kind:'turn',a:q?Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0]):0,from:y.angle};return}
if(this.set.aim==='click'){this.locked=!this.locked;if(!this.locked)this.steer(p);this.app.sound.play('move');this.rested=y.angle;this.held={kind:'none'};if(this.locked&&!this.toldLock){this.toldLock=true;this.say('Line held. Hold Space and let go, or use the bar and Shoot.')}return}
const s=y.sim,v=this.app.view,a=v.spot(s.x[0],R,s.z[0]),b=v.spot(s.x[0]-Math.cos(y.angle)*.12,R,s.z[0]-Math.sin(y.angle)*.12),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
this.held={kind:'pull',u:this.camera==='cue'?[0,1]:[dx/l,dy/l],long:clamp(Math.min(innerWidth,innerHeight)*.3,120,280)};y.pull(0);
}
drag(p){
if(this.reel){this.reel.drag(p);return}const h=this.held,y=this.play;if(!h||this.paused)return;
if(h.kind==='own'){this.dragOwn&&this.dragOwn(p,this.spotAt(p));return}
if(h.kind==='place'){const q=this.spotAt(p);if(q)y.move(q[0],q[1])}
else if(h.kind==='pull'){const x=p.x-p.sx,z=p.y-p.sy,d=Math.hypot(x,z),along=x*h.u[0]+z*h.u[1],pull=along>=0?d:Math.max(0,d+2*along);y.pull(Math.max(0,pull-5)/h.long)}
else if(h.kind==='turn'){if(this.camera==='cue')y.nudge(p.dx*this.app.cam.now.fov/innerHeight);else{const q=this.spotAt(p);if(q)y.angle=wrap(h.from+wrap(Math.atan2(q[1]-y.sim.z[0],q[0]-y.sim.x[0])-h.a))}this.rested=y.angle}
else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)>4){this.yaw=wrap(h.yaw-(p.x-p.sx)*.0055);this.pitch=clamp(h.pitch+(p.y-p.sy)*.0035,-.5,.9);if(this.camera==='top')this.act('view','wide')}
}
up(p){
if(this.reel){this.reel.up(p);return}const h=this.held,y=this.play;this.held=null;if(!h)return;if(h.kind==='own'){this.dropOwn&&this.dropOwn(p);return}
if(h.kind==='place'){this.set1=true;if(y.spotOk)this.app.sound.play('tap')}else if(h.kind==='pull')y.letGo();else if(h.kind==='orbit'&&Math.hypot(p.x-p.sx,p.y-p.sy)<6)this.tap&&this.tap(p);
}
drop(){if(this.reel)return;this.held=null;this.play.cancel()}
wheel(dy){if(!this.paused)this.act('zoom',Math.exp(clamp(-dy,-120,120)*.0012))}
places(){return ['game']}
key(e,k,say=k){
if(this.reel)return this.reel.key(e,k);if(this.ownKey&&this.ownKey(e,k))return true;const a=this.app.keys.find(say,this.places());if(!a)return false;
const f=document.activeElement;if((a.id==='shoot'||a.id==='shootBar')&&(k==='Enter'||k===' ')&&f&&f.closest&&f.closest('button,[role=slider],input,select'))return false;return this.perform(a,e);
}
perform(a,e={}){
const y=this.play,once=!e.repeat;if(this.reel||this.paused)return false;if(a.ball!==undefined){if(once)this.chooseBall(a.ball);return true}if(a.hold)return true;
const step=d=>{if(y.call&&this.mine&&y.phase==='aim')this.choosePocket(((y.pocket<0?d>0?-1:0:y.pocket)+d+6)%6);else this.nextBall(d)};
const DO={pause:()=>{if(y.phase==='pull'){y.cancel();this.held=null;this.say('Shot cancelled.')}else this.act('pause')},view:()=>once&&this.act('view',VIEWS[(VIEWS.indexOf(this.camera)+1)%3]),overhead:()=>once&&this.act('view',this.camera==='top'?'cue':'top'),
spinReset:()=>this.act('spin',[0,0]),pin:()=>once&&this.act('pin'),zoomIn:()=>this.act('zoom',1.12),zoomOut:()=>this.act('zoom',1/1.12),camReset:()=>{this.yaw=this.pitch=0;this.zoom=1},next:()=>step(1),prev:()=>step(-1),
shootBar:()=>{if(!once||!this.mine)return;if(y.phase==='place')this.act('confirm');else if(y.phase==='aim')this.act('shoot')},shoot:()=>{if(once&&this.mine&&y.phase==='aim'){if(y.call&&y.pocket<0)this.needPocket();else y.hold(true)}},
reset:()=>once&&this.prepare(),guide:()=>{if(!once)return;const l=['full','short','off'],n=l[(l.indexOf(this.set.guide)+1)%3];this.app.save.set('guide',n);y.key='';this.say({full:'Full aiming line.',short:'Short aiming line.',off:'No aiming line.'}[n],'',1.6)},
inspect:()=>once&&this.inspect(),touch:()=>once&&this.touchRoom()}[a.id];
if(DO){DO();return true}return !!(this.more&&this.more(a,e));
}
keyup(){if(this.play.charge&&!this.app.keys.is('shoot'))this.play.hold(false)}
prepare(){const y=this.play;if(!this.mine||y.phase!=='aim')return;y.cancel();y.spin(0,0);y.lean(0);y.power=.4;this.sel=null;this.locked=false;y.faceNearest();this.hold();this.app.sound.play('move');this.say('Shot reset.','',1.4)}
mayHit(id){const l=this.play.legal;return id>0&&(!l||l.includes(id))}
chooseBall(id){
const y=this.play,s=y.sim;if(!s.on(id)){if(id===0&&y.phase==='place')return;this.app.sound.play('no');this.say(id?`The ${id} is not on the table.`:'The cue ball is in your hand.','',1.8);return}
if(this.sel===id&&id===0&&this.mine&&y.phase==='aim'&&y.hand&&!this.noMove){this.sel=null;this.set1=false;y.pick();return}this.sel=id;this.app.sound.play('move');
if(id&&this.app.more.controls.auto&&this.mine&&y.phase==='aim'){y.aimAt(s.x[id],s.z[id]);this.locked=false;this.hold()}
this.say(id?`Ball ${id}, ${id===8?'the 8':id<8?'solid':'striped'}: ${this.mayHit(id)?'legal target':'not a legal target now'}.`:'The cue ball.'+(this.mine&&y.hand&&!this.noMove?' Press 0 again to move it.':''),id&&!this.mayHit(id)?'foul':'',2);this.onChoose&&this.onChoose(id);
}
nextBall(d){
const s=this.play.sim,x=s.on(0)?s.x[0]:0,z=s.on(0)?s.z[0]:0;let l=[...Array(15).keys()].map(i=>i+1).filter(i=>s.on(i));const good=l.filter(i=>this.mayHit(i));if(good.length)l=good;if(!l.length)return;
l.sort((a,b)=>Math.atan2(s.z[a]-z,s.x[a]-x)-Math.atan2(s.z[b]-z,s.x[b]-x));const at=l.indexOf(this.sel);this.chooseBall(l[at<0?(d>0?0:l.length-1):(at+d+l.length)%l.length]);
}
inspect(on=!this.looking){this.looking=on;this.app.sound.play('click')}
touchRoom(){
const a=this.app,r=a.room,v=a.view;let best=null,d=1e9;for(const q of r.spots||[]){const p=typeof q.at==='function'?q.at(r.s):q.at;if(!p)continue;const w=v.spot(...p),k=Math.hypot(w[0]-innerWidth/2,w[1]-innerHeight*.35);if(w[2]>.1&&w[0]>0&&w[0]<innerWidth&&w[1]>0&&w[1]<innerHeight&&k<d&&q!==this.lastTouch){d=k;best=q}}
if(!best){this.lastTouch=null;this.say('Nothing to touch from here. Turn the camera a little.','',2);return}this.lastTouch=best;best.poke(r.s,a);
}
markChosen(v){const s=this.play.sim,i=this.sel;if(i===null||i<0)return;if(!s.on(i)){this.sel=null;return}const ok=i===0||this.mayHit(i),c=ok?MINT:HOT,t=v.time,f=v.flats;f.ring(s.x[i],s.z[i],s.r[i]+.013+.002*Math.sin(t*5),Math.max(.0035,(v.thin||0)*2),c,1);f.ring(s.x[i],s.z[i],s.r[i]+.024,Math.max(.002,v.thin||0),c,.7,{dashes:8,turn:t});if(!ok)f.cross(s.x[i],s.z[i],s.r[i]*.7,HOT,1,{w:.004,list:'top',y:s.r[i]*2.05})}
act(name,v){
const y=this.play;if(this.reel&&name!=='pause'){this.reel.act&&this.reel.act(name,v);return}
if(name==='view'){this.app.save.set('camera',v);this.yaw=this.pitch=0}else if(name==='zoom')this.zoom=clamp(this.zoom*v,.75,2.6);
else if(name==='pause')this.app.pause();else if(name==='replay')this.openReel();else if(name==='pin'){y.pin=!y.pin;this.say(y.pin?'The spin stays after the shot.':'The spin goes back to the middle after the shot.','',2)}
else if(name==='spin'){if(this.mine)y.spin(v[0],v[1])}else if(name==='lean'){if(this.mine&&y.phase==='aim')y.lean(y.tilt+v)}else if(name==='power')y.power=v;else if(name==='shoot'){if(this.mine)y.shoot()}
else if(name==='confirm'){if(y.confirm()){this.set1=false;this.app.sound.play('tap');this.placed&&this.placed()}else this.say('The cue ball does not fit there.','foul',2)}
else if(name==='rest'){if(this.rested!==null&&y.phase==='aim'&&!this.locked){y.angle=this.rested;this.hold()}}
}
choosePocket(k){this.play.pocket=k;this.app.sound.play('good');this.say(`The 8 goes into the ${POCKETS[k].name} pocket.`,'good',2.2)}
needPocket(){this.app.sound.play('no');this.say('Call a pocket first: click one, or press Tab.','',4)}
goal(){
const y=this.play,c=this.app.cam,s=y.sim,k=this.camera,o={x:s.on(0)||s.state[0]===3?s.x[0]:y.spot[0],z:s.on(0)||s.state[0]===3?s.z[0]:y.spot[1],angle:y.angle,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch};
if(y.phase==='place')return viewGoal(c,k==='wide'?'wide':'top',{...o,zoom:1});
if(k==='cue'&&(!this.mine||y.phase==='roll'||y.phase==='off')){if(!this.mine)return viewGoal(c,'wide',{...o,zoom:Math.min(1.1,this.zoom)});return watchGoal(c,y.angle,{yaw:this.yaw})}
if(k==='cue')o.pitch+=y.tilt*.92;                                    // a raised cue: the camera stays above it
if(k==='wide'&&(y.phase==='roll'||y.phase==='off'))o.x=o.z=0;if(k==='top'&&y.phase==='roll'){o.x=o.z=0}return viewGoal(c,k,o);
}
speed(){const y=this.play;return y.phase==='roll'?1.7:this.held&&this.held.kind==='orbit'?14:this.camera==='cue'&&y.aiming?11:4.2}
scene(dt){
if(this.reel)return this.reel.scene(dt);const v=this.app.view,y=this.play;y.paint(v,{help:this.set.guide,own:this.mine,quiet:this.quiet});this.decorate(v,y.sim,dt);this.markChosen(v);return this.dressScene(y.scene({dt,top:this.camera==='top'}),y.sim);
}
labels(sim,at){const all=this.set.numbers||this.app.more.access.marks,one=this.sel>0?this.sel:0;if(!all&&!one){if(this.hadTags){this.ui.numbers([]);this.hadTags=false}return}this.hadTags=true;const v=this.app.view,l=[],p=[0,0,0];for(let i=1;i<16;i++)if(sim.on(i)&&(all||i===one)){at(i,p);const s=v.spot(p[0],p[1]+sim.r[i]*1.1,p[2]);if(s[2]>0)l.push({id:i,x:s[0]+13,y:s[1]-11,on:i===one})}this.ui.numbers(l)}
hints(){
const y=this.play,p=y.phase;if(!this.mine)return p==='roll'||p==='off'||p==='show'?[[['view'],'camera'],[['overhead'],'from above'],[['camLeft','camRight'],'turn'],[['pause'],'pause']]:null;
if(p==='place')return [[['aimLeft','aimRight','powerUp','powerDown'],'move the cue ball'],[['shootBar'],'put it down'],[['fine'],'small steps']];if(p==='pull')return [[['pause'],'cancel']];
if(p==='aim')return [[['aimLeft','aimRight'],'aim'],[['powerUp','powerDown'],'power'],[['shoot'],'hold and let go'],[['next'],y.call?'pocket':'next ball'],[['tiltUp','tiltDown'],'raise the cue'],[['inspect'],'balls'],[['help'],'all keys']];return p==='roll'?[[['view'],'camera'],[['overhead'],'from above']]:null;
}
get modeName(){return {normal:'Normal',crazy:'Crazy',china:'China Mode',breaks:'The Break Show',practice:'Practice',tutorial:'Tutorial'}[this.id]||''}
hud(){
const y=this.play,f=[...(this.foot?this.foot():[])];if(this.mine&&y.phase==='place')f.unshift(['Place the cue ball here',()=>this.act('confirm'),'main','check']);else if(this.mine&&y.phase==='aim'&&y.hand&&!this.noMove)f.push(['Move the cue ball',()=>{this.set1=false;y.pick()},'','hand']);
return {...this.cards(),view:this.camera,power:y.power,live:y.phase==='pull'||y.phase==='show'?y.pulled:undefined,pulling:y.phase==='pull',side:y.side,up:y.up,tilt:y.tilt,pin:y.pin,time:this.began,mode:this.modeName,sel:this.sel,ok:this.sel>0&&this.mayHit(this.sel),hints:this.app.more.controls.hints?this.hints():null,balls:this.looking?[...Array(15).keys()].map(i=>[i+1,!y.sim.on(i+1),this.mayHit(i+1)]):null,rest:[...Array(15).keys()].filter(i=>y.sim.on(i+1)).length,shoot:this.mine&&y.phase==='aim',replay:y.films.length>0&&(y.phase==='aim'||y.phase==='place'||y.phase==='off'),foot:f};
}
openReel(o){const y=this.play;if(!y.films.length||y.phase==='roll'||y.phase==='stroke'||y.phase==='pull'||y.phase==='show')return;this.app.sound.play('click');this.reel=new Reel(this,y.films,o);this.ui.hud.hidden=this.ui.foot.hidden=true;this.ui.say('');this.app.layout()}
closeReel(){if(!this.reel)return;this.reel.close();this.reel=null;this.ui.foot.hidden=false;this.app.layout()}
}
return {Session}});
def('normal.js',()=>{
const {RIVALS}=$('data.js');
const {random,newSeed}=$('math.js');
const {rack,respot,HEAD}=$('table.js');
const {Match,SOLIDS,STRIPES,facts}=$('rules.js');
const {think,contextOf}=$('ai.js');
const {payNormal}=$('save.js');
const {Session}=$('session.js');
const CUES={rookie:'maple',regular:'rosewood',expert:'carbon'},NAMES={solid:'Solids',stripe:'Stripes'};
class Normal extends Session{
constructor(app,{rival='regular',best=1,resume=null}={},id='normal'){
super(app,id);const r=RIVALS.find(x=>x.id===(resume?resume.match.rival:rival))||RIVALS[1];
const {next=false,...old}=resume?resume.match:{};this.match=new Match(resume?old:{rival:r.id,best,seed:newSeed(),names:['You',r.name]});if(next)this.match.next();app.save.data.last={mode:id,rival:r.id,best:this.match.best};
if(resume&&!next){this.play.lay(resume.balls,this.match.seed);this.play.fillTray(this.match.down);this.say('Welcome back. The table is just as you left it.','good')}else{this.rack();this.say(this.match.turn===0?'Your break. Put the cue ball behind the line and hit the rack hard.':`${r.name} breaks.`)}
this.by0=resume?-1:app.pointed;this.store();this.later(.2,()=>this.turn());
}
rack(){const m=this.match,s=(m.seed+m.rack*7919+m.shots)>>>0;this.play.lay([{id:0,x:HEAD,z:0},...rack(s)],s);const r=this.app.room;if(r&&r.racked)r.racked(this.app)}
payFor(o){return payNormal(o)}
booked(){}
store(){const s=this.app.save;s.data.resume={mode:this.id,match:this.match.save(),balls:this.play.balls()};s.write()}
turn(){
const m=this.match,y=this.play;this.locked=false;this.rested=null;this.still=null;this.set1=false;
if(m.offer){if(m.turn===0)this.offer();else{m.choose(false);this.later(.6,()=>{this.say(`${m.names[1]} takes the table as it is, ball in hand.`);this.turn()})}return}
this.mine=m.turn===0;
if(this.mine){y.turn({hand:m.hand,legal:m.legal(),eight:m.onEight(),cue:this.gear.cue});if(m.hand&&m.shots)this.app.sound.play('move');if(m.onEight()&&!m.breaking)this.say('Call a pocket for the 8: press Tab, or click one.','',6)}
else{y.phase='off';y.call=m.onEight();this.brain=think(y.sim,contextOf(m),m.rival,random((m.seed+m.shots*613+m.rack*29)>>>0));this.thought=0;this.plan=null}
}
async offer(){
this.mine=true;this.play.phase='off';const m=this.match,again=await this.ui.ask({title:'That was not a legal break',text:`${m.names[1]} sent too few balls to the cushions. You choose:`,buttons:[['Play on, ball in hand',false,'main'],['Break again myself',true]],escape:false});if(this.gone)return;
m.choose(again);if(again)this.rack();this.store();this.turn();
}
tick(dt){
if(!this.brain)return;this.thought+=dt;const end=performance.now()+(dt>.025?9:6),m=this.match,y=this.play;let r=null;do{r=this.brain.next()}while(!r.done&&performance.now()<end);if(r.done)this.plan=this.plan||r.value;
if(!this.plan||this.thought<(this.set.fast?.15:.7))return;const p=this.plan;this.brain=null;this.plan=null;
if(p.place){y.put(0,...p.place);this.app.sound.play('tap')}else if(!y.sim.on(0))y.put(0,...respotCue(y.sim));y.turn({hand:false,legal:m.legal(),eight:m.onEight(),cue:CUES[m.rival],keep:true});y.auto(p,{fast:this.set.fast});
}
settled(log,shot){
const m=this.match,y=this.play,who=m.turn,wasBreak=m.breaking,r=m.judge(log,shot.pocket),app=this.app,s=app.save;this.mine=false;for(const b of r.respot)y.put(b,...respot(y.sim,b));if(r.cue&&!y.sim.on(0))y.sim.take(0);
if(who===0){
const f=facts(log);app.shotDone&&app.shotDone({log,shot,facts:f,mode:this.id,film:y.films[y.films.length-1],sim:y.sim,down:m.down});
if(!r.foul||wasBreak){const mine=f.pots.filter(q=>q.ball!==8&&(m.group[0]===null||(m.group[0]==='solid')===(q.ball<8)));if(mine.length&&!f.scratch){s.data.stats.pots+=mine.length;app.track('pot',mine.length)}const b=f.pots.filter(q=>q.rails.length).length;if(b&&!r.foul)app.track('bank',b)}
if(m.streak>1)app.track('streak',m.streak);if(m.streak>s.data.best.run)s.data.best.run=m.streak;
}
if(r.perfect&&who===0)app.progress.perfect();app.sound.play(r.win===0?'win':r.win===1?'lose':r.foul?'foul':r.keep&&who===0?'good':'move');this.say(r.line,r.foul?'foul':r.keep&&who===0?'good':'',5.5);
if(r.win>=0){this.later(1.5,()=>this.finish(r));return}this.store();this.later(r.foul?1.15:.55,()=>this.turn());
}
finish(r){
const m=this.match,app=this.app,s=app.save,won=r.win===0,balls=m.legalPots(0),pay=s.pay(m.rackId,this.payFor({balls,won,shots:m.took[0],perfect:m.perfect}));
if(pay.paid){s.data.stats.racks++;if(won){s.data.stats.wins++;s.data.stats.won[m.rival]++;if(!m.scratches[0])app.track('cleanWin',1);if(m.rival!=='rookie')app.track('winHard',1)}}
this.booked(pay);const all=m.over&&m.wins[0]>m.wins[1];app.progress.match({mode:this.id,won:all,over:m.over,keys:this.by0===app.pointed});s.data.resume=m.over?null:{mode:this.id,match:{...m.save(),next:true},balls:[]};s.write();if(pay.total)app.sound.play('coin');
const names=m.names,score=m.best>1?`${m.wins[0]} : ${m.wins[1]}`:null,B=[];
if(!m.over)B.push(['Next rack',()=>{app.ui.close();this.nextRack()},'main','play']);else B.push(['Play again',()=>app.start(this.id,{rival:m.rival,best:m.best}),'main','replay']);B.push(['Shop',()=>app.leaveTo('shop')],['Home',()=>app.leaveTo('home')]);
app.ui.results({over:m.over&&m.best>1?(m.wins[0]>m.wins[1]?'You win the match':`${names[1]} wins the match`):null,title:won?'You win the rack':`${names[1]} wins the rack`,text:r.line,score,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),tone:won?'won':'',buttons:B});this.done=true;
}
nextRack(){this.done=false;this.match.next();this.rack();this.store();this.say(this.match.turn===0?'Your break.':`${this.match.names[1]} breaks.`);this.later(.3,()=>this.turn())}
cards(){
const m=this.match,card=p=>{const g=m.group[p],on=m.turn===p&&!this.done,list=g==='solid'?SOLIDS:g==='stripe'?STRIPES:null;return {name:m.names[p],note:m.onEight(p)?'On the 8':g?NAMES[g]:m.breaking?(on?'To break':'Waiting'):'Open table',balls:list?[...list.map(b=>[b,m.down.includes(b)]),[8,m.down.includes(8)||!m.onEight(p)]]:null,on}};
return {left:card(0),mid:m.best>1?{big:`${m.wins[0]} : ${m.wins[1]}`,text:'Best of three'}:{text:this.brain?'Thinking…':m.turn===0?'Your turn':this.play.phase==='show'?'Aiming…':m.names[1]+"'s turn"},right:card(1)};
}
placed(){this.say('')}
foot(){return this.brain&&!this.set.fast?[['Play faster',()=>{this.app.save.set('fast',true)},'','next']]:[]}
pauseInfo(){return {text:'Your match is saved after every shot. You can leave and come back later.',confirm:null,restart:'New match'}}
restart(){this.app.start(this.id,{rival:this.match.rival,best:this.match.best})}
leave(){this.gone=true;this.brain=null;super.leave()}
}
const respotCue=sim=>{sim.put(0,HEAD,0);return [HEAD,0]};
return {Normal}});
def('minis.js',()=>{
const {TAU,clamp,mix,part,smooth,ease}=$('math.js');
const {FONT,TEXT}=$('paint.js');
const {h}=$('dom.js');
const W=320,H=180,NAVY='#0b1326',N2='#131d36',N3='#1d2946',LINE='#33415f',BRASS='#d3a653',B2='#f0c878',IV='#f4ecd8',DIM='#b3bccd',MINT='#7fe3c4',MOON='#5fe0d0',FELT='#12784a',DARK='#07080c',RED='#c4262e',WOOD='#5d3d22',PAPER='#fbf6e6',HAND="'Segoe Print','Comic Sans MS',cursive";
const SOLID=['#f3ead2','#f3b50b','#1b45b0','#d0201d','#5a2f97','#ee6a14','#0c7a43','#8a1d24','#0b0b0c'],rnd=i=>{const s=Math.sin(i*127.1+3)*43758.5453;return s-Math.floor(s)},{sin,cos,PI,abs,min,max,floor,exp,hypot}=Math;
class Pen{
constructor(g){this.g=g}
box(x,y,w,q,c,r=0){const g=this.g;g.fillStyle=c;g.beginPath();r?g.roundRect(x,y,w,q,r):g.rect(x,y,w,q);g.fill()}
frame(x,y,w,q,l,c,r=0){const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.roundRect(x,y,w,q,r);g.stroke()}
disc(x,y,r,c,ry=r,turn=0){if(r<=0||ry<=0)return;const g=this.g;g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,turn,0,TAU);g.fill()}
ring(x,y,r,l,c,a=0,b=TAU){if(r<=0)return;const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
line(p,l,c){const g=this.g;g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
poly(p,c){const g=this.g;g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
path(d,c,l=0){const g=this.g,q=new Path2D(d);if(l){g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.stroke(q)}else{g.fillStyle=c;g.fill(q)}}
text(s,x,y,size,c,{font=FONT,align='center',most=1e4,bold=''}={}){const g=this.g;g.font=`${bold} ${size}px ${font}`;g.fillStyle=c;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y,most)}
at(x,y,turn,s,fn,sy=s){const g=this.g;g.save();g.translate(x,y);g.rotate(turn);g.scale(s,sy);fn();g.restore()}
clip(x,y,w,q,fn,r=0){const g=this.g;g.save();g.beginPath();r?g.roundRect(x,y,w,q,r):g.rect(x,y,w,q);g.clip();fn();g.restore()}
fade(a,fn){const g=this.g;if(a<=.01)return;g.save();g.globalAlpha*=a;fn();g.restore()}
back(a=N2,b=NAVY){const g=this.g,q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)}
glow(x,y,r,c,a=1){const g=this.g,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c[0]==='#'?c+'00':c.replace(/[\d.]+\)$/,'0)'));g.save();g.globalAlpha*=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
stars(n,to=H,seed=1){for(let i=0;i<n;i++)this.disc(rnd(i*3+seed)*W,rnd(i*3+1+seed)*to,.5+rnd(i*3+2+seed)*.9,`rgba(244,236,216,${.25+.6*rnd(i+seed*9)})`)}
moon(x,y,r){const g=this.g;this.disc(x,y,r,MOON);this.disc(x+r*.1,y-r*.06,r*.88,DARK);this.disc(x+r*.14,y-r*.1,r*.41,'#f3ead6');this.text('8',x+r*.14,y+r*.13,r*.68,DARK)}
ball(x,y,r,id,turn=0){
const g=this.g,c=SOLID[id>8?id-8:id];g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(turn);g.fillStyle=id>8?SOLID[0]:c;g.fillRect(-r,-r,2*r,2*r);if(id>8){g.fillStyle=c;g.fillRect(-r,-r*.56,2*r,r*1.12)}
if(id){g.beginPath();g.arc(0,0,r*.47,0,TAU);g.fillStyle='#f8f1df';g.fill();if(r>7){g.fillStyle=DARK;g.font=`${r*(id>9?.66:.78)}px ${FONT}`;g.textAlign='center';g.fillText(id,0,r*.27)}}g.rotate(-turn);const q=g.createRadialGradient(-r*.35,-r*.45,r*.1,0,0,r*1.05);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.3,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
cue(x,y,turn,l=120,k=1){this.at(x,y,turn,k,()=>{this.box(0,-1.7,4,3.4,'#3d6f93',1);this.box(3,-1.9,5,3.8,IV);this.poly([[8,-1.9],[l*.55,-2.7],[l*.55,2.7],[8,1.9]],'#ead2a2');this.poly([[l*.55,-2.7],[l,-3.8],[l,3.8],[l*.55,2.7]],'#7d3a22');this.box(l*.55,-2.7,3,5.4,BRASS)})}
hand(x,y,l,a,w,c){this.line([[x,y],[x+sin(a)*l,y-cos(a)*l]],w,c)}
clock(x,y,r,turns,base=.62){this.disc(x,y,r,'#c9993f');this.disc(x,y,r*.88,NAVY);for(let i=0;i<12;i++){const a=i/12*TAU;this.line([[x+sin(a)*r*.7,y-cos(a)*r*.7],[x+sin(a)*r*.8,y-cos(a)*r*.8]],1.6,IV)}this.hand(x,y,r*.42,(base+turns/12)*TAU,3.4,IV);this.hand(x,y,r*.64,(base*12+turns)*TAU,2.4,IV);this.disc(x,y,2.4,BRASS)}
table(rail=0){const g=this.g,q=g.createRadialGradient(W/2,H*.4,10,W/2,H*.4,W*.62);q.addColorStop(0,'#1a8f5a');q.addColorStop(1,'#0a4c2e');g.fillStyle=q;g.fillRect(0,0,W,H);if(rail){this.box(0,H-rail,W,rail,'#4a2a17');this.box(0,H-rail-9,W,9,'#0d5f3a');this.box(0,H-rail,W,2,'#7a4a2a')}}
puff(x,y,t,n=7,s=1,c='rgba(190,215,235,',seed=1){if(t<=0||t>1)return;for(let i=0;i<n;i++){const a=rnd(i+seed)*TAU,d=(4+16*rnd(i*2+seed))*s*ease.out(t);this.disc(x+cos(a)*d,y+sin(a)*d*.7-6*t*s,(2.5+3.5*rnd(i*5+seed))*s*(1+t),c+(.5*(1-t))+')')}}
figure(x,y,k,lean=0,arm=.6){this.at(x,y,lean,k,()=>{this.disc(0,-31,5.5,'#e8cfa4');this.path('M-6-24h12l2 24h-16Z','#26324f');this.line([[-3,0],[-3.500,14]],4,'#1a2238');this.line([[3,0],[4,14]],4,'#1a2238');this.line([[4,-20],[12,-20+arm*14],[20,-13+arm*4]],3.4,'#26324f')})}
}
const wheel=(p,x,y,r,a,c='#15171c')=>{p.disc(x,y,r,c);p.disc(x,y,r*.6,'#9aa4b5');for(let i=0;i<5;i++){const b=a+i/5*TAU;p.line([[x,y],[x+cos(b)*r*.55,y+sin(b)*r*.55]],r*.12,'#3a4152')}p.disc(x,y,r*.16,'#22262e')};
const COIN=(p,x,y,r,sy,turn=0)=>p.at(x,y,turn,1,()=>{p.disc(0,0,r,'#9c7424',r*sy);p.disc(0,-1,r*.96,'#e2b14e',r*.96*sy);p.disc(0,-1,r*.76,'#f3cf7c',r*.76*sy);if(sy>.3)p.at(0,0,0,1,()=>p.text('8',0,r*.38,r*1.05,'#b98a2e'),sy)});
const FILMS={
1:[4.6,(p,t)=>{
p.back();p.stars(26,120);const n=min(8,floor(t/.14)),hit=t<1.12?max(0,1-(t/.14%1)*1.6):0;p.moon(60,72,33+hit*3);for(let i=0;i<8;i++)p.disc(25+i*10,130,3,i<n?MOON:LINE);const k=part(1.25,1.65,t),f=abs(1-k*2);
p.at(204,58,0,1,()=>{p.box(-84,-34,168,68,'#060c18',9);p.frame(-84,-34,168,68,2.5,MINT,9);if(k<.5)p.text('OPEN LATE',0,11,30,MINT);else{p.text('OPEN TILL',0,-4,25,MINT);p.text('YESTERDAY',0,23,25,MINT)}},max(.04,f));p.clock(204,136,31,-ease.both(part(1.3,4.2,t))*4);
}],
2:[5,(p,t)=>{
p.box(0,0,W,142,'#4a2a17');for(let i=0;i<9;i++)p.box(0,i*17,W,1.5,'rgba(0,0,0,.18)');p.box(0,142,W,38,'#1b2134');p.box(92,28,136,84,'#c9993f',7);p.box(101,37,118,66,'#0d0906',4);
const out=ease.out(part(.2,.8,t)),stuck=t>.8&&t<1.9?sin(t*62)*2.4:0,fold=ease.both(part(1.95,2.6,t)),go=ease.in(part(2.75,3.05,t)),fall=part(3.05,3.4,t),open=ease.back(part(3.4,3.8,t)),roll=ease.out(part(3.7,4.9,t)),r=45,sy=mix(1,.44,fold)*(1-open)+open;
const draw=()=>COIN(p,160+stuck+roll*100,mix(70,144-r*.98*(.44+.56*open),ease.in(fall))+go*4,r*mix(.8,1,out),sy,roll*3.4);if(t<2.75)p.clip(101,37,118,66,draw,4);else draw();if(t>.8&&t<1.9)for(const s of [-1,1])p.line([[160+s*66,24],[160+s*74,15]],2.5,B2);if(t<.5)p.at(160,37,0,1,()=>p.box(-59,0,118,66,'#e0b354',4),1-out);
}],
3:[4.2,(p,t)=>{
p.back();const n=floor(part(.2,2.6,t)*8)/8,y=132-n*122;p.clip(70,6,180,126,()=>{p.box(88,y,144,140,PAPER);p.text('POOL HALL 24',160,y+19,16,'#20242e');for(const [i,a,b] of [[0,'1 cube of chalk','FREE'],[1,'Handling, 400%','0.00'],[2,'Total','0.00']]){p.text(a,96,y+41+i*17,11,'#20242e',{font:TEXT,align:'left'});p.text(b,224,y+41+i*17,11,'#20242e',{font:TEXT,align:'right',bold:'700'})}p.box(96,y+63+0,128,.8,'#8a8674');p.text('Thank you. You save 400%.',160,y+97,9.5,'#6a6a62',{font:TEXT});for(let i=0;i<22;i++)p.box(108+i*4.8,y+103,1+rnd(i)*2.4,14,'#20242e')});
p.box(58,130,204,44,N3,8);p.box(74,130,172,6,DARK,3);p.box(80,148,30,16,'#2d63a8',2);p.text('CHALK',95,160.5,9,'#cfe4ff');for(let i=0;i<3;i++)p.disc(214+i*13,156,4,i===0&&t<2.7&&floor(t*12)%2?MINT:LINE);
}],
4:[4.4,(p,t)=>{
p.back();const a=.3*(1-ease.out(part(0,1.2,t)));p.at(160,214,a,1,()=>{p.poly([[-4.5,-150],[4.5,-150],[7,0],[-7,0]],'#ead2a2');p.box(-4.8,-160,9.6,12,IV,1);p.box(-4.8,-166,9.6,7,'#3d6f93',2);p.poly([[-6.500,-34],[6.500,-34],[7,0],[-7,0]],'#5b1f1a');
p.fade(part(1.3,1.6,t),()=>{const b=26*exp(-max(0,t-1.4)*2.1)*cos((t-1.4)*5);p.box(-50,-186,100,20,'#c9993f',6);p.box(-43,-183,86,14,'#b9e36a',6);p.box(-11,-183,1.6,14,'#4c6420');p.box(9.500,-183,1.600,14,'#4c6420');p.disc(b,-176,8,'rgba(255,255,255,.88)',5);p.disc(b-2,-178,2.500,'#fff',1.500)})});
const g=part(3.0,3.8,t);if(g>0&&g<1)for(let i=0;i<10;i++){const q=i/10*TAU;p.line([[160+cos(q)*(62+g*20),38+sin(q)*(24+g*14)],[160+cos(q)*(70+g*30),38+sin(q)*(28+g*20)]],2.500*(1-g)+.4,MINT)}
}],
6:[4.6,(p,t)=>{
p.back('#1b2540');const k=[.3,.62,.94].some(a=>t>a&&t<a+.13)?1:0,poke=[.3,.62,.94].reduce((s,a)=>s+max(0,1-abs(t-a-.03)/.14),0),n=ease.out(part(1.6,2.3,t));
p.at(160,120,-.03,1,()=>p.clip(-90,0,180,60,()=>{p.at(0,mix(-46,4,n),0,1,()=>{p.box(-74,0,148,44,PAPER,2);p.text('still buffering.',0,27,16,'#26324f',{font:HAND});for(let i=0;i<3;i++)p.disc(-8+i*8,37,2,floor(t*4)%3===i?'#26324f':'#c9c2ae')})}));
p.at(160,78,k*.09*(floor(t*30)%2?1:-1),1,()=>{p.path('M-22-14v-17a22 22 0 0 1 44 0v17','#93a0ba',9);p.box(-38,-16,76,60,'#8b98b3',9);p.box(-38,-16,76,60,'rgba(0,0,0,.12)',9);p.disc(0,8,7,NAVY);p.poly([[-4,8],[4,8],[6,26],[-6,26]],NAVY)});p.cue(118-poke*-4,92,PI+.32,58);p.cue(202-poke*4,92,-.32,58);
if(k)for(const s of [-1,1])p.line([[160+s*52,52],[160+s*62,44]],2.500,B2);
}],
7:[4.8,(p,t)=>{
p.back('#2a2f5c','#b8623e');for(let i=0;i<15;i++){const x=i*23-6,q=26+rnd(i)*44;p.box(x,118-q,20,q,'#171c36');for(let j=0;j<q/9-1;j++)if(rnd(i*9+j)>.45)p.box(x+4+(j%2)*7,122-q+j*9,4,4,'#ffd98a')}p.box(0,118,W,62,'#12172b');p.box(0,152,W,2.500,'#4c556e');
const x=mix(-150,96,ease.out(part(.1,1.7,t))),f=part(2.2,2.6,t);p.at(x,72+(t>1.65?sin(t*30)*exp(-(t-1.65)*6)*2:0),0,1,()=>{p.box(0,0,150,74,'#8a1a2f',9);p.box(0,40,150,6,B2);p.box(4,-7,142,9,'#e8dcc0',4);for(let i=0;i<4;i++){p.box(11+i*34,10,26,24,'#ffe2a0',3);p.box(11+i*34,10,26,24,'rgba(255,180,80,.25)',3)}p.disc(24,24,5,'#26324f');p.box(18,27,12,7,'#26324f',3);p.box(16,18,16,3,'#1a2238',1);for(const w of [30,120]){p.disc(w,76,9,'#0e1018');p.disc(w,76,3.500,'#7d8799')}});
p.at(x+88,58,0,1,()=>{p.box(-52,-12,104,22,DARK,3);p.text(f<.5?'24 DEPOT':'POCKET 6',0,5,17,f<.5?'#d9a441':MINT)},max(.05,abs(1-f*2)));const b=t>.9&&t<2?sin(t*34)*.35*exp(-(t-.9)*2):0;p.at(284,20,b,1,()=>{p.path('M-13 22q2-22 13-22t13 22Z',BRASS);p.disc(0,24,4,'#8a6522')});p.line([[284,0],[284,20]],2.500,'#8a6522');
}],
8:[4.4,(p,t)=>{
p.back('#141b3c','#2b2450');p.stars(24,70,4);const hit=[.2,.62,1.04],song=[1.7,1.95,2.2,2.45],lit=k=>max(...(k?[hit[1],song[1],song[3]]:[hit[0],hit[2],song[0],song[2]]).map(a=>t>a?exp(-(t-a)*2.2):0),.75*smooth(3.3,3.9,t));
const half=(s,y0,o)=>p.fade(o,()=>p.at(0,y0,0,1,()=>{p.line([[0,-22],[W,-22]],4,'#c4462e');for(const [i,x] of [[0,100],[1,222]]){for(const d of [-7,7])p.box(x+d-2.500,-88,5,88,'#d0512f',1);for(const y of [-84,-62,-40])p.box(x-8,y,16,4,'#d0512f');const l=lit(i);p.glow(x,-86,44,'rgba(255,214,120,.95)',l);p.disc(x,-90,3.500,l>.2?'#fff3c4':'#8a5a3a')}
for(const [a,b,c] of [[-40,-88,100],[100,-88,222],[222,-88,360]]){const l=[];for(let i=0;i<=14;i++){const u=i/14;l.push([mix(a,c,u),(a<0?mix(-30,-86,u*u):c>W?mix(-86,-30,1-(1-u)*(1-u)):-86+240*u*(1-u)*.98)])}p.line(l,1.800,'#d0512f')}},s));
p.box(0,116,W,64,'#101534');half(1,116,1);half(-.62,117,.42);for(let i=0;i<12;i++)p.box((i*53+t*9)%W,124+i*4.600,26,1.200,'rgba(255,255,255,.08)');song.forEach((a,i)=>{const u=part(a,a+1.500,t);if(u>0&&u<1)p.fade(1-u,()=>p.text(i%2?'♪':'♫',100+(i%2)*122+sin(u*6+i)*8,30-u*22,20,B2,{font:TEXT}))});
}],
9:[4.4,(p,t)=>{
p.back('#e08a4a','#7a3a4e');p.box(0,126,W,54,'#3a3440');const rev=t>1.1&&t<2.7?1:0,j=rev?sin(t*70)*1.600:0;p.at(8,60+j,0,1,()=>{p.path('M0 66V22q0-8 10-9l40-3 24-24q5-5 14-5h26q10 0 12 10l5 24 34 7q9 2 9 12v32Z','#1766bf');p.path('M80-10h28q7 0 9 7l4 16H58Z','#9fd0ee');p.box(0,40,176,4,'rgba(255,255,255,.35)');p.disc(166,42,7,'#fff3c4');wheel(p,40,66,21,rev?t*30:0);wheel(p,138,66,21,rev?t*30:0)});if(rev)for(let i=0;i<4;i++){const u=(t*2.400+i/4)%1;p.disc(6-u*14,120-u*26,4+u*10,`rgba(220,220,225,${.5*(1-u)})`)}
const key=part(.25,.55,t);p.at(66,74,key*1.500,1,()=>{p.disc(0,-6,5,BRASS);p.disc(0,-7,2,'#1766bf');p.box(-1.500,-2,3,12,BRASS)});
const away=ease.out(part(1.200,3.200,t))*62,x=228+away;p.at(x,128,0,1,()=>{for(const s of [-1,1])wheel(p,s*13,0,5.500,-away*.2);p.box(-3,-26,6,24,'#5c6675');p.box(-16,-6,32,5,'#5c6675',2);p.disc(0,-46,25,'#e6ebf2');p.disc(0,-46,21,'#24304a');for(let i=0;i<4;i++){const a=t*(rev?34:9)+i*PI/2;p.disc(cos(a)*10,-46+sin(a)*10,9,'#7fe3c4',5,a)}p.disc(0,-46,4,IV);if(t>1.200){p.disc(-9,-58,5,'#fff');p.disc(9,-58,5,'#fff');p.disc(-10.500,-58,2,DARK);p.disc(7.500,-58,2,DARK)}});if(t>1.200&&t<2.800)p.text('!',x+4,42,30,'#fff');
}],
10:[4.6,(p,t)=>{
p.back('#57412f','#2a2230');p.box(0,146,W,34,'#4a4550');let a=0;for(const s of [.15,.6,1.05])a+=t>s?7*(1-exp(-(t-s)*1.300)):0;p.disc(96,96,54,'#101217');for(let i=0;i<18;i++){const b=a+i/18*TAU;p.line([[96+cos(b)*49,96+sin(b)*49],[96+cos(b+.09)*54,96+sin(b+.09)*54]],4,'#23262e')}wheel(p,96,96,40,a,'#1a1d24');for(let i=0;i<3;i++)p.fade(t>.15+i*.45&&t<.55+i*.45?.8:0,()=>p.ring(96,96,62,2.500,B2,-1.300,-.4));
const f=part(1.500,2.050,t),y=mix(44,130,ease.in(f)),sw=f>=1?sin((t-2.050)*20)*exp(-(t-2.050)*5)*4:0;p.line([[118,50],[150,y-22]],f<.1?1.500:0.001,'#e8dcc0');p.at(172,y+sw,mix(.1,-.12,f),1,()=>{p.path('M-34-22h56l12 12v32h-68Z',PAPER);p.disc(22,-10,3,'#57412f');p.text('1 OWNER',-6,-3,10.500,'#20242e',{font:TEXT,bold:'700'});p.text('good home',-6,13,10,'#6a6a62',{font:HAND})});
p.fade(smooth(2.300,2.700,t),()=>{p.box(200,30,106,62,DARK,7);p.frame(200,30,106,62,2.500,'#9aa4b5',7);const d=['0','0','0','0','0','8'];d.forEach((c,i)=>{const u=i===5?part(2.600,3.200,t):1,n=i===5?floor(u*8):0;p.box(207+i*15.800,40,13.500,22,i===5?PAPER:'#2a2f3a',2);p.text(i===5?n:c,213.700+i*15.800,57,17,i===5?DARK:IV)});p.text('miles, all sideways',253,81,10.500,IV,{font:TEXT})});
}],
11:[5,(p,t)=>{
p.back('#3b342a','#1c1a20');for(let i=0;i<8;i++)for(let j=0;j<11;j++)p.box(j*32+(i%2)*16-16,i*14,30,12,'rgba(240,225,190,.07)',1);p.box(0,138,W,42,'#4b4742');p.box(0,138,W,4,'#e0b42c');const m=()=>{p.box(116,18,88,126,'#b9202b',6);p.box(123,26,52,72,'#12182b',3);for(let i=0;i<4;i++)for(let j=0;j<4;j++)p.box(127+j*12,31+i*17,8,12,[MINT,B2,'#7fb6e6','#ee6a14'][(i+j)%4],2);p.box(180,30,18,44,'#7a1520',2);[0,1,2,3,4,5,6,7,8].forEach(i=>p.box(182+(i%3)*5.200,46+floor(i/3)*7,4,5,(t>.25&&t<.55&&i===7)||(t>.75&&t<1.050&&i===4)?'#fff':'#e8a0a6',1));p.box(182,33,14,9,DARK,1);p.text(t<.25?'--':t<.75?'0_':'08',189,40.500,8,MINT);p.box(128,108,48,18,DARK,3)};
const u=part(1.300,4.900,t)*2.150,train=q=>{const a=PI/2+q*TAU,x=160+cos(a)*92,y=134+sin(a)*26,s=.8+.3*sin(a),d=-sin(a)>=0?1:-1;return {x,y,s,d,front:sin(a)>-.05}},cars=[];if(t>1.150)for(let i=0;i<3;i++){const q=u-i*.055;if(q>-.05)cars.push([i,train(max(q,0))])}
const car=([i,c])=>p.at(c.x,c.y,0,c.s,()=>{p.g.scale(cos(PI/2+u*TAU)*0+(sin(PI/2+u*TAU)>0?-1:1),1);p.box(-13,-15,26,13,i?['','#1766bf','#0c7a43'][i]:'#d0201d',3);if(i===0){p.box(5,-22,5,8,DARK,1);p.box(-13,-23,11,10,'#d0201d',2);p.disc(13,-8,3,'#fff3c4')}else for(const w of [-6,4])p.box(w,-12,6,5,'#ffe2a0',1);p.disc(-7,-1,3.500,'#15171c');p.disc(7,-1,3.500,'#15171c')});
cars.filter(c=>!c[1].front).forEach(car);m();cars.filter(c=>c[1].front).reverse().forEach(car);if(t>1.300)for(let i=0;i<3;i++){const c=train(u),v=(t*1.300+i/3)%1;if(c.front)p.disc(c.x-c.s*8+v*7,c.y-26*c.s-v*20,3+v*6,`rgba(230,230,235,${.6*(1-v)})`)}
}],
12:[5,(p,t)=>{
p.back('#2a2a30','#16161c');p.box(0,40,W,96,'#0c0e14');const s=max(0,t-.3)*(t<1.300?300:90)+(t>1.300?210:0),car=(x,fn)=>p.at(x,52,0,1,()=>{p.box(0,0,290,80,'#3c5a7d',10);p.box(0,60,290,5,B2);fn();p.box(-7,30,8,30,'#1a1d26')});
const x=330-s*1.050;car(x-300,()=>{for(let i=0;i<5;i++)p.box(16+i*54,14,42,34,'#ffe9b8',4)});car(x,()=>{p.box(14,10,262,46,'#5a1f2c',4);p.clip(14,10,262,46,()=>{p.glow(145,8,90,'rgba(255,214,130,.9)');p.box(112,12,66,6,'#0c6a3a',2);p.box(86,39,118,7,FELT,1);p.box(82,43,126,6,WOOD,2);p.box(94,49,5,8,WOOD);p.box(192,49,5,8,WOOD);p.figure(70,46,.72,.3+.05*sin(t*5),.8);p.figure(228,44,.72,-.02,.2);const b=(t*1.500)%1;p.cue(104+sin(t*5)*4,37,PI,46,.8);p.ball(112+b*60,36,2.800,0);p.ball(178,36,2.800,8)},4)});car(x+300,()=>{for(let i=0;i<5;i++)p.box(16+i*54,14,42,34,'#ffe9b8',4)});
p.box(0,136,W,44,'#55504a');p.box(0,136,W,6,'#e0b42c');p.text('MIND THE GAP',160,166,17,'#2a2620');p.line([[284,0],[284,14]],3,'#777');p.clock(284,32,20,t*.4);if(t>.25&&t<.7)p.ring(284,32,24+(t-.25)*24,2,MINT);
}],
13:[5,(p,t)=>{
p.back('#1c2f63','#e2935a');p.stars(14,60,7);p.box(0,122,W,58,'#20242e');for(let i=0;i<7;i++){const L=t>.3,R=t>.8;p.glow(20+i*26,132,12,'rgba(255,214,120,.9)',L?.8:0);p.disc(20+i*26,132,2.600,L?'#fff3c4':'#4b5160');p.glow(20+i*42,168,15,'rgba(255,214,120,.9)',R?.8:0);p.disc(20+i*42,168,3.400,R?'#fff3c4':'#4b5160')}for(let i=0;i<5;i++)p.box(30+i*62,149,32,3,'#c9c9c0');
const u=part(1.300,4.700,t),run=min(1,u*2.200),up=max(0,u-.42)/.58,x=mix(40,160,run*run)+up*104,y=146-ease.in(min(1,up*1.200))*100,s=1-up*.6,leg=1-smooth(.12,.34,up);p.at(x,y,-up*.34,s*1.350,()=>{for(const w of [-12,9]){p.line([[w,-2],[w+(1-leg)*5,-2+9*leg]],1.500,'#cfc8b4');p.disc(w+(1-leg)*5,-2+10*leg,2.900*max(.2,leg),'#efe7d2')}p.poly([[30,-7],[-26,-15],[-16,-6]],'#fffdf6');p.poly([[30,-7],[-16,-6],[-22,2]],'#d8d0ba');p.poly([[30,-7],[-18,-9],[-30,-20]],'#f1ead8')});
}],
14:[5,(p,t)=>{
p.back('#31538a','#8fb3c9');p.box(0,150,W,30,'#3c4b3e');p.line([[64,152],[64,40]],5,'#c9ced8');const turn=ease.both(part(.2,1.800,t))*TAU,dir=cos(turn),sock=(x,y,k,c1,c2,ph)=>{for(let i=0;i<5;i++){const w=sin(t*7+ph+i*.8)*3*k;p.at(x+(i*17+8)*k*dir,y+w+i*1.500*k,.05*sin(t*7+ph+i),1,()=>{const r=(11-i*1.300)*k;p.poly([[-9*k*abs(dir)-1,-r],[9*k*abs(dir)+1,-r+1.200*k],[9*k*abs(dir)+1,r-1.200*k],[-9*k*abs(dir)-1,r]],i%2?c2:c1)})}};
sock(64,48,1.250,'#ee6a14','#f8f1df',0);const all=[[176,70],[206,88],[234,72],[262,92],[288,78]];all.forEach(([x,y],i)=>{const u=ease.both(part(1.900+i*.16,2.900+i*.16,t)),fx=60+i*52,fy=148;p.at(mix(fx,x,u),mix(fy,y,u)+sin(t*7+i)*3*u,mix(rnd(i)*2-1,0,u),1,()=>{const l=[];for(let k=0;k<=5;k++)l.push([-14+k*6,sin(t*8+i+k*.9)*2.600*u]);p.g.fillStyle=PAPER;p.g.beginPath();l.forEach(([a,b],k)=>k?p.g.lineTo(a,b-5):p.g.moveTo(a,b-5));l.reverse().forEach(([a,b])=>p.g.lineTo(a,b+5));p.g.fill();p.line([[-8,-1],[6,-1]],1,'#8a8674');p.line([[-8,2],[2,2]],1,'#8a8674')})});
}],
15:[5,(p,t)=>{
p.back('#3a0f1c','#1c0a12');p.box(70,24,150,150,'#c9993f',4);const o=ease.both(part(1.000,1.700,t)),o2=ease.both(part(2.100,2.600,t));p.box(78,32,134,142,'#26060e');p.clip(78,32,134,142,()=>{p.box(78,24,134,150,'#5a2030');p.box(78,150,134,24,'#38131d');p.box(120,86,50,66,'#d9b45a',2);p.box(125,91,40,61,'#1c0a12');p.clip(125,91,40,61,()=>{p.box(125,91,40,61,'#7a3040');p.glow(145,96,30,'rgba(255,220,150,.9)');const tap=t>2.700?abs(sin(t*9))*2.500:0;p.at(145,140,0,1,()=>{p.line([[-5,8],[-5,12]],2.500,'#1d3f86');p.line([[5,8],[7,12-tap]],2.500,'#1d3f86');p.box(-9,-10,18,18,'#3f86d9',2);p.box(-9,-4,18,8,'#1d3f86');p.disc(-4,-6,2.200,'#fff');p.disc(4,-6,2.200,'#fff');p.disc(-3.500,-6,1.100,DARK);p.disc(4.500,-6,1.100,DARK);p.line([[-7,-9.500],[-2,-8.500]],1.300,DARK);p.line([[7,-9.500],[2,-8.500]],1.300,DARK)});p.box(125-20*o2,91,20,61,'#e2c06a');p.box(145+20*o2,91,20,61,'#e2c06a')});p.box(78-67*o,24,67,150,'#d9b45a');p.box(145+67*o,24,67,150,'#d9b45a');p.box(142-67*o,24,3,150,'#a87e2c');p.box(145+67*o,24,3,150,'#a87e2c')});
p.box(240,60,44,84,'#c9993f',5);for(let i=0;i<8;i++){const b=i===7,on=b&&(t>.2&&t<.42||t>.55&&t<.77);p.disc(253+(i%2)*18,132-floor(i/2)*19,7.500,on?'#fff':b?'#ffe2a0':'#7a5519');p.text(i+1,253+(i%2)*18,136-floor(i/2)*19,11,on?DARK:b?DARK:IV)}p.box(116,3,58,19,DARK,4);p.text('8½',145,18.500,15,MINT,{font:TEXT,bold:'700'});
}],
16:[5.2,(p,t)=>{
p.back('#121a44','#3b2a60');for(let i=0;i<13;i++){const q=20+rnd(i+3)*46;p.box(i*26-4,88-q,22,q,'#0c1230');for(let j=0;j<q/8-1;j++)if(rnd(i*7+j)>.4)p.box(i*26+(j%3)*6,92-q+j*8,3,3,['#ffd98a','#ff8fb0','#8fd8ff'][(i+j)%3])}p.box(0,88,W,92,'#0d1436');for(let i=0;i<14;i++)p.box((i*47+t*14)%W,96+i*6,22+i,1.300,'rgba(255,255,255,.1)');
const boat=(x,y,f,o)=>p.fade(o,()=>p.at(x,y,0,1,()=>{p.path('M-38 0h76l-10 15h-56Z','#e8dcc0');p.box(-26,-13,46,13,'#c4262e',2);for(let i=0;i<5;i++)p.box(-22+i*8.500,-10,5.500,6,'#ffe2a0',1);p.box(4,-24,9,11,'#26324f',1);p.box(4,-21,9,3,B2)},f)),a=60+ease.out(part(0,2,t))*70,b=t<2?a:a+ease.both(part(2.100,3.900,t))*142;boat(a,80,1,1);boat(b,118,-1,.72);
const f=smooth(3.300,3.700,t);p.at(286,152,0,1,()=>{p.line([[0,0],[0,-52]],2.500,IV);const w=sin(t*8)*2;for(let i=0;i<4;i++)for(let j=0;j<3;j++)p.box(1+i*6.500,-52+j*6.500+w*i/4,6.500,6.500,(i+j)%2?DARK:'#fff')},f);if(t>3.900)for(let i=0;i<14;i++){const u=t-3.900;p.box(272+sin(i*4)*u*26,118-cos(i*2.500)*u*20+u*u*26,4,3,[MINT,B2,'#ff8fb0'][i%3])}
}],
17:[5,(p,t)=>{
p.back('#0f5f86','#062338');for(let i=0;i<5;i++)p.poly([[40+i*66,0],[60+i*66,0],[20+i*66+sin(t+i)*8,H],[-24+i*66+sin(t+i)*8,H]],'rgba(160,230,255,.05)');const u=part(0,3,t),x=mix(-50,390,u),y=62+sin(u*5)*12,f=sin(t*5);p.at(x,y,.06*cos(u*5),1,()=>{p.poly([[34,0],[4,-10],[-14,-32-f*16],[-20,-6],[-30,0],[-20,6],[-14,32+f*8],[4,10]],'#24506a');p.poly([[34,0],[4,-7],[-18,0],[4,7]],'#2f6885');p.line([[-28,0],[-66,3+f*4]],2,'#24506a');p.disc(26,-4,1.600,'#d6f0ff')});
let n=0;for(let r=0;r<5;r++)for(let c=0;c<=r;c++,n++){const at=part(.7+n*.05,1.700+n*.05,t),X=150+r*17,Y=104+(c-r/2)*19,sx=60+n*13,a=rnd(n)*TAU;if(at<=0)continue;const q=ease.out(at),bx=mix(sx,X,q)+cos(a+t*3)*.8,by=mix(66,Y,q)+sin(a+t*3)*.8;p.fade(1,()=>{p.disc(bx,by,8,'rgba(190,240,255,.22)');p.ring(bx,by,8,1.500,'rgba(215,248,255,.9)');p.disc(bx-2.800,by-3,1.900,'#fff')})}
}],
18:[5,(p,t)=>{
p.back('#05070f','#0b1020');p.stars(50,120,5);p.disc(262,52,34,'#1c5fae');p.disc(262,52,34,'rgba(255,255,255,.12)');p.path('M240 40q14-14 26-6t18 0q-2 16-16 14t-14 10q-12 0-14-18Z','#3f9b62');p.disc(254,44,34,'rgba(5,7,15,.35)');p.disc(160,260,130,'#9a9dab');for(const [x,y,r] of [[70,166,9],[214,158,12],[262,172,8]])p.disc(x,y,r,'#80838f',r*.4);
const c=part(.3,1.200,t),chalk=[mix(-10,118,ease.both(c)),mix(50,92,ease.both(c))+sin(t*3)*3*(1-c)],hop=abs(sin(part(1.300,2.200,t)*PI*2))*9,ax=mix(108,166,ease.both(part(1.300,2.200,t)));p.line([[196,134],[196,40]],3.500,'#d8dbe4');p.poly([[197,42],[232,46+sin(t*3)*2],[232,64+sin(t*3)*2],[197,62]],MINT);p.text('8',214,60,15,NAVY);
const rub=part(2.300,4.400,t),h2=104-abs(sin(rub*PI*4))*22;p.at(ax,130-hop,0,1,()=>{p.box(-15,-34,9,20,'#c7ccd8',3);p.box(-9,-36,18,22,'#f1f3f8',6);p.disc(0,-44,11,'#f1f3f8');p.disc(2.500,-44,8,'#26324f',6.500);p.disc(5,-47,2,'#fff');p.line([[-4,-15],[-5,0]],5.500,'#f1f3f8');p.line([[4,-15],[5,0]],5.500,'#f1f3f8')});const hand=t<1.200?[ax+14,104]:t<2.300?[ax+13,104-hop]:[190,h2];p.line([[ax+6,104-hop],hand],5,'#f1f3f8');
const k=t<1.200?chalk:[hand[0]+3,hand[1]-1];p.at(k[0],k[1],t<1.200?t*2:0,1,()=>{p.box(-6,-6,12,12,'#3f86d9',1.500);p.box(-6,-2,12,6,'#1d3f86')});if(rub>0&&rub<1)p.puff(194,h2,(t*3)%1,5,.6,'rgba(120,180,240,',floor(t*3));p.fade(rub,()=>p.line([[196,104],[196,82]],4.200,'#7fb6ee'));
}],
19:[4.4,(p,t)=>{
p.table();const hit=.52,x=t<hit?mix(-20,142,part(.1,hit,t)):142+min(10,(t-hit)*40)*exp(-(t-hit)*3);if(t<1.300)p.ball(t<hit?166:mix(166,350,part(hit,1.300,t)),90,14,3,max(0,t-hit)*9);p.disc(330,90,26,DARK);p.disc(x+2,94,14,'rgba(0,0,0,.35)');p.ball(x,90,14,0);
const k=ease.out(part(1.400,2,t));if(k>0)for(const s of [-1,1])p.line([[96,90+s*30],[96+k*96,90+s*30]],5,'#fbf8ee');p.fade(part(2,2.300,t),()=>{p.box(216,70,34,40,'#1766bf',5);p.text('P',233,100,30,'#fff')});
}],
20:[4.6,(p,t)=>{
p.table();const a=part(.1,.55,t),b=ease.out(part(.55,1.400,t)),x=t<.55?mix(70,214,a):mix(214,72,b);p.ring(70,96,15,1.500,'rgba(255,255,255,.5)');if(t<2)p.ball(t<.55?242:mix(242,370,part(.55,1.200,t)),96,14,5,max(0,t-.55)*9);p.ball(x,96,14,0);const y=t<2?mix(-120,0,ease.in(part(1.550,2,t))):t<2.350?0:mix(0,-160,ease.in(part(2.350,2.900,t)));
p.fade(t>2?.94:0,()=>p.at(200,92,-.12,1,()=>{p.box(-78,-28,156,56,'#be1a28',8);p.frame(-73,-23,146,46,1.5,'#ffefd6',4);p.text('RETURN',0,-2,21,'#ffefd6');p.text('TO SENDER',0,18,21,'#ffefd6')}));p.at(200,92+y,-.12,1,()=>{if(t<1.550||t>2.900)return;p.box(-80,-30,160,58,'#7d4a1c',8);p.box(-76,-28,152,8,'rgba(255,255,255,.14)',4);p.disc(0,-2,20,'#5a3212');p.disc(0,-7,18,'#9a6430');p.disc(-5,-13,6,'rgba(255,255,255,.3)')});p.puff(200,118,part(2,2.500,t),9,1.500,'rgba(230,200,190,');
}],
21:[5,(p,t,d)=>{
p.box(0,0,W,H,'#e9dfc4');for(let i=1;i<8;i++){p.box(i*40,0,1,H,'rgba(90,70,40,.13)');p.box(0,i*24,W,1,'rgba(90,70,40,.13)')}p.box(20,18,190,104,'#a9cfa8',6);p.frame(20,18,190,104,5,WOOD,6);const r=(d&&d.route)||[[-.8,.1],[.5,.6],[1.24,.1],[.1,-.6],[-1.24,-.05],[.5,.14]],q=r.map(([x,z])=>[clamp(115+x*70,26,204),clamp(70+z*70,24,116)]),L=q.slice(1).map((b,i)=>hypot(b[0]-q[i][0],b[1]-q[i][1])),all=L.reduce((s,l)=>s+l,0);let left=part(.3,3.300,t)*all;const l=[q[0]];for(let i=0;i<L.length&&left>0;i++){const u=min(1,left/L[i]);l.push([mix(q[i][0],q[i+1][0],u),mix(q[i][1],q[i+1][1],u)]);left-=L[i];if(u>=1&&i<L.length-1){const e=q[i+1];p.disc(e[0],e[1],5,'#fff');p.disc(e[0],e[1],3.500,RED)}}
p.g.setLineDash([1,7]);p.line(l,4,'#1b45b0');p.g.setLineDash([]);p.disc(q[0][0],q[0][1],6,'#1b45b0');p.disc(q[0][0],q[0][1],3,'#fff');const e=q[q.length-1];p.path(`M${e[0]} ${e[1]}q-9-11-9-17a9 9 0 0 1 18 0q0 6-9 17Z`,RED);p.disc(e[0],e[1]-17,3.500,'#fff');const c=l[l.length-1];p.ball(c[0],c[1],6,0);
p.box(20,132,280,40,'#fbf6e6',6);p.text('Scenic route',32,149,14,'#20242e',{font:TEXT,align:'left',bold:'700'});p.text('4 cushions, 1 nice view',32,164,11,'#6a6a62',{font:TEXT,align:'left'});p.fade(part(2.700,3.100,t),()=>{p.text('8 d 14 h',290,152,19,RED,{align:'right'});p.text('Arrival: a week from Thursday',290,166,9.500,'#6a6a62',{font:TEXT,align:'right'})});p.fade(1,()=>{p.text('N',262,44,16,'#20242e');p.poly([[262,50],[256,76],[262,70],[268,76]],'#20242e');p.text('1 : 8',262,96,11,'#6a6a62',{font:TEXT})});
}],
22:[4.8,(p,t,d)=>{
p.back('#4a2a17','#2a170d');const b=(d&&d.balls)||[3,11,6],ring=t>.2&&t<1?sin(t*50)*.12*(1-(t-.2)/.8):0;p.at(160,24,ring,1,()=>{p.path('M-15 22q1-25 15-25t15 25Z',BRASS);p.box(-19,20,38,5,'#8a6522',2);p.disc(0,28,4,'#8a6522')});if(t>.2&&t<1)for(const s of [-1,1]){p.ring(160,34,34+(t-.2)*18,2.500,B2,s>0?-.6:PI-.2,s>0?.2:PI+.6)}p.box(40,72,240,28,'#c9993f',6);p.box(52,81,216,10,DARK,4);
b.forEach((id,i)=>{const u=ease.out(part(.8+i*.6,1.300+i*.6,t)),x=92+i*68;if(u<=0)return;p.clip(x-34,86,68,94,()=>p.at(x,86+(u-1)*86,0,1,()=>{p.path('M-26 0h52v78l-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5Z',PAPER);p.text('DEPOSIT',0,17,12,'#6a6a62');p.ball(0,38,14,id);p.text('No. '+(i+1),0,66,12,'#20242e')}))});
}],
23:[4.8,(p,t)=>{
p.table();p.box(0,0,W,38,'#4a2a17');p.box(0,36,W,3,'#7a4a2a');p.box(0,39,110,14,'#0d5f3a');p.box(210,39,110,14,'#0d5f3a');p.disc(160,34,46,DARK);const J=[[214,104],[126,64],[193,60],[160,44]],T=[.05,.5,.72,.92,1.080];let x=J[0][0],y=J[0][1];if(t<T[1]){const u=part(T[0],T[1],t);x=mix(230,J[1][0],u);y=mix(170,J[1][1],u)}else for(let i=1;i<3;i++)if(t>=T[i]){const u=part(T[i],T[i+1],t);x=mix(J[i][0],J[i+1][0],u);y=mix(J[i][1],J[i+1][1],u)}const s=1-part(.95,1.250,t);if(s>0)p.ball(x,y,14*(.55+.45*s),8,t*9);for(const i of [1,2])if(t>T[i]&&t<T[i]+.2)p.ring(J[i][0]+(i===1?-10:10),J[i][1],8+(t-T[i])*50,2,'#fff');
const up=ease.back(part(1.500,1.950,t)),r=ease.out(part(2,2.500,t));if(up>.02)for(const k of [92,228])p.at(k,118,0,1,()=>{p.disc(0,0,14,'#a87e2c',5);p.box(-3,-70,6,70,B2,2);p.disc(0,-73,7,'#ffe2a0')},up);if(r>0){const l=[],e=92+136*r;for(let i=0;i<=16;i++){const u=i/16;l.push([mix(92,e,u),54+38*4*u*(1-u)*r+sin(t*5)*2*exp(-(t-2.500))])}p.line(l,8,'#8f1426');p.line(l.map(([a,q])=>[a,q-1.500]),3,'#c8324a');p.fade(part(2.500,2.700,t),()=>{p.box(130,96,60,24,DARK,3);p.frame(130,96,60,24,2,BRASS,3);p.text('CLOSED',160,114,15,B2)})}
}],
24:[4.8,(p,t)=>{
p.back('#26150c','#120a06');p.box(24,22,272,130,'#3a2114',8);p.box(34,32,252,110,'#1d2b26',4);const n=t<.8?0:t<1.500?1:t<2.300?2:3,card=(x,s,w=44)=>{p.box(x-w/2,46,w,66,'#0b0f12',6);p.box(x-w/2,46,w,33,'rgba(255,255,255,.075)',6);p.box(x-w/2,78,w,1.500,'#000');p.text(s,x,101,60,IV)};if(n<3){card(76,'8');if(n>0)p.text('×',122,94,40,B2);if(n>0)card(168,'8');if(n>1){p.text('=',212,92,40,B2);card(254,floor(t*14)%10)}}else{const k=ease.back(part(2.300,2.700,t));p.at(160,80,0,k,()=>{p.box(-50,-36,46,72,'#0b0f12',6);p.box(4,-36,46,72,'#0b0f12',6);p.text('6',-27,24,64,MINT);p.text('4',27,24,64,MINT)})}
p.text(n<2?'One moment':n<3?'Carry the 6':'8 × 8. Checked twice.',160,133,12.500,B2,{font:TEXT,bold:'600'});
}],
25:[4.4,(p,t,d)=>{
p.box(0,0,W,H,DARK);const f=t<.5?0:1,dt=(d&&d.dt)||.087;if(d&&d.photo&&f)p.g.drawImage(d.photo,20,12,280,280*d.photo.height/d.photo.width);else if(!f){p.table();[[70,2],[70,13]].forEach(([x,id],i)=>{const u=t/.5;p.ball(mix(x,i?232:250,u),60+i*60,13,id,u*9)})}else{p.box(20,12,280,144,'#8d8f94');for(const y of [54,112]){p.box(20,y-26,280,52,'#a9abb0');p.disc(292,y,24,'#1a1a1c')}p.line([[252,14],[252,154]],2.500,'#ff4a3d');p.g.save();p.g.filter='grayscale(1)';p.ball(251,54,17,2,4);p.ball(232,112,17,13,4);p.g.restore()}
if(f){p.frame(20,12,280,148,5,PAPER);p.box(92,142,136,30,PAPER,3);p.text(`+ ${dt.toFixed(3)} s`,160,164,20,RED)}p.fade(max(0,1-(t-.45)*3)*(t>.42?1:0),()=>p.box(0,0,W,H,'#fff'));
}],
26:[4.6,(p,t,d)=>{
p.back('#1a2350');const o=ease.out(part(.1,.6,t));p.at(160,92,-.03,1,()=>{p.box(-112*o-6,-66,112*o+6,132,'#f1e8d0',5);p.box(0,-66,112,132,PAPER,5);p.box(-1,-66,2,132,'#c9bd9c');p.fade(part(.5,.8,t),()=>{p.box(-104,-48,38,48,'#a9cfd8',3);p.ball(-85,-23,15,(d&&d.ball)||5);p.text('PASSPORT',-60,-38,14,'#3b4a6b',{align:'left'});['Name: '+['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen'][(d&&d.ball)||5],'Shape: round','Mood: rolling'].forEach((s,i)=>p.text(s,-60,-22+i*12,9,'#3b4a6b',{font:TEXT,align:'left',most:55}));for(let i=0;i<3;i++)p.box(-98,18+i*12,88,3,'rgba(59,74,107,.25)')});
[[1.200,36,-24,-.24,'#17a8c4','PORTAL A'],[2.200,70,26,.2,'#e07a1c','PORTAL B']].forEach(([a,x,y,r,c,s])=>{const u=t-a;if(u<0)return;p.at(x,y,r,1+.35*exp(-u*9),()=>{p.glow(0,0,54,c,.55+.2*sin(t*5));p.ring(0,0,27,3.500,c);p.ring(0,0,21,1.500,c);p.text(s,0,-1,11,c);p.text('ENTRY',0,11,9.500,c)})})});
}],
27:[5,(p,t,d)=>{
p.back('#2b3350');p.box(0,140,W,40,'#4b4742');p.box(0,140,W,5,'#e0b42c');const id=(d&&d.ball)||5,x=mix(-90,250,part(.1,2.200,t)),push=max(196,x+34),fall=part(2.050,2.350,t);p.disc(292,138,22,DARK,8);if(fall<1)p.ball(min(292,push+(x+34>196?0:0)),126+fall*26,11*(1-fall*.3),id,push*.09);p.at(x,138,0,1,()=>{for(const [i,c] of [[2,'#0c7a43'],[1,'#1766bf'],[0,'#d0201d']]){p.box(-i*36-14,-22,32,18,c,3);p.disc(-i*36-7,-3,4,DARK);p.disc(-i*36+11,-3,4,DARK)}p.box(8,-32,6,11,DARK,1);p.box(-14,-33,14,12,'#d0201d',2)});if(fall>0){p.box(0,139,W,2,'#e0b42c')}
p.at(48,34,.12,1,()=>{p.poly([[-20,-9],[4,-9],[22,-22],[22,22],[4,9],[-20,9]],'#9aa4b5');p.disc(22,0,7,'#5c6675',22);p.line([[-14,-9],[-14,-34]],3,'#5c6675')});if(t>2.500)for(let i=0;i<3;i++)p.fade(.5+.5*sin(t*14-i*2),()=>p.ring(76,37,12+i*9,2.800,B2,-.7,.7));p.fade(part(2.600,2.900,t),()=>{p.box(116,14,192,58,PAPER,9);p.poly([[118,38],[104,42],[118,50]],PAPER);p.text(`Thank you, ball ${id}, for choosing`,212,38,11.500,'#20242e',{font:TEXT,bold:'600'});p.text('public transportation.',212,55,11.500,'#20242e',{font:TEXT,bold:'600'})});
}],
28:[4.2,(p,t)=>{p.back('#101a33');PANEL(p,t)}],
29:[5,(p,t)=>{p.box(0,0,W,H,'#0c2f5e');SCAN(p,t)}],
30:[5.4,(p,t)=>{
p.back('#1a1410','#050506');const k=ease.both(part(.7,2.600,t)),R=mix(74,300,k),x=160,y=mix(92,100,k);p.disc(x,y,R,'#050507');p.g.save();p.g.beginPath();p.g.arc(x,y,R*.97,0,TAU);p.g.clip();const s=mix(.42,1.050,k);p.at(160,mix(76,96,k),0,s,()=>{
p.box(-700,-500,1400,1000,'#3a1a22');p.box(-700,46,1400,500,'#5a3a26');for(let i=0;i<17;i++)p.box(-338+i*42,-300,2,346,'rgba(0,0,0,.16)');p.glow(-20,-60,120,'rgba(255,214,130,.6)');
p.box(-104,-60,124,78,'#15171c',6);p.box(-98,-54,112,66,FELT,2);const u=(t*.6)%1;p.cue(-72+min(0,sin(u*TAU))*10,-10,PI-.02,60,.8);p.ball(-60+max(0,u-.5)*110,-10,5,0);for(let i=0;i<6;i++)p.ball(-14+floor(i/3)*7,-18+(i%3)*8,3.600,[8,3,11,6,1,14][i]);p.disc(-98+104,-48,2.500,'#ff4a3d');p.text('REPLAY',-82,-44,9,'#fff');p.box(-52,18,20,10,'#15171c');p.box(-70,27,56,5,'#15171c',2);
const look=smooth(3.300,3.700,t),b='#efe6d0';p.box(66,30,64,12,'#7a1f2c',4);p.box(118,-12,12,52,'#7a1f2c',4);p.line([[96,30],[94,2]],7,b);for(let i=0;i<3;i++)p.line([[86,8+i*7],[104,8+i*7]],3,b);p.line([[96,4],[78,18],[66,14]],3.600,b);p.line([[94,30],[72,34],[70,56]],4.200,b);p.box(60,54,14,6,'#27c9b4',3);p.poly([[56,2],[76,2],[73,20],[59,20]],'#c4262e');for(let i=0;i<5;i++)p.disc(58+i*4,1-(i%2)*3,3.200,PAPER);p.disc(94+look*3,-12,13,b,12);p.box(84+look*3,-6,16,9,b,3);const f=mix(-6,0,look);p.disc(90+f+look*3,-13,3.600,DARK);p.disc(100+f*1.300+look*3,-13,look>.4?3.600:1.500,DARK);if(look>.5)p.line([[91,-1],[103,-1]],1.400,DARK)});p.g.restore();
p.g.save();p.g.beginPath();p.g.arc(x,y,R,0,TAU);p.g.clip();p.disc(x-R*.42,y-R*.62,R*.34,'rgba(255,255,255,.13)',R*.16,-.5);p.g.restore();p.ring(x,y,R,mix(5,16,k),'rgba(160,190,255,.22)');
}]
};
function PANEL(p,t){
p.box(24,14,272,152,N2,10);p.frame(24,14,272,152,2,LINE,10);p.text('EQUIPMENT',40,38,17,B2,{align:'left'});p.box(40,48,96,102,'#0a1020',8);p.at(88,104+sin(t*2.400)*3,-.18+sin(t*1.700)*.06,1.250,()=>{p.path('M-28 8q-2-14 2-24l12 1q4 10 14 12 18 2 24 9 4 6 1 9H-26q-2-3-2-7Z','#27c9b4');p.path('M-29 11h54q4 0 3 5t-7 5h-45q-6 0-5-10Z','#fff');p.line([[-28,13],[26,13]],1.8,'#ff5a2a');p.line([[-9,9],[-3,-2]],2.6,'#ff5a2a');p.line([[-3,9],[3,1]],2.6,'#ff5a2a');for(let i=0;i<3;i++)p.line([[-5+i*7,-7+i*3],[-1+i*7,-12+i*3]],2,'#fff');p.disc(-19,-3,3.500,'#fff')});
p.text('Left shoe',150,66,20,IV,{align:'left'});[['Grip',0,0],['Speed',99,.99],['Pairs',.5,.5]].forEach(([s,n,k],i)=>{const y=86+i*22,u=ease.out(part(.4+i*.3,1.400+i*.3,t));p.text(s,150,y,12,DIM,{font:TEXT,align:'left'});p.box(194,y-9,62,8,'#0a1020',4);if(k)p.box(194,y-9,62*k*u,8,i===1?'#ff6a2b':MINT,4);p.text(i===1?floor(n*u):n,284,y,14,IV,{align:'right'})});p.fade(part(1.800,2.100,t),()=>{p.box(150,142,92,1,LINE);p.text('Found on the right foot',150,156,10,DIM,{font:TEXT,align:'left'})});
}
function SCAN(p,t){
for(let i=0;i<17;i++)p.box(i*20,0,1,H,'rgba(160,210,255,.12)');for(let i=0;i<10;i++)p.box(0,i*20,W,1,'rgba(160,210,255,.12)');const C='#cfe8ff',k=part(0,1,t);p.g.setLineDash([600*k,900]);p.frame(56,40,208,104,2.500,C,8);p.frame(66,50,188,84,1.500,C,3);p.g.setLineDash([]);if(k>=1)for(const [x,y] of [[66,50],[160,47],[254,50],[66,134],[160,137],[254,134]]){p.disc(x,y,6,'#0c2f5e');p.ring(x,y,6,1.500,C)}
const s=part(1,2.200,t),y=mix(36,148,s);if(s>0&&s<1){p.box(48,y,224,2,MINT);p.glow(160,y,110,'rgba(127,227,196,.5)',.5)}[[92,70,.3],[118,104,-.2],[208,74,.5],[226,112,.1]].forEach(([x,q,a],i)=>{if(y<q)return;p.at(x,q,a,1,()=>{for(let j=0;j<3;j++)p.line([[-8+j*7,-12],[-4+j*7,12]],2,'#ff8a5c')})});
p.fade(part(1.300,1.600,t),()=>p.at(160,92,0,1.150,()=>{p.disc(0,5,11,'#ff8a5c',8.500);for(const [x,q] of [[-13,-5],[-5,-12],[5,-12],[13,-5]])p.disc(x,q,4,'#ff8a5c',5)}));p.fade(part(2.400,2.800,t),()=>{p.box(24,152,272,22,'#cfe8ff',4);p.text('1 VERY LARGE SCRATCHING POST',160,168,14.500,'#0c2f5e')});p.text('CAT SCAN',160,26,17,C);p.line([[56,34],[264,34]],0.800,C);p.text('4 paws wide',272,96,8,C,{font:TEXT,align:'left'});
}
const PAINT=['#12784a','#1766bf','#8a1a2f','#0c6a70','#3d434c','#5a34a3'];
const roller=()=>`<svg viewBox="0 0 128 58" class="rollo" role="img" aria-label="A tired little paint roller waves a white towel"><ellipse cx="52" cy="54" rx="36" ry="3" fill="#000" opacity=".3"/><g class="ro-body"><path d="M52 40V31H20V18" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linejoin="round"/><rect x="47.5" y="38" width="9" height="16" rx="3" fill="#d3a653"/><rect x="24" y="7" width="54" height="21" rx="8" fill="#e9edf5"/>${PAINT.map((c,i)=>`<path d="M${28+i*8} 7.500h8v20h-8z" fill="${c}"${i===0?' clip-path="inset(0 0 0 0 round 7px 0 0 7px)"':''}/>`).join('')}<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M40 15q3 3 6 0M56 15q3 3 6 0"/></g><ellipse class="ro-mouth" cx="51" cy="22" rx="3.4" ry="2.4" fill="#2a0f12"/></g><g class="ro-arm"><path d="M77 20Q88 24 93 14" fill="none" stroke="#9aa4b5" stroke-width="3" stroke-linecap="round"/><path class="ro-towel" d="M92 13q6-9 14-7t15-3q-2 9 0 16-8 0-14 3t-13-1Z" fill="#fff" stroke="#c7cfdd"/></g><g class="ro-sweat" fill="#7fd6ff"><path d="M31 3q3 4 0 5t0-5M72 2q3 4 0 5t0-5"/></g></svg>`;
class Mini{
constructor(id,{data=null,calm=false}={}){
this.id=id;this.data=data;this.calm=calm;this.film=FILMS[id];if(!this.film){this.el=h('div',{class:'mini paint'+(calm?' calm':''),html:roller()});return}
const c=this.el=h('canvas',{class:'mini',width:W*2,height:H*2,'aria-hidden':'true'});this.pen=new Pen(c.getContext('2d'));
}
get length(){return this.film?this.film[0]:4}
draw(t){const g=this.pen.g;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();this.film[1](this.pen,t,this.data);g.restore()}
play(again=false){
if(!this.film){if(again)this.el.innerHTML=roller();return}if(this.calm&&!again){this.draw(this.length);return}const t0=performance.now(),run=this.run=(this.run||0)+1,step=()=>{const t=(performance.now()-t0)/1000;if(run!==this.run||t>.3&&!this.el.isConnected)return;this.draw(min(t,this.length));if(t<this.length)requestAnimationFrame(step)};step();
}
}
return {Mini,Pen,roller}});
def('gags.js',()=>{
const {Q,mix,ease,part,smooth,deg}=$('math.js');
const {R,HX,HZ,POCKETS}=$('table.js');
const {FLAP,EZ,FLOOR,RAIL_TOP}=$('model.js');
const {Texture}=$('gl.js');
const {canvas,FONT,TEXT}=$('paint.js');
const {Projector}=$('replay.js');
const {inTray}=$('play.js');
const WHITE=[250,248,240];
const sheet=(v,key,w,h,draw)=>{const all=v.sheets||(v.sheets={});if(!all[key]){const c=canvas(w,h);draw(c.getContext('2d'),w,h);all[key]=new Texture(v.gpu,{w,h,source:c})}return all[key]};
const turned=a=>Q.axis(0,1,0,-a);
const reading=app=>{const s=app.stage,g=s&&s.goal&&!s.reel?s.goal():null;return g&&Number.isFinite(g.yaw)?-g.yaw:app.view.reading};
function beside(sim,x,z,d,need=.05,way=null){
let best=null,most=-1;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(Math.abs(px)>HX-need||Math.abs(pz)>HZ-need)continue;let near=.4;for(let k=0;k<16;k++)if(sim.on(k))near=Math.min(near,Math.hypot(sim.x[k]-px,sim.z[k]-pz));if(way!==null)near*=.3+.7*Math.abs(Math.sin(a-way));if(near>most+.002){most=near;best=[px,pz]}}return best||[x*.8,z*.8];
}
function parking({x,z,angle:a},sim){
const c=Math.cos(a),s=Math.sin(a),at=(u,w)=>[x+c*u-s*w,z+s*u+c*w],room=d=>{const [px,pz]=at(0,d*.108);let n=Math.min(HX-Math.abs(px),HZ-Math.abs(pz));for(let k=1;k<16;k++)if(sim.on(k))n=Math.min(n,Math.hypot(sim.x[k]-px,sim.z[k]-pz)-R);return n},side=room(1)>=room(-1)?1:-1;let turn=0;return {len:7,begin(app){turn=reading(app)},
flats(v,t){const k=ease.out(part(.1,.5,t)),o=smooth(0,.1,t)*(1-smooth(6.2,7,t));for(const d of [-1,1]){const p=at(-.1,d*.055),q=at(-.1+.2*k,d*.055);v.flats.line(p[0],p[1],q[0],q[1],.0085,WHITE,.95*o)}},
solid(v,t){const p=at(0,side*.108);v.ink(sheet(v,'park',128,128,(g,w,h)=>{g.font=`${h}px ${FONT}`;g.textAlign='center';g.fillText('P',w/2,h*.86)}),p[0],p[1],.04,.04,turn,WHITE,smooth(.45,.7,t)*(1-smooth(6.2,7,t)))}};
}
const stampBody=m=>{
m.use('#7d4a1c',{r:.35,t:'wood'});m.lathe([[.012,.016],[.0115,.034],[.007,.046],[.0075,.056],[.013,.066],[.015,.078],[.0125,.089],[.006,.095],[0,.096]],{sides:20});m.box(0,.006,0,.108,.012,.05,{bevel:.0025});m.use('#c9993f',{r:.3,m:1});m.lathe([[.0135,.0165],[.0135,.022],[.0115,.0225]],{sides:20});m.use('#2a2c33',{r:.8});m.box(0,0,0,.104,.006,.046);
};
const words=(g,w,h)=>{g.lineWidth=5;g.beginPath();g.roundRect(19,19,w-38,h-38,12);g.stroke();g.textAlign='center';g.font=`88px ${FONT}`;g.fillText('RETURN',w/2,h*.475,w-66);g.fillText('TO SENDER',w/2,h*.85,w-66)};
const worn=(g,w,h)=>{g.globalCompositeOperation='destination-out';let a=7;for(let i=0;i<420;i++){a=a*16807%2147483647;const u=a%w;a=a*16807%2147483647;g.globalAlpha=.3+.45*((a>>8)%100)/100;g.fillRect(u,a%h,2+a%4,1+a%3)}};
function stamp({x,z,angle},sim){
const G=1.7;let turn=0,yaw=null,px=x,pz=z;return {len:7.5,begin(app){[px,pz]=beside(sim,x,z,.17,.1,app.play.aiming?app.play.angle:angle);turn=reading(app)-.12;yaw=turned(turn);app.sound.play('whoosh',{k:.4})},
step(app,g){if(g.t>=.42&&!g.hit){g.hit=true;app.sound.play('stamp',{pan:app.sound.pan(px,pz)});app.cam.hit(.25);app.bits.chalk(px,.004,pz,12,.7,[.75,.2,.2,.45])}},
solid(v,t){
const o=smooth(.42,.46,t)*.95*(1-smooth(6.6,7.5,t));v.ink(sheet(v,'stamp',512,232,(g,w,h)=>{g.beginPath();g.roundRect(4,4,w-8,h-8,24);g.fill();worn(g,w,h)}),px,pz,.054*G,.0245*G,turn,[190,26,40],o);v.ink(sheet(v,'stamp words',512,232,(g,w,h)=>{words(g,w,h);worn(g,w,h)}),px,pz,.054*G,.0245*G,turn,[255,240,214],o);
const y=t<.42?mix(.36,.0,ease.in(part(.02,.42,t))):t<.72?0:.42*ease.in(part(.72,1.25,t)),k=smooth(0,.12,t)*(1-smooth(1.05,1.25,t));if(k>.02)v.thing('gag stamp',()=>v.build(stampBody),px,y+.0008,pz,Q.mul(yaw,Q.axis(0,0,1,t<.42?(1-part(.02,.42,t))*.5:smooth(.72,1.2,t)*-.4)),k*G);
}};
}
const ticket=m=>{m.use('#fbf6e6',{r:.9});m.box(0,0,0,.036,.0012,.066);m.use('#d3a653',{r:.6});m.box(0,.0011,-.025,.036,.0004,.01);m.use('#20242e',{r:.9});for(let i=0;i<4;i++)m.box(0,.0011,-.01+i*.009,.024-(i%2)*.008,.0004,.0024)};
function tickets(){
return {len:6,begin(app){app.sound.play('cash',{say:'The ball return rings like a till'});},step(app,g){for(let i=0;i<3;i++)if(g.t>.45+i*.42&&!(g.n>i)){g.n=i+1;app.sound.play('print')}app.view.flap=smooth(.1,.3,g.t)*(1-smooth(2.4,2.8,g.t))},end(app){app.view.flap=0},
solid(v,t){for(let i=0;i<3;i++){const u=t-.45-i*.42;if(u<0)continue;const out=ease.out(part(0,.4,u)),d=Math.max(0,u-.55),y=Math.max(FLOOR+.004+i*.001,FLAP[1]-.012-1.1*d*d-(d>0?.0:0)),low=y<=FLOOR+.0045+i*.001;v.thing('gag ticket',()=>v.build(ticket),FLAP[0]-.03+i*.03+Math.sin(d*7+i)*.02*Math.exp(-d*1.4)*(low?0:1),y,EZ-.03+out*.06+Math.min(d,.8)*(.13+i*.05),Q.mul(Q.axis(0,1,0,(i-1)*.5*Math.min(1,d*1.5)),Q.axis(1,0,0,low?0:.25+Math.sin(d*9+i)*.5*Math.min(1,d*3))),1)}}};
}
const post=m=>{m.use('#d9a441',{r:.24,m:1});m.lathe([[0,0],[.0135,0],[.0135,.0022],[.0105,.0046],[.0032,.0062],[.003,.062],[.0052,.0645],[.0052,.0675],[.0036,.0695],[.0056,.0735],[.0046,.0785],[0,.0805]].slice(1),{sides:18})};
const velvet=m=>{const l=[];for(let i=0;i<=18;i++){const u=i/18;l.push([u,-.024*4*u*(1-u),0])}m.use('#a3172a',{r:.95,t:'velvet'});m.tube(l,.0052,{sides:8})};
const plate=m=>{const w=.026,h=.0115;m.use('#ffffff',{r:.7,t:'sign'});m.quad([-w,-h,.001],[w,-h,.001],[w,h,.001],[-w,h,.001],{uv:[0,0,1,1]});m.quad([w,-h,-.001],[-w,-h,-.001],[-w,h,-.001],[w,h,-.001],{uv:[0,0,1,1]})};
function rope(k){
const G=1.3,p=POCKETS[k],w=p.side?.094:.088,b=p.side?.018:.036,cx=p.x-p.ax*b,cz=p.z-p.az*b,ux=-p.az,uz=p.ax,q=Q.axis(0,1,0,-Math.atan2(uz,ux)),A=[cx-ux*w,cz-uz*w];return {len:9,
begin(app){app.sound.play('tap',{pan:app.sound.pan(p.x,p.z)})},step(app,g){if(g.t>.55&&!g.shut){g.shut=true;app.sound.play('rope',{pan:app.sound.pan(p.x,p.z)})}},
solid(v,t){
const up=ease.back(part(.05,.45,t))*(1-ease.in(part(8.6,9,t))),r=ease.out(part(.5,.95,t))*(1-ease.in(part(8.2,8.6,t))),sway=Math.sin(t*5)*.09*Math.exp(-Math.max(0,t-.95)*1.2);if(up>.02)for(const s of [-1,1])v.thing('gag post',()=>v.build(post),cx+ux*w*s,RAIL_TOP-.001,cz+uz*w*s,q,[up*G,up*G,up*G]);
if(r>.02){v.thing('gag rope',()=>v.build(velvet),A[0],RAIL_TOP+.0655*G,A[1],Q.mul(q,Q.axis(1,0,0,sway)),[2*w*r,G,G]);if(r>.9)v.thing('gag plate',()=>v.build(plate),cx,RAIL_TOP+(.0655-.038)*G,cz,Q.mul(q,Q.axis(1,0,0,sway*1.6)),G*1.15,{uSign:sheet(v,'closed',256,112,(g,W,H)=>{g.fillStyle='#14100c';g.fillRect(0,0,W,H);g.strokeStyle='#d9a441';g.lineWidth=8;g.strokeRect(8,8,W-16,H-16);g.fillStyle='#f0c878';g.font=`72px ${FONT}`;g.textAlign='center';g.fillText('CLOSED',W/2,H*.73,W-40)})})}
}};
}
const sums=()=>({len:6.5,begin(app){app.sound.play('tick')},step(app,g){const n=g.t<.9?0:g.t<1.8?1:2;if(n!==g.n){g.n=n;app.ui.flash=[{big:'8 × 8',text:'one moment'},{big:'8 × 8 =',text:'carry the 6'},{big:'64',text:'8 × 8'}][n];app.sound.play(n===2?'ding':'tick')}},end(app){app.ui.flash=null}});
function photo(v,film,{t,dt,a,b}){
const W=236,H=250,out=canvas(W*2+8,H),g=out.getContext('2d'),p=new Projector(film).seek(t),list=film.rolled.slice();for(const e of film.log)if(e.type==='down'&&e.a>0&&e.t<=t)list.push({id:e.a,t:e.t});g.fillStyle='#07080c';g.fillRect(0,0,out.width,H);
[a,b].forEach((q,i)=>{
const o=POCKETS[q.pocket],eye=[o.x-o.ax*.3,.36,o.z-o.az*.3],pic=v.photo(W,H,{eye,at:[o.x-o.ax*.05,0,o.z-o.az*.05],up:[0,1,0],fov:deg(44)},{sim:p.sim,at:(k,w)=>p.at(k,w),tray:k=>inTray(p.sim,list,k,t),bare:false,alone:false}),x=i*(W+8);g.save();g.filter='grayscale(1) contrast(1.25)';g.drawImage(pic,x,0);g.restore();
const l=[-1,1].map(s=>v.spot(o.mx-o.az*s*.09,R*.6,o.mz+o.ax*s*.09)),k=W/v.w,ky=H/v.h;g.strokeStyle='#ff4a3d';g.lineWidth=2.5;g.beginPath();g.moveTo(x+l[0][0]*k,l[0][1]*ky);g.lineTo(x+l[1][0]*k,l[1][1]*ky);g.stroke();g.fillStyle='rgba(7,8,12,.8)';g.fillRect(x+6,H-30,92,24);g.fillStyle='#fff';g.font=`600 15px ${TEXT}`;g.textAlign='left';g.fillText(i?`+${dt.toFixed(3)} s`:'first',x+13,H-13);
});return out;
}
return {beside,parking,photo,rope,stamp,sums,tickets}});
def('secrets.js',()=>{
const {POCKETS,SIDE_OF,R}=$('table.js');
const {h,icon}=$('dom.js');
const {coins,button}=$('ui.js');
const {Mini}=$('minis.js');
const {parking,stamp,tickets,rope,sums,photo}=$('gags.js');
const GROUPS=[['Menu and locker',1,6],['Room hunts',7,18],['Shots and skill',19,25],['Arcade and replay',26,30]];
const SECRETS=[
['Night Shift','Something in the title is awake.','The moon in the logo likes to be tapped. Often.','Tap the moon in the title logo eight times.','The hall is open till yesterday, and the clock knows it.'],
['Check the Return','The table on the title screen has a little door.','Open the brass flap of the ball return. Then open it again.','Open the ball-return flap on the title table twice.','A very large coin finds a way.'],
['Employee Discount','The chalkboard in the lobby spells more than it says.','Five letters. Every player rubs it on the tip.','Type CHALK on the home screen, or tap the five letters on the chalkboard.','One cube of chalk, free. Plus a 400% chalk-handling fee.'],
['Perfectly Balanced','Some cues would like to stand up straight.','Turn a cue in the Locker until it stands, and hold it there.','In the Locker, turn any cue upright and hold it there for two seconds.','A tiny level says: perfect.'],
['Paint Emergency','Somebody in the Shop has a lot of work with colors.','Look at every cloth color without leaving the Shop.','Preview all six cloth colors in one visit to the Shop.','The paint roller surrenders.'],
['Too Early','One door in the menu is locked. Is anybody in there?','Inspect the padlock beside Multiplayer, three times.','Inspect the padlock beside Multiplayer three times.','Two tiny cues knock. A note says: “still buffering.”'],
['End of the Line','The streetcar at Bay Lights can hear you.','Ring the bell at Bay Lights just when the car is at the window.','In Bay Lights, ring the streetcar bell while the car passes the window.','The driver stops. This car goes to POCKET 6.'],
['Bridge Solo','The bridge knows a short tune.','Two towers. Left, right, and the first one again.','In Bay Lights, tap the bridge towers left, right, left.','Four notes in lights, all across the bay.'],
['Cold Start','Half a car can still have a whole engine.','In Garage 88, try the ignition key, then the thing that blows air.','In Garage 88, tap the ignition key of the coupe, then the fan.','The engine roars. The little fan did not expect that.'],
['One Previous Owner','A loose tire has a story.','Spin the tire beside the garage door. Keep spinning.','In Garage 88, spin the loose tire by the door three times.','8 miles, all sideways.'],
['Wrong Platform','The vending machine at the Last Train sells more than snacks.','Everybody saves this ball for last. Here it has two digits.','At the Last Train, press 0 and then 8 on the vending machine.','A very small train leaves from the can slot.'],
['Mind the Gap','Look at the time when it gets loud.','Tap the station clock while a train is passing.','At the Last Train, tap the station clock while a train is passing.','The next carriage is a pool hall. The game is close.'],
['Cleared for Takeoff','Pilots like lights, in the right order.','Hangar 08: left lights, right lights, then the plane.','In Hangar 08, switch on the left runway lights, then the right ones, then tap the parked plane.','A paper airplane pulls in its paper wheels.'],
['Crosswind','The wind in the hangar could use some help.','Give the windsock one whole turn.','In Hangar 08, spin the windsock through one full turn.','Mother windsock and all the little receipts.'],
['Floor Eight','The elevator in Shanghai stops where it should not.','Press the number of the black ball. Twice.','In Shanghai Midnight, press 8 twice on the elevator panel.','An impatient chalk cube has been waiting.'],
['River Trick','On the river everything is there twice.','Tap the ferry, and then its twin in the water.','In Shanghai Midnight, tap the ferry, then its reflection.','The reflection sails on and wins.'],
['Deep End','Somebody large glides past the Glass Reef now and then.','Touch the big window while the manta ray passes.','In Glass Reef, touch the observation window as the manta ray passes.','A perfect rack, made of bubbles. For a moment.'],
['Ground Control','Chalk floats well at the Lunar Club.','Tap the floating chalk when it touches the glass. Three times.','In the Lunar Club, tap the floating chalk each time it touches the glass, three times.','One small cube for a player, one very well chalked flagpole.'],
['Parking Brake','Sometimes the cue ball should stay right where it is.','Pot a ball with a stun shot, so that the cue ball stops dead.','Pot a ball and leave the cue ball within one ball radius of the place where it made contact.','Parked perfectly, between two tiny lines.'],
['Return Address','What goes out can come back.','Hit the cue ball low. Draw it back to where it started.','Hit a ball and draw the cue ball back to within one ball width of its starting place.','RETURN TO SENDER.'],
['Scenic Route','Why take the direct way?','Send the cue ball to all four cushions before it touches a ball.','Hit all four different cushions with the cue ball before it touches its first ball.','Estimated arrival: a week from Thursday.'],
['Triple Deposit','The ball return likes large payments.','Three balls in one shot. You may put them where you like in Practice.','Sink three different balls in one shot.','Ka-ching. Three tiny tickets.'],
['Closing Time','The last ball of the night can be nervous.','Let the last ball rattle between both jaws before it drops.','Sink the last ball on the table after it has touched both jaws of its pocket.','This pocket is closed now.'],
['Eight Squared','The 8 likes mathematics.','Practice, only the cue ball and the 8. Two cushions, then a corner.','In Practice, with only the 8 on the table, bank it off two cushions into a corner pocket.','The scoreboard has worked it out: 8 × 8 is 64.'],
['Photo Finish','Two balls, two pockets, one blink.','Sink two balls in different pockets at almost the same moment.','Sink two balls in different pockets within 0.15 seconds of each other.','The judges had to look at the photo.'],
['Round Trip','Some balls love to travel.','Crazy, Portal Pair: send one ball through twice with one shot.','In Crazy, send the same ball through the Portal Pair twice in one shot.','Two glowing stamps for one small passport.'],
['Rush Hour Commute','Not every ball has to walk.','Crazy, Rush Hour: let the toy train push a ball into a pocket.','In Crazy, let the toy train redirect a ball into a pocket.','Thank you for choosing public transportation.'],
['Spare Shoe','In China Mode somebody loses something.','Watch the replay of the giant ball. Stop while the shoe flies, and tap it.','Pause a China Mode replay while the shoe is in the air, and tap the shoe.','Left shoe • Grip 0 • Speed 99.'],
['Cat Scan','From above, the tiger leaves clues.','China Mode replay, camera Above. Stop while a paw is on the cushion and tap the print.','In a China Mode replay, use the camera Above, pause while a paw is on a cushion, and tap its pawprint.','Diagnosis: a very large scratching post.'],
['The Other Side','The giant ball is very shiny. What does it see?','Replay of the giant ball, camera Low. Stop just before it lands and look into it.','In the replay of the giant ball, stop just before it lands, choose the camera Low, and tap the reflection.','Somebody very small is watching you play.']
].map(([name,hint,clear,how,pay],i)=>({id:i+1,name,hint,clear,how,pay}));
const side=k=>SIDE_OF[k],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function skills({log,facts:f,mode,film,sim}){
const out=[],s=film.start,start=[s.x[0],s.z[0]],end=sim.on(0)?[sim.x[0],sim.z[0]]:null,D=2*R;
if(mode==='crazy'){
const trips={},pushed=new Set();for(const e of log){if(e.type==='portal'){trips[e.a]=(trips[e.a]||0)+1;if(trips[e.a]===2)out.push({id:26,ball:e.a})}else if(e.type==='train'&&e.a>0)pushed.add(e.a);else if(e.type==='pot'&&pushed.has(e.a)&&!out.some(q=>q.id===27))out.push({id:27,ball:e.a})}return out.filter((q,i)=>out.findIndex(p=>p.id===q.id)===i);
}
const angle=film.cmd.angle;
if(end&&f.pots.length&&f.spot&&far(end,f.spot)<=R)out.push({id:19,x:end[0],z:end[1],angle});
if(end&&f.spot&&far(start,f.spot)>2*D&&far(end,start)<=D&&!f.cueRails)out.push({id:20,x:end[0],z:end[1],angle});
if(f.first&&new Set(f.cueRailsBefore.map(side)).size===4)out.push({id:21,route:[start,...log.filter(e=>e.type==='rail'&&e.a===0&&e.t<f.firstT).map(e=>[e.x,e.z]),f.spot]});
const balls=[...new Set(f.pots.map(p=>p.ball))];if(balls.length>=3)out.push({id:22,balls:balls.slice(0,3)});
const last=f.pots[f.pots.length-1];if(last&&!Array.from({length:15},(_,i)=>i+1).some(i=>sim.on(i))){
const p=POCKETS[last.pocket],l=log.filter(e=>e.type==='jaw'&&e.a===last.ball&&e.b===last.pocket&&e.t<=last.t).map(e=>(e.x-p.x)*-p.az+(e.z-p.z)*p.ax);if(l.some(v=>v>0)&&l.some(v=>v<0))out.push({id:23,pocket:last.pocket});
}
if(mode==='practice'&&s.on(8)&&!Array.from({length:15},(_,i)=>i+1).some(i=>i!==8&&s.on(i))){const p=f.pots.find(q=>q.ball===8);if(p&&!POCKETS[p.pocket].side&&new Set(p.rails.map(side)).size>=2)out.push({id:24})}
let best=null;for(const a of f.pots)for(const b of f.pots)if(a!==b&&a.pocket!==b.pocket&&b.t>=a.t&&b.t-a.t<=.15&&(!best||b.t-a.t<best.dt))best={id:25,dt:b.t-a.t,t:a.t,a,b};if(best)out.push(best);return out;
}
const MARKS={10:['Ten secrets','You have earned a brass badge. It shines on your home screen.'],20:['Twenty secrets','The midnight scoreboard is yours.'],30:['All thirty','The cue After Hours is in your Locker, with all thirty symbols around its wrap.']};
class Secrets{
constructor(app){this.app=app;this.queue=[];this.gags=[];this.card=null;app.over=this;app.shotDone=o=>this.shot(o);app.watchers.push(dt=>this.step(dt))}
found(id,{wait=0,data=null,gag=null}={}){
if(this.queue.some(q=>q.id===id)||this.card&&this.card.id===id)return;const r=this.app.save.secret(id);this.queue.push({id,r,wait,data,gag});if(r&&r.mark)this.queue.push({mark:r.mark,wait:0});this.count();
}
count(){const u=this.app.ui,s=this.app.save;for(const e of u.root.querySelectorAll('header .coins b,.corner .coins b'))if(!e.closest('.price'))e.textContent=s.data.coins.toLocaleString('en-US');const m=u.screen.querySelector('[data-id="secrets"] em');if(m)m.textContent=s.found+'/30';const c=u.screen.querySelector('.corner'),b=c&&!c.querySelector('.badge')&&u.badge();if(b)c.append(b)}
get busy(){const a=this.app,s=a.stage;return !a.ui.modal.hidden||!!s&&(s.id==='normal'&&['pull','show','stroke','roll'].includes(a.play.phase)||s.step==='show'&&s.showing&&!s.reel||!!(s.reel&&s.reel.inside))}
step(dt){
for(const g of this.gags.slice()){g.t+=dt;if(g.step)g.step(this.app,g);if(g.t>=g.len){this.gags.splice(this.gags.indexOf(g),1);if(g.end)g.end(this.app)}}
const q=this.queue[0];if(q)q.wait-=dt;const c=this.card;if(c){if(this.app.ui.modal.hidden)c.left-=dt;const seen=c.most-c.left>2.6;if(c.left<=0||seen&&(q||this.app.play.phase==='pull'))this.hide();return}
if(q&&q.wait<=0&&!this.busy){this.queue.shift();if(q.mark)this.party(q.mark);else this.show(q)}
}
start(g){g.t=0;this.gags.push(g);if(g.begin)g.begin(this.app)}
clear(){for(const g of this.gags)if(g.end)g.end(this.app);this.gags=[]}
put(id,el,most){this.hide();this.app.ui.root.classList.add('party');const box=h('div',{class:'secret',role:'status',onclick:e=>{if(!e.target.closest('button'))this.hide()}},el,h('button',{type:'button',class:'round small','aria-label':'Close',onclick:()=>this.hide()},icon('x')));this.app.ui.root.append(box);this.card={id,box,left:most,most};this.app.ui.place()}
hide(){if(this.card){this.card.box.remove();this.card=null;this.app.ui.root.classList.remove('party');this.app.ui.place()}}
show({id,r,data,gag}){
const s=SECRETS[id-1],a=this.app,m=new Mini(id,{data,calm:!a.data.settings.motion});if(gag)this.start(gag);a.sound.play(r?'secret':'good');
this.put(id,[m.el,h('div',{class:'tx'},h('p',{class:'over'},r?`Secret ${id} found`:`Secret ${id}, again`),h('h3',{},s.name),h('p',{},s.pay)),h('div',{class:'got'},r?[coins('+'+r.coins),h('span',{},`${r.n} of 30`)]:h('span',{},'In your book'))],r?7.5:5);m.play();
}
party(n){
const a=this.app,[t,text]=MARKS[n];a.sound.play('mark');
this.put(0,[h('div',{class:'medal m'+n},h('b',{},n)),h('div',{class:'tx'},h('p',{class:'over'},'The Secret Book'),h('h3',{},t),h('p',{},text)),n===20?button('Use it',e=>{a.save.set('board','midnight');a.changed('board');a.sound.play('click');e.currentTarget.replaceWith(h('span',{class:'ok'},icon('check'),'In use'))}):null],10);
}
paint(v,dt,scene){
if(!this.gags.length||this.app.stage.reel||this.app.stage.showing)return;for(const g of this.gags)if(g.flats)g.flats(v,g.t);const was=scene.solid;scene.solid=q=>{if(was)was(q);for(const g of this.gags)if(g.solid)g.solid(q,g.t)};
}
shot(o){
const a=this.app;for(const q of skills(o)){
const {id}=q;let data=q,gag=null;
if(id===19)gag=parking(q,o.sim);else if(id===20)gag=stamp(q,o.sim);else if(id===22)gag=tickets();else if(id===23)gag=rope(q.pocket);else if(id===24)gag=sums();
else if(id===25){a.sound.play('camera');data={...q,photo:photo(a.view,o.film,q)}}
else if(id===26)gag={len:3,step(x,g){for(const [i,t] of [[1,1.2],[2,2.2]])if(g.t>t&&!(g.n>=i)){g.n=i;x.sound.play('stamp')}}};
else if(id===27)gag={len:1.2,begin:x=>x.sound.play('chime'),end:x=>x.sound.voice(13,{bus:x.sound.fx,say:`Station voice: “Thank you, ball ${q.ball}, for choosing public transportation.”`})};
this.found(id,{data,gag,wait:id===19||id===20?1:0});
}
}
}
return {GROUPS,SECRETS,Secrets,skills}});
def('parts.js',()=>{
const have=new Map();
function part(name,turn=0){
if(have.has(name))return have.get(name);const P=globalThis.POOL24Z,p=P&&P.load?P.load(name,turn):import('./'+name+'.js');have.set(name,p);p.catch(()=>have.delete(name));return p;
}
const ready=name=>have.has(name);
const sleeping=ms=>new Promise(r=>setTimeout(r,ms));
function bytes(text){if(!text)return null;const s=atob(text),o=new Uint8Array(s.length);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o}
return {bytes,part,ready,sleeping}});
def('gear.js',()=>{
const {ITEMS}=$('data.js');
const {POCKETS,HX,HZ}=$('table.js');
const {EX,EZ,FLOOR}=$('model.js');
const {canvas}=$('paint.js');
const {Texture}=$('gl.js');
const {clamp,TAU}=$('math.js');
const {GLOW,PAPER}=$('bits.js');
const find=(k,id)=>ITEMS[k].find(i=>i.id===id)||ITEMS[k][0],b255=c=>c.map(v=>clamp(v*255,0,255));
const rainbow=t=>[0,1,2].map(k=>.55+.45*Math.cos(t*.5+k*TAU/3));
const frameOf=gear=>({...(find('tables',gear.table).style||{}),...(find('pockets',gear.pocket).ring?{ring:find('pockets',gear.pocket).ring}:{})});
function decalSheet(id,c=canvas(1024,512)){
const g=c.getContext('2d'),W=1024,H=512;g.clearRect(0,0,W,H);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7;g.lineCap=g.lineJoin='round';const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
if(id==='eight'){ring(512,256,190);ring(512,256,206);g.lineWidth=34;ring(512,182,52);ring(512,314,68)}
else if(id==='moon'){g.beginPath();g.arc(512,256,190,.75,TAU-.75);g.arc(600,256,139,TAU-1.18,1.18,true);g.fill();g.lineWidth=5;ring(512,256,216);for(let i=0;i<24;i++){const a=i/24*TAU;g.beginPath();g.arc(512+Math.cos(a)*236,256+Math.sin(a)*236,4,0,TAU);g.fill()}}
else if(id==='bolt'){for(const [x,s] of [[330,1],[694,-1]]){g.save();g.translate(x,256);g.scale(s,1);g.beginPath();for(const [a,b] of [[40,-210],[-95,30],[-5,30],[-45,210],[105,-45],[12,-45]])g.lineTo(a,b);g.closePath();g.fill();g.restore()}}
else if(id==='grid'){g.lineWidth=4;for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(512+i*26,250);g.lineTo(512+i*130,500);g.stroke()}for(let i=0;i<8;i++){const y=250+250*(i/7)**2;g.beginPath();g.moveTo(60,y);g.lineTo(964,y);g.stroke()}g.beginPath();g.arc(512,232,150,Math.PI,TAU);g.fill();g.globalCompositeOperation='destination-out';for(let i=0;i<6;i++)g.fillRect(340,210-i*22,344,9-i);g.globalCompositeOperation='source-over'}
else if(id==='stars'){const P=[[170,140],[262,210],[352,172],[452,262],[420,372],[566,400],[560,258],[668,150],[790,190],[884,110],[846,330],[720,372]];g.lineWidth=3;for(const l of [[0,1,2,3,6,7,8,9],[3,4,5,6],[8,10,11,5]]){g.beginPath();for(const i of l)g.lineTo(...P[i]);g.stroke()}for(const [x,y] of P){g.beginPath();for(let k=0;k<8;k++){const r=k%2?6:17,a=k/8*TAU;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill()}for(let i=0;i<70;i++){g.beginPath();g.arc((i*211)%960+32,(i*i*37)%440+36,1.6+i%3,0,TAU);g.fill()}}
else if(id==='arrow'){g.lineWidth=14;g.beginPath();for(const [x,y] of [[230,196],[620,196],[620,110],[800,256],[620,402],[620,316],[230,316]])g.lineTo(x,y);g.closePath();g.stroke();g.font='92px Pool24,sans-serif';g.textAlign='center';g.fillText('THIS WAY UP',446,290)}
return c;
}
const PICS=new Map();
function swatch(kind,i){
const key=kind+i.id,W=264,H=132;let c=PICS.get(key);if(!c){c=canvas(W,H);const g=c.getContext('2d');PICS.set(key,c);g.fillStyle='#120d26';g.fillRect(0,0,W,H);const s=i.style||{},hexa=a=>`rgb(${a.map(v=>Math.round(clamp(v,0,1)*255))})`,dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
if(kind==='tables'||kind==='pockets'){
const wood=s.wood||'#6b3a1f',trim=(s.trim||'#c9993f'),k=kind==='pockets'?1.55:1;g.save();g.scale(k,k);const q=g.createLinearGradient(0,0,0,44);q.addColorStop(0,wood);q.addColorStop(1,s.body||'#3f2212');g.fillStyle=q;g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.08)';for(let n=0;n<9;n++)g.fillRect(0,4+n*4,W,1);g.fillStyle='#0c5234';g.fillRect(40,40,W,H);g.fillStyle='#12784a';g.fillRect(52,52,W,H);g.fillStyle=trim;g.beginPath();g.moveTo(0,0);g.lineTo(74,0);g.quadraticCurveTo(70,40,40,42);g.quadraticCurveTo(38,72,0,76);g.fill();const r=i.ring;if(r&&r.glow){g.shadowColor=r.color;g.shadowBlur=22}dot(34,34,27,r?r.color:'#a97a2c');g.shadowBlur=0;dot(34,34,22,'#050507');if(i.swirl){g.lineWidth=3;for(let n=0;n<3;n++){g.strokeStyle=`rgba(255,${150+n*30},60,${.9-n*.2})`;g.beginPath();g.arc(34,34,18-n*5,n,n+4.4);g.stroke()}}g.fillStyle=s.inlay||'#f2ead2';for(const x of [110,166,222]){g.beginPath();g.moveTo(x,15);g.lineTo(x+5,21);g.lineTo(x,27);g.lineTo(x-5,21);g.fill()}g.restore()}
else if(kind==='lights'){const l=i.id==='rainbow'?[['#ff5a7a',.2],['#ffe14a',.5],['#4ad8ff',.8]]:[[i.color?hexa(i.color):'#3a3454',.5]];for(const [f,x] of l){const q=g.createRadialGradient(W*x,98,4,W*x,98,i.id==='rainbow'?80:120);q.addColorStop(0,f);q.addColorStop(1,'transparent');g.fillStyle=q;g.fillRect(0,0,W,H)}g.fillStyle='#4a2a18';g.fillRect(42,44,180,22);g.fillStyle='#12784a';g.fillRect(50,38,164,7);g.fillStyle='#2a170d';for(const x of [56,128,200])g.fillRect(x,66,9,42)}
else if(kind==='decals'){const q=g.createRadialGradient(W/2,H/2,10,W/2,H/2,150);q.addColorStop(0,'#178a57');q.addColorStop(1,'#0a4a2d');g.fillStyle=q;g.fillRect(0,0,W,H);if(i.id!=='none'){g.globalAlpha=.8;g.drawImage(decalSheet(i.id),0,0,W,H);g.globalAlpha=1}}
else{const q=g.createRadialGradient(W/2,H/2,8,W/2,H/2,150);q.addColorStop(0,'#12784a');q.addColorStop(1,'#07301d');g.fillStyle=q;g.fillRect(0,0,W,H);const rnd=n=>{const v=Math.sin(n*91.7)*43758.5;return v-Math.floor(v)};
if(i.id==='puff'||i.id==='none')for(let n=0;n<(i.id==='puff'?26:5);n++)dot(W/2-30+rnd(n)*74-(i.id==='puff'?0:-10),H/2-22+rnd(n+40)*46,(i.id==='puff'?9:2)+rnd(n+80)*9,'rgba(150,185,230,.28)');
else if(i.id==='sparks'){g.strokeStyle='#ffc45a';g.lineWidth=2.5;for(let n=0;n<22;n++){const a=rnd(n)*TAU,r=14+rnd(n+9)*16,l=10+rnd(n+30)*26;g.beginPath();g.moveTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.lineTo(W/2+Math.cos(a)*(r+l),H/2+Math.sin(a)*(r+l));g.stroke()}}
else if(i.id==='confetti'){const f=['#ff4d80','#4dc8ff','#ffd940','#80ff80','#c066ff'];for(let n=0;n<60;n++){g.save();g.translate(20+rnd(n)*224,8+rnd(n+70)*116);g.rotate(rnd(n+140)*6);g.fillStyle=f[n%5];g.fillRect(-5,-2.5,10,5);g.restore()}}
else if(i.id==='comet'){const t=g.createLinearGradient(20,0,196,0);t.addColorStop(0,'transparent');t.addColorStop(1,'#6ac8ff');g.fillStyle=t;g.beginPath();g.moveTo(16,104);g.lineTo(196,46);g.lineTo(206,80);g.fill()}
else if(i.id==='shock'){for(let n=0;n<4;n++){g.strokeStyle=`rgba(200,160,255,${.9-n*.2})`;g.lineWidth=5-n;g.beginPath();g.ellipse(W/2,H/2,26+n*26,15+n*14,0,0,TAU);g.stroke()}}
else for(let n=0;n<46;n++){g.fillStyle=['#ff00cc','#00ffff','#fff','#0c0c0c'][n%4];g.fillRect(W/2-64+Math.floor(rnd(n)*16)*8,H/2-44+Math.floor(rnd(n+50)*11)*8,8,8)}
const bx=i.id==='comet'?204:W/2,by=i.id==='comet'?62:H/2;if(i.id!=='confetti'){dot(bx,by,17,'#f3ead2');dot(bx-5,by-6,4,'#fff')}}}
const o=canvas(W,H);o.getContext('2d').drawImage(c,0,0);return o;
}
class Decor{
constructor(app){this.app=app;this.gear={};this.sheets={};this.trail=[];this.demo=0}
wear(gear){this.gear={light:gear.light,pocket:gear.pocket,decal:gear.decal,effect:gear.effect}}
get effect(){return this.app.data.settings.motion||this.gear.effect==='none'?this.gear.effect:'none'}
light(t){const l=find('lights',this.gear.light);return l.id==='none'?null:l.color||rainbow(t)}
paint(v,scene){
if(scene.noBody||scene.bare||scene.reel)return;const t=v.time,f=v.flats,p=find('pockets',this.gear.pocket),l=this.light(t);
if(l){const c=b255(l);for(const [x,z,r] of [[0,0,2.5],[-1.1,0,1.5],[1.1,0,1.5]])f.glow(x,z,r,c,.34,{y:FLOOR+.006})}
if(p.glow){const c=b255(p.color);for(const q of POCKETS){f.glow(q.x,q.z,.15,c,.3*p.glow,{y:.0016,hole:.055});f.ring(q.x,q.z,.0585,.006,c,.85,{y:-.004,list:'add'});if(p.swirl)for(let k=0;k<3;k++)f.ring(q.x,q.z,.05-.014*k,.007,c,.7-.16*k,{y:-.016-.018*k,list:'add',dashes:3+k,turn:t*(1.4+k*.7)*(k%2?-1:1)})}}
}
solid(v){
const l=this.light(v.time);if(!l)return;v.thing('gearstrip',()=>v.build(m=>{m.use('#ffffff',{r:.5,g:1.6});const X=EX-.012,Z=EZ-.012,y=-.222;for(const s of [-1,1]){m.box(0,y,s*Z,X*2,.008,.01);m.box(s*X,y,0,.01,.008,Z*2)}}),0,0,0,[0,0,0,1],1,{uTint:[...l,1]});v.kit().with({uTint:v.tint});
}
ink(v){
const id=this.gear.decal;if(!id||id==='none')return;const s=this.sheets[id]||(this.sheets[id]=new Texture(v.gpu,{w:1024,h:512,source:decalSheet(id)})),dark=v.cloth[0]*.3+v.cloth[1]*.59+v.cloth[2]*.11>.2;v.ink(s,0,0,.96,.48,0,dark?[16,18,26]:[255,250,232],dark?.34:.24);
}
event(e,s){
const id=this.effect,b=this.app.bits;if(!id||id==='none')return;const x=e.x||0,z=e.z||0;
if(e.type==='hit'&&id==='sparks'&&e.v>1.2)b.sparks(x,.03,z,Math.min(16,Math.round(e.v*4)),[1,.72,.28,1],.5+e.v*.16);
else if(e.type==='hit'&&id==='shock'&&e.v>1.6)b.ring(x,.004,z,.12+e.v*.05,[.75,.6,1,.5],.5);
else if(e.type==='cue'&&id==='puff'){b.chalk(x,.04,z,34,2.2,[.45,.62,.85,.55]);b.chalk(x,.05,z,14,3.4,[.8,.86,.95,.3])}
else if(e.type==='pot'){if(id==='confetti')b.confetti(x,.08,z,46,.55,[[1,.3,.5],[.3,.8,1],[1,.85,.25],[.5,1,.5],[.75,.4,1]]);else if(id==='shock')b.ring(x,.006,z,.5,[.75,.6,1,.7],.7);else if(id==='sparks')b.sparks(x,.03,z,22,[1,.72,.28,1],1.1);else if(id==='glitch')this.pixels(x,z,38)}
else if(e.type==='rail'&&id==='glitch'&&e.v>1)this.pixels(x,z,8);
}
pixels(x,z,n){const b=this.app.bits;for(let i=0;i<n;i++){const q=Math.round((b.rnd()-.5)*10)*.016,w=Math.round((b.rnd()-.5)*10)*.016,c=[[1,0,.8],[0,1,1],[1,1,1],[.05,.05,.05]][i%4];b.add(x+q,.01+Math.round(b.rnd()*9)*.016,z+w,0,.05,0,[...c,1],{kind:PAPER,life:.35+b.rnd()*.9,size:.008,spin:0,drag:2})}}
step(dt){const p=this.app.play;if(this.effect==='comet'&&p&&p.sim&&p.phase==='roll'){const s=p.sim;if(s.on(0)&&s.y[0]>-.02)this.tail(s.x[0],s.z[0],s.vx[0],s.vz[0],dt,s.y[0])}}
tail(x,z,vx,vz,dt,y=.0286){if(this.effect!=='comet')return;const sp=Math.hypot(vx,vz);if(sp<.25)return;const b=this.app.bits,n=Math.min(4,Math.ceil(sp*.9));for(let i=0;i<n;i++)b.add(x-vx*dt*i/n,y+.004,z-vz*dt*i/n,0,.01,0,[.35,.75,1,.5],{kind:GLOW,life:.35+.2*b.rnd(),size:.045,grow:-.06,spin:0})}
}
return {Decor,decalSheet,frameOf,rainbow,swatch}});
def('radio.js',()=>{
const {clamp}=$('math.js');
const {sleeping}=$('parts.js');
const TRACKS=[
{id:'friday',name:'Friday Theme',use:'Main menu',file:'friday-theme.mp3',gain:.92},
{id:'wednesday',name:'Wednesday Theme',use:'Normal match',file:'wednesday-theme.mp3',gain:1},
{id:'tuesday',name:'Tuesday Theme',use:'Practice and tutorial',file:'tuesday-theme.mp3',gain:.92},
{id:'shop',name:'Shop',use:'Shop',file:'shop.mp3',gain:.78},
{id:'idk',name:'Shop IDK',use:'Shop, if you are very lucky',file:'shop-idk.m4a',gain:1.05,hidden:true},
{id:'zone',name:'Zone',use:'Loading',file:'zone-backrooms.mp3',gain:1.6,loading:true}      // never on the radio, never in a game
];
const track=id=>TRACKS.find(t=>t.id===id);
const FADE=1.5,REROLL=30,RARE=.01;
const PLACES={menu:'friday',normal:'wednesday',practice:'tuesday',tutorial:'tuesday',shop:'shop',crazy:'band:crazy',china:'band:show',breaks:'band:room'};
function shopTrack(n,now,rnd=Math.random){if(n.shopRoll&&now-n.shopRoll<REROLL*1000&&now>=n.shopRoll)return n.shopPick===2?'idk':'shop';n.shopRoll=now;n.shopPick=rnd()<RARE?2:1;return n.shopPick===2?'idk':'shop'}
class Deck{
constructor(r){this.r=r;this.id=null;this.level=0;this.to=0;this.speed=1/FADE;this.el=null;this.g=null}
load(id){
const r=this.r,t=track(id);if(!this.el){const e=this.el=new Audio();e.preload='auto';e.preservesPitch=e.mozPreservesPitch=e.webkitPreservesPitch=false;e.addEventListener('error',()=>{if(this.id)r.broken(this)})}
this.wire();this.id=id;this.ready=false;if(this.el.dataset.id!==id){this.el.dataset.id=id;this.el.src=r.base+t.file}
}
wire(){const s=this.r.s;if(this.g||!s.ctx||!this.r.mixed||!this.el)return;try{const n=s.ctx.createMediaElementSource(this.el);this.g=s.ctx.createGain();this.g.gain.value=0;n.connect(this.g);this.g.connect(this.r.input())}catch{this.r.mixed=false}}
apply(){
if(!this.el)return;const t=track(this.id),v=this.level*this.level*(3-2*this.level)*(t?t.gain:1);if(this.g){this.el.volume=1;this.g.gain.setTargetAtTime(v,this.r.s.ctx.currentTime,.02)}else this.el.volume=clamp(v*this.r.loud(),0,1);
}
stop(){if(this.id&&this.el){this.r.at[this.id]=this.el.currentTime;this.el.pause()}this.id=null;this.level=this.to=0;this.apply()}
}
class Radio{
constructor(app,{base='audio/',rnd=Math.random,now=()=>Date.now()}={}){
this.app=app;this.s=app.sound;this.base=base;this.rnd=rnd;this.now=now;this.decks=[new Deck(this),new Deck(this)];this.cur=0;this.at={};this.place=null;this.target=null;this.loading=false;this.bad=new Set();this.paused=false;this.blocked=false;this.hidden=false;this.lull=1;this.lulled=false;this.hold=0;this.rate=1;this.idle=0;this.reversed=0;this.onchange=()=>{};this.onnew=()=>{};
this.mixed=typeof location!=='undefined'&&/^http/.test(location.protocol);this.last=performance.now();if(typeof setInterval!=='undefined')this.timer=setInterval(()=>this.step(),60);
for(const e of ['pointerdown','keydown','wheel','touchstart'])addEventListener(e,()=>{this.idle=0},{capture:true,passive:true});let moved=0;addEventListener('pointermove',()=>{const t=performance.now();if(t-moved>500){moved=t;this.idle=0}},{passive:true});
}
get o(){return this.app.more.radio}
get heard(){return this.app.more.heard.idk}
get list(){return TRACKS.filter(t=>!t.loading&&(!t.hidden||this.heard))}
get deck(){return this.decks[this.cur]}
get playing(){return this.target}
get running(){return !this.paused&&!this.blocked&&!!this.target}
loud(){const a=this.app.more.audio;return this.app.data.settings.muted||a.muteMusic||this.s.hush?0:a.master*a.music**1.2*1.15*this.lull}
input(){
if(this.in)return this.in;const c=this.s.ctx;this.in=c.createGain();this.bass=c.createBiquadFilter();this.bass.type='lowshelf';this.bass.frequency.value=130;this.bass.gain.value=0;this.low=c.createBiquadFilter();this.low.type='lowpass';this.low.frequency.value=19000;this.low.Q.value=.4;this.high=c.createBiquadFilter();this.high.type='highpass';this.high.frequency.value=10;
this.dry=c.createGain();this.wet=c.createGain();this.wet.gain.value=0;const d=c.createWaveShaper(),q=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;q[i]=Math.tanh(x*7)*.55}d.curve=q;this.lullG=c.createGain();
this.in.connect(this.bass);this.bass.connect(this.low);this.low.connect(this.high);this.high.connect(this.dry);this.high.connect(d);d.connect(this.wet);this.dry.connect(this.lullG);this.wet.connect(this.lullG);this.lullG.connect(this.s.mu);return this.in;
}
go(where){
if(where==='load'){this.loading=true;this.pick('zone',{fade:.5,from:0,quiet:true});return}
const same=this.place===where&&!this.loading;this.loading=false;this.place=where;if(same&&this.target)return;
if(where==='shop'){const id=shopTrack(this.app.more.n,this.now(),this.rnd);this.shopId=id;this.app.save.write()}this.follow();
}
follow(fade){if(this.loading||!this.place)return;const a=this.o.mode==='auto';this.pick(a?this.place==='shop'?this.shopId||'shop':PLACES[this.place]||'friday':this.known(this.o.track),{fade})}
known(id){return this.list.some(t=>t.id===id)?id:'friday'}
pick(id,{fade=FADE,from=null,quiet=false,again=false}={}){
if(this.target===id&&!again){if(this.paused)this.onchange();return}const t=track(id);this.target=id;
if(!t||this.bad.has(id)){this.decks.forEach(d=>{d.to=0;d.speed=1/fade});const n=id&&id.startsWith('band:')?id.slice(5):'room';this.band(this.loading?null:n==='show'?'show':n==='crazy'?'room':n);this.onchange();return}
this.band(null);const old=this.deck,now=this.decks[1-this.cur];if(again||old.id){old.to=0;old.speed=1/fade;this.cur=1-this.cur}const d=again||old.id?now:old;if(d.id)d.stop();d.load(id);d.level=0;d.to=1;d.speed=1/fade;this.from=from??(again?0:this.at[id]||0);d.begin=this.from;this.start(d);
if(!quiet&&!again)this.fresh=id;if(id==='idk')this.idkT=0;this.onchange();
}
band(name){const s=this.s;this.bandName=name;s.music(!name||this.paused?null:name==='show'?'show':this.app.worn?.room)}
start(d){
if(!d.el||!d.id||this.paused||this.hidden)return;const e=d.el,id=d.id,go=()=>{if(d.id!==id)return;if(d.begin){const k=d.begin;d.begin=0;try{if(k>.2&&k<(e.duration||1e9)-4)e.currentTime=k}catch{}}else if(d.begin===0&&e.currentTime>.2&&!d.started)try{e.currentTime=0}catch{}d.started=true};d.started=false;
if(e.readyState>0)go();else e.addEventListener('loadedmetadata',go,{once:true});const p=e.play();if(p)p.then(()=>{if(d.id!==id)return;this.blocked=false;d.ready=true;if(this.fresh===id){this.fresh=null;if(id!=='idk'&&id!=='zone')this.onnew(track(id))}this.onchange()},x=>{if(x&&x.name==='NotAllowedError'){this.blocked=true;this.onchange()}});
}
broken(d){const id=d.id;if(!id||this.bad.has(id))return;console.warn('pool24z: no music file for '+id);this.bad.add(id);d.id=null;d.level=d.to=0;if(this.target===id){this.target=null;if(!this.loading)this.follow();if(!this.target)this.pick('band:room')}this.onchange()}
unlock(){for(const d of this.decks)d.wire();if(this.blocked||!this.ok){this.ok=true;this.blocked=false;for(const d of this.decks)if(d.id&&d.to)this.start(d)}}
toggle(){this.paused=!this.paused;if(this.paused){for(const d of this.decks)d.el&&d.el.pause();this.s.music(null)}else if(this.target&&track(this.target)&&!this.bad.has(this.target)){for(const d of this.decks)if(d.id&&d.to){d.begin=null;this.resume(d)}}else this.band(this.bandName);this.app.ui.say(this.paused?'Music paused':'Music on','',1.5);this.onchange()}
resume(d){if(d.el&&d.id&&!this.paused&&!this.hidden){const p=d.el.play();p&&p.catch(x=>{if(x&&x.name==='NotAllowedError')this.blocked=true})}}
choose(id){this.o.mode='manual';this.o.track=id;this.app.save.write();this.paused=false;this.at[id]=0;if(this.loading){this.onchange();return}this.pick(id)}
mode(m){this.o.mode=m;if(m==='manual'&&track(this.target)&&!track(this.target).loading)this.o.track=this.target;this.app.save.write();this.follow();this.onchange()}
step1(d){const l=this.list.filter(t=>!this.bad.has(t.id));if(!l.length)return null;const at=l.findIndex(t=>t.id===this.target);if(this.o.shuffle&&d>0&&l.length>1){let k;do k=Math.floor(this.rnd()*l.length);while(k===at);return l[k].id}return l[((at<0?(d>0?-1:0):at)+d+l.length)%l.length].id}
next(say=false){const id=this.step1(1);if(!id)return;this.choose(id);if(say)this.fresh=this.fresh||id}
prev(){const d=this.deck;if(d.el&&d.id&&d.el.currentTime>4){d.el.currentTime=0;this.onchange();return}const id=this.step1(-1);if(id)this.choose(id)}
repeat(){const l=['all','one','off'];this.o.repeat=l[(l.indexOf(this.o.repeat)+1)%3];this.app.save.write();this.onchange()}
shuffle(){this.o.shuffle=!this.o.shuffle;this.app.save.write();this.onchange()}
get time(){const d=this.deck;return d.el&&d.id?[d.el.currentTime||0,d.el.duration||0]:[0,0]}
seek(k){const d=this.deck;if(d.el&&d.id&&d.el.duration)d.el.currentTime=clamp(k,0,.995)*d.el.duration}
step(){
const t=performance.now(),dt=Math.min(.5,(t-this.last)/1000);this.last=t;if(this.hidden)return;
for(const d of this.decks)if(d.id){const was=d.level;d.level=d.level<d.to?Math.min(d.to,d.level+dt*d.speed):Math.max(d.to,d.level-dt*d.speed);if(!d.g||was!==d.level)d.apply();if(!d.to&&!d.level)d.stop()}
const d=this.deck,e=d.el;if(!this.paused&&d.id&&d.to&&e&&e.duration&&!e.paused&&e.duration-e.currentTime<FADE+.1)this.ended(d);
const want=(this.lulled&&!this.loading?.62:1)*(this.softT>t&&!this.loading?this.softK:1);this.lull+=clamp(want-this.lull,-dt*1.2,dt*1.2);if(this.lullG)this.lullG.gain.setTargetAtTime(this.lull*(this.reversed?0:1),this.s.ctx.currentTime,.05);
this.idle+=dt;this.sleepy(dt);if(this.hold>0&&(this.hold-=dt)<=0){this.hold=0;this.s.quiet(false,.5)}
if(this.target==='idk'&&d.ready&&!this.paused){this.idkT=(this.idkT||0)+dt;if(!this.heard){this.app.more.heard.idk=true;this.app.save.write();this.onchange()}if(this.idkT>7&&!this.told){this.told=true;this.app.achieve&&this.app.achieve('shopmusic')}}
}
ended(d){
if(this.loading||this.o.mode==='auto'||this.o.repeat==='one'){this.pick(d.id,{again:true});return}if(this.o.repeat==='off'&&!this.o.shuffle){const l=this.list;if(l[l.length-1].id===d.id){d.to=0;this.target=null;this.place&&(this.over=true);this.onchange();return}}const id=this.step1(1);this.o.track=id;this.at[id]=0;this.pick(id);
}
aiming(on){this.lulled=on}
soft(k,sec=.5){this.softK=k;this.softT=performance.now()+sec*1000}
sleep(on){this.hidden=on;if(on)for(const d of this.decks)d.el&&d.el.pause();else{this.last=performance.now();if(!this.paused)for(const d of this.decks)if(d.id&&d.to)this.resume(d)}}
levels(){for(const d of this.decks)if(d.id&&!d.g)d.apply()}
get clean(){return this.app.more.audio.clean}
speed(k){this.rate=k;for(const d of this.decks)if(d.el)d.el.playbackRate=k}
sleepy(dt){
const on=this.idle>75&&!this.loading&&!this.clean&&!!track(this.target)&&!this.paused;if(on&&!this.nap){this.nap=true;this.s.say('The DJ of 24Z FM is falling asleep');this.app.ui.fm&&this.app.ui.fm.note('The DJ fell asleep.');this.app.count&&this.app.count('sleepy')}if(!on&&this.nap){this.nap=false;this.s.say('The DJ wakes up')}
const to=on?.74:1;if(Math.abs(this.rate-to)>.002)this.speed(this.rate+clamp(to-this.rate,-dt*.03,dt*.6));
}
under(on){if(this.wet1===on)return;this.wet1=on;if(this.low&&!this.broke)this.low.frequency.setTargetAtTime(on&&!this.clean?620:19000,this.s.ctx.currentTime,.4)}
thump(){if(this.clean)return;const s=this.s;s.tone(58,{d:.9,g:.5,to:34});if(!this.bass)return;const t=s.ctx.currentTime,g=this.bass.gain;g.cancelScheduledValues(t);g.setTargetAtTime(9,t,.06);g.setTargetAtTime(0,t+1.8,.5)}
breakIt(sec=11){
if(this.broke)return;this.broke=true;const s=this.s;this.app.ui.fm&&this.app.ui.fm.note('Signal lost…');s.say('The radio crackles and distorts');for(let i=0;i<Math.round(sec*2.4);i++)s.hiss(1800+Math.random()*3000,{t:i/2.4+Math.random()*.2,d:.05+Math.random()*.22,g:.05+Math.random()*.06,q:.6,bus:s.mu});
const c=s.ctx;if(this.in&&c&&!this.clean){const t=c.currentTime;this.wet.gain.setTargetAtTime(.5,t,.05);this.dry.gain.setTargetAtTime(.25,t,.05);this.high.frequency.setTargetAtTime(480,t,.1);this.low.frequency.setTargetAtTime(2300,t,.1)}
clearTimeout(this.fixT);this.fixT=setTimeout(()=>{this.broke=false;if(this.in){const t=this.s.ctx.currentTime;this.wet.gain.setTargetAtTime(0,t,.3);this.dry.gain.setTargetAtTime(1,t,.3);this.high.frequency.setTargetAtTime(10,t,.3);this.low.frequency.setTargetAtTime(this.wet1&&!this.clean?620:19000,t,.3)}this.app.ui.fm&&this.app.ui.fm.note('We are back.')},sec*1000);
}
silence(sec=8){if(this.hold>0)return false;this.hold=sec;this.s.quiet(true,.25);this.s.say('Complete silence');return true}
async backwards(sec=6){
const s=this.s,c=s.ctx;if(!c||this.reversed||this.clean||!s.on)return false;this.reversed=1;const id=track(this.target)&&/mp3$/.test(track(this.target).file)&&!track(this.target).loading?this.target:'wednesday';
try{
if(!this.mixed)throw 0;const r=await fetch(this.base+track(id).file);if(!r.ok)throw 0;const all=await r.arrayBuffer(),n=Math.min(all.byteLength,420000),from=Math.floor((all.byteLength-n)*(.2+.5*this.rnd())),b=await c.decodeAudioData(all.slice(from,from+n)),len=Math.min(b.length,Math.round(b.sampleRate*sec)),o=c.createBuffer(b.numberOfChannels,len,b.sampleRate);
for(let k=0;k<b.numberOfChannels;k++){const x=b.getChannelData(k),y=o.getChannelData(k),e=b.length-1;for(let i=0;i<len;i++)y[i]=x[e-i]}
const q=c.createBufferSource(),g=c.createGain(),t=c.currentTime;q.buffer=o;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+.3);g.gain.setValueAtTime(.9,t+len/b.sampleRate-.5);g.gain.linearRampToValueAtTime(0,t+len/b.sampleRate);q.connect(g);g.connect(s.mu);q.start();this.band1=s.tune;s.tune=null;await new Promise(d=>{q.onended=d;setTimeout(d,sec*1000+600)});g.disconnect();return true;
}catch{for(let i=0;i<14;i++)s.tone(900-i*40,{t:i*.16,d:.14,g:.05,to:1100-i*30,a:.12,bus:s.mu});await sleeping(2300);return false}
finally{this.reversed=0;if(this.bandName)this.band(this.bandName)}
}
}
return {FADE,RARE,REROLL,Radio,TRACKS,shopTrack,track}});
def('radioui.js',()=>{
const {h,icon}=$('dom.js');
const {TRACKS,track}=$('radio.js');
const {clamp}=$('math.js');
const time=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
class RadioView{
constructor(ui,radio){
this.ui=ui;this.r=radio;this.taps=0;radio.onchange=()=>this.draw();radio.onnew=t=>this.toast(t);const B=(ic,name,act,k)=>h('button',{type:'button',class:'rb',data:{k},'aria-label':name,title:name,onclick:e=>{ui.sound.play('click');act();if(!ui.byKeys&&e.currentTarget)e.currentTarget.blur()}},icon(ic));
this.pill=h('button',{type:'button',class:'fmpill',title:'24Z FM','aria-label':'Open the radio',onclick:()=>this.open()},h('i',{class:'eq'},h('u'),h('u'),h('u')));
this.name=h('b',{class:'fmname'});this.use=h('span',{class:'fmuse'});this.bar=h('input',{type:'range',min:0,max:1000,value:0,class:'fmbar','aria-label':'Position in the track',oninput:e=>radio.seek(+e.target.value/1000)});this.clock=h('span',{class:'fmclock'});
this.playB=B('pause','Pause',()=>radio.toggle(),'play');this.shufB=B('shuffle','Shuffle',()=>radio.shuffle(),'shuffle');this.repB=B('repeat','Repeat',()=>radio.repeat(),'repeat');
this.vol=h('input',{type:'range',min:0,max:100,step:5,class:'fmvol','aria-label':'Music volume',oninput:e=>{ui.app.more.audio.music=+e.target.value/100;ui.app.save.write();ui.app.settings()}});
this.auto=h('div',{class:'seg',role:'group','aria-label':'Who chooses the music'},[['auto','Automatic'],['manual','By hand']].map(([m,t])=>h('button',{type:'button',data:{m},onclick:()=>{ui.sound.play('move');radio.mode(m)}},t)));this.tracks=h('div',{class:'fmlist',role:'group','aria-label':'Tracks'});
this.box=h('section',{class:'fm',hidden:true,'aria-label':'24Z FM'},h('header',{},this.logo=h('button',{type:'button',class:'fmlogo',title:'24Z FM','aria-label':'The sign of 24Z FM',onclick:()=>this.tap()},h('b',{},'24Z'),h('span',{},'FM')),h('i',{class:'eq big'},Array.from({length:14},()=>h('u'))),h('div',{class:'gap'}),h('button',{type:'button',class:'rb',data:{k:'min'},title:'Minimize','aria-label':'Minimize the radio',onclick:()=>this.close()},icon('minus'))),
h('div',{class:'fmnow'},this.name,this.use),h('div',{class:'fmrow'},this.bar,this.clock),h('div',{class:'fmrow mid1'},this.shufB,B('prev','Previous track',()=>radio.prev(),'prev'),this.playB,B('skip','Next track',()=>radio.next(),'next'),this.repB),
h('label',{class:'fmrow'},icon('speaker'),this.vol),this.auto,this.tracks);
this.box.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()});   // a button of the radio is pressed, nobody shoots
this.news=h('div',{class:'fmnews',role:'status','aria-live':'polite'});ui.root.append(this.pill,this.box,this.news);setInterval(()=>this.tick(),250);this.midnight();this.draw();
}
get shown(){return !this.box.hidden}
open(){this.box.hidden=false;this.pill.hidden=true;this.r.o.open=true;this.draw();const b=this.box.querySelector('[data-k=play]');if(b&&this.ui.byKeys)b.focus()}
close(){this.box.hidden=true;this.pill.hidden=false;this.r.o.open=false;this.ui.sound.play('back');this.ui.app.save.write()}
away(){if(this.shown){this.box.hidden=true;this.pill.hidden=false;this.r.o.open=false}}
toggle(){if(this.shown)this.close();else this.open()}
tap(){this.ui.sound.play('tap');this.logo.classList.remove('hit');void this.logo.offsetWidth;this.logo.classList.add('hit');clearTimeout(this.tapT);this.tapT=setTimeout(()=>{this.taps=0},4000);if(++this.taps>=10){this.taps=0;this.box.classList.add('broken');setTimeout(()=>this.box.classList.remove('broken'),11000);this.r.breakIt();this.ui.app.count&&this.ui.app.count('brokenradio')}}
draw(){
const r=this.r,t=track(r.target),band=r.target&&!t,loading=r.loading;this.name.textContent=r.blocked?'Press any key':loading?'…':t?t.name:band?'The house band':'Silence';this.use.textContent=r.blocked?'Browsers start music after the first click or key.':loading?'Loading':t?(r.bad.has(t.id)?'File not found':t.id==='idk'?'???':t.use):band?'Live, for this table':'Nothing is playing';
const run=r.running;this.playB.replaceChildren(icon(run?'pause':'play'));this.playB.title=run?'Pause':'Play';this.playB.setAttribute('aria-label',run?'Pause':'Play');this.shufB.classList.toggle('on',r.o.shuffle);this.shufB.setAttribute('aria-pressed',String(r.o.shuffle));this.repB.classList.toggle('on',r.o.repeat!=='off');this.repB.dataset.one=r.o.repeat==='one'?'1':'';const rn={all:'Repeat: all',one:'Repeat: this track',off:'Repeat: off'}[r.o.repeat];this.repB.title=rn;this.repB.setAttribute('aria-label',rn);
for(const b of this.auto.children){const on=b.dataset.m===r.o.mode;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))}this.vol.value=Math.round(this.ui.app.more.audio.music*100);for(const e of [this.pill,this.box])e.classList.toggle('live',run&&!this.ui.app.more.audio.muteMusic);
const key=r.list.map(x=>x.id+(r.bad.has(x.id)?'!':'')).join()+r.target;if(key!==this.key){this.key=key;this.tracks.replaceChildren(...r.list.map(x=>h('button',{type:'button',class:x.id===r.target?'on':'',disabled:r.bad.has(x.id),onclick:()=>{this.ui.sound.play('click');r.choose(x.id)}},h('span',{},x.name),h('small',{},r.bad.has(x.id)?'File not found':x.use))))}
}
tick(){if(this.box.hidden)return;const [t,d]=this.r.time;if(document.activeElement!==this.bar||!this.ui.byKeys)this.bar.value=d?Math.round(t/d*1000):0;this.clock.textContent=d?`${time(t)} / ${time(d)}`:'live';if((this.mid=(this.mid||0)+1)%120===0)this.midnight()}
toast(t){if(!t||t.hidden)return;this.note(t.name,'Now on 24Z FM')}
note(text,small='24Z FM'){const e=h('div',{class:'fmtoast'},h('i',{class:'eq'},h('u'),h('u'),h('u')),h('div',{},h('small',{},small),h('b',{},text)));this.news.replaceChildren(e);clearTimeout(this.noteT);this.noteT=setTimeout(()=>e.remove(),4000)}
midnight(d=new Date()){const on=d.getHours()===0;this.club=on;this.box.classList.toggle('club',on);this.pill.classList.toggle('club',on);return on}
}
return {RadioView}});
def('shop.js',()=>{
const {ITEMS,KINDS}=$('data.js');
const {Q,clamp,mix,deg,wrap}=$('math.js');
const {R}=$('table.js');
const {h,icon}=$('dom.js');
const {coins,button,fmt}=$('ui.js');
const {swatch}=$('gear.js');
const {item}=$('save.js');
const {MINT}=$('play.js');
const {roller}=$('minis.js');
const TABS=[['balls','Balls','balls'],['cues','Cues','cue'],['cloth','Cloth','cloth'],['tables','Frames','table'],['pockets','Pockets','pocket'],['lights','Lights','light'],['decals','Decals','decal'],['effects','Effects','effect']],SPOT=KINDS,ALL=Object.entries(KINDS),money=n=>'$'+fmt(n);
const SORT=[['std','As on the shelf'],['up','Price: low first'],['down','Price: high first'],['name','Name']],SHOWS=[['all','Everything'],['own','Yours'],['new','Not yours yet'],['can','You can pay it'],['fav','Favorites']];
const PAPER=[.075,.115,.215];
const SHOW=[[1,-.17,.13],[2,-.085,.145],[3,0,.15],[4,.085,.145],[5,.17,.13],[6,-.215,.045],[7,-.13,.055],[8,-.044,.062],[0,.044,.062],[9,.13,.055],[10,.215,.045],[11,-.17,-.035],[12,-.085,-.024],[13,0,-.02],[14,.085,-.024],[15,.17,-.035]],
GAME=[[0,-.62,.12],[1,.3,.02],[9,.42,-.2],[2,.62,.3],[10,.75,-.05],[3,-.2,-.35],[8,.55,.05],[11,-.05,.28],[4,.95,.22],[12,1.02,-.32],[5,.12,-.42],[13,-.95,-.3],[6,-1.02,.35],[14,-.38,.42],[7,.32,.45],[15,-.42,-.12]],
CLOSE={all:null,tip:[.035,.17],inlay:[.91,.42],wrap:[1.12,.42]};
class Shop{
constructor(app,where){
this.app=app;this.where=where;this.tab='balls';this.try={...app.gear};this.t=0;this.yaw=0;this.pitch=0;this.zoom=1;this.close='all';this.tilt=0;this.turn=0;this.held=null;this.seen=new Set();this.pics=new Map();this.jobs=[];this.level=null;this.straight=0;this.find={q:'',sort:'std',show:'all'};this.stay=0;this.beat=0;
const p=app.play;p.films=[];p.after=null;p.sim.fx=null;p.lay(SHOW.map(([id,x,z])=>({id,x,z})),5,{face:true});p.phase='off';p.alpha=0;this.base=Array.from({length:16},(_,i)=>[...p.sim.q.subarray(i*4,i*4+4)]);this.pose={m:[0,.012,-.27],q:[0,0,0,1]};
}
get mine(){return this.where==='locker'}
get kind(){return this.tab}
leave(){this.app.canvas.style.cursor=''}
open(){this.draw(true)}
goods(k=this.tab){
const s=this.app.save,f=this.find,q=f.q.trim().toLowerCase(),fav=this.app.more.fav.items;let l=(q?TABS.map(t=>t[0]):[k]).flatMap(n=>ITEMS[n].map(i=>[n,i])).filter(([n,i])=>!(this.mine&&!s.owns(n,i.id))&&!(i.secret&&!s.owns(n,i.id)&&q));
if(q)l=l.filter(([n,i])=>(i.name+' '+(i.line||'')+' '+TABS.find(t=>t[0]===n)[1]).toLowerCase().includes(q));
if(f.show!=='all')l=l.filter(([n,i])=>f.show==='fav'?fav.includes(n+':'+i.id):f.show==='own'?s.owns(n,i.id):f.show==='new'?!s.owns(n,i.id):!s.owns(n,i.id)&&i.price<=s.data.coins);
const p=i=>i.price===undefined?1e9:i.price;if(f.sort!=='std')l=l.slice().sort(([,a],[,b])=>f.sort==='name'?a.name.localeCompare(b.name):f.sort==='up'?p(a)-p(b):p(b)-p(a));return l;
}
finder(redraw=()=>this.draw()){
const f=this.find,pick=(k,text,list)=>h('select',{'aria-label':text,title:text,data:{k:'f-'+k},onchange:e=>{f[k]=e.target.value;this.app.sound.play('tap');redraw()}},list.map(([v,t])=>h('option',{value:v,selected:f[k]===v},t)));
return h('div',{class:'finder'},h('label',{class:'seek'},icon('search'),h('input',{type:'text',placeholder:'Search',maxlength:24,value:f.q,'aria-label':'Search',spellcheck:'false',autocomplete:'off',data:{k:'f-q'},oninput:e=>{f.q=e.target.value;clearTimeout(this.seekT);this.seekT=setTimeout(()=>this.app.stage===this&&redraw(),180)}})),pick('sort','Order',SORT),pick('show','Show',SHOWS));
}
draw(fresh=false){
const a=this.app,s=a.save,d=s.data,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,tab=(id,text)=>h('button',{type:'button',role:'tab',data:{k:'t-'+id},'aria-selected':String(this.tab===id),class:this.tab===id?'on':'',onclick:()=>this.shelf(id)},text),list=this.tab==='sets'?[]:this.goods();
const go=where=>()=>{if(this.where===where)return;this.where=where;a.sound.play('click');if(where==='shop'&&this.tab==='sets')this.tab='balls';if(where==='locker'){for(const [k,,g] of TABS)if(!s.owns(k,this.try[g]))this.try[g]=a.gear[g];this.show(true)}else this.draw(true)};
ui.show('shop',[ui.head('',()=>a.leaveTo('home'),h('div',{class:'right'},h('button',{type:'button',class:'btn',data:{k:'maps'},onclick:()=>{a.sound.play('click');a.leaveTo('maps')}},icon('map'),h('span',{},'Maps')),coins(d.coins))),
h('aside',{class:'shelf'},h('div',{class:'tabs many',role:'tablist','aria-label':'Shelves'},TABS.map(([id,t])=>tab(id,t)),this.mine?tab('sets','Sets'):null),this.tab==='sets'?this.sets():[this.finder(),h('div',{class:'goods scroll '+this.tab,role:'tabpanel'},list.map(([k,i])=>this.tile(i,k)),list.length?null:h('p',{class:'small none'},this.find.q?'Nothing with that name.':'Nothing here.'),this.tab==='cloth'?h('div',{class:'tray'+(this.rolled?' open':'')},h('div',{html:this.rolled?roller():''}),h('span',{},this.rolled?'Six coats. No break.':'')):null),this.about()]),
h('div',{class:'under'},this.tools(),this.mix())],{back:()=>a.leaveTo('home'),focus:false});
const title=ui.screen.querySelector('header h2');title.replaceChildren(h('div',{class:'seg'},[['shop','Shop'],['locker','Inventory']].map(([w,t])=>h('button',{type:'button',data:{k:'w-'+w},class:this.where===w?'on':'','aria-pressed':String(this.where===w),onclick:go(w)},t))));
const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;if(this.rolled&&!this.slid){this.slid=true;const t=ui.screen.querySelector('.tray');if(t){t.classList.remove('open');void t.offsetWidth;t.classList.add('open');setTimeout(()=>t.isConnected&&t.scrollIntoView({block:'nearest'}),720)}}this.refocus(was,fresh);a.layout();
}
refocus(was,fresh){const ui=this.app.ui,f=was&&ui.screen.querySelector(`[data-k="${was}"]`)||(ui.byKeys?ui.screen.querySelector('[data-k^="i-"].at,[data-k^="t-"].on'):null);if(f){f.focus({preventScroll:!fresh});if(f.matches('input[type=text]'))f.setSelectionRange(f.value.length,f.value.length)}}
shelf(id){if(this.tab===id)return;this.tab=id;this.find.q='';this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null;this.beat=0;this.app.sound.play('move');this.draw(true)}
state(k,i){const s=this.app.save;return s.data.gear[SPOT[k]]===i.id?'on':s.owns(k,i.id)?'own':i.price===undefined?'earn':'sale'}
fav(key){return this.app.more.fav.items.includes(key)}
tile(i,k=this.tab){
const at=this.try[SPOT[k]]===i.id&&k===this.tab,st=this.state(k,i),d=this.app.save.data,key=k+':'+i.id,hide=i.secret&&st==='earn';
return h('button',{type:'button',class:'good'+(at?' at':''),data:{k:'i-'+k+'-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i,k)},this.picture(k,i),h('b',{},i.name),h('span',{class:'st '+st},st==='on'?[icon('check'),'In use']:st==='own'?'Yours':st==='earn'?[icon('lock'),hide?'Secret':'Earned']:i.price?coins(i.price):'Free',this.fav(key)?icon('heart'):null,d.pin===key?icon('pin'):null));
}
picture(k,i){
if(k==='cloth')return h('div',{class:'pic felt',css:'background-color:'+i.color});if(k!=='balls'&&k!=='cues'){const c=swatch(k,i);c.className='';return h('div',{class:'pic'},c)}
const key=k+i.id,c=this.pics.get(key),box=h('div',{class:'pic'});if(c)box.append(c);else if(!this.jobs.some(j=>j.key===key))this.jobs.push({key,k,id:i.id});box.dataset.pic=key;return box;
}
shoot(job){
const v=this.app.view,p=this.app.play,w=264,hh=job.k==='cues'?96:132;let c;
if(job.k==='balls'){const s=this.mini||(this.mini={state:new Uint8Array(16),r:p.sim.r,q:new Float32Array(64)}),l=[[1,-.062,.02],[8,0,-.02],[9,.062,.02],[0,.004,.052]];s.state.fill(0);for(const [id] of l){s.state[id]=1;s.q.set(Q.euler(-.32,id===9?-.3:id===1?.3:0,id===9?.25:0),id*4)}v.setBalls(job.id);c=v.photo(w,hh,{eye:[0,.17,.42],at:[0,.024,.012],up:[0,1,0],fov:.235},{sim:s,at:(i,o)=>{const q=l.find(b=>b[0]===i);o[0]=q[1];o[1]=R;o[2]=q[2]},paper:PAPER});v.setBalls(this.try.balls)}
else c=v.photo(w,hh,{eye:[0,.3,.5],at:[0,.2,0],up:[0,1,0],fov:.225},{cues:[{id:job.id,x:-1.0,y:.13,z:0,q:Q.mul(Q.axis(0,0,1,.07),Q.axis(1,0,0,1.2)),alpha:1,lit:.6}],paper:PAPER});
this.pics.set(job.key,c);const e=this.app.ui.screen.querySelector(`[data-pic="${job.key}"]`);if(e&&!e.childElementCount)e.append(c);
}
about(){
const a=this.app,s=a.save,d=s.data,k=this.tab,i=item(k,this.try[SPOT[k]]),st=this.state(k,i),short=i.price-d.coins,key=k+':'+i.id,pin=d.pin===key,fav=this.fav(key),plain=ITEMS[k][0].id===i.id,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o});
return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),h('p',{class:'small'},st==='on'?'You are using it.':st==='own'?'Yours.':st==='earn'?`Not for sale. ${i.earned}.`:short>0?`${money(i.price)}. You need ${money(short)} more.`:`${money(i.price)}. Only for looks: every ball and cue plays the same.`),
h('div',{class:'row'},
st==='on'?[h('button',{type:'button',class:'btn',disabled:true},icon('check'),h('span',{},'Equipped')),plain?null:B('Unequip',()=>this.unequip())]:st==='own'?B('Equip',()=>this.equip(),{class:'main'}):st==='sale'?[short>0?null:B(`Buy for ${money(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'}),B(pin?'Unpin':'Pin',()=>this.pinIt(key,short,pin),{icon:'pin','aria-pressed':String(pin)})]:null,this.heart(key,fav,a.more.fav.items)));
}
heart(key,on,list,redraw=()=>this.draw()){return h('button',{type:'button',class:'round small heart'+(on?' on':''),'aria-label':on?'Remove from favorites':'Add to favorites',title:on?'Remove from favorites':'Add to favorites','aria-pressed':String(on),data:{k:'b-heart'},onclick:()=>{const n=list.indexOf(key);if(n<0)list.push(key);else list.splice(n,1);this.app.save.write();this.app.sound.play('tap');redraw()}},icon('heart'))}
pinIt(key,short,pin){const a=this.app;a.save.data.pin=pin?null:key;a.save.write();a.sound.play('tap');a.say(pin?'Not pinned any more.':`Pinned. ${short>0?money(short)+' to go.':'You can buy it now.'}`);this.draw()}
tools(){
if(this.tab!=='cues')return null;const c=[['all','Whole cue'],['tip','Tip'],['inlay','Inlay'],['wrap','Wrap']],r=(ic,text,n)=>h('button',{type:'button',class:'round small','aria-label':text,title:text,data:{k:'r'+n},onclick:()=>{this.close='all';this.tilt=wrap(this.tilt+n*deg(15));this.app.sound.play('move');this.draw()}},icon(ic));
return h('div',{class:'row'},h('div',{class:'seg',role:'group','aria-label':'Look at'},c.map(([id,t])=>h('button',{type:'button',data:{k:'c-'+id},class:this.close===id?'on':'','aria-pressed':String(this.close===id),onclick:()=>{this.close=id;this.tilt=this.turn=0;this.app.sound.play('move');this.draw()}},t))),r('undo','Tilt to the left',1),r('redo','Tilt to the right',-1));
}
mix(){
const a=this.app,g=a.gear,t=this.try,diff=ALL.filter(([k,s])=>g[s]!==t[s]);if(!diff.length)return h('p',{class:'mixing'},'Try things in any mix. Nothing is bought until you say so.');const all=diff.every(([k,s])=>a.save.owns(k,t[s]));
return h('div',{class:'mixing'},h('span',{},'Trying: '+diff.map(([k,s])=>item(k,t[s]).name).join(', ')),h('button',{type:'button',class:'btn',data:{k:'mine'},onclick:()=>{this.try={...a.gear};a.sound.play('back');this.show()}},'Back to mine'),all&&diff.length>1?h('button',{type:'button',class:'btn main',data:{k:'all'},onclick:()=>{for(const [k,s] of diff)a.save.equip(k,t[s]);a.sound.play('good');a.say('Equipped.','good',2);this.draw()}},'Equip all'):null);
}
async show(fresh=false){this.draw(fresh);const a=this.app,want={...this.try};const ok=await a.dress(want,{thin:true});if(!ok&&a.stage===this&&this.try.room===want.room){this.try.room=a.worn.room;this.draw()}}
pick(i,k=this.tab){
this.app.sound.play('click');if(k!==this.tab){this.tab=k;this.close='all';this.tilt=this.turn=this.yaw=this.pitch=0;this.zoom=1;this.level=null}this.beat=0;this.try[SPOT[k]]=i.id;if(k==='cloth'){this.seen.add(i.id);if(this.seen.size===6&&!this.rolled){this.rolled=true;this.app.sound.play('creak');this.app.found(5,{wait:.9})}}this.show();
}
equip(){const a=this.app,k=this.tab;if(a.save.equip(k,this.try[SPOT[k]])){a.sound.play('good');a.say(`${item(k,this.try[SPOT[k]]).name}: equipped.`,'good',2);this.draw()}}
unequip(){const a=this.app,k=this.tab,g=SPOT[k],was=item(k,a.gear[g]);if(a.save.take(k,a.gear[g])){this.try[g]=a.gear[g];a.sound.play('back');a.say(`${was.name}: put away. It is still yours.`,'',2.5);this.show()}}
async buy(){
const a=this.app,s=a.save,k=this.tab,i=item(k,this.try[SPOT[k]]);if(this.busy)return;this.busy=true;
const ok=await a.ui.ask({title:`Buy ${i.name}?`,text:`It costs ${money(i.price)}. You have ${money(s.data.coins)}, so ${money(s.data.coins-i.price)} are left.`,buttons:[['Buy',true,'main'],['Not now',false]]});this.busy=false;if(!ok)return;const r=s.buy(k,i.id);if(r==='ok')a.progress.check();
if(r==='ok'){a.sound.play('cash');a.say(`${i.name} is yours.`,'good')}else{a.sound.play('no');a.say(r==='owned'?'You already have it.':r==='poor'?'Not enough money.':'That is not for sale.','foul')}this.draw();const e=a.ui.screen.querySelector('[data-k="b-Equip"]');if(e&&a.ui.byKeys)e.focus();
}
sets(){
const a=this.app,s=a.save;return h('div',{class:'goods scroll sets',role:'tabpanel'},h('p',{class:'small'},'Keep three complete sets: everything on the table, and the map.'),s.data.sets.map((l,n)=>h('div',{class:'set'},h('input',{type:'text',maxlength:18,value:l.name,data:{k:'n'+n},'aria-label':'Name of set '+(n+1),onchange:e=>{l.name=e.target.value.trim().slice(0,18)||'Loadout '+(n+1);e.target.value=l.name;s.write()}}),
h('p',{class:'small'},l.gear?ALL.filter(([k,g])=>item(k,l.gear[g])&&(l.gear[g]!=='none')).map(([k,g])=>item(k,l.gear[g]).name).join(' · '):'Empty'),h('div',{class:'row'},button(l.gear?'Replace':'Keep what I use',()=>{s.storeSet(n);a.sound.play('tap');a.say(`${l.name}: saved.`,'good',2);this.draw()},{data:{k:'s'+n}}),l.gear?button('Use this set',()=>{if(s.wearSet(n)){this.try={...a.gear};a.sound.play('good');this.show()}},{class:'main',data:{k:'g'+n}}):null))));
}
area(){const s=this.app.ui.screen,e=s.querySelector('.shelf'),b=s.querySelector('.under'),r=e&&e.getBoundingClientRect(),u=b&&b.getBoundingClientRect();if(!r||!r.width)return [0,0,0,0];const low=r.top>innerHeight*.3;return low?[0,54,0,innerHeight-r.top]:[0,54,innerWidth-r.left,u&&this.tab!=='rooms'?innerHeight-u.top:0]}
update(dt){
this.t+=dt;if(this.jobs.length)this.shoot(this.jobs.shift());this.waiting(dt);const s=this.app.play.sim,list=this.tab==='balls'?SHOW:this.tab==='effects'?this.demo(dt):GAME,k=1-Math.exp(-4.5*dt);
for(const [i,x,z] of list){const dx=(x-s.x[i])*k,dz=(z-s.z[i])*k,l=Math.hypot(dx,dz);if(l>1e-5){s.x[i]+=dx;s.z[i]+=dz;const q=Q.mul(Q.axis(dz,0,-dx,l/R),[...s.q.subarray(i*4,i*4+4)]);s.q.set(q,i*4);this.away=1}else if(this.tab==='balls'){const w=Q.mul(Q.axis(0,1,0,this.t*.5+i*1.1),this.base[i]);s.q.set(Q.blend([...s.q.subarray(i*4,i*4+4)],w,Math.min(1,k*1.4)),i*4)}}
this.app.play.tick.sync();this.poseCue(dt);if(!this.held&&this.app.cam.motion)this.yaw+=dt*(this.tab==='rooms'?.07:this.tab==='tables'||this.tab==='lights'?.05:0);
const straight=this.tab==='cues'&&this.mine&&Math.abs(Q.spin(this.pose.q,[1,0,0])[1])>Math.cos(deg(5));this.straight=straight?this.straight+dt:0;if(this.straight>2&&!this.level){this.level={t:0};this.app.sound.play('bubbles')}if(this.level){this.level.t+=dt;if(this.level.t>1.5&&!this.level.done){this.level.done=true;this.app.sound.play('ding');this.app.found(4,{wait:.9})}if(!straight&&this.level.t>2.5)this.level=null}
}
waiting(dt){this.stay+=dt;if(this.stay>180&&!this.asked){this.asked=true;const a=this.app;a.say('Bro, are you buying anything?','',6);a.radio.under(true);setTimeout(()=>a.room&&a.radio.under(!!a.room.under),14000);const l=[0,4,7,11,9,7,4,2,0,4,7,9,11,9,7,4];for(let i=0;i<l.length;i++)a.sound.tone(349.2*2**(l[i]/12),{t:.3+i*.38+(i%2?.1:0),d:.3,g:.05,type:'triangle',wet:.5});a.count&&a.count('elevator')}}
demo(dt){
const d=this.app.decor,was=this.beat;this.beat+=dt;const n=Math.floor(this.beat/1.1),end=n%4<2?[.95,.2]:[-.95,-.25],s=this.app.play.sim;if(Math.floor(was/1.1)!==n||was===0){const e=[{type:'cue',x:s.x[0],z:s.z[0],v:3},{type:'hit',v:4,x:.3,z:.05},{type:'pot',x:-1.27,z:-.63},{type:'hit',v:3,x:-.35,z:-.1}][n%4];d.event(e,s)}
d.tail(s.x[0],s.z[0],(end[0]-s.x[0])*4.5,(end[1]-s.z[0])*4.5,dt);return GAME.map(b=>b[0]?b:[0,...end]);
}
poseCue(dt){
const p=this.pose,on=this.tab==='cues',a=Math.abs(Math.sin(this.tilt)),k=1-Math.exp(-6*dt);this.roll=(this.roll||0)+(on&&this.close!=='tip'&&this.app.cam.motion?dt*.55:0);const near=this.close!=='all',m=on?[0,mix(.34,.2,a),mix(.5,1.02,a)]:this.tab==='balls'?[.06,.0112,-.3]:[-.25,.0112,-.5];
const q=on?Q.mul(Q.mul(Q.axis(0,1,0,this.turn+(near?0:Math.sin(this.t*.35)*.12)),Q.axis(0,0,1,this.tilt)),Q.axis(1,0,0,this.roll)):Q.mul(Q.axis(0,1,0,this.tab==='balls'?.04:.06),Q.axis(0,0,1,.0057));for(let i=0;i<3;i++)p.m[i]=mix(p.m[i],m[i],k);p.q=Q.blend(p.q,q,this.held?1-Math.exp(-20*dt):k);
}
along(x){const d=Q.spin(this.pose.q,[1,0,0]),p=this.pose.m;return [p[0]+d[0]*(x-.735),p[1]+d[1]*(x-.735),p[2]+d[2]*(x-.735)]}
goal(){
const c=this.app.cam,y=this.yaw,sway=c.motion&&!this.held?Math.sin(this.t*.21)*.1:0,z=this.zoom,P=this.pitch;
if(this.tab==='cues'){if(this.level)return {t:this.along(0),yaw:.25,pitch:.18,dist:.42,fov:deg(30)};const q=CLOSE[this.close];if(q)return {t:this.along(q[0]),yaw:.12,pitch:.22,dist:q[1]*1.5/z,fov:deg(34)};const e=[this.along(-.06),this.along(1.53)],g=c.fit(0,.12,deg(36),[...e,...e.map(p=>[p[0],p[1]+.12,p[2]])]);g.dist=Math.max(1.1,g.dist)/z;return g}
if(this.tab==='balls'){const g=c.fit(y+sway,clamp(.5+P,.1,1.45),deg(32),SHOW.map(b=>[b[1],R,b[2]]).flatMap(b=>[[b[0]-.03,b[1]-.02,b[2]+.02],[b[0]+.03,b[1]+.04,b[2]-.02]]),[0,0,0],1.1);g.dist/=z;return g}
if(this.tab==='rooms')return {t:[0,.22,0],yaw:y+.3,pitch:clamp(.13+P,-.1,1.1),dist:2.5/z,fov:deg(50)};
if(this.tab==='pockets')return {t:[1.2,0,-.58],yaw:-.55+y+sway,pitch:clamp(.62+P,.1,1.4),dist:.95/z,fov:deg(36)};
const g=c.fit(.3+y+sway,clamp((this.tab==='lights'?.16:this.tab==='decals'?.95:.52)+P,.08,1.45),deg(34));g.dist/=z;return g;
}
speed(){return this.held?14:3.2}
scene(){
const p=this.app.play,v=this.app.view,d=Q.spin(this.pose.q,[1,0,0]),t=this.along(0);if(this.tab==='cloth'){const f=v.flats,g=v.guide,w=Math.max(.0022,(v.thin||0)*1.8),a=[-.62,.12],b=[.3,.02],u=[(b[0]-a[0]),(b[1]-a[1])],l=Math.hypot(...u),e=[u[0]/l,u[1]/l],c=[b[0]-e[0]*2*R,b[1]-e[1]*2*R];f.line(a[0]+e[0]*R*1.2,a[1]+e[1]*R*1.2,c[0]-e[0]*R,c[1]-e[1]*R,w,g,.85);f.ring(c[0],c[1],R,w,g,.95);f.disc(c[0],c[1],.0042,MINT,.95);f.line(b[0]+e[0]*R*1.2,b[1]+e[1]*R*1.2,b[0]+e[0]*.24,b[1]+e[1]*.24,w,g,.85)}
return {sim:p.sim,at:(i,o)=>p.tick.at(i,o),noLamp:this.tab==='cues',cues:[{id:this.try.cue,x:t[0],y:t[1],z:t[2],q:this.pose.q,dx:-d[0],dy:-d[1],dz:-d[2],alpha:1,lit:this.tab==='cues'?.5:0}],solid:q=>this.solid(q)};
}
solid(v){
const l=this.level;if(!l)return;const t=this.along(0),a=clamp(l.t*3,0,1),off=.017*Math.exp(-l.t*2.2)*Math.cos(l.t*9),q=[0,0,0,1],k=a*(2-a),b=o=>[t[0]+o[0]*k,t[1]+.0085+o[1]*k,t[2]+o[2]*k];
v.thing('level',()=>v.build(m=>{m.use('#f0b429',{r:.35});m.box(0,-.0075,0,.075,.015,.013,{bevel:.0015});m.use('#20242b',{r:.5});for(const s of [-1,1])m.box(s*.036,-.0079,0,.005,.0158,.0138,{bevel:.001})}),...b([0,0,0]),q,k);
v.thing('tube',()=>v.build(m=>{m.use('#b8ff7a',{r:.1,g:.8});m.in(()=>m.rod([-.02,0,0],[.02,0,0],.0044,.0044,{sides:14}),0,.0052,.0035);m.use('#16311a',{r:.6});for(const x of [-.0065,.0065])m.in(()=>m.ring(0,0,0,.0046,.0004,{sides:16,tube:5,rz:Math.PI/2}),x,.0052,.0035)}),...b([0,0,0]),q,k);
v.thing('bubble',()=>v.build(m=>{m.use('#fdfff2',{r:.05,g:1.2});m.ball(0,0,0,.0054,.0026,.0026,{sides:12})}),...b([off,.0074,.0058]),q,k);
}
down(p){this.held={x:p.x,y:p.y,yaw:this.yaw,pitch:this.pitch,tilt:this.tilt,turn:this.turn};this.app.canvas.style.cursor='grabbing'}
drag(p){const a=this.held;if(!a)return;const x=p.x-a.x,y=p.y-a.y;if(this.tab==='cues'){if(Math.hypot(x,y)<5)return;if(this.close!=='all'){this.close='all';this.draw()}if(!a.way)a.way=Math.abs(y)>Math.abs(x)*.8?'tilt':'turn';if(a.way==='tilt')this.tilt=wrap(a.tilt-y*.0085*(a.x<this.middle()?-1:1));else this.turn=clamp(a.turn+x*.008,-1.2,1.2)}else{this.yaw=a.yaw-x*.006;this.pitch=clamp(a.pitch+y*.004,-.5,.95)}}
middle(){const a=this.area();return a[0]+(innerWidth-a[0]-a[2])/2}
up(){this.held=null;this.app.canvas.style.cursor=''}
drop(){this.up()}
hover(){this.app.canvas.style.cursor='grab'}
wheel(dy){this.zoom=clamp(this.zoom*Math.exp(-dy*.0012),.7,2.6)}
}
return {Shop}});
def('visit.js',()=>{
const {clamp,deg,wrap}=$('math.js');
const {h,icon}=$('dom.js');
const {item}=$('save.js');
const place=(s,state)=>typeof s.at==='function'?s.at(state):s.at;
function spotUnder(view,room,x,y){
let best=null,bd=1;for(const s of room.spots||[]){const p=place(s,room.s);if(!p)continue;const q=view.spot(...p);if(q[2]<.05)continue;const r=Math.max(20,s.r/(q[2]*Math.tan(view.cam.fov/2))*view.h/2),d=Math.hypot(q[0]-x,q[1]-y)/r;if(d<bd){bd=d;best=s}}return best;
}
class Visit{
constructor(app,shop){this.app=app;this.shop=shop;this.yaw=.3;this.pitch=.13;this.dist=2.5;this.t=[0,.22,0];this.held=null;this.over=null;this.idle=0;this.fast=0}
leave(){this.app.canvas.style.cursor='';this.app.ui.labels([])}
open(){
const a=this.app,r=a.room,name=item('rooms',r.id).name;a.ui.show('shop visit',[a.ui.head(name,()=>this.back(),h('span',{})),
h('aside',{class:'shelf looks'},h('h3',{},'Things to look at'),h('div',{class:'goods scroll'},this.list((r.spots||[]).filter(s=>!s.hidden)),(r.spots||[]).length?null:h('p',{class:'small'},'Nothing to touch here yet.')),
h('div',{class:'row'},[['minus','Further away',1.2],['plus','Closer',1/1.2]].map(([ic,t,k])=>h('button',{type:'button',class:'round small','aria-label':t,title:t,onclick:()=>{this.near(k)}},icon(ic))),h('button',{type:'button',class:'btn',onclick:()=>{this.whole();a.sound.play('move')}},'Whole room'))),
h('div',{class:'under'},h('p',{class:'mixing'},'Drag to look around. Click things.'))],{back:()=>this.back(),cls:'visit'});
}
list(spots){
const out=[],one=(s,cls)=>h('button',{type:'button',class:cls,'aria-label':s.name,data:{k:s.id},onclick:()=>this.go(s),onpointerenter:()=>{this.over=s},onpointerleave:()=>{this.over=null},onfocus:()=>{this.over=s},onblur:()=>{this.over=null}},s.short||s.name);let row=null,g=null;
for(const s of spots)if(s.group){if(s.group!==g){g=s.group;out.push(h('p',{class:'small keys'},g),row=h('div',{class:'pad'}))}row.append(one(s,'key'))}else{g=null;out.push(one(s,'look'))}return out;
}
back(){this.shop.again()}
whole(){this.t=[0,.22,0];this.dist=2.5;this.pitch=.13}
near(k){this.dist=clamp(this.dist*k,.5,3.6);this.idle=0}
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
return {Visit,place,spotUnder}});
def('mapmenu.js',()=>{
const {ITEMS}=$('data.js');
const {h,icon}=$('dom.js');
const {coins,button,fmt}=$('ui.js');
const {item}=$('save.js');
const {Shop}=$('shop.js');
const {Visit}=$('visit.js');
const CATS=['All','Classic','Urban','Luxury','Entertainment','Backrooms','Space','Secret','Developer'],money=n=>'$'+fmt(n);
const BACKROOMS=ITEMS.rooms.filter(r=>/^level/.test(r.id)).map(r=>r.id);
function openMaps(save,wonIn){
const m=save.data.more,l=[];if(wonIn&&!m.wonIn.includes(wonIn))m.wonIn.push(wonIn);if(!m.open.exit&&BACKROOMS.every(id=>m.wonIn.includes(id))){m.open.exit=true;l.push('exit')}for(const k of ['exit','kristoff'])if(m.open[k]&&!save.owns('rooms',k))save.give('rooms',k);if(wonIn||l.length)save.write();return l;
}
class Maps extends Shop{
constructor(app){super(app,'maps');this.tab='rooms';this.cat='All';this.find.show='all';openMaps(app.save)}
get mine(){return false}
hidden(i){return !!i.secret&&!this.app.save.owns('rooms',i.id)}
goods(){
const s=this.app.save,f=this.find,q=f.q.trim().toLowerCase(),fav=this.app.more.fav.rooms,p=i=>i.price??9e8;let l=ITEMS.rooms.filter(i=>this.cat==='All'||i.cat===this.cat);
if(q)l=l.filter(i=>this.hidden(i)?'secret ???'.includes(q):(i.name+' '+i.cat+' '+i.line).toLowerCase().includes(q));
if(f.show!=='all')l=l.filter(i=>f.show==='fav'?fav.includes(i.id):f.show==='own'?s.owns('rooms',i.id):f.show==='new'?!s.owns('rooms',i.id):!s.owns('rooms',i.id)&&i.price<=s.data.coins);
if(f.sort!=='std')l=l.slice().sort((a,b)=>f.sort==='name'?a.name.localeCompare(b.name):f.sort==='up'?p(a)-p(b):p(b)-p(a));return l;
}
draw(fresh=false){
const a=this.app,s=a.save,ui=a.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,old=ui.screen.querySelector('.goods'),top=old&&!fresh?old.scrollTop:0,list=this.goods(),own=ITEMS.rooms.filter(r=>s.owns('rooms',r.id)).length,back=()=>a.leaveTo('home');
ui.show('shop maps',[ui.head('Maps',back,h('div',{class:'right'},h('button',{type:'button',class:'btn',data:{k:'shop'},onclick:()=>{a.sound.play('click');a.leaveTo('shop')}},icon('shop'),h('span',{},'Shop')),coins(s.data.coins))),
h('aside',{class:'shelf'},h('div',{class:'cats',role:'tablist','aria-label':'Kinds of maps'},CATS.map(c=>h('button',{type:'button',role:'tab',data:{k:'t-'+c},class:this.cat===c?'on':'','aria-selected':String(this.cat===c),onclick:()=>{this.cat=c;a.sound.play('move');this.draw(true)}},c))),this.finder(),
h('div',{class:'goods scroll rooms',role:'tabpanel'},list.map(i=>this.tile(i)),list.length?null:h('p',{class:'small none'},'No map like that.')),
h('div',{class:'row maprow'},button('Random',()=>this.random(),{icon:'dice',data:{k:'random'}}),button('Enter a code',()=>this.code(),{icon:'key',data:{k:'code'}}),h('span',{class:'small'},`${own} of ${ITEMS.rooms.length} yours`)),this.about()),
h('div',{class:'under'},this.mix())],{back,focus:false});
const box=ui.screen.querySelector('.goods');if(box)box.scrollTop=top;if(fresh&&!was){const e=ui.screen.querySelector('.good.at');e&&e.scrollIntoView({block:'nearest'})}this.refocus(was,fresh);a.layout();
}
tile(i){
const a=this.app,s=a.save,at=this.try.room===i.id,st=this.state('rooms',i),no=this.hidden(i),won=a.more.wonIn.includes(i.id);
return h('button',{type:'button',class:'good'+(at?' at':'')+(st==='sale'||no?' shut':''),data:{k:'i-rooms-'+i.id},'aria-pressed':String(at),onclick:()=>this.pick(i)},h('div',{class:'pic'+(no?' dark':''),css:no?'':`background-image:url(parts/${i.id}.jpg)`},no?'?':st==='sale'?icon('lock'):null),h('b',{},no?'Secret map':i.name),
h('span',{class:'st '+st},st==='on'?[icon('check'),'Selected']:st==='own'?'Yours':no?[icon('lock'),'Locked']:i.price?coins(i.price):'Free',won?h('em',{title:'You won here'},icon('cup')):null,a.more.fav.rooms.includes(i.id)?icon('heart'):null));
}
get chosen(){return this.peek||item('rooms',this.try.room)}
about(){
const a=this.app,s=a.save,d=s.data,i=this.chosen,st=this.state('rooms',i),short=i.price-d.coins,key='rooms:'+i.id,pin=d.pin===key,B=(text,act,o={})=>button(text,act,{data:{k:'b-'+text.split(' ')[0]},...o}),no=this.hidden(i);
if(no)return h('div',{class:'about'},h('h3',{},'Secret map'),h('p',{},i.id==='exit'?`There is a way out of the Backrooms. Win a match on all seven levels: ${BACKROOMS.filter(r=>a.more.wonIn.includes(r)).length} of 7.`:'Somebody lives here. The code is a first name.'),h('div',{class:'row'},i.id==='exit'?null:B('Enter a code',()=>this.code(),{class:'main',icon:'key'})));
return h('div',{class:'about'},h('h3',{},i.name),h('p',{},i.line),i.note?h('p',{class:'small'},i.note):null,h('p',{class:'small'},h('b',{},'China Mode: '),i.events||'The usual disorder.'),st==='sale'?h('p',{class:'small'},short>0?`${money(i.price)}. You need ${money(short)} more.`:`${money(i.price)}. Looking around is free.`):null,
h('div',{class:'row'},st==='sale'?[short>0?null:B(`Buy for ${money(i.price)}`,()=>this.buy(),{class:'main',icon:'shop'})]:B('Play here',()=>this.play(),{class:'main',icon:'play'}),B('Look around',()=>this.visit(),{icon:'eye'}),st==='sale'?B(pin?'Unpin':'Pin',()=>this.pinIt(key,short,pin),{icon:'pin','aria-pressed':String(pin)}):null,this.heart(i.id,a.more.fav.rooms.includes(i.id),a.more.fav.rooms)));
}
mix(){const i=this.chosen;return h('p',{class:'mixing'},this.hidden(i)?'Not yet.':this.state('rooms',i)==='sale'?'A free look at '+i.name+'.':i.name+' is where you play.')}
pick(i){
const a=this.app;a.sound.play('click');this.peek=null;if(this.hidden(i)){this.peek=i;this.draw();return}
this.try.room=i.id;if(a.save.owns('rooms',i.id)&&a.gear.room!==i.id)a.save.equip('rooms',i.id);this.show();
}
async buy(){await super.buy();const a=this.app;if(a.stage===this&&a.save.owns('rooms',this.try.room)&&a.gear.room!==this.try.room){a.save.equip('rooms',this.try.room);a.sound.play('good');this.draw()}}
random(){const a=this.app,l=ITEMS.rooms.filter(r=>a.save.owns('rooms',r.id)&&r.id!==this.try.room);if(!l.length){a.say('This is the only map you have.');return}const i=l[Math.floor(Math.random()*l.length)];this.cat='All';this.find.q='';this.find.show='all';this.pick(i);a.say(`The dice say: ${i.name}.`,'',2.5)}
play(){const a=this.app;a.sound.play('click');a.leaveTo('home');a.modes()}
async code(){
const a=this.app,box=h('input',{type:'text',maxlength:24,class:'code','aria-label':'Code',spellcheck:'false',autocomplete:'off',placeholder:'Code'}),p=a.ui.ask({title:'Enter a code',text:'Some doors open with a word.',body:box,buttons:[['Open',true,'main'],['Cancel',false]]});
box.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();a.ui.modalClose(true)}});box.focus();if(!await p)return;this.enterCode(box.value);
}
enterCode(text){
const a=this.app,w=String(text).trim().toUpperCase(),m=a.more;if(w==='KRISTOFF'){if(m.open.kristoff&&a.save.owns('rooms','kristoff'))a.say('That door is already open.');else{m.open.kristoff=true;openMaps(a.save);a.save.write();a.sound.play('win');a.say("Unlocked: Kristoff's Room. It is free now.",'good',6)}this.cat='All';this.find.q='';this.find.show='all';this.pick(item('rooms','kristoff'));a.achieve&&a.achieve('devroom');return true}
if(w==='POOL24Z.EXE'){a.sound.play('no');a.say('POOL24Z.exe has started. Nothing visible happened.','good',6);a.achieve&&a.achieve('exe');return true}
a.sound.play('no');a.say(w?'Nothing opens.':'You typed nothing. Nothing opens.');return false;
}
visit(){const a=this.app;a.sound.play('click');a.enter(()=>new Visit(a,this));a.stage.open()}
again(){const a=this.app;a.enter(this);this.draw()}
waiting(){}
}
return {BACKROOMS,Maps,openMaps}});
def('progress.js',()=>{
const {ITEMS,KINDS}=$('data.js');
const {EVENTS}=$('chaos/config.js');
const {h,icon}=$('dom.js');
const {openMaps,BACKROOMS}=$('mapmenu.js');
const A=(id,name,text,o={})=>({id,name,text,goal:1,coins:0,...o});
const ACHIEVEMENTS=[
A('first','First Match','Finish a match or a run in any mode.'),
A('win','First Victory','Win a match against the computer.'),
A('perfect','Perfect Break','Pot two or more balls with one break.'),
A('bank','Bank Shot Master','Pot 10 balls off a cushion.',{of:'banks',goal:10}),
A('spin','Spin Doctor','Pot 15 balls with a lot of spin.',{of:'spins',goal:15}),
A('curve','Around the Corner','Pot a ball with the cue raised 30 degrees or more.'),
A('keys','Keyboard Warrior','Play 50 shots with the keyboard alone.',{of:'keyshots',goal:50}),
A('nomouse','No Mouse Needed','Win a match without touching the mouse or the screen.'),
A('graduate','Graduate','Finish all lessons of the tutorial.'),
A('allmodes','A Bit of Everything','Play Normal, Crazy, China Mode, Practice and the tutorial.',{goal:5}),
A('crazywin','Read the Twist','Win a Crazy run.'),
A('moon','Moon Walker','Win a match on the Moon Base or in the Lunar Club.'),
A('poolrooms','Poolrooms Champion','Win a match in the Poolrooms, Level 37.'),
A('exit','The Exit','Win a match on all seven Backrooms levels.',{goal:BACKROOMS.length}),
A('globe','World Tour','Win a match on 10 different maps.',{goal:10}),
A('final8','The Final 8-Ball','Pot the last 8 of a match in China Mode.'),
A('maxchaos','Maximum Chaos','Win in China Mode with the chaos at 200 percent.'),
A('seenall','Seen It All','See all 33 main events of China Mode. The remote does not count.',{goal:33}),
A('collector','House Collection','Own 25 things from the shop.',{goal:25}),
A('book30','Thirty Little Secrets','Find everything in the Secret Book.',{goal:30}),
A('traffic','Traffic Violation','A car parked in the pool hall. Badly.',{secret:true,coins:50}),
A('people','Too Many People','The room was full an hour ago.',{secret:true,coins:50}),
A('tiger','The Tiger Incident','Somebody left the door open.',{secret:true,coins:50}),
A('skeletons','Skeleton Party','They only came for the music.',{secret:true,coins:50}),
A('mouth','The Giant Mouth','It had an opinion about your shot.',{secret:true,coins:50}),
A('zerog','Zero Gravity','The balls left the table, politely.',{secret:true,coins:50}),
A('midnight','Midnight Club','You played pool between midnight and one.',{secret:true,coins:50}),
A('dj8','DJ 8-Ball','The small 8 on the home screen takes requests.',{secret:true,coins:50}),
A('sleepy','Wake Up, DJ','Nobody touched anything, and the DJ fell asleep.',{secret:true,coins:50,of:'sleepy'}),
A('signal','Signal Lost','You hit the sign of 24Z FM until it broke.',{secret:true,coins:50,of:'brokenradio'}),
A('looking','Just Looking','Three minutes at the counter. You bought nothing.',{secret:true,coins:50,of:'elevator'}),
A('noclip','Noclipped','The table fell through the floor of reality.',{secret:true,coins:100}),
A('brainrot','Absolute Brainrot','Everything happened at once.',{secret:true,coins:100}),
A('reality','Broken Reality','The world forgot how to draw itself.',{secret:true,coins:100}),
A('silence','The Silence','For a moment there was no music at all.',{secret:true,coins:100}),
A('devroom',"Developer's Room",'You knew the name of the person who lives here.',{secret:true,coins:100}),
A('loading','Did You See That?','Something was wrong with the loading screen.',{secret:true,coins:100,of:'rareload'}),
A('poolout','The College Poolout.','A very famous guest wanted the microphone.',{secret:true,coins:150}),
A('concorde','Concorde Encounter','It flew over the table. Indoors.',{secret:true,coins:150}),
A('exe','POOL24Z.exe','You started a file that does not exist.',{secret:true,coins:150}),
A('dq','Sir, This Is a Dairy Queen','Three guests who should never meet have met.',{secret:true,coins:250}),
A('shopmusic',"Wait... This Isn't the Shop Music.",'One visit in a hundred sounds different.',{secret:true,coins:250})
];
const achievement=id=>ACHIEVEMENTS.find(a=>a.id===id);
const MODES5=['normal','crazy','china','practice','tutorial'];
const owned=d=>Object.keys(KINDS).reduce((n,k)=>n+d.owned[k].filter(id=>{const i=ITEMS[k].find(q=>q.id===id);return i&&i.price>0}).length,0);
const mainSeen=m=>EVENTS.filter(e=>e.n&&m.seen[e.id]>0).length;
function progressOf(a,save){
const d=save.data,m=d.more;if(m.done[a.id])return a.goal;const v=a.of?m.n[a.of]||0:a.id==='allmodes'?MODES5.filter(k=>m.n['mode:'+k]).length:a.id==='exit'?BACKROOMS.filter(r=>m.wonIn.includes(r)).length:a.id==='globe'?m.wonIn.length:a.id==='seenall'?mainSeen(m):a.id==='collector'?owned(d):a.id==='book30'?save.found:0;return Math.min(v,a.goal);
}
class Progress{
constructor(app){this.app=app;this.queue=[];this.box=h('div',{id:'cups',role:'status','aria-live':'polite'});app.ui.root.append(this.box);this.at=0;app.watchers.push(dt=>this.step(dt))}
get m(){return this.app.more}
has(id){return !!this.m.done[id]}
achieve(id,{quietly=false}={}){
const a=achievement(id),s=this.app.save;if(!a||this.has(id))return false;this.m.done[id]=s.now();if(a.coins){s.data.coins+=a.coins;s.data.earned+=a.coins}s.write();if(!quietly){this.queue.push(a);this.app.secrets&&this.app.secrets.count()}return true;
}
count(key,n=1){const c=this.m.n;c[key]=Math.min(9e9,(c[key]||0)+n);let done=false;for(const a of ACHIEVEMENTS)if(a.of===key&&c[key]>=a.goal)done=this.achieve(a.id)||done;if(!done)this.app.save.write()}
check(quietly=false){
const s=this.app.save,d=s.data,o={quietly};if(d.stats.racks||d.stats.crazy||d.stats.china)this.achieve('first',o);if(d.stats.wins&&!(d.resume&&d.resume.match&&d.resume.match.next))this.achieve('win',o);if(d.lessonsPaid)this.achieve('graduate',o);if(this.m.open.exit)this.achieve('exit',o);
for(const id of ['allmodes','globe','seenall','collector','book30']){const a=achievement(id);if(progressOf(a,s)>=a.goal)this.achieve(id,o)}
}
played(mode){this.count('mode:'+mode);this.check()}
shot(o){
const a=this.app,f=o.facts,c=o.film?o.film.cmd:o.shot,pots=f.pots.filter(p=>p.ball>0).length,fair=!f.scratch&&o.mode!=='practice',alone=a.pointed===this.at;this.at=a.pointed;
if(alone&&o.mode!=='practice')this.count('keyshots');if(new Date(a.save.now()).getHours()===0)this.achieve('midnight');if(!fair||!pots)return;
const banks=f.pots.filter(p=>p.ball>0&&p.rails.length).length;if(banks)this.count('banks',banks);if(Math.hypot(c.side||0,c.up||0)>.2)this.count('spins',pots);if((c.tilt||0)>=Math.PI/6-.01)this.achieve('curve');
}
perfect(){this.achieve('perfect');this.app.radio.thump()}
match({mode,won=false,over=true,keys=false}){
const a=this.app,room=a.room.id;this.achieve('first');if(!over)return;this.count('matches');if(!won)return;
if(mode==='crazy'){this.achieve('crazywin');return}
this.achieve('win');if(keys)this.achieve('nomouse');const fresh=openMaps(a.save,room);if(room==='level37')this.achieve('poolrooms');if(room==='moonbase'||room==='lunar')this.achieve('moon');if(fresh.includes('exit')){this.achieve('exit');setTimeout(()=>a.say('A door opened somewhere: the map The Exit is yours.','good',8),2500)}this.check();
}
step(dt){
if(this.left>0&&(this.left-=dt)<=0)this.box.replaceChildren();const s=this.app.stage;if(!this.queue.length||this.left>0||!this.app.ui.modal.hidden||s&&s.mine&&this.app.play.phase==='pull'||this.app.ui.cine&&this.app.ui.cine.open)return;
const a=this.queue.shift();this.left=5;this.app.sound.play('secret');this.box.replaceChildren(h('div',{class:'cup'},icon('cup'),h('div',{},h('small',{},'Achievement'),h('b',{},a.name),a.secret?h('span',{},a.text):null),a.coins?h('em',{},'+$'+a.coins):null));
}
}
return {ACHIEVEMENTS,Progress,achievement,mainSeen,owned,progressOf}});
def('menus.js',()=>{
const {QUALITY,ITEMS,KINDS,RIVALS,GAME}=$('data.js');
const {h,icon}=$('dom.js');
const {button,coins,fmt}=$('ui.js');
const {AUDIO,CHAOS}=$('more.js');
const {ACTIONS,GROUPS,PRESETS,RESERVED,action,label}=$('keys.js');
const {ACHIEVEMENTS,progressOf,mainSeen}=$('progress.js');
const {TRACKS}=$('radio.js');
const {item}=$('save.js');
const TABS=[['play','Playing','cue'],['keys','Controls','key'],['sound','Sound','speaker'],['picture','Picture','eye'],['chaos','Chaos','bolt'],['access','Accessibility','people'],['save','Your save','locker']];
const TRY={master:'good',balls:'ball',cue:'cue',menu:'click',special:'coin'};
class Menus{
constructor(app){this.app=app;this.ui=app.ui;this.tab='play';this.page='cups';this.waiting=null}
get set(){return this.app.save.data.settings}
get more(){return this.app.more}
store(at,key,v){if(at===this.set)this.app.save.set(key,v);else{at[key]=v;this.app.save.write()}this.app.changed(at===this.set?key:'more')}
slider(at,key,text,{note='',try1=''}={}){
const b=h('b',{},Math.round(at[key]*100)+'%');return h('label',{class:'opt'},h('span',{},text,note?h('small',{},note):null),h('input',{type:'range',min:0,max:100,step:5,value:Math.round(at[key]*100),data:{k:'s-'+key},'aria-label':text,oninput:e=>{this.store(at,key,+e.target.value/100);b.textContent=e.target.value+'%'},onchange:()=>this.sample(try1)}),b);
}
sample(name){const s=this.app.sound;if(name==='ball')s.hear({type:'hit',a:1,b:2,v:2.4,x:0,z:0});else if(name==='cue')s.hear({type:'cue',v:3,x:0,z:0,a:0});else s.play(name||'click')}
flip(at,key,text,note='',turned=false){return h('label',{class:'opt flip'},h('span',{},text,note?h('small',{},note):null),h('input',{type:'checkbox',role:'switch',data:{k:'f-'+key},checked:turned?!at[key]:at[key],onchange:e=>{this.store(at,key,turned?!e.target.checked:e.target.checked);this.app.sound.play('click')}}))}
choice(at,key,text,list,note=''){
return h('div',{class:'opt',role:'group','aria-label':text},h('span',{},text,note?h('small',{},note):null),h('div',{class:'seg'},list.map(([v,t])=>h('button',{type:'button',data:{k:'c-'+key+v},class:at[key]===v?'on':'','aria-pressed':String(at[key]===v),onclick:e=>{this.store(at,key,v);this.app.sound.play('move');for(const b of e.currentTarget.parentNode.children){const on=b===e.currentTarget;b.className=on?'on':'';b.setAttribute('aria-pressed',String(on))}}},t))));
}
settings({back,tab}={}){
if(tab)this.tab=tab;if(back)this.back=back;this.stopWait();const ui=this.ui,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,go=k=>{this.tab=k;this.app.sound.play('move');this.settings()};
ui.show('settings',[ui.head('Settings',this.back,h('span',{})),h('div',{class:'seg tabrow',role:'tablist','aria-label':'Settings'},TABS.map(([k,t,ic])=>h('button',{type:'button',role:'tab',data:{k:'t-'+k},class:this.tab===k?'on':'','aria-selected':String(this.tab===k),onclick:()=>go(k)},icon(ic),h('span',{},t)))),this[this.tab+'Tab']()],{back:this.back,focus:!was,cls:'t-'+this.tab,key:e=>this.tabKey(e,go)});
if(was){const e=ui.screen.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}
}
tabKey(e,go){const a=document.activeElement,d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||!a||a.getAttribute('role')!=='tab')return false;const i=TABS.findIndex(t=>t[0]===this.tab),n=TABS[(i+d+TABS.length)%TABS.length][0];go(n);const b=this.ui.screen.querySelector(`[data-k="t-${n}"]`);b&&b.focus();return true}
playTab(){
const s=this.set,m=this.more;return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Aiming'),this.choice(s,'guide','Aiming line',[['full','Full'],['short','Short'],['off','Off']]),this.choice(s,'aim','With the mouse',[['drag','Drag back'],['click','Click to aim']],'Click to aim: one click holds the line. Then hold Space, or use the bar and Shoot.'),this.flip(m.controls,'auto','Aim at a ball when I choose it','With the number keys or Tab. You can still change the line.')),
h('section',{class:'panel'},h('h3',{},'At the table'),this.flip(s,'numbers','Always show ball numbers'),this.flip(s,'fast','Computer plays faster'),this.flip(m.controls,'hints','Show which keys work right now'),this.app.save.found>=20?this.choice(s,'board','Scoreboard',[['classic','Classic'],['midnight','Midnight']]):null,h('div',{class:'row'},button('All keys',()=>this.ui.controls(),{icon:'info'}))));
}
soundTab(){
const a=this.more.audio,s=this.set,row=(k,t,n)=>this.slider(a,k,t,{note:n,try1:TRY[k]});return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'How loud'),row('master','Everything'),row('music','Music'),row('balls','Ball collisions'),row('cue','Cue stick'),row('menu','Menu sounds'),row('ambience','Room sounds'),row('special','Special effects')),
h('section',{class:'panel'},h('h3',{},'On and off'),this.flip(a,'muteMusic','Mute the music'),this.flip(s,'muted','Mute everything'),this.flip(a,'clean','Clean music','No radio tricks: nothing slows down, crackles, plays backwards or sounds like underwater.'),this.flip(s,'captions','Captions for sounds'),h('div',{class:'row'},button('Open 24Z FM',()=>this.ui.fm.open(),{icon:'radio'}),button('Back to normal',()=>{Object.assign(a,AUDIO);this.store(s,'muted',false);this.app.sound.play('good');this.settings()},{icon:'undo',data:{k:'b-audio'}}))));
}
pictureTab(){
const s=this.set,now=QUALITY[this.app.view.level];return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Quality'),this.choice(s,'quality','How much the computer draws',[['auto','Auto'],...Object.entries(QUALITY).map(([k,q])=>[k,q.name])],s.quality==='auto'?`Auto gets smaller by itself when the picture is not smooth. Right now: ${now.name}.`:'Every setting has the same balls, rules, maps and events.'),document.fullscreenEnabled?h('div',{class:'row'},button('Full screen',()=>this.app.fullscreen(),{icon:'full'})):null),
h('section',{class:'panel'},h('h3',{},'Movement'),this.flip(s,'motion','Moving cameras','Off: reduced motion everywhere.'),this.flip(s,'shake','Camera shake'),this.flip(s,'flashes','Flashes')));
}
chaosTab(){
const c=this.more.chaos,row=(k,t,n)=>this.slider(c,k,t,{note:n});return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Chaos intensity in China Mode'),this.ui.intensity(c),this.flip(c,'events','Chaos events','Off: China Mode is almost normal pool.'),this.flip(c,'horror','Horror effects','Skeletons, strange figures, dark hallways.'),this.flip(c,'npcs','Background people'),this.flip(c,'memes','Meme captions'),this.flip(c,'cinema','Cinematic camera','Shows the event while you do not aim.')),
h('section',{class:'panel'},h('h3',{},'How much of it'),row('crowd','Crowd'),row('shake','Camera shake'),row('sounds','Sound effects'),row('particles','Particles'),row('animations','Background animations'),h('div',{class:'row'},button('Back to normal',()=>{Object.assign(c,CHAOS);this.app.save.write();this.app.sound.play('good');this.settings()},{icon:'undo',data:{k:'b-chaos'}}))));
}
accessTab(){
const s=this.set,a=this.more.access,c=this.more.chaos;return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Seeing'),this.flip(a,'marks','Marks for color blindness','Every ball shows its number: solids in a circle, stripes in a square.'),this.flip(a,'big','Bigger text'),this.flip(s,'numbers','Always show ball numbers'),this.flip(s,'flashes','Flashes','Nothing in the game ever flickers fast. Off: no flashes at all.')),
h('section',{class:'panel'},h('h3',{},'Moving'),this.flip(s,'motion','Reduced motion','Calm cameras, no zooms, no slow motion.',true),this.flip(s,'shake','Camera shake'),this.flip(c,'horror','Horror effects'),this.flip(c,'events','Chaos events')),
h('section',{class:'panel'},h('h3',{},'Hearing'),this.flip(s,'captions','Captions for sounds'),this.flip(this.more.audio,'clean','Clean music'),h('div',{class:'row'},button('Sound levels',()=>{this.tab='sound';this.settings()},{icon:'speaker'}))),
h('section',{class:'panel'},h('h3',{},'Hands'),this.choice(this.more.controls,'preset','How you play',Object.entries(PRESETS).map(([k,p])=>[k,p.name]),'Keyboard only: the mouse never moves the aim.'),h('div',{class:'row'},button('Change the keys',()=>{this.tab='keys';this.settings()},{icon:'key'}))));
}
saveTab(){
const s=this.app.save,old=s.before();return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Your save'),h('p',{class:'small'},s.works?'Your money and your things are stored in this browser. Take a copy to move them to another computer.':'This browser does not store anything. Copy your save before you close the page.'),h('div',{class:'row'},button('Copy as text',()=>this.ui.copySave(),{data:{k:'b-copy'}}),button('Paste a save',()=>this.ui.loadSave(),{data:{k:'b-load'}})),h('div',{class:'row'},button('Save as a file',()=>this.toFile(),{data:{k:'b-file'}}),button('Open a file',()=>this.fromFile(),{data:{k:'b-open'}}))),
h('section',{class:'panel'},h('h3',{},'In this save'),h('dl',{class:'nums'},[['Money','$'+fmt(s.data.coins)],['Things',fmt(Object.keys(KINDS).reduce((n,k)=>n+s.data.owned[k].length,0))],['Achievements',`${Object.keys(this.more.done).length} of ${ACHIEVEMENTS.length}`],['Secrets',`${s.found} of 30`]].map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},b)))),old?[h('p',{class:'small'},'A copy of your save from before the Massive Chaos Update is kept, just in case.'),h('div',{class:'row'},button('Copy the old save',()=>this.ui.copySave(old),{data:{k:'b-old'}}))]:null));
}
toFile(){const a=h('a',{href:URL.createObjectURL(new Blob([this.app.save.export()],{type:'text/plain'})),download:`pool24z-save-${this.app.save.day()}.txt`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);this.app.say('The file is in your downloads.','good',4)}
fromFile(){const i=h('input',{type:'file',accept:'.txt,text/plain'});i.addEventListener('change',async()=>{const f=i.files[0];if(!f)return;if(f.size>3e6){this.app.say('That file is too big to be a save.','foul',4);return}this.ui.loadSave(await f.text())});i.click()}
keysTab(){
const c=this.more.controls,K=this.app.keys,lost=K.lost();
return h('div',{class:'keypage'},h('section',{class:'panel wideset'},this.choice(c,'preset','How you play',Object.entries(PRESETS).map(([k,p])=>[k,p.name]),PRESETS[c.preset].line),this.flip(c,'auto','Aim at a ball when I choose it'),this.flip(c,'hints','Show which keys work right now'),h('div',{class:'row'},button('All keys back to normal',()=>this.resetKeys(),{icon:'undo',data:{k:'b-keys'}}),lost.length?h('p',{class:'small warn',role:'status'},`Without a key: ${lost.slice(0,4).map(a=>a.name).join(', ')}${lost.length>4?' and more':''}.`):h('p',{class:'small'},'Press a key in the list to change it. Esc keeps the old one.'))),
h('div',{class:'keycols'},GROUPS.map(([g,t])=>h('section',{class:'panel'},h('h3',{},t),this.rows(ACTIONS.filter(a=>a.where===g))))));
}
rows(list){const K=this.app.keys;return h('div',{class:'binds'},list.map(a=>{const k=K.of(a.id),own=!!this.more.controls.binds[a.id];return h('div',{class:'bind'+(own?' own':'')},h('span',{},a.name),own?h('button',{type:'button',class:'undo1',title:'Back to normal','aria-label':`${a.name}: back to ${a.keys.map(label).join(' or ')}`,data:{k:'u-'+a.id},onclick:()=>{K.reset(a.id);this.app.sound.play('click');this.settings()}},icon('undo')):null,h('button',{type:'button',class:'key1'+(k.length?'':' none1'),data:{k:'k-'+a.id},'aria-label':`${a.name}: ${k.map(label).join(' or ')||'no key'}. Change`,onclick:e=>this.wait(a.id,e.currentTarget)},k.length?k.map((x,i)=>[i?h('i',{},'or'):null,h('kbd',{},label(x))]):'no key'))}))}
wait(id,el){
this.stopWait();const a=action(id);this.waiting={id,el,old:[...el.childNodes]};el.classList.add('wait');el.replaceChildren('Press a key…');this.app.grabKey=key=>this.got(id,key);this.app.sound.play('move');this.app.say(`${a.name}: press the new key.`,'',6);
const off=e=>{if(!el.contains(e.target))this.stopWait();removeEventListener('pointerdown',off,true)};addEventListener('pointerdown',off,true);
}
stopWait(){const w=this.waiting;this.app.grabKey=null;if(!w)return;this.waiting=null;w.el.classList.remove('wait');if(w.el.isConnected)w.el.replaceChildren(...w.old)}
async got(id,key){
const K=this.app.keys,a=action(id);this.app.say('');if(key==='Escape'&&id!=='pause'){this.stopWait();this.app.sound.play('back');return}this.stopWait();if(!/^(Ctrl\+|Alt\+)?.+$/.test(key))return;
const other=K.bind(id,key);if(other&&other.length){const names=other.map(o=>o.name).join(', ');this.app.sound.play('no');if(!await this.ui.ask({title:`${label(key)} is taken`,text:`It already does this: ${names}. Take the key away from there?`,buttons:[['Take it',true,'main'],['Keep it as it was',false]]})){this.settings();return}K.bind(id,key,{take:true})}else if(other)return;
this.app.sound.play('good');this.settings();this.app.say(RESERVED.includes(key)?`${label(key)} may belong to your browser. Keep a second key for this.`:`${a.name}: ${label(key)}.`,RESERVED.includes(key)?'foul':'good',4);const e=this.ui.screen.querySelector(`[data-k="k-${id}"]`);e&&e.focus({preventScroll:true});
}
async resetKeys(){if(!Object.keys(this.more.controls.binds).length){this.app.say('All keys are normal already.','',2);return}if(await this.ui.ask({title:'All keys back to normal?',text:'Every key you changed goes back.',buttons:[['Back to normal',true,'main'],['Cancel',false]]})){this.app.keys.reset();this.app.sound.play('good');this.settings()}}
cups({back,page}={}){
if(back)this.back=back;if(page)this.page=page;const ui=this.ui,n=Object.keys(this.more.done).filter(id=>ACHIEVEMENTS.some(a=>a.id===id)).length,go=p=>{this.page=p;this.app.sound.play('move');this.cups()};
ui.show('cupsroom',[ui.head('Achievements',this.back,h('span',{class:'of'},`${n} of ${ACHIEVEMENTS.length}`)),h('div',{class:'seg tabrow',role:'tablist','aria-label':'Achievements'},[['cups','Achievements'],['nums','Numbers']].map(([k,t])=>h('button',{type:'button',role:'tab',data:{k:'t-'+k},class:this.page===k?'on':'','aria-selected':String(this.page===k),onclick:()=>{go(k);const b=ui.screen.querySelector(`[data-k="t-${k}"]`);if(b&&ui.byKeys)b.focus()}},t))),this.page==='cups'?this.cupList():this.numbers()],{back:this.back});
}
cupList(){
const s=this.app.save,done=this.more.done,tile=a=>{const have=!!done[a.id],hide=a.secret&&!have,at=progressOf(a,s);return h('div',{class:'cupt'+(have?' have':'')+(hide?' hide':''),role:'listitem',tabindex:'0'},icon(have?'cup':hide?'lock':'cup'),h('div',{},h('b',{},hide?'Hidden':a.name),h('p',{},hide?'You will know it when it happens.':a.text),!have&&a.goal>1?h('div',{class:'bar',role:'img','aria-label':`${at} of ${a.goal}`},h('i',{css:`width:${at/a.goal*100}%`})):null,have?h('small',{},new Date(done[a.id]).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})):a.goal>1?h('small',{},`${fmt(at)} of ${fmt(a.goal)}`):null),a.secret?h('em',{},(have?'+':'')+'$'+(hide?'?':a.coins)):null)};
const open=ACHIEVEMENTS.filter(a=>!a.secret),hid=ACHIEVEMENTS.filter(a=>a.secret),sort=l=>l.slice().sort((a,b)=>!!done[b.id]-!!done[a.id]);return h('div',{class:'cupwrap'},h('div',{class:'cupgrid',role:'list'},open.map(tile)),h('h3',{},'Hidden ones'),h('p',{class:'small'},'They pay between $50 and $250 the first time.'),h('div',{class:'cupgrid',role:'list'},sort(hid).map(tile)));
}
numbers(){
const s=this.app.save,d=s.data,m=this.more,n=m.n,row=l=>h('dl',{class:'nums'},l.map(([a,b])=>h('div',{},h('dt',{},a),h('dd',{},typeof b==='number'?fmt(b):b))));
return h('div',{class:'cols'},h('section',{class:'panel'},h('h3',{},'Matches'),row([['Racks played',d.stats.racks],['Racks won',d.stats.wins],...RIVALS.map(r=>['Won against '+r.name,d.stats.won[r.id]]),['China Mode racks',d.stats.china],['Crazy runs',d.stats.crazy],['Maps won on',m.wonIn.length]])),
h('section',{class:'panel'},h('h3',{},'Shots'),row([['Balls potted in matches',d.stats.pots],['Most in a row',d.best.run],['Most with one Crazy shot',d.best.combo],['Bank shots',n.banks||0],['With a lot of spin',n.spins||0],['Shots without the mouse',n.keyshots||0]])),
h('section',{class:'panel'},h('h3',{},'Everything else'),row([['Money earned','$'+fmt(d.earned)],['Best Crazy run',d.best.crazy],['Best Break Show',d.best.china],['Chaos events seen',n.events||0],['Main events seen',`${mainSeen(m)} of 33`],['Days you came by',m.login.n],['Secrets found',`${s.found} of 30`]])));
}
credits({back}){
const ui=this.ui;ui.show('credits',[ui.head('Credits',back,h('span',{})),h('div',{class:'panel'},h('h3',{},"pool24z, a game of Berb's Games"),h('p',{},`${GAME.update}. Version ${GAME.version} ${GAME.stage}, revision ${GAME.rev}.`),h('h3',{},'Made for this game'),h('p',{},'The table, the balls, all 35 maps, the people, the tiger and the sound effects are drawn and calculated by the game itself. There are no photos and no recordings of real people in it.'),
h('h3',{},'24Z FM'),h('p',{},'The soundtrack was chosen and supplied by Berb’s Games: '+TRACKS.filter(t=>!t.hidden||this.more.heard.idk).map(t=>t.name).join(', ')+'.'),h('h3',{},'Not the real ones'),h('p',{},'The famous guest, the ice cream place and everybody else in China Mode are parodies with made-up lines. Nobody who appears here said these things, and no person or company is connected with this game or has approved it.'),h('p',{},'Money in this game is only play money. It cannot be bought and is worth nothing outside.'),h('h3',{},'Thank you'),h('p',{},'To everybody who ever held a cue the wrong way round.'))],{back});
}
}
return {Menus}});
def('light/bay.js',()=>{
const light={room:'GBYRHxwWGBcSCQsJAgICAgEBAgEBAgEAAwEBAwEBBAIBBAIBLSUbQjYoRzorSj0tSj0uSj0tNCsgBQQDBQMCBAIBBAIBAwEBAwEAAwEAAwEAAwEAAgEAAgEBAwEBAwEBAwEAAgEAAwEAAwEAAgEAAwEBAwIBBAIBJyAYPDIlPzUnPjUoQDYpQDcqRjsrQzgpODInNC0iJR4WHRsWFxcTAgMCIR4XLSkgKicfFxgTCAkHAwEBAwEBBAEBBAEBBQEBBQIBBQIBNiwgXk05a1dBcFxEcV1FcV1FX046KyMaBgMCBgMCBQIBBQIBBAEBBQEABQEABAEABAEAAwEABAEABAEABAEABAEABAEABAEABAEBBAEBBAIBBQIBLiYdUUQzXk46X1A8YlM/Y1RAZldBaFdBXFA+VEo5QjYpMSshLCoiFxcTJiIaNzEmOzUqMSwjKCQcKyQcLSYdLSYdLiceLygfMSkgMywhSDsrbllCgGhOhWxRh25SiG9SfWdMVEU0OC4jNi0iNSwhNiwiNiwiNSshNiwiNy0iNy0iNy4jOC4jNy0jNSwiMyogMSkfMCgeLiYdLSYdLSYeLicePTImXE06bFpEcV5HdWJKeWZNeWZNeGZNcWFLaF1IVkk4OzInOzYrKSYfLSceQTksSkEyTEIzTUIzUUU0V0k4Wks5Wkw6Xk88YVE9YVI+ZlVAe2RKiW9TjHJViXBUh25Sh25ReWNKb1tFbFlEaVdCaFZBZ1VBZ1VAZ1VBY1I+X047X047ZFM/aFZBZ1VBY1I/X088XU07Wks5WUs5WUw6Wkw6XU47aVhCdWJJemZNfWlPgWxRg25TfmtSd2dPc2VOaFxITUQ2QjwwMCwkMSshSkAxVUk4Wk07X1E+ZVVAa1lDcV5HdWFJdmJKfWZMfGZMd2JKfmdMi3FUjXNVhGxRcl1FcFpDdmBHgmpQiG9UhGxRgmpPfmhOfmhOfWdNdF9IYE88VEU0XU06cl5HemVNeGNLdGBJcl5HcFxGb1xGb15HcV9JcV9Ic2BJeWVMgWxRhnBVh3JWi3VXiHNXfW1UempSeGlSa2BMVkw9OTMpMywiTUMzW088YFI+ZVZBaFhCaVhCcV5HeGNKeGJJfWZLhGtOgmpOgWlOi3FTiG9Sd2FIYE46Sz0tX005dmBHinFVi3FViG9ThGxRg2tRgWpPc15HWEk3NCsgOi8kYVA9eWVNemVMd2JKdWBJc19IdGBIdWFJdmJKeGNLdmNLeGZNf2tRiHFWi3VZj3lbkXtch3ZagHFYfW9Wd2tUY1lHQTkuOjAkUkY1XlA+Y1VBY1RAYFE+Wkw6WUs5ZVQ/ZlM+bFdAdl9GgWlOhGxRinFUinFUcV1GWkk3QzcpVUY1cl1FhGxRi3JWiXBUhm5ThGxShWxRdWBIWks5PDEmPDElXk07d2NLemVNdWFKdF9IdF9IdWBJdmFKd2JKd2NLdmNLeWZNgGxSh3FViXRYindajnlcjHpdhXZcgHJZeG5XZFxKQjswPDIlWUo3ZFRAZlZBXlA9TUIyQzosPTMnRjosVUU0ZFE8clxEfWZMiG9TjnRWjXRXgWtQa1hDX047YlE+emRMhm1SiG9Uh29Uhm5ThW1Thm5TgWlPblpEYE88X088cl1HfGZNe2VNdWFKcl5Ic19IdGBJdWFKd2NLd2NMeGRMeWVNf2tRhnBVh3JXhnRZh3VaiHdchnddgXRbeW1XY1xKQDwwNi8kVkk3Z1dBalhCXU47QTksKyceLCUdOS8kUEExaFVAe2RLg2tQiXBUjXNWi3NWh29UgGpReGRMd2NLfmhQhW1ThW1ShG1Sg2xSg2xShW1Thm5UgmtRfGZOemVNfWdOgWlPe2VNd2JLdGBJc19Ic19IdGFKdmJLdmJLdmNLemZOfmtRhHBWhHFXhHFXhXRah3ZbiHhdhHZcfHBYZl5KQT0xODAkVEg3ZVVBbVtFYVE9QjotLCceKyQcQzYpXEs5dF5Hf2hOhW5TiHBUiXBUh29UhG1Tg21SgWtRfmlQgGpRgWpRgWpRgGpQgWpQgGlQgWpRg2xSgmtSgWpRgGpRf2lQfWZOemRMdmFKdmFKdWFKdWFKdmFKdmJLdGFLbVxHb11HcF9Jc2JMfWtSgnBXhXNZiHZcinheh3ddfnFZaV9LRD4xOC8kVkk4ZVVBaFhDaVhDU0c2QDcqRTkrVEU0aFZBemRLgWlPgGlQg2xRhm5Sg2xRgWtRgGpRgWpRf2lQfmhPf2lQfmhPfGZOfGdOfWdPfGdPfmhPfmhPfWdPfGZOe2VOeWRMd2JLdWFKdWBJdmFKdmFKd2JKeGJKeGRLbl1HallFYFE+UUY2YlRAeGhQgnBXiHZbiXhdh3ddf3FZaV9LRD4xMywiUkY2Y1RAXlA+V0o5X1A9WEo4YE87a1hCdF9IfGZNfmhOfGZNe2VNf2hOfmhOfGdOfGZOe2ZNemVNfGZNfGZNe2VNeGNMd2NLemRNeWRNeWRNeWVNeWRNeGNMdmJLdWFKdF9Jc19Ic19IdWBJdF9IdWBIdmBIeGFJdmFJb1xGblxHXVA+ZlhEc2RNe2tTgXFXiHdch3ZbfnBYal9LRD4xNC0jT0Q0XlA+XE48Rz0vUEMzaFZBcFxGd2JKeWVMemVMemVMeGNLdGBJdWFJdmJKdWFKdWFKdWBJc19JdWBJeWJKdWBJcl9IcV5Icl5Ic19JdWBKdWFKdGBKc19Jcl9IcV1Hb1tGcl1Gc15HdF9IdWBIc15HdV9IdV9Ic15HcF5HdWNMeWdQdmdQeGhRdmdReGpTg3JXiHRZe2xUaF1JRT8yNC0jTUIzWk07XE48UUU1T0IzZlRAc19IdmJKdmJLd2JKdWFJdF9Icl5HcV1GcFxGb1xGbVtFbFpEa1lDa1hDbVpDbFlDaVdCaVdCaVdCaVdCbFhDcFtEbVpEbFlEbVpEb1tFa1hDbVlDdF5FcVxFc15Hcl5Hc19IdmFKc19Ib11Ia1tGd2VOemlSalxIZFhFZlpGcWNMgG1TcmJLWlA/QjsvMCogSD4wVUk3XU47X089YlI+aVhDcF1HdF9Icl5Hb11GcV1GblpEbVlDcFtEbVlDaVdBZ1VAZVM/Y1E9YlE9ZFI+ZFI9YU88YE88YU88YlA8YlA8ZVI9ZVM+ZFI+ZFI+aFVAaFVAZ1RAbFhBbllCbVlEcFxGcl5IdmFKeGJLcV5IYFA+WEo5aFlFU0k5OjMoNjAlS0EyaVlEYVRBPzcrKyYeMCkgRz0vUEQ0Wks5Xk88ZlRAbFpEbFlEcFxFc11Fa1lDalhDbFhCaFVAZlQ/ZlQ/Y1E+Y1E8Yk87XUw5W0s5Xk05Yk86Xk05W0o4W0o4XEs4Xkw4Xk05XUw5Xk05X006YE87YlA8ZFE9Z1Q/a1dBbVlDblpFcF1HcV5Ic19Jc19IaFZCUkU1U0Y2RTotHxsVAwEAMysgVUg3UEU1LicfAQEBMishS0AxU0c3Vkg3Xk88ZFM/bFlCa1hCZVRAaFZBZ1VAY1NAZFM+Z1Q+YVA9Xk47XUw6XUw5X005Wkk2V0c1Vkc1WUg2WUk2Vkc1VUY0VUY0V0Y1WEg2WEk3WEk3Wkk3XUw5X006X047ZFE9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/8955pxa6J1aTSgWTzwq///9/9F56J1a7qBbTScVUT0r/////9J67qBb7qBcTyoXW0Yz/////9J67qBc7aBcTyoXSzkq///0/9B57aBc5pxaTSkWRzEk///D/8545pxa35hYSSYVSikcvpBn/89535hY2ZRWSSgXWS0bajwn/9J62ZRW0pBURycWZDEbdUEn/9Z80pBU0pBURicXajIbeUIm/9h90pBUzYxSSioZaDEaekIm/9d8zYxS15NWSioYYzAZeUQo/9Z815NW049TSCYWWy0Ybz8l/9N7049T4JhYSScWTioX/86T/9B54JhY//OfoG5AYjggZTki/86U//Of/790/8Bv67eC///M6rOA/790/61i/9d8////////w5Fm/61i/6xh/9d8////////oHJP/6xh/65i/9d8////////pndS/65i/65i/9d9////////xpRo/65i/86A/9l+x5tv/9ic9ryF/86A//+1/+KCWDUkWTkq/9uc//+1///Y//KNazslZDMg/+Kh///Y///l//+XdT0kczgh/+Ki///l///o//+deTwhejof/+Ki///o///m//+dfkAjfTsf/+Ki///m///g//+WeT8kdzke/+Oj///g///O/9h9bzsibDYd/+Sk///O//OfrnhFYjggZTki/92e//OfHhYQJRwVJR0XIxsXFxIQBQIBAwEBAgEAAgEAAgEAAwEBAgEBAwEBAwEBAwEBAwIBAwIBBAIBJh8XOi8jPjMmLSUcKyMbOS8kNSsgLCQcGRUQAwMCKh8XNyofOi0jNiskKiEcEg8NAwIBAwEBAwEBAwEBAwIBAwIBBAIBBAIBBAIBBAIBBAIBBAIBLyYdU0MzXk07T0IyPTMnUUQ0UUQzRTosLycfGRUQMyYcRjUnSjosRDYsNSojGxUSAgEBAwEBAwEBAwEBAwEBAwIBAwIBAwIBAwIBAwIBAwIBBAIBNSwhYlE+dGBKZlVCS0AyXlA+X1E+T0Q0Ni8lHRoVKB4WQjIlSjosRDYrNisjHRYSAgEAAgEAAgEBAgEAAgEAAgEBAgEBAgEBAwEBAwEBAgEBAwEBKCEZV0k4bVxHZ1hERz0wU0k5WU08RT0wMi0kHRoVFgoFKB0VNSkfMScfKiEbGhQQAQAAAQEAAQAAAQAAAQAAAQEAAQEAAgEAAgEAAgEAAgEAAgEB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TnZkpf//tP/6fWhPV0w1O0AsPUEsU3Vipv//uf/6iHFUXVA4PUEsPkEtVHZipf/9vv/3lHlZYVM6PkEtP0ItVHdjqP/8wv/ymXtaZFU7P0ItQEItVXxoq//4xf/tnH1cZFU7QEItQUMuU3pmqP/0xf/mmHpaYlQ6QUMuQUMtVHhmqf/ww/rglHZWXlE4QUMtQEEtVn9tq//swPTbk3RSV0s0QEEtPkAsVoVzrv/qvO/WgWdLT0UwPkAsPD8rWol3sP/ot+nRblpDRz8rPD8rOj4qXIt5s//pteXOYVA8PjknOj4qOT0qXIx6tP/qtOLLVUg2NzMjOT0qODwpXI58t//pseDIT0AvMS8gODwpNzooXpB/uf/prtzFRjkpLy4fNzooNjknYpeFtf/sqdfBRTclLy0eNjknNTgnX5uJtP/0pNO+STklLy0eNTgnNTgnR4Z1n/zkn9G9SDgmMC4eNTgnNTgnJEtBWpOFm9K+QzYlLy0fNTgnTFxOS1tNS1xPS19STF1PTFpNTFtNS1tNOlVLN1FIOlNKOlVLPVdMPldMN1NJNlFHMz0rSm9fk+zZjdbFKWNWH0lAMz0rND4rSmlalO/cjdnJSKSPN35tND4rNT8sT2dVlvDdkeHQVJ+KPoRyNT8sNkAtU2tWn/TdmOvaXJB8P3hlNkAtN0IuWGpRo+bKkN3LYY58QW1bN0IuOEMvWGdNosunhcWrco51RGdUOEMvOUQwWW1UpezPyP//lK2CS2VROUQwOkUwXHNaqfnf2f//r9abU2tVOkUwPEYxYXhcoOzRwv//tuOsVmtVPEYxPUYxYHNYpNq2jt3IuvvaWmhRPUYxPUYxW2lNue3Bx///t/7lX2ZOPUYxPkYwXGtPtOq8y///tPHYZGdOPkYwPkUwXnJXot++lNnCs9y5YWVNPkUwPUUwXXRaoO/Xyv//stulX2ZNPUUwPUUvWnJZovXe2///ue62XWxUPUUvPUQvUmpVp/ngxf/xrdmkVWJMPUQvPEMuU2xWq/HSfqmSi6N9TWFNPEMuOkEtUmlSqNKolsWqeJR8R2dUOkEtOT8rUWxXrOLCsu/WapJ+Qm9cOT8rOD0qVnRgrPPbre3WXpJ+PnViOD0qNjsoWXtpqvbfp+LNWqSOPYFvNjsoNjkoW39tqPTepdvGUKSNN31tNjkoNTknX4BupvDbptjDLmJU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kWBJoWtRom9SqXJUlmlNgFxDaks2NigdUDIoXz8zek8+lmFKn2pQqXJUuYRcrYFbonxWjW9OhWdIaFQ8VkQxPjIlMyggMScfNSoiNyskRTQqXkI0dlE+jWNJnW5RrXxZuYRcsH5bsoBboXlVkG9Ne2BDZE85Tj8uQDcqMScfLyUdMygiPi0kXD0xbEk5g1lElmZNq3VWtX5bsH5bsH5bsoBboXlVkG9Ne2BDZE85Tj8uQDcqMScfLyUdMygiPi0kXD0xbEk5g1lElmZNq3VWtX5bsH5bq3hXpXVVmW5QjGZJfFtBZ0w4VD4uQzElQCwiRy8lWTUrXTsvbUc4gFNBjl5JompQpnFUrHVXrXhXqXZWpHNTmGxPjGVJfFpAZUs2UTwsQzEkPCogQSsjWTYrYT0wb0g4gFNBjV1InmhPpG9Tq3NVqnZWnmxPnm1PlWhMi2FHelY+X0cxSjgnQTAhNCUbNSQcWDcrakEzdUo6gFNAiltFlmNKnWpOpG1Qn2xPwZdkxppmx5xnyZ1ox5xny55pzJ5py55pxptny55py55pxJll0aJr1KVt1qZuxppmx5tmw5hlv5Vjs4tcsIlbtI1eupFgvZNix5pmyJpmyZxnu5JhwJVjxppmwZZjz6Bq0KFr1KVtw5hlvJJhvpRit45esYpbpoJWrYdatIxeupBgxZllxphlyZtnt49fu5FgxJhlwJVjzqBpzqBq06NsxJhlto5evZNhtY1dpH9Uo31SpoBVroZZsIhasIdauY9etotcxphlwJVjz59pzJ1oz59pzZ5ox5llsYhaqoRXq4RWpH9UpH9Uo31SpoBVroZZsIhasIdauY9etotcxphlwJVjz59pzJ1oz59pzZ5ox5llsYhaqoRXq4RWpH9U///////////8///W///s////////////////////////////////////////////////////////z6N3jW1LgmNDfV4/eVg7aE00YUcwa1A2oH5b2Kt9z6N398SNuY5hnXZO//a3/+6xgGA+fl8+i2lFx5tu/9OZ98SN98SNuY5hnXZO//a3/+6xgGA+fl8+i2lFx5tu/9OZ98SNz55pwJJhvpBfvpBewpNfroRWuIxb///+/+yp0Z9pz55pz55pwJJhvpBfvpBewpNfroRWuIxb///+/+yp0Z9pz55p36xyzp9qy51ozp5o1aNq4Ktv6rJ04Ktv4Kxw06Jr36xy36xyzp9qy51ozp5o1aNq4Ktv6rJ04Ktv4Kxw06Jr36xyyZxoyp1ozp9px5pl0aFp16Zs3alu5K9y1aRsz6BpyZxoyZxoyp1ozp9px5pl0aFp16Zs3alu5K9y1aRsz6BpyZxotItcsolatYtcuY9etoxcuo9evZFfvZJguo9etYxctItctItcsolatYtcuY9etoxcuo9evZFfvZJguo9etYxctItcpX5So31RpoBTp4BTp4BTqYFUqYFUqYJVp4BTpH5SpX5SKSAWKyUcHBQPHRQONygcKSAWX0o0Rz4vLSEZLyAYW0MvX0o05bF157N18Lp5+L999Lt65K9y36xw4q5x7LZ35bF047Bz4K1x6LN18rt68bp57LV14Kxv5bBy6bN16bR14a5y3Kpw1qRrQTUmNzAkKigfHxkTGhQQJRoUNScdQzIjSzgm1qRrnXlSbllAXVE9R0M0NCohLCMaPywiWUIxcVQ7fl9BnXlSf2BBb1c9Wkk1SDoqMiccKyEZSy8jW0IwbVI5d1o/f2BBeFw/bFU8Wkk1SjsqMCUbLSMbSS8jXEMwb1M6dlo/eFw/pYBYlndUjHJSfm1SdmVMYFM+R0M0TkAuNiofMycfNCggSTQoW0MyclQ9hWRHmHFPpHtUqYFYpYBYl3VRlHVSjnNSeWVKZltGU0o5UEAuOjAlMSYcMyYdNCggTDcpWUEwdFU8hmJFkm1MmXRQnHdSl3VRl3VRlHVSjnNSeWVKZltGU0o5UEAuOjAlMSYcMyYdNCggTDcpWUEwdFU8hmJFkm1MmXRQnHdSl3VRgmRFgGNFemBDbFc+XEs3TUAvPzQnMigdKyUcLCIaMyYeQjElUz4tZ0s1dFY8fl5BgmJEh2ZGg2RFgGJEfWFDdl1Ba1U8Wko1TT8uQDQmNSkeKyQbKyEaMyUdQjElUz0tZko0clQ7fF1AgGFDhGRFgWNEdlk9c1g9bVQ6ZU83V0UxSzwqQTMkOisdLSMZKyAYMyUcQTAjUTsrYkgybVA3eFg8e1w+fF0/d1o936tv3qtv3apv5K9y469y57J057Fz4Kxw5bBy465x5bBy26ht3qpv465x26lu5bBz36xw3qtv3qtvz59n0KBn06Jp3Kht5K9y57Jz57By2KZs3alu3alu4q1w16Vr2KZs3qpv1KNq3apu2KZs16Vr0aBnzZ1ly5tk0aBo2KVr5rBy57Fz57By1qNq2ads26hs4axw1qRq1qVr3Klu0qJp2qdt1aRq1KNpzp5m/9qa/9mZ/9WW/+Cd/+Sg/+ii/++n/+aj//Kr//Wt//iv//St//Cq//Cq/+ak/+Og/9ma/9mZ/9qa/9qa/9mZ/9WW/+Cd/+Sg/+ii/++n/+aj//Kr//Wt//iv//St//Cq//Cq/+ak/+Og/9ma/9mZ/9qa///////////////////////////////////////////////////////////r///m///j////////iWxJi21LimxKe2FEd15BeVo7elw9dVg8iWdFfl9BiWxJpH5Vq4VarIhdkXJPiGhFjGhDjmxGo3tRn3hQo3tRpH5VpH5Vq4VarIhdkXJPiGhFjGhDjmxGo3tRn3hQo3tRpH5V5a9z5bF16LFz///////EzZpi1qFn2qVq1KFp26Zt5a9z5a9z5bF16LFz///////EzZpi1qFn2qVq1KFp26Zt5a9z+r98/MB897t4/9CF/8qB/8Z+/8iA/L978rl39Lp5+r98+r98/MB897t4/9CF/8qB/8Z+/8iA/L978rl39Lp5+r989bt5+r56/8J9/8V9/8F7+Lx4+b159rt48Ld28bl39bt59bt5+r56/8J9/8V9/8F7+Lx4+b159rt48Ld28bl39bt5zp1kzpxk1aFm1qJn2KNn2aRo16Jn06BmzZtjzpxkzp1kzp1kzpxk1aFm1qJn2KNn2aRo16Jn06BmzZtjzpxkzp1kuYtYuoxZuYtXvo9avI5avY5ZuoxYu41Zu41Zt4pXuYtYJiIZFxsYFhEMHBQONCcbJiIZRD0vISgjIhkRLiEYVkEtRD0v1Khv1ahw0aZuy6FrwptoupdmvZlnwpxpyKFszKJs0KVu1ahw1KdvyqBqx59qupZkvppnuJVkvplnxZ5qyaBr06dvvplnKTkzJTUwKikhIxsUHhkUIRkTMiYbPi8hPTIlvplnf3xiRWBWP1pRRkU3Oy4hMyshNyshVUAtaVA4aFU/f3xiTkEtNzInKiQcKigfKyQaKSEaNSkfTDsrWkQwWEMvTkEtSjwqNzImKSQbKigfLCQbJyAZNiofTDsqWEMwVkMuSjwqb3lmXYJ0Woh5ZYd3V3BjVllKVUYyTUAuRzkqPS8kOSsgRTMmWUQycVc+hWVGjGtLj3BOhnRXb3lmZ2xZU25iR29mR2ddQ1dOSUQ2RzcnSDkoPzEkOTEmNikeQDElVkEvbVM7e15ChGZHiGhHd2RJZ2xZZ2xZU25iR29mR2ddQ1dOSUQ2RzcnSDkoPzEkOTEmNikeQDElVkEvbVM7e15ChGZHiGhHd2RJZ2xZVUUxRUAxODowLzIqLCkhLCcdLyshLygeLycdKyMaLiQcPC4iSjkpVkIvXkgzYkw1YUs1W0k0WEYyVEQwRT0vODctLzAnKyggKiUcLSkgLSYdLSUcKSIaLiQbOy4hSDgoVEAuXEYxX0kzXkkzWUYyV0UwTzwpQjcnNjAjLiofKSQbJiAYKCMbKCEZJyEZJyAYLiQbOiwgRDQlTTopUz8sVkEtVkItU0AsUT0qwJhlwppnxp5pzqNtzaJrx59qv5lmwJlmvJhmx59ry6JswJlnw5tnwZtovZdlupRiw5tnuJJhvZZk0aVtwppmw5pmzqNszaFryJ5pv5hlu5VjtZRlwZ1sw55rvZdlv5hmuplpupZmuZJhxJtnwZll0aVt1KduwpllwpllzqJrzaFryJ5pv5hluZNispJlv51tv5tqvpdlvpdluJhquZZmuZJhxJtnxZxn1adur4tcu5Jgu5JgvpRitY5evZVjwphlw55swaV3v62CuKd/s5hsw7GGu6yCtZpvs5NlxJtmsotcr4tcr4tcu5Jgu5JgvpRitY5evZVjwphlw55swaV3v62CuKd/s5hsw7GGu6yCtZpvs5NlxJtmsotcr4tc///////////////////////////////////////4///I///D///b////////////////////////a2tYcXhkfHZfbmhTkHlbvptzw551n4Bfbl5HdW1Va2tYtaB5/9+rlY1wmYZkg2hKfmJCfmJBh2hFjG9MloNhtaB5taB5/9+rlY1wmYZkg2hKfmJCfmJBh2hFjG9MloNhtaB5///Z////9dijy6p6tpFhqoZZoIFXoYFXxJpm2rF7///Z///Z////9dijy6p6tpFhqoZZoIFXoYFXxJpm2rF7///Z7cKH8smO4buD6bh8zqNrsI9gvZpny6Vv2Kxz3rB27cKH7cKH8smO4buD6bh8zqNrsI9gvZpny6Vv2Kxz3rB27cKH2q104rV626921qhwyaBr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nXdRn3lSonpRoXlRoHhQmHFLmnJLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmWxArXpIr3xKuYNOtH9MtYBMmWxA/9N7/7Vq/7Zr/8Ny/7Rp/7Vp/9N7/8R0/8R1/8R1/8R1/8N0/8N0/8N0/8N0/8N0/8N0/8N0/8N0/8N0/8J0STQjr4xl///z///////////9zqZ4VUAtWDwmYj8jZ0EjZkEkXz4kVDkjSTQjSjQi3bGA/////////////////9WZVkQxXkAoa0UmcUgnb0cnZ0MmWTskSjQi//Gf8qli+K1k86li+K1k96xk86li7aZg/+qa//mm//6r//+t//+r//ak//Gf/7dw8ahi961l9qxk+7Bm+rBn9Ktk76hi/8J5/8h//8iA/8qB/8h//8Z9/7dw05RXQCkYQi4e3rB+/8h205RX1pVXRCwaPSwe///R/8Z11pVX15ZYRSwZRzUm/////8h215ZY3JpaRSwYa1U//////8h23Jpa2ZhYRSsYa1ZA/////8h22ZhY1pZXQikWTz0t/////8l31pZX0pNWQCcVTTsr///Y/8l30pNWzpBVPSYVTDgn98WN/8p3zpBV0ZNXPiYVTzQfZ0kv/8t30ZNXzpFWQCgXVDUeaUYq/8x4zpFWzpBWPygYWDgfakYp/8x4zpBWy49VQCkZVzgfbUkr/8x4y49VzJBVRSwaUzYgZ0cr/8x4zJBVzZBVRy4bSjIfX0Mr/8t4zZBV05RXQSoZQi4e3rB+/8p305RX//mnlWk+UTklSzQi67qE//mn/7hx/7ht/suSp4Re6biC/7hx7aVf/9B6////////4rJ97aVf8qhg/855////////06V08qhg8Kdg/896////////yZ1u8Kdg8Kdh/855////////1KZ18Kdh56Fd/8x44LOA//+75LN+56Fd/713/855YEcwa1U96LeC/713//qo/9p/Y0MqX0Eo57aB//qo//+4/+KDcEkqbkcn5rWB//+4//++/+iHc0sqdEop4rN///++///B/+uJckoqc0op4LF+///B//+//+iHa0cpa0Yo4bJ///+///+2/8t2Xj8mWz0l5bWA//+2//mnpXRDUTklSzQi6biD//mnEhYdEhcdEhYdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdExcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdEhcdExcdgmJDfFw+ZUkwVjkiVzslUzklVzwnXUAoaEkubEsve1o7g2NEgmJDgmJEg2FBZEgvVzojVjokVDolWD0oXkIqaUkub00wfVw9gmJDgmJEnnhQoHlSn3hRn3hRm3VPl3NOl3JNnnhRq4FWrIJXqYBWpX1Un3hRo3pRo3pRn3dPnnZPnXVPmXFLmnJMnXVNp3xTpnxSpXtSpHpRpHpRAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArn9Rt4NQtH9Mt4FNs39MvohTrn9R/9F7/7Zs/7hs/8Rz/bJo/7Zr/9F7/8J0/8N0/8J0/8Fz/8Fz/8J0/8J0/8J0/8J0/8J0/8J0/8J0/8J0/8J0f2JE/86T///////////////jjXBRTzknWDwmXT0kXz0hYT4idlM1fV0/f2JEi2lH///A////////////////tpFpUjonXkAnZkMnaUQlakQlelY2gWBAi2lH/86E7qZg9Kpj9qxk9Kpi86pj8ahi7KVg//ak//+t//+w//+v//+s/9KH/86E/LNs76di8alj+K5m9qxl86tk9axl76hi/8V9/8qB/8uC/8qC/8mA/7ly/LNs0JJWRSwbcVY8/+6q/8Z10JJW0pNWRSwabFQ8///p/8V10pNW1ZVXQyoYY045/////8Z11ZVX1ZVXQysYVkIx/////8l21ZVX2plZQikXTTst/////8h22plZ1JRXQyoXTTor/////8Z11JRX1JRXPycWSzcm///M/8Z11JRX0ZNXPycXSTQj2Kt6/8d20ZNXyY5UQyoZTDQhYkYt/8l2yY5UxYpSQioZTzQfZUUr/8p3xYpSyY1UPSYXUDMdaUcq/815yY1Ux4xTPicYVDYfb0st/815x4xTyo1UQSoaZEUsfVo6/8t4yo1Uyo5URi0bak40hWND/8h2yo5U0JJWRS0bcVY8/+6q/8d20JJW/9uPlWk+gWJCeV1A4LF9/9uP969p/7ds/+yp///TyJxu969p66Ne/8x5////////q4Vc66Ne7aVf/855////////mXVR7aVf6qJd/815////////nHdS6qJd76dg/8x5////////wJZp76dg/7dy/815j3BQ37OB5LSA/7dy//+2/9J8VTwnYUgx9sOL//+2///W/+SHZEQrZUQp+8iO///W///i//WTbEgrakYo/cmP///i///l//yYckorcEgo+seO///l///k//mWaUQlcEkp+MWM///k///b/+mJe1Y2h14598SL///b///G/8JxhGFBhWE/8b+I///G/9uPmWw/gWJCeV1A67qE/9uPEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhYdEhcdEhcdEhcdEhYdEhYdEhcdEhYdEhYdEhYdEhcdEhcdEhYdSjMgSjIfUDYhWTwlaUsxgGBCjmtJiWdHgV8/aUgsXkEoTjYiSjMgSTMgSDAdUDYhVzska04zgF9BlG9Li2lIiWRCakotYEIpTzciSTMgjGxJkW9LlnNOmXVPnXhSn3lSo3xUqIFYq4NZqoJYoXxUlHJNjGxKlXBLlnFMlnFMl3JMmHJNpn1Tp35UqX9Vp35VpX1UoXpSlXBLmHFLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmWxAs31KvodS05hexYxWvIROmWxA/9x+/71t/79v/9B5/75u/8Bu/9x+/8h2/8d1/8V0/8Z1/8V1/8V1/8d2/8Z1/8Z1/8V1/8Z1/8V1/8Z1/8Z1PSwd6ryI///8///////////kx55xhWZIg2FCdlQ2Yj8jXzwgVzgfTDQgPSwdPy8f//Wx////////////////+seNh2dIh2RDfVg4a0UmZ0EjXjwiTzciPy8f/+CP/rBl/7Bl/7Rn/7Nm/7Nm/7Jm+69l//Wh///A///E///F///B//+p/+CP/7Rs/7Nn/7Jn/7Jm/7Ro/7Vo/bBm+q5l/8d8/9uM/9mM/9yO/9eK/8yA/7Rs15ZXRS0bOCYY9MSM/85515ZX2pdYQioYMiQa///X/8x32pdY25hYQSgXMiUb/////8x325hY3ZlYQSgWUUAv/////8143ZlY2pdXQSgWVUIw/////8142pdX4Z1bQyoXZk86/////8954Z1b2JZXQCgWcllA///O/8142JZX0ZFUQioYdFk+5bWB/8x30ZFU0ZFVQSkXg189i2xK/8950ZFVzI5TPSYWY0Ush2I+/9B5zI5T0JFWPygYVDYeb0wu/9J60JFWy41TQisaUzUeZ0Uo/9J7y41TzY9URCwbTTEbYUMo/9N7zY9U0JBURi0bRC0aWD8o/9J70JBU15ZXRi4bOCYY9MSM/9B615ZX//+vmWs+TDYhTjwo9sOK//+v/8V5/7xu//Ww/9ib57aB/8V59alg/9Z9////////yJxu9alg9qlg/9Z8////////pH5X9qlg96th/9V8////////k3BM96th+Kth/9R8////////r4hf+Kth/LBn/9R7sYph//+42qt5/LBn/9+R/9d9imhHkm9L772G/9+R///F/+aFhmNCgV8/9cOL///F///X//WOf1k5fFc2+MWM///X///e//6VcUsrcEgp98WM///e///e//+XaUQla0Um+MWN///e///Z//yTYUAkY0Ak+caN///Z///N/9d9VDghUzgh+caN///N//+vrHlGTDYhTjwo+saN//+vmX9czqNxyaFxp4BEkHNOxJhfEAwIEA0JDAwJHhMLFA4JFxMMZ1I7Yk04eWBFeWBFJi4oKjUtLDUtMEA4DAgFDQkFCQYEEQ0IEAsHEQwHIBIJIhMKIRIKJBQKJBQKJhQKbFI4Y005nG45blI3UkEvSDkpalM7YUw2eWpPdGlRhH5kiGtCExALDw4KHBcPGhUOfmM3o4BNRTUeX0sqOy4gJh0TJhsSKiAVdFs/hGhKNCgcTz4rLTQsQVBFGxoUJCgic1c5XUQqjmk9g2VETjspel9CfX1lU1NCdWJBHhgPGxUOHhgPaE42VkAtaE42WkQvEAwIEgwIEQ0IEQ0INCYaNiYbMiQaNyYbGhEJFg4IHBIKFw8JQC8iQzEkQC8iIxoTIhoTIxoTQzkrQzgrRTosDgsIDQsIDQsIi25PkXNSh2hJim1NmnlVn3xXknJQj3FQj3JSj3JShWpMi25OhWpLimxMe2JGgGVHcFlAbVc+a1U9aVQ9YEw2alE3WUczWkczRjgoRDYnRDYnRDYnMSYbOSobLyYbMCYbJB0VIx0UJR8XJR8XKCUdJyQcKikhKikhMjMoLS4kMjYtNjovMjcuLzMrOkM5N0A3ND00MjgvOkxCO0g+NEE4MjszO05FOk9GNEI5NT00O1BHOU9GMj82MD01Ok1ENkg/moNdi2k+imlBi2lBjGtDjnBJknNNj3JLkHRNk35ZmIVhnpBsopNuqJdxqpp0q5t0qJlzrp11RygceW5V7dCb3bWEblhDX0o2ZE03RygcKhUOTlxMo6WCqpVybFdCbVY+dl1CKhUOEwkFLVBFdI93joNobVhCdl1DfGNHEwkFDgcELE9Ea4lyiX9laFVCdV1DeGBGDgcEDgcEJ1BFZYRuhXthZVVCbVc/Y1A5DgcEDwcFJE9EWH5qgHdfZFZEYE04NisfDwcFDwcFJE5DTnhmfXVdY1lHUUAvGBMODwcFDwcFJEtBS3Nhe3VfZWBNQTUoFBAMDwcFDwgFJ0o/R29deXVeaGVTOjQpEQ0KDwgFDwgGKUxARW9cfXlhbGxZPj80EQ0JDwgGEAkGJU1CQW9diIFmc3ViSE9DEg4KEAkGEAkGJE1CQG5ciIFneX5qU1xOFBALEAkGEQkHJk5CQnBdioVrgYlzVmRWGBUPEQkHEQoHJk9DSnRgj4pvhpB6V2lcHRwVEQoHEwoHKU5CXHxll45yi5N9VmpdGhkTEwoHHg0ILUtAc4VqopJyiI13UWFUGhYPHg0IKg4IM0k+h4prrJRwgn9oSVNGGRMLKg4IbU81bU40cVE2c1M4cFI3a040aEsyZ0oya0wzMh0SMx0SNB4SMx4SMh4SMR0SMR0RMR0RMh0SPRILp3VT/+aj/9qbe2FGk2MscUUbPRILKA0IdUs4zp53wqB3eWBFjGIpakcbKA0IFAgFVjEplnJcl4Jmdl9FhmEpYUUbFAgFDwcEUy4ojmtYloBkcV1FhGEqX0YbDwcEDwcFUSokjGlWkHtgcF1GhWIsX0UbDwcFDwcFUCYgiWFPindecWBJg2ItW0MaDwcFDwcFUSMdgFRGiHZecmRMgmEuXEMaDwcFDwgFUiIbeUxAhnZedGhQgmIwXEMaDwgFDwgFUyIcdkY5hXVdd25Whmg3WkIaDwgFDwgGUyIcdj0xinlgeXNdiW9BWkIaDwgGEAkGUyIcdTktjnxigX1ljXdMW0MaEAkGEAkGUyQddzksjn1jiYZtkX9WWUEaEAkGEQkHVSghdz0wkH5kjY1zlYdeWUIbEQkHEQkHVSUeg0o4lIFmkJB2lIhhWEIdEQkHEwoHVyQdkFZBmoRokpJ4l4piW0UgEwoHIAsHWCQdnGJIpoprkI50mIVbXkYiIAsHLw4JVSEaqnFRuJRviYFnjXZOWTwcLw4JnHROmXBMoXdRp3xUpHpTmnNOk2xJkmtJlm5LOCEUOSEUOSEUOSEVOCEUOCAUNyAUOCAUOSAUPhILd1lA//+9///Hp4dhRnVdQFJDPhILJw0HWkU017GC57yJhnBUQHRhNFNHJw0HEwgFUT4wh3lfl4VocWROOm9gKE9GEwgFDwcFVD4uhHVckoJmb2RPO2tdJFBHDwcFDwgFUz0sf25Wjn5jb2VQQGxeI09GDwgFDwgFVD0qfWpSjX9jb2hTRHBhI0xEDwgFDwgFWD0qeWdPin1icmxXSXFjI01FDwgFDwgFWD0qdWBJiXtid3NdUHNkI0tEDwgFDwgFVj4qdVtCjX1jeHdiUndnI0xFDwgFDwgGWT4rdVY9i3pgfH1nWHxsJE9HDwgGEAkGWj4qdlQ6jHlfgYNsXoFwJE5GEAkGEAkGXT8sd1Q6jXpghIhxZ4l4JE1GEAkGEAkGWT8rclQ6kX5iiI11Z5B+JVBIEAkGEQkHVT0rcVU8l4JmkJZ8Z5OAJU9HEQkHEwkGWD0reFk/nIVoj5R7ZpOBJ05GEwkGIAsGYkQwkW9Oq5Bujo92YIp4LUxDIAsGMg8JeVc8uo9jwJ1zlIxuWXxrNEg/Mg8J9Ll+5q53+L2A/8uK/8uK9ryA46123ady4at0PiUYPiUYPyYYPyYYPiYYPiUXPSQXPiQXPiUXsZVzr49ro5Byo4hpOCkcQDEhLRUOLx0TgS4iORQPhDEmVB4XSTErek9FLyEcbUpAaUw+ZEY4a00/aUg7k25Lg2NEs4NZrH1V/9yd///S7cCM//+90aJvqYNa2KdyuI9hlTUmTBwUoDkpijMmdEM5f0k+QCUfekU7q4ZitIdjfWJFfGBGr4ZbsYhdl29L/9mU/86S//2x8LuD/+qlu5FjsIhduY9is4tfnDcnTxwUqDsqjjMldTAkgTgrQBoTeDEknXNQpnlZVkAsa043o3tUvZFjj2dG+76C/ceM/+Wh/cuR/9uaon1Wq4RamnhSpoFYnjkpUh8WqDwrlTkqeUM6gzwyQiUgfUQ6mndZjGVORTYoYks4nXVQtYpej2FC36Rw/9+g/9uc/+Oj/9ucimtJmndSgWREknFNmDcoTh0WpjsrjTYpe0tAh1JFQygif0xAdl1JfFdFNCohTjwvp31VroVbjmJD0plo/9ud/8uR/96g/86UdFo+hGZGbVQ6fGBCmjcoUB0VozoqkTUodVBFiFVJQSolf05DYk5AeFRDKiIcQzQqrIJYp39XoXJOzJZn/cyU6rqG/c6V7sCLYkw0blU6XEgxaFA3mTcoUB0WnzkpkDYof05CiVJGRCokgE1CX00/b1NEKSIcQDMqrYJZn3lTv41hypVm3bWG0ql83beI0ap9U0AsW0cwTz0qV0MulTUnTRwUnTgpijIle1BFiVpOQyolflBFcldFgVlFMSYeTjotp31VlXFNxpJkw49hUkAvUD0sRzYmOCkcNycbOzAjSzspQzUoQjUoPzMnPC8lPC8lSzwuU0IyUkAvUkAvUD4tRjUlOSodNygbOy4hRDUmRTYoQzUoPzUpPC8kPTAlSzwuU0M0UkAvel1Aclg+aFQ+aFU/aVQ+Z1M9ZVE7VkY0W0k3ZlE7Xk05V0c2VEU0VkY0blU8Y044ZE86ZlQ+aFQ+ZFA7YU45V0YzVEQzX0w4ZVE7W0o4WEg2U0Q0Wkg1WUc0V0U0Wkc0WkYzUD8tVEIvSDorTD4uUUIxUkMyTD8xW0o3UEIzUkMzWEY1V0U0U0IyUkEwSTgpPjAiOSwfQzUnSDorUEEwVEMxRjksQTUpSTsuTj8wU0MzU0IyU0IyUkEwSTgpPjAiOSwfQzUnSDorUEEwVEMxRjksQTUpSTsuTj8wU0MzU0IyJhYNJRMLIRAJHw4IHQ0HHA4HHQ8IHg8JHg8HHxELIBEIJBQMJRcOJxcOJhYNJRMJJhMJJhIJJhIJJRIJJhMJJRMJJRMJJxQJJxQJJxQJJxQJJxQJJhMJJhMJJxMJJxMJJhMJJxMJJhMJJhMJJhMJJxQJJxQJKBQJKBQJKBQJJxQJJxQJJxQJAwEBKhUKKxUKKhQJKhQJKhQKKhQKKhQKKhQKKRUKKRUKKRUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKxUKKhQKKhQJKhQKKxQKKhQKKhQKKRQKKRUKKRQKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKhUKKRUKKhUKKhUKKhUKKhUKKhUKRTAiSDIiPSkdNiAWMRkRLRUNKhILKBIKJxMKJhMKJxQLKRYNLRwSMiEWNyUZNiQZNiQYNCIYMyEXNCMYNyUbOSgdPCoePy0gRDEjRDEjQzAiRzEjQi0gOiUaNB4ULxgPLBQMKRIKJxIKJhMKJhMKJxULKhgPLx4TNCIXNiQZNiQYNSMYNSIYNCIXNSMZOCYcOigdPSsfQS4hRTIkRDEjRjAjXko4XEg2XUc1WEIxVD4tUDopTDYmSzcnSzgoTDsqTTwrTz4tUkAvUUAwTz8vTD0uSzstSTosRjcrRDYqRDQoTTwuUEAxVkY2W0k3Xks4X0s4XUk3XUg1W0UzVkEvVT4sTzgoTDYmSzgnSzkoTzwrTj0sUkAuUkEwUEEwTj4uTD0uSjstRzksRTcqQzQoRjYpTTwuUkIzWEc2XEo4YEw5Xko4o4RhnoBgn4FgqYZhoIFfnH5dnn9dnH1cnH5dnH5dnX9enH9em39emX1em39emHxdkXhaj3ZZkHdZjXRYjXRYj3ZZkXdak3lcmHxenYBgo4RhnYBgnoBgooJgpINgnX9enX5dnH5dnH1cnH5dnH9enX9enYBfmn5em39en4Ffl3tckHdaj3ZZjXRYjHNYjnVZlHlbknhblXpcm35foYNhnoBgv5x1wp93xKF4xKF4xKB4xKB4xaF4xaF4xqJ5zaZ6xqF4w6B3w6B3wp93wp93wZ93wp93yqR4w593wJ52v512wp93xqF3wJ12v512wJ12v5x1xqJ5xqN6x6N6x6N6x6N6x6N6x6N6x6N6yaR6yaR6x6N5xqN5xqJ5xqJ5xqJ5xqJ5yKN6yKN6xqJ5xaJ5xaJ5x6N5xqJ5xaJ5xaJ5xaJ5yKR7AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAX0g1X0YzXkQvWD8rYUgyVkEvTDgpSTcqTzosXEY1X0g1Xkg1X0czW0MvWUAsXUYyVUEvSzgqSTksTTosW0Y1Xkg10auA062B1q+C0q2C0qyC0q2C0ayB0qyB16+C1K2B0KuA0qyB1K6C062C0ayB062C0q2C0ayB1K2B2LCC0ayB0qyBfF1AZk02WkMvUDknXkUwZEozZ0w0a082cVQ6d1o/fF1AQzUlSDcnQzQlPi8hRDQlRzYmSTgmSzknTjspUD4sQzUlvJt0uJhytpZxtZVwro9ssJFtv511wp93x6N5yaV6wJ52vp12vZx1vZx1u5p0uplzvZx1wJ53wZ93w6B4wZ93wJ53Sz0vQTYoMigdKh4ULCEXQjMlTj4tU0IxTj8wRDksRDUoQzouTT4wVUc1Sz0vTD4vQTUoMygdMSMXLSEXQjQmTj4tU0IxTj8wRDgrQDInRDgsTT4wU0QzTD4vTT8wU0QzVkY1VEUzVUU0VUY1Vkc2WUg2WUk3XEs5Wko4W0o4XEs4UkMzSz0vUEExVUU0Vkc1VEQzVEU0VEc2VEU0VkY1WEg3Wko4Wko4W0o4VkY1SjwuTD4vUkIxSDssRDQnRTYnSjsrVkMxV0c0WEg2Vkc2U0Q1UUM0T0EzUEI0U0Q1UkIxT0ExRjkrOi4jNCccPzEkZEsyUkIxWEc1V0g2T0EySjwvSDsvUEIzUkQ0T0ExT0ExRjkrOi4jNCccPzEkZEsyUkIxWEc1V0g2T0EySjwvSDsvUEIzUkQ0T0ExIhILIBEKIA4JIAwHHAkFHQsGIQ0HHg4HHg8HHxAIHxAHIBEIIRILIRIKIhILIhEIIhAIIhAIIg8IIg8HIhAIIxEIJBEIJBIIJRMJJhMJJRMJJRMJJBIJIxEIJBEIIxAIIxAIIw8IIxAIJBEIJREIJRIIJRIJJhMJJhMJJhMJJRMJJBIIJBIIAAAAJhMJJhIJJxIJJxIJJhEIJxEIJxEIJxEIJhEIJhEIJhIJJxIJKBMJKBQJKBQJKBQJKRQJKBQJKBQJKBQJKRUJKRQJJxQJJxQJJxMJJxMJJxMJJhIJJhIJJxIJJhEIJxEIJxEIJxEIJxEIJhEIJhIIJhIJJxMJKBQJKBQJKBQJKBQJKRQJKBQJKBQJKBQJKRUJKBQJJxQJJxMJJxMJJxMJQzIjPSwgOScbMyAWLxgRLRILKw4JLA4JLBAKLhYOMx4VOykdPiwfPi4hPCseOykdNyYbNiUaPCodOSgdOykdPiwgQC4iQzAiQjAjQjEjRDIkPzAjOyoeNyUaMh0ULhYPLBAKLA4JLA4JLRILMBgQNiIYPywePiwfPiwgPCoeOSgcNiUbOCYbOSccOSgcPCoePy0gQS8iQjAjQjAjQzEjQTIlW0Y0V0QxTz4uRzYpQSwhOiQaOB4WOiAXQisfUDgoZEkyXkg0YEw4Yk05Yk46YEw5VkQ0Tj4vSzstVEAuTTwuUD8wVEMzWUk4Wkk3W0g2XEc1WUYzU0IxTD4vRTMmPikeOSEYOB4VPCMZRi8iVj0sXUUyXUg1YUw4Y045Yk86W0g2UkIyTDwuTTwtTTstTTwuUkExVkY1Wko4W0o3W0g2W0g1kHZZjnRXj3RWiG5Tg2pQg2lOgmhNf2VLg2hNhGpPim9Tj3NWj3RXkHVYkXZYkXZZj3VZj3ZZjnRYi3JXinJXi3NXjnRYknhbknhakHZZkXdZj3VYjnRXi3FVhWxShGpQiGxPgWdNgGZMgWdNhmxRi3BTjnNWkHVXkHVYk3dZj3VYkXdajXRYjHNXiXFXinJXi3NYkHZZlXpbkXdakHdakHdZsZFtr5Btr5Bst5RusZFtro9srY5rqIpop4lop4pop4pop4poqYtpq4xpqYtoqYtps5NvtJRvsZJur5Btr5BtsZFur5Ftr5JvrY9sro9ssZFtspJvsZJus5Nvs5NvsZJusZJusJFtr5Btr5Btr5Btr5Btr5BtsJFtsJFtr5BtsZJus5RvspNvsZJvsZJuspJvspJvsZNvsZJvsZJusZJuspNvAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWkUzTDgpQisdRi8hWEEuX0k0VUIxWUEvVUExXkk2WkUzYUk0SzgpPigbRi8hWkMwXEYzVUIxUT0tVUExYUs3YUk0wZ94wJ94xKF5xKJ5wZ94w6B5w6B5w6F5xKF5w6B4wp94wJ53xKF5yKR6w6F5wqB4w6B5w6B5waB4wp94wp94wJ53cVU8ZE03UjspVT4sWUMvX0gyZEkwVD0pXkUvaVA5cVU8PTAiRTYmPC0gPjAiQDIjQzQkRTQjPS4gQjIjRzcnPTAit5dxtZZwspNvs5Rvs5Nvs5NvtZVvtZVvs5NvtZVwt5dxtpZwtZVwtZVwtZVwtZVwtZVwtpVwtZVwtZVwtpZwtpZwGxgSJh0UJh0UHRsVFRIPGxgSIxoTPi8hPjAiJB4YIRoUIxoThnBQiHNShnFQhnFRi3VSknpWjXZTj3dUiHJRiHJRhG9Pgm5OhXBQg29Ph3FQinNRkXhUknlVi3RShG9Pgm1NfmpMgWtNRDcnUUAtU0EuRzgnLiUbGhcSGBURHhgTHxkTgWtNXk04c11CiWxMjG5Od15CTT8uLCceKSMdMikgNCogXk04OTAkV0UyalQ8bFY+V0YyPjQnJiIcJiQeLCYfLiggOTAkOTAkVkUxaVM7a1U9VkUyPjQmJiQeJyQeKyUdLScfOTAkRzgqbVY+nHlUxZdnxJlrvpVpqIVemnhTcVpBXUs2QzcoKiQdLyggNSwkPTAlPzInQDQoPjImRzgqRTgqa1U8i25PpIJdso1ksYxjr4heim1Oa1U9WEo3QDYpKSQdLisjNSwjNS0lOjEnOzEmOjAlRTgqRTgqa1U8i25PpIJdso1ksYxjr4heim1Oa1U9WEo3QDYpKSQdLisjNSwjNS0lOjEnOzEmOjAlRTgqPTIlUUEvY085cVlAe2FFhmhIc1xBYlA6UEEvTTwpNy8kJSMcJCIcKCUfLSghLSYfLCYeLyceOC0iPDEkTj4tXks2a1Q8dFxBfWJDbVc+XUw3TT4tSDkoNS0iJSIcKSQcJyQeKycgKyUeLCUdLiYdNy0hNiofRDUmTj4sWEUxXko0Y002WEYyTz8tQTQlOi8iLiceJiIaLycdJSIcJSIcJiEbKSIbKyMbMygdgGtMfmhJgmtLgmxMfmhKfGdIfWdIgGpKf2pKhG5NhW5OhG1Ng2xMgWpLg2xMg2xMfmhJgGpLgGpLf2hJe2VHgGlKfWhJe2VHeWNGeWNGfWdJf2hJgWpKgWpKgWpKgWlKfGVHgWpKfmdJe2VHf2hJgGlKf2hJdmFEfGVHe2VHeWNGdmBDdF5Ce2RGfWVHfGVHfWZHfmdIf2dIdmBDfmZHfGVHeGFEfWVHgGlJZlI6bFc+dF1BcFo/clxAZVE5c1xAbVc9c1xAbFU8d19CeWBDc1xAcVo/bFY9Y084dV1Bb1g+ZlI6ZlI6bFc+dF1BcFo/clxAZVE5c1xAbVc9c1xAbFU8d19CeWBDc1xAcVo/bFY9Y084dV1Bb1g+ZlI6v510wJ105r2NwJ10zqh94biJ/+mv///H///Z///l///l///m///p///n///Y///D/+qu3raHv510NyMXNyIWMx0RPCcYRC8eRS8dZ044hWlOjnFUeF5GNyMXQS0eRDAgRTEhSzcl3rWH/+2y47mK/+eu3bSGRS4fQS0eQS0eRDAgRTEhSzcl3rWH/+2y47mK/+eu3bSGRS4fQS0eaFE5aVI6a1Q7c1o+dls/eF5AqYdh8MSRwJtxaFI5aFE5aFE5aVI6a1Q7c1o+dls/eF5AqYdh8MSRwJtxaFI5aFE5dmBGeWNHemNHfmdJiW5Oim9Nn39XjHFPh21Ne2RIdmBGdmBGeWNHemNHfmdJiW5Oim9Nn39XjHFPh21Ne2RIdmBGiHFSh3BRiHBRiHFRk3hWk3hWmXxYlnpXkHZUi3JSiHFSiHFSh3BRiHBRiHFRk3hWk3hWmXxYlnpXkHZUi3JSiHFShG5Pg21Pg21OgmxOh3BRh3BQh3BRh29Ph29QhW9QhG5PhG5Pg21Pg21OgmxOh3BRh3BQh3BRh29Ph29QhW9QhG5PeGRIemZJd2JGeGRIeWRIemZJemVIeWRId2NGeGRHeGRIFBENFhALHxgRIx0VFhQRFBENLCMaIxoTMygcOi0gIhwXLCMaq4perotepoVbo4NZoIFYoYJZpoZcpYVbrIpdroteq4pdsIxfp4ZboYFYo4Nan4BXooNZpYVaqYdbqYdbrIldsIxfqIVaIR4XKyAUHhgRJBwUJB0VIRsVHRcTIxwWKCMbqIVaY1A5ODQoSTUhMygcPDAiPTEkOC4jMScgOzAlRDsuY1A5NS0jMCgeJSIbKiIZMSgeMysgMCohLCcgMSsiPDImNS0jNS4jMSkeJSAZKSIZMSgdMysgMCkgLCcgMSoiODAmNS4jUUIyXko0RTgqOi4iNSgcUzwnRDUmTj0sTT0sTD0tSDosQTUpOi4lPjInQzYrSTotUUIyUkMyUUIyTkAvST0tQDUnNCsgLyUaNioePzIkRzsrSDoqRzkqWEQuPDEmNSwjOjAmQTQpRTgrTD4vTD8wTkAvTkAvST0tQDUnNCsgLyUaNioePzIkRzsrSDoqRzkqWEQuPDEmNSwjOjAmQTQpRTgrTD4vTD8wTkAvNS0jMyshLSYdJiAYJR4XKiIZLiYcMSkeNCsgNCshNywhRjYlOzEkVUErOC4jNS0kQDMmOTAkNi4jNCwiMSogLCUcJR8XJB0WKCEZMCccMCcdMikfMiogNCofQTMjNy4iTjwoNSwhMysiPDElOC4jNS0iLicdKyQbJh8XIRsUIBoUJh8WMycbLSQaKyQbKyQbKiMbMikeJyMdNiwgKSMcLCYeMikgMSkfLyceoYBWnn5VoIBWnn5Vn35Vnn1Uo4JXoH9WoH9Wn39WoIBWn39WoIBWooFXoH9WoH9WnHxTnX1UoH9VmHlSnXxUnXxTmXlSmnlRnXxTnXxUmnpSmnpSnn1UnHxUmntToH9VoH5Vn35VnXxTmnlRnHxTlndQlHVPmnlRmXhQlHROlXVOmXdQmHdQlHROlXVPm3tSmHhRlnZPn3xTn31Unn1UnHpSl3ZPmnlRlHVP/s6W/s2V88SP8cOO67+L6r2J5LiG4LWE4baE3LKD6byJ6b2K88SP8sSP+sqT+8uU/cyV/9CX/s6W/s6W/s2V88SP8cOO67+L6r2J5LiG4LWE4baE3LKD6byJ6b2K88SP8sSP+sqT+8uU/cyV/9CX/s6W///////w///g///T///L///D/+On/96k/+Gm/+Km///C///I///P///b///s///6////////////TzgkPyobPSgZOyUXRS4dMx0SQy0cNSAURS4eRC4dTzgkZUowaU4zZEowVDwnWkEqXEMsX0UtZ00ybFA0qoZgZUowZUowaU4zZEowVDwnWkEqXEMsX0UtZ00ybFA0qoZgZUow///onnlQl3RNkG9Ki2pHiGhGk3FLnnlQzqNy///////o///onnlQl3RNkG9Ki2pHiGhGk3FLnnlQzqNy///////oyp1owpdktY1erYdbrohbqYRYsotdtY5euI9fvpRiyp1oyp1owpdktY1erYdbrohbqYRYsotdtY5euI9fvpRiyp1ovpVkv5Zls41gtpBisItfsYxfuZJjuZJiv5Zlv5ZlvpVkvpVkv5Zls41gtpBisItfsYxfuZJjuZJiv5Zlv5ZlvpVkpoRZpYNZooFXo4JZooBXn35Wo4JZpYNZo4FYo4FYpoRZpoRZpYNZooFXo4JZooBXn35Wo4JZpYNZo4FYo4FYpoRZkHJNj3FNjG9Li25LjG9Lj3FNj3FNjXBMj3JNkXJOkHJNCwoIGhcQDREPEREOHBcQCwoIEwwIFBALERgVGxoVHxgREwwIzKBpxpxmzaFqyZ9ozKFqzaJrv5djw5llyZ5oyZ9ozaFpzKBozKBpzaFpxJplxpxnwpllvpZiw5llzaFqzaBp0KNqyZxmKSEYJR4VGxoVDxgVERoXFRkVFxMPGhUQJh4VyZxmbVY8RjgoPzIkLi0jGigjHS0mIyskJx8ZLCMcQDIkbVY8OC4jOTAlNTInKTEpIzMsHy8pIi8oJygiJiMdLCcfOC4jNy4jOTElNTIoKDAoIDIrHjAqIiwmJygiJyMdLCYfNy4jUUAvV0QxVkQxUkAuRzkpOTQoKS8nITgwITUvIzMsKjYtNDYrMCohNCkgPzAjNiohPC8jTz0sUUAvTT0uUEAvUEAuTD0sQzwtOTouKTUtITcvIjkyJTgwKDUtLTctLSkhLiUdNisiNCsjOCwhSDkrTT0uTT0uUEAvUEAuTD0sQzwtOTouKTUtITcvIjkyJTgwKDUtLTctLSkhLiUdNisiNCsjOCwhSDkrTT0uOTAkPDImPDMnOTYqNDIoLTEpJTMrIDQtIDQuJjYtODsuKDEpJiokJichJyQeKyUeKyYeMisiOC8kOC8jOTAkOjImPTcqMjEnKzAnJDEqHzErHzIsJDUtNDgsJjAoJCkjJSYhJiQeKSMcKiUeMSogNy4jMSgdMiofNS8kQTgoLy4lJiwkIi0mHSslHS0nHjEqJy8nHyokICYhIiUgIyMdJCAZJyMcLiYcMScdxZpkw5hjxZpkw5hjy59nwphjwphjv5ZiwZdjwZdivZRhwJZiwphjxJlkxppkxJlkvZRhxptlw5ljvpRgwpdiw5diw5hiwpdixZlkw5hjuJBevZRgvpRhwpdixJhjxJhjxZljyJtkvpRgwpdiwJZhu5FeupBdvpRgw5dhv5NfvZNfyJtlxZljsYpat45dvpNgxpljx5pkxZhjxpljypxkvpNfwZVgu5FeuY9d/+yn/+Kf/9WX/9WW/9KT7r6H98WL/8uP/cqO/8yQ/9OW/82T/9yd/9ye/+Sj/+el/+un/+Oi/+yn/+yn/+Kf/9WX/9WW/9KT7r6H98WL/8uP/cqO/8yQ/9OW/82T/9yd/9ye/+Sj/+el/+un/+Oi/+yn////////////////////////////////////////////////////////////////////////////PCgZWkEpQy8dVz8oMyEURzMgWkIqQC0dXUQrX0YtPCgZgGA9kW1GgGA9dlg4YEguc1c3dFg4hGRAkW5GfV08gGA9gGA9kW1GgGA9dlg4YEguc1c3dFg4hGRAkW5GfV08gGA9wJJe///////5s4lYq4NVq4RVr4ZX////////zp1lwJJewJJe///////5s4lYq4NVq4RVr4ZX////////zp1lwJJe/9CJ////////y51myZtlzJ5n3Kpu3qtu////36xv/9CJ/9CJ////////y51myZtlzJ5n3Kpu3qtu////36xv/9CJ7rd33Kpu4a1w06Nq2qlu1aVr2qlu6rV187x58Ll47rd37rd33Kpu4a1w06Nq2qlu1aVr2qlu6rV187x58Ll47rd3xJdhwJRgu5FevpNgt45cv5NgwJVhu5Few5dixphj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FhMQRTsxHBkWFxUUGiApFhMQHBsdOTEpLSgkIiAhGB0lHBsdDAsMQzkvGxgVFBMTGiApDAsMERUaLigjNy8oIiAgFxwkERUaBwkLNi8oIRwYFBMTGR8oBwkLERUaGBgbLScjKCQkFxwkERUaBwkLGhodGhcVGBYVGh8oBwkLERQaERQZKCQhIyEiFxwkERQaBwkLEhUaGBUUFRQUGR8oBwkLERQaEBMYJCEfIR8gFhwjERQaBwkLERQZFRMSExITGR8oBwkLERQaEBMYIB4eHx4gFxwkERQaBwkLERQZExIREhITGiApBwkLEBQZDxIYHhwcHBweFhwkEBQZBwgLEBQZEhAQERESGR8oBwgLEBQZDxIXGxoaGxseFhwkEBQZBwgLEBMZEA8QEBASGR8oBwgLERUbDxIXGBgZGRoeFhwkERUbBwkLEBMZDg4PDxASGR8oBwkLGB0mGB0mGB0mGB0lGB0mGB0lFx0lGB0mFx0lGB0lGB0lFx0lERUcEhQZGRwiGyApGyErERUcEhYcERQZGBwiGyApGyErEhYcGB0lFx0lGB0mGB0mGB0lGB0lGB0lGB0lGB0mGB0lGB0lGB0lFx0lFxwkFxwkFxwkFxwlFxwlFxwkFxwkFxwkFxwkFxwkFxwkDxMZDxIWGBshGyApGiEqDxMZDxMZDxIWGBshGyApGiAqDxMZFxwkFxwkFxwkFxwkFxwkFxwkFxwkFxwkFxwkFxwkFxwkFxwkMSwpMCwpJCIhHh0eHR0gHh8jHR4iJyUlMSwpOTIuNzEtLysoKiYkKCUlKCYnKCYnLiopOTIuOzQvOjMvMy4rMConLiooLSoqLisrMS0sOzQvQDgxOjQvMSwqLyonLyspLCkqLy0tMS0sQDgxQTkyOzQvMCspLyooMCspLCkqMC4uMS0tQTky0auAlnteGx4j///B///b///FMjAxKCku0auA0auAlnteGx4j///B///b///FMjAxKCku0auALiwtKykqGx0iFBgeFxwjGR8nGR8oJicqLiwtr5BtLSssJCMmGBsg///////e////GiAqICQrKSksr5Bt///vLissJCQnGBsh////////////GyEqISQsKikt///v///0LissJCQnGRwh////////////GyEqISUsKyot///0/9afLiwtJCQoGhwi/////9+k///3GyErISUsKyou/9afKSgqJyUmHh4hFBcdEhYcFBkgFhsjFxwlHB8mJCQnKSgqFhUWIR4cGhgYDxEUDRAUDxIXERQaERUbGBkdHx0eFhUWKiotKCgsHyInGBwjFRoiGB0mGR8oGiAqHiMrKSouKiotKCktJycrHyEnGBwjFRoiGB0mGR8oGiApHiIrJigtKCktKCgsJicrHiEnFxwkFhsjFx0mGR8oGiApHSIqJCYrKCgtJicsJCUqHiEnFxwjFhsjFx0lGR4oGiApHSEqIyUqJicsPDQtNzEsLyspKignJSMkISEjHR4iLiooPDQtQTgxQDgyOTMvNTAtMSwqLCkpJiUnNjAsQTgxQjkyRTw1PjcyOjQwNjAtLysqKigqOTIuQjkyRDs0Rj01PTYyOzUwNC8sKygpKSgqNjAuRDs0RDs0Rz01PTYxPDUxMy4sKScoKSgrNC8tRDs0NDAv/9Kb///y062A///Q////dWJPs5NvNDAvNDAv/9Kb///y062A///Q////dWJPs5NvNDAvMS4tMSwsKCYoIyImHiEmHSEoGR8oKyosMS4tNDAvwJ11////////IiMn2bKE////HCEqJCYsLy0uNDAvNTEw//+9////////IyQog21V///NHCIqJCYsMC0vNTEwNTEw///D////////IiQoIyUqHyMqHSIrZldIMC4wNTEwNjIx7sOQ///7////ISQpJygsHyMqHSIrpolpMS4wNjIxLSoqLCkoJCMlGx4jGx0jGh0jGh4kGB0kHyEnKigpLSoqFhUXJyIfHhsaFBUXEhMXEhQZFhcbExYcGxseJiIgFhUXLiwuLCsuJCYrHyMqHiIpHiIpHSEpGyEqICQrKiktLiwuLCstKyotIyUrHiIpHiIpHiIpHCEpGyEqHyMrKSktLCstLCotKiksIiUqHSIpHSIpHSEpHCEpGyApHyMqKCgsLCstKiksKCgrISMpHSEpHSEpHCEoGyAoGiApHiIqJicrKSksFxkeHBsdIyEiMSwpMy4rKicnGhwhGRsgFxkeISAjJyMjLSknOTIuOjMvMCwqICEkHyAkISAjIyIkKyclMi0qPjYwPTYxMy4sIyMnISImIyIkJCMkKicmNC4rPjcxPTYxMy4tIiMoHyEmJCMkJCMkKicmNC8rPzcxPTYyMi4tISMoHyAmJCMkFx0l///2///m///Z////KyouGyEqGiApFx0lFx0l///2///m///Z////KyouGyEqGiApFx0lFhsjFBgeGhwhLCorl3tcKSgrGh8oGR8oFhsjFxwk///4////pYhm////////LSsuJSYsGyEqGR8nFxwkFx0l+cuV/////+Cl////////LSwuKiouGyEqGR8oFx0lFx0lFBkg//+8/+mr///////zLiwvKisuGyErGiAoFx0lGB0lFBkgzKd71q+C////9smVLi0vJigtGyIrGiApGB0lFRohEhYdExcdHx8iKSYnKykpKCYoHiAmFxwkFhsjFRohDREVDhEVDRAUGhgYIh4cJCEfIyAfGhodERUbEBMZDREVFx0lFhsjFxwkICIoKiktLy8wKCktHyMrGiAqGR8oFx0lFx0lFhsjFxwkHyInKSksLCwuKCgtHyMrGiApGR8oFx0lFx0lFhsjFxwkHyEnKCgsKiotJygsHiMrGiApGR8oFx0lFx0lFhsjFxwkHiEnJicrKCksJSYrHiIqGiApGB4nFx0lNzAsKyUiHxoWGxcVHhsaIyAhJCMkMSwqNzIvOjQwNzAsNzEsKyYiHxoXGxgWHBoaIyEhJSQlMS0rODIwOjQxNzEsQDgzPDQuNzAsKSMeLigjKyclMC0tPDo7X1BFR0E/QDgzPjYwOzMsMy0oKyQeKSMfKiYkMy8tOzg5T0ZBR0E/PjYwPDQtMislKCIcIh0YJCAdJyMjKScoNC8uOjUyPTczPDQtQzozOTEqLychJyIcKCMfKSUkKigpNDAwOjUzPjc0QzozLykjLCYgJyAbGhgWGxkYGxscICAiJCMlKScnKygmLykjLSgjLCYgJB8bGhgWGhkYGxscICAiJCMmKCYnKycmLSgjRj44RDwzOjEoMCkiLCYiKiYmKiksNTIzOzc3PDg3Rj44SUE7RTw1PTMqMiskKiYjKygnLCsuNzQ1PTk5Pjo5SUE7SkE8Rj02PjUsMywkKiUjLCgoLSwvODU3Pjo6Pzs6SkE8RD8/RT46Rj43PjcxMy8uLi0wMjI2PDo8QT9BQ0BBRD8/REA/Qz07Qzw3OzUxMS4uLS0xMjM3PDo9QT9BREFCREA/REFBPzs7PDc1NDEwLCsuLC4yMzQ4PDs+QUBCRUJDREFBJiQlJiQlJiQlJyQlJyQlJiQlJSMkJSMkJiQkJiQlJyQlJyQkJyQlJiQkIiEkISAjIiEjJiMkFhQSFBMSJyEbMS0rOzc1Pzw8NzMxLiklFhQSHBgTFhQSKyQdNTEuQDw6QT4+ODMyOjEoHBgTPzcyPzcyQTgzQTgzQTk0QDgzPzgzPzczPzcyPzczPzgzQDgzQDgzQDgzPzgzPzgzPzczPzgz',top:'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',table:'YlVHX1RFYlZIaVxLdWlZdWlZdGlZdWlZXlNFXFFDX1RFYVZHc2hYcWVWcWZWc2lZXFFCWk9AXFBCXlNFb2NTa19QbGBRb2NUWU0/VUs9WE0+W09BaFxNZFlKZlpLaV1OU0k7T0Q3U0g6Vks9ZFdIb1tHYlVFY1dIBAIBCQQCBAIBBAIBOS0iNysgOy8kPDEmRTYrRTYrRDYrQzYsSDsxSTwySTwxSDsxRDYrRTgtRDYrRDYrSTwySDwySTwySTwyRDgtRDYrRDcsQzYsST0ySz40Sz4zSj0yRDYsRDcsRTcsRDcsSz40Sz40Sz40TD40SDktWkczSDkuRTctTUA1TUA1UUM2TD80CAQCBAIBBQIBBQIBXVFEXFBDZ1lJbFtKZ1xPWU9DVEk+YFVJTUU2QTovSD8zUUY4aVhEXE9AXlFBYFVEHRgRExALKyMaMCcdPjAgNSsfJx4VHBUOHxkSFREMLiUcMSgeLSUbNi8jHhkTEw8LJB0WGRQPNy0hNiwhMiwiQjgrIx4XFRIOJB4XFxMPNS0iPjMmPzQoVUQxLSUcGhYRJSAYGRUQODAlPDInTD0tSz8yMSgeIhsTKCIaGxYSPDMoQTcrQTgtTUE0LCYeHBgTKiQdIh4ZPzYrRDouRjovTkM2LicgHhkULighIyAbPzctRz0xRjwwUUY4LykhHhoVMCojKSUgQjovRj0yST8yUkc5MSoiIBsWMy0mKiYhQjowSUA0ST8zU0c6MSoiIBsWMy4nKychQzsxSD80S0A0Vkg7MisjIBwWMy4nLSkjQTowSEA1TUE1V0o9MywjIRwXNzIqLyslSEA1SEA1TUM3WE0/NC0lIR0XODIqLikkRz40T0Y5UEU5XU8/Ni4mIh4ZNjAoKiUgRTwyTEI3UkU4VEg8Ni0lJB4YMiwlJiIdQjkwS0A1ST81UkY7MSojIBsXLykjJB8bPzYtRz0zST80UkY7MSojIBsXLSYhIx4aPTMrRDoxST80U0Y6MSojIBsXKyQfIh0aNy8nQjcuSj80UUU5MSojIBsXKiMeIh0aNy4mOzIqSD0zTkI3MCghHxoWKyQeIh0ZOC8mPTIqRTowTEE1LicgHhkVKiMdIh0ZOC0kPjMpRDkvTUE2LSYgHRkUSUE2TkQ5U0c7TUM4YFNFYFRGYlRGZ1tKBQIBDAUDBQMBBQMBSUA2QTkwVUg6Vks+MCYcPC8hMCYcLyUbNSwjNywiNSwiOC4jOSwgLyUbMSccMCYcNiwiNSsiNishNSsiLSMaLiMaLSMbLSMaNCsiMyoiNCoiNSshLyQbMSYdMCUcLiQbNCoiNCsjNSsiMyoiMiceMygfMygfMSceNSsjNSsjNSwjNSsjNCkfNiogNSkfNCkfNy0kOC4lOC4lNiwkNyshOCwiNyshNiogOi8mOzAmOzAnOi8mOS0jOi0kOS0jOCwiPDEnPTEoPTEoPDEnOi4kOy4lOy8lOi4kPTIpPjIpPTIpPjIoOy8lPC8mPDAmPC8lPzQrPjMqQDUsPjMqPDAmPTAnPDAnPDAmQDQrSTotQTUsQTYtPjEoQDIoPzIpPTEoSDktQzctRDctQjUsQDIpQTQqQDMpPzIpQzYtRDcuRDguQjYtQTQrQjUrQjUrQTQpRTkvRzowRzowRjkvCAQCBAIBBgMBBAIBVEo/UUg+XVFEXFBEUUc8UUY6Wko8UEU5TkM5TUM5TUM4TEI4TEI4S0E3SUA2SUA2SkA2SkA2S0E2SkA2SkA2S0E2TEI3TEI3TUM4TUM4TkM4TUM4TkM4S0E3SkA2Sj81SkA1Sj81SkA1SkA1ST81ST81ST81SkA1ST81TEE3QjQrQjUrQzYsRDYsSj0ySz4zSz4zSTwzRzgtRjktTjwuRzgsTkA0X0s4TT8zTD4zRjgtQDQqRzgsUT4vW0g3TD8zT0A0TT8zQTQqQjUrQzUqRTcrSDwySTsxSTwySDwyQzUrQjQqQzUqRDUrSTwxSTwxSTwxSTwyCgUCBQIBBgMBBgMBQDIlNysfUkExWEY2TkQ3Ukg6VEk7U0g6Y1ZHZVlJZVhJZlhIVUs9WE0/WU5AWE0+aFtMa19Pal5OZ1pLW1BCY1VFX1NEXFBCbmFRcmVVcGNTbWBQY1ZGX1RFYlZHYVVGdGdWdmhYdGdXcmVVYFVGYVZGYlZIYVZId2lZfG1bd2pZdWhYAwIBCAQCBAIBAQEAW1BEWExBXVFFYFRHZlpMXlFEW09CZlpMSTgrRDYqRTYqRDYqSjwxTD4ySjwxSTsxQjUqQzUrQjQqQzQpTD0xSjwwSzwxSzwxQzUqRTYqRDUqQjQqTj4xTT0xVEIyTT0xRzcrSTksSjksRjYrTj4xTz8yTz8yV0QzSjotTjwuSzotTDosUUAyU0EzUkEzUD8yUj8vW0MxVUIxTTwuVUM0V0U1V0Q1VEI0WkQxVkIxWEMxWEQyWUY2XUk4Wkc3WEY2V0MyXEc1WUU0V0MyXUk4XEg3XEg3W0g3XUg1XEc1XEc1WkY1XUk4Y005XUo4W0g3Xkk2Yk05YEo3XUg1Y006Y046YEw5Xko5Yk05YEs4YUw4Yks4Y046ZE87Yk06YEs5Yk04aVE6Zk85YUw4Y087YU88YU06Yk06aVE7aVI8ZlA6aFA6ZFE9ZlE9aVQ+Yk47a1Q9a1Q9blc/Z1E7Z1E9Y087aVM9bFU/DQYDBgMBCQQCCAQCUUU4TUI3WEs9Wk0+Rj41QToxRj41TUM5V05CVkxAVUxBV01BJiAbIBsYMSkiNi0lOzEoTj4vKSIbGBURJyEdIRwZMywlNi0mRjcqQjgvLSQcHxgSJyIdIBwZMiwlODAoOTIrQz00JyIdGRUSJyIeIR0ZMy0nNjApPTcvSD82KSUgGhgUKCQfIR0aNS8pODEqQTkwSkE3LCYgHBgVKSUgIx8bNzEqOzQtQzoxTEI4LSchHRkVLCciJiIeOjQsPTYvRDsyTUM4LSgiHRoWLyokJyMfPDUuQDkxRTwyTkQ5LigiHhoWMCslLCgiPTcvQjoyRj0zTUQ5LikiHhoWNS8oLiokRDwxRD0zRT0zTUY6LikiHhoWNS8oLSgjQjowSkE1RT40TEM4LikiHhsXMy4nKiYhQDgvRj4zRDsxTEI3LSchHRoVMSwlKSUgPjcuRTwyRDswS0I2LScgHRkVMCskJCAbPjYtRDsxRDswUEU3LiggHRkVLSghIx8aPjUrQzswSD4yUEU4MCkhHxsVLScfHxsWPjUqRDsvRz0yUUU4MCkhHxsVKyQdHBcSPjQpRTouSD4yUUY3MCkhHxsVKiQbHBgSQDUpRjotST4xVEc3MSohHxsVKSIaGhUQOzImRzsuSz8xVUY2MiohIBsVKiMaHBcSPzQoQjcrTD4vVEMzMikfIRsVLiUcHxkTRjkqSTwuSjwtU0IxMSgeIBoTMSgdIRoTSjwsUEEwSzwsWUg3MykeIBkTRTwwRz4yTUI2QzowXlFCYFNEYFNDXVBCBAIBCgUCBQIBBAIBUUc+TEQ7VUtAV0xBVkk8VUg7Vkg7W0s8Vkg7VEc6VUg6WEo8VEY5Vkg6W0s8Wko7WUo8WUs9V0o9WEw+V0o9WEo9W0w9WEo7Wks8V0k7WUo8V0k7Wko7V0k7Vkg7Vkg7Vkg7Vkg7V0k7XE0+WEo9WUs+V0o9V0o9V0o9WEo8XEk2XUk2Xks3XEk2ZVE8Xk05X006XUw5XUo2XUk2Xks3YEw3XEs5Xk05XEs4W0s4XUo2XEo2XUo2Xks3X006XVA9YE46XUs5XUo3Xks3X0w4XUo3XU88XEw5XEw6YU46Xks3X0s4Xks3X0w4XEw5YU86XUw5W0s4CwYDBQMBCAQCCAQCQzUnQTMlRDgqRTkrTEI3TkM4UUU6T0Q4W09DYFNGXVFEWU1BUUc7VEo+VUo/VEg9Y1VJZVlMZFhLYFNHV01BXFBDW1BEWE1CaFxPa19Sal5RZltOXlJFXlJFYFRHXlJGbmJUcWVWcWRVbWFTX1NGXlNGYVVIYVVJc2ZXdmhZdWdYc2ZXBQMBDQcDBgMBAgEAYFNFWk5AZ1lIbF1MZlpLYFNEblpFaVtMX0s3aFE6X0s3XUo3YU86Xkw5YE46X006Z1A5Y044Yk04YEw3XUw5YE46Xkw5X046YU04YEw4YU04X0s4X005XUw4Xkw5Xkw5X0w4Xk05YEw4YU04XEs4W0o3W0o3XUs4Xkw4XUo2XUs3X0w4Wkk3Wkk2WUg2Wkk3XEk1Ykw3Wkc0XEk2WUg2WEc1V0c1WEg1X0o1WUc0WEYzWEYzW0k1Y043X0s2WEc0VUQyUkEwUkEwVEIxYEw2V0YzWUc0YUw2UEAvU0IwTT4tTz8vUkMxTT8vT0AwU0MyUEAvSj0uSzwtSzwsSz4uSTwtSjwtTD4vRjorQjUnQzYoRzorSDssRTkrRjosSTssQDMmPjElPTEkQDMlRDgrQzcqRDcqRTkrPDAkPDAkOy8jOy8jQzcpRjkrQjYpQzYpOi4iNysgNywhOS0iRDcqPzQoQDQoQTYpCQQCBAIBBgMBBQMBRj00RT00TUI5T0M4TUM4SD80TUI3Vko9YVRFXVFDYVNEYlVGLSUdHRkTQzgqSj4vSz4vU0Q0MikfIBsVLSYdHhkTQzksSz8wSj0uVUY2MikfIBoULSYeHRkTQzgsTEAxTD8xV0k5MyshIRsVKiQdGxcSPTUqST8yTkI0V0o7NCwjIhwWKiQeHBgUQDctRDswTUI0VUg6MywjIh0XLSYfIRwXRDovST8zTEA0Wks8MysjIBwWMSoiJiAbRzwwTkE1UEM1Vkk8NSwkIx0XMiskKCQeRTswT0M2TEE1V0s9MywkIRwXNi4mLyokSD0yTEE1TkM3WUs9NC0kIh0YNzApLyolRDsyT0M3T0M3V0o8NCwkIh0YNjApMCsmQTkxSD81TEE2U0g8MyskIRwXODEqMSslRzwyRz40Sj81Ukc7MSojIBwXNzApLiokQjoxTEE1ST80UUU5MSojIBsXNC4oKiUgQDgvRj00SD0zT0Q4MCkiHxsWLyokJiIdOzQsRDsyRjwyTUI3LighHhoWLCYhIBwYNzAoPzcvRDoxTEE2LScgHRkVJiEcGBUSMywlOzMrQzkwRzwyLCYfHRkVIRwXFRIOLyghNy8nPjUsQjgvKSMdGxcTHRgTEg8MKSIcMysjOTEoOjEoJSAaGRUSHBcSEw8LKSIaLSUeMioiNSwkIRwWFhIPGhUQEg0KJx4XLiUcLiYfMSkgHhkUFBEOGRQPEQ0KJR0WKiEZLCUeOTAnHxoVEw8MRz4zSD40S0E2SD4zV0o+WU1BWU1AVEk9BgMBDgcDBgMBBAIBWEw/U0g8YFFDY1RFVko8U0c6UkY5UkY5U0c5VEc5VUg5VUg6U0Y4VUc4Vkg5VUg5Vkg5V0s8VEc6VEg6VEg6VEs9V0s8VUg5VUg5Vkg5WEo6V0k5Vkg5V0k6Vkg5Vkg6Vkk6WEo7V0k6V0o7WUs8Vkk8VUk8WEs9Vko8Vkk7YlVIXlNGZFdJc2BNdGdYc2ZYdGdYdGdYXlNGXFFEX1NGYlZIcmVXcGNVcWRVc2ZXW1BDWE1AW09DX1NGb2JTa15RbWBRcGJUV0s/VEk9V0s/Wk5CaFxOZVhKZllLa11PUkc7SD81VEc7Vko9ZVdJZFVGZ1dHZVdJBgMBDQYDBgMBBQMBQjUnNysfVEQzX0w5WUc1V0Y0WUY0WEY0WEg2WEg2WEo4V0g3WUc0XUk1Wkc1WUY0WUk3WUk3W0s4WUs4XEk1Wkc1Wkg1W0g1Wko4W0w5Wks5XEs5Wkc1XEk2W0g2Wkc1XEw5X0w5W0o4Wks5XEo3W0k2XUw4XEo3Xkw5W0o4W0o4W0o3CwYCBQMBBwQCBwMBWU5AWU5BX1NFX1JEa15PYVRFXlBBZVlKRDsyPjYuQjoxUUU4YVJEXlBCXlBCYFFELSMbHRcRQzUoSzstUUExXEk2NywgIxwVKiEZGxUQPjElSjosUkAwWUY1NisgJBwVKSAZGxUQPTAlRDYpTz8wW0k4NSohIhsVKSEaGxYRPTInRDYqUUEyV0c4NisiIxwWKCEaGxYSOzAnRDcsTT8yVkc6MyoiIRsVJyEbGhYTOTAoQTYsTD8zVEY5MyoiIRwWKCIdIx8aOzIqQDYtSj4zUkQ4MSkiIBsWLCciJSEdOzMsQTgwST0yUUU5MSkiIBoWLikjKyYhPDUtQDkxSD0zT0M5MCkiHxsWMi0nLCgjPjcvQjsyRTwyTUM4LighHhoWMy0nLCgjPjgwQzwzRDsxSkE3LSchHhoVMi0nLSkkPTYuQzszQjkxSkE3LCchHBkVMi4oLCgjPDYvQTkxQjoxS0I4LSchHRkVMSwmKSUgOzUtPzkxQzsyTEM4LSchHRoVLiokIh8bOzQsPzgwRTwyUUY6LykiHhoVKyYgHxsXPDUsQDkwST80Ukk8MSsjIBsXNiwhJh4WVEMxSD0xSUE1Ukc5MSsjIBwXMSgfHBgTRDktXks3TUEzaFM9Ni0jIBsWKyQcGxcSPzUqSD0xXUo2VUc4OzAkKiEYKSMbGxcRPjQoRjsvRz0xT0I0LyggHxoVKSIaGxYQPDImRTosRjotSz4wLiYeHxkUKSIaGxYRPjMmRDgqQjcrTUEzLSUdHRgSQzwzQzwzS0I3QjsyWk5BW09BWk9BWU1ABQMBDAYDBgMBBQIBVkg7U0U5Xk0+XE1Aa1U/aVY/aVM+bFU+ZVE9ZlI9ZFE9ZFE9Z1Q+ZVE8ZlI9Z1I9aFQ+Z1M9a1Y/ZVI9ZVA8Z1I9ZVA8ZFA8aFM+Z1M/alU/blhAaFQ+Y1E8aldAZlI9ZlM+Z1E9ZlI9alU/Yk87YU87YU87alhBZ1E9Y1A8ZlI9ZVE8YU87YlA7YE46X006ZVI9Z1U/aVQ+ZlI9YU87XUw5X047X006ZVQ/YlRAY1I+alU+XEs4Xkw5XEw5XU46YFM/YFNAX1E+YFE9XUs4W0o3W0k3W0s4YVI/ZFI8YVE9X1A9Wkk2Wkg2WUc1WUg1ZFE7Xk05Y1A7YlA7W0k2WUc1X0s2Wkc1XEs4Xks3W0o3YU87WEY0VkUzV0Y0YEs2XUs3XUs4W0o3WUk2V0UzWEY0V0UzVkQzXEs3WUg2W0o2Wko3WEY0V0UzWEY0WEUzWEg2V0g2WEk4Wkk2DAYDBgMBCAQCCAQCUkg8UUc8WExAWU1AXE9AW00/W00+XU8/XE4+YlFAXU8/YVE/alVAXE09WUs9WUs8WUs8WUs8WUs8Xk8+bllCYFFAW04/W00+YFA/W00+Wkw+Wkw+W00+YFA/Wkw9Wks8W009WUs8WUs8WUw9WUs8WUw9Wk9AWk0+W009XE4+U0g8VEk9WEw/WUw/YlVIZ1lLZFdJYVVHV0w/V01AW1BCW09BaFpLaVtLZ1pLZlhKWU5BWE9CW1BCXlJEaVpLZ1pLZ1pLZ1pLWU9CV0w/Wk9BXFBDZllLZVlKZllKZ1pLVks+UEU6V0w+Wk9BZFdJYlVHY1ZHZVhJBgMBDQYDBwMCBQIBQDQnMyogT0IyY044NSofNSofMykeNSofPTImOjAlOzEmPDInNCkfNCkfMygdMicdOS8kOS8kOS8kOjAlMigeMCYdMScdMicdQDMmPDAkSzooPjElLyYcLyYcLyUcMCYdOi8kNSwiOjAkTzwpLyUcLyUbMCUcLyUcNSwiNSwjNSwjNi0jCAQCBAIBBgMBBQMBQzYqPzMoU0IySTwwT0U6UUY6T0Q5TkQ4Z1E7ZU87Z1E7b1g/Yk47Y088Y087Y087ZVA7ZU87Z1E8ZlA7ZlI9aVQ+aVU/ZFE8ZlA7Z1E8Z1E8aVI8aFM9ZFE9ZlI9a1dAalM9a1U/bVU+aVM9ZVE9ZVE9aFQ+ZVE9a1U+Z1I9bFU+b1Y/ZVE9ZFE9ZVE9alU/DQYDBgMBCQQCCQUCRzorPzIlU0QzVkc2S0I3UEY7Vko8Ukc7XFFDYFRGXFFEXFJFU0k9Ukg9VEo+W04/YFRHX1RHXlRHXVJFV0w+VUo+X1FBV0w/YVVIb11LYVVIXlRHVEk9UEY7VEk9YlNCa1tKYFRGY1dIYVVITkU6SkE3TkU6UUc8W1FFWVBEWk9DXlNGBQIBCwUDBgMBBQIBRzktRTYrTD0xTj8yWEs9WUw+W00/WUw+QzYsQDMpQzYsRDctSz40STwySj0zSz40CQUCBQIBBwMCBgMBVktAVUtAYlVHZFVHYVZHX1RFY1dIY1hJe2xbd2pZeGtaeWtaHhoXFhMRKCQeLykiPjYtRj40KSQeGxcUIBwYGxgVLSgiLCgiPzgvSUA2KiYgGxgUJiIcIyAbNC4nNC4nQjoxSkE2LCcgHBkVLSgiLiokOjMrOzQsQzsxT0Y7LSghHRkVNzEqNDApQjsxQTkwR0A2VUtAMSskHxsXOzYuODQtRj81SEA1TUQ6WE9DNC4nIR0ZQDoxPTgwTEM5TEQ5UEg9XlZINjEpIh8aRD01QDszT0c8Ukk9VU1BYVdJOTQrJSEcR0A3Qz01Ukk+VUs/V05BY1hKOjQsJiEcSUI5QTw0VEs/V01BWVBDZ11OPDYtJiIdSkI4RT82WU1AWk9CXlVGbmJQPzkvKCQeS0Q6Qjw0WE1AX1NEYldHaV1OQTkvKyYfSEE3Qjw0VUs/XFFDXlNFdWVRQTkvKCMeSEA3QTszUkk9WU5BaFpJbV9ORTswLicgRj82PjkxUUc8Vkw/X1NFalxMQDcuKSQeRD00OzYvUEc7VUs+XlJDZ1pKPjYtKSQdQToxNzIrTUM4VUs+W09BZVdHPTUrKCIcRTswOjIpXEs5VUk7WU0/XlFCOjIpJyIbPTUrKSUfST4yZFA8U0c6W00/Ny8mJB8ZMSojJB8aQTcsSj8zUEQ3WUs9Ni0lIx4YLSYfHBgTPTMpRzsvTkI1VUg5NCwjIh0XKCEaGhYSOjAmQzgsS0AzVUg6MisiIRwWXlNEX1RGZVlJYFVHdWlZdmlZdmlZc2dYBAIBCQUCBQIBAwEBV01CU0k/V0xBWU9DZ1tOaFxPal5Ra15Ral5QaV1Qa15QaV1PaFtOZ1tOZ1tOZltOZlxOZVpOZlpNaFtOaFtOZltOZltOZ1tOaFxPaV1QaV5Ral9RamBTal9SaV5RXFFGV05CXFJHYVZJdmhZdWhZdWhZd2laLyceHxkTRzosT0EyUkM0WUo7Ni0jJB0XMCceHxkUSDstUEEyT0M1XU8/Ni0kIh0XLiYeHRkURTktUEIzVEc5XlBCODAmJB8ZLicgHhoVRjswTUAzVEg7YFNEOTEoJB8ZMCkiIBsWST4zT0M3V0s+ZVhJOzMqJSAbMSojIBsXST81UkY6W09CZ1pLPTUsJyIcMywlIR0YTUI4U0g8XVFDal1OPjYtKCMdNC0mIR0ZTUM5V0s/YVRGd2VRQzkvKSQeODIqQjw1UEc9V0xAalpJbV9QRjswLycgSEE4KCQfUUk/WlBEX1NHal1PPzgvKSQfMy0nIR0ZTEM6VUtBXlNHaFxPPzcvKSQfMi0mIB0ZS0M5VUxBXVJGZltOPjcvKCQeMSwmIBwYSUI4U0tAW1FFZFlNPDYuJyMeMCslHxsYR0A3Ukk/WU9EYldLOzUtJyIdLikjHhoXRT01T0c9Vk1DX1VJOTQsJSIdLCciHBkVQToyTEQ6VEtBWVFFNzIrJSEcKSUfGhcUPTYuSEA3T0c9V05DNC8oIh8bJiMdGBYTOTQsQzwzTUU7VUtAMy4nIR4aJiIcIh8aNzEoPjkwS0M4VUs/My0lIR0YKiUfGRYSNi8nPTYsS0I3UUc6MiwkIR0YIx8ZFxQQNS4lOzMqRz4zTEI2LykhHxsWJB4YGBUQNS0kPDMpQzovS0E1LScgHRkUa1pJZFZIcV5MZlhKdWhZdWhZdWhZdWhZBgMBDggDBwQBBQMBWk9CU0g9Y1ZGaV5NXEs4Yk45XEo3XUw5XUw6Z1M9Xk06Xk47DQcDBgMBCQQCCAQCWk5BWk5BXFBDW1BCbWBRbF9QbF9QbWBQa15Pal5Pa15Ob2BPdWNQa15OaVxNaVxNaV1NaV1OaV1Na11Oal1Oal5PbGFRb2JRbWBRb2JSbmFSbmFSbWFRal5ObF9PAwEBAQEAAgEAAwIBaFtMaFtLaFtMalxMAQEAAgEBAgEAAQAAVks+VUo9VUs+VUs+AwEBAwIBAwIBAwEBQzctRDctQzctRDctAwIBBQIBBAIBAwEBV0k8WEk8V0k9V0g8V0xBV0xAW05BV0xABgMBCAQCCAQCBgMBYlE/ZFNAYlE/YlE/BgMBBwMCBwMCBgMBVkc1VkY0VkY0VkY0AAAAAAAAAAAAAAAAUEY7UEY8UUY8UkY7BAIBBAIBBAIBBAIBZ1lKZlhKbl1LZlhKW09BW09BWk5BW09BAwEBAQEAAgEAAwEBcWNTcmRTcWNTcGNTAQEAAgEBAgEBAQAAY1dIY1dJYVZIYVVIBAIBAwIBBAIBBQIBQzgvQjcuRDguQjcuBQIBBAIBBAIBBQMBVkg9Vkg8V0o9WEo9XlRIXlRIXlNIXlNHBgMBBQMBBgMBBwMCZFNAYlI/YlJAY1JABwQCCAQCCAQCBgMBV0c2VkY1V0c2WUo4AAAAAAAAAAAAAAAAXlJGXVNHXVJGXlJGAwIBAQEAAgEAAwIBb2FSb2FScWJSb2FSY1dIY1dIZlhJY1dIAAAAAAAAAAAAAAAAd2tZdmhYd2lYdmlYAgEBAQEAAgEAAwEBaV5PaV1PaV1PaV9QBQIBBAIBBAIBBQMBST00Sj00ST40ST00BQIBBQIBBQIBBQIBWEk8V0g8WUo9WUo9ZltNZltOZltOZ11PBgMBBgMBBgMBBgMBYVJAYVE/YlRBY1VCBAIBBQIBBAIBBAIBXUs5W0o4Xkw5XEs5AwIBAwIBAwIBAwIBZltOZltOZltOZltOAAAAAAAAAAAAAAAAdGZWdWdXdGZXdmdXdWRRal5OaVxNa15OAwIBAwIBAwIBAwEBc2VUdGZUc2VUdGVUAAAAAAAAAAAAAAAAcWRVb2NUb2NUb2NUBAIBBAIBBAIBBAIBTkI4TkI4TkI5TUI4BgMBBgMBBgMBBgMBVEQ3U0Q3VEQ3VEQ4aFxOa11PaFtOaFtOBwMCCAQCCAQCBwMBXk47Xk89YU48Xk07BwMBBAIBBQMBBwQCX089W0w7XE07XEw7AAAAAAAAAAAAAAAAbGBTa2BTbGFTa2BSAwIBAgEAAwEBBAIBc2RUcmNTc2RUd2ZVal1Oal1OaV1Oal1OAAAAAAAAAAAAAAAAbV9ObWBPbV9Obl5NAQEAAwEBAgEBAQAAemdTb2FRcGJRcGFRBQIBBgMBBQMBBAIBTkI4TUI3TkI4TkM5BQIBBgMBBgMBBAIBVUQ2U0I1Wkc3VkU2a1dKY1ZJYlZJZFZJBQIBBgMBBgMBBAIBXk06XU89YE87XU06BgMBBQMBBQMBBgMBW0w8W0w7W0w7XU08AwIBAQEAAgEAAwIBZltOZltOZ1tOZ1tOAAAAAAAAAAAAAAAAbF1Nb15NbV1NbF1NZ1lJZVhJZ1lKZlhJAAAAAAAAAAAAAAAAZVZGZlZFZlZGaFpJAQEAAgEBAgEAAQAAaFtLaVtKc2FNZllJBQIBBQIBBQIBBQIBTEE3S0A3TEA3TUE2BQMBBQMBBQMBBQMBU0IzU0I0UkEzUkEzWk5CWk5CW05BWk5CBgMBBwQCBwMCBgMBYU87bFY+Xk05XEs4BgMBBgMBBgMBBgMBX088Wkw7XU08W008BAIBBAIBBAIBBAIBXlNHXlNHXlNHX1NHAAAAAAAAAAAAAAAAaFdGbFlGZ1ZGaVdGXlFDX1FDXlJDXlFDAAAAAAAAAAAAAAAAZFdIZFdIZVhJZFdIBwMCBwMCBwMCBwMBPTMnPTMnPjMoPTMnAwIBBQMBBQIBAgEANiwjNy0kNiwjNywjAgEBAQAAAQEAAgEBX1JEX1JFX1JFXlFEUUY7UEY7UEY7UEY7BgMBBwQCBwMCBQMBaVM+aVZAaFM+Z1E9AAAAAAAAAAAAAAAAW1BDXVFEW1BDXVFEAAAAAAAAAAAAAAAAWExAVktAXE9BVktABQIBBQMBBQMBBQIBYEw5X0s5X0s5YUw5W00/XE5AW00/XE5AAwEBBQIBBAIBAgEAZ1pKZ1pKZllJZ1lJBAIBBAIBBAIBBAIBQDUoRjorQTYpPzQoAwEBBAIBAwIBAwEBOzAmNy4mOzAlTTopAgEBAwEBAgEBAgEBY1ZIZFZIY1ZIZFZIVUo+VUo9U0k9VEk9BQIBBQIBBQIBBAIBZFI+Y1A9Y1E9YlA8AAAAAAAAAAAAAAAAXVJEYFNFXlJEXFFEAwEBAQEAAgEAAwEBWk9EWU9DWU9EWU9EBgMBBgMBBgMBBgMBZU88Zk88ZlE9Y088Y1JCXlBCYFFCXlBCAgEAAwIBAwIBAQEAb1xIZldGaVhGZ1hGBQMBBgMBBQMBBQIBRTgqQzYpQzcpQzcpBQIBBQIBBQIBBQIBOS8mOS8mOS8mOjAnAAAAAAAAAAAAAAAAY1VHY1ZIYlVHYlVHU0g7Ukg8Ukc7U0k8BAIBBgMBBQMBAgEBZ1E8Y087ZVA8dltAAAAAAAAAAAAAAAAAWU1AWU5AWU1AWU5AAwEBAQEAAgEAAwEBWE5DWE5DWE5DWU5DBgMBBQIBBQMBBwMBalQ+ZVA9aFI+Z1I+XE5AXk9AXE5AXU5ATz8xBAIBFg0FLSUbPDImST81WEs/Tz8xHxkTBAIBFg0ELiUcPzUoSUA2V0o9HxkTAgEBBQMBGA4EMCcdQjcqSUA2VUg8AgEBBAIBBgMBGxAFMykeRjsuSkE2UkU6BAIBBAIBBgMBHRIGNSsgST4xS0E3UEM3BAIBAwIBBgMBHxMGOC4iTUI1TEI4T0E1AwIBBAIBBgMBIBQHPDImU0c4TUM4Sj0yBAIBBAIBBQMBIBQHPzUpVUk7TkM4RTkvBAIBBAIBBgMBIBUHQjgsWU0+T0Q5RDYtBAIBAwIBBgMBIBUIRjsuYFFBT0U6QTQqAwIBAQEABQMBIBUISD0wX1FCUEY6PjMqAQEAAgEABgMBIBUIST4xYFNDUEY6PTIpAgEABAIBBgMBIhYJSj8xZFVEUEY7OzAoBAIBBQIBBwMCJBgKSz8yYVNDUUY7Oi8mBQIBBAIBBwQCJhkLTUEzXlFDUUc8Oi8lBAIBAwIBCAQCKBsMSD0xXlFDUkc8OC4lAwIBBAIBBwMCJhkLRzwwXVBCUkc8OC4kBAIBBAIBBwQCJRgKSjouXE5BUkc8OS8lBAIBBAIBBgMBJBgKQzcsWk1AUUY7OS8lBAIBBQIBBQMBJBcJPzUqWUxAUEU6OzEnBQIBBQIBBQMBIxYJPjMoV0s+UEU6PjQpBQIBBAIBBgMBIRUIPDEmVUk9T0Q5QTcrBAIBAwIBBgMBIBQIOi8lVEc7TkM5RDovAwIBGhQOBgMBHhIHOS4kUkU5TkM5SD8yGhQOQjMjBgMBHRIHOS0jUEM3TUM5SkAzQjMjW00+XE4+XE4/XE4+Wk0+Wk0+Wk0+Wk0+W04+X1FBXE9AXlFBYVJCXVBAXVBAXU9AYFBAXU9AIx0VJR0UOywcKiAXKyIaLyYdLycfMikhNCoiOC4mPTIpQDYtQzoxRz81SUA2S0E2S0E2SkA1TEA0RTwxPzYrOTAmMikgLCQbJyAXIhwVIBoTFhINJRwSJh0THRcRIhsVJR0YJyAaKSEbKyMdLycgMSojNzApPTcvQToxQjsyQzszQjsyQTkwPjYtNzEoMSoiKiQcIh0WHhkSGxYQGRQOEQ0JCgYDCQYDCAUDCQYEDQoIEQ4MFREPFxQRGRYTGxcVHRoXJyMfLysmMi4oMy8pMy8pMS0oLislKiciJSIdHhsXFhQRCwkHCAYECQcFCQYECgYDBQMCBgMCBQMCBQMCCAYECQcGCwoIDw0LExAPFhQSGBUUHBkWHRoXHBkWGhgVGhgVGRcUGBYTFhQRExEPDw4MCwoJBgQDBgQCBgUDBgQCBQMCBAIBAwIBAwIBAwIBBAMBAwIBBQQDCggHDw0LEhAPFRIRFBIQDw4MCwkIBQQDAwIBAwIBAwIBAwIBAwIBAwIBBAIBAwIBBAIBBAMBAwIBBAIBAgIBAgEBAgEBAgEBAwIBAwIBBAIBBgQECQcGCggICwoJCwoJCAcGBgUEAwIBAwIBAwIBAwIBAgEBAgEBAgEBBAIBAwIBAwIBAwIBAgIBAgIBAwIBAwIBAwIBAwIBAwIBBAIBBAIBBAIBBQMBBAMCBAMCBAMCBQMCBAMCBAMCBAIBBAIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBBAIBBAMBAwIBAwIBAwIBAwIBBQMBBQMBBQMBAwIBBAIBBAIBAwIBAwIBBAIBBAIBAwIBBAMBBAIBAwIBBAIBBAIBAwIBAwIBAwIBAwIBAwIBBAMBBAMBAwIBDwoGDAkHEg8LFhENFxINFBALDQkGCQUDAwMDAwIBAQAAAQAAAQAAAQAAAQAAAQAAAQAAAQEBBQQDCggHCgcFCQcEDwoGJRkODQoIFRENGBMOGBMOFxINDQkGBgQCBAUFAwIBAQAAAQAAAQAAAQAAAQAAAQAAAQAAAgEBBwUEDw0KCggFCwgFJRkOLCAWFRANExAMFhENGRQOGRQOGhUQDw0LBAUFAwIBAQAAAQAAAQAAAQAAAQAAAAAAAAAAAgEBBgUEDw0KDAoHHhkULCAWOjIpHxgTDAkHDQoIGRMOHBUOJyEaGRYSBAQDAgEBAQAAAQAAAQAAAQAAAQAAAAAAAAAAAQEBBAMCCQcGDw0KMCkiOjIpVUk4MCYcMSELMCQYV0w/aF1Qa11NVUk4VEY2MygcGhEGGRMNVks+Z11Qa1xNVEY2Vkg5MyccAwEBAQEAVUk8ZltPbV5PVkg5XEs7MiccBAIBAgEAUkU4ZVpNcGBRXEs7W0w9MSccBQIBAwIBTkE1ZFlNcWJSW0w9X1BAMCcdBQMBBAIBSz4yYVdLc2RUX1BAZ1VDMSkeBgMBBAIBSTwwYFVKd2hWZ1VDZVZFNiseBgMBAwIBSDsvX1RJe2tYZVZFZlhIOi4gBgMBBAIBSTswX1RIeGlXZlhIZVhIMSccBgMBBQMBSTswXlRIdWdXZVhIZllJLCMZBwMCBQIBSTsvXlNIdGdXZllJZFhJKyIZBwMCBAIBSjwwX1RIdGdXZFhJYldIKiEYBwMCBAIBTD0xYFVJcmZXYldIYFVHKSEXBgMCBAIBTT4yYFRIcmZXYFVHX1VHKSAXBwMCBQIBTz8yYFVJb2RVX1VHXlJEKB8WBwMCBAIBUUAyYVVJbWJUXlJEX1JCJh4VBgMBBAIBUkIzYlZKa2BSX1JCV0w+JBwUBQIBBAIBVEM1Y1dLbGBRV0w+V0s8IhsTBAIBBAIBWEY3ZVlMbmFRV0s8TEI2IBoTAwIBAgEBW0o6Z1pNal5QTEI2Rz4zHhgRAwEBAwEBXUw8aVxOZVpNRz4zQzowHhcQAwIBAwEBYVA/al1QY1hLQzowQDctHRcQAwEBAgEBZVRDbWBRYFZKQDctPjctGxUPHBIHJx4UaVhGcGNUXlRIPjctOzMqGxQPNSMNSjgmbFtJb2VWXVNHOzMqZ1tLaFpLaFtLaV1NaFtLZ1pLaFtLZlpLZ1pLY1dJYldJY1dIY1dJY1dJY1dJZFhJY1dJYldJNS8oMCojLCUfLSQdLSUeLiYfMScgNCoiNy0jNishOi8kPDAlQTQpRDgtSD0yTEE2T0Y6U0o+V01AV05BV01BVEtAUUg9SkI4RD40PDUtNS8oLSgiKSMeJR8aJR4ZJR8aJyAbKSEcKyMdKyMcLCMcLSQdMCcfNSwjOjEpPzcuQzsySEA3TUU7T0g9UEk+T0g+TEU7R0E3QjwzOzYuNC4oLCgiJiIeIBwZGhcUGRUTGhYUGxcVHBgVGhcVGRUTGBQRFREPFxMRHhoXJSEcKiciMCwmNjErOzYvPjoyQDw0QDw0PTgxOTQuNTErMCwmKiYhJyQfExEPFhMRFhMRFxQSGRYUGxcVGxcVGhcVFxQTFBIQEA4MDw0MEg8OExEPFhQRGBYTGxkWHhwYIB0aIR4bIR8bHx0ZHRsXGxkWGRYUFhQREhAODQsKEA4NEhAPFRIRGRYUGRYVGRYUGBUTFRMREhAPDgwLDQsKCgkIBgUEAwIBAwIBBAIBAwIBAgIBAwIBAwIBAwIBAgEBAQEBAgEBBQQDCwoJCQgHCwoJDQwLEQ8OFRMRFhQSFRIREhAPEQ8NDw4MDgwLDQsKCgkIBwYFAwMCAgEBAgEBAgEBAgEBAQEBAgEBAgEBAQEBAQEBAgEBAwMCCAcHEA4MEA4MEQ8NEQ8NEQ8NEg8OFBIQFRIRFRIRFRIRFBIQEQ8OEQ4NDw0MBwUFBAMCBAICBAIBBQMCBAICBAICBAICAwIBBAICBAMCBwUFDw0LCQgHEQ8NEQ8NEA4NEQ8NEQ8OEhAPEhAPEhAPEhAOEg8OEQ4NEQ4NBwYFBAMCBAMCBQMCBAMCBAMCBQMCBQMCAwIBAwIBBQMCBQMCBwYFBAMCEw0IEw0HEQwHCgcEBwUDAwIBAQEAAgEAAwIBCAYEBgUDDAoJCgkHAAAAAAAAAAAAHxkUIBoVAAAAAAAAAAAAFBAMHRgTEw0IEw0IEw0HCwgFCAYEBAIBAQAAAwEBBAIBCwkGCggGExEPEA4MAAAAAAAAAAAANCoiNysjAAAAAAAAAAAAHRgTIRsVFQ8KGxUQJiAZGhcTCwgGBAIBAQAABgQDHxwZHhsXGRcTExEPEA4MAAAAAAAAAAAAOi8nPjEnAAAAAAAAAAAAHRgTEg8MHBYQJR8YOzIpKiUfDgsIBAMCAQAACQcFNDAqLyslJyQfCwoJCgkHAAAAAAAAAAAAOC0kOy8kAAAAAAAAAAAAEQ4LBwYFaFE7MikeBAIBBAIBTkI3UkY7X049aFE7Y004MSkeBAIBBQIBTUE2UUU6YlE+Y004W0s4MCgdBgMBBgMBSz81UUU6Z1RAW0s4Vkc2LiYcBwMCBwMCTkE0UEQ6blZCVkc2VUg3LCQbCAQCBwQCVUQ0UEQ5bFdDVUg3Vko5KiMaCAQCBwQCTD0vUUQ5YlNBVko5Wkw6KCEZCAQCBwQCSTotUUQ4XlBAWkw6Ukg5JyAYCAQCBwMBSzwvUkQ4YVJBUkg5UEU3JiAYBwMCBwMCTz4wU0U4aFdDUEU3VEY4JyAXBwQCBgMBVUIyU0U4X1FBVEY4UUY5KCAYBwQCBwMCXkg1VUc5WEw/UUY5T0Q4KSEYCAQCBwMCYUo2Wko7Vks+T0Q4T0U4KSEYCAQCBgMBYEo3WUo7VUo+T0U4T0U5KCAYCAQCBgMBYk05V0g5U0k9T0U5TUM4JiAYCAQCCAQCaFE7V0g5U0k9TUM4TUM3JR8YCAQCCAQCaVE7WUk6Ukg9TUM3TEI3JB0WCAQCCQQCZ1A6Wko7UUg9TEI3TEM3JR0VCQQCCQQCZVA7Wko7UUc8TEM3ST81KB8WCQQCCQQCZlA7Wko8UEY8ST81Rj0zIhsTCQQCCAQCZlA7Wks8T0U7Rj0zRDsxHxkSCQUCCAQCZlE7Wks8TUQ6RDsxQTgvHxkTCQQCCQUCaVM8Wkw9TEM6QTgvPjUsIBoUCAQCCAQCZ1I8Wkw9TEI4PjUsPTMpIhsVBwQCBAIBZFE9W00+S0E3PTMpPDIpIhsVBwQCAAAAZFE9Xk4/S0A3PDIpV0o7VEg6VUg6VEg6VUg6Vkk6VUk6VUk6VEg6UUY6UEY6U0g7Ukg7UUY6T0Y6T0U6T0U6UEU5RDwzPjcvOjMrNS0mMSkiLyYfMScfNCkgOCwhPC4jPzElRjcpSjorTj0tTj0sRjkrQTgsQDYqPzUqQTcsQTgtQTkvQzsxRDwzRD0zQjsyQzszPDYvODIsMCslKiQeJyAbJyAaKCAaKiEaLCIaLyQbNCcdOCsgPC4iQTAjOy0hMikgLygfLygfMSoiNC0lNjAoOjQsPTcuPjgwPjgxPjgwOzUuNDAqLiolJCEdHBgVGRUTGBQSFhIQEw8NEAwKFQ0KGA8LGhAMIBQPKRgSHxUPEAoHCwkHDw0LFxUSHhwYJSEdKiciLismMi4oMy8pMy8pNTArGRYUHBkWFxQSExAOEA4MDw0LDgwKCggHCAYFCwcFDQgGDQgGEAsIFw0JEAsIBwQDBgQDCAcFDAoJEA4MExEPFhQSGBYTGhcVGhgVGxgVGBYTDgwLDgwLDgwLDgwLCgkICQgHCQcGBAMDAwIBAwIBBQMBBAIBAwIBAwIBBAIBBAIBAwIBBAIBAwIBAwIBBAIBBQMBBAIBBAIBBAICBgUEDQsKBgUEBwYGCAcGCAcGBgUEBgQEBgUEAwIBAwIBAwIBAwIBAwIBAwIBAgEBAwIBAwIBAwIBAwIBAwIBAgEBAwIBBAIBAwIBAwIBAwIBAwIBBgUEBAMCBAMCBAMCBAMCBAMCBAICBAIBBAMBBQMBBAIBBAIBBAIBBAIBBAIBBAMBBQMBBAIBAwIBAwIBAwIBAwIBBAIBBQMCBAMCBQMCBQMCBAMCBAMCAwIBAwIBBAICBAIBBAIBBQMBBgMBBAIBAwIBBAMBBAIBBAIBBQMBBgMBBQMBBAIBBAIBBAIBAwIBAwIBBAIBBAIBBAIBBAMCBAMCBAMBEwkEAwMCCQcFCggGAgEBBQQDBQQCBgUFBgQDCAYFBwUEBgQCBgMBDAsJCAYFAgEBAQAAAQAAAQAAAQAAAQAAAQAAEwkECAQCBQQDDgwJEA4KAwIBBgQCBwYEBwUDBwUECAYFCQcGBgMBBAIBFBIQCwoJAwICAQAAAQAAAQAAAQAAAAAAAQAACAQCAQAABQQDDgwJEQ4LExANGBQQCgcECAUCBwUECQYFDgsKHBkWGBYSFBIQCwoJAwICAQAAAQAAAQAAAAAAAAAAAAAAAQAAAAAAAwMCCQcFDQsIIRwWKCIbDgkECAUCBgQDCAUDExANLyokKSUfDQwKBgYFAgEBAQAAAQAAAAAAAAAAAAAAAAAAAAAAUEAwBwQCJhcKTz8vYU48Xk8/Wkw9UEAwHxkTBgMBJRcJTz8vYk88Xk8/WUs8HxkTAwIBBwQCJhcKTT0tYlA9XE4+WUo7AwIBBwQCCQQCKBgJTTwsYU8+W0w+Wko6BwQCBgMBCQQCJxgJRjcpYE49Wkw+Xk48BgMBCQQCCQUCJhgKQTQoXk0+WU0/ZlM+CQQCCAQCCQUCJRcJPzMoYE0+WEw+YE87CAQCBwQCCAQCIxYJPjMpYUw+WEs9Xkw5BwQCBQMBCQUCIRUJPTQqWks+V0o8XEs4BQMBBQIBCgUCIBUJPTQrWUs+V0o9XEs4BQIBCAQCCgUCHxQJPjUsXU4/WUo9Xk46CAQCBwMBCQQCHhMIPzYtVko9XEo9X047BwMBBQIBCAQCHhQIPjYtUkg9V0k8X046BQIBBgMBCAQCIBUJPjYtVks+VUk8Yk87BgMBBQIBCAQCIRYJPjYtX1BAVUk8Zk87BQIBBgMBCAQCIRYJPjUsWUw/VUk8ZVA7BgMBBgMBCgUCIxcJPTUsVks+VUk7Y1A8BgMBBgMBCQUCJBcIPTUrV0s+VUk7Yk88BgMBBgMBCQUCJBcIPzUqV0s+VUk8Yk88BgMBBwMCCQUCIhYHQjcqV0s9Vko8Y1A9BwMCBAIBCAQCIRUHQTYpWEw9V0o9Z1M+BAIBBgMBCAQCIBQHQTYoVkk6WEw9alQ/BgMBBgMBCAQCHxMGPzQnVEc4W04+aVRABgMBIhoTCQUCHhIGPzQnVEc3W04+ZVJAIhoTV0MwCQQCHRIGQDQnV0g3WUw9ZlNAV0MwTkQ6TUQ6TkQ6UkY6TkQ6TUM5TUQ6TUQ6TUQ6T0U6TkU6T0U6T0U6T0U7TkU6T0U6TkU6TkU6SUA1QjsyQjsyQzwzQzszQToxQjkwQTctQTUrRDUpQzQnRjcqSzwtTD4uSz0tRjosQjcqPzUpPzUoPjMnPTIlPjMmQDUnPTMnQjgsUkMzST8zPDYvPjcwPzkxPzkyPjcwPDUuOTIrNi4mNSsiNCgfNCgeOCshPDAkPDAkNy0iMiofLygeLicdLiYdLSYcLSUbLyYcLiYcLicfOzInQTgtODMsMi4pMy4pNDAqNTAqMy4pLysmKiYhIx8bHRgWGBEOGA8LGRAMIRcRIRkSFxINDgoGDAkHCggFCwoIDAwKCwkHCwkHCwcFDw0LHRsXKSYhMS0nFBIQGhgVGxkWGxkWGhgVGBYTFRMREhAODw0LDAgGDAgGDQgGEg0JEg0KDAkGBwQCBwUEBgQDBgUEBwcGBgUDCAYEBwQCBwUEDw0MFRQRFBIQBAIBBgMBBAMCAwIBBAIBBAIBBAIBBAIBAwIBAwIBAwIBBQMBBAIBBAIBAwIBAwIBAwIBAwIBAwIBBAIBBAIBBQMBBQMBBAIBAwIBAwIBAwIBAgEBAwIBAwIBAgEBAgEBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAgEBAgEBAwIBAwIBBQMBAwIBAwIBAwIBAgEBAgEBAgEBAgEBAwIBAwIBAwIBBAIBAwIBAwIBAwIBBAIBBAIBBAIBBAIBBAIBBAIBBAIBBAIBAwIBBAIBBAIBBAIBAwIBAwIBAwIBAwIBAwIBBAIBBAIBBAIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBBAMBBAMBBAMBBAIBBAIBAwIBAwIBAwIBAwIBAwIBAwIBBAIBBAIBAwIBAwIBBAIBBAIBBAIBAwIBFgsFAQAAAQAAAQAAAQAAAQAAAQAAAwMCBgYFAwIBBAIBBgMBBAMBBAIBBQIBBgQBBQIBBQMBCwkHDAoICQcGBQQDFgsFCQUCAQEAAQEAAQAAAQAAAQAAAQAABQQECwoJBAIBBgQCBgMCBAMBAwEBBQIBBwQCBQIBBwQCEQ4MExAMDgwJCAcFCQUCAQEAAQEAAQEAAQAAAQAAAQAAAQAABQQECwoJBQMCGRYTHBkVCAUCBAIBBQIBCQUCEAwJGhYSGRURExAMDgwJCAcFAQEAAQEAAQEAAQAAAQAAAQAAAAAAAQAAAwMCBgYFBQMCKiUgLyokDAgEBwQCBQIBCwYCGxUPKiQeIBsXDAoICQcGBQQDAQEASz4wKh0PJRgJSTwtaFdEcGJSZFlLSz4wHRgTFg8IJhgKTD0uaFhFb2JSZFhKHRgTAAAAAwIBKBoKSjwtaVlIb2JSY1dIAAAAAAAABAIBKhsKTD0ubF1LcWNSYVZHAAAAAAAABAIBKxwLSj0vb2FPc2RTYFNEAAAAAAAABQMBKxwLTD4wbmBPcmNTZFRCAAAAAQEABgMBLR0MUUIzb2BQcGJSa1dCAQEAAwEBCAQCLR0MUUI0cWJSbmFSYlE/AwEBAgEACAQCLR0MTEAzdGVUbWFSXk89AgEAAwIBCAQCLR0MSj80dWVVbWBSX089AwIBBAIBCAQCLBwLSj80dmdWb2FSXk48BAIBAgEABwQCKRsKSj81cmRUcmJSX048AgEAAwEBCAQCKRsKSD40bmJUbV9QXk88AwEBAgEACQUCKRsKRz4zbWBTal5QYVA9AgEAAwEBCQUCKhwKRj0za19RaV5QYVE+AwEBAQEACAQCKhwKQzowaF1QaV1QY1JAAQEAAQEABwQCKRsKRzsuZVtOaV1PZFRBAQEAAwEBBwQCJxoKUkAvYlhLaV5QZlZDAwEBAgEABwQCJRkJQTQpYFVJaV5Qa1lGAgEAAwEBBgMBIxcJMywkXVNGaV5QalpIAwEBAQEABAIBIxcIMSoiW1BEaV5PbF1KAQEAAQEABAIBIRYIMiohWU9BaV1Pbl5MAQEABAIBBAIBHxQHOi4iWE0/aV1PcmFOBAIBIhwWHRUNHBIGRTUkVko8aV1PcmNRIhwWV0g4OCgYHBIGPTAiVUk7al1PcmRTV0g4Z1pMa11NZ1pMZlpMZllMZlpMZlpMZ1pMa11NYVZKYVZKYVZKYVZKYVZJYVZKYVZKYVZKYVZKXUk0QjkvQjsySUE4T0Y9U0tAVk1DWU9EWE5DWE1BVko+UEQ5TEA0ST4xRzsuRDgrRDcpPzQnQjcpRDgqQzcpQjYoQTUnPzQmOS8jPTInVEIvOTEnOTMsPzkxRj83TEQ7UEg/UktBU0tBUUk+T0Y7S0E3RTwyQDctOzIpNi4kMiogMCcdLycdMyofNCsgMSgeMCcdLycdLCQbKyQcOS4jMysiJiIeKSUhLysmODMtQTs0RT84SEI6SEI6RT83QDs0PDcwMy0oKyUgIx8bGRYTDw0LCwkHCwgGFBALFxINDgsICwkGCwoIDAoIEQ4MGRYTIB0ZGxgVJCAcJyQfODMtPjkyQjw1Qz42Qj01PzozOzYvMy4oIyAbIB0ZFxQRDw0LCQgGCAYEDAkGEQ0JDwwICggGCQcGCQcGCgkHEA0LFRMQDw0LBwQDDwwKHxwYFxQSLywmODMtOTUuOTUuODQtMCwnFxUSHxwYDgwKBwQDCAUDCAUDBwUDCQUDCgYDCgYECAUDCAUDBwQDBwQDCAUDCAUDBwQDCAUDEA4MEA4MFhMQHxwZIR4aIR4aIR4aHx0ZFhMREA4MEA4MCAUDCAUDCQUDCQUDCQUDCQYDCQUDCQUDCAUDCAUDCQUDCQUDCQUDCAUDCAUDNCkgGxUQBgMBBwMBZFNAWU0+QDcuNCkgMikgHhYQCAQCBwMCZlRAWUw+QTgvMikgNCshIBgSCQQCBwQCaFVAW00+QzowNCshOC4lIRoTBwQCCAQCZFI9W00+RTwyOC4lPDIpIhsVCAQCCQQCYlA7WUw9SD40PDIpQjctJBwWCAQCCQQCYU86WUs8S0E3QjctRjsxJR0WCQQCCQQCY086V0o7UEQ5RjsxSj80JR4XCQUCCAQCZFE6VUg6UUY6Sj80T0M3Jh4XCQUCBwMBYE04VUg5U0c7T0M3UkY6KCAYCgUCBwMBXUs3Vkg5VUk9UkY6V0k8KSEaCQQCBwQCW0o2U0Y3V0s/V0k8WEo9LSQbCQUCBgMBWUg1UEQ2W05AWEo9Wkw+LyYdCQQCBgMBVkUzUEM1W05AWkw+WU1AMCcdCAQCBwMCU0MxUUQ1W09BWU1AWEw+LyYdCQQCBwQCUUEvTkI0XFBCWEw+Wk0+LiYcCAQCBwMCSz0sTUE0XVBCWk0+WUw+MCcdCQUCBgMBRjkpTUI1XVBCWUw+Vks9MygeCQQCBwQCQjUnTEI1XVBCVks9Vkk7MygdCAQCBwQCPjEkS0A0YlRDVkk7Vkk6NCoeCAQCBwQCOi8iSj8zbVpGVkk6V0g4MCcdCAQCBwQCOi8jSj80aFZDV0g4Wko4NCoeCAQCBgMBPDElSkA0YVJBWko4XEs5NiseBwQCBQIBPzMoTEE2YFFAXEs5VUY1MigdBwMCBQIBQjYrTUI2X1A/VUY1VEU0MikdBgMBAwEBQzgsUEQ3X1A/VEU0Wk0/ZVJBWkw/WEs/WEw/WEw/WUw/XE4/ZVNBXE9AXE9AYlNDXE9AW05AXlBBWk5AWk1AWk1AKiMaJh8XJh8YKCAZMSceMiojOTEpPzcuQzsySD81SkA2SkA2SkA2S0E1SD8zRz8zRDktQzcqQjYoRDgqRjkqQzcpQDUnPTQnOC4iMSgeKCEZGxYQHRcRHBcSIRsVJyAaLCYgNC0mOTIrPjcwQjoyQzwzQzszQzsyQDgvPDYtNi8mMSkgMCceMCgeMikfMykfMCgdLiYdKyQbJyAXIBsUEw8LCgcECQYDCQYEDQoIFBEPHBkWJCAdKiYiMCsmMy4pNDAqNDAqMi4oLiolKSUgGxgVDQwKCQYECggFCgkHDAkGDAkHCgkHCwcFCggFCggGCgcFBQMCBgQCBgQCBwUECwkHDw0LEhEPFRMRGRYUGhgVGxkWGxgWGhgVGBYTFRMRDQwKBgUEBQMCBgQDBgUECAUDBwUEBgUEBgQCBgUDBgUDBQMCAwIBBAMBBAIBBQMBBAIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBAwIBBAIBBQMBAwIBAwIBAwIBBAMBBAMBAwIBAgEBAwIBAwIBBAIBAwIBAwIBAgEBAgEBAgEBAgEBAwIBAwIBAgEBAwIBAgEBAgEBAgEBAgEBAwIBAwIBBAIBAwIBAgEBAgEBAwIBAwIBAgEBBAIBBQMBAwIBAwIBAwIBAwIBBAIBBQMBBAIBAwIBAwIBBAIBAwIBAwIBAwIBBAIBAwIBBAIBBAIBBAIBBQMBBAMBBQMBBAIBBAIBAwIBBAIBBAIBBAIBAwIBAwIBAwIBAwIBBAIBBAIBAwIBAwIBBAIBAwIBAwIBBAIBAwIBAwIBAwIBAwIBAwIBBQMBBQMBBAIBBAIBAwIBAwIBAwIBBAIBCQcFFhINFhIOEQ4LCAcFAQEBAQAAAQAAAQEAAgEAAgEAAgEABQQDCQgHDAoIDgsJBQMBCwgGIBcOEA0JDwwICwkGCQcFFREMFREMGRYSEQ4LCAYEAgEBAQAAAQAAAgEAAgEAAgEAAgEBCQcFDwwKFREOFhIPBQMCEQ0JMiQVDwsICwcFCQcFFREMIBsWJB4YGBURDw0KBgUEAgEBAQAAAQAAAgEAAgEAAgEAAgEBCQcFDwwKFREOHRgUGxYSFxINMiMVDAkGCAQCDwoHIBsWOzMrNS0lEg8MCQcGBAMCAQEAAQAAAQAAAQEAAgEAAgEAAgEABQQDCQcGDQsIIx4ZLSYfHRcRHxYNCgcECQUCFhAKOzMrBAMCCAcFBwUDBgQCBAIBBgQCBAIBBAMCBAMCBQMCBAIBBAIBBQIBAgEBAQEABQQDBwUDBQMCBAIBBAIBBAIBBAIBAwIBAwICBAIBAwIBBAIBAwIBPjEnQDIoPzIoPzInTz0sSjkqPzInQDMpRzgrW0YxSDgrQDMoQDMoPzIoOC0kOy4lPTAnOy8lQjMnRjYoPzEmPTAmQDMoTDssTTwsQDMnOy8lPDAmX0o3YEw4RzgpXUk2LCIaLSMaKyEZKB4XGAwGFwwGGAwGGAwGGAwGGAwGGAwGGAwGGQwGGg0GGw0GGw0GHA4GHg8HGAwGFwsGGAwHGAwGGAwGGAwGFwwFGAwGGQwGGQ0GGg0GGw0GGw0GHQ4HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACggGDQsJDAoJDQsKDQsKDQsKBgUEBgUDBAMCCAcGCQgHCQgHCQgHCgkICAYGAwIBKiAYKiAYLCIaLSMaLyUbMScdMSkfOS0iJBsVJRwUJh0WJx4WKB4WKh8XKSAYJh4WGAwFFwsFGAwGGAwFGQ0GGQwGGg0GGg0GGw4GGw0GHA4GHA4GHA4GHA4GHg8HHQ8HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWUc0WUk2XEs3Wkg2WUY0WEQyWEQyX0o2MyUaSzsrT0AvTT4uSzwsTDsrSzoqSjoqAgEBBQMCBwUFCAYFBwUEBwYFCQcGCAYFAQEAAwIBBQQDBgUEBgQDBQQDBwUEBgUEHg4HHg8HHg8HHg8HHw8HHxAHIBAHHxAHIRAHIBAHIRAHIREHIRAHIRAHIREHIhEIVUMxUkAvWEQxXEYyUT8uV0UzVkQxRDQlSTcoTTopSjgoPC0gAwIBBAIBBQMCBQMCAwICAgEBAgEABAIBAwIBBAICAwIBAgEBAgEAAQAAAwIBAgEAOS4iPDAkJBsTOS0iHw8HHw8HHxAHHxAHHxAHHxAHIBAHHw8HHxAHHxAHIBAHIBAHUj8uUT8uTj0tTTwsTz4uV0UyMyQYTDknRjUmRDMlQDEjTz4tAgEBBAIBBQMBBAIBBgQDBgQDAQEAAwIBBAIBAwIBBAMCBgQCXko2YEw4YU04RzcoAgEAAgEAAQEAAwIBIRAHIRAHIRAHIRAHIBAHIhEIIRAHIRAHIRAHIRAHIRAHIhEITT0tSjsrSjsrSjssSz4vVEMxIRsUNisfNSofNSofNiwhMyogBAMCAgIBBAIBAgEAAQAAAgEBAgIBAgIBAgEBAgEBAAAAAQAAOzAkPzQnQjYoQzcoQzYnOi8jLyceOzElPzQnQTUnSzsqPjIlHxAHHxAHHg8HHw8HIBAHIRAHIBAHHxAHHw8HHw8HIBAHIBAHEQkFEgkFEQgEEAgEEgoFDAcEHhAJGQwHGAwGFwsGGAwHGw8JCQYECAYFCAUEBgMCBgQDCAYEBgQCBgUDBgQDBQMCBQMCBQMCFQsFFgwFFgwFFwwFFwwFFAoFGQ0GGAwGGAwGGAwGGQ0GGAwGMykeQjUnRTcpRTkrRTcoSjssHBMNLiMZNSgeNSkfNSkeMSUbOS8jPTImQTUnPDIlPDElOS8jKyQbOC4jPDIlOzElOS8jNy0iEQkEEwoFFAoFFAoFFAoFDwgEGAwGFgwFFwwFFwwFFwwFFwwFLiceKyUcLCMaIhwVMCccPDAiHBUPMCYbXUo3XEk2W0g2W0g1Wkg1W0c1XUo2XUk2W0g1XEk2Wkg1W0o3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALywjFBMQNi0iIB0XIBkTNSofFRAMLyYcPzQnPjMnPzQnQTYoPjMmPjMmPDImPjMmPjMmPzQnPjQnPDIlEAgEEQgEEAgEEAgEEQgECgUCGw0GFwwFFwsFFwsFFwsFGAwFXUk2XEk2XUo2W0g2Wkc1W0k2W0g1XEk2XEk2XUo2Wkc1WUc1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAALSUcFBAMMCgfHhkTHhgSNCkfFBAMLSQbNSsgMScdLiYcLSUcLSUcMyogFxMOJB0WIhwVIRsUIBsUHxkTGQ0GGg0GGw4GGw4GGw4GGA0FHA8GGg4GGg4GGw4GGw4GHA4GXUo2XEs4Xkk2XEk2AAAAAAAAAAAAAAAAPDEkOC4jPjMlOzAjHxkSNSofFBAMLiUbAwEBAwEBAQEAAgEAAwEBAgEABAIBBAIBWUg1W0s4Wkg1W0k2AAAAAAAAAAAAAAAAMCcdFRENNCsgIBoTNisgNywgNSofNiofAwEBAwEBAQEAAgEAAwEBAgEABAIBBAIBYEw3W0g1XEw5W0k1AAAAAAAAAAAAAAAANSwiNS0iNCshNCwiAgEAAgEAAgIAAgEANiwhNSwhNi0hNiwhAAAAAAAAAAAAAAAATT4vT0AwSz0uTT8vAAAAAAAAAAAAAAAAUEAvUUAvUEAvUUAwAAAAAAAAAAAAAAAAV0g2Vkc1VkY0VUg2AAAAAAAAAAAAAAAALicfLicfLigfLigfAgEAAgEAAQAAAQEAUUQzUEExUkMzAAAAAAAAAAAAUUExUUMyUUIxAAAAAAAAAAAAOysfOysfOiseOysfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKBwUKBwUKB0UKB0UPC4iPy8iPC4iAAAAAAAAAAAAQDAjPzAjQDAjAgEAAQEAAgEAWUc0WUY0Wkc0Wkc0AAAAAAAAAAAAAAAANSkdGRINOi0gJBsTJBoRPCwdGBELNScaOCsePzEiGRMNJh0UGg4FEgoEKhcIJhUHHg8HHA4GGw4GGw0GGQ0GGAwGGAwFGAwGHg8HHA4GGw4GGg0GGQ0GGAwGFwwFFwwFHxAHHQ8HGw4GGg0GGQ0GGAwGGAwFGAwGHw8HHQ8HHA4HGg0GGQ0GGAwGGAwGGAwGHg8HHQ8HHA4HGg0GGQ0GGAwGGAwGGAwGHg8HHQ8HHA4HGg0GGQ0GGAwGGAwFGAwGHg8HHA4GGw4GGw0GGg0GGAwGFwwFFwwFHw8HHQ8HHA4GGw0GGg0GGQwGGAwFGAwFIBAHHw8HHQ8HHA4GGg0GGg0GGQwGGQwGIBAHHxAHHg8HHQ4GHA4GGg0GGg0GGg0GIREHIBAHHw8HHg8HHA4GGw4GGg0GGg0GIREHIBAHHxAHHg8HHQ8HHA4GGw0GGw0GIREHIBAHIBAHHxAHHg8HHQ8HHA4GGw0GIhEIIRAHIBAHIBAHHw8HHw8HHQ8HHQ4HNzAoUUg9XFJGZFlMaV5RbWFTbmNUbWFTaV5QZFhLXVFETkQ6JyIdUUg8WE5CZlpNbmJUdGhZeW1de25eem1dd2pacWRVaFtNXFBETUM5Wk9DYldJbmJUeGxcgHNjhXhniHpohnhngnVjfG5dcWRVZVhKWE1BW1BDZFhLcGRVe25eg3ZliHtqi31rinxqhnhmfnFgdGdXZ1pMWk9DV01BYFVJbGFTdmpbfnJig3ZmhnlohnhngXRjem1dcWRVZVhLWE5CTkU6WU9DY1lMbGFUc2dZdmtceG1eem1dd2pacGRVaFxOW09DUUc8KyUgUEY8W1JGZFlNbGBSbWJUbWJUb2RWbmJUal1QY1dKV0xAOTIqDQYDCwUDCwYDCwUDCwUDCgUCCwUCCwYDCwYDDAYDDAYDDAYDDAYDDAYDDAYDDAYDDAYDCwYDDQYDBgMBBwMCBwMCBwQCBwMCBgMBBwMCBwMCCAQCBwQCBwQCBwQCBwQCCAQCBwQCCAQCBwQCBwQCBgMBNCkhMCUeLyggMyYdNSsgPDMmPDEkOzMnOC4jNy0iOC0jOi4kOi4lPDAnQDMpQDMpPjEoPS4lNCkhNCghMCQcLicfMSUcNCofOzEkPTIlOjAkOC0iNyshNiwiOS0jOS0kOzAnPzMpQDMpPTEnPC4lNCghNCghLyQcLiceMCUcNCkfOy8jPjIlOi8jNy0iNisgNSshOCwiOS0kOzAnPzIpQDMpPTAnPC4kNCghMCQcKyQdJhwUKh8XLigeNywhOS4iNywhNCogMCYcMScdMiceNCkfNywjOy4lPDAmQDInNiohMCQcMCQcKSIbJRoTKB4VLSYcNSofOS0hNiwhNCofLyUcMScdMiceNCkgNywiPC8lOy8mPjAmNSkgMCQcLiMbJh0WIhgQJBoSKSEYMSYcNywhNisgNCkfLiQbMSYdMiYdNSkgNysiPDAmOy8lOy4kNSgfLiMbLSIaJBoTIBYOIhkRKB4WLyQaNSofNisgNCofLyYdMiceMyceNiogOCwiPjEnPS8mOy4kNikgLSIaKyAZIxkTHxUOJBoSKiAXLiQaMygeOC0hNisgMishNCgfNikfNysiOS0lPzEnPzEnPC8lOSwjKyAZKh8YIhkSHxUOJBsTKyAXLiQbMScdNywhNiwhMywiNSkfNyshOS0jOy8mQDIoQTMoPTAmOCsiKh8YJx0WIhgSHhUOJBsTKyEYLyUbMScdNCkeNSogMyogNSogNywiOi4kPTAoQTQqQTMpPTAnNCgfJx0WJxwVIRcRHxYPJBsTKiEYMCUbMScdMicdNisgMykeNSogNywiOi4kPTEoQTQqQDMoOy8mMCUdJxwVJRwVIRcRIRYPJRsTKiAYLyUbMScdMScdOi4iMygeNCogNishOCwiOy8nQDMpPzInOCwkLyQdJRwVHxYRHRIMGxEKHBMMIx0VKR4VKiAXLCEYKB8WJx0VKh4WLiIZMiUcMSYdMyceMyYeLSEaJBoUHxYRIxkTHRQOFw4JHhQOJBsTLCAXLSIZLSIZSjkmKyEYLSMaNSkgNCggNiogOS0jUT0qMiYeKiAYIxkTIxkTHRQOFw4JHhQOJBsTLCAXLSIZLSIZSjkmKyEYLSMaNSkgNCggNiogOS0jUT0qMiYeKiAYIxkTJhsTHhQPGA8JHRMNJRwUKyIZKyIZFw0ILyUcLiUcKyIaGBEONyshOy4kPzEoNysiJRoTKiAZJhsTJBsTIhkSGQ8KGxINPTAmOy8mPC8lOi4lJBsTJRsUGxIMKyAVKiEYLCMaIhkSJBsUBgUEDgwKAgIBBwUEFQoFFgsFFQoFFAoFFg0HFw0IFAoFFAsGUT0pQTImOi0hPzAjKR8XLCIZHRMNIBgRNyshQDEkNSkfNyshCwYEDQcEBwUDCgcFDQoIEQ0NBwUECgcGCwgHCwYEEg4MDAkHCQUDCwYDBAIBBgMCDwcDDgYDDQYDEAwLDQoJEQ0MDgcEDQcEDQcEEAwLDQkIDwsKHxQNIRYPHhMMIRUOLCEZLiIaLCAZLCEaHxUPHhQOKBsTHxUPIRcQIRcQIxgRIhgRGQ0HGQ4IGg4ILiIaMCMbLyMbKB0VJx0VKB0VRDEgMSQaMSQaDAgGDwoGDQgFDwoGEQwIEw4KFA8LFRALFA8LEw4LFA4LFxAMGBENGBIOGRMOGBIPFhANEg0KDAgGHBMOGRALFg0IGRAKHRQOIRcRIhkSIxoTIhkSIBgSIRgSJhwVKB0WKB8YKh8YKB8ZJRsVHxYRHBMOJh0XHRYRIBgRIxwUKCAYMSYcMCkfMigdMSgeRTYmQDIkOC0jOCwiPDAnRDYrPTEoPC4jLyUdJh0XJR0YHhYRIBgRIxsUKCAYMigdMCcdMigdMSgePC8iOjAkOS0iNywiOy8mQDMpOy8mQzQmLyUdJR0YLiIaKB0VJRoTKiAXMCYcNywgOS4iQDIjMikfKyIaLCMbLyQcMSUcMicfNiohNisjNiohMyceLiIaLCEaKR0VJRoTKB4WMSYcNywgOCwhUj0nMishLCIZLSMaLiQcMSYdMyggNiohNisiNyoiNCceLCEaNysiMSYeLyUdMCYdNywhOjAkPDAkPDElOS8kOS8kOi8lOy8lOS4lQDMoQTMpPzMqPzIpPC8mNysiNysiMSYeLyUdMCYdNiwhOzAkOzAkPDElOS8kOi8kOjInOS4kOS4lPjIoQDMpQDMqPzIpOy8mNysiEgkEEAgEEAgEEAgEEAgEEAgEEAgEEAgEEAgEDwgDDwcDDwcDDgcDDgcDDgcDDgcDDwgDEAgEEgkECAQCCgUCCgUCCgUCCgUCCgUCCgUCCgUCCgUCCgUCCQUCCgUCCQQCCQQCCQQCCQQCCQUCCgUCCAQCSjwtUUEwVkY0Xk06X046X005Yk86VUU0Tj8vRTkrPjImOS4kNishMygfMiceMSgfOC4jOS8kSjwtQjgrTT4uWUg1Xk05Xk05Xkw5X005VUQzTT4uRDgqPDAlOC0jNishMigfMygeMScfOS4iOS8kQjgrQDcrSjwtW0k1Xkw4Xkw5Xkw4Xkw4VEQyTD0uRDcpOy8kOC0iNishMiceMygeMCceOS4iOS4jQDcrOS4iQjotSkEyVkQyV0Y0VkQyV0UzSzwsQjUnOC0hMygfMSYdMiYdMCUbMCUcPjAhNyofNSogOS4iOS4jQTcrSkAxVEMxVkUzVUQyVUQySzssQjUnOCwgNCkfMCUdMSYdMCQbLyQcOi0fNCkeNCogOS4jODInPjMmSz0uUkAvVUMyVUMxUkEwSTorQjQmNiofNSogLiQcMCQcMCQbLiQcMiccLyUcMigeODInNzIoPjIlTT4tU0EwVkQyVkQyUkEwSjssRDYoOCwgNSogLSMbLiIaLCIaKiEaKiEZKSEaMSgfNzIoNzIoQzYoUkEwV0UyWkg1Wkg1V0YzTj8uSDkqPS8jMykfLCMbKh8ZJh0XJBwWIxwXJB0XMisiNzIoNzEnRjgqU0QyWkg0Xks3XUo3Wkg2UUEwSzwsPzIlNCogLCMbKB4YIxoVIBgUHxkVIhsVMSsiNzEnNy4jRzkrUkU0XEk2YE05X0w5XEo3U0MyTD4uQTQnNiwhLSQcJx8ZIxsWHxgUIBkUIxwWLygfNy4jNy0iRzorU0U0XUs3YU46ZVA6XEo3VEQyTT4uQTQnNy0iLyYeJx4YIxsWHxgUIBgUJBwWMCYeNy0iNy0iRzkrVkYzXkw5X005bVU8XEk2VEMyTT4uQTQnNSshMSgfJx0WIhoWIBkUIBgTIxwWMyceNy0iLSMZNSsgPS4hRTUmSTgoSDcnRTgoPi8iNSgcLiIYKR4WJRsVIxoUIBYRHRURHBMOHRUQIxoSLSMZMigdOi0iRjcpTz4tUkEwU0EwTz8uSTkpQTYoMycdLyQcKiAYJBsUIxkTHxYRHRUQIRkSKB8ZMigdMigdOi0iRjcpTz4tUkEwU0EwTz8uSTkpQTYoMycdLyQcKiAYJBsUIxkTHxYRHRUQIRkSKB8ZMigdNSshOi8jKx4UV0UzW0k2Xks3VkQzGg4HOy4iPTAkMSYdFg4LIhkUIhkTIBcRGxQRGhQQLCMbNSshTz4tVkUzLyAWOywfHxYRHxcSFQ0JGhIOLiUbLSMbHxUOIhkSOCwgOi4iJBoSKyAXCAYECwkGBwUDDQkGGg0GGAwFHg8HHA4GRzgpTT0tOCodNykdGRMPGhQQFA0JFg8LSTorTj4uLSAWPS4hJx4WKR8XIBcRIxoUDgcEDwgEBwQDCgUDDQkICwYEGBEMCwgGDwgEDgcDDQoHDQgFCgYEDAcGCQcGBwUEEwsGEgkFFAwHDAgIDAcHDQgHEgkFEQkEEwoFDAkIDAgHDAgHOiodOikdOiodOyodHxURHxUQHxUQHxUQJRoTKBwUJBkSJxwUKBwTKBwTKRwTKBsTVT4oQTAiQTAiGxIOGxIOGxIOQDAiQDAjRzYmIxgSJhkSJBkSEAwJHBUPHhYQIBgSIhkSJBoTIBgRHhcQGRINFhALFQ8KEQwIEQwJEAsIDwoIDwoHEAwKEQwJEAwJJx4WLyQaMyYaNikeOSsfPS0gNikdMyYbKh8WJRsTIxkSHRQOHBQQGxINGhENGRAMGhMQHBUQJx4WOzElSTwtW0g0Xks4alY/Y1A7XUw4V0c1T0AwRDgqOC0jLiUdKB8XIxoVHhgTHhgTJR8YLiYeOzElOC4jSTwtZ1A3YU05ZFI9Yk87XUw4V0c1T0AwRTgqNSshLyYdJx8YIhoWHhgUHhgUJR8YLyceOC4jPC8iPjElSTgqTT0tV0QxUkEwTT4uSTorPzIlNysgNysfNCgdMSYcMiceMCUcLyUcLyUcMykfPC8iPC8jQDElRzgqTD0tYUo0UUAvTT8vRjgqPjIlNSofMygdMiYcMCUcMiceLyUdLiQcLiQbMigePC8jRTgqUkMyVUU0XEs4Yk87X046X006WEg2UEIxSDstRDcqOS4kOCwhMygfMiggMSsiOi8kOzElRTgqRjkrUEExVUU0XEs4ZE86YE47XUs4W0o3UEExSDstQjYpOS8kOCwhMigeMScfMjAnQjUmPTImRjkrDQYDDAYDCwYDDAYDDAYDCwUDCwYDCwYDCwYDDAYDDAYDDAYDDAYDDAYDDAYDDAYDDAYDDAYDDQYDBgMBCAQCBwQCBwMCBwQCBwMCBwMCBwQCBwQCBwQCBwQCCAQCCAQCBwQCCAQCCAQCCAQCBwQCBgMBOi4kOi0iMCgfJh8YIBkTFRANGBAMGxQQIxsVLCMcMiggOC0kOS4mPjMqQDMqQTQrQTQqPjIoOi4kPC8lNywhMiogJx8ZHxkTFRAMFg8LGRINIhoUKiIbMiggNywkOS4mPzQqQDMpQjQqQjQpPjEnPC8lPS8lNSohMysgJyAZHxkTFRAMFg8LGRELIhkUKSEaMScfNywjOS4mQDQqQDMpQjQqQjMoPjEnPS8lNyshNCgeKyIaJBwWGxQPFw8KGA0IGBAKGhINJhwVLiMaSzgnOSwiOS0kRzUnQTImPC8lOy0jNyshNysgMyYcKSAYIxoUGhMNFw4KGA0IGA8KGxMNLSEWLSMaRTQlOCsiOi0kSTYoPzEmPC8lOywiNysgNikeMCMZJBoTIRYPGRALFg0IFw0IFw0IHBMNOSgZKyEZOSwgNiohOi0kTDkpPC8kPC4jOSsgNikeNCcdLSAWIhcPHhIMGA4IFgwHFg0HFg0IHBMOOCgZLCIaMygfOCwjPC8lSzkpPC8lPC4kOisgNCcdLyIZKR4VIxcPGxEKFgwHFwsGFAsGFw0IHBMNLCAXLiQbNSohOy8mPzIoRTUpPzEnPzAlPC0iLyIZLSAYJRsTIRYOGA4JFQsGFgoGEgkFFw0IGxMOJBwVLyUdNywiPTEnQDMpQjQqQTMoPzEmOishLSAYJhwVIhcRHBILFgwHFAoGFAkFEgkFFg0IGxQOJhwWLyUdNywkPDEoPzMpQzUrQTMpPC8lMiUdJhwVJRsUIBYPGRAKFQsGFAoFEwkFEwkFFg0IGxQPJh0WLyUdNywjOzAnPjIoQjQqQDMpOi0jLSEaJRsUKRoSIBYPGhALFQsGFAkFEwkFFAkFFw0IGxQPJRwVLyQcNSohOi4lPTAnQDIpPjEnNiohKyAZKRoSIBYQHhILGg4IFwsGFgsFFwsGFgsFFwwGGg8JJB0VJx0VUTslMSUdMSYfMycfMCUcLSAYJRoTIBYQIhgTHhMNGQ4IGAwGGQsGFgoFFwsFGA0IHRIMKCAXLCEZMSYeNSohOSwiOCwkOCshLyMcKB0WIhgTIhgTHhMNGQ4IGAwGGQsGFgoFFwsFGA0IHRIMKCAXLCEZMSYeNSohOSwiOCwkOCshLyMcKB0WIhgTQC8dHhQOGg8JFAoFFQoFFQkFFAkFFg0IHBMMJRsULCAYHxYQNisiPDAnPjEmNCkhIhkSJRsVQC8dFQoFFwsGFQoFFgsFPTAmPjEoOS0kOy4kHxUPIhgRFw4IGxINIBcRIhkTGhIOGhINCgYDCwcEBAMBBwQCFQoFFgsFEwkEFQoFFgwGFwwGFQsFFQsFNSgfRDIkLiQcMyceFgwGFQwHFAoFFQsGRTUmQTIkPzEkWkMsCwYECwYDDQoJCAUEDgwNDgsKBgUGCQgIDQgFDAYDEg4LDAgGDAkICwcFCAYFDgsJDgcDDgcDDwcEEAwNDgoKEAsLDAcDDAcDDAYDEAwLDQoJEQ0LFwsFGAsFFgsFFwsFLCEaKyEaLCIbLCEaIBQNIhYPIBQOHxQNHBINHBINHBIMHhMNGA0GGAwGGAwGLSEZLiIbLiIbFwsGFwsGGAsGLSIaLCEaLSEZDAgGDgkGDQcECwYDCwUCCwUDCwYDCwYDDAcEDwsHEw4LFhAMFxINGBIPGBIPGBIOFQ8MEw0KDAgGHRQOGA8KFgwHEwoFEwkEEwkEEwkFEgkFFAwIGhINIBcSJRsUJx4XKR8ZKR8ZKB4XIxkUIBYRHRQOJx0VHBQPGBAKEwoGEQkFDwcDDwgEFA0IGxUQJh0XLSQcNSohOC0lQDMpRDYsPjEnNikgLSIaJx0VJBoUHBQPGBALFAoGDwgEDwcDDwgEFA0JGxUQJx4XLiQbMykhOC0kPjEnQDMqPS8mMyceKyEaJBoUNCkfMSceLCMaIx0WHxgSGxQPGhAKGxALHBMNIhgSKR8XLyQcMScfMicfNSkhNSkgOi0iNiohNCkfNCkgMSceKyMaIxwVGxUQGBENGxEKGQ8KGxMNIhkSKiAXLiQcMScfMScfNCkgNikgQTAjNyshNCkgPTEmNisiMSgfKCAYIBoUGRMOKBwRIBgTJh0XLSUeMyggPjEmOi8nSzosQjQqQTUrQjUrQDMpPTEmPjEnNywiMCceKyIYIBoUGRMOPCoYHxcSJx4YLCQdNCkgOi4mOi8oQzUqQDMqQzYrQjUqPzMoPjEnEwkEEQkEEQkEEQkEEQkEEQkEEQgEEQgEEQgEEQgEEQgEEAgEEQgEEQkEEQgEEAgEEQgEEQgEEwkECAQCCwUCCwYCCwUCCwUCCwUCCgUCCwUCCwUCCwUCCgUCCgUCCgUCCwUCCgUCCwUCCgUCCwUCCAQCSjwtTj8vWEQzWUg2X087b1U8WUc1VEQyTT4uRTgqPDAkNCkfLCIbLCIaLSMaMCYdNiwiQDQoSjwtRjkrTj4uU0MyWEc1Yk86Yk04Wkg1U0MySzwtQjUoOi8jNSogLCIaLCIaLCIaMCYdNiwhQTQoRjkrRTgqTT0uUUIxWEc1Y1A6W0g2W0g1UkIxSzwsQTQnOi4jNisgLCIZLCIaLCIaMCceNisgQTQnRTgqPzotRDosSzwrUEAvV0UzVEIxUkAvTDwsSDgoOy8jMicdKB8YJhwWKB4XKiAZLCIZMigeOy4hPzotPjgsQzgrSzsrTz8vVUQyU0IwUT8vSzssRTYnOy4iMCYcJx0XJRwWJx0WKR8YLCEZMSceOS0hPjgsOjAkQTYoSTorTT4uUkEwU0EwUT8uSzorQTMlOSwhLSMZJBsUIxoVJRsWKB0WKyAYMSYcNiofOjAkOzAkRTkqSTsrTj8vU0IxXEczUkAvSzsrQTMlOSwgLCEYIRgSIBgUIBgTJBoTKB4WMCUbNCkeOzAkQTosS0ExSz0tUUExV0U0a1I4VUMyTj0tQzUnOS0hLCIaHxcSHBQQGhIOHRQQJBsUMSYbMykfQTosQTosTEIyTT4vVEMyW0k2bVQ6WEY0Tz8vRTcpQTIjLSMbHRcSGREOFQ4MGBAOIBgSLSQaMCceQTosOjEmSDwtTj8vVUQzXks4Y044WUc1UEAvRjkqTjsnLSQbHRcSGBEPFA8OFg8OHBYSJh8XLSUcOjEmOS8kRTgrT0AwV0U0Xkw5XUo3Wkg1UUEwSTsrTjsoLSQbHRcSFxEOFA4OFA4NGxQRIhwWKyMcOS8kOS8kRDgqUEEwWkY0XUw5Xks3Wkg1UUEwTD0tQjQlLSQbHRcSFxANEw0LEw0LGxQRJB0YKiMcOS8kLCIaMygdPC4hRzcnSTUmRzUmQzMlPy8hNikdLCAXIRYQGxELGRANGQ8MFw4KGQ8MHxYRJhwVLCIaMCcdSzsqQjUoSzssU0MyUT8uTj0sRzcpQjQmMywiJBsTHRQPFg4KFw8NFw4KGA4KIRkUPC8hMCcdMCcdSzsqQjUoSzssU0MyUT8uTj0sRzcpQjQmMywiJBsTHRQPFg4KFw8NFw4KGA4KIRkUPC8hMCcdNSsgNCofIxoTVEMxV0UzWEY0VUIxJhoSQDMlOCwhKSAZFg0KFQ4NFhAOFAwIFQ0KGxURMCceNSsgTTwsV0MyMCAWOysfFA0KFQ4MEgoIEwwKLiYdKycfIRYQIxsUOiwfPjAiIBYOKh8VBQMCBAIBCAUDCAUDGg0GGQ0GHQ4GHA4GQzUoSzsrMiQaNSccFxENHRYSFgwIFw8LVEAsUD4tMCIWQjEiFQ4KFw8KEgoGFAwJDwgFEQkFBwMCCgUDCQYFCQYGBgMDCAUEDAcGDAcEBgQDDAgFCQUDCgUDBgMCBgMCFAsHEwoFFQwIDAcGDgkIDQcFEwkEEQgEEwkECgYDCwYEDAcGOSkdOikdOSkdOSkdGQ4KGg8LGg8MGQ4JJhsTKB0UJxwTKB0UJRgRJBgQJRkRJBgQOi8jOiwhPC4hGxELGxEMGxEMPC0gPC0hPC0gGhALGhALGg8JEQwJHRUPHhYQHhcRIhoTIhkSIBgRHRYPGhMOFQ8LEAoHDgkHDAcFDQcFDQgHDQcFEAsHEg0KEQwJJx0WMiMZMyUbMyYcOiwfOSoeNigdMSQaKyAXIxoTGhEMFw8MFAwJFQwJFQ0MFQwJGhINHxYRJx0WOjAlSDssUEMzWUg2XUs4XUs4WEc1U0MyTT4uRDUmMykfIRsVFhIPDwsJEw8NGhYTIh0XLSYeOjAlOzEmRTkrUEIyWUo4Xks4XUs4WEc1U0MySz0tTjsnNSsfHhkUFhEOEAwLEw0LGhYRIx0XKyQcOzEmOy8jQzYoRTkrVUIvUEAvTz4uTTwsRzgpPzEkOSwgNysfLSIZJx0VKyAZLSEZOyodOCsfOy8iOy8jPzAjRjkqRDcpZk00Tz8vTz4uTTwsRjcpPzEkOSwhNCgeLSIaJx0WKyAZLCEZMyYcNCkeOy4iPzAjSTssTkIyWkk2Wkg2Xkw5ZVE7WUk3WUc0Xko0SDosPjIlNywhNSgdKiEaKyMbMSgfOi8jTT8uSTssSjwtUUIxW0s3W0k2XEs4X005WUg2Xks2V0c0STssPjElNSogRDIgKSEaKyIaMigfOC0iRTkqSjwtEAgEDgcDDQcDDgcDDQcDDQcDDQYDDQcDDgcDDgcDDgcDDgcDDgcDDgcDDgcDDgcDDgcDDgcDEAgECAQCCQQCCQQCCAQCCAQCCAQCCAQCCQQCCQQCCQQCCQUCCQQCCQQCCQUCCQQCCQQCCQQCCQQCCAQCWEc2WEc1VEMzTT8wQzgqOy8kLCQcJh0XKR8YLCMdMCcgNiwkOi8nQDMpTj0vTTwvV0U0V0U0WEc2WUc1V0Y1U0MzTD4vQjgrNiwhKSEaJRwVJx4XLCMdMicgNSskOS4mPzMpTjwtTDsuVEIyWEY1WUc1WUc1V0Y1U0MySz0uQTgrNCkfKCAZJRsUJh0XKyMcMicfNSskOS4mPzIoTjssSzsuUUAxWEY1WUc1VkMyUkExTEM0RDYpPDAiLiQbJBoSHhQNIRgSKB8YMCUdNSkgNywjOi0jPzEmRDQnTj0uTj0uVkMyVUMyUkExTUIzRDYpOy8iLSMaIxkRHhMNIRcSKB4YMCUdNSkgOCwjOS0jPzEnQzMnTDwtVEEvVUMyUkAwUkAwTkIyRTUoOS0hLCEZIhgQHRILIRYQJx4XLyQdNSkgOCwjOSwjPzInQjMnSTkrXUYxUkAwUkAwVEIyUEIxSDgpOS0iLSIZIhgRHBELIxgRJx0XLyUdNSkhOS0kOi4kQTQoQzQoSzkrXkcyUkAwWEU0V0c2UkIxTTwsPDAkMCUbJBkSGxIMJhsTJx4XMSYeNisjOi8mPDAnRDYqRzcrUD4uWUQyWEU0Wkc1Wko4VUMyUEAvPzImMicdJBoTGxIMJhsUJx4YMCYfNywkOzAnPzIpRjcrSzotVEEwV0QzWkc1XUo3Xks4WEU0U0IxQDMmMygeJBsTGxMNIxkSKB4YLyUeOC0lPDAoQzUqRzgrTj0vVkMyW0c2XUo3Xko4Y005Wkc1VkUzQDQnMykeJRwVGxMNIBcQKB4YLiUdOC0kPDAnRDYqRzgsUD4wV0QzXUk3Xko4YEw5alE6WUc1WEg2QTQnMygeKR8WHBMNHxYQJx4XLiQcNysjPDAnQzQqRzgsUD4wWEU0XUo3YEw5UD0sSzkqRjYnOi0hMSUbKBwUIBMLGQ8IHRINIxgRKB0WLiIaQjEjMycgNScdPi4hQzEjSzkoUD0sWEUzVEIxU0EwRTYoOCwgKiAXIxcPHRIMHRQOJRsUKyEZMSUdNiohNywjPi8lVT8tUEAvVUEwWEUzWEUzVEIxU0EwRTYoOCwgKiAXIxcPHRIMHRQOJRsUKyEZMSUdNiohNywjPi8lVT8tUEAvVUEwWEUzXEg2XEk2LB4TNzInQDIkMS8lIhgRGA0IHxYQJhwVLSIbHhURNysiPDAnQzQpNyshMiUaXEc1XEg2LSIZNCkeHRMMJRsTPzEnQDInPC8lPC8kVkQyX0o2PzEjRzcoIxoUJBoUHBQOHBMODQoIBgUEBwUECAYFGQwGHA0GGAwFGw0GTkEwU0MxOCsePzMlTTssTz0uPzAkQzQnGxAJKRsQFgsGGQ8INSoiNSoiNCkgMykgCwYEDAYDCwkHCAUDDAgHDwsLBQMDCQYFCwUDDAcFBQIBBwQCDQoICwcFCggGDgsKEQgEDwcDDwcEDwkHDggFDwoJDgcDDwcDDgcDEQ0MDwoJEQwKJRkRIhcQJxoSJBkRLiIZLiIaLyIaLyIaPS4hPi4hPC0hPS0hIBUPIBUPIBYQIBUPPTAjPTAjPjAjPSwgOywgPCwgGQ0HGg0HGQ0HLSIZMCQbLSIbGxUPIhoTHxkSHRYQFxEMEw0JDwkFDggEDwkGEQsIFhENFhAMGBIOGRMPGxURHBUQHxcRIhoTGxUPQTIkOi0hNSkfMSYbJx0VHxYPGg8JFw0HGQ8KHBMNJR0WJhsVKB4YKiAZLiQcLyMbNCcdOSsgQTIkYVA9YEw5XUo3U0QzSDorNCsgLSMYHxYQHhcRJh4YLiQdNCkhOy8mRTYrTDsuWEU0X0o3Zk86YVA9YVE9YU05W0k2VUQyRDkrNCsgKB8WHhYQHhcRJx4XLiQcNCkhOi4lRzYrSzotV0QzaFE6ZU46YVE9Xkk1Tj4vSjosTD4uNywhKiEZIhcQGxELIBYQJRwWLCEaLyUeNSkhMicfNyohPC0jQjMnSTwuXkk1WkYzTT8wUDssRjkqNisgKiAYIRcQHRMMIBYQJhwVLCEaLyUeOy4jNCggOCsiOy0jQjMnSzstWkYzb1U8W0g2W0g2Tj8wSDssPTElMygeJx8YMyYcKyMcMCcgNSskPDAoQTQqSDouTz4xVEMzWkg3b1U8XUw6XUk3WUc1Tj8wSDssOzAkMCceJx8ZQjAgLSMdMSchNSskOzAoQTQqSDkuTz4xVUM0X0s5XUw6FAoEEgkEEgkEEgkEEgkEEQkEEQkEEQkEEQgEEQgEEAgEEAgEEAgEEAgEEAgEEAgEEQgEEQgEFAoECQUCDAYDCwYCDAYDDAYDCwUCCwUCCwUCCwUCCgUCCgUCCgUCCgUCCgUCCgUCCwUCCgUCCwUCCQUCYU47YE87YlA8X006YFE9ZlE7VkUzUEAwTD0tRDcpPzIlOCwhOS0iQjMnTDssU0IyW0g3XEo4YU47ZlA7YE47YE88Xk05X006XEo3VkUzTz8vTj4uQzYpQDMlOCwhOCwiQTMmSjosUkExXkg3XEo4ZlA7Z1E7YE47X088Xkw5Xkw4V0Y0VkUzTz8vTz8vQzYpQDMmOCwhOCwiQTImSTkrUUAxX0g2W0o4Z1E7W0g2VEMzVEQyT0AwTz8vUD8vTz0tTT0tRTYoPC8jMygdMSUcMiUbOSwhQTImTjwsUT8wWEU0W0g2WUc1U0MyVUQyTkAwTz8vTz8uTjwsTDwsRDUnOy0iMiYcLyQbMSQbOCsgQDElTDorUD4vV0QzWUc1VEMzUUIyVkYzTT4vTj4uTj0tTDsrSjkqQjMmNysfLyQaLCEZLiMbNykfPi8jSDcpTz0uVEIyVEMzVEMzU0MyV0c0T0AwUEEwUD8uTTwsSjkqQjMmNysfLSIZKB4XKyAZNCceRDMkRzYpUD4vVEIyVEMzWUg2VkY1WEg1U0MyVkc1VUMyUT8uTDwsRDUnOS0iLCEYJRwWJx0XMSUcUDooSDcpUkAxVkQ0WUg2XEo4XEs4Wkk3XUo3YE05WEc0VEIwTj4uRjcoPDAjLCIZIxsVJRsWMCQcUTspTDorVUMzW0k3XEo4ZFA8ZFE8XUw5a1Q7a1Q7WUg2VkQyTkAwRjgpQDIlLiQbJBwWJRwWMiYdSDYoUj8vWkc1YU47ZFA8ZVI9aFU/ZFE8bVY9bFQ7Wkk2VkQyT0EwRjgqQDMlLiUcJRwWJh0WMyceQzQnWkUyXUk3ZFE8ZVI9ZVM/ZlVAbVdAZFE7Y086Wkg2VEMxTz8vRjgqPjIlLiQcJh0WJRwWMyceRDQnYko0XUk3ZFA7ZVM/UD0sTTsrRjYnRjUmQjIkSDYmW0MrPi8hOSseLiEXJRoSHhMOIRUQJxwWMyUbPi0gSTcnTTwsUD0sWkc1V0U0UkIxVEEvUj8tTTsrSzoqRjYoPzEkNCccKh8XIBcSIRcRLCAYOSsgSDYoWkQxXkk1Wkc1Wkc1V0U0UkIxVEEvUj8tTTsrSzoqRjYoPzEkNCccKh8XIBcSIRcRLCAYOSsgSDYoWkQxXkk1Wkc1Yk46Xks4Lh8UTj0tVEMyVkUyUUIxIhUORTgqOCwhKiEZGxINIRgSMSQcRzQlTDcmMiQZYk06Yk46TDssUD8vMCEXOisfMSQbMycdIRcRJRoUWko3XlA9QzopSDsrMSUaNyofHRMMJRoSBwUEBAMDCwcECQcGHQ4GHw8HHw8HIBAHUUExWEY0QDMlQjYpUD4uVkc1OiwfQzMlRjYnTDsrKh0UOisfGxIOHRUQFg0KGA8LEgkGEwoGCAQDDAYECwcGCwgICwkICgYFCwcGDQcEBQQDCQcGCwYDCwYDCQUCCQUCFQ0IEwoGFw0IEAkGDwgEEAkGEwkFEQgEEwkFDAYEDAYDDAcGOCcbOyodOCcbOigcJxoSJxkSJhkSJxoSRzUlQzIkRjQlRTMkKhwTKBsTKhwTKRwTQTIlSDcnQTIkQjEjQzEjQjAjPS0hPS0gPS0gHhILHhIMHhILHBYQJBwUIBkSHhcRHxcRIBgRIhkSHhYQGxQOFhALEgwIDwkHEQoIEgwJGBENHhYQIRkSJRwVHBYQQzQnPS8iNioeMyccNCccNigdOSoeMyUbLSEYJBoTHhUOGRAMHBINHxUOKB0WMiUaOCofPi8jQzQnaFM+Z1Q/aFQ+ZlM+X1E9Wkk3V0Y0Tj8vSDkrPjImMScdJh8ZKSAZNyshSDcqWEQzX0s4Z1I8aFM+ZlI9aFQ/aVdAZlI9XlE9WEg2V0Y0Tz8vRzkqPzMmLSQbJh4XKB8ZNikgRzcqXEg1YEw4ZVA8ZlI9UUExUUExUEAwU0IwSTorSjorSTkqRTYoQjQmOSwgMiYdMCQbMSUcOCshPjAkRjUoTDwtVUMyUUExVUQzUUExTT4vTT4uSTssSjssSTkqRTYoQjMmOCsfMicdLyQbMSUcOSshPzAkRTUoTTwtVEIxVUQzX047aVM+YVE+Yk87YVA8W0o4Vkc1UEAwSzwsRTgqQTUnOS4jPDAlTz0sTDwuVEMzWkg3XUs5X047YU88ZFE9YlE9YE87YU86Wko4VkY0UEEwSzwtRjgqPzMmOi8kPjImX0YvTDwuVEMzW0k3XUs5YU88'};
return {light}});
def('rooms/bay.js',()=>{
const {TAU,Q,clamp,mix}=$('math.js');
const {FONT,TEXT}=$('paint.js');
const {F,brass,steel,at,wall,reveal,bars,floor,ceiling,stool,chair,roundTable,booth,plant,bottles,bottle,glass,framed,poster,cueRack,pendant,sconce,radiator,neon,arcLine,book,person}=$('props.js');
const {light}=$('light/bay.js');
const X=5.3,Z=4.2,TOP=2.5,WIN=[[-4.5,-1.72],[-1.34,1.34],[1.72,4.5]],SILL=-.46,HEAD=1.98,ROAD=-1.02,CAR=-7.15,GO=26,SPEED=3.6,PILLARS=[-4.9,-1.53,4.9],HANG=[[-1.7,Z-1.1],[.55,Z-1.1],[-3.95,2.4]];
const BRIDGE={t:[.34,.42,-1.4],yaw:0,pitch:.04,dist:2.2},S=1024,uv=(x,y,w,h)=>[x/S,y/S,(x+w)/S,(y+h)/S];
const BOARD=uv(0,0,640,384),NIGHT=uv(640,0,384,80),SIX=uv(640,80,384,80),PIC1=uv(640,160,192,224),PIC2=uv(832,160,192,224),PIC3=uv(0,384,320,200),RULES=uv(320,384,240,320),CLOCK=uv(560,384,256,256),MENU=uv(816,384,208,256),TAG=uv(0,584,320,60);
function build(m){
m.use('#6a4226',{t:'planks',r:.36});floor(m,-X,X,-Z,Z,F,.2);
const low='#17383a',up='#6d5844',brick='#7a4a36';
m.in(()=>{m.use(brick,{t:'brick',r:.85});wall(m,-X,X,F,TOP,WIN.map(([a,b])=>[a,b,SILL,HEAD]),.3);m.use('#2c211a',{t:'wood',r:.5});for(const [a,b] of WIN){reveal(m,a,b,SILL,HEAD,.22);m.box((a+b)/2,SILL-.045,.07,b-a+.16,.045,.34,{bevel:.01});m.in(()=>{m.use('#14181d',{r:.45,m:.3});bars(m,a,b,SILL,HEAD,3,3)},0,0,-.13)}},0,0,-Z);
for(const x of [-3.1,3.1])radiator(m,x,-Z+.02,0,1.75,'#8d8574',.165);for(const x of PILLARS)m.in(()=>sconce(m,x,.78),0,0,-Z);
const panels=(w,cut)=>{m.use(low,{r:.5});wall(m,-w,w,F,.28,[],.32);m.use(up,{t:'plaster',r:.9});wall(m,-w,w,.28,TOP,[],cut);m.use(low,{r:.42});m.box(0,F,.012,w*2,.14,.024,{skip:'-z-y-x+x'});m.box(0,.25,.02,w*2,.055,.04,{skip:'-z-x+x',bevel:.008});const n=Math.round(w*2/.78);for(let i=0;i<=n;i++)m.box(mix(-w,w,i/n),F+.14,.009,.075,.9,.018,{skip:'-z-y+y'})};
m.in(()=>panels(Z,.3),X,0,0,0,-Math.PI/2);m.in(()=>panels(Z,.22),-X,0,0,0,Math.PI/2);m.in(()=>panels(X,.17),0,0,Z,0,Math.PI);
bar(m);boards(m);seats(m);ledge(m);street(m);
}
function bar(m){
m.in(()=>{                                                             // now +z looks into the room, x runs along the wall
m.use('#4a2615',{t:'wood',r:.3});m.box(-.55,F,.95,4.3,1.06,.5,{skip:'-y'});m.use('#2c150b',{t:'wood',r:.22});m.box(-.55,F+1.06,.95,4.44,.05,.66,{bevel:.016});m.use('#5b301a',{t:'wood',r:.35});for(let i=0;i<7;i++)m.box(-2.4+i*.617,F+.14,1.205,.5,.78,.02,{bevel:.008});
brass(m);m.rod([-2.6,F+.2,1.34],[1.5,F+.2,1.34],.021,.021,{sides:8});for(let i=0;i<5;i++)m.rod([-2.4+i*.92,F+.2,1.2],[-2.4+i*.92,F+.2,1.34],.012,.012,{sides:6});
m.use('#0d1416',{r:.08,m:.6});m.quad([-2.45,.2,.02],[1.35,.2,.02],[1.35,1.75,.02],[-2.45,1.75,.02]);m.use('#2c150b',{t:'wood',r:.3});m.box(-.55,F,.17,4.0,.94,.34);m.box(-2.52,F+.94,.13,.1,1.72,.26);m.box(1.42,F+.94,.13,.1,1.72,.26);m.box(-.55,1.8,.15,4.2,.14,.34,{bevel:.02});m.box(-.55,F+.94,.18,4.0,.03,.38);
for(const y of [.62,1.14]){m.use('#8d6a48',{t:'wood',r:.3});m.box(-.55,y,.13,3.84,.028,.24);m.use('#ffca86',{r:.9,g:2.1});m.box(-.55,y-.012,.225,3.8,.01,.012)}m.use('#ffca86',{r:.9,g:2.1});m.box(-.55,1.788,.225,3.8,.01,.012);
bottles(m,-2.35,1.25,.18,.14,3);bottles(m,-2.35,1.25,.65,.13,8);bottles(m,-2.35,1.25,1.17,.13,21,.105);
brass(m);m.lathe([[.05,.32],[.05,.34],[.028,.36],[.028,.62],[.036,.64]],{sides:14});m.rod([-.09,.6,.95],[.09,.6,.95],.022,.022,{sides:10});for(const x of [-.06,.06]){m.rod([x,.6,.95],[x,.55,1.02],.009,.009,{sides:6});m.use('#17383a',{r:.3});m.rod([x,.62,.95],[x,.78,.95],.012,.017,{sides:8});brass(m)}
glass(m,-.9,.32,1.05);glass(m,-1.35,.32,1.12,{fill:'#7a1f16',r:.03,h:.085});glass(m,.62,.32,1.08,{h:.13,fill:'#c98a2a'});bottle(m,.74,.32,.95,1,'#23451f');m.use('#1c1512',{r:.4,m:.4});m.box(1.15,.32,.86,.34,.2,.3,{bevel:.02});m.in(()=>m.box(0,0,0,.3,.16,.03,{bevel:.01}),1.15,.5,.8,-.5);m.use('#7fe3c4',{r:.5,g:1.2});m.in(()=>m.quad([-.09,.05,.017],[.09,.05,.017],[.09,.12,.017],[-.09,.12,.017]),1.15,.5,.8,-.5);
m.use('#ffffff',{t:'sign',r:.7});m.in(()=>m.quad([-.13,0,0],[.13,0,0],[.13,.3,0],[-.13,.3,0],{uv:MENU}),-2.25,.32,1.02,-.12,.1,0);
const e=.21;neon(m,[arcLine(2.72,1.09,.082,0,TAU,18),arcLine(2.72,.915,.1,0,TAU,18)],'#ffd9a0',{z:.07,g:2.8,r:.012});neon(m,[arcLine(2.72,.99,.29,.75,TAU-.75,28),arcLine(2.84,.99,.215,1.16,TAU-1.16,22)],'#5fe0d0',{z:.05,g:2.6,r:.012});
word(m,'LATE',-2.05,1.96,e,'#ff8a70');
},X-.001,0,0,0,-Math.PI/2);
for(const z of [-1.55,-.62,.32,1.3,2.2])stool(m,X-1.78,z-.02,{ry:z});for(const z of [-1.25,.55,2.1])m.loose(()=>pendant(m,X-1.0,1.28,z,{up:TOP-1.28,shade:'#7a2a1c',g:2.6}));
}
const GLYPH={L:[[[0,1],[0,0],[.5,0]]],A:[[[0,0],[.28,1],[.56,0]],[[.1,.36],[.46,.36]]],T:[[[0,1],[.6,1]],[[.3,1],[.3,0]]],E:[[[.5,1],[0,1],[0,0],[.5,0]],[[0,.52],[.4,.52]]]};
function word(m,t,x,y,s,color){for(const c of t){neon(m,GLYPH[c].map(l=>l.map(([a,b])=>[a*s,b*s])),color,{x,y,z:.27,g:3,r:.012});x+=s*.82}}
function boards(m){
m.in(()=>{
framed(m,-.25,.92,2.3,1.3,BOARD,{frame:q=>q.use('#5d3d22',{t:'wood',r:.4}),t:.07,d:.04});m.use('#5d3d22',{t:'wood',r:.4});m.box(-.25,.185,.07,2.3,.02,.1);m.use('#f4f1e6',{r:.9});m.rod([-.8,.212,.08],[-.73,.212,.085],.006,.006,{sides:6});m.rod([-.5,.212,.09],[-.45,.212,.07],.006,.006,{sides:6});m.use('#3d6f93',{r:.95});m.box(.3,.205,.08,.024,.024,.024);m.use('#8a5a3a',{r:.9});m.box(.55,.205,.08,.13,.03,.05,{bevel:.006});
brass(m);m.rod([-.9,1.78,.02],[-.9,1.78,.24],.008,.008,{sides:6});m.rod([.4,1.78,.02],[.4,1.78,.24],.008,.008,{sides:6});m.use('#c9993f',{r:.3,m:1});m.rod([-1.05,1.76,.25],[.55,1.76,.25],.035,.035,{sides:10});m.use('#ffdca8',{r:.9,g:2.4});m.rod([-1.0,1.742,.236],[.5,1.742,.236],.024,.024,{sides:8});
cueRack(m,2.05,.66,6);
m.use('#2a1a10',{t:'wood',r:.4});m.box(-2.75,F,.03,1.1,2.24,.06,{skip:'-z-y'});m.use('#17383a',{r:.4});m.box(-2.75,F+.02,.05,.92,2.1,.05,{skip:'-z-y'});m.use('#0b1016',{r:.1});m.box(-2.75,.3,.078,.6,.72,.004);brass(m);m.ball(-2.4,.12,.11,.032);m.box(-2.4,.02,.078,.05,.22,.008);m.use('#7fe3c4',{r:.6,g:1.7});m.box(-2.75,1.55,.09,.44,.14,.05);
m.in(()=>{m.use('#c9993f',{r:.3,m:1});m.lathe([[.24,0],[.25,.02],[.24,.045],[.215,.05]],{sides:28});},-1.86,1.55,0,Math.PI/2);poster(m,-1.86,1.55,.42,.42,CLOCK,{r:.4});
},-X+.001,0,0,0,Math.PI/2);
roundTable(m,-3.95,2.45,{});chair(m,-3.45,2.75,-2.1);chair(m,-4.3,1.9,.5);glass(m,-3.9,F+.72,2.5);glass(m,-4.08,F+.72,2.36,{fill:null});m.use('#e9dcc0',{r:.8});m.box(-3.82,F+.72,2.3,.1,.016,.07);
}
function seats(m){
m.in(()=>{
booth(m,-.6,.06,0,4.4);booth(m,3.7,.06,0,1.9);framed(m,-2.1,1.05,.62,.72,PIC1);framed(m,-.95,1.1,.62,.72,PIC2);framed(m,.45,1.08,.94,.59,PIC3);framed(m,3.65,1.12,.6,.8,RULES);sconce(m,-2.85,1.05);sconce(m,1.45,1.05);sconce(m,2.55,1.05);
at(m,-4.05,.42,0,()=>{m.use('#5b1f1a',{t:'wood',r:.25});m.box(0,0,0,.86,.72,.5,{bevel:.03});m.in(()=>{m.use('#5b1f1a',{t:'wood',r:.25});const o=arcLine(0,.72,.43,0,Math.PI,16);for(let i=0;i<16;i++)m.quad([o[i][0],o[i][1],-.25],[o[i+1][0],o[i+1][1],-.25],[o[i+1][0],o[i+1][1],.25],[o[i][0],o[i][1],.25]);m.use('#1a0d0c',{r:.3});const at0=m.count;m.vert(0,.72,.24,0,0,1);for(const [x,y] of o)m.vert(x,y,.24,0,0,1);for(let i=0;i<16;i++)m.face(at0,at0+1+i,at0+2+i)});
for(const [r,c,g] of [[.4,'#ffb84d',2.2],[.335,'#5fe0d0',2],[.27,'#ff6a5a',1.9]]){m.use(c,{r:.5,g});m.tube([[r,.12,.27],...arcLine(0,.72,r,0,Math.PI,14).map(([x,y])=>[x,y,.27]),[-r,.12,.27]],.017,{sides:7})}m.use('#ffdfae',{r:.6,g:1.1});m.box(0,.5,.255,.42,.2,.012);m.use('#1a0d0c',{r:.6});for(let i=0;i<7;i++)m.box(0,.15+i*.045,.257,.42,.012,.02)},0);
},0,0,Z-.001,0,Math.PI);
for(const [x,z,s] of [[-1.7,Z-1.1,.3],[.55,Z-1.1,.3]]){roundTable(m,x,z,{r:s,h:.62});glass(m,x+.08,F+.62,z-.05)}for(const [x,z] of HANG)m.loose(()=>pendant(m,x,1.02,z,{up:TOP-1.02,shade:'#17383a',r:.2,g:2.8}));plant(m,X-.45,Z-.5,{h:1.5,seed:4,n:16});
}
function ledge(m){
const y=SILL,z=-Z+.07;plant(m,-4.15,z,{h:.5,y,n:9,seed:9,pot:'#3d6f93'});book(m,-3.55,y,z,.2,.03,.15,'#7a1f22',.2);book(m,-3.56,y+.03,z,.19,.026,.14,'#c9993f',-.1);book(m,-3.54,y+.056,z,.17,.03,.13,'#17383a',.35);bottle(m,-1.05,y,z,1,'#23451f');m.use('#f4ecd8',{r:.9});m.rod([-1.05,y+.25,z],[-1.05,y+.36,z],.011,.01,{sides:7});m.use('#ffd890',{r:.9,g:3.4});m.ball(-1.05,y+.385,z,.009,.022,.009,{sides:7});
glass(m,.95,y,z,{h:.12});plant(m,4.1,z,{h:.62,y,n:11,seed:2,pot:'#c98f4e'});m.use('#2f74b8',{r:.95});m.box(2.2,y,z+.02,.026,.026,.026);
m.in(()=>{brass(m);m.box(0,.98,.012,.09,.2,.024,{bevel:.006});m.tube([[0,1.1,.02],[0,1.12,.14],[0,1.08,.22]],.011,{sides:8});m.use('#ffffff',{t:'sign',r:.6});m.quad([-.17,1.24,.01],[.17,1.24,.01],[.17,1.304,.01],[-.17,1.304,.01],{uv:TAG})},1.53,0,-Z);
}
function street(m){
m.use('#4a4d52',{t:'stone',r:.55});m.quad([-16,ROAD+.13,-Z-.25],[16,ROAD+.13,-Z-.25],[16,ROAD+.13,-5.15],[-16,ROAD+.13,-5.15],{cut:.8,turn:true});m.use('#6b6f74',{r:.7});m.box(0,ROAD,-5.2,32,.13,.12,{skip:'-z-y'});m.box(0,ROAD,-10.6,32,.13,.12,{skip:'-z-y'});m.use('#3b3e43',{t:'stone',r:.6});m.quad([-20,ROAD+.13,-10.6],[20,ROAD+.13,-10.6],[20,ROAD+.13,-12.2],[-20,ROAD+.13,-12.2],{cut:1.6});
m.use('#20252b',{r:.5,m:.5});for(let i=-13;i<=13;i++)m.rod([i*1.4,ROAD+.13,-12],[i*1.4,ROAD+1.05,-12],.02,.02,{sides:5,caps:false});for(const y of [1.05,.62])m.rod([-19,ROAD+y,-12],[19,ROAD+y,-12],.024,.024,{sides:5});
for(const x of [-7.6,-.05,7.4]){m.in(()=>{m.use('#1b2226',{r:.5,m:.4});m.lathe([[.1,ROAD+.13],[.1,ROAD+.3],[.045,ROAD+.42],[.034,ROAD+3.3],[.06,ROAD+3.34]],{sides:8});m.use('#ffd9a0',{r:.8,g:3.6});m.lathe([[.06,ROAD+3.35],[.13,ROAD+3.5],[.14,ROAD+3.64],[.08,ROAD+3.72]],{sides:10});m.use('#1b2226',{r:.5,m:.4});m.lathe([[.15,ROAD+3.71],[.06,ROAD+3.8],[0,ROAD+3.84]],{sides:10})},x,0,-10.95)}
at(m,-3.6,-4.82,0,()=>{m.use('#a5302a',{r:.5});m.lathe([[.11,0],[.11,.05],[.08,.07],[.08,.42],[.1,.44],[.1,.47],[.06,.56],[.02,.6]],{sides:10});m.rod([-.13,.32,0],[.13,.32,0],.04,.04,{sides:8})},ROAD+.13);
}
function top(m){
m.use('#4b3a2c',{t:'plaster',r:.95});ceiling(m,-X,X,-Z,Z,TOP);m.use('#2a1c12',{t:'wood',r:.6});for(const x of [-3.5,-1.2,1.2,3.5])m.box(x,TOP-.2,0,.18,.2,Z*2,{skip:'+y-z+z'});m.box(0,TOP-.12,-Z+.08,X*2,.12,.16,{skip:'+y'});m.box(0,TOP-.12,Z-.08,X*2,.12,.16,{skip:'+y'});
m.loose(()=>{steel(m,{r:.5});m.rod([-X,TOP-.36,2.7],[X,TOP-.36,2.7],.15,.15,{sides:14,caps:false});for(const x of [-3,0,3])m.ring(x,TOP-.36,2.7,.155,.012,{rz:Math.PI/2,sides:14,tube:5})});m.loose(()=>m.in(()=>{brass(m);m.lathe([[.0,TOP-.52],[.05,TOP-.5],[.06,TOP-.44],[.02,TOP-.4],[.018,TOP]],{sides:10})},-3.95,0,.9),'fan',[[-4.57,TOP-.5,.28],[-3.33,TOP-.4,1.52]]);
}
function carMesh(m){                                                      // 6 meters long, wheels at y=0
const red='#7a1f22',cream='#d9c79a',L=2.95,W=1.05;m.use('#101214',{r:.8});m.box(0,.16,0,5.2,.26,1.5);for(const x of [-1.75,1.75])for(const z of [-.62,.62])m.in(()=>m.rod([0,0,-.05],[0,0,.05],.24,.24,{sides:14}),x,.24,z);
m.use(red,{r:.35});m.box(0,.42,0,L*2,.62,W*2,{bevel:.04});brass(m);for(const z of [-W,W])m.box(0,.72,z,L*2-.12,.018,.012);m.use(cream,{r:.45});m.box(0,1.02,0,L*2,.1,W*2+.02,{bevel:.012});
m.use('#2c150b',{t:'wood',r:.4});m.box(0,.46,0,L*2+.5,.05,W*2+.1);
m.use('#ffc27a',{r:.9,g:1.15});m.quad([-1.7,1.12,.1],[L-.1,1.12,.1],[L-.1,2.06,.1],[-1.7,2.06,.1]);m.quad([L-.1,1.12,-.1],[-1.7,1.12,-.1],[-1.7,2.06,-.1],[L-.1,2.06,-.1]);
m.use(cream,{r:.45});for(let i=0;i<=6;i++)for(const z of [-W+.03,W-.03])m.box(mix(-1.7,L-.05,i/6),1.12,z,.07,.98,.06);for(const x of [-L+.05,-2.3])for(const z of [-W+.06,W-.06])m.box(x,1.12,z,.05,.98,.05);
for(const [x,c] of [[-.9,'#2b2f45'],[.2,'#4a2a2a'],[1.3,'#253c33'],[2.2,'#3a3320']]){m.use(c,{r:.9});m.lathe([[.16,1.1],[.19,1.42],[.1,1.52],[.05,1.55]].map(([r,y])=>[r,y]),{sides:8});m.in(()=>{m.use(c,{r:.9});m.lathe([[.17,1.1],[.2,1.4],[.08,1.54]],{sides:8});m.use('#1f1712',{r:.9});m.ball(0,1.68,0,.095,.12,.1,{sides:8})},x,0,.52)}
m.use(red,{r:.35});m.box(0,2.1,0,L*2+.3,.12,W*2+.16,{bevel:.03});m.use('#3b2417',{r:.6});m.slab([[-L-.12,-W-.05],[L+.12,-W-.05],[L+.12,W+.05],[-L-.12,W+.05]],2.22,2.4,.16);m.use(cream,{r:.5});m.box(.2,2.38,0,4.6,.2,1.1,{bevel:.04});m.use('#ffc27a',{r:.9,g:.9});for(const z of [-.553,.553])for(let i=0;i<7;i++)m.box(-1.75+i*.65,2.43,z,.42,.09,.004);
brass(m);m.ball(-L-.12,1.2,0,.12);m.use('#fff0cc',{r:.9,g:4});m.in(()=>m.lathe([[0,.13],[.1,.13]].reverse(),{sides:12}),-L-.12,1.2,0,0,0,Math.PI/2);m.box(-L-.02,2.24,0,.06,.1,.16);m.use('#ff4a30',{r:.9,g:2});m.box(L+.01,.7,.7,.04,.1,.1);
person(m,-2.42,.5,.45,-Math.PI/2,{coat:'#1e2a44',cap:'#101a30',arm:.7});steel(m);m.rod([-2.72,.5,.35],[-2.72,1.55,.3],.018,.014,{sides:6});brass(m);m.in(()=>m.lathe([[.1,2.6],[.095,2.66],[.05,2.73],[0,2.74]],{sides:12}),-2.3,0,0);
}
const plate=(at,g)=>m=>{m.use('#2c150b',{r:.5});m.box(.55,2.6,.6,1.98,.38,.05,{bevel:.01});m.use('#ffffff',{t:'sign',r:.5,g});m.quad([-.4,2.63,.63],[1.5,2.63,.63],[1.5,2.95,.63],[-.4,2.95,.63],{uv:at})};
const BELL=m=>{m.use('#e0ab4a',{r:.34,m:.72});m.lathe([[.115,-.17],[.118,-.155],[.09,-.1],[.074,-.045],[.045,-.012],[0,0]],{sides:22});m.use('#6b4a18',{r:.4,m:1});m.lathe([[0,-.006],[.07,-.05],[.11,-.165]],{sides:16});m.ball(0,-.17,0,.022);m.use('#e9dcc0',{r:.9});m.rod([0,-.18,0],[0,-.5,0],.006,.006,{sides:5});m.use('#b9202b',{r:.8});m.ball(0,-.52,0,.02,.032,.02)};
const room={
id:'bay',style:{wood:'#5f3520',layer:'wood',rough:.36,trim:'#c9993f',body:'#321b10',legs:'turned'},
lamp:{kind:'glass',up:1.55},
hatch:{y:TOP,cut:.21,kind:'wood',color:'#6b3f22'},
look:{exposure:1.12,up:[.15,.13,.125],down:[.085,.06,.045],env:1,fog:[.012,.02,.03,.012],lamp:[1,.86,.66],box:[[-X,F,-Z],[X,TOP,Z]],walls:[[-X+.35,F+.2,-Z+.35],[X-.35,TOP-.37,Z-.3],[-X+.35,-Z+.35,4.15,3.35]],key:{d:[0,.3,-1],c:[.02,.035,.06]}},
lights:[...[-1.25,.55,2.1].map(z=>({p:[X-1,1.29,z],r:.05,c:[2.4,1.6,.92],n:[0,-1,0],wide:.6})),...HANG.map(([x,z])=>({p:[x,1.03,z],r:.06,c:[2.2,1.5,.86],n:[0,-1,0],wide:.6})),{p:[X-.3,.6,-1.9],to:[X-.3,.6,1.85],r:.02,c:[1.8,1.1,.52]},{p:[X-.3,1.7,-1.9],to:[X-.3,1.7,1.85],r:.02,c:[1.5,.92,.44]},{p:[-X+.3,1.68,-1],to:[-X+.3,1.68,.55],r:.03,c:[1.5,1.04,.6],n:[-.45,-1,0]},
...[2.85,-1.45,-2.55].map(x=>({p:[x,1.16,Z-.27],r:.05,c:[.8,.52,.27]})),...PILLARS.map(x=>({p:[x,.89,-Z+.27],r:.05,c:[.75,.48,.25]})),{p:[X-.32,1.0,2.72],r:.16,c:[.16,.6,.54]},{p:[X-.42,2.12,-1.7],r:.14,c:[.8,.3,.2]},{p:[0,2.1,-1.6],r:.5,c:[.5,.4,.34]},{p:[4.05,F+.95,Z-.75],r:.2,c:[.5,.3,.14]},{p:[-X+.2,1.62,2.75],r:.08,c:[.05,.2,.16]},{p:[-1.05,SILL+.4,-Z+.1],r:.02,c:[.12,.07,.03]},
...[-7.6,-.05,7.4].map(x=>({p:[x,ROAD+3.5,-10.95],r:.14,c:[7,4.6,2.4]})),{p:[-3,3.2,-5.2],r:.3,c:[.8,1.1,1.5]},{p:[3.2,3.2,-5.2],r:.3,c:[.8,1.1,1.5]}],
air:d=>{const h=Math.max(0,1-Math.abs(d[1])*2.6);return d[2]<.2?[.035+.05*h,.055+.07*h,.095+.1*h]:[.02,.03,.05]},
halos:[...[-1.25,.55,2.1].map(z=>[X-1,1.31,z,.34,[1,.72,.42],.5]),...HANG.map(([x,z])=>[x,1.05,z,.36,[1,.72,.42],.5]),...[2.85,-1.45,-2.55].map(x=>[x,1.15,Z-.1,.4,[1,.66,.34],.55]),...PILLARS.map(x=>[x,.88,-Z+.1,.4,[1,.66,.34],.5]),
...[-7.6,-.05,7.4].flatMap(x=>[[x,ROAD+3.55,-10.95,1.9,[1,.7,.38],.75],[x,ROAD+3.55,-10.95,.5,[1,.9,.7],.8]]),[X-.08,.99,2.72,.85,[.25,.9,.82],.5],[X-.3,2.06,-1.7,.8,[1,.4,.3],.42],[4.05,.1,Z-.75,.75,[1,.6,.34],.4],[-X+.12,1.62,2.75,.4,[.35,1,.8],.4],[-1.05,SILL+.385,-Z+.07,.17,[1,.72,.36],.8]],
build,top,signSize:S,signs,
props:{car:carMesh,night:plate(NIGHT,1),six:plate(SIX,1.7),bell:BELL,
fan:m=>{m.use('#3b2417',{t:'wood',r:.4});for(let i=0;i<4;i++)m.in(()=>m.box(.36,0,0,.5,.012,.12,{bevel:.004}),0,0,0,.12,i*Math.PI/2);brass(m);m.lathe([[0,-.05],[.07,-.04],[.08,.03],[.03,.06]],{sides:12})}},
state:()=>({x:-GO-6,go:1,wait:3,stop:0,ring:9,six:false,taps:[],a:0,b:0,riff:9,t:0}),
live(dt,s,app){
s.t+=dt;s.ring+=dt;s.riff+=dt;s.a=Math.max(0,s.a-dt*1.6);s.b=Math.max(0,s.b-dt*1.6);const snd=app.sound;
if(s.wait>0){s.wait-=dt;if(s.wait<=0){s.x=-GO;s.six=false;s.bells=0}}
else{const v=SPEED*(s.stop>0?0:1);s.v=mix(s.v??v,v,1-Math.exp(-(v?1.2:3.2)*dt));s.x+=s.v*dt;if(s.stop>0){s.stop-=dt;if(s.stop<=0)snd.play('tram',{k:.7})}if(!s.bells&&s.x>-9){s.bells=1;snd.far(1244,{d:.6,g:.05,pan:-.6,wet:.8});snd.far(1244,{t:.26,d:.6,g:.05,pan:-.6,wet:.8})}if(s.x>GO){s.wait=16+Math.random()*12;s.six=false}}
const p=app.view.params;p[0]=s.x;p[1]=s.wait>0?0:1;p[2]=s.a;p[3]=s.b;p[4]=s.riff;p[5]=s.t;
},
ringBell(s,app){
if(s.ring<.5)return;s.ring=0;app.sound.play('tram',{pan:.2,say:'The streetcar bell rings'});const seen=s.wait<=0&&Math.abs(s.x)<6.4;if(seen&&!s.six){s.stop=5.5;s.six=true;setTimeout(()=>app.sound.play('squeak'),260);app.found(7,{wait:1.1})}else if(s.wait>5)s.wait=1.5;
},
tower(s,app,k){app.sound.play('bell',{f:k?880:660,k:.5,pan:k?.4:-.4,say:k?'The right tower lights up':'The left tower lights up'});if(k)s.b=1;else s.a=1;s.taps=[...s.taps,k].slice(-3);if(s.taps.join('')==='010'){s.taps=[];s.riff=-.35;setTimeout(()=>app.sound.play('riff',{say:'The bridge plays four notes'}),350);app.found(8,{wait:1.4})}},
draw(v,photo,s){
if(photo)return;if(!(s.wait>0)&&Math.abs(s.x)<GO+4){const y=ROAD+.02+Math.sin(s.t*9)*.004;v.prop('car',s.x,y,CAR);v.halo(s.x-3.1,y+1.2,CAR,1.5,[1,.88,.66],.7);v.halo(s.x+.5,y+1.6,CAR+.9,2.6,[1,.62,.3],.22);v.prop(s.six?'six':'night',s.x,y,CAR)}
const r=s.ring<3?Math.sin(s.ring*13)*Math.exp(-s.ring*1.7)*.75:0;v.prop('bell',1.53,1.075,-Z+.22,Q.axis(0,0,1,r));if(v.seen('fan')>.5)v.prop('fan',-3.95,TOP-.46,.9,Q.axis(0,1,0,s.t*1.3));
},
spots:[
{id:'bell',name:'Streetcar bell',at:[1.53,.95,-Z+.22],r:.24,poke:(s,a)=>room.ringBell(s,a)},
{id:'left',name:'Bridge, left tower',at:[-60,13,-200],r:14,cam:BRIDGE,poke:(s,a)=>room.tower(s,a,0)},
{id:'right',name:'Bridge, right tower',at:[33.6,13,-200],r:14,cam:BRIDGE,poke:(s,a)=>room.tower(s,a,1)},
{id:'board',name:'Chalkboard',at:[-X,.92,.25],r:.7,poke:(s,a)=>{a.sound.play('tap');a.say('House record: 8 balls in 8 shots, by a player called 8.')}},
{id:'jukebox',name:'Jukebox',at:[4.05,-.1,Z-.45],r:.45,poke:(s,a)=>{a.sound.play('riff');a.say('It only knows this one song.')}},
{id:'cues',name:'House cues',at:[-X,.7,-2.05],r:.5,poke:(s,a)=>{a.sound.play('bones',{k:.5});a.say('All straight. Well, all the same shape.')}},
{id:'hydrant',name:'Fire hydrant outside',at:[-3.6,-.55,-4.82],r:.3,poke:(s,a)=>{a.sound.play('clunk');a.say('It has seen every race on this street.')}}
],
sound:{hum:[['lowpass',420,.5,.12],['bandpass',5200,.4,.035]],now:[[14,34,s=>{s.far(1244,{d:.7,g:.022,pan:.5,wet:1});s.far(1244,{t:.3,d:.7,g:.022,pan:.5,wet:1})}],[40,80,s=>{s.far(98,{d:2.6,g:.05,type:'sawtooth',cut:240,a:.5,wet:1});s.far(73,{t:.1,d:2.8,g:.05,type:'sawtooth',cut:200,a:.5,wet:1})}],[7,18,s=>s.farHiss(2400,{d:.06,g:.05,q:3,pan:-.4})]]},
sky:`
float tower(vec2 q,float x){float d=abs(q.x-x);return (smoothstep(.0042,.0028,abs(d-.0105))+smoothstep(.0026,.0012,min(min(abs(q.y-.126),abs(q.y-.092)),min(abs(q.y-.06),abs(q.y-.033))))*step(d,.0125))*step(q.y,.129)*step(-.012,q.y);}
vec3 lights(vec2 q,float up){                                                // everything that shines on the bridge: q = sideways, up
float t=uP[1].y,r=uP[1].x;vec3 c=vec3(0);float A=-.3,B=.168,x=q.x;
float s=clamp((x-A)/(B-A),0.,1.),cable=x<A?mix(.125,.0,clamp((A-x)/.42,0.,1.)):x>B?mix(.125,.0,clamp((x-B)/.5,0.,1.)):.018+.107*pow(abs(s*2.-1.),2.);
float k=smoothstep(.0035,.0012,length(vec2((fract(x*78.)-.5)/78.,q.y-cable)));c+=vec3(1.,.82,.5)*k*1.3*step(-.72,x)*step(x,.68);
float k2=smoothstep(.0028,.0009,length(vec2((fract(x*52.)-.5)/52.,q.y-.0125)));c+=vec3(1.,.66,.32)*k2*step(-1.2,x)*step(x,1.2)*1.1;
for(int i=0;i<2;i++){float X=i==0?A:B,on=i==0?uP[0].z:uP[0].w,g=exp(-pow(abs(x-X)*62.,2.))*step(q.y,.13)*step(-.004,q.y);c+=vec3(1.,.45,.2)*g*.16+vec3(.5,1.,.95)*g*on*1.6+vec3(1.,.12,.08)*smoothstep(.005,.001,length(q-vec2(X,.135)))*(1.2+.8*sin(t*2.6+float(i)));}
if(r>0.&&r<2.6){float n=floor(r/.17),pos=mix(A,B,clamp(n/3.,0.,1.));float f=exp(-r*.9);c+=vec3(.45,1.,.92)*exp(-pow((x-pos)*13.,2.))*f*1.6*step(q.y,.13)*step(-.01,q.y);c+=vec3(.45,1.,.92)*k*f*3.;}
return c;
}
vec3 sky(vec3 d){
float t=uP[1].y;vec3 night=mix(vec3(.022,.036,.062),vec3(.006,.011,.024),smoothstep(0.,.5,d.y));if(d.z>-.05)return night*.7;
vec2 q=vec2(d.x/-d.z,d.y/-d.z);float fog=clouds(vec2(q.x*2.2+t*.012,q.y*7.-t*.006)),low=exp(-abs(q.y-.02)*16.);vec3 c=night+vec3(.05,.045,.045)*exp(-max(q.y,0.)*7.);
if(q.y>-.004){
float hill=.03+.028*soft(vec2(q.x*2.2+9.,1.))+.012*soft(vec2(q.x*9.,4.));vec2 g=vec2(q.x*110.,q.y*150.);float on=step(.86,hash(floor(g)))*smoothstep(.45,.1,length(fract(g)-.5));
if(q.y<hill){c=mix(vec3(.010,.014,.024),c,.35);c+=mix(vec3(1.,.72,.4),vec3(.7,.85,1.),hash(floor(g)+3.))*on*.75*smoothstep(hill,hill*.3,q.y);}
float b=tower(q,-.3)+tower(q,.168);c=mix(c,vec3(.16,.06,.035),clamp(b,0.,1.));c+=lights(q,0.);
c=mix(c,vec3(.075,.085,.105),clamp((fog-.42)*2.4,0.,1.)*smoothstep(.16,.0,q.y)*.78);
float m=length(q-vec2(.62,.42));c+=vec3(.9,.92,.85)*smoothstep(.034,.032,m)*.8+vec3(.35,.4,.45)*exp(-m*9.)*.5;
}else{                                                                       // water: everything again, upside down and pulled apart by the waves
float y=-q.y,w=(soft(vec2(q.x*30.,y*260.-t*1.3))-.5)*.022*(1.+y*20.);c=mix(vec3(.012,.022,.036),vec3(.05,.055,.065),exp(-y*30.));
float rip=soft(vec2(q.x*24.+w*30.,y*420./(1.+y*22.)-t*1.2)),st=smoothstep(.5,.06,abs(fract((q.x+w*.5)*39.)-.5)),st2=smoothstep(.5,.1,abs(fract((q.x+w*.5)*17.+.3)-.5));c+=(vec3(1.,.7,.4)*st*exp(-y*24.)*.55+vec3(.75,.85,1.)*st2*exp(-y*40.)*.25)*(.12+.88*rip*rip)*step(abs(q.x),1.4);
for(int i=0;i<2;i++){float X=i==0?-.3:.168,on=i==0?uP[0].z:uP[0].w;c+=(vec3(1.,.4,.15)*.3+vec3(.5,1.,.95)*on*1.2)*exp(-pow((q.x-X+w)*50.,2.))*exp(-y*8.)*(.3+.7*rip);}
if(uP[1].x>0.&&uP[1].x<2.6){float f=exp(-uP[1].x*.9),pos=mix(-.3,.168,clamp(floor(uP[1].x/.17)/3.,0.,1.));c+=vec3(.45,1.,.92)*f*(exp(-pow((q.x-pos+w)*12.,2.))*1.5+st*.7*step(-.5,q.x)*step(q.x,.4))*exp(-y*9.)*(.35+.65*rip);}
c+=vec3(.9,.92,.85)*exp(-pow((q.x-.62+w)*24.,2.))*.2*(.2+.8*rip);
c=mix(c,vec3(.075,.085,.105),low*clamp((fog-.35)*1.6,0.,.7));
}
return c;
}`,
panes:[
{glsl:`
vec4 pane(vec2 uv,vec3 p,vec3 v){
float t=uP[1].y,a=soft(p.xz*vec2(2.1,3.)),b=soft(p.xz*vec2(7.,9.)+5.),wet=smoothstep(.3,.62,a);vec3 n=normalize(vec3((b-.5)*mix(.16,.03,wet)+(soft(p.xz*21.)-.5)*.03,1.,(soft(p.xz*vec2(8.,6.)+20.)-.5)*mix(.22,.05,wet))),r=reflect(-v,n);
vec3 c=vec3(.012,.014,.018)*(.6+.8*b);float f=mix(.10,.42,wet)*(.35+.65*pow(1.-max(dot(n,v),0.),3.));vec3 m=vec3(.02,.03,.048);
for(int i=0;i<3;i++){vec3 L=vec3(i==0?-7.6:i==1?-.05:7.4,2.5,-10.95)-p;float dl=length(L);L/=dl;c+=vec3(.05,.035,.018)*40./(dl*dl*dl)*.35;m+=vec3(3.4,2.3,1.2)*exp(-pow((r.x/-r.z-L.x/-L.z)*(5.+20.*wet),2.)-pow((r.y-L.y)*3.2,2.));}
if(uP[0].y>.5){float z=-7.15+(p.z>-7.15?1.06:-1.06),k=(z-p.z)/r.z;if(k>0.){vec3 h=p+r*k;float x=h.x-uP[0].x,y=h.y+1.0;float in1=step(abs(x),2.95)*smoothstep(1.02,1.16,y)*smoothstep(2.12,2.04,y),w=smoothstep(.0,.12,abs(fract((x+1.7)/.775)-.5)-.04);m=mix(m,vec3(.05,.012,.012),step(abs(x),3.)*step(y,2.6)*step(.1,y));m+=vec3(1.7,1.05,.5)*in1*(.35+.65*w)*step(-1.7,x);}
float dx=max(0.,abs(p.x-uP[0].x)-2.6),dz=max(0.,abs(p.z+7.15)-1.);c+=vec3(.10,.06,.028)*exp(-dx*1.1-dz*.9);vec2 hl=p.xz-vec2(uP[0].x+3.1,-7.15);c+=vec3(.16,.13,.08)*exp(-abs(hl.y)*1.3-max(hl.x,0.)*.4)*step(0.,hl.x);}
c+=m*f;for(int i=0;i<4;i++){float z=i==0?-6.62:i==1?-7.68:i==2?-8.77:-9.83,e=smoothstep(.045,.03,abs(p.z-z));c=mix(c,vec3(.05,.055,.06)+m*.55,e);}
c=mix(c,vec3(.006),smoothstep(.03,.02,abs(p.z+7.15))+smoothstep(.03,.02,abs(p.z+9.3)));return vec4(c,1.);
}`,build:m=>{m.use('#101318');m.quad([-24,ROAD,-5.2],[24,ROAD,-5.2],[24,ROAD,-10.6],[-24,ROAD,-10.6],{cut:60})}},
{glsl:`
vec3 drop(vec2 u,float s,float t){vec2 g=u*s,i=floor(g);float h=hash(i),h2=hash(i+7.);vec2 c=vec2(.25+.5*h,.25+.5*h2),q=fract(g)-c;float r=.09+.22*hash(i+3.);float d=length(q*vec2(1.,.8))/r;return vec3(q/r,smoothstep(1.,.72,d)*step(.42,h2));}
vec4 pane(vec2 uv,vec3 p,vec3 v){
float t=uP[1].y;vec3 n=vec3(0,0,1),r=reflect(-v,n);float nv=abs(v.z),fr=.04+.8*pow(1.-nv,5.);vec4 o=vec4(env(r,.02)*fr+LampC.rgb*lampSeen(p,r,.006)*1.1,fr*.6);
vec3 a=drop(p.xy,13.,t),b=KeyD.w>.5?drop(p.xy+vec2(.31,.17),27.,t):vec3(0);float col=floor(p.x*9.),sp=.10+.25*hash(vec2(col,2.)),y=fract(p.y*.55+t*sp*.4+hash(vec2(col,5.))),x=(fract(p.x*9.)-.5)+.16*sin(p.y*9.+col);float run=smoothstep(.13,.05,abs(x))*smoothstep(.0,.02,y)*smoothstep(.45,.0,y)*step(.55,hash(vec2(col,9.)));
vec3 warm=vec3(1.,.72,.42),cold=vec3(.3,.42,.6);for(int i=0;i<2;i++){vec3 q=i==0?a:b;float hi=smoothstep(.45,.0,length(q.xy-vec2(-.25,.38))),low=smoothstep(-.1,-.8,q.y);vec3 c=cold*(.05+.32*low)+warm*hi*.9;o.rgb=mix(o.rgb,c*.55,q.z*.6);o.a=mix(o.a,.42,q.z);}
o.rgb=mix(o.rgb,cold*.13+warm*.12*smoothstep(.06,.0,y),run*.6);o.a=mix(o.a,.35,run*.7);return o;
}`,build:m=>{m.use('#ffffff');for(const [a,b] of WIN)m.quad([a,SILL,-Z-.13],[b,SILL,-Z-.13],[b,HEAD,-Z-.13],[a,HEAD,-Z-.13],{cut:9})}}
]
};
function signs(g){
const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},text=(t,x,y,size,c,al='left',f=FONT)=>{g.fillStyle=c;g.font=`${size}px ${f}`;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(t,x,y)};g.clearRect(0,0,S,S);
box(0,0,640,384,'#1d2b25');for(let i=0;i<90;i++){g.globalAlpha=.03+.05*((i*37%11)/11);g.strokeStyle='#dfe9df';g.lineWidth=8+(i*13%23);g.beginPath();const x=(i*97)%640,y=(i*53)%384;g.moveTo(x,y);g.quadraticCurveTo(x+60,y-24,x+130,y+10);g.stroke()}g.globalAlpha=1;
const c='#e6efe4';text('TONIGHT',34,62,46,c);text('RAIN, MOSTLY',606,60,30,'#8fd6c6','right');g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(34,78);g.lineTo(604,82);g.stroke();
const tally=(n,x,y)=>{g.strokeStyle=c;g.lineWidth=4;g.lineCap='round';for(let i=0;i<n;i++){const k=Math.floor(i/5),j=i%5,X=x+k*66;g.beginPath();if(j<4){g.moveTo(X+j*12,y-26+(i*7%4));g.lineTo(X+j*12+(i%3)-1,y)}else{g.moveTo(X-8,y-6);g.lineTo(X+46,y-22)}g.stroke()}};
[['MARGE',13],['OTIS',9],['THE NEW ONE',4],['YOU',1]].forEach(([n,k],i)=>{text(n,36,128+i*50,32,i===3?'#f0c878':c);tally(k,266,128+i*50)});text('FASTEST RACK  8 MIN 08',36,340,28,'#f0c878');text('LOSER BUYS SOUP',604,340,28,'#ff9f86','right');
box(640,0,384,80,'#0c0f14');text('NIGHT LOOP',832,59,56,'#ffd071','center');box(640,80,384,80,'#0c0f14');text('POCKET 6.',832,139,60,'#7ff5dd','center');
box(640,160,192,224,'#d9c7a0');box(640,300,192,84,'#2d4b5a');g.fillStyle='#7a1f22';g.beginPath();g.moveTo(668,296);g.lineTo(804,296);g.lineTo(784,330);g.lineTo(690,330);g.fill();g.fillStyle='#f4ecd8';g.beginPath();g.moveTo(732,190);g.lineTo(732,290);g.lineTo(672,290);g.fill();g.beginPath();g.moveTo(740,206);g.lineTo(740,290);g.lineTo(796,290);g.fill();
box(832,160,192,224,'#e6b26a');g.fillStyle='#c4622d';g.beginPath();g.arc(928,250,36,0,TAU);g.fill();g.fillStyle='#3f5e4a';g.beginPath();g.moveTo(832,330);g.quadraticCurveTo(900,240,1024,320);g.lineTo(1024,384);g.lineTo(832,384);g.fill();g.fillStyle='#24392e';g.beginPath();g.moveTo(832,360);g.quadraticCurveTo(950,300,1024,356);g.lineTo(1024,384);g.lineTo(832,384);g.fill();
box(0,384,320,200,'#24435c');box(0,520,320,64,'#15303f');g.strokeStyle='#c4492d';g.lineWidth=7;for(const x of [90,232]){g.beginPath();g.moveTo(x-9,540);g.lineTo(x-9,420);g.moveTo(x+9,540);g.lineTo(x+9,420);g.stroke()}g.lineWidth=3;g.beginPath();g.moveTo(0,470);g.quadraticCurveTo(50,500,90,424);g.quadraticCurveTo(160,560,232,424);g.quadraticCurveTo(270,500,320,480);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(0,522);g.lineTo(320,522);g.stroke();
box(320,384,240,320,'#efe6cf');text('HOUSE RULES',440,430,34,'#5b1f1a','center');['Chalk first.','Then talk.','No sitting on','the table.','Rain is not','an excuse.'].forEach((t,i)=>text(t,440,478+i*36,25,'#2b2320','center',TEXT));
g.save();g.translate(688,512);g.fillStyle='#f4ecd8';g.beginPath();g.arc(0,0,126,0,TAU);g.fill();g.strokeStyle='#1a1512';for(let i=0;i<12;i++){g.lineWidth=i%3?5:10;g.beginPath();g.moveTo(0,-114);g.lineTo(0,i%3?-100:-92);g.stroke();g.rotate(TAU/12)}g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(0,0);g.lineTo(-46,-52);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(0,-94);g.stroke();g.restore();
box(816,384,208,256,'#17383a');text('SOUP',920,440,52,'#f0c878','center');['tomato','also tomato','coffee, brave'].forEach((t,i)=>text(t,920,494+i*40,26,'#f4ecd8','center',TEXT));box(0,584,320,60,'#c9993f');text('RING FOR CABLE CAR',160,626,34,'#1a1206','center');
}
return {light,room}});
def('book.js',()=>{
const {h,icon}=$('dom.js');
const {button}=$('ui.js');
const {canvas,symbol}=$('paint.js');
const {GROUPS,SECRETS}=$('secrets.js');
const {Mini}=$('minis.js');
const STEPS=[[10,'star','Brass badge'],[20,'wide','Midnight scoreboard'],[30,'cue','The cue After Hours']];
const sign=(id,have,size=112)=>{const c=canvas(size,size),g=c.getContext('2d');g.lineCap=g.lineJoin='round';g.lineWidth=size*(have?.05:.13);g.strokeStyle=g.fillStyle=have?'#f0c878':'#2b3a60';symbol(g,id-1,size/2,size/2,size*.34);return c};
class Book{
constructor(app){this.app=app}
open(){
const a=this.app,s=a.save,all=s.data.secrets,n=s.found,late=Object.keys(all).sort((x,y)=>all[y]-all[x])[0];this.at=+late||0;
a.ui.show('book',[a.ui.head('The Secret Book',()=>a.home()),
h('div',{class:'way'},h('b',{},`${n} of 30`),h('div',{},h('div',{class:'bar',role:'img','aria-label':`${n} of 30 secrets found`},h('i',{css:`width:${n/30*100}%`})),STEPS.map(([k,ic,text])=>{const have=n>=k,css=`left:${k/30*100}%`;return k===20&&have?this.board=h('button',{type:'button',class:'step have',css,onclick:()=>this.swap()},icon(ic),this.word()):h('span',{class:'step'+(have?' have':''),css},icon(ic),`${k} · ${text}`)}))),
h('div',{class:'leaf'},h('div',{},GROUPS.map(([name,from,to])=>{const l=SECRETS.slice(from-1,to);return h('section',{},h('h3',{},name,h('small',{},`${l.filter(q=>all[q.id]).length} of ${l.length}`)),h('div',{class:'grid30'},l.map(q=>this.tile(q,!!all[q.id]))))})),this.side=h('aside',{'aria-live':'polite'}))
],{back:()=>a.home(),focus:a.ui.byKeys});this.fill();
}
word(){return h('span',{},`Midnight scoreboard: ${this.app.data.settings.board==='midnight'?'on':'off'}`)}
swap(){const a=this.app,on=a.data.settings.board!=='midnight';a.save.set('board',on?'midnight':'classic');a.changed('board');a.sound.play('move');this.board.lastChild.replaceWith(this.word())}
tile(q,have){return h('button',{type:'button',class:'sec'+(have?' have':''),'aria-label':have?`Secret ${q.id}: ${q.name}. Found.`:`Secret ${q.id}. Not found yet.`,'aria-pressed':String(q.id===this.at),data:{id:q.id},onclick:()=>this.pick(q.id)},sign(q.id,have),h('b',{},q.id))}
pick(id){this.at=id;this.app.sound.play('move');for(const b of this.app.ui.screen.querySelectorAll('.sec'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));this.fill()}
fill(){
const a=this.app,d=a.save.data,id=this.at,q=SECRETS[id-1];if(!q){this.side.replaceChildren(h('div',{class:'dark'},sign(30,false,220)),h('h3',{},'Thirty small surprises'),h('p',{},'They are hidden in the menu, in the seven rooms, in good shots, in Crazy and in China Mode. Every one pays 25 coins, once.'),h('p',{class:'small'},'Choose a number. If you like, the book gives you a hint.'));return}
if(d.secrets[id]){
const m=this.mini=new Mini(id,{calm:!d.settings.motion}),day=new Date(d.secrets[id]);m.play();this.side.replaceChildren(m.el,h('p',{class:'over'},'Secret '+id),h('h3',{},q.name),h('p',{},q.pay),h('p',{class:'hint'},q.how),h('div',{class:'row'},button('Play it again',()=>{m.play(true);a.sound.play('click')},{icon:'replay',class:'main'}),d.secrets[id]>1e12?h('span',{class:'small'},'Found on '+day.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})):null));return;
}
const k=d.hints[id]||0;this.side.replaceChildren(h('div',{class:'dark'},sign(id,false,220)),h('p',{class:'over'},'Secret '+id),h('h3',{},'Not found yet'),...(k?[h('p',{class:'hint'},q.hint)]:[h('p',{class:'small'},'Hints cost nothing.')]),...(k>1?[h('p',{class:'hint'},q.clear)]:[]),...(k<2?[button(k?'A clearer hint':'Give me a hint',()=>{d.hints[id]=k+1;a.save.write();a.sound.play('paper');this.fill();if(a.ui.byKeys){const b=this.side.querySelector('button');b&&b.focus()}},{icon:'info',class:k?'':'main'})]:[]));
}
}
return {Book}});
def('fxview.js',()=>{
const {POCKETS,RAILS,HZ}=$('table.js');
const {TRAIN,PLANET,PORTAL,GRAVITY,BLOCK_H}=$('twists.js');
const {RAIL_TOP}=$('model.js');
const {Q,clamp,smooth}=$('math.js');
const ONE=[111,232,255],TWO=[186,140,255],GOLD=[255,205,96],MINT=[127,227,196],POST_C=[[255,205,96],[111,232,255],[186,140,255]];
const svg=s=>`<svg viewBox="0 0 64 64" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
const ART={
portal:svg('<circle cx="17" cy="42" r="12"/><circle cx="47" cy="20" r="12" stroke="#ba8cff"/><path d="M17 42h.1M47 20h.1" stroke-width="8"/>'),pinball:svg('<circle cx="32" cy="16" r="9"/><circle cx="15" cy="45" r="9" stroke="#ffcd60"/><circle cx="49" cy="45" r="9" stroke="#ba8cff"/><path d="m32 30 4 6-8 2 4 6" stroke-width="3"/>'),
ice:svg('<path d="M32 6v52M9.500 19l45 26M54.500 19l-45 26M25 10l7 7 7-7M25 54l7-7 7 7"/>'),boost:svg('<path d="m10 16 16 16-16 16M30 16l16 16-16 16" stroke="#ffcd60"/><path d="M56 10v44"/>'),
planet:svg('<circle cx="32" cy="32" r="11"/><ellipse cx="32" cy="32" rx="27" ry="10" transform="rotate(-24 32 32)" stroke-width="3"/>'),train:svg('<path d="M12 44V22h16v22M28 28h20v16H12M42 28V18h6"/><circle cx="19" cy="48" r="4.500"/><circle cx="41" cy="48" r="4.500"/>'),
big:svg('<circle cx="36" cy="32" r="22"/><circle cx="8" cy="46" r="5" stroke="#ffcd60"/><path d="M26 22a14 14 0 0 1 8-6" stroke-width="3"/>'),shuffle:svg('<path d="M14 14l12 12M26 14 14 26M38 38l12 12M50 38 38 50"/><circle cx="46" cy="18" r="9"/><circle cx="18" cy="46" r="9"/>'),
gravity:svg('<path d="M12 20h30M34 10l10 10-10 10" stroke="#ffcd60"/><path d="M12 44h30M34 34l10 10-10 10"/><path d="M56 8v48" stroke-width="3"/>'),layout:svg('<rect x="5" y="12" width="54" height="40" rx="6"/><path d="M24 12v18M40 52V34" stroke="#ffcd60" stroke-width="7"/>'),sizes:svg('<circle cx="22" cy="34" r="15"/><circle cx="47" cy="44" r="6" stroke="#ffcd60"/><circle cx="49" cy="22" r="6" stroke="#ba8cff"/>')
};
const post=m=>{m.use('#1a2036',{r:.4});m.lathe([[.0245,0],[.0245,.005],[.019,.008]],{sides:22});m.use('#20263c',{r:.6});m.lathe([[.019,.007],[.019,.014]],{sides:22});m.use('#e8e2d0',{r:.42});m.lathe([[.0185,.013],[.0225,.018],[.0235,.027],[.0225,.036],[.0185,.041]],{sides:24});m.use('#c9993f',{r:.25,m:1});m.lathe([[.0185,.04],[.02,.043],[.0185,.046]],{sides:22})};
const postCap=m=>{m.use('#ffffff',{r:.3,g:1});m.lathe([[.0178,.0455],[.0165,.052],[.011,.0565],[0,.0585]],{sides:22})};
const moon=m=>{m.use('#c9c6bd',{r:.95});m.ball(0,0,0,.034,.034,.034,{sides:26,rows:18});m.use('#8f8c86',{r:1});for(const [a,b,r] of [[.4,.5,.012],[1.9,.2,.009],[3.1,.7,.011],[4.4,-.2,.013],[5.3,.6,.008],[2.6,-.6,.01],[.9,-.5,.009]]){const c=Math.cos(b),p=[Math.cos(a)*c*.0252,Math.sin(b)*.0252,Math.sin(a)*c*.0252];m.ball(...p,r,r,r,{sides:12,rows:8})}};
const train=m=>{
m.use('#1b2030',{r:.5});m.box(0,.0085,0,.044,.012,TRAIN.long-.012,{bevel:.002});m.use('#0c1020',{r:.5});for(const z of [-.082,-.05,.008,.04,.072])for(const x of [-1,1]){m.rod([x*.0215,.0105,z],[x*.0275,.0105,z],.0105,.0105,{sides:14})}
m.use('#0f7c74',{r:.25});m.rod([0,.0375,-.002],[0,.0375,.088],.0185,.0185,{sides:18});m.box(0,.02,-.018,.052,.047,.036,{bevel:.003});m.use('#c9993f',{r:.25,m:1});m.box(0,.067,-.018,.06,.005,.044,{bevel:.002});for(const z of [.02,.045,.07])m.ring(0,.0375,z,.0188,.0013,{rx:Math.PI/2,sides:20,tube:5});m.rod([0,.053,.07],[0,.083,.07],.006,.0095,{sides:14});m.rod([0,.054,.035],[0,.066,.035],.0075,.006,{sides:12});
m.use('#101423',{r:.4});m.rod([0,.0375,.088],[0,.0375,.0925],.0165,.0165,{sides:18});m.use('#ffeec0',{g:3.2});m.rod([0,.0375,.092],[0,.0375,.095],.0062,.0062,{sides:12});m.use('#ffe2a4',{g:1.6});for(const x of [-1,1])m.box(x*.0262,.042,-.018,.0012,.014,.02);
m.use('#b3262f',{r:.4});m.prism([[-.026,.086],[.026,.086],[.012,.1],[-.012,.1]],.004,.016);m.use('#24386e',{r:.35});m.box(0,.02,-.069,.052,.02,.052,{bevel:.002});m.use('#c9993f',{r:.3,m:1});m.box(0,.038,-.069,.056,.0035,.056);m.use('#0b0b0e',{r:.06});m.ball(0,.0545,-.069,.0175,.0175,.0175,{sides:18});m.use('#f3ead6',{r:.3});m.in(()=>m.lathe([[.0078,.0167],[0,.0178]],{sides:14}),0,.0545,-.069);
};
const block=m=>{m.use('#8d2f3c',{r:.75,t:'velvet'});m.box(0,0,0,1,BLOCK_H*.8,1);m.use('#c9993f',{r:.25,m:1});m.box(0,BLOCK_H*.8,0,.94,BLOCK_H*.2,.94)};
const signal=m=>{m.use('#d8dce2',{r:.4,m:.6});m.rod([0,0,0],[0,.078,0],.0026,.0026,{sides:8});m.use('#f3f0e6',{r:.5});for(const a of [.7,-.7])m.in(()=>m.box(0,-.0025,.0025,.05,.005,.002),0,.074,0,0,0,a);m.use('#15181f',{r:.5});m.box(0,.05,.0015,.036,.013,.006,{bevel:.002})},bulb=m=>{m.use('#ff2a2a',{g:3});m.ball(0,0,0,.0046,.0046,.0046,{sides:10})};
const bumper=p=>m=>{const w=p.mouth+.006;m.use('#c9993f',{r:.24,m:1});m.box(0,0,.011,w,.044,.018,{bevel:.004});m.use('#7a1f28',{r:.7});m.box(0,.008,.0015,w-.01,.024,.004,{bevel:.0018});
m.in(()=>{m.use('#c9993f',{r:.26,m:1});m.lathe([[.0655,RAIL_TOP+.001],[.0655,RAIL_TOP+.006],[.061,RAIL_TOP+.0085],[0,RAIL_TOP+.0095]],{sides:36});m.use('#241606',{r:.6});for(const a of [.785,-.785])m.in(()=>m.box(0,RAIL_TOP+.0092,0,.062,.0016,.011,{bevel:.0006}),0,0,0,0,a,0)},0,0,p.side?p.r+.006:.095-.0635+.03);
};
class TwistLook{
constructor(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
clear(){this.hot=[0,0,0];this.kick=0;this.warp=[0,0]}
note(e){if(e.type==='post')this.hot[e.k]=1;else if(e.type==='boost')this.kick=1;else if(e.type==='portal')this.warp=[1,1]}
step(dt){for(let i=0;i<3;i++)this.hot[i]*=Math.exp(-4.5*dt);this.kick*=Math.exp(-4*dt);for(let i=0;i<2;i++)this.warp[i]*=Math.exp(-3*dt)}
flats(v,fx,t,k=1){
if(!fx||k<=0)return;const f=v.flats,d=fx.d,id=fx.id;
if(id==='portal')d.p.forEach((p,i)=>{const c=i?TWO:ONE,w=this.warp[i],r=PORTAL;f.glow(p.x,p.z,.17+w*.08,c,(.7+w*.3)*k,{hole:r});f.disc(p.x,p.z,r,[5,7,17],.95*k,{soft:.004});for(let j=0;j<3;j++){const q=(t*.55+j/3)%1;f.ring(p.x,p.z,r*(1-q)+.002,.0022,c,(q*.75)*k,{dashes:7,turn:t*2+j*2,list:'add'})}f.ring(p.x,p.z,r,.0055+w*.003,c,k);f.ring(p.x,p.z,r+.011,.0016,c,.55*k,{dashes:12,turn:-t})});
else if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],used=fx.posts[i]>0;f.shadow(p.x,p.z,.021,.8*k,0);f.glow(p.x,p.z,.1+h*.16,POST_C[i],(.34+h*.9+(used?0:.1*Math.sin(t*3+i)))*k);f.ring(p.x,p.z,.034+h*.02,.0018,POST_C[i],(used?.35:.8)*k,{dashes:used?9:0,turn:t*.5})});
else if(id==='ice'){f.ice(d.x,d.z,d.hx,d.hz,[178,222,248],.94*k);const z0=Math.max(-HZ,d.z-d.hz),z1=Math.min(HZ,d.z+d.hz);for(const s of [-1,1])f.line(d.x+s*d.hx,z0,d.x+s*d.hx,z1,.003,[232,248,255],.8*k);if(d.hz<HZ-.01)for(const s of [-1,1])f.line(d.x-d.hx,d.z+s*d.hz,d.x+d.hx,d.z+s*d.hz,.003,[232,248,255],.8*k)}
else if(id==='boost'){
const r=RAILS[d.rail],on=fx.charges>0,o=(a,b)=>[r.px+r.nx*b+r.tx*a,r.pz+r.nz*b+r.tz*a],[x1,z1]=o(.02,.028),[x2,z2]=o(r.l-.02,.028),[a1,b1]=o(0,-.028),[a2,b2]=o(r.l,-.028),c=on?GOLD:[120,110,90];f.arrows(x1,z1,x2,z2,.034,c,(on?.75:.16)*k,{size:.05,speed:on?2.4:0});
f.line(a1,b1,a2,b2,.022,c,(on?.62+.18*Math.sin(t*5):.2)*k+this.kick*.6,{y:RAIL_TOP+.0012});f.glow((x1+x2)/2,(z1+z2)/2,.42,GOLD,(on?.22:0)*k+this.kick*.6);for(let i=0;i<2;i++){const [x,z]=o(r.l/2+(i-.5)*.05,-.104);f.disc(x,z,.011,i<fx.charges?GOLD:[44,40,38],k,{y:RAIL_TOP+.002});f.ring(x,z,.013,.0024,[250,238,210],.9*k,{y:RAIL_TOP+.002})}
}else if(id==='planet'){const left=fx.live?clamp((PLANET.time-fx.t)*2,0,1):1,q=(.3+.7*left)*k;f.ring(d.x,d.z,PLANET.range,.0024,[214,220,240],.75*q,{dashes:40,turn:t*.12});for(let j=0;j<4;j++){const a=(t*.3+j/4)%1;f.ring(d.x,d.z,PLANET.range*(1-a),.0016,[180,196,240],.42*a*q,{list:'add'})}f.glow(d.x,d.z,.3,[150,170,255],.3*q);f.shadow(d.x,d.z,.03,.5*k,.4)}
else if(id==='train'){f.line(0,-HZ,0,HZ,.074,[52,36,24],.62*k,{dash:.05});for(const s of [-1,1])f.line(s*.0225,-HZ,s*.0225,HZ,.0042,[206,212,220],.92*k);if(fx.trainOn)f.shadow(0,clamp(fx.train,-HZ,HZ),.045,.7,0);else if(!fx.live)f.arrows(0,-.2,0,.2,.05,[255,120,110],.4*k,{size:.09,speed:.8})}
else if(id==='gravity'){const q=(fx.live?clamp((GRAVITY.time-fx.t)*2,0,1):1)*k,c=Math.cos(d.a),s=Math.sin(d.a);if(q>0)for(let i=-2;i<=2;i++){const x=-s*i*.24*(1+Math.abs(s)),z=c*i*.2,l=.19+.16*Math.abs(c);f.arrows(x-c*l,z-s*l,x+c*l,z+s*l,.05,i%2?TWO:ONE,(fx.live?.55:.4)*q,{size:.09,speed:fx.live?2.6:1.1})}}
else if(id==='shuffle')for(let i=0;i<6;i++){const p=POCKETS[i],shut=d.closed.includes(i);if(shut)continue;f.ring(p.x,p.z,.071,.0036,MINT,(.4+.14*Math.sin(t*2+i))*k,{y:RAIL_TOP+.0036})}
}
solids(v,fx,t,k=1){
if(!fx||k<=.02)return;const d=fx.d,id=fx.id,none=[0,0,0,1];
if(id==='pinball')d.p.forEach((p,i)=>{const h=this.hot[i],s=.3+.7*k,c=POST_C[i].map(q=>(q/255)**3.4*(fx.posts[i]?.45:1)*(.95+h*2.4));v.thing('post',()=>v.build(post),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)]);v.thing('postcap',()=>v.build(postCap),p.x,0,p.z,none,[s*(1+h*.12),s*(1-h*.14),s*(1+h*.12)],{uTint:[...c,1]});v.sprites.add(p.x,.056,p.z,.05+h*.05,c[0],c[1],c[2],.5+h*.5,1)});
else if(id==='layout')for(const b of d.b)v.thing('block',()=>v.build(block),b.x,-.0005-(1-k)*.05,b.z,none,[b.hx*2,1,b.hz*2]);
else if(id==='planet'){const y=.1+Math.sin(t*1.3)*.008,s=.3+.7*k;v.thing('moon',()=>v.build(moon),d.x,y,d.z,Q.euler(.35,t*.5,.2),s);v.sprites.add(d.x,y,d.z,.12,.32,.36,.6,.5,1)}
else if(id==='shuffle')for(const i of d.closed){const p=POCKETS[i],drop=(1-smooth(0,1,k))*.16;v.thing(p.side?'plugS':'plugC',()=>v.build(bumper(p)),p.mx+p.ax*(p.side?.004:.012),drop,p.mz+p.az*(p.side?.004:.012),Q.axis(0,1,0,Math.atan2(p.ax,p.az)))}
else if(id==='train'){
const z=fx.train,edge=HZ+.02,out=clamp((Math.abs(z)-edge)/.16,0,1);if(fx.trainOn&&Math.abs(z)<HZ+.2){const y=-.13*out*out,tilt=-Math.sign(z)*out*.62*-1;v.thing('train',()=>v.build(train),0,y+Math.abs(Math.sin(z*95))*.0012,z,Q.axis(1,0,0,tilt*(z<0?1:1)));if(out<.3){v.sprites.add(0,.0375,z+.1,.05,1,.85,.5,.5,1);for(let i=0;i<4;i++){const a=(t*1.6+i/4)%1;v.sprites.add(Math.sin(i*4+t)*.006,.09+a*.1,z+.07-a*.12,.01+a*.022,.62,.64,.68,.4*(1-a),0)}}}
const warn=!fx.live||fx.train<TRAIN.end-.2,on=Math.floor(t*2.6)%2;for(const s of [-1,1]){const x=s*.125,zz=s*(HZ+.103),turn=s<0?none:Q.axis(0,1,0,Math.PI);v.thing('signal',()=>v.build(signal),x,RAIL_TOP,zz,turn);for(let j=0;j<2;j++){const lit=warn&&(on===j),q=(j-.5)*.022*(s<0?1:-1),zf=zz+(s<0?.0055:-.0055);v.thing('bulb',()=>v.build(bulb),x+q,RAIL_TOP+.0565,zf,none,1,{uTint:lit?[1.6,1.6,1.6,1]:[.12,.05,.05,1]});if(lit)v.sprites.add(x+q,RAIL_TOP+.0565,zf,.035,1,.12,.1,.9*k,1)}}
}
}
}
return {ART,TwistLook}});
def('crazy.js',()=>{
const {CRAZY,PAY}=$('data.js');
const {random,newSeed,mix,ease,smooth}=$('math.js');
const {rack,HEAD,R,POCKETS,nearestFree}=$('table.js');
const {twist,setTwist,twistData,clearTwist,closePair,shrink,CrazyRun,Fx}=$('twists.js');
const {TwistLook,ART}=$('fxview.js');
const {payCrazy}=$('save.js');
const {viewGoal}=$('cameras.js');
const {Session}=$('session.js');
const {h}=$('dom.js');
const num=n=>n.toLocaleString('en-US');
class Crazy extends Session{
constructor(app,{resume=null,seed=null}={}){
super(app,'crazy');this.look=new TwistLook();this.show1=0;const s=app.save.data,y=this.play;
if(resume){this.run=new CrazyRun({...resume.run,best:s.best.crazy});y.lay(resume.balls,this.run.seed);y.fillTray(this.run.down);if(resume.fx&&!this.run.offer){y.sim.fx=new Fx(resume.fx.id,resume.fx.d);if(resume.fx.id==='sizes')shrink(y.sim,resume.fx.d);y.tick.sync();this.show1=1}}
else{const q=seed??newSeed();this.run=new CrazyRun({seed:q,best:s.best.crazy});y.lay([{id:0,x:HEAD,z:0},...rack(q)],q)}
s.last={mode:'crazy'};this.seen=0;this.mult=0;this.store();
}
ready(){this.turn()}
resumed(){if(this.run.offer&&!this.done)this.offer()}
store(){const s=this.app.save,f=this.play.sim.fx;s.data.resume={mode:'crazy',run:this.run.save(),balls:this.play.balls().map(b=>({id:b.id,x:b.x,z:b.z,q:b.q})),fx:f?{id:f.id,d:f.d}:null};s.write()}
turn(){this.locked=false;this.rested=null;this.still=null;this.set1=false;if(this.run.over){this.finish();return}if(this.run.offer){this.offer();return}if(this.run.twist==='big'){this.grow=0;this.app.sound.play('charge')}else this.aim()}
aim(){
const r=this.run,y=this.play,x=this.extra=r.extra;this.hurry=x&&x.time||0;if(x){this.app.sound.play('charge');this.say({gold:`The ${x.ball} is golden. Pot it with this shot for +${x.points}.`,double:'Double shot: everything counts twice.',dark:`Lights out. Every ball you pot in the dark pays +${x.points}.`,rush:`Hurry up! Shoot within ${x.time} seconds and pot something for +${x.points}.`}[x.id],'good',6)}this.mine=true;y.turn({hand:r.hand?(r.shot===0?'kitchen':'any'):false,legal:null,cue:this.gear.cue});
if(r.shot===0)this.say(`Ten shots, any order. ${num(PAY.crazy.goal)} points or an empty table win.`,'',5);
}
offer(){
const r=this.run,y=this.play;this.mine=false;y.phase='off';clearTwist(y.sim);this.show1=0;this.peek=null;
const card=id=>{const t=twist(id);return h('button',{type:'button',class:'tw',data:{id},onclick:()=>this.choose(id),onpointerenter:()=>this.preview(id),onfocus:()=>this.preview(id)},h('span',{class:'ic',html:ART[id]}),h('span',{class:'tx'},h('b',{},t.name),h('span',{},t.rule)))};
this.ui.show('twists',[h('h2',{},r.shot?'Pick the next twist':'Pick a twist'),h('div',{class:'cards2'},r.offer.map(card)),h('p',{class:'small'},r.left>=CRAZY.every?'It stays for three shots.':r.left===1?'It stays for the last shot.':'It stays until the end.')],{focus:true,key:e=>{if(e.key==='Escape'){this.app.pause();return true}return false}});
this.preview(r.offer[0]);
}
area(){const a=this.ui.area();if(this.ui.name==='twists'){const b=this.ui.screen.getBoundingClientRect(),c=this.ui.screen.querySelector('h2');if(c)a[3]=Math.max(a[3],b.bottom-c.getBoundingClientRect().top+10)}return a}
preview(id){
if(this.peek&&this.peek.id===id)return;const r=this.run,was=this.play.sim,seed=r.seedFor(id);this.peek=id==='big'?new Fx('big',{}):new Fx(id,twistData(was,id,seed));this.show1=0;this.look.clear();this.app.sound.play('move');for(const b of this.ui.screen.querySelectorAll('.tw'))b.classList.toggle('at',b.dataset.id===id);
}
choose(id){
const r=this.run;r.choose(id);setTwist(this.play.sim,id,r.twistSeed);if(id==='big')this.play.sim.size(0,R);this.peek=null;this.ui.close();this.app.sound.play(id==='train'?'crossing':id==='boost'?'charge':'good');this.say(twist(id).rule,'good',7);this.store();this.turn();
}
tick(dt){
if(this.extra&&this.mine&&this.play.aiming&&!this.ui.open)this.hurry=Math.max(0,this.hurry-dt);this.app.view.dim=mix(this.app.view.dim||1,this.extra&&this.extra.id==='dark'&&!this.done?.34:1,1-Math.exp(-3*dt));
this.look.step(dt);const s=this.play.sim,f=s.fx;this.show1=Math.min(1,this.show1+dt*2.4);
if(this.grow!==undefined){this.grow+=dt/.42;const big=R*mix(1,2,ease.back(Math.min(1,this.grow)));s.size(0,Math.min(big,R*2.05));if(s.on(0))s.y[0]=s.r[0];if(this.grow>=1){this.grow=undefined;s.size(0,2*R);if(s.on(0)){const [x,z]=nearestFree(s,s.x[0],s.z[0],{r:2*R});this.play.put(0,x,z)}this.play.tick.sync();this.aim()}}
if(f)for(;this.seen<f.events.length;this.seen++){const e=f.events[this.seen];this.look.note(e);if(e.type==='portal'){for(const p of [e.from,e.to])this.app.bits.ring(p.x,.012,p.z,.09,[.45,.85,1,.8],.45)}else if(e.type==='boost'){this.app.sound.play('charge');this.app.bits.sparks(e.x,.03,e.z,14,[1,.75,.3,1])}else if(e.type==='post'){const p=f.d.p[e.k];this.app.bits.sparks(p.x,.04,p.z,8,[1,.85,.5,1],.7);if(e.first)this.pop('+'+CRAZY.post,p.x,.09,p.z)}}
if(this.play.phase==='roll'&&f&&f.id==='train'&&f.trainOn&&!this.toot){this.toot=true;this.app.sound.play('toot');this.app.sound.play('train')}
}
pop(text,x,y,z,tone=''){const q=this.app.view.spot(x,y,z);this.ui.pop(text,q[0],q[1],tone)}
event(e){
if(this.play.phase!=='roll'&&this.play.phase!=='stroke')return;if(e.type==='cue'){this.mult=0;this.seen=0;this.toot=false}
else if(e.type==='pot'){const p=POCKETS[e.b];if(e.a===0)this.pop('Scratch',p.x,.08,p.z,'bad');else{this.mult=Math.min(CRAZY.mostCombo,this.mult+1);this.pop(`+${CRAZY.ball*this.mult}`+(this.mult>1?`  ×${this.mult}`:''),p.x,.08,p.z,this.mult>2?'big':'')}}
}
settled(log,shot){
const r=this.run,y=this.play,s=y.sim,fx=s.fx,app=this.app,o=r.judge(log,fx,this.extra,this.hurry>0),f=o.facts;this.extra=null;this.mine=false;if(r.twist==='big')s.size(0,R);if(s.on(0))s.y[0]=s.r[0];y.tick.sync();
app.shotDone&&app.shotDone({log,shot,facts:f,mode:'crazy',film:y.films[y.films.length-1],sim:s,down:r.down});
if(fx&&fx.used)app.track('twist',1,fx.id);if(f.pots.length>=3)app.track('combo3',1);const banks=f.pots.filter(q=>q.rails.length).length;if(banks&&!f.scratch)app.track('bank',banks);app.save.data.best.combo=Math.max(app.save.data.best.combo,f.pots.length);
app.sound.play(f.scratch?'foul':f.pots.length?'good':'move');this.say(o.line,f.scratch?'foul':f.pots.length?'good':'',5);
if(r.over||r.offer){clearTwist(s);y.tick.sync();this.show1=0}else if(fx&&fx.id==='shuffle'){fx.reset();if(f.pots.length){s.fx=new Fx('shuffle',{closed:closePair(random((r.seed+r.shot*571)>>>0),fx.d.closed)});this.show1=0;app.sound.play('clunk')}}else if(fx)fx.reset();
this.seen=0;this.store();this.later(r.over?1.1:f.scratch?1:.45,()=>this.turn());
}
finish(){
const r=this.run,app=this.app,s=app.save,best=s.data.best.crazy,record=r.score>best;clearTwist(this.play.sim);this.done=true;const pay=s.pay(r.id,payCrazy({points:r.score,cleared:r.cleared}));
if(pay.paid){s.data.stats.crazy++;if(record)s.data.best.crazy=r.score;if(r.cleared)app.track('crazyClear',1);app.track('crazyScore',r.score)}s.data.resume=null;s.write();app.progress.match({mode:'crazy',won:r.cleared||r.score>=PAY.crazy.goal});app.sound.play(r.cleared||record?'win':'coin');
app.ui.results({over:record?'New personal best':null,title:r.cleared?'Table cleared':r.score>=PAY.crazy.goal?'You win':'Out of shots',score:num(r.score),text:r.cleared?`Fifteen balls, ${r.shot===1?'one shot':r.shot+' shots'}.`:`${r.down.length} of 15 balls. Personal best: ${num(Math.max(best,r.score))}.`,lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),
buttons:[['Retry same layout',()=>app.start('crazy',{seed:r.seed}),'main','replay'],['New mix',()=>app.start('crazy',{}),'','play'],['Home',()=>app.leaveTo('home')]]});
}
goal(){if(this.ui.name==='twists')return viewGoal(this.app.cam,'top',{x:0,z:0,angle:0,zoom:1});return super.goal()}
decorate(v,sim,dt,film){
const f=film?sim.fx:this.peek||sim.fx,t=v.time;if(!f)return;this.look.flats(v,f,t,film?1:smooth(0,1,this.show1));
if(!film&&this.extra&&this.extra.id==='gold'&&sim.on(this.extra.ball)){const i=this.extra.ball;v.flats.glow(sim.x[i],sim.z[i],.13,[255,205,90],.5);v.flats.ring(sim.x[i],sim.z[i],sim.r[i]*1.5,.005,[255,214,110],.9,{dashes:8,turn:t*2})}
if(this.peek&&this.peek.id==='big'&&sim.on(0))v.flats.ring(sim.x[0],sim.z[0],2*R,.004,[255,255,255],.6+.3*Math.sin(t*5),{dashes:14,turn:t});
}
dressScene(o,sim,film){const f=film?sim.fx:this.peek||sim.fx;if(f)o.solid=v=>this.look.solids(v,f,v.time,film?1:this.show1);return o}
cards(){
const r=this.run,t=r.twist&&!r.offer?twist(r.twist):null,left=Math.min(r.until,CRAZY.shots)-r.shot;return {left:{name:'Score',note:this.extra?this.extra.name+(this.extra.time?` ${Math.ceil(this.hurry)} s`:''):r.score<PAY.crazy.goal?`${num(PAY.crazy.goal)} wins`:`Best ${num(Math.max(r.best,r.score))}`,big:num(r.score),cls:'lit'},mid:{big:String(r.left),text:r.left===1?'shot left':'shots left',dots:Array.from({length:CRAZY.shots},(_,i)=>i<r.shot?'on':'')},right:t?{name:t.name,note:left===1?'last shot':`${left} shots`,text:t.rule,cls:'lit'}:{name:'Twist',note:`${15-r.down.length} balls left`}};
}
pauseInfo(){return {text:'Your run is saved after every shot. You can leave and come back later.',restart:'New run',confirm:this.done?null:'This run is not finished. Its points will be lost.'}}
restart(){this.app.start('crazy',{force:true})}
leave(){clearTwist(this.play.sim);this.app.view.dim=1;super.leave()}
}
return {Crazy}});
def('coach.js',()=>{
const {R,HX,HZ,HEAD,POCKETS,RAILS,rack,free}=$('table.js');
const {Sim,cueSpeed}=$('physics.js');
const {facts}=$('rules.js');
const {shots}=$('ai.js');
const {PHYSICS:P}=$('data.js');
const {wrap,deg}=$('math.js');
const turned=(u,a)=>[u[0]*Math.cos(a)-u[1]*Math.sin(a),u[0]*Math.sin(a)+u[1]*Math.cos(a)],unit=(x,z)=>{const l=Math.hypot(x,z)||1;return [x/l,z/l]};
function shotLine(x,z,k,far,cut=0){const p=POCKETS[k],u=unit(p.mx-x,p.mz-z),g=[x-u[0]*2*R,z-u[1]*2*R],d=turned(u,deg(cut));return {u,ghost:g,cue:[g[0]-d[0]*far,g[1]-d[1]*far],angle:Math.atan2(d[1],d[0])}}
const ball=(id,x,z)=>({id,x,z});
const before=(k,far,off=0)=>{const p=POCKETS[k],u=turned([p.ax,p.az],deg(off));return [p.mx-u[0]*far,p.mz-u[1]*far]};
const straight=(id,x,z,k,far)=>[ball(0,...shotLine(x,z,k,far).cue),ball(id,x,z)];
const PRESETS=[
{id:'rack',name:'Full rack',note:'Everything on the table.',balls:s=>[ball(0,HEAD,0),...rack(s)],power:.6},
{id:'empty',name:'Empty cloth',note:'Only the cue ball. Add what you like.',balls:()=>[ball(0,HEAD,0)],power:.4},
{id:'straight',name:'Straight shot',note:'Cue ball, ball and pocket on one line.',balls:()=>straight(1,.42,-.06,2,.7),power:.4},
{id:'cut',name:'Cut shot',note:'Hit the ball on its side to send it away at an angle.',balls:()=>{const l=shotLine(.62,-.16,2,.78,34);return [ball(0,...l.cue),ball(3,.62,-.16)]},power:.4},
{id:'bank',name:'Bank shot',note:'The ball goes to a cushion first, then into the pocket.',balls:()=>[ball(0,.6,.42),ball(5,.42,-.2)],power:.45},
{id:'kick',name:'Kick shot',note:'The way is blocked: go over a cushion with the cue ball.',balls:()=>[ball(0,-.45,.05),ball(11,.35,.3),ball(4,1.14,.53)],power:.45},
{id:'stop',name:'Stop shot',note:'A little below the middle: the cue ball stays where it hits.',balls:()=>straight(2,.4,-.08,2,.6),power:.55,up:-.17},
{id:'draw',name:'Draw',note:'Low on the cue ball: it comes back.',balls:()=>straight(6,.35,-.1,2,.45),power:.6,up:-.42},
{id:'follow',name:'Follow',note:'High on the cue ball: it runs after the ball.',balls:()=>straight(7,.1,.05,2,.45),power:.4,up:.4},
{id:'break',name:'Break',note:'Full power at the front ball.',balls:s=>[ball(0,HEAD-.12,.16),...rack(s)],power:1,up:.06}
];
function study(film){
const f=facts(film.log),s=new Sim().copy(film.start),c=film.cmd;s.strike(c.angle,cueSpeed(c.power),c.side,c.up,c.tilt||0);const o={facts:f,spin:null,from:[film.start.x[0],film.start.z[0]],rails:[f.cueRails,f.first?film.log.filter(e=>e.type==='rail'&&e.a===f.first).length:0]};
if(f.first){while(s.time+P.step<f.firstT)s.step();const v=Math.hypot(s.vx[0],s.vz[0])||1e-6,dx=s.vx[0]/v,dz=s.vz[0]/v,r=s.r[0];o.speed=v;o.dir=[dx,dz];o.spin={roll:(s.wx[0]*dz-s.wz[0]*dx)*r/v,side:s.wy[0]*r/v};o.touch=[f.spot[0],f.spot[1]];const b=f.first;o.object=[film.start.x[b],film.start.z[b]];o.push=unit(o.object[0]-o.touch[0],o.object[1]-o.touch[1])}
return o;
}
function spinText(s){
if(!s)return '–';const r=s.roll,side=Math.abs(s.side)>.12?`, ${s.side>0?'right':'left'} side`:'';return (r>1.12?`Topspin ${Math.round((r-1)*100)}%`:r>.82?'Rolling':r>.12?'Half rolling':r>-.12?'Sliding':`Backspin ${Math.round(-r*100)}%`)+side;
}
function tidy(l,off=.0012){
if(l.length<3)return l.slice();const o=[l[0]];let a=0;
for(let i=2;i<l.length;i++){const [x,z]=l[a],dx=l[i][0]-x,dz=l[i][1]-z,d=Math.hypot(dx,dz)||1e-9;for(let k=a+1;k<i;k++)if(Math.abs((l[k][0]-x)*dz-(l[k][1]-z)*dx)/d>off){a=i-1;o.push(l[a]);break}}
o.push(l[l.length-1]);return o;
}
function challenge(rnd){
const s=new Sim();
for(let n=0;n<600;n++){
const k=rnd.int(6),side=POCKETS[k].side,id=1+rnd.int(15),[x,z]=before(k,rnd.range(.2,.75),rnd.range(-1,1)*(side?24:20)),cut=rnd.range(6,36)*(rnd()<.5?-1:1),l=shotLine(x,z,k,rnd.range(.3,.7),cut);if(id===8)continue;
for(let i=0;i<16;i++)s.take(i);if(!free(s,x,z)||Math.abs(x)>HX-.1||Math.abs(z)>HZ-.1)continue;s.put(id,x,z);if(!free(s,...l.cue)||Math.abs(l.cue[0])>HX-.09||Math.abs(l.cue[1])>HZ-.09)continue;s.put(0,...l.cue);
const shot={angle:l.angle,power:rnd.range(.28,.5),side:0,up:rnd.pick([0,0,.3,-.35])};s.strike(shot.angle,cueSpeed(shot.power),0,shot.up);s.run(16);
if(!s.on(0)||s.on(id)||!s.log.some(e=>e.type==='pot'&&e.a===id&&e.b===k)||Math.abs(s.x[0])>HX-.16||Math.abs(s.z[0])>HZ-.14||Math.hypot(s.x[0]-l.cue[0],s.z[0]-l.cue[1])<.32)continue;
return {balls:[ball(0,...l.cue),ball(id,x,z)],target:{x:s.x[0],z:s.z[0],r:.13},ball:id,pocket:k,shot};
}
return null;
}
function rebound(film,id,rail){
const l=film.log.filter(e=>(e.a===id||e.type==='hit'&&e.b===id)&&['hit','rail','jaw','pot'].includes(e.type)),i=l.findIndex(e=>e.type==='rail'&&e.a===id&&e.b===rail);if(i<0)return null;const n=RAILS[rail],at=l[i],a=i?l[i-1]:{x:film.start.x[id],z:film.start.z[id]},b=l[i+1]||film.rest&&film.rest[id];if(!b)return null;const one=p=>{const dx=p.x-at.x,dz=p.z-at.z;return Math.atan2(Math.abs(dx*n.tx+dz*n.tz),Math.abs(dx*n.nx+dz*n.nz))*180/Math.PI};return {x:at.x,z:at.z,a,b,in:one(a),out:one(b)};
}
const diamonds=(x,z,digits=1)=>`${((x+HX)/(2*HX)*8).toFixed(digits)} · ${((z+HZ)/(2*HZ)*4).toFixed(digits)}`;
function thickness(o,u){const d=o.dir,ang=n=>wrap(Math.atan2(n[1],n[0])-Math.atan2(d[1],d[0])),need=ang(u),got=ang(o.push)*Math.sign(need||1),off=got-Math.abs(need);return {off,side:Math.abs(off)<deg(.35)?'right':off<0?'thick':'thin'}}
const L1=before(2,.4,-10),L2=before(2,.22),L3=before(2,.4),L4=before(2,.8,-15),L6=before(3,.45,-6),L7=before(2,.34,-6);
const A1=shotLine(...L1,2,.4),A2=shotLine(...L2,2,.35,28),A3=shotLine(...L3,2,.4,32),A4=shotLine(...L4,2,.35),A6=shotLine(...L6,3,.45,10),A7=shotLine(...L7,2,.42,7);
const potted=(o,id)=>o.facts.pots.find(p=>p.ball===id),miss=o=>!o.facts.first?'You missed the ball completely. Try again.':o.facts.scratch?'The cue ball went in as well. Try a little softer.':'Not in yet. Try again.';
const B5={cue:[.519,-.019],ball:[.4,-.44],angle:-1.8376,power:.5,mark:.353};
const N7=[ball(0,...A7.cue),ball(3,...L7),ball(6,.1,.4),ball(11,.9,.38)];
const LESSONS=[
{name:'Line it up',steps:[
{text:'Aim until the see-through ball sits on the ring.',near:[.62,-.12],aimOnly:true,balls:[ball(0,...A1.cue),ball(1,...L1)],turn:.13,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0}},
{text:'Now press, pull back and let go to sink the ball.',near:[.62,-.12],balls:[ball(0,...A1.cue),ball(1,...L1)],keep:true,power:.3,ghost:A1.ghost,pocket:2,demo:{angle:A1.angle,power:.3,side:0,up:0},judge:o=>potted(o,1)?{ok:true,say:o.facts.scratch?'Straight in. A little softer, and the cue ball stays out.':'Straight in.'}:{ok:false,say:o.facts.first?'Close. Put the see-through ball exactly on the ring first.':miss(o)}}]},
{name:'Find the speed',steps:[
{text:'Sink the ball so gently that the cue ball stops inside the circle.',near:[.68,-.1],balls:[ball(0,...A2.cue),ball(2,...L2)],aim:A2.angle+.004,power:.75,zone:{x:1,z:-.21,r:.2},pocket:2,demo:{angle:A2.angle,power:.32,side:0,up:0},judge:(o,s,q)=>{const pot=potted(o,2),z=q.zone,d=s.on(0)?Math.hypot(s.x[0]-z.x,s.z[0]-z.z):9;if(pot&&d<z.r)return {ok:true,say:'That is the right speed.'};
if(o.facts.scratch)return {ok:false,say:'The cue ball fell in. Pull back less.'};if(!pot)return {ok:false,say:miss(o)};const went=Math.hypot(s.x[0]-o.touch[0],s.z[0]-o.touch[1]);return {ok:false,say:went>.45?'In, but too fast: the cue ball ran out of the circle.':'In, but the cue ball did not reach the circle. A bit more power.'}}}]},
{name:'Cut the angle',steps:[
{text:'Hit the ball on its side so that it leaves towards the lit pocket.',near:[.68,-.1],balls:[ball(0,...A3.cue),ball(3,...L3)],aim:Math.atan2(L3[1]-A3.cue[1],L3[0]-A3.cue[0]),power:.36,pocket:2,cut:A3.u,demo:{angle:A3.angle,power:.36,side:0,up:0},judge:(o,s,q)=>{if(potted(o,3))return o.facts.scratch?{ok:false,say:'In, but the cue ball too. Try a little softer.'}:{ok:true,say:'Clean cut.'};if(!o.facts.first)return {ok:false,say:miss(o)};const t=thickness(o,q.cut);
return {ok:false,mark:t.side,say:t.side==='thick'?'Too thick: you hit too much of the ball. Aim further to the marked side.':t.side==='thin'?'Too thin: you hit too little of the ball. Aim a bit fuller.':'The line was good. Try another speed.'}}}]},
{name:'Own the spin',steps:[
{text:'Move the blue dot up, sink the ball, and let the cue ball run past the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.4,spinHint:.4,pocket:2,past:1,line:A4,demo:{angle:A4.angle,power:.36,side:0,up:.38},judge:spinJudge(1)},
{text:'Now move the dot down, sink it again, and bring the cue ball back behind the line.',near:[.6,.04],balls:[ball(0,...A4.cue),ball(4,...L4)],aim:A4.angle,power:.5,spinHint:-.4,pocket:2,past:-1,line:A4,demo:{angle:A4.angle,power:.58,side:0,up:-.42},judge:spinJudge(-1)}]},
{name:'Use the rail',steps:[
{view:'top',text:'Send the ball into the mark on the cushion so that it comes back into the lit pocket.',balls:[ball(0,...B5.cue),ball(5,...B5.ball)],aim:B5.angle+.09,power:.5,long:2.6,pocket:4,rail:1,mark:[B5.mark,-HZ],demo:{angle:B5.angle,power:B5.power,side:0,up:0},judge:o=>{const p=potted(o,5);if(p&&p.pocket===4&&p.rails.includes(1))return o.facts.scratch?{ok:false,say:'In, but the cue ball fell in too.'}:{ok:true,say:'Off the cushion and in.'};return {ok:false,say:!o.facts.first?miss(o):p?'It has to touch the marked cushion first, then the lit pocket.':'Look where it hit the cushion, then aim a little to the other side.'}}}]},
{name:'Finish a rack',steps:[
{text:'Watch: Regular sinks the cue ball, and that foul gives you ball in hand.',watch:true,legal:[10],balls:[ball(0,-.5,-.1),ball(10,...L6),ball(8,.3,-.36)],foul:{angle:Math.atan2(HZ-.0+.1,.5),power:.42,side:0,up:0}},
{text:'You have the stripes: put the cue ball down where the 10 is easy, then sink it.',hand:true,balls:[ball(10,...L6),ball(8,.3,-.36)],power:.35,legal:[10],demo:{place:A6.cue,angle:A6.angle,power:.36,side:0,up:0},judge:(o,s)=>{const f=o.facts;if(f.pots.some(p=>p.ball===8))return {ok:false,say:'The 8 went in too early. In a match that loses the rack.'};if(potted(o,10)&&f.first===10)return f.scratch?{ok:false,say:'The 10 is in, but so is the cue ball. That is a foul.'}:{ok:true,say:'Your group is clear.'};return {ok:false,say:f.first===8?'The 8 may not be hit first while you still have a stripe.':miss(o)}}},
{text:'Only the 8 is left: click the pocket you want, then sink the 8 in it.',eight:true,balls:[ball(0,.62,.12),ball(8,.3,-.36)],stay:true,power:.35,legal:[8],demo:null,judge:(o,s,q,called)=>{const p=potted(o,8);if(!p)return {ok:false,say:o.facts.scratch?'The cue ball went in. In a match your rival would now have ball in hand.':miss(o)};if(o.facts.scratch)return {ok:false,say:'The 8 is in, but so is the cue ball. That loses a rack.'};return p.pocket===called?{ok:true,say:'That is how you win a rack.'}:{ok:false,say:'The 8 went into another pocket than the one you called. That loses a rack.'}}}]},
{name:'No mouse needed',steps:[
{text:K=>`Press ${K('ball3')}: the 3 is marked and the aim turns to it.`,near:[.6,0],balls:N7,aim:A7.angle+1.2,power:.35,pass:s=>s.sel===3,well:'That is ball selection. Shift and 1 to 6 are the balls 10 to 15, 0 is the cue ball.'},
{text:K=>`Hold ${K('powerUp')} until the power is above 80%, then hold ${K('powerDown')} until it is below 40%.`,near:[.6,0],balls:N7,keep:true,power:.35,pass:s=>{if(s.play.power>.8)s.flagged=true;return s.flagged&&s.play.power<.4},well:'With Shift both go slower.'},
{text:K=>`Press ${K('overhead')} to look from above, and once more to come back down.`,balls:N7,keep:true,pass:s=>{if(s.camera==='top')s.flagged=true;return s.flagged&&s.camera!=='top'},well:'C goes through all cameras. J and L turn them.'},
{text:K=>`Hold ${K('tiltUp')} to raise the back of the cue above 20°, then hold ${K('tiltDown')} to bring it down again.`,near:[.6,0],balls:N7,keep:true,pass:s=>{if(s.play.tilt>.35)s.flagged=true;return s.flagged&&s.play.tilt<.05},well:'A raised cue with side spin makes the cue ball curve.'},
{text:K=>`Without the mouse: aim with ${K('aimLeft')} and ${K('aimRight')}, hold ${K('shoot')}, let go, and sink the 3 in the lit pocket.`,near:[.6,0],balls:N7,keep:true,power:.35,pocket:2,ghost:A7.ghost,demo:{angle:A7.angle,power:.34,side:0,up:0},judge:o=>potted(o,3)?o.facts.scratch?{ok:false,say:'In, but the cue ball fell in too. A little softer.'}:{ok:true,say:'No mouse needed.'}:{ok:false,say:miss(o)}}]},
{name:'Fouls and rules',steps:[
{text:'You have the solids: hit a solid ball first, and let any ball touch a cushion after that.',balls:[ball(0,-.5,.08),ball(2,.35,.2),ball(6,.5,-.3),ball(13,.05,.02),ball(9,.75,.05)],aim:.05,power:.4,legal:[2,6],demo:{angle:Math.atan2(.12,.85),power:.42,side:0,up:0},judge:o=>{const f=o.facts;if(!f.first)return {ok:false,say:'Nothing was hit. That is a foul.'};if(f.first>8)return {ok:false,say:`The ${f.first} is striped. Hitting it first is a foul.`};if(f.scratch)return {ok:false,say:'A solid first, but the cue ball fell in. That is a scratch, and a foul too.'};return f.pots.length||f.railed.size?{ok:true,say:'A legal shot: your ball first, then a cushion or a pocket.'}:{ok:false,say:'Right ball, but nothing touched a cushion afterwards. That is a foul too.'}}},
{text:'Now a foul on purpose: hit a striped ball first.',balls:[ball(0,-.5,.08),ball(2,.35,.2),ball(13,.05,.02),ball(9,.75,.05)],aim:.3,power:.3,legal:[2],demo:{angle:Math.atan2(-.06,.55),power:.3,side:0,up:0},judge:o=>o.facts.first>8?{ok:true,say:'That is a foul. In a match your rival may now put the cue ball anywhere.'}:{ok:false,say:'That was not a foul on a stripe. Aim at the 13 or the 9.'}},
{text:'One more foul, the scratch: sink the cue ball itself.',balls:[ball(0,.6,.3),ball(4,-.5,-.2)],aim:-1.2,power:.4,pocket:5,demo:{angle:Math.atan2(POCKETS[5].mz-.3,POCKETS[5].mx-.6),power:.36,side:0,up:0},judge:o=>o.facts.scratch?{ok:true,say:'Scratch. Ball in hand for your rival, and on the 8 it costs the rack.'}:{ok:false,say:'The cue ball is still there. Send it straight into a pocket.'}}]}
];
function spinJudge(way){return (o,s,q)=>{if(!potted(o,4))return {ok:false,say:miss(o)};if(o.facts.scratch)return {ok:false,say:way>0?'The cue ball ran into the pocket. Softer.':'The cue ball fell in. Try again.'};const l=q.line,d=(s.x[0]-l.ghost[0])*l.u[0]+(s.z[0]-l.ghost[1])*l.u[1];if(d*way>.06)return {ok:true,say:way>0?'That is follow.':'That is draw.'};return {ok:false,say:way>0?'In, but the cue ball stayed. Set the dot higher.':'In, but the cue ball did not come back. Lower, and with more speed.'}}}
function findShot(sim,id){
const t=new Sim();for(const s of shots(sim,[id]).slice(0,4))for(const power of [.32,.42,.55,.25])for(const off of [0,.004,-.004,.009,-.009]){t.copy(sim);t.strike(s.angle+off,cueSpeed(power),0,0);t.run(14);if(t.on(0)&&t.log.some(e=>e.type==='pot'&&e.a===id&&e.b===s.pocket))return {angle:s.angle+off,power,side:0,up:0,pocket:s.pocket}}
return null;
}
return {LESSONS,PRESETS,before,challenge,diamonds,findShot,rebound,shotLine,spinText,study,thickness,tidy}});
def('practice.js',()=>{
const {R,HX,HZ,POCKETS,nearestFree}=$('table.js');
const {clamp,newSeed,random,Q}=$('math.js');
const {RAIL_TOP}=$('model.js');
const {MINT,GOLD}=$('play.js');
const {viewGoal}=$('cameras.js');
const {Session}=$('session.js');
const {PRESETS,study,spinText,diamonds,tidy,challenge}=$('coach.js');
const {layout}=$('stored.js');
const {h,icon}=$('dom.js');
const {chip}=$('ui.js');
const SIZES=[['S',.08],['M',.12],['L',.18]],plural=(n,t)=>`${n} ${t}${n===1?'':'s'}`;
class Practice extends Session{
constructor(app){
super(app,'practice');app.save.data.last={mode:'practice'};app.save.write();const y=this.play;y.wantPaths=true;this.noMove=true;
this.hist=[];this.at=-1;this.edit=false;this.sel=-1;this.target=null;this.task=null;this.hits=0;this.size=1;this.last=null;this.shown=null;this.whole=true;this.marks=false;this.preset='rack';this.rest=0;this.cost=0;this.plan=null;this.power=.4;
this.setUp('rack',true);this.say('This table is yours. R puts everything back to before your last shot.','',6);
}
ready(){this.turn()}
leave(){this.app.view.dots=0;this.app.canvas.style.cursor='';super.leave()}
snap(){return {balls:this.play.balls(),tray:this.play.rolled.map(b=>b.id),target:this.target&&{...this.target},task:this.task}}
push(what=''){
const same=what&&this.what===what&&this.at===this.hist.length-1;this.what=what;if(same)this.hist.pop();else this.hist.length=this.at+1;this.hist.push(this.snap());if(this.hist.length>80)this.hist.shift();this.at=this.hist.length-1;
}
put(s){const y=this.play;y.lay(s.balls);y.fillTray(s.tray.filter(i=>!y.sim.on(i)));this.target=s.target&&{...s.target};this.task=s.task;this.plan=null;this.sel=-1}
undo(d=-1){
const k=this.at+d;if(k<0||k>=this.hist.length||this.busy){this.app.sound.play('no');return}this.at=k;this.what='';this.put(this.hist[k]);this.app.sound.play('move');this.turn(true);
}
get busy(){return ['roll','stroke','show'].includes(this.play.phase)}
reset(){
const y=this.play,f=y.phase==='roll'?y.film:this.shown;if(!f||y.phase==='stroke'){this.app.sound.play('no');if(!f)this.say('Shoot first. Then R brings everything back.','',3);return}
const s=f.start,balls=[];for(let i=0;i<16;i++)if(s.on(i))balls.push({id:i,x:s.x[i],z:s.z[i],q:[...s.q.subarray(i*4,i*4+4)]});const c=f.cmd;this.edit=false;this.sel=-1;this.put({balls,tray:f.rolled.map(b=>b.id),target:f.target||this.target,task:f.task||null});this.push();
this.turn(true);y.angle=c.angle;y.power=c.power;y.spin(c.side,c.up);y.lean(c.tilt||0);this.hold();this.app.sound.play('tap');
}
setUp(id,quiet){
const p=PRESETS.find(q=>q.id===id),seed=newSeed(),y=this.play;this.preset=id;y.lay(p.balls(seed),seed,{face:!['rack','break'].includes(id)});y.power=p.power;y.side=0;y.up=p.up||0;this.target=null;this.task=null;this.shown=null;this.last=null;this.plan=null;this.sel=-1;this.edit=false;this.push();if(!quiet){this.app.sound.play('tap');this.turn();y.up=p.up||0;this.say(p.note)}
}
turn(keep=false){
const y=this.play,s=y.sim;this.locked=false;this.rested=null;this.still=null;this.set1=false;this.plan=null;this.app.canvas.style.cursor='';
if(this.edit){this.mine=false;y.phase='off';y.ghost=null;return}this.mine=true;const up=y.up,side=y.side;if(s.on(0))y.turn({hand:false,cue:this.gear.cue,keep});else y.turn({hand:'any',cue:this.gear.cue});if(keep){y.up=up;y.side=side;this.hold()}
}
mode(edit){this.folded=true;if(this.busy||edit===this.edit)return;if(edit&&this.play.phase==='place')this.act('confirm');this.edit=edit;this.sel=-1;this.app.sound.play('click');this.turn(true);this.say(edit?'Drag the balls. Off the table is away.':'')}
toggle(id){
if(this.busy)return;const y=this.play,s=y.sim;if(s.on(id)){this.remove(id);return}const [x,z]=nearestFree(s,.32+((id*37)%9-4)*.05,((id*53)%7-3)*.07,{ball:id});y.put(id,x,z);y.tumble(id,random(newSeed()),true);this.sel=id;this.push();this.app.sound.play('tap');this.preset='';this.plan=null;
}
remove(id){if(id<1)return;this.play.sim.take(id);this.play.key='';this.play.rolled=this.play.rolled.filter(b=>b.id!==id);if(this.sel===id)this.sel=-1;this.push();this.app.sound.play('back');this.preset='';this.plan=null}
carry(i,x,z){const s=this.play.sim,dx=x-s.x[i],dz=z-s.z[i],d=Math.hypot(dx,dz);if(d<1e-5)return;const q=Q.mul(Q.axis(dz,0,-dx,d/s.r[i]),[...s.q.subarray(i*4,i*4+4)]);this.play.put(i,x,z);s.q.set(q,i*4);this.play.tick.sync()}
grab(p,q){
if(!this.edit||!q)return false;const s=this.play.sim,b=this.ballUnder(p),t=this.target;
if(b>=0){this.sel=b;this.drags={id:b,dx:s.x[b]-q[0],dz:s.z[b]-q[1],moved:false};this.app.canvas.style.cursor='grabbing';return true}
if(t&&Math.hypot(q[0]-t.x,q[1]-t.z)<t.r){this.drags={target:true,dx:t.x-q[0],dz:t.z-q[1]};return true}this.sel=-1;return false;
}
dragOwn(p,q){
const m=this.drags,s=this.play.sim;if(!m||!q)return;const x=q[0]+m.dx,z=q[1]+m.dz;m.moved=true;
if(m.target){this.target.x=clamp(x,-HX+.08,HX-.08);this.target.z=clamp(z,-HZ+.08,HZ-.08);return}
m.off=m.id>0&&!this.onTable([x,z],.075);if(m.off){m.ghost=[x,z];if(s.on(m.id))s.take(m.id);return}
const r=s.r[m.id],[a,b]=nearestFree(s,clamp(x,-HX+r+.0005,HX-r-.0005),clamp(z,-HZ+r+.0005,HZ-r-.0005),{ball:m.id,r});if(!s.on(m.id))this.play.put(m.id,a,b);else this.carry(m.id,a,b);
}
dropOwn(){const m=this.drags;this.drags=null;this.app.canvas.style.cursor='';if(!m||!m.moved)return;this.preset='';if(m.off){this.play.rolled=this.play.rolled.filter(b=>b.id!==m.id);this.sel=-1;this.app.sound.play('back')}else this.app.sound.play('tap');this.push()}
drop(){if(this.drags)this.dropOwn();super.drop()}
over(p){if(!this.edit)return false;return true}
hover(p){if(this.edit&&!this.reel){const b=this.ballUnder(p);this.hot=b;this.app.canvas.style.cursor=b>=0?'grab':'';return}super.hover(p)}
circle(on=!this.target){
this.folded=true;if(this.busy)return;if(!on){this.target=null;this.task=null}else{const rnd=random(newSeed()),s=this.play.sim;let x=0,z=0;for(let i=0;i<60;i++){x=rnd.range(-1,1)*(HX-.2);z=rnd.range(-1,1)*(HZ-.18);if(!s.on(0)||Math.hypot(x-s.x[0],z-s.z[0])>.45)break}this.target={x,z,r:SIZES[this.size][1]};this.task=null;this.hits=0;this.say('Hit a ball first, then stop the cue ball in the circle.','',5)}this.push();this.app.sound.play('move');
}
resizeCircle(k){this.size=k;if(this.target){this.target.r=SIZES[k][1];this.push('size')}this.app.sound.play('move')}
dare(){
this.folded=true;if(this.busy)return;const c=challenge(random(newSeed()));if(!c)return;const y=this.play;this.edit=false;y.lay(c.balls,newSeed(),{face:true});y.power=.4;y.side=y.up=0;this.target={...c.target,r:SIZES[this.size][1]};this.task={ball:c.ball,pocket:c.pocket};this.shown=null;this.last=null;this.preset='';this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Sink the ${c.ball} in the lit pocket and stop in the circle. It can be done.`,'',7);
}
settled(log,shot,film){
const y=this.play,s=y.sim,o=study(film),f=o.facts,app=this.app,p=y.paths||{cue:[],ball:[]};this.mine=false;
Object.assign(film,{paths:{cue:tidy(p.cue),ball:tidy(p.ball)},end:s.on(0)?[s.x[0],s.z[0]]:null,touch:o.touch,target:this.target&&{...this.target},task:this.task});this.shown=film;this.last={first:f.first,rails:o.rails,spin:spinText(o.spin),end:film.end?diamonds(...film.end):'in a pocket'};
app.shotDone&&app.shotDone({log,shot,facts:f,mode:'practice',film,sim:s,down:[]});
const t=this.target;if(t){
const inside=film.end&&Math.hypot(film.end[0]-t.x,film.end[1]-t.z)<t.r,fair=f.first&&Math.hypot(film.start.x[0]-t.x,film.start.z[0]-t.z)>=t.r,sunk=this.task&&f.pots.some(q=>q.ball===this.task.ball&&q.pocket===this.task.pocket);
if(inside&&fair){this.hits++;const at=app.view.spot(t.x,.03,t.z);this.ui.pop(sunk?'Both!':'In the circle',at[0],at[1],sunk?'big':'');app.sound.play('good');app.track('target',1);app.bits.ring(t.x,.01,t.z,t.r,[.5,.9,.78,.9],.6);this.say(this.task?sunk?'Ball in the pocket, cue ball in the circle.':`In the circle. Now sink the ${this.task.ball} as well.`:`${plural(this.hits,'time')} in the circle.`,'good',5)}
else if(inside)this.say('That only counts if the cue ball comes from outside and hits a ball first.','',5);else if(sunk)this.say('The ball is in. Now with a little more or less power.','',5);
}
if(f.scratch)this.say('The cue ball fell in. Put it wherever you like.','',4);this.push();this.turn();
}
tick(dt){
this.app.view.dots=this.marks?1:0;const y=this.play;
if(!this.whole||!y.aiming){this.rest=0;if(!y.aiming)this.plan=null;return}
const pow=y.phase==='pull'?Math.max(.03,y.pulled):y.power,key=[y.angle.toFixed(5),pow.toFixed(3),y.side.toFixed(2),y.up.toFixed(2)].join();if(key!==this.key0){this.key0=key;this.rest=0;if(this.cost>4)this.plan=null}else this.rest+=dt;
if(this.cost<=4||this.rest>.13){if(this.plan&&this.planKey===key)return;const a=performance.now(),q=y.forecast(pow);this.planKey=key;this.plan={cue:tidy(q.cue,.0016),ball:tidy(q.ball,.0016),end:q.end};this.cost=this.cost*.6+(performance.now()-a)*.4}
}
ownKey(e,k){
if(!this.edit||this.app.keys.find(e.shiftKey?'Shift+'+k:k,['practice']))return false;
const K=this.app.keys,is=(...l)=>l.some(a=>K.of(a).includes(k)),d=is('spinUp','powerUp')?[0,1]:is('spinDown','powerDown')?[0,-1]:is('spinLeft','aimLeft')?[-1,0]:is('spinRight','aimRight')?[1,0]:null,i=this.sel,s=this.play.sim;
if(d){if(i>=0&&s.on(i)){const a=Math.round(this.app.cam.now.yaw/(Math.PI/2))*Math.PI/2,m=e.shiftKey?.001:.01,x=(d[0]*Math.cos(a)-d[1]*Math.sin(a))*m,z=(-d[0]*Math.sin(a)-d[1]*Math.cos(a))*m,[u,w]=nearestFree(s,clamp(s.x[i]+x,-HX+R,HX-R),clamp(s.z[i]+z,-HZ+R,HZ-R),{ball:i});this.carry(i,u,w);this.push('k'+i);this.preset=''}return true}
if(k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button,select'))){this.mode(false);return true}return false;
}
places(){return ['practice','game']}
keys(dt){if(!this.edit)super.keys(dt);else{const k=this.app.keys,q=k.axis('camLeft','camRight');if(q)this.yaw+=q*dt*1.5}}
perform(a,e={}){if(a.id==='reset'){if(!e.repeat&&!this.paused)this.reset();return true}return super.perform(a,e)}
more(a,e){
if(e.repeat&&!['undo','redo'].includes(a.id))return true;const s=this.play.sim,i=this.sel;
if(a.id==='undo')this.undo(-1);else if(a.id==='redo')this.undo(1);else if(a.id==='edit')this.mode(!this.edit);else if(a.id==='circle')this.circle();
else if(a.id==='tableReset'){if(!this.busy)this.setUp(this.preset||'rack')}
else if(a.id==='remove'){if(!this.busy){if(i>0&&s.on(i))this.remove(i);else this.say('Choose a ball first: press its number.','',2.5)}}
else if(a.id==='spawn'){if(!this.busy){const n=[...Array(15).keys()].map(k=>k+1).find(k=>!s.on(k));if(n){this.toggle(n);this.say(`Ball ${n} is on the table.${this.edit?'':` ${this.app.keys.label('edit')} moves balls.`}`,'',2.5)}else this.say('All fifteen balls are on the table.','',2)}}
else return false;return true;
}
act(name,v){if(name==='confirm'){super.act(name,v);if(this.play.phase==='aim')this.push();return}super.act(name,v)}
placed(){this.say('')}
store(i){
const d=this.app.save.data,go=()=>{d.layouts[i]={balls:this.play.balls().map(b=>({id:b.id,x:+b.x.toFixed(5),z:+b.z.toFixed(5)})),target:this.target&&{...this.target}};this.app.save.write();this.app.sound.play('good');this.say(`Layout ${i+1} saved.`,'good',2.5)};
if(this.play.phase==='place')this.act('confirm');if(d.layouts[i])this.ui.ask({title:`Replace layout ${i+1}?`,text:'The layout that is stored there now will be gone.',buttons:[['Replace',true,'main'],['Cancel',false]]}).then(ok=>ok&&go());else go();
}
load(i){
this.folded=true;const l=layout(this.app.save.data.layouts[i]);if(!l||this.busy)return;
this.play.lay(l.balls,i+5,{face:true});this.target=l.target;this.task=null;this.shown=null;this.last=null;this.preset='';this.edit=false;this.sel=-1;this.push();this.turn();this.app.sound.play('tap');this.say(`Layout ${i+1}.`,'',2);
}
tools(){
const small=innerWidth<620,shut=small&&this.folded!==false,s=this.play.sim,d=this.app.save.data,on=[...Array(15).keys()].map(i=>s.on(i+1)||!!(this.drags&&this.drags.id===i+1&&!this.drags.off)),t=!!this.target,key=[this.edit,on,this.preset,this.at>0,this.at<this.hist.length-1,t,this.size,this.whole,this.marks,this.sel,small,shut,d.layouts.map(l=>l?l.balls.length:-1)];
this.ui.set('tools',key,()=>{
const S=this.app.sound,was=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null,b=(k,text,act,o={})=>h('button',{type:'button',...o,data:{k},class:'btn '+(o.class||''),onclick:e=>{act();if(!this.ui.byKeys)e.currentTarget.blur()}},o.icon?icon(o.icon):null,text?h('span',{},text):null),
seg=(name,list,now,act)=>h('div',{class:'seg',role:'group','aria-label':name},list.map(([v,x])=>h('button',{type:'button',data:{k:name+v},class:v===now?'on':'','aria-pressed':String(v===now),onclick:e=>{act(v);if(!this.ui.byKeys)e.currentTarget.blur()}},x))),
flip=(k,text,val,act)=>h('label',{class:'flipper'},h('input',{type:'checkbox',role:'switch',data:{k},checked:val,onchange:e=>{act(e.target.checked);S.play('click');if(!this.ui.byKeys)e.target.blur()}}),h('span',{},text));
const fold=small?b('fold',shut?'Tools':'Close',()=>{this.folded=!shut;S.play('click')},{icon:shut?'plus':'x','aria-expanded':String(!shut)}):null;
const box=shut?h('div',{class:'tools bare'},fold):h('div',{class:'tools scroll'},fold,seg('What the pointer does',[[false,'Shoot'],[true,'Move balls']],this.edit,v=>this.mode(v)),
h('select',{'aria-label':'Set up a shot',data:{k:'preset'},onchange:e=>{const v=e.target.value;e.target.blur();if(v&&!this.busy){this.folded=true;this.setUp(v)}}},h('option',{value:'',selected:!this.preset,disabled:!!this.preset},'Your own table'),PRESETS.map(p=>h('option',{value:p.id,selected:p.id===this.preset},p.name))),
h('div',{class:'grid',role:'group','aria-label':'Balls on the table'},on.map((v,i)=>h('button',{type:'button',data:{k:'b'+(i+1)},class:'pip'+(this.sel===i+1?' at':''),'aria-pressed':String(v),'aria-label':`Ball ${i+1}, ${v?'on the table. Take away':'not on the table. Add'}`,title:v?'Take away':'Add',onclick:e=>{this.toggle(i+1);if(!this.ui.byKeys)e.currentTarget.blur()},onfocus:()=>{if(this.edit&&s.on(i+1))this.sel=i+1}},chip(i+1,{off:!v})))),
h('div',{class:'two'},b('undo','Undo',()=>this.undo(-1),{icon:'undo',disabled:this.at<=0,title:this.app.keys.label('undo')}),b('redo','Redo',()=>this.undo(1),{icon:'redo',disabled:this.at>=this.hist.length-1,title:this.app.keys.label('redo')})),
h('h3',{},'Challenge'),h('div',{class:'two'},b('ring',t?'No circle':'Circle',()=>this.circle(),{title:`A circle for the cue ball to stop in (${this.app.keys.label('circle')})`}),b('dare','New shot',()=>this.dare(),{title:'Sink the ball and stop in the circle'})),t?seg('Size of the circle',SIZES.map(([n],i)=>[i,n]),this.size,v=>this.resizeCircle(v)):null,
h('h3',{},'Your layouts'),d.layouts.map((l,i)=>h('div',{class:'slot'},b('l'+i,l?`${i+1}: ${plural(l.balls.filter(q=>q.id).length,'ball')}`:`${i+1}: empty`,()=>this.load(i),{disabled:!l}),b('s'+i,'Save',()=>this.store(i),{'aria-label':`Save the table as layout ${i+1}`}))),
flip('whole','Show the whole path',this.whole,v=>{this.whole=v;this.plan=null}),flip('marks','Dots on the cue ball',this.marks,v=>{this.marks=v}));
const y=this.ui.sideBox.firstChild?this.ui.sideBox.firstChild.scrollTop:0;this.ui.sideBox.replaceChildren(box);box.scrollTop=y;if(was){const e=box.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}if(!this.fitted){this.fitted=true;this.app.layout()}
});
}
hints(){return this.edit?[[['aimLeft','aimRight','powerUp','powerDown'],'move the ball'],[['next'],'next ball'],[['remove'],'take away'],[['spawn'],'new ball'],[['undo'],'undo'],[['shootBar'],'done']]:this.mine&&this.play.phase==='aim'?[...super.hints().filter(h=>!['inspect','tiltUp'].includes(h[0][0])),[['edit'],'move balls'],[['reset'],'again']]:super.hints()}
hud(){this.tools();const o=super.hud();if(this.edit)o.hide=['spin','power'];return o}
cards(){
const p=PRESETS.find(q=>q.id===this.preset),l=this.last,i=this.sel,s=this.play.sim,out={left:{name:'Practice',note:p?p.name:'Your own table',cls:'lit slim'},mid:this.target?{big:String(this.hits),text:'in the circle'}:null};
if(this.edit)return {...out,right:i>=0&&s.on(i)?{cls:'lit fit',facts:[['Chosen ball',i?'':'Cue ball',i],['Place',diamonds(s.x[i],s.z[i],2)],['W A S D, arrows','1 cm, with Shift 1 mm']]}:{cls:'lit fit',text:'Click a ball or press its number. W, A, S, D or the arrow keys move it.'}};
return {...out,right:l?{cls:'lit fit',facts:[['First hit',l.first?'':'nothing',l.first],['Cushions',l.rails[1]?`Cue ball ${l.rails[0]}, ball ${l.rails[1]}`:String(l.rails[0])],['Spin at contact',l.spin],['Cue ball stops at',l.end]]}:{cls:'lit fit',text:'After a shot you can see here what the cue ball did.'}};
}
foot(){const o=[];if(this.edit)o.push(['Done',()=>this.mode(false),'main','check']);else if(this.shown&&!this.busy||this.play.phase==='roll')o.push([`Again (${this.app.keys.label('reset')})`,()=>this.reset(),'main','undo']);if(this.shown&&!this.busy&&!this.edit)o.push(['Slow motion',()=>this.openReel({speed:.25}),'','slow']);return o}
goal(){if(this.edit&&this.camera==='cue')return viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:this.zoom,yaw:this.yaw,pitch:this.pitch});return super.goal()}
decorate(v,s,dt,film){
const f=v.flats,g=v.guide,t=v.time,y=this.play,thin=v.thin||0,w=Math.max(.0022,thin*1.9),T=film?film.target:this.target,K=film?film.task:this.task;
if(T){const at=s.on(0)&&Math.hypot(s.x[0]-T.x,s.z[0]-T.z)<T.r;f.disc(T.x,T.z,T.r,MINT,at?.3:.15);f.ring(T.x,T.z,T.r,Math.max(.004,thin*2),MINT,.9);f.ring(T.x,T.z,T.r*.62,Math.max(.0018,thin),MINT,.5,{dashes:16,turn:t*.25});f.disc(T.x,T.z,.006,MINT,.9)}
if(K){const p=POCKETS[K.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.18,MINT,.45+.12*Math.sin(t*4),o)}
const l=film?film.paths:y.phase==='roll'&&y.paths?{cue:tidy(y.paths.cue),ball:tidy(y.paths.ball)}:this.shown&&!this.edit?this.shown.paths:null,q=film||this.shown;
if(l){f.path(l.cue,w*1.05,GOLD,.95);f.path(l.ball,w*.8,GOLD,.6);if(q&&(film||y.phase!=='roll')&&q.end){f.ring(q.end[0],q.end[1],R,w,GOLD,.95);f.cross(q.end[0],q.end[1],R*.5,GOLD,.9,{w})}if(q&&q.touch&&(film||y.phase!=='roll'))f.ring(q.touch[0],q.touch[1],R,w*.7,GOLD,.7,{dashes:12})}
const p=!film&&y.aiming&&this.whole?this.plan:null;if(p){f.path(p.cue,w,g,.95,.026);f.path(p.ball,w*.85,g,.75,.02);if(p.end)f.ring(p.end[0],p.end[1],R,w*.9,g,.95,{dashes:10})}
if(this.edit&&!film){for(let i=0;i<16;i++)if(s.on(i)&&(i===this.sel||i===this.hot))f.ring(s.x[i],s.z[i],R+.011,i===this.sel?.004:.0025,MINT,i===this.sel?1:.7)}
}
dressScene(o,sim,film){const m=this.drags;if(!film&&m&&m.off&&m.ghost){const s=this.play.sim;o.ghost={x:m.ghost[0],z:m.ghost[1],y:.07,r:R,id:m.id,q:[...s.q.subarray(m.id*4,m.id*4+4)],a:.55,color:[1,.75,.65]}}return o}
pauseInfo(){return {text:'Nothing is counted here. Save a layout if you want to keep this table.'}}
}
return {Practice}});
def('lessons.js',()=>{
const {R,POCKETS,RAILS}=$('table.js');
const {clamp,wrap}=$('math.js');
const {PAY}=$('data.js');
const {Sim,cueSpeed}=$('physics.js');
const {RAIL_TOP}=$('model.js');
const {MINT,HOT,GOLD,cuePose,strokeGap,steepness}=$('play.js');
const {Film,Projector}=$('replay.js');
const {Session}=$('session.js');
const {LESSONS,study,tidy,rebound,findShot}=$('coach.js');
const {viewGoal}=$('cameras.js');
const {h,put,icon}=$('dom.js');
class Lessons extends Session{
constructor(app,{lesson=null}={}){
super(app,'tutorial');const d=app.save.data;d.last={mode:'tutorial'};app.save.write();this.play.wantPaths=true;this.n=lesson??Math.max(0,d.lessons.findIndex(v=>!v));this.k=0;this.tries=0;this.ghosts=null;this.past=null;this.over=false;this.view=null;
this.ui.hud.append(this.bar=h('div',{class:'lesson'}));
}
ready(){this.open(this.n)}
leave(){this.bar.remove();this.ui.hud.style.removeProperty('--bar');super.leave()}
resize(){const t=this.bar.offsetHeight;if(!t||t===this.tall)return;this.tall=t;this.ui.hud.style.setProperty('--bar',t+'px');this.app.layout()}
get q(){return LESSONS[this.n].steps[this.k]}
get camera(){return this.view||this.set.camera}
area(){const a=this.ui.area(),r=this.bar.getBoundingClientRect();if(r.height)a[1]=Math.max(a[1],r.bottom+6);return a}
open(n,k=0,again=false){
const y=this.play,q=LESSONS[n].steps[k],was={angle:y.angle,power:y.power,side:y.side,up:y.up,tilt:y.tilt},stay=!again&&(q.keep||q.stay)&&this.n===n&&this.k===k-1;
this.n=n;this.k=k;this.queue.length=0;this.ghosts=null;this.over=false;this.calm=0;this.flagged=false;this.sel=null;this.locked=false;this.still=null;this.set1=false;if(!again){this.tries=0;this.past=null;this.view=q.view||null;this.from=null}
if(!stay)y.lay(again&&this.from?this.from:q.balls,11+n*7+k,{face:true});if(!q.hand)this.from=y.balls();
if(q.watch){this.mine=false;y.turn({hand:false,legal:q.legal,cue:'rosewood',keep:true});y.angle=q.foul.angle-.3;y.phase='off';this.later(1.6,()=>y.auto({...q.foul,pocket:-1}));this.say('');return}
this.mine=true;y.turn({hand:q.hand?'any':false,legal:q.legal||null,eight:!!q.eight,cue:this.gear.cue,keep:true});
if(again&&!q.hand){y.angle=was.angle;y.power=was.power;y.spin(was.side,was.up);y.lean(was.tilt)}else if(!stay||q.stay){if(!q.hand&&(q.demo||q.aim!==undefined))y.angle=q.aim??q.demo.angle+(q.turn||0);y.power=q.power||.4;if(q.stay)y.faceNearest()}this.hold();
if(q.eight&&this.tries>=2){y.hand='any';this.say('Not an easy one. You may move the cue ball now.','',6)}else if(!again)this.say('');
}
mayShoot(){if(this.q.pass){this.say('Not yet. First do what it says at the top.','',3);return false}if(!this.q.aimOnly)return true;this.say('Not yet. First put the see-through ball on the ring.','',3);return false}
settled(log,shot,film){
const y=this.play,s=y.sim,q=this.q,o=study(film),p=y.paths||{cue:[],ball:[]},rest={};this.mine=false;for(let i=0;i<16;i++)if(s.on(i))rest[i]={x:s.x[i],z:s.z[i]};Object.assign(film,{rest,paths:{cue:tidy(p.cue),ball:tidy(p.ball)}});
if(q.watch){this.app.sound.play('foul');this.say(o.facts.scratch?'Foul. You may put the cue ball anywhere.':'Your turn.','foul',4);this.later(1.5,()=>this.next());return}
if(!q.judge){this.open(this.n,this.k,true);this.say('Not yet. First do what it says at the top.','',3);return}const r=q.judge(o,s,q,shot.pocket);this.tries++;this.past={film,touch:o.touch,object:o.object,mark:r.mark||null,ok:r.ok,bounce:q.rail!==undefined?rebound(film,5,q.rail):null};
if(r.ok){this.app.sound.play('good');this.say(r.say,'good',4);this.later(1.3,()=>this.next())}else{this.app.sound.play('move');this.say(r.say,'',7);this.later(1.7,()=>this.open(this.n,this.k,true))}
}
next(){if(this.k+1<LESSONS[this.n].steps.length){this.open(this.n,this.k+1);this.app.sound.play('tap')}else this.finish()}
finish(){
const s=this.app.save,d=s.data;d.lessons[this.n]=Math.min(9,(d.lessons[this.n]||0)+1);s.write();this.over=true;this.mine=false;this.play.phase='off';this.app.sound.play('win');
if(d.lessons.every(Boolean)&&!d.lessonsPaid){this.later(1,()=>this.reward());return}const left=this.later1();this.say(left<0?`Lesson ${this.n+1} is done.`:`Lesson ${this.n+1} is done. Next: ${LESSONS[left].name}.`,'good',9);
}
later1(){const d=this.app.save.data.lessons;for(let i=1;i<=LESSONS.length;i++){const k=(this.n+i)%LESSONS.length;if(!d[k])return k}return -1}
go(){const k=this.later1();if(k>=0)this.open(k);else this.match()}
match(){this.app.start('normal',{rival:'rookie',best:1})}
reward(){
const app=this.app,s=app.save,pay=s.pay('tutorial',[{text:'All lessons',coins:PAY.tutorial}]);s.data.lessonsPaid=true;s.give('cues','chalkblue');s.write();this.done=true;this.say('');this.ui.play(this.hud());app.sound.play('coin');
let worn=false;const wear=h('button',{type:'button',class:'btn',onclick:e=>{if(worn)return;worn=s.equip('cues','chalkblue');app.sound.play('buy');e.currentTarget.lastChild.textContent='In your hand';e.currentTarget.disabled=true}},icon('locker'),h('span',{},'Use the new cue'));
app.ui.results({over:'All eight lessons',title:'You can play',text:'The Chalk Blue cue is yours. It waits in the Inventory.',lines:pay.lines,total:pay.total,paid:pay.paid,balance:s.data.coins,pin:app.pinText(),extra:h('div',{class:'row'},wear),buttons:[['Play my first match',()=>this.match(),'main','play'],['Home',()=>app.leaveTo('home')]]});
}
showMe(){
const y=this.play,q=this.q;if(this.ghosts||this.over||!this.mine||!['aim','place'].includes(y.phase))return;const s=new Sim().copy(y.sim);if(q.demo&&q.demo.place)s.put(0,...q.demo.place);else if(!s.on(0))s.put(0,...y.spot);
const c=q.demo||findShot(s,8);if(!c){y.hand='any';this.say('There is no easy way from here. Move the cue ball first.','',5);return}
const f=new Film(s,c,{cue:this.gear.cue,rolled:[],steep:steepness(s,s.x[0],s.z[0],c.angle,c.up)}),t=new Sim().copy(s),way={cue:[[s.x[0],s.z[0]]],ball:[]};let id=0,n=0;t.strike(c.angle,cueSpeed(c.power),c.side,c.up);
while(t.busy&&t.time<16){t.step();f.step(t);if(++n%4===0){if(t.on(0))way.cue.push([t.x[0],t.z[0]]);if(!id){const e=t.log.find(e=>e.type==='hit'&&e.a===0);if(e)id=e.b}if(id&&t.on(id))way.ball.push([t.x[id],t.z[id]])}}f.end(t.log);
this.ghosts={p:new Projector(f),cmd:c,way:{cue:tidy(way.cue,.002),ball:tidy(way.ball,.002)},phase:y.phase,wait:.5};this.mine=false;y.phase='off';this.app.sound.play('click');this.say(q.eight?`Like this, into the ${POCKETS[c.pocket].name} pocket.`:'Like this.','',4);
}
endShow(){const g=this.ghosts;if(!g)return;this.ghosts=null;this.mine=true;this.play.phase=g.phase;this.hold();this.say('Now you.','',2.5)}
tick(dt){
const g=this.ghosts,y=this.play,q=this.q;if(g){for(const e of g.p.run(dt))this.app.sound.hear({...e,v:(e.v||0)*.45});if(!g.p.playing&&(g.wait-=dt)<0)this.endShow();return}
if(q.pass&&this.mine&&!this.over&&q.pass(this)){this.mine=false;this.app.sound.play('good');this.say(q.well,'good',4.5);this.later(1.9,()=>this.next());return}
if(q.aimOnly&&this.mine&&y.phase==='aim'){const off=Math.abs(wrap(y.angle-q.demo.angle)),moved=Math.abs(wrap(y.angle-(this.was??0)));this.was=y.angle;this.near=clamp(1-off/.09,0,1);if(off<.012&&moved<.004){this.calm+=dt;if(this.calm>.4){this.calm=0;this.app.sound.play('good');this.next()}}else this.calm=0}
}
down(p){if(this.ghosts){this.endShow();return}super.down(p)}
act(name,v){if(name==='view'&&!this.reel)this.view=null;if(this.ghosts&&name!=='pause'&&name!=='view'&&name!=='zoom')return;super.act(name,v)}
ownKey(e,k){if(this.over&&k==='Enter'&&!(document.activeElement&&document.activeElement.closest('button'))){this.go();return true}return false}
places(){return ['learn','game']}
more(a,e){if(a.id!=='showMe')return false;if(!e.repeat)this.showMe();return true}
restart(){this.open(this.n)}
pauseInfo(){return {text:`Lesson ${this.n+1} of ${LESSONS.length}. Finished lessons stay finished.`,restart:'Start this lesson again'}}
hud(){
const d=this.app.save.data.lessons,q=this.q,L=LESSONS[this.n],can=!this.over&&!q.watch&&!q.pass;
this.ui.set('lesson',[this.n,this.k,this.over,d,can,!!this.ghosts],()=>{
const was=document.activeElement&&this.bar.contains(document.activeElement)?document.activeElement.dataset.k:null,b=e=>{if(!this.ui.byKeys)e.currentTarget.blur()};
this.bar.replaceChildren();put(this.bar,[h('div',{class:'steps',role:'group','aria-label':'Lessons'},LESSONS.map((l,i)=>h('button',{type:'button',data:{k:i},class:(i===this.n?'on ':'')+(d[i]?'ok1':''),title:l.name,'aria-label':`Lesson ${i+1}: ${l.name}${d[i]?', done':''}`,'aria-current':i===this.n?'step':null,onclick:e=>{b(e);this.app.sound.play('click');this.open(i)}},d[i]&&i!==this.n?icon('check'):i+1))),
h('b',{},L.name),h('p',{role:'status'},this.over?'Done. Go on, or play it once more.':typeof q.text==='function'?q.text(id=>this.app.keys.label(id)):q.text),can?h('button',{type:'button',class:'btn',data:{k:'show'},disabled:!!this.ghosts,title:`See how it is done (${this.app.keys.label('showMe')})`,onclick:e=>{b(e);this.showMe()}},icon('eye'),h('span',{},'Show me')):null]);
if(was){const e=this.bar.querySelector(`[data-k="${was}"]`);e&&e.focus({preventScroll:true})}this.resize();
});
const o=super.hud(),g=this.ghosts;if(g){o.side=g.cmd.side;o.up=g.cmd.up;o.power=g.cmd.power;o.shoot=false;o.foot=[]}o.hint=this.over?null:q.spinHint??null;if(q.watch)o.replay=false;o.hide=[...(o.hide||[]),'strip'];o.hints=null;return o;
}
cards(){return {left:null,mid:null,right:null}}
foot(){if(!this.over||this.done)return [];const k=this.later1();return [k>=0?['Next lesson',()=>this.go(),'main','next']:['Play a match',()=>this.match(),'main','play'],['Once more',()=>this.open(this.n),'','replay']]}
goal(){const q=this.q;if(!q.near||this.camera!=='wide'||this.play.phase==='place')return super.goal();const g=viewGoal(this.app.cam,'wide',{x:0,z:0,angle:0,zoom:1,yaw:this.yaw,pitch:this.pitch}),z=1.62*this.zoom;g.dist/=z;g.t=[q.near[0],0,q.near[1]];return g}
decorate(v,s,dt,film){
const q=this.q,f=v.flats,t=v.time,thin=v.thin||0,w=Math.max(.0024,thin*1.9),beat=.5+.5*Math.sin(t*4),g=this.ghosts,P=this.past;if(this.done)return;
if(q.pocket!==undefined&&!q.eight){const p=POCKETS[q.pocket],o={y:RAIL_TOP+.0036};f.ring(p.x,p.z,.071,.006,MINT,.95,o);f.glow(p.x,p.z,.19,MINT,.42+.2*beat,o)}
if(q.ghost){const n=this.near||0;f.ring(q.ghost[0],q.ghost[1],R,w*1.5,MINT,1,{dashes:n>.85?0:12,turn:t*.5});f.glow(q.ghost[0],q.ghost[1],.08,MINT,.2+.5*n)}
if(q.zone){const z=q.zone,on=s.on(0)&&Math.hypot(s.x[0]-z.x,s.z[0]-z.z)<z.r;f.disc(z.x,z.z,z.r,MINT,on?.32:.17);f.ring(z.x,z.z,z.r,Math.max(.004,thin*2.2),MINT,.95)}
if(q.line){const l=q.line,u=l.u,a=l.ghost,n=[-u[1],u[0]],m=q.past,d=.11;f.line(a[0]-n[0]*.24,a[1]-n[1]*.24,a[0]+n[0]*.24,a[1]+n[1]*.24,w*1.5,MINT,1,{dash:.03});for(const k of [-.16,0,.16]){const x=a[0]+n[0]*k+u[0]*m*.045,z=a[1]+n[1]*k+u[1]*m*.045;f.arrows(x,z,x+u[0]*m*d,z+u[1]*m*d,.05,MINT,.8,{size:.055,speed:1.4,list:'mix'})}}
if(q.rail!==undefined){const r=RAILS[q.rail],i=.012;f.line(r.px+r.nx*i,r.pz+r.nz*i,r.qx+r.nx*i,r.qz+r.nz*i,.007,MINT,.55);const [x,z]=q.mark;f.tri(x+r.nx*.045,z+r.nz*.045,.03+.004*beat,Math.atan2(-r.nz,-r.nx)-Math.PI/2,MINT,1);f.glow(x+r.nx*.02,z+r.nz*.02,.1,MINT,.4+.3*beat)}
const l=film?film.paths:P&&!this.over&&(this.mine||g||s===this.play.sim&&this.play.phase==='off')?P.film.paths:null;if(l&&!g){f.path(l.cue,w*.8,GOLD,film?.9:.5);f.path(l.ball,w,GOLD,film?.9:.8)}
if(!film&&P&&q.cut&&P.mark&&P.touch&&!g){                          // where the ball was hit, and where it should be hit
const [x,z]=P.object,h1=[P.touch[0],P.touch[1]],h2=[x-q.cut[0]*2*R,z-q.cut[1]*2*R];f.ring(h1[0],h1[1],R,w,HOT,.95,{dashes:12});f.ring(h2[0],h2[1],R,w*1.4,MINT,1);f.disc((x+h1[0])/2,(z+h1[1])/2,.0065,HOT,1,{y:R,list:'top'});f.disc((x+h2[0])/2,(z+h2[1])/2,.0065,MINT,1,{y:R,list:'top'})}
if(!film&&P&&P.bounce&&!g){const b=P.bounce;f.line(b.a.x,b.a.z,b.x,b.z,w,GOLD,.9);const d=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1,k=Math.min(1,.6/d);f.line(b.x,b.z,b.x+(b.b.x-b.x)*k,b.z+(b.b.z-b.z)*k,w,GOLD,.9);const r=RAILS[q.rail];f.line(b.x,b.z,b.x+r.nx*.2,b.z+r.nz*.2,w*.7,[255,255,255],.6,{dash:.02})}
if(g){f.path(g.way.cue,w,MINT,.9,.026);f.path(g.way.ball,w,MINT,.9,.026)}
}
dressScene(o,sim,film){
const g=this.ghosts;if(film||!g)return o;const p=g.p,s=p.sim,a=[0,0,0],real=this.play.sim,l=[],c=g.cmd,b=p.film.start;
for(let i=0;i<16;i++)if(s.on(i)||s.state[i]===3){p.at(i,a);if(real.on(i)&&Math.hypot(a[0]-real.x[i],a[2]-real.z[i])<.0015)continue;l.push({id:i,x:a[0],y:a[1],z:a[2],r:s.r[i],q:[...s.q.subarray(i*4,i*4+4)],a:.55,color:[.8,1,.93]})}
if(p.t<.25)o.cues=[cuePose(this.gear.cue,b.x[0],b.r[0],b.z[0],c.angle,c.side,c.up,p.film.steep,p.t<0?strokeGap(p.t,c.power):-Math.min(.05,p.t*.6),{r:b.r[0],alpha:.62*clamp(1-p.t*5,0,1)})];o.ghost=l;return o;
}
labels(sim,at){
super.labels(sim,at);const P=this.past,q=this.q,v=this.app.view,l=[],put=(text,x,z,cls,dy=0,dx=0)=>{const s=v.spot(x,R,z);if(s[2]>0)l.push({text,x:s[0]+dx,y:s[1]+dy,cls})};
if(!this.over&&!this.ghosts&&P&&!P.ok){
if(q.cut&&P.mark&&P.mark!=='right'&&P.touch)put(P.mark==='thick'?'Too thick here':'Too thin here',P.touch[0],P.touch[1],'bad',34);
if(P.bounce){const b=P.bounce,m=(a,k)=>[b.x+(a.x-b.x)*k,b.z+(a.z-b.z)*k],d1=Math.hypot(b.a.x-b.x,b.a.z-b.z)||1,d2=Math.hypot(b.b.x-b.x,b.b.z-b.z)||1;const way=Math.sign(b.a.x-b.b.x)||1;put(`in ${Math.round(b.in)}°`,...m(b.a,Math.min(1,.12/d1)),'gold',0,42*way);put(`out ${Math.round(b.out)}°`,...m(b.b,Math.min(1,.24/d2)),'gold',0,-42*way)}
}this.ui.labels(l);
}
}
return {Lessons}});
def('app.js',()=>{
const {ITEMS,PAY,MODES,RIVALS,START}=$('data.js');
const {View}=$('view.js');
const {Camera}=$('cameras.js');
const {Bits}=$('bits.js');
const {Save}=$('save.js');
const {Sound}=$('sound.js');
const {UI,button,fmt:money}=$('ui.js');
const {Hands}=$('input.js');
const {Play}=$('play.js');
const {Title}=$('title.js');
const {Normal}=$('normal.js');
const {Secrets}=$('secrets.js');
const {part,bytes}=$('parts.js');
const {h,logo}=$('dom.js');
const {Keys}=$('keys.js');
const {Decor,frameOf}=$('gear.js');
const {Radio}=$('radio.js');
const {RadioView}=$('radioui.js');
const {Progress}=$('progress.js');
const {Menus}=$('menus.js');
const bay=$('rooms/bay.js');
class App{
constructor(canvas,root,o={}){
this.canvas=canvas;this.o=o;this.pointed=0;let store=null;try{store=window.localStorage}catch{}
this.save=new Save(store);this.sound=new Sound(this.save.data.settings,()=>this.more.audio);this.ui=new UI(this,root);this.sound.oncaption=t=>this.ui.caption(t);this.save.onblocked=()=>this.ui.say('This browser stopped saving. Your progress lasts until you close the page. Settings can copy it.','foul',8);
this.cam=new Camera();this.bits=new Bits();this.stage=null;this.hearer=null;this.paused=false;this.slow=[];this.watchers=[];
this.keys=new Keys(()=>this.more.controls,()=>this.save.write());
}
get more(){return this.save.data.more}
get data(){return this.save.data}
get gear(){return this.save.data.gear}
async boot(){
this.radio=new Radio(this);this.ui.fm=new RadioView(this.ui,this.radio);this.sound.onunlock=()=>this.radio.unlock();this.ui.cinema('Chalking the cues');this.ui.loading('The font on the signs',.06);try{await Promise.race([document.fonts.load('40px Pool24','8'),new Promise(r=>setTimeout(r,2500))])}catch{}
this.ui.loading('The graphics',.18);await new Promise(r=>setTimeout(r,0));try{this.view=new View(this.canvas)}catch(e){this.noPicture(e);return false}
this.decor=this.view.decor=new Decor(this);if(this.save.from==='new'&&matchMedia('(prefers-reduced-motion:reduce)').matches)this.data.settings.motion=false;
this.view.gpu.onlost=()=>{this.ui.loading('The graphics card needs a moment',.5);this.lostT=setTimeout(()=>this.noPicture(new Error('context-lost')),9000)};const back=this.view.gpu.onback;this.view.gpu.onback=()=>{clearTimeout(this.lostT);back&&back();this.ui.loaded()};
this.play=new Play(this);this.hands=new Hands(this,this.canvas);this.secrets=new Secrets(this);this.progress=new Progress(this);this.menus=new Menus(this);const shot=this.shotDone;this.shotDone=q=>{shot(q);this.progress.shot(q)};this.progress.check(true);this.pickQuality();this.settings();this.ui.loading('Your save and your things',.42);
addEventListener('resize',()=>this.layout());document.addEventListener('fullscreenchange',()=>this.layout());document.addEventListener('visibilitychange',()=>this.hidden(document.hidden));
addEventListener('storage',e=>{if(e.key&&e.key.startsWith('pool24z.save'))this.save.refresh()});addEventListener('pointerdown',()=>this.sound.unlock(),true);
this.ui.loading('The room: '+(ITEMS.rooms.find(r=>r.id===this.gear.room)||{}).name,.55);await new Promise(r=>setTimeout(r,0));await this.dress(this.gear);this.layout();this.ui.loading('Ready',1);
this.last=performance.now();this.loop=t=>{this.frame(t);if(!this.stop)requestAnimationFrame(this.loop)};requestAnimationFrame(this.loop);
if(!this.data.welcomed)this.welcome();else{this.home();this.daily()}this.ui.loaded();setTimeout(()=>this.view.gpu.lost||this.view.early(),1500);return true;
}
noPicture(e){
this.stop=true;this.ui.loaded();const lost=e&&e.message==='context-lost';this.ui.show('welcome',h('div',{class:'box'},h('div',{class:'hero',html:logo(72)}),h('h2',{},'No 3D picture'),h('p',{},lost?'The graphics card stopped answering. Your save is safe.':'pool24z needs WebGL 2, and this browser does not offer it right now.'),h('ul',{class:'small'},['Update the browser, then try again.','In the browser settings, switch on “graphics acceleration” and restart the browser.','Close other tabs with games or videos.'].map(t=>h('li',{},t))),h('div',{class:'row end'},button('Try again',()=>location.reload(),{class:'main'}))));
}
frame(now){
const raw=now-this.last;this.last=now;if(document.hidden||this.asleep)return;const dt=Math.min(.1,Math.max(0,raw/1000)),s=this.stage,v=this.view;if(!s||v.gpu.lost)return;this.measure(raw);
this.advance(dt);
}
advance(dt){
const s=this.stage,v=this.view,c=this.cam;if(!this.paused){v.time+=dt;s.update(dt);this.bits.step(dt);this.decor.step(dt);if(this.room&&this.room.live)this.room.live(dt,this.room.s,this);for(const w of this.watchers)w(dt)}
const g=(s.reel&&s.reel.goal?s.reel:s).goal();if(g)c.go(g,(s.reel&&s.reel.speed?s.reel:s).speed());if(!this.paused||!c.now)c.step(dt);
v.flats.clear();v.sprites.n=0;const box=v.look().walls,o=c.out(box);v.camera(o);const e=this.sound.ear,yaw=c.now.yaw;e[0]=Math.cos(yaw);e[1]=-Math.sin(yaw);
const scene=s.scene(dt),bare=s.reel||s.showing;this.decor.paint(v,scene);if(this.over)this.over.paint(v,dt,scene);this.bits.paint(v.sprites);v.draw(scene,scene.frame||null);if(s.after)s.after(v,scene);
if(s.labels&&scene.sim&&!bare)s.labels(scene.sim,scene.at);if(s.hud&&!bare&&(!this.ui.hud.inert||this.ui.hud.hidden))this.ui.play(s.hud());
if(!bare||this.paused)this.sound.rolling(this.play.phase==='roll'&&!this.paused?this.play.sim:null);this.sound.pump();this.radio.aiming(!this.paused&&!!s.mine&&(this.play.phase==='aim'||this.play.phase==='pull')&&s.began>1);if(!this.paused)this.sound.life(dt,this.play.phase==='roll'||this.play.phase==='pull');
}
measure(ms){
if(ms>1200){this.slow.length=0;return}const l=this.slow;l.push(ms);if(l.length<90&&!(l.length>13&&l.reduce((a,b)=>a+b)>3500))return;const a=l.slice().sort((x,y)=>x-y),mid=a[l.length>>1],high=a[Math.floor(l.length*.9)];this.pace=mid;l.length=0;if(this.data.settings.quality!=='auto')return;
const v=this.view,now=v.soften||1,far=mid>60;
if(mid>30||high>46){
this.calm=0;if(this.tried){this.tried=false;this.patience=Math.min(16,this.patience*2)}
if(v.level!=='low'&&(far||now<=.7)){v.soften=1;v.quality(v.level==='high'&&!far?'mid':'low')}else if(now>.5)v.soften=far&&now>.65?.65:Math.max(.5,now-(far?.15:.12));else return;this.layout();
}else if(mid>17.6||high>21)this.calm=0;else if(now<1&&++this.calm>=7*this.patience){this.calm=0;this.tried=true;v.soften=Math.min(1,now+.09);this.layout()}
}
pickQuality(){
const q=this.data.settings.quality,v=this.view;v.soften=this.patience=1;this.calm=0;this.tried=false;if(q!=='auto'){v.quality(q);return}let n='';try{n=v.gpu.name()}catch{}const cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||8,cros=/CrOS|Android/.test(navigator.userAgent),weak=/SwiftShader|llvmpipe|Mali|Adreno|PowerVR|Intel.*(HD|UHD)|Celeron|Pentium/i.test(n);
v.quality(cros&&(weak||mem<=4)||/SwiftShader|llvmpipe/i.test(n)||mem<=4&&cores<=4?'low':weak||cros?'mid':/RTX|RX [5-9]|GTX 1[06-9]|Apple M|Arc/i.test(n)?'high':'mid');
}
layout(){
if(!this.view)return;const w=innerWidth,h=innerHeight;this.view.resize(w,h,devicePixelRatio||1);this.cam.size(w,h,this.stage&&this.stage.area?this.stage.area():this.ui.area());this.stage&&this.stage.resize&&this.stage.resize();this.ui.place();
}
settings(){const s=this.data.settings,c=document.documentElement.classList;this.cam.motion=s.motion;this.cam.shakes=s.shake;this.sound.s=s;this.sound.levels();this.radio.levels();c.toggle('marks',this.more.access.marks);c.toggle('bigtext',this.more.access.big);c.toggle('still',!s.motion);c.toggle('midnight',s.board==='midnight'&&this.save.found>=20)}
changed(k){if(k==='all'){this.settings();this.pickQuality();this.dress(this.gear);this.home();return}if(k==='quality'){this.pickQuality();this.layout()}this.settings()}
hidden(on){this.sound.sleep(on);this.radio.sleep(on);this.last=performance.now();this.slow.length=0;if(on&&this.stage&&this.stage.hud&&!this.ui.open&&this.stage.pauseInfo)this.pause()}
fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>this.ui.say('This browser does not allow full screen here.'))}
async dress(gear,{quiet=false,thin=false}={}){
const v=this.view,cloth=ITEMS.cloth.find(c=>c.id===gear.cloth)||ITEMS.cloth[0];if(this.worn?.balls!==gear.balls)v.setBalls(gear.balls);if(this.worn?.cloth!==gear.cloth)v.setCloth(cloth.color);this.decor.wear(gear);v.setFrame(frameOf(gear));const before=this.worn?.room;this.worn={...gear,room:before};
if(before!==gear.room){const want=this.wanted=gear.room,m=await this.fetchRoom(want,quiet,thin);if(!m||this.wanted!==want)return false;this.room=m.room;m.room.ready&&m.room.ready(this);m.room.s=m.room.state?m.room.state():{};const l=m.light;v.setRoom(m.room,l?{room:bytes(l.room),top:bytes(l.top),table:bytes(l.table)}:{});this.worn.room=want;this.ui.caps.replaceChildren();this.sound.ambience(m.room);if(this.radio.bandName&&this.radio.bandName!=='show')this.radio.band(this.radio.bandName);this.radio.under(!!m.room.under);this.stage&&this.stage.moved&&this.stage.moved()}
else if(this.worn.cloth!==this.photographed||v.fresh)v.capture();v.fresh=false;this.photographed=gear.cloth;return true;
}
async fetchRoom(id,quiet,thin){if(id==='bay')return bay;const i=ITEMS.rooms.find(r=>r.id===id);if(i&&i.part){const m=await this.fetchPart('maps/'+i.part,'Opening '+i.name,quiet,thin),room=m&&m.rooms[id];return room?{room,light:null}:null}return this.fetchPart('rooms/'+id,'Opening '+(ITEMS.rooms.find(r=>r.id===id)||{}).name,quiet,thin)}
async fetchPart(name,text,quiet=false,thin=false){
let k=.12,t;for(let turn=0;;turn++){
if(!quiet){this.ui.loading(text,k,thin);t=setInterval(()=>{k+=(.92-k)*.12;this.ui.loading(text,k,thin)},90)}
try{const m=await part(name,turn);clearInterval(t);if(!quiet)this.ui.loaded();return m}catch(e){clearInterval(t);this.ui.loaded();if(!await this.ui.ask({title:'That did not load',text:'Something is missing: the connection may be gone. Your save is safe.',buttons:[['Try again',true,'main'],['Go back',false]]}))return null}
}
}
enter(make){if(this.stage&&this.stage.leave)this.stage.leave();this.secrets.clear();this.stage=null;this.stage=typeof make==='function'?make():make;this.paused=false;this.layout()}
welcome(){this.radio.go('menu');this.enter(()=>new Title(this));this.ui.hideHud();const go=()=>{this.data.welcomed=true;this.more.login.day=this.save.day();this.more.login.n=1;if(!this.more.welcome){this.more.welcome=true;this.save.gift('welcome',START.gift)}this.save.write()};this.ui.welcome({learn:()=>{go();this.start('tutorial')},play:()=>{go();this.start('normal',{rival:'rookie',best:1})}})}
home(){
this.sound.quiet(false);this.radio.go('menu');if(!(this.stage instanceof Title))this.enter(()=>new Title(this));this.ui.hideHud();this.dress(this.gear);const d=this.data,r=d.resume,l=d.last;let again=null;
if(r){const n=MODES.find(m=>m.id===r.mode)?.name;again={text:'Continue',note:r.match?`${n} vs ${(RIVALS.find(x=>x.id===r.match.rival)||{}).name}`:n,act:()=>this.resume()}}else if(l){const m=l.mode==='breaks'?{name:'The Break Show'}:MODES.find(x=>x.id===l.mode);if(m)again={text:'Again',note:m.name+(l.rival?` vs ${RIVALS.find(x=>x.id===l.rival)?.name}`:''),act:()=>this.start(l.mode,l)}}
this.ui.home({again,lobby:this.stage.lobby(),logo:e=>this.stage.moon(e),play:()=>this.modes(),maps:()=>this.leaveTo('maps'),cups:()=>this.menus.cups({back:()=>this.home()}),credits:()=>this.menus.credits({back:()=>this.home()}),fm:()=>this.ui.fm.open(),dj8:e=>this.dj8(e),locker:()=>this.leaveTo('locker'),shop:()=>this.leaveTo('shop'),challenges:()=>this.ui.challenges({back:()=>this.home(),shop:()=>this.leaveTo('shop')}),secrets:()=>this.leaveTo('secrets'),settings:()=>this.ui.settings({back:()=>this.home()})});this.stage.point('play');
}
point(id){this.stage&&this.stage.point&&this.stage.point(id)}
modes(){this.ui.modes({back:()=>this.home(),lock:e=>this.stage.lock&&this.stage.lock(e),pick:id=>id==='normal'||id==='china'?this.setup(id):this.start(id)})}
setup(id='normal'){const l=this.data.last&&this.data.last.rival?this.data.last:{},c=id==='china';this.ui.setup({name:c?'China Mode':'Normal',rival:l.rival||'regular',best:l.best||1,bonus:PAY[id].win,back:()=>this.modes(),start:(rival,best)=>this.start(id,{rival,best}),chaos:c?this.more.chaos:null,breaks:c?()=>this.start('breaks'):null})}
async leaveTo(where){
if(where==='home'){this.home();return}if(!(this.stage instanceof Title)&&this.stage)this.home();
if(where==='maps'){const {Maps}=await Promise.resolve($('mapmenu.js'));this.radio.go('shop');this.enter(()=>new Maps(this));this.stage.open()}else if(where==='shop'||where==='locker'){const {Shop}=await Promise.resolve($('shop.js'));this.radio.go('shop');this.enter(()=>new Shop(this,where));this.stage.open()}else if(where==='secrets'){const {Book}=await Promise.resolve($('book.js'));new Book(this).open()}
}
async start(mode,o={}){
const r=this.data.resume,nameOf=id=>id==='breaks'?'The Break Show':(MODES.find(m=>m.id===id)||{}).name;if(r&&!o.resume&&!o.force){const n=nameOf(r.mode);const ok=await this.ui.ask({title:'You have a game waiting',text:`A game of ${n} is still open. If you start something new, it is gone.`,buttons:[['Start new',true,'main'],['Continue the old one',null],['Cancel',false]],escape:false});if(ok===null){this.resume();return}if(!ok)return}
if(!o.resume){this.data.resume=null}const name=nameOf(mode);let m=null;
this.ui.cineHold=true;try{this.ui.cinema(name);this.ui.loading('The room: '+(ITEMS.rooms.find(r=>r.id===this.gear.room)||{}).name,.1);await this.dress(this.gear);this.ui.close();this.bits.clear();this.ui.loading(name,.55);m=await this.modeOf(mode);if(m&&m.prepare)await m.prepare(this);this.ui.loading(name,.95)}finally{this.ui.cineHold=false}
if(!m){this.ui.loaded();this.home();return}
try{this.enter(()=>new m(this,o));if(this.stage.ready)this.stage.ready()}
catch(e){if(!o.resume)throw e;console.warn('pool24z: the stored game could not be opened',e);this.data.resume=null;this.save.write();this.stage=null;this.home();this.say('That game could not be opened again. Everything else is safe.','foul',7);return}
this.ui.hud.inert=false;this.layout();this.radio.go(mode);this.ui.loaded();this.progress.played(mode);
}
async modeOf(mode){if(mode==='normal')return Normal;if(mode==='crazy')return (await Promise.resolve($('crazy.js'))).Crazy;if(mode==='practice')return (await Promise.resolve($('practice.js'))).Practice;if(mode==='tutorial')return (await Promise.resolve($('lessons.js'))).Lessons;if(mode==='china'){const m=await this.fetchPart('chaos/mayhem','Inviting everybody');return m&&m.Mayhem}if(mode==='breaks'){const m=await this.fetchPart('show/china','Waking up the tiger');return m&&m.China}return null}
resume(){const r=this.data.resume;if(!r){this.home();return}this.start(r.mode,{...r,resume:r})}
pause(then=''){
const s=this.stage;if(!s||!s.pauseInfo||this.paused||s.done)return;if(s.reel)s.closeReel();s.drop&&s.drop();const i=s.pauseInfo();this.paused=true;this.sound.play('back');
const resume=()=>{this.paused=false;this.ui.close();this.last=performance.now();s.resumed&&s.resumed()},sure=async(text)=>!i.confirm||await this.ui.ask({title:'Start again?',text:i.confirm,buttons:[[text,true,'main'],['Keep playing',false]]});
const show=this.pauseShow=()=>this.ui.pause({text:i.text,resume,extra:(i.extra||[]).map(([t,f,c])=>[t,()=>f({resume,back:show}),c]),settings:()=>this.ui.settings({back:show}),restartText:i.restart,restart:i.restart?async()=>{if(await sure('Restart')){this.paused=false;this.ui.close();s.restart()}}:null,exit:async()=>{if(!i.leave||await this.ui.ask({title:'Leave this run?',text:i.leave,buttons:[['Leave',true,'main'],['Keep playing',false]]})){this.paused=false;s.quit&&s.quit();this.home()}}});show();if(then==='settings')this.ui.settings({back:show});else if(then==='keys')this.ui.controls();
}
act(name,v){const s=this.stage;s&&s.act&&s.act(name,v)}
achieve(id){return this.progress?this.progress.achieve(id):false}
count(key,n=1){if(this.progress)this.progress.count(key,n)}
rareLoad(kind){const go=()=>{if(!this.progress){setTimeout(go,400);return}this.count('rareload');if(kind==='exe')this.achieve('exe')};go()}
daily(){const n=this.save.login();if(!n)return;this.secrets.count();this.say(`Good to see you. $${n} for coming by today.`,'good',6);this.sound.play('coin')}
dj8(e){const b=e.currentTarget;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');this.sound.play('tap');const t=performance.now();this.djs=t-(this.djT||0)>4000?1:this.djs+1;this.djT=t;if(this.djs>=8){this.djs=0;this.ui.fm.open();this.ui.fm.note('You are on the air.','DJ 8-Ball');this.achieve('dj8')}}
say(text,tone,t){this.ui.say(text,tone,t)}
found(id,o={}){this.secrets&&this.secrets.found(id,o)}
typed(k){return !!(this.stage&&this.stage.typed&&this.stage.typed(k))}
needPocket(){this.stage.needPocket&&this.stage.needPocket()}
mayShoot(){const s=this.stage;return !(s&&s.mayShoot&&s.mayShoot()===false)}
struck(c){this.sound.play('none');this.cam.hit(c.power>.8?.35:0);const s=this.play.sim;this.bits.chalk(s.x[0]-Math.cos(c.angle)*.03,.03,s.z[0]-Math.sin(c.angle)*.03,Math.round(3+c.power*7),.3+c.power*.6)}
heard(e,s){this.sound.hear(e);this.decor.event(e,s);if(e.type==='hit'&&e.v>4.2)this.cam.hit(.5);this.hearer&&this.hearer.event&&this.hearer.event(e,s)}
track(on,n,key){for(const q of this.save.track(on,n,key)){this.sound.play('coin');this.ui.say(`Challenge done: ${q.text}. Collect $${q.coins} on the Challenges page.`,'good',5)}}
pinText(){const p=this.data.pin;if(!p)return '';const [k,id]=p.split(':'),i=ITEMS[k].find(x=>x.id===id);if(!i)return '';const fmt=n=>'$'+money(n);return this.data.coins>=i.price?`Enough for ${i.name}.`:`${fmt(i.price-this.data.coins)} more for ${i.name}.`}
async go(where){
const s=this.stage;if(s&&s.pauseInfo&&!s.done){if(!this.paused)this.pause();if(!this.paused)return;const i=s.pauseInfo();if(!await this.ui.ask({title:'Leave the table?',text:i.leave||(this.data.resume?'This game is saved. Continue brings you back to it.':'This table will be cleared.'),buttons:[['Leave',true,'main'],['Keep playing',false]]}))return;this.paused=false;s.quit&&s.quit()}this.leaveTo(where);
}
everywhere(id){
const playing=!!(this.stage&&this.stage.pauseInfo&&!this.stage.done),open=!this.ui.screen.hidden;
if(id==='full')this.fullscreen();else if(id==='muteAll'){const s=!this.data.settings.muted;this.save.set('muted',s);this.settings();this.ui.say(s?'All sound off':'Sound on','',1.5)}
else if(id==='mute'){const a=this.more.audio;a.muteMusic=!a.muteMusic;this.save.write();this.settings();this.ui.say(a.muteMusic?'Music off':'Music on','',1.5)}
else if(id==='help'){if(playing&&!this.paused)this.pause('keys');else this.ui.controls()}
else if(id==='settings'){if(playing){if(!this.paused)this.pause('settings')}else if(this.ui.name==='home'||!open)this.ui.settings({back:()=>this.home()})}
else if(id==='shop'){if(this.ui.name!=='shop')this.go('shop')}else if(id==='maps'){if(this.ui.name!=='maps')this.go('maps')}
else if(this.radio){if(id==='track')this.radio.next(true);else if(id==='music')this.radio.toggle()}
}
key(e,k,typing,say=k){
if(typing&&k!=='Escape')return false;if(this.stop)return false;if(this.ui.key(e))return true;if(this.typed(k))return true;
if(!this.ui.modal.hidden)return false;const a=this.keys.find(say,['all']);if(a){if(!e.repeat)this.everywhere(a.id);return true}
if(!this.ui.screen.hidden)return false;return !!(this.stage&&this.stage.key&&this.stage.key(e,k,say));
}
}
return {App}});
def('main.js',()=>{
const {App}=$('app.js');
function sayHello(){
if(parent!==window){parent.postMessage({berb:'hello',game:'pool24z'},'*');return}
const turn=()=>navigator.locks&&navigator.locks.request('berbs.games.play.pool24z',()=>new Promise(go=>addEventListener('pagehide',go,{once:true}))).catch(()=>{});
turn();addEventListener('pageshow',e=>{if(e.persisted)turn()});
}
function begin(o={}){
sayHello();
const app=new App(document.getElementById('table'),document.getElementById('ui'),o);app.boot().catch(e=>{console.error(e);app.noPicture(e)});return app;
}
return {begin}});
const app=$('main.js').begin();
})();
