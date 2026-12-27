'use strict';
const {launch,sleep,suite,BASE}=require('../driver.cjs'),{up,act,ride,save}=require('../wheelie.cjs');
const forget=p=>p.eval("localStorage.removeItem('sfwl.save.2');1");
(async()=>{const b=await launch(),t=suite('Wheelie saves, guest');try{
  const home=await b.open(BASE+'?s=1',[1366,768]);await home.until("!document.querySelector('#boot')");
  const one=await b.open(BASE+'#wheelie-life',[1366,768]);let two,far;
  await t('ride, then "Play here instead": the last moment is saved and loaded',async()=>{
    await ride(one);
    two=await b.open(BASE+'?2#wheelie-life',[1366,768]);await two.until("!document.querySelector('#hold').hidden");
    await forget(two);t.same(await save(two),null,'save was wiped for the test');
    await two.click('#holdYes');await up(two);
    const s=await save(two);t.ok(s&&s.profile.distance>1&&s.profile.place&&s.profile.place[0]>0.5,'got '+JSON.stringify(s&&[s.profile.distance,s.profile.place]));
    far=s.profile.distance;return 'rode '+far.toFixed(1)+' m';
  });
  await t('the old tab cannot write over the new one, even when it is closed',async()=>{
    await ride(two);await two.eval("document.querySelector('#goHome').blur();1");const before=(await two.eval("localStorage.getItem('sfwl.save.2')"));
    await one.close();await sleep(500);const now=await save(two);t.ok(now.profile.distance>=JSON.parse(before).profile.distance);
  });
  await t('Home button saves',async()=>{
    await forget(two);await two.click('#goHome');await two.until("!document.querySelector('#launcher').hidden&&!document.querySelector('iframe')");
    const s=await save(two);t.ok(s&&s.profile.distance>far,'distance '+(s&&s.profile.distance));far=s.profile.distance;return far.toFixed(1)+' m in total';
  });
  await t('closing the tab with X saves',async()=>{
    await two.go(BASE+'?3#wheelie-life');await ride(two);await forget(home);await two.close();await sleep(700);
    const s=await save(home);t.ok(s&&s.profile.distance>far,'distance '+(s&&s.profile.distance));
  });
  await t('no errors',async()=>t.same([...home.problems,...one.problems,...two.problems],[]));
}finally{const bad=t.done();await b.close();process.exitCode=bad?1:0}})();
