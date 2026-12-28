// Whose saves are in this browser right now?
// The games always read and write the same storage keys. Normally those hold the guest's saves. While somebody is signed
// in they hold that account's saves, and the guest's are kept aside. Signing out swaps them back. Nothing is thrown away
// on the way, and a swap that was cut off halfway is finished the next time the page opens.
//
// What is kept, all of it under berbs.account. (never part of a backup file):
//   session      who is signed in, and the two tokens that prove it
//   me           the last known profile, achievements and list of cloud saves, so the page can draw without waiting
//   sync         which account the saves in this browser belong to, and which cloud version each one came from
//   guest        the guest's saves while somebody is signed in
//   parked.<id>  progress that was not uploaded yet when that account left this browser
//   swap         the plan for a swap that is being carried out
const Store=(()=>{
  const BOX='berbs.account.';
  const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const get=(name,otherwise=null)=>{try{const v=JSON.parse(localStorage.getItem(BOX+name));return v===null?otherwise:v}catch{return otherwise}};
  const set=(name,value)=>{localStorage.setItem(BOX+name,JSON.stringify(value))};   // throws when the browser is out of room
  const drop=name=>{try{localStorage.removeItem(BOX+name)}catch{}};
  // Without working storage nobody can stay signed in, so accounts are switched off there.
  const works=(()=>{try{set('try',1);localStorage.removeItem(BOX+'try');return true}catch{return false}})();

  function pick(test){
    const items={};
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(test(k))items[k]=localStorage.getItem(k)}}catch{}
    return items;
  }
  // Every saved value that belongs to a cloud slot, exactly as the games wrote it.
  const all=()=>pick(k=>Rules.slotOf(k)!=='');
  const raw=(slot,items)=>items?Object.fromEntries(Object.entries(items).filter(([k])=>Rules.slotOf(k)===slot)):pick(k=>Rules.slotOf(k)===slot);
  // One slot the way the server would accept it: only what belongs there and can be read.
  const slot=(id,items)=>Rules.clean(id,raw(id,items)).items;

  // Turns "before" into "next": takes away what is no longer there, then writes what is different.
  function write(before,next){
    for(const k of Object.keys(before))if(!has(next,k))localStorage.removeItem(k);
    for(const [k,v] of Object.entries(next))if(localStorage.getItem(k)!==v)localStorage.setItem(k,v);
  }
  // Back to how it was. Emptying everything first is only the last way out, for when the old values do not fit next to
  // what is there now.
  function undo(test,before){
    try{write(pick(test),before)}catch{try{write(pick(test),{});write({},before)}catch{}}
  }
  // Puts one slot in place. If the browser runs out of room, the old one goes back and the answer is false.
  function put(id,items){
    const old=raw(id);
    try{write(old,items);return true}
    catch{undo(k=>Rules.slotOf(k)===id,old);return false}
  }

  // plan: {uid, items, slots, keep:{name:value}, drop:[names]}. uid '' means the guest.
  // The whole plan is written down in one go first. From then on it can always be finished, whatever happens.
  // Answers false, with everything as it was, when the browser has no room for both sets of saves.
  function swap(plan,aside){
    const mine=k=>k.startsWith(BOX)||Rules.slotOf(k)!=='',before=pick(mine);
    try{
      if(aside)set('guest',aside);
      set('swap',plan);
      const more=Rules.sizeOf(plan.items)-Rules.sizeOf(all())+4000;
      if(more>0){localStorage.setItem(BOX+'room','x'.repeat(more));localStorage.removeItem(BOX+'room')}
      finish();
      return true;
    }catch{undo(mine,before);return false}
  }
  function finish(){
    const plan=get('swap');
    if(!plan||!Rules.isObject(plan.items))return;
    write(all(),plan.items);
    if(plan.uid)set('sync',{uid:plan.uid,slots:plan.slots||{}});else localStorage.removeItem(BOX+'sync');
    for(const [name,value] of Object.entries(plan.keep||{}))set(name,value);
    for(const name of plan.drop||[])localStorage.removeItem(BOX+name);
    localStorage.removeItem(BOX+'swap');
  }
  try{finish()}catch{}

  // ---- the note about where each save came from: {uid, slots:{wheelie:{rev, sum, base, sent, trial, why}}}
  //   rev, sum   the cloud version this copy started from, and its fingerprint
  //   base       its content, for the small slots, so two changed copies can be put together
  //   sent       fingerprints of uploads whose answer has not arrived; trial is the content of the newest one
  //   why        goes along with the next upload when the player picked one of two saves
  const book=()=>{const b=get('sync');return b&&typeof b.uid==='string'&&b.uid&&Rules.isObject(b.slots)?b:null};
  const known=id=>{const b=book(),k=b&&b.slots[id];return Rules.isObject(k)?k:null};
  function note(id,patch){
    const b=book();if(!b)return;
    b.slots[id]={...b.slots[id],...patch};
    try{set('sync',b)}catch{}   // then the next look at the cloud finds it out again
  }

  return {BOX,works,get,set,drop,all,raw,slot,put,swap,book,known,note};
})();
