'use strict';
// Draws the headline font of pool24z and writes it to src/pool24z.ttf: node games/pool24z/font.cjs
// Every letter is made of strokes with round corners and of straight-sided pieces. Small letters look like capitals.
const fs=require('node:fs'),path=require('node:path');
const H=700;let V=54,U=47;                                     // letter height, half a stem, half a bar
const glyphs={};
const def=(chars,width,...parts)=>{const contours=parts.flat().filter(p=>p&&p.length);for(const c of chars)glyphs[c]={width,contours}};
const P=(x,y,on=true)=>({x:Math.round(x),y:Math.round(y),on});
const poly=(...p)=>{const c=[];for(let i=0;i<p.length;i+=2)c.push(P(p[i],p[i+1]));return [turnRight(c)]};
const area=c=>{let a=0;for(let i=0;i<c.length;i++){const q=c[(i+1)%c.length];a+=c[i].x*q.y-q.x*c[i].y}return a};
const turnRight=c=>area(c)>0?c.reverse():c;                 // TrueType wants outer lines clockwise
const box=(x0,y0,x1,y1)=>poly(x0,y0,x1,y0,x1,y1,x0,y1);

// A stroke along straight up-down and left-right lines. r: radius of the corners, measured in the middle of the stroke.
function stroke(points,r=92,{closed=false}={}){
  const n=points.length,side=s=>{
    const out=[],seg=[];for(let i=0;i<(closed?n:n-1);i++){const a=points[i],b=points[(i+1)%n],up=Math.abs(b[0]-a[0])<1,d=up?Math.sign(b[1]-a[1]):Math.sign(b[0]-a[0]);seg.push({a,b,up,d,off:up?-d*V*s:d*U*s})}
    const corner=(p,q,at)=>{
      const x=p.up?at[0]+p.off:at[0]+q.off,y=p.up?at[1]+q.off:at[1]+p.off,turn=(p.up?-p.d*q.d:p.d*q.d)*s;                  // turn>0: this side is inside the bend
      const rr=at[2]===undefined?r:at[2],rx=Math.max(0,rr-turn*V),ry=Math.max(0,rr-turn*U);if(rx<2||ry<2)return [P(x,y)];
      const from=p.up?[x,y-p.d*ry]:[x-p.d*rx,y],to=q.up?[x,y+q.d*ry]:[x+q.d*rx,y],k=.4142;                               // a quarter of an ellipse as two curves
      const c1=[from[0]+(x-from[0])*k*1.414,from[1]+(y-from[1])*k*1.414],c2=[to[0]+(x-to[0])*k*1.414,to[1]+(y-to[1])*k*1.414],m=[(c1[0]+c2[0])/2,(c1[1]+c2[1])/2];
      return [P(...from),P(...c1,false),P(...m),P(...c2,false),P(...to)];
    };
    if(!closed){const f=seg[0];out.push(f.up?P(f.a[0]+f.off,f.a[1]):P(f.a[0],f.a[1]+f.off))}
    for(let i=closed?0:1;i<seg.length;i++)out.push(...corner(seg[(i-1+seg.length)%seg.length],seg[i],seg[i].a));
    if(!closed){const l=seg[seg.length-1];out.push(l.up?P(l.b[0]+l.off,l.b[1]):P(l.b[0],l.b[1]+l.off))}
    return out;
  };
  const a=side(1),b=side(-1);if(!closed)return [turnRight([...a,...b.reverse()])];
  const [outer,inner]=Math.abs(area(a))>Math.abs(area(b))?[a,b]:[b,a];return [turnRight(outer),turnRight(inner).reverse()];
}
const L=46+V,W=340,R=W-46-V,T=H-U,B=U,M=H/2;                 // left stem, usual width, right stem, top bar, bottom bar, middle
const stem=(x,y0=0,y1=H)=>box(x-V,y0,x+V,y1),bar=(y,x0,x1)=>box(x0,y-U,x1,y+U);

