// Every chaos event of China Mode: how likely it is, how long it takes, how long it rests, and what it cannot happen together with.
// Only numbers and words. What an event does is written in street.js, people.js, things.js, stars.js and local.js.
//   n      number in the list of 33 main events (events that belong to a map have none)
//   kind   'any'   starts at any time and never touches the balls
//          'hold'  moves the table or the balls, so it only happens between two shots, for a few seconds, and can be skipped
//          'shot'  changes the physics of one single shot. Afterwards everything is normal again
//   stage  from which stage on. 1 Something Feels Wrong, 2 Brainrot Begins, 3 Complete Disorder, 4 Reality Is Broken, 5 Final 8-Ball
//   w      weight when the next event is drawn   cool: seconds until it may come back   time: seconds it takes
//   tags   two events with the same tag never run together      not: and never together with these
//   cost   how much work it is for the computer, 1 to 3        people: needs the crowd      horror: needs horror effects
//   maps   only there. likely: {map: how many times more likely}. chance: rolled once for a whole match instead of drawn
//   say    what the announcer says (one of them)
export const RATE={
  quiet:15,                                                              // seconds between two events in stage 1 at 100 percent
  hold:.2,shot:.13,                                                      // chance per turn and per shot in stage 1 at 100 percent
  first:5,                                                               // seconds of peace after the match has started
  most:[[0,0],[.25,1],[.5,2],[1,3],[1.5,4],[2,6]],                       // how many at once, for each intensity
  work:{potato:2,low:4,mid:7,high:10,ultra:13}                           // how much work at once, for each picture quality
};
// 'BACK' in a list of maps stands for all of these
export const BACK=['hub','level0','level1','level2','level37','level94','level188','levelrun'];
export const STAGES=['','Something Feels Wrong','Brainrot Begins','Complete Disorder','Reality Is Broken','The Final 8-Ball'];
export const LEVELS=[[0,'No chaos'],[.25,'Occasional chaos'],[.5,'Moderate chaos'],[1,'The intended China Mode'],[1.5,'Extreme chaos'],[2,'Maximum Brainrot']];

const E=(n,id,name,o)=>({n,id,name,kind:'any',stage:1,w:6,cool:60,time:9,tags:[],not:[],cost:1,say:[],...o});
export const EVENTS=[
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
  // The three guests are rolled once for every match: 2, 5 and 5 percent at 100 percent intensity
  E(31,'kanye','Kanye West Takeover',{stage:1,w:0,chance:.02,at:{stage:.25,queen:.08,level0:.08,kristoff:.08},time:15,cool:999,tags:['star','side'],cost:3,say:['LADIES AND GENTLEMEN. THE COLLEGE POOLOUT.']}),
  E(32,'dq','Dairy Queen Takeover',{stage:1,w:0,chance:.05,at:{queen:.5},time:15,cool:999,tags:['restaurant'],cost:3,say:['DQ HAS ACQUIRED THE POOL TABLE.']}),
  E(33,'mouth','Giant Talking Mouth',{stage:1,w:0,chance:.05,at:{queen:.5,kristoff:.1},time:15,cool:999,tags:['mouth'],cost:2,horror:true,say:['IT HAS OPINIONS.']}),
  E(0,'dqbrainrot','DQ Brainrot',{stage:1,w:0,cool:999,time:12,tags:['all'],cost:0,say:['SIR, THIS IS A DAIRY QUEEN.']}),
  // Hidden ones, about the music
  E(0,'wronguniverse','Wrong Universe',{stage:2,w:.5,cool:400,time:6,tags:['music'],hidden:true}),
  E(0,'silence','The Silence',{stage:2,w:.5,cool:400,time:8,tags:['music'],hidden:true}),

  // ── what only happens on one map ──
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

  // ── the Backrooms ──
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

  // ── Kristoff's Room ──
  E(0,'gamerkanye','Kanye In The Gaming Chair',{maps:['kristoff'],w:1.2,cool:400,time:14,tags:['star','side'],cost:3,say:['HE IS LIVE. HE HAS ONE VIEWER.']}),
  E(0,'concorde','The Concorde Grows',{maps:['kristoff'],w:11,cool:90,time:11,tags:['sky'],not:['towers'],cost:2,say:['SOME ASSEMBLY REQUIRED. 2,083 PIECES.']}),
  E(0,'squeeze','Everybody In The Bedroom',{maps:['kristoff'],w:11,cool:80,time:13,tags:['floor','crowd'],cost:3,people:true,say:['MOM SAID TWO FRIENDS.']}),
  E(0,'pcerror','The Computer Gives Up',{maps:['kristoff'],w:12,cool:60,time:8,tags:['swarm'],say:['HAVE YOU TRIED UNPLUGGING THE 8-BALL?']}),
  E(0,'monitormouth','Mouths On Every Monitor',{maps:['kristoff'],w:9,cool:90,time:11,tags:['mouth'],horror:true,cost:2,say:['FOUR MONITORS. ONE OPINION.']}),
  E(0,'bednoclip','Bedroom Noclip',{maps:['kristoff'],w:9,cool:90,time:10,tags:['light','room'],cost:2,say:['YOUR BEDROOM IS NOW LEVEL 0.']}),
  E(0,'tinycar','Tiny Car On The Desk',{maps:['kristoff'],w:12,cool:50,time:9,tags:['guest'],say:['HE IS LATE FOR WORK. HIS WORK IS SMALL.']})
];
export const event=id=>EVENTS.find(e=>e.id===id);
export const MAIN=EVENTS.filter(e=>e.n);

