'use strict';
// Turns drawn letters into the bytes of a TrueType font. games/pool24z/font.cjs and tools/small-letters.cjs use it.
//   glyphs    {a:{width,contours:[[{x,y,on}, …], …]}, …}: 1000 units are the size of the font, outer lines run clockwise,
//             "on" is false for the points that bend a line. Letters that look the same can share one object
//   missing   the picture for signs that the font does not have
//   up, down  how far lines of text reach above and below the line the letters stand on
const u16=v=>[v>>8&255,v&255],i16=v=>u16(v<0?v+65536:v),u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],zeros=n=>new Array(n).fill(0);
const bounds=g=>{const p=g.contours.flat();return p.length?[Math.min(...p.map(q=>q.x)),Math.min(...p.map(q=>q.y)),Math.max(...p.map(q=>q.x)),Math.max(...p.map(q=>q.y))]:[0,0,0,0]};
const pad=b=>{const o=b.slice();while(o.length%4)o.push(0);return o},sum=b=>{let s=0;for(let i=0;i<b.length;i+=4)s=(s+((b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0))>>>0;return s};

module.exports=({family,about,full,maker,glyphs,missing,up,down,win=[up,-down],weight=400,wide=5})=>{
  const chars=Object.keys(glyphs).sort((a,b)=>a.codePointAt(0)-b.codePointAt(0)),list=[missing],index={},seen=new Map();
  for(const c of chars){const g=glyphs[c];if(!seen.has(g)){seen.set(g,list.length);list.push(g)}index[c.codePointAt(0)]=seen.get(g)}

  // The outlines
  const glyf=[],loca=[0];let points=0,contours=0;
  for(const g of list){
    if(g.contours.length){
      const b=bounds(g),o=[...i16(g.contours.length),...b.flatMap(i16)];let n=-1;for(const c of g.contours){n+=c.length;o.push(...u16(n))}o.push(0,0);
      const p=g.contours.flat();points=Math.max(points,p.length);contours=Math.max(contours,g.contours.length);
      for(const q of p)o.push(q.on?1:0);let x=0,y=0;for(const q of p){o.push(...i16(q.x-x));x=q.x}for(const q of p){o.push(...i16(q.y-y));y=q.y}
      while(o.length%4)o.push(0);glyf.push(...o);
    }
    loca.push(glyf.length);
  }
  const all=list.map(bounds),minX=Math.min(...all.map(b=>b[0])),minY=Math.min(...all.map(b=>b[1])),maxX=Math.max(...all.map(b=>b[2])),maxY=Math.max(...all.map(b=>b[3])),widest=Math.max(...list.map(g=>g.width));

  // Which character is which picture
  const codes=Object.keys(index).map(Number).sort((a,b)=>a-b),segs=[];for(const c of codes){const s=segs[segs.length-1];if(s&&s.end===c-1&&index[c]-c===s.d)s.end=c;else segs.push({start:c,end:c,d:index[c]-c})}segs.push({start:65535,end:65535,d:1});
  const sc=segs.length,pow=2**Math.floor(Math.log2(sc)),step=d=>u16((d%65536+65536)%65536),sub=[...u16(4),...u16(16+sc*8),...u16(0),...u16(sc*2),...u16(pow*2),...u16(Math.log2(pow)),...u16((sc-pow)*2),...segs.flatMap(s=>u16(s.end)),0,0,...segs.flatMap(s=>u16(s.start)),...segs.flatMap(s=>step(s.d)),...segs.flatMap(()=>u16(0))];
  const names=[[0,about],[1,family],[2,'Regular'],[3,full],[4,family],[5,'Version 1.0'],[6,family.replace(/ /g,'')+'-Regular']],recs=[],text=[];
  for(const [id,s] of names){const b=[...s].flatMap(c=>u16(c.charCodeAt(0)));recs.push(...u16(3),...u16(1),...u16(0x409),...u16(id),...u16(b.length),...u16(text.length));text.push(...b)}

  // The file: tables of big-endian numbers
  const tables={
    'OS/2':[...u16(4),...i16(Math.round(list.reduce((s,g)=>s+g.width,0)/list.length)),...u16(weight),...u16(wide),...u16(0),...[650,600,0,75,650,600,0,350,50,300].flatMap(i16),...i16(0),...[2,0,8,6,0,0,0,0,0,0],...u32(1),...u32(0),...u32(0),...u32(0),...[...maker].map(c=>c.charCodeAt(0)),...u16(64),...u16(codes[0]),...u16(Math.min(65535,codes[codes.length-1])),...i16(up),...i16(down),...i16(0),...u16(win[0]),...u16(win[1]),...u32(1),...u32(0),...i16(500),...i16(700),...u16(0),...u16(32),...u16(1)],
    cmap:[...u16(0),...u16(1),...u16(3),...u16(1),...u32(12),...sub],glyf,
    head:[...u32(0x10000),...u32(0x10000),...u32(0),...u32(0x5F0F3CF5),...u16(3),...u16(1000),...zeros(16),...i16(minX),...i16(minY),...i16(maxX),...i16(maxY),...u16(0),...u16(8),...i16(2),...i16(1),...i16(0)],
    hhea:[...u32(0x10000),...i16(up),...i16(down),...i16(0),...u16(widest),...i16(minX),...i16(0),...i16(maxX),...i16(1),...i16(0),...i16(0),...zeros(8),...i16(0),...u16(list.length)],
    hmtx:list.flatMap((g,i)=>[...u16(g.width),...i16(all[i][0])]),loca:loca.flatMap(u32),
    maxp:[...u32(0x10000),...u16(list.length),...u16(points),...u16(contours),...u16(0),...u16(0),...u16(2),...zeros(16)],
    name:[...u16(0),...u16(names.length),...u16(6+names.length*12),...recs,...text],post:[...u32(0x30000),...u32(0),...i16(-100),...i16(50),...u32(0),...zeros(16)]
  };
  const tags=Object.keys(tables).sort(),n=tags.length,e=Math.floor(Math.log2(n)),dir=[...u32(0x10000),...u16(n),...u16(16*2**e),...u16(e),...u16(16*(n-2**e))],body=[];let at=12+n*16,headAt=0;
  for(const t of tags){const b=pad(tables[t]);if(t==='head')headAt=at;dir.push(...[...t].map(c=>c.charCodeAt(0)),...u32(sum(b)),...u32(at),...u32(tables[t].length));at+=b.length;body.push(b)}
  const file=Buffer.from([...dir,...body.flat()]);file.writeUInt32BE((0xB1B0AFBA-sum([...file]))>>>0,headAt+8);
  return {file,pictures:list.length,signs:chars.length};
};