def('Aa',356,poly(20,0,128,0,228,700,122,700),poly(336,0,228,0,128,700,234,700),box(90,140,266,226));
def('Bb',348,stem(L),stroke([[L,T],[R+2,T],[R+2,M+8],[L,M+8]],84),stroke([[L,M+8],[R+8,M+8],[R+8,B],[L,B]],84));
def('Cc',336,stroke([[R,462],[R,T],[L,T],[L,B],[R,B],[R,238]]));
def('Dd',346,stem(L),stroke([[L,T],[R+6,T],[R+6,B],[L,B]],104));
def('Ee',300,stem(L),bar(T,L,280),bar(M+4,L,258),bar(B,L,280));
def('Ff',288,stem(L),bar(T,L,274),bar(M-6,L,250));
def('Gg',342,stroke([[R,478],[R,T],[L,T],[L,B],[R,B],[R,M+16],[196,M+16]].map((p,i)=>i===5?[...p,0]:p)));
def('Hh',356,stem(L),stem(W-46-V+16),bar(M+6,L,W-46-V+16));
def('Ii',200,stem(100));
def('Jj',258,stroke([[158,H],[158,B],[10,B]],78));
def('Kk',352,stem(L),poly(146,300,238,700,350,700,214,326),poly(150,392,236,434,358,0,246,0));
def('Ll',286,stem(L),bar(B,L,274));
def('Mm',440,stem(L),stem(340),poly(68,700,154,700,250,270,190,120),poly(372,700,286,700,190,270,250,120));
def('Nn',362,stem(L),stem(262),poly(62,700,154,700,300,0,208,0));
def('Oo0',340,stroke([[L,T],[R,T],[R,B],[L,B]],92,{closed:true}));
def('Pp',334,stem(L),stroke([[L,T],[R,T],[R,308],[L,308]],88));
def('Qq',342,stroke([[L,T],[R,T],[R,B],[L,B]],92,{closed:true}),poly(196,168,276,196,350,-62,262,-62));
def('Rr',350,stem(L),stroke([[L,T],[R,T],[R,322],[L,322]],84),poly(166,330,264,350,346,0,236,0));
def('Ss',326,stroke([[R-10,494],[R-10,T],[L-6,T],[L-6,M+6],[R-10,M+6],[R-10,B],[L-6,B],[L-6,206]],86));
def('Tt',300,stem(150),bar(T,8,292));
def('Uu',340,stroke([[L,H],[L,B],[R,B],[R,H]]));
def('Vv',344,poly(12,700,122,700,222,0,122,0),poly(332,700,222,700,122,0,222,0));
def('Ww',500,poly(14,700,118,700,196,0,98,0),poly(250,640,304,640,206,0,110,0),poly(250,640,196,640,294,0,390,0),poly(486,700,382,700,304,0,402,0));
def('Xx',348,poly(14,700,130,700,336,0,218,0),poly(334,700,218,700,12,0,130,0));
def('Yy',332,poly(8,700,120,700,212,310,132,250),poly(324,700,212,700,120,310,200,250),stem(166,0,330));
def('Zz',306,bar(T,18,290),bar(B,16,292),poly(176,H-20,290,H-60,132,20,16,60));
def('1',240,stem(150),poly(22,560,22,466,150,520,150,700,96,700,62,590));
def('2',322,stroke([[L-8,478],[L-8,T],[R-14,T],[R-14,440]],88),poly(R-14-V,446,R-14+V,446,150,88,30,88),bar(B,26,304));
def('3',326,stroke([[L-8,506],[L-8,T],[R-12,T],[R-12,M+8],[132,M+8]],82),stroke([[132,M+8],[R-6,M+8],[R-6,B],[L-8,B],[L-8,196]],82));
def('4',346,stem(238),bar(186,20,336),poly(150,700,262,700,118,190,20,190));
def('5',326,bar(T,46,296),stem(L,330,H),stroke([[L-V,408],[R-4,408],[R-4,B],[L-8,B],[L-8,190]],86));
def('6',338,stroke([[R-4,506],[R-4,T],[L,T],[L,B],[R,B],[R,404],[L,404]],88));
def('7',300,bar(T,14,288),poly(180,H-40,288,H-40,176,0,66,0));
def('8',338,stroke([[L+4,T],[R-4,T],[R-4,M+10],[L+4,M+10]],78,{closed:true}),stroke([[L,M+10],[R,M+10],[R,B],[L,B]],82,{closed:true}));
def('9',338,stroke([[L+4,196],[L+4,B],[R,B],[R,T],[L,T],[L,298],[R,298]],88));
def('.',150,box(24,0,126,104));def('•',210,box(54,298,156,402));def('·',150,box(24,298,126,402));
def(',',150,box(24,0,126,104),poly(70,10,126,10,82,-104,30,-104));def(':',150,box(24,60,126,164),box(24,380,126,484));def(';',150,box(24,60,126,164),box(24,380,126,484),poly(70,70,126,70,82,-44,30,-44));
def('!',164,box(31,0,133,104),poly(28,700,136,700,112,190,52,190));
def('?',310,box(98,0,200,104),stroke([[L-14,494],[L-14,T],[R-22,T],[R-22,392],[149,392],[149,186]],78));
def("'’‘",124,poly(24,700,100,700,82,470,42,470));def('"”“',224,poly(24,700,100,700,82,470,42,470),poly(124,700,200,700,182,470,142,470));
def('-',230,box(28,296,202,392));def('–',330,box(24,296,306,392));def('—',470,box(20,296,450,392));def('+',330,box(28,300,302,388),box(119,208,211,480));def('=',310,box(28,216,282,302),box(28,386,282,472));
def('×',320,poly(38,282,98,222,282,406,222,466),poly(282,282,222,222,38,406,98,466));
def('/',290,poly(196,740,282,740,94,-40,8,-40));def('|',150,box(38,-60,112,740));def('_',320,box(0,-90,320,-20));
def('(',206,stroke([[196,H+30],[96,H+30],[96,-30],[196,-30]],70));def(')',206,stroke([[10,H+30],[110,H+30],[110,-30],[10,-30]],70));
const thin=f=>{V=36;U=34;const r=f();V=54;U=47;return r};
def('%',520,poly(346,700,420,700,174,0,100,0),thin(()=>stroke([[60,H-34],[180,H-34],[180,400],[60,400]],56,{closed:true})),thin(()=>stroke([[340,300],[460,300],[460,34],[340,34]],56,{closed:true})));
def('&',382,stroke([[312,330],[312,B],[92,B],[92,360],[224,360],[224,T],[104,T],[104,470]],78),poly(96,520,204,520,378,0,254,0));
def('#',380,poly(96,0,170,0,232,700,158,700),poly(204,0,278,0,340,700,266,700),box(30,180,340,262),box(44,440,356,522));
def('*',260,box(98,430,162,700),poly(16,612,46,660,244,518,214,470),poly(214,660,244,612,46,470,16,518));
def('>',250,poly(30,560,110,620,240,350,150,350),poly(30,140,110,80,240,350,150,350));def('<',250,poly(220,560,140,620,10,350,100,350),poly(220,140,140,80,10,350,100,350));
def('→',420,box(30,304,330,396),poly(214,600,294,640,410,350,310,350),poly(214,100,294,60,410,350,310,350));def('←',420,box(90,304,390,396),poly(206,600,126,640,10,350,110,350),poly(206,100,126,60,10,350,110,350));
def('✓',400,poly(20,340,100,400,190,190,150,60),poly(150,60,190,230,310,640,396,600));def('★',430,star(215,360,220,92));def('°',220,stroke([[70,650],[150,650],[150,520],[70,520]],34,{closed:true}));
def(' \u00a0',120);def('$',326,stroke([[R-10,494],[R-10,T-40],[L-6,T-40],[L-6,M+6],[R-10,M+6],[R-10,B+40],[L-6,B+40],[L-6,206]],80),box(128,-40,198,H+40));
def('Áá',356,poly(20,0,128,0,228,700,122,700),poly(336,0,228,0,128,700,234,700),box(90,140,266,226),poly(150,740,220,740,280,860,190,860));
function star(x,y,a,b){const p=[];for(let i=0;i<10;i++){const r=i%2?b:a,t=Math.PI/2+i*Math.PI/5;p.push(P(x+Math.cos(t)*r,y+Math.sin(t)*r))}return [turnRight(p)]}

