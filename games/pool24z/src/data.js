// Everything that is likely to change: the name, prices, payouts, texts, and how the balls behave. No logic in here.
// Lengths are meters, times are seconds, angles are degrees.

// title, version, stage and build also stand in the list of the website and have to be the same there. update and rev belong to the
// game alone: rev goes up with every change.
export const GAME={title:'pool24z',version:'0.1',stage:'beta',build:'2026.12.30.1',update:'The Massive Chaos Update',rev:'2026.12.31.1'};

export const CHANGES=[{version:'The Massive Chaos Update',date:'December 31, 2026',list:['China Mode is now a whole match with 33 chaos events. The three breaks are still there as Break Show','28 new maps, among them seven Backrooms and two secret ones','Six soundtracks with 24Z FM, the radio','Every key can be changed, and the whole game works without a mouse','Cheaper shop, new cues, ball sets, tables, pockets, lights, decals and effects','Achievements, a raised cue for curved shots, and two more lessons']},{version:'0.1 beta',date:'December 30, 2026',list:['First version: Normal, Crazy, China Mode, Practice and Tutorial','Seven rooms, eight ball sets, nine cues, six cloths, 30 hidden secrets','Multiplayer is not part of this version']}];

// How the balls behave. One set for every mode, every computer and every item: nothing in the shop changes these.
export const PHYSICS={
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

export const TABLE={
  length:2.54, width:1.27,       // between the cushion noses
  noseHeight:.0355, cushion:.05, rail:.105, height:.79,
  cornerMouth:.127, cornerCut:38, cornerShelf:.03, cornerHole:.062,
  sideMouth:.14, sideCut:76, sideShelf:.006, sideHole:.062,
  tipRound:.007
};

export const MODES=[
  {id:'normal',name:'Normal',line:'Clear your group. Call the 8.'},
  {id:'crazy',name:'Crazy',line:'Read the twist. Take the shot.'},
  {id:'china',name:'China Mode',line:'Eight-ball. Everything else went wrong.'},
  {id:'practice',name:'Practice',line:'Set up any shot. Try it again.'},
  {id:'tutorial',name:'Tutorial',line:'Learn in eight short lessons.'},
  {id:'online',name:'Multiplayer',line:'Coming Soon',locked:true}
];

export const RIVALS=[
  {id:'rookie',name:'Rookie',line:'Spots the easy ones. Sometimes hits too hard.'},
  {id:'regular',name:'Regular',line:'Thinks about where the cue ball stops.'},
  {id:'expert',name:'Expert',line:'Cuts, banks, position and nasty leaves.'}
];

// What a new player has, and what everything costs. Everything is only for looks. coins: what an empty save starts with; the
// welcome gift on top makes 250.
export const START={coins:100,gift:150,balls:'classic',cue:'maple',cloth:'green',room:'bay'};
// kinds of things, their place in the gear, and the normal one
export const KINDS={balls:'balls',cues:'cue',cloth:'cloth',rooms:'room',tables:'table',pockets:'pocket',lights:'light',decals:'decal',effects:'effect'};
export const ITEMS={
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
  // wood, metal and trim of the frame. wood: color of the wood, rail: color of the top of the rails, metal: color of the metal parts
  tables:[
    {id:'house',name:'House Walnut',price:0,line:'The table as it came.'},
    {id:'oak',name:'Light Oak',price:100,line:'Bright wood, calm hands.',tint:{wood:[1.9,1.65,1.25]}},
    {id:'ebony',name:'Ebony',price:150,line:'So dark it has its own night.',tint:{wood:[.3,.28,.3],metal:[1,1,1.05]}},
    {id:'cherry',name:'Cherry',price:200,line:'Red wood, warm lamp.',tint:{wood:[1.65,.72,.55]}},
    {id:'snow',name:'White Lacquer',price:250,line:'No drinks on this one. Really.',tint:{wood:[3.4,3.7,4.3],gloss:.5}},
    {id:'arcade',name:'Arcade Violet',price:300,line:'Insert coin. Or do not.',tint:{wood:[1.15,.55,2.7],metal:[.8,.9,1.5],gloss:.5}},
    {id:'chrome',name:'Brushed Chrome',price:400,line:'A kitchen, but fast.',tint:{wood:[2.2,2.5,3.1],metal:[.9,1,1.15],gloss:.35}},
    {id:'royal',name:'Royal Gold',price:500,line:'The frame of a very serious painting.',tint:{wood:[2.9,1.9,.65],metal:[1.2,1.05,.7],gloss:.4}}
  ],
  pockets:[
    {id:'leather',name:'Brass and Leather',price:0,line:'The classic.'},
    {id:'black',name:'Night Rings',price:100,line:'Dark metal, quiet corners.',color:[.12,.12,.15]},
    {id:'copper',name:'Copper',price:125,line:'Goes green in fifty years.',color:[1.05,.52,.32]},
    {id:'mint',name:'Mint Light',price:200,line:'Every pocket glows a little.',color:[.3,.95,.78],glow:.8},
    {id:'purple',name:'Purple Light',price:200,line:'As if the pockets had a party.',color:[.62,.3,1],glow:.9},
    {id:'portal',name:'Portals',price:350,line:'Nobody has come back to complain.',color:[1,.55,.15],glow:1.1,swirl:true}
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
    {id:'bay',name:'Bay Lights',price:0,cat:'Classic',line:'A late-night hall above San Francisco Bay.'},
    {id:'garage',name:'Garage',price:0,cat:'Classic',line:'Open door, half a coupe, orange sunset.'},
    {id:'train',name:'Last Train',price:300,cat:'Urban',line:'A closed platform. The trains did not get the note.'},
    {id:'hangar',name:'Hangar 08',price:440,cat:'Classic',line:'A little airfield at blue hour.'},
    {id:'shanghai',name:'Shanghai Midnight',price:600,cat:'Luxury',line:'Glass, red velvet, and the river below.'},
    {id:'reef',name:'Glass Reef',price:840,cat:'Luxury',line:'The best seat under the sea.'},
    {id:'lunar',name:'Lunar Club',price:1200,cat:'Space',line:'The Earth comes up behind the bar.'}
  ]
};

// Coins. Paid once per finished rack or run, on the results screen. quick: a lost rack with fewer shots than this pays nothing,
// so nobody gets rich by throwing matches away.
export const PAY={
  normal:{win:100,loss:25,perfect:25,quick:4},
  crazy:{win:150,loss:25,goal:1500},
  china:{win:200,loss:25,perfect:25,quick:4},
  breaks:{run:10,breakHit:10,pointsPerCoin:100,most:20},
  tutorial:100, secret:25, login:50
};
export const CRAZY={shots:10,every:3,ball:100,mostCombo:5,bank:50,shotLeft:200,scratch:100,post:25,speedCap:9};
export const CHINA={breaks:3,bullseye:300,pot:150,clean:100,trigger:250,show:150,realTime:.6};

// Three of these are picked every day, one of each size.
export const CHALLENGES=[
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

export const QUALITY={
  potato:{name:'Potato',pixels:960*540,scale:1,shadow:256,balls:[24,14],lamps:1,detail:0,particles:90,crowd:.15,photo:false},
  low:{name:'Chromebook',pixels:1280*720,scale:1,shadow:512,balls:[32,20],lamps:1,detail:0,particles:220,crowd:.35},
  mid:{name:'Balanced',pixels:1600*900,scale:1.25,shadow:1024,balls:[48,30],lamps:3,detail:1,particles:420,crowd:.65},
  high:{name:'High',pixels:2560*1440,scale:2,shadow:2048,balls:[64,40],lamps:3,detail:2,particles:700,crowd:1},
  ultra:{name:'Ultra',pixels:3840*2160,scale:2.5,shadow:3072,balls:[80,52],lamps:3,detail:2,particles:1100,crowd:1.6}
};
