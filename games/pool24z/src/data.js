// Everything that is likely to change: the name, prices, payouts, texts, and how the balls behave. No logic in here.
// Lengths are meters, times are seconds, angles are degrees.

export const GAME={title:'pool24z',version:'0.1',stage:'beta',build:'2026.12.30.1'};

export const CHANGES=[{version:'0.1 beta',date:'December 30, 2026',list:['First version: Normal, Crazy, China Mode, Practice and Tutorial','Seven rooms, eight ball sets, nine cues, six cloths, 30 hidden secrets','Multiplayer is not part of this version']}];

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
  {id:'china',name:'China Mode',line:'The ceiling is a pocket now.'},
  {id:'practice',name:'Practice',line:'Set up any shot. Try it again.'},
  {id:'tutorial',name:'Tutorial',line:'Learn in six short lessons.'},
  {id:'online',name:'Multiplayer',line:'Coming Soon',locked:true}
];

export const RIVALS=[
  {id:'rookie',name:'Rookie',line:'Spots the easy ones. Sometimes hits too hard.'},
  {id:'regular',name:'Regular',line:'Thinks about where the cue ball stops.'},
  {id:'expert',name:'Expert',line:'Cuts, banks, position and nasty leaves.'}
];

// What a new player has, and what everything costs. Everything is only for looks.
export const START={coins:100,balls:'classic',cue:'maple',cloth:'green',room:'bay'};
export const ITEMS={
  balls:[
    {id:'classic',name:'Classic',price:0,line:'The set every pool hall has.'},
    {id:'seaglass',name:'Sea Glass',price:250,line:'Frosted by a hundred years of waves.'},
    {id:'candy',name:'Candy Chrome',price:450,line:'Fifteen tiny custom paint jobs.'},
    {id:'marble',name:'Black Marble',price:650,line:'Fine veins under a deep clear coat.'},
    {id:'porcelain',name:'Porcelain Blue',price:900,line:'Hand-painted. Please break anyway.'},
    {id:'neon',name:'Neon Circuit',price:1200,line:'Glowing rings under smoked resin.'},
    {id:'solar',name:'Solar Flare',price:1600,line:'Keep away from paper cups.'},
    {id:'space',name:'Deep Space',price:2200,line:'There is a small galaxy in the 9.'}
  ],
  cues:[
    {id:'maple',name:'House Maple',price:0,line:'Straight. Honest. Slightly sticky.'},
    {id:'chalkblue',name:'Chalk Blue',earned:'Finish all six lessons',line:'You learned. It shows.'},
    {id:'rosewood',name:'Rosewood Brass',price:200,line:'Smells like an old piano.'},
    {id:'carbon',name:'Carbon Ice',price:350,line:'Woven, cold, very quiet.'},
    {id:'midnight',name:'Midnight Express',price:600,line:'Runs all night, stops at every pocket.'},
    {id:'runway',name:'Runway Lights',price:950,line:'Cleared to break.'},
    {id:'jade',name:'Jade Spiral',price:1400,line:'One long carved turn from joint to bumper.'},
    {id:'molten',name:'Molten Core',price:2000,line:'Cools down in about a million years.'},
    {id:'afterhours',name:'After Hours',earned:'Find all 30 secrets',secret:true,line:'Thirty little symbols. You know every one.'}
  ],
  cloth:[
    {id:'green',name:'Tournament Green',price:0,color:'#12784a'},
    {id:'blue',name:'Electric Blue',price:0,color:'#1766bf'},
    {id:'red',name:'Wine Red',price:150,color:'#8a1a2f'},
    {id:'teal',name:'Deep Teal',price:150,color:'#0c6a70'},
    {id:'graphite',name:'Graphite',price:150,color:'#3d434c'},
    {id:'violet',name:'Violet',price:150,color:'#5a34a3'}
  ],
  rooms:[
    {id:'bay',name:'Bay Lights',price:0,line:'A late-night hall above San Francisco Bay.'},
    {id:'garage',name:'Garage 88',price:400,line:'Open door, half a coupe, orange sunset.'},
    {id:'train',name:'Last Train',price:750,line:'A closed platform. The trains did not get the note.'},
    {id:'hangar',name:'Hangar 08',price:1100,line:'A little airfield at blue hour.'},
    {id:'shanghai',name:'Shanghai Midnight',price:1500,line:'Glass, red velvet, and the river below.'},
    {id:'reef',name:'Glass Reef',price:2100,line:'The best seat under the sea.'},
    {id:'lunar',name:'Lunar Club',price:3000,line:'The Earth comes up behind the bar.'}
  ]
};

// Coins. Paid once per finished rack or run, on the results screen.
export const PAY={
  normal:{rack:35,ball:5,ballMost:35,win:{rookie:60,regular:100,expert:150}},
  crazy:{run:20,pointsPerCoin:50,most:100,clear:40},
  china:{run:20,breakHit:10,pointsPerCoin:50,most:60},
  tutorial:200, secret:25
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
  low:{name:'Chromebook',pixels:1280*720,scale:1,shadow:512,balls:[32,20],lamps:1,detail:0,particles:220},
  mid:{name:'Balanced',pixels:1600*900,scale:1.25,shadow:1024,balls:[48,30],lamps:3,detail:1,particles:420},
  high:{name:'High',pixels:2560*1440,scale:2,shadow:2048,balls:[64,40],lamps:3,detail:2,particles:700}
};
