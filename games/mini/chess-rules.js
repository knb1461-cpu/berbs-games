// The rules of chess: which moves are allowed, what a position looks like after one, how a move is written, and when a game is over.
// Board indices start at a8. White pieces use uppercase letters. A move is {f,t,promotion?,pass?,castle?}.
const ChessRules=(()=>{
  const initial=()=>({b:[...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'],turn:1,rights:'KQkq',ep:-1,quiet:0});
  const file=i=>i&7,row=i=>i>>3,name=i=>'abcdefgh'[file(i)]+(8-row(i));
  const at=(x,y)=>x<0||x>7||y<0||y>7?-1:y*8+x;
  const side=p=>!p||p==='.'?0:p.toUpperCase()===p?1:-1;
  const lines=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const leaps=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]];
  function attacked(b,i,s){
    const x=file(i),y=row(i);
    for(const step of [-1,1])if(b[at(x+step,y+s)]===(s===1?'P':'p'))return true;
    for(const [dx,dy] of leaps)if(b[at(x+dx,y+dy)]===(s===1?'N':'n'))return true;
    for(let j=0;j<8;j++){
      const [dx,dy]=lines[j];
      for(let d=1;d<8;d++){
        const id=at(x+d*dx,y+d*dy);if(id<0)break;
        const p=b[id];if(p==='.')continue;
        if(side(p)===s){
          const t=p.toUpperCase();
          if(t==='Q'||(t==='K'&&d===1)||t===(j<4?'R':'B'))return true;
        }
        break;
      }
    }
    return false;
  }
  function check(s,color=s.turn){return attacked(s.b,s.b.indexOf(color===1?'K':'k'),-color)}
  function advance(s,m){
    const b=s.b.slice(),p=b[m.f],t=p.toUpperCase(),taken=b[m.t],d=s.turn;
    b[m.f]='.';b[m.t]=m.promotion?(d===1?m.promotion:m.promotion.toLowerCase()):p;
    if(m.pass)b[m.t+8*d]='.';
    if(m.castle){const rook=m.f+(m.t>m.f?3:-4);b[(m.t+m.f)/2]=b[rook];b[rook]='.'}
    let rights=s.rights;
    if(p==='K')rights=rights.replace(/[KQ]/g,'');
    if(p==='k')rights=rights.replace(/[kq]/g,'');
    for(const sq of [m.f,m.t]){
      if(sq===0)rights=rights.replace('q','');if(sq===7)rights=rights.replace('k','');
      if(sq===56)rights=rights.replace('Q','');if(sq===63)rights=rights.replace('K','');
    }
    return {b,turn:-d,rights,ep:t==='P'&&Math.abs(m.f-m.t)===16?(m.f+m.t)/2:-1,quiet:t==='P'||taken!=='.'?0:s.quiet+1};
  }
  function legal(s){
    const b=s.b,us=s.turn,moves=[];
    for(let f=0;f<64;f++){
      if(side(b[f])!==us)continue;
      const t=b[f].toUpperCase(),x=file(f),y=row(f);
      function add(dest,tag){
        if(dest<0||side(b[dest])===us||b[dest].toUpperCase()==='K')return;
        if(t==='P'&&(row(dest)===0||row(dest)===7)){
          for(const promotion of 'QRBN')moves.push({f,t:dest,promotion});
        }else moves.push({f,t:dest,...tag});
      }
      if(t==='P'){
        const one=at(x,y-us);
        if(one>=0&&b[one]==='.'){
          add(one);if(y===(us===1?6:1)&&b[at(x,y-2*us)]==='.')add(at(x,y-2*us));
        }
        for(const dx of [-1,1]){
          const a=at(x+dx,y-us);if(a<0)continue;
          if(side(b[a])===-us)add(a);
          else if(a===s.ep&&b[a+us*8]===(us===1?'p':'P'))add(a,{pass:true});
        }
      }else if(t==='N'){for(const [dx,dy] of leaps)add(at(x+dx,y+dy))}
      else{
        for(let k=0;k<8;k++){
          if((t==='R'&&k>=4)||(t==='B'&&k<4))continue;
          const [dx,dy]=lines[k];
          for(let n=1;n<8;n++){
            const a=at(x+n*dx,y+n*dy);if(a<0)break;add(a);
            if(t==='K'||b[a]!=='.')break;
          }
        }
        if(t==='K'&&f===(us===1?60:4)&&!attacked(b,f,-us)){
          for(const dir of [-1,1]){
            const letter=dir>0?'K':'Q',r=f+(dir>0?3:-4);
            if(!s.rights.includes(us===1?letter:letter.toLowerCase())||b[r]!==(us===1?'R':'r'))continue;
            if(b[f+dir]!=='.'||b[f+2*dir]!=='.'||(dir<0&&b[f-3]!=='.'))continue;
            const mid=advance(s,{f,t:f+dir});if(check(mid,us))continue;
            add(f+2*dir,{castle:true});
          }
        }
      }
    }
    return moves.filter(m=>!check(advance(s,m),us));
  }
  const hash=(s,choices)=>s.b.join('')+'/'+s.turn+'/'+s.rights+'/'+(s.ep>=0&&choices.some(m=>m.pass)?s.ep:'-');
  function result(s,choices,rep){
    if(!choices.length)return check(s)?(s.turn===1?'Black':'White')+' wins by checkmate!':'Draw by stalemate';
    if(rep>=3)return 'Draw by repetition';
    if(s.quiet>=100)return 'Draw by fifty-move rule';
    const minors=s.b.map((p,i)=>({p:p.toUpperCase(),i})).filter(o=>o.p!=='.'&&o.p!=='K');
    if(minors.length===0||(minors.length===1&&'NB'.includes(minors[0].p))||
      (minors.every(o=>o.p==='B')&&new Set(minors.map(o=>(row(o.i)+file(o.i))%2)).size===1))return 'Draw by insufficient material';
    return '';
  }
  function notation(s,m,options,next,replies){
    let t=s.b[m.f].toUpperCase(),cap=s.b[m.t]!=='.'||m.pass,txt='';
    if(m.castle)txt=m.t>m.f?'O-O':'O-O-O';
    else{
      if(t!=='P'){
        txt=t;const others=options.filter(o=>o.t===m.t&&o.f!==m.f&&s.b[o.f]===s.b[m.f]);
        if(others.length)txt+=!others.some(o=>file(o.f)===file(m.f))?name(m.f)[0]:!others.some(o=>row(o.f)===row(m.f))?name(m.f)[1]:name(m.f);
      }else if(cap)txt=name(m.f)[0];
      txt+=(cap?'x':'')+name(m.t)+(m.promotion?'='+m.promotion:'');
    }
    return txt+(check(next)?(replies.length?'+':'#'):'');
  }
  return {initial,name,side,check,advance,legal,hash,result,notation};
})();