// Small ones in between: a caption, a fake error, a bump of the camera. They are not events, they are seasoning.
export const MEMES=['BRO THINKS HE IS HIM','SKILL ISSUE','NOT THE 7-BALL','+10 AURA','-400 AURA','EMOTIONAL DAMAGE (TO THE CUSHION)','WHO LET HIM COOK','ANGLES?','THIS IS FINE','CERTIFIED POOL MOMENT','BONK','LORE ACCURATE 9-BALL','MY HONEST REACTION','GAME DEV HAS NOT SLEPT','TOUCH CHALK','SIDE QUEST ACCEPTED','WHAT THE GEOMETRY','OUTPLAYED BY FURNITURE','SPONSORED BY NOBODY','404: POCKET NOT FOUND'];
export const COMBOS=['','','DOUBLE KNOCK','TRIPLE RACK','ABSOLUTE QUAD','FIVE? FIVE!','ILLEGAL AMOUNT OF BALLS'];
export const GOOD=['ABSOLUTELY CALCULATED.','THAT WAS ON PURPOSE. SOMEHOW.','GEOMETRY TEACHERS ARE CRYING.','ABSOLUTE CINEMA.'];
export const BAD=['THE CUE BALL HAS LEFT THE MEETING.','WE DO NOT TALK ABOUT THAT SHOT.','THE CUSHION SAYS OW.','IT WAS THE WIND.'];
export const ERRORS=[['pool24z.exe','The 8-ball has stopped responding.','Wait for it'],['Physics Error','Gravity could not be found. Searching the sofa.','Retry'],['Update required','Your cue needs 47 updates. Now is a bad time.','Later'],['Low storage','Not enough space for this much chaos.','Delete System Pocket'],['Warning','A tiger would like to use your table.','Allow once'],['Are you still there?','The balls are getting worried.','Yes'],['Runtime error','Expected: pool. Received: this.','OK'],['Battery low','The 4-ball is at 2%.','Ignore']];
export const SPEECH={
  kanye:['THE TABLE HAS SIX POCKETS. I ASKED FOR SEVEN.','I DO NOT MISS. THE HOLE MOVES.','THIS FELT IS THE GREATEST FELT OF ALL FELT.','I AM THE CUE. I AM ALSO THE BALL.','EVERYBODY CALM DOWN. I AM ABOUT TO BANK THIS.','POOL IS JUST GOLF THAT BELIEVES IN ITSELF.'],
  kanyeMiss:['WHO DESIGNED THIS TABLE? A RECTANGLE? IN THIS YEAR?','THE SHOT WAS PERFECT. THE TABLE WAS NOT READY.'],kanyeHit:['THAT IS ART. FRAME THE POCKET.'],kanyeBye:['I AM LEAVING. THE TABLE KNOWS WHY.'],
  mouth:['OOOH. IS THAT THE 6-BALL? DELICIOUS ANGLE.','HIT IT SOFTLY. OR DO NOT. I AM A MOUTH.','I CAN TASTE YOUR BACKSPIN.','BLUE CHALK. EXCELLENT YEAR.','THAT CUE BALL LOOKS LIKE A MINT.'],
  mouthMiss:['AAAAAH! MY TEETH SAW THAT!','NOOOOO! I BIT MY OWN LIP!'],mouthHit:['MMMMM. CRUNCHY.'],
  court:['OBJECTION! THE 3-BALL IS A MINOR.','OVERRULED. IT TOUCHED THE CUSHION.','THE DEFENSE RESTS. ON THE RAIL.','LET THE RECORD SHOW: HE CLOSED HIS EYES.'],
  verdict:['VERDICT: GUILTY OF EXCESSIVE ENGLISH.','VERDICT: THE SHOT IS LEGAL. THE HAIRCUT IS NOT.','VERDICT: EVERYBODY PAYS FOR PARKING.'],
  entity:['...','IS THIS... BILLIARDS?','I HAVE WAITED 600 MILLION SQUARE MILES FOR THIS.','(it missed)','GOOD GAME.'],
  dq:['ORDER NUMBER 8! ORDER NUMBER 8!','THE MACHINE WORKS. WE ARE AS SURPRISED AS YOU.','UPSIDE DOWN OR IT IS FREE!','THE MACHINE NO LONGER WORKS.']
};
