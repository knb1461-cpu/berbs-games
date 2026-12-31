'use strict';
// Draws the small letters for the name pool24z and writes them to src/art/berb-pixel-small.ttf: node tools/small-letters.cjs
// The pixel font of the site shows small letters as capitals. A game with a name in small letters ("exact" in games.json) needs
// real ones. For another name, draw its letters here, add them to unicode-range in src/styles/tokens.css and build the site.
const fs=require('node:fs'),path=require('node:path'),ttf=require('./ttf.cjs');
const DOT=140,SIDE=70;   // one dot of a letter, and the room next to it. The same as in the pixel font
// From top to bottom. Capitals and digits are five rows high. A row after "|" hangs below the line, like the leg of the p.
const LETTERS={
  l:['#.','#.','#.','#.','.#'],
  o:['.##.','#..#','#..#','.##.'],
  p:['###.','#..#','#..#','###.','|#...'],
  z:['####','..#.','.#..','####']
};
const box=(x0,y0,x1,y1)=>[[x0,y0],[x0,y1],[x1,y1],[x1,y0]].map(([x,y])=>({x,y,on:true}));
const draw=lines=>{
  const rows=lines.map(r=>r.replace('|','')),below=lines.filter(r=>r[0]==='|').length;
  return {width:2*SIDE+rows[0].length*DOT,contours:rows.flatMap((r,i)=>{const y=(rows.length-1-i-below)*DOT;return [...r.matchAll(/#+/g)].map(m=>box(SIDE+m.index*DOT,y,SIDE+(m.index+m[0].length)*DOT,y+DOT))})};
};
const {file,signs}=ttf({family:'Berb Pixel Small',about:"Made for Berb's Games",full:'Berb Pixel Small 1',maker:'BERB',glyphs:Object.fromEntries(Object.entries(LETTERS).map(([c,rows])=>[c,draw(rows)])),missing:{width:700,contours:[box(70,0,630,700)]},up:840,down:-160});
const out=path.join(__dirname,'..','src','art','berb-pixel-small.ttf');fs.writeFileSync(out,file);console.log('src/art/berb-pixel-small.ttf',file.length+' bytes',signs+' letters');
