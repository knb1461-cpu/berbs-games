'use strict';
// The real SF Wheelie Life on two computers with one account. Everything goes through the game's own buttons.
const {launch,sleep,suite}=require('../driver.cjs'),server=require('../server.cjs'),{up,act,ride,save}=require('../wheelie.cjs');
const {world,visit,saved,all,noMore,signIn,play,leave,soon,stored,real,js}=require('../cloud.cjs');
const ME='Test_Rider9',pass=server.word(),RIDER='sfwl.vault.testrider1',PHRASE='test only passphrase',KEY='sfwl.save.2';

const shows=(g,a)=>g.game("!![...document.querySelectorAll('[data-act]')].find(b=>b.offsetParent&&b.dataset.act==="+js(a)+")");
async function menu(g){
  await up(g);if(await shows(g,'pc:School'))await act(g,'pc:School',500);
  for(let i=0;i<8&&!await shows(g,'play');i++){await g.game("(()=>{const x=[...document.querySelectorAll('[data-act=back],[data-act=phoneHome]')].find(b=>b.offsetParent);if(x)x.click()})();1");await sleep(300)}
}
// The phone in the game shows the rider's money on its home screen, and has an app for codes.
const phone=async g=>{await menu(g);await act(g,'phone',350);return (/\$[\d,]+/.exec(await g.game('document.body.innerText'))||[''])[0]};
const redeem=async(g,code)=>{await phone(g);await act(g,'app:Codes',350);if(code){await g.game("document.querySelector('#secret').value="+js(code)+";1");await act(g,'redeem',500)}const list=await g.game('document.body.innerText');await menu(g);return list};
const sign=async(g,how)=>{await menu(g);await act(g,'app:Account',400);await g.game("document.querySelector('#loginName').value='TestRider1';document.querySelector('#loginPass').value="+js(PHRASE)+";1");await act(g,how,300);await g.gameUp("!document.querySelector('#loginPass')||!document.querySelector('#loginPass').offsetParent");await sleep(300)};

(async()=>{
  const w=await world(),{s,base}=w,[one,two]=await Promise.all([launch(),launch()]),t=suite('Cloud saves with SF Wheelie Life');
  const cloud=()=>{const x=stored(s,ME).saves.wheelie;return x?x.items:{}},far=()=>cloud()[KEY]?JSON.parse(cloud()[KEY]).profile.distance:0;
  try{
    await server.join(s,ME,{password:pass});
    const [a,b]=await Promise.all([visit(one,base),visit(two,base)]);let went=0;
    await t('a guest who only had a look at the game has nothing to bring along',async()=>{
      const g=await play(one,a,'wheelie');await ride(g,1);await sleep(2500);await leave(g);const items=await all(a,'sfwl');t.ok(items[KEY],'the game saved nothing');t.same(server.Rules.hasProgress('wheelie',items),false,'counts as progress: '+items[KEY].slice(0,300));
    });
    const said=await signIn(a,ME,pass);await t('so signing in asks about nothing',async()=>{t.same(said,'');await sleep(500);t.ok(!/Bring your progress/.test(await a.eval("document.querySelector('#ask').open?document.querySelector('#askTitle').textContent:''")),'the page asked about it')});
    await signIn(b,ME,pass);await Promise.all([noMore(a),noMore(b)]);
    await t('a money code and a ride are in the cloud when the game tab closes, byte for byte',async()=>{
      const g=await play(one,a,'wheelie');await redeem(g,'WAITTOOMUCH$');await ride(g);await leave(g);const here=(await save(a)).profile;
      t.ok(here.distance>1,'nothing was ridden');t.same(here.cash,26500,'the code');await soon(()=>far()===here.distance,3000,()=>'the cloud has '+far()+' m, this computer '+here.distance);
      t.ok(cloud()[KEY]===await saved(a,KEY),'not byte for byte');went=far();return went.toFixed(1)+' m';
    });
    await t('the second computer starts with that money, and the code does not work twice',async()=>{
      const g=await play(two,b,'wheelie');t.same(await phone(g),'$26,500');await redeem(g,'WAITTOOMUCH$');t.same(await phone(g),'$26,500','the money came twice');await menu(g);
      await ride(g);await leave(g);await soon(()=>far()>went,3000,()=>'the cloud still has '+far());went=far();return went.toFixed(1)+' m';
    });
    await t('a rider with a password, made inside the game, comes along and can sign in there',async()=>{
      const g=await play(one,a,'wheelie');await sign(g,'create');await redeem(g,'MANGO');await leave(g);
      await soon(()=>cloud()[RIDER],3000,'the rider is not in the cloud');t.ok(cloud()[RIDER]===await saved(a,RIDER),'not byte for byte');t.same(far(),went,'the guest rider changed');
      const h=await play(two,b,'wheelie');await menu(h);t.ok(await saved(b,RIDER)===cloud()[RIDER],'the rider did not arrive');await sign(h,'login');
      t.ok(/MANGO/.test(await redeem(h,'')),'it is not the same rider');t.same(await phone(h),'$1,500','the money of the wrong rider');await leave(h);
    });
    await t('no errors',async()=>{t.same([real(a),real(b)],[[],[]])});
  }finally{const bad=t.done();await Promise.all([one.close(),two.close(),w.close()]);process.exitCode=bad?1:0}
})();