// The file format: tables of big-endian numbers.
const chars=Object.keys(glyphs).sort((a,b)=>a.codePointAt(0)-b.codePointAt(0)),list=[{width:320,contours:[...box(40,0,280,700),box(100,60,220,640)[0].slice().reverse()].map(c=>c)}],index={};
const seen=new Map();for(const c of chars){const g=glyphs[c];if(!seen.has(g)){seen.set(g,list.length);list.push(g)}index[c.codePointAt(0)]=seen.get(g)}
const u16=v=>[v>>8&255,v&255],i16=v=>u16(v<0?v+65536:v),u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255];
const bounds=g=>{const p=g.contours.flat();return p.length?[Math.min(...p.map(q=>q.x)),Math.min(...p.map(q=>q.y)),Math.max(...p.map(q=>q.x)),Math.max(...p.map(q=>q.y))]:[0,0,0,0]};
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
const codes=Object.keys(index).map(Number).sort((a,b)=>a-b),segs=[];for(const c of codes){const s=segs[segs.length-1];if(s&&s.end===c-1&&index[c]-c===s.d)s.end=c;else segs.push({start:c,end:c,d:index[c]-c})}segs.push({start:65535,end:65535,d:1});
const sc=segs.length,pow=2**Math.floor(Math.log2(sc)),sub=[...u16(4),...u16(16+sc*8),...u16(0),...u16(sc*2),...u16(pow*2),...u16(Math.log2(pow)),...u16((sc-pow)*2),...segs.flatMap(s=>u16(s.end)),0,0,...segs.flatMap(s=>u16(s.start)),...segs.flatMap(s=>i16(((s.d%65536)+65536)%65536>32767?((s.d%65536)+65536)%65536-65536:((s.d%65536)+65536)%65536)),...segs.flatMap(()=>u16(0))];
const names=[[0,'Made for pool24z'],[1,'Pool24'],[2,'Regular'],[3,'pool24z headline font 1'],[4,'Pool24'],[5,'Version 1.0'],[6,'Pool24-Regular']],recs=[],text=[];
for(const [id,s] of names){const b=[...s].flatMap(c=>u16(c.charCodeAt(0)));recs.push(...u16(3),...u16(1),...u16(0x409),...u16(id),...u16(b.length),...u16(text.length));text.push(...b)}
const up=780,down=-160;
const tables={
  'OS/2':[...u16(4),...i16(Math.round(list.reduce((s,g)=>s+g.width,0)/list.length)),...u16(700),...u16(3),...u16(0),...[650,600,0,75,650,600,0,350,50,300].flatMap(i16),...i16(0),...[2,0,8,6,0,0,0,0,0,0],...u32(1),...u32(0),...u32(0),...u32(0),80,79,79,76,...u16(64),...u16(codes[0]),...u16(Math.min(65535,codes[codes.length-1])),...i16(up),...i16(down),...i16(0),...u16(up+80),...u16(-down+20),...u32(1),...u32(0),...i16(500),...i16(700),...u16(0),...u16(32),...u16(1)],
  cmap:[...u16(0),...u16(1),...u16(3),...u16(1),...u32(12),...sub],glyf,
  head:[...u32(0x10000),...u32(0x10000),...u32(0),...u32(0x5F0F3CF5),...u16(3),...u16(1000),...new Array(8).fill(0),...new Array(8).fill(0),...i16(minX),...i16(minY),...i16(maxX),...i16(maxY),...u16(0),...u16(8),...i16(2),...i16(1),...i16(0)],
  hhea:[...u32(0x10000),...i16(up),...i16(down),...i16(0),...u16(widest),...i16(minX),...i16(0),...i16(maxX),...i16(1),...i16(0),...i16(0),...new Array(8).fill(0),...i16(0),...u16(list.length)],
  hmtx:list.flatMap((g,i)=>[...u16(g.width),...i16(all[i][0])]),loca:loca.flatMap(u32),
  maxp:[...u32(0x10000),...u16(list.length),...u16(points),...u16(contours),...u16(0),...u16(0),...u16(2),...new Array(16).fill(0)],
  name:[...u16(0),...u16(names.length),...u16(6+names.length*12),...recs,...text],post:[...u32(0x30000),...u32(0),...i16(-100),...i16(50),...u32(0),...new Array(16).fill(0)]
};
const tags=Object.keys(tables).sort(),pad=b=>{const o=b.slice();while(o.length%4)o.push(0);return o},sum=b=>{let s=0;for(let i=0;i<b.length;i+=4)s=(s+((b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0))>>>0;return s};
const n=tags.length,e=Math.floor(Math.log2(n)),dir=[...u32(0x10000),...u16(n),...u16(16*2**e),...u16(e),...u16(16*(n-2**e))],body=[];let at=12+n*16;
for(const t of tags){const b=pad(tables[t]);dir.push(...[...t].map(c=>c.charCodeAt(0)),...u32(sum(b)),...u32(at),...u32(tables[t].length));at+=b.length;body.push(b)}
const file=Buffer.from([...dir,...body.flat()]),check=(0xB1B0AFBA-sum([...file]))>>>0,headAt=12+n*16+tags.slice(0,tags.indexOf('head')).reduce((s,t)=>s+pad(tables[t]).length,0);file.writeUInt32BE(check,headAt+8);
const out=path.join(__dirname,'src','pool24z.ttf');fs.writeFileSync(out,file);console.log(out,file.length+' bytes',list.length+' glyphs',chars.length+' characters');
