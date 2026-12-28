// Cloud saves. A save can only be replaced by somebody who has seen the newest one: every upload names the revision it
// is based on, and the database changes the row only if that is still the current one. Two computers can never
// overwrite each other without the player being asked.
const readItems=s=>{try{const v=JSON.parse(s);return isObject(v)?v:{}}catch{return {}}};
const full=r=>r?{...meta(r),items:readItems(r.data)}:null;
const slotName=input=>typeof input.slot==='string'&&has(Rules.SLOTS,input.slot)?input.slot:refuse('slot','There is no such kind of save.',400);
const wholeSave=(id,slot)=>db.one('saves',{player:id,slot},META+',data');

actions['saves.list']=async input=>{
  const me=await player(input);
  return {saves:(await db.rows('saves',{player:me.id},META)).map(meta),now:iso()};
};
// One save, or several at once when a player signs in.
actions['saves.get']=async input=>{
  const me=await player(input),slots=(Array.isArray(input.slots)?input.slots:[input.slot]).filter(s=>typeof s==='string'&&has(Rules.SLOTS,s)).slice(0,10);
  if(!slots.length)refuse('slot','There is no such kind of save.',400);
  return {saves:(await db.rows('saves',{player:me.id,slot:slots},META+',data')).map(full)};
};

// The save as the rules allow it, ready to be stored.
function pack(slot,items,input){
  const data=JSON.stringify(items);
  if(Rules.sizeOf(items)>Rules.LIMIT.slot||Object.keys(items).length>Rules.LIMIT.keys||data.length>1900000)refuse('size','This save is too big for the cloud. It stays safe on this computer.');
  return {mark:Rules.sum(items),build:line(input.build,30),device:line(input.device,60),device_id:line(input.deviceId,40),summary:line(Rules.summary(slot,items),200),
    doubts:JSON.stringify(Rules.doubts(slot,items).slice(0,8)).slice(0,1000),data,saved_at:iso()};
}
// Achievements are given here and nowhere else: from the save that was just checked and stored.
async function award(id,slot,items){
  const won=Rules.won(slot,items);
  if(!won.length)return [];
  return (await db.addNew('achievements',won.map(a=>({player:id,id:a})),'player,id','id')).map(r=>r.id);
}
const conflict=row=>refuse('conflict','Another computer saved this game in the meantime.',200,{current:full(row)});

actions['saves.put']=async input=>{
  const me=await player(input),slot=slotName(input);
  if(!(await settings()).saving)refuse('paused','Cloud saving is paused for a moment. Your progress is safe on this computer and goes up later.');
  const {items,dropped}=Rules.clean(slot,input.items),base=whole(input.base,0,2147480000);
  if(base===null)refuse('base','This save does not say what it is based on.',400);
  if(!Object.keys(items).length&&slot!=='launcher')refuse('empty','There is nothing in this save.');
  await limit('save',me.id,400,3600,'That is a lot of saving. Your progress is safe on this computer and goes up later.');
  const now=await db.one('saves',{player:me.id,slot},META);
  if(now&&Rules.newerBuild(now.build,input.build))refuse('older-game','This save was last played in a newer version of the game. Reload the page to get it.',200,{current:meta(now)});
  if(now?now.rev!==base:base!==0)conflict(await wholeSave(me.id,slot));
  // Records only ever get better, whatever is sent.
  const final=Rules.SLOTS[slot].records&&now?Rules.merge(slot,null,items,readItems((await wholeSave(me.id,slot)||{}).data)):items;
  const row=pack(slot,final,input),fresh=!now||now.mark!==row.mark;
  let saved=now;
  if(fresh||now.build!==row.build){
    // The old save has to be read before it is replaced.
    const keep=now&&fresh?await olderCopy(me.id,now,input.why==='picked'?'replaced by your choice':'older'):null;
    saved=null;
    if(now)[saved]=await db.change('saves',{player:me.id,slot,rev:base},{...row,rev:base+1},META);
    else try{[saved]=await db.add('saves',{player:me.id,slot,rev:1,...row},META)}catch(e){if(e.db!=='23505')throw e}
    // Somebody else was faster by a blink. Their save stands, and this one is asked about.
    if(!saved)conflict(await wholeSave(me.id,slot));
    if(keep)await keep();
  }
  return {save:meta(saved),won:await award(me.id,slot,final),dropped,...(row.mark!==Rules.sum(isObject(input.items)?input.items:{})?{items:final}:{})};
};

