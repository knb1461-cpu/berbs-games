// Page elements, the logo and all small pictures for buttons. Pictures are drawn as SVG right here.
export const h=(tag,o={},...kids)=>{
  const e=document.createElement(tag);
  for(const k in o){const v=o[k];if(v==null||v===false)continue;if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k==='css')e.style.cssText=v;else if(k==='data')Object.assign(e.dataset,v);else e.setAttribute(k,v===true?'':v)}
  put(e,kids);return e;
};
export const put=(e,kids)=>{for(const k of kids.flat(9))if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));return e};

// The black 8 in front of a thin turquoise moon
export const MARK=`<g class="moon"><circle cx="50" cy="50" r="50" fill="transparent"/><path d="M64.6 6.2A46 46 0 1 0 96 50 46 46 0 0 0 64.6 6.2Z" fill="#5fe0d0"/></g><g class="eight"><circle cx="55" cy="47" r="40.5" fill="#07080c"/><path d="M27 30A33 33 0 0 1 57 13" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/><circle cx="57" cy="45" r="19" fill="#f3ead6"/><path d="M57 32.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm0 12a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z" fill="none" stroke="#07080c" stroke-width="4.4"/></g>`;
export const logo=(size=64,cls='')=>`<svg class="mark ${cls}" viewBox="-2 -2 104 104" width="${size}" height="${size}" aria-hidden="true">${MARK}</svg>`;
// The name, letter by letter. Letters that are missing here are written in the font of the game, so the title stays free to change.
const LETTERS={p:['M0 0V74M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],o:['M0 14A14 14 0 0 1 28 14V36A14 14 0 0 1 0 36Z',28],l:['M0-28V50',0],2:['M0-10V-14A14 14 0 0 1 28-14C28 8 0 20 0 50H30',30],4:['M22 57V-28L-4 30H34',34],z:['M0 0H26L0 50H28',28]};
export function wordmark(title){
  const all=[...title].every(c=>LETTERS[c]);if(!all)return `<span class="word plain">${title.replace(/[<&]/g,'')}</span>`;let x=0;const out=[];for(const c of title){const [d,w]=LETTERS[c];out.push(`<path d="${d}" transform="translate(${x+(c==='4'?4:0)} 0)"${c==='2'||c==='4'?' class="num"':''}/>`);x+=w+(c==='4'?4:0)+21}
  return `<svg class="word" viewBox="-8 -37 ${x-21+16} 119" role="img" aria-label="${title}"><g fill="none" stroke="currentColor" stroke-width="13.5" stroke-linejoin="round">${out.join('')}</g></svg>`;
}
export const favicon=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112"><rect x="-6" y="-6" width="112" height="112" rx="26" fill="#0b1326"/>${MARK}</svg>`;

const I={
  pause:'<path d="M8 5v14M16 5v14"/>',cue:'<path d="M3 21 15 9"/><circle cx="18" cy="6" r="3.2"/>',wide:'<path d="M5 18 8 7h8l3 11Z"/><circle cx="12" cy="13" r="1.4" fill="currentColor"/>',top:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><path d="M12 6.5v2M12 15.5v2"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
  pin:'<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3Z"/><path d="M12 14v7"/>',replay:'<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>',lock:'<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',play:'<path d="M7 4.5v15l12-7.5Z" fill="currentColor"/>',back:'<path d="M14.5 5 7.5 12l7 7"/>',next:'<path d="m9.5 5 7 7-7 7"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  coin:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.6v8.8M9.4 9.6h3.9a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 0 0 3.6"/>',star:'<path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9Z"/>',book:'<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2ZM5 20a2 2 0 0 0 2 2h12"/>',shop:'<path d="M5 9h14l-1 11H6ZM9 9V7a3 3 0 0 1 6 0v2"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
  locker:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M9.5 11v2M14.5 11v2"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>',slow:'<path d="M4 17a8 8 0 1 1 16 0M12 17l-3.5-5"/>',undo:'<path d="M8 6 4 10l4 4"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/>',redo:'<path d="m16 6 4 4-4 4"/><path d="M20 10H10a5 5 0 0 0 0 10h3"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',hand:'<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4-1.500-6-5l-1.500-2.600a1.500 1.500 0 0 1 2.500-1.500L8 13.500"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/>',tall:'<rect x="7.500" y="3" width="9" height="18" rx="2"/>'
};
export const icon=(name,cls='')=>h('span',{class:'i '+cls,html:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]||''}</svg>`});

// Small moving pictures for the mode tiles
const ball=(x,y,c,n='',cls='')=>`<g class="${cls}" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="9" fill="${c}"/>${n?`<circle cx="${x}" cy="${y}" r="4.600" fill="#f3ead6"/><text x="${x}" y="${y+2.300}" font-size="6.500" text-anchor="middle" fill="#0b0c10" font-weight="700">${n}</text>`:''}<path d="M${x-5} ${y-3}a6 6 0 0 1 4-3.400" stroke="#fff" stroke-opacity=".6" stroke-width="1.500" fill="none" stroke-linecap="round"/></g>`;
const felt=(c='#12784a')=>`<rect width="160" height="90" fill="${c}"/><rect width="160" height="90" fill="url(#lamp)"/>`,DEFS='<defs><radialGradient id="lamp" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>';
export const PREVIEW={
  normal:felt()+'<circle cx="150" cy="10" r="15" fill="#050608" stroke="#c9993f" stroke-width="2"/><path d="M38 66 92 39" stroke="#fff" stroke-opacity=".7" stroke-dasharray="4 4"/>'+ball(34,68,'#f3ead6','','p-cue')+ball(100,35,'#0a0b0e','8','p-eight'),
  crazy:felt('#28306b')+'<ellipse cx="44" cy="60" rx="17" ry="17" fill="none" stroke="#5fe0d0" stroke-width="4" class="p-ring"/><ellipse cx="118" cy="28" rx="17" ry="17" fill="none" stroke="#ffb84d" stroke-width="4" class="p-ring"/>'+ball(44,60,'#ea6a14','5','p-portal')+ball(118,28,'#ea6a14','5','p-portal b'),
  china:felt()+'<rect x="44" y="70" width="72" height="6" rx="2" fill="#07331f"/><path d="M52 90h56" stroke="#000" stroke-opacity=".3" stroke-width="8"/>'+[0,1,2,3,4].map(i=>ball(56+i*12,68,['#d0201d','#1b45b0','#f3b50b','#0c7a43','#5a2f97'][i],'','p-jump j'+i)).join('')+'<g class="p-giant"><circle cx="80" cy="20" r="34" fill="#07080c"/><circle cx="80" cy="24" r="15" fill="#f3ead6"/><text x="80" y="31" font-size="20" text-anchor="middle" font-weight="800" fill="#07080c">8</text><path d="M56 8a28 28 0 0 1 16-14" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></g>',
  practice:felt('#1766bf')+'<path d="M30 70 84 40 126 74" stroke="#fff" stroke-dasharray="5 5" fill="none" class="p-dash"/><path d="M84 40 140 12" stroke="#5fe0d0" stroke-width="2" fill="none"/><circle cx="126" cy="70" r="13" fill="#5fe0d0" fill-opacity=".25" stroke="#5fe0d0"/>'+ball(30,70,'#f3ead6')+ball(92,35,'#f3b50b','1'),
  tutorial:felt()+'<path d="M34 45h50" stroke="#fff" stroke-dasharray="3 4"/><circle cx="92" cy="45" r="9" fill="#fff" fill-opacity=".25" stroke="#fff" class="p-ghost"/>'+ball(34,45,'#f3ead6','','p-cue2')+ball(110,45,'#1b45b0','2')+'<circle cx="152" cy="45" r="12" fill="#050608"/>',
  online:'<rect width="160" height="90" fill="#141a2c"/><path d="M0 74h160" stroke="#26304c" stroke-width="2"/>'
};
export const preview=id=>`<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${PREVIEW[id]}</svg>`;