// ---- older copies
const COPY='id,slot,build,device,summary,why,size,saved_at';
const copyCard=r=>({id:r.id,slot:r.slot,build:r.build,device:r.device,summary:r.summary,why:r.why,size:r.size,at:r.saved_at});
const copies=(id,slot)=>db.rows('save_history',{player:id,slot},'id,mark,size,saved_at','order=id.desc&limit=60');
// Gives back a function that stores the copy once the new save is really in, or null when no copy is needed.
async function olderCopy(id,old,why){
  if(old.slot==='launcher')return null;   // favorites and settings have no history worth keeping
  const kept=await copies(id,old.slot);
  // While somebody plays, a save arrives every minute. One copy every ten minutes is plenty.
  if(why==='older'&&kept.length&&Date.parse(old.saved_at)-Date.parse(kept[0].saved_at)<6e5)return null;
  const row=await db.one('saves',{player:id,slot:old.slot,rev:old.rev},'data');
  return row&&(()=>storeCopy(id,{...old,data:row.data},why,kept));
}
async function storeCopy(id,old,why,kept){
  await db.add('save_history',{player:id,slot:old.slot,mark:old.mark,build:old.build,device:old.device,summary:old.summary,why,data:old.data,size:old.data.length,saved_at:old.saved_at});
  // The five newest stay, then one for each of the five days before that, as long as there is room.
  const days=new Set(),gone=[];let room=1500000-old.data.length,n=1;
  for(const k of kept){
    const day=k.saved_at.slice(0,10);room-=k.size;
    if(room>0&&(n<5||!days.has(day)&&days.size<5)){if(n>=5)days.add(day);n++}else gone.push(k.id);
  }
  if(gone.length)await db.drop('save_history',{player:id,id:gone});
}
actions['saves.history']=async input=>{
  const me=await player(input),slot=slotName(input);
  return {copies:(await db.rows('save_history',{player:me.id,slot},COPY,'order=id.desc&limit=20')).map(copyCard)};
};
// The save the player did not pick. It becomes an older copy instead of disappearing.
actions['saves.keep']=async input=>{
  const me=await player(input),slot=slotName(input);
  await limit('keep',me.id,40,3600);
  const {items}=Rules.clean(slot,input.items);
  if(!Object.keys(items).length||slot==='launcher')return {};
  const row=pack(slot,items,input),kept=await copies(me.id,slot);
  if(!kept.some(k=>k.mark===row.mark))await storeCopy(me.id,{...row,slot},'not picked',kept);
  return {};
};
actions['saves.restore']=async input=>{
  const me=await player(input),slot=slotName(input),id=whole(input.id,1,Number.MAX_SAFE_INTEGER);
  if(!(await settings()).saving)refuse('paused','Cloud saving is paused for a moment. Try again later.');
  await limit('save',me.id,400,3600);
  const [copy,now]=await Promise.all([id?db.one('save_history',{id,player:me.id,slot},'slot,build,data'):null,wholeSave(me.id,slot)]);
  if(!copy)refuse('gone','That older version is no longer there.');
  if(!now||now.rev!==input.base)conflict(now);
  const items=readItems(copy.data),keep=await olderCopy(me.id,now,'before going back');
  const [saved]=await db.change('saves',{player:me.id,slot,rev:now.rev},{...pack(slot,items,{...input,build:copy.build}),rev:now.rev+1},META);
  if(!saved)conflict(await wholeSave(me.id,slot));
  if(keep)await keep();
  return {save:meta(saved),items};
};
