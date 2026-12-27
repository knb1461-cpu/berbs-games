'use strict';
// Puts the whole site back together into one index.html.
//   node tools/build.cjs            writes index.html
//   node tools/build.cjs --check    only says whether index.html matches the sources
// Needs nothing but Node 18 or newer. No packages, no network.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const root=path.join(__dirname,'..');
const file=(...p)=>path.join(root,...p);
const text=(...p)=>fs.readFileSync(file(...p),'utf8').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
const base64=(...p)=>fs.readFileSync(file(...p)).toString('base64');
const sha=buf=>crypto.createHash('sha256').update(buf).digest('hex');

const STYLES=['src/styles/tokens.css','src/styles/base.css','games/mini/frame.css','games/mini/arcade.css','src/styles/shell.css','src/styles/cards.css','src/styles/pages.css','src/styles/boot.css'];
const SCRIPTS=['logic','core','catalog','cards','tabs','play','games/mini/arcade.js','look','news','shell','saves','pages-games','pages-info','main','boot'];
const POSTERS=['lander','blitz','memory','patrol','four','stack','chess','snake','dash','pig'];
// Photos and painted art, added after the script so the menu can show before they arrive.
const ART=[['sky','sky.webp'],['pig','pig.webp'],['stickers','stickers.webp'],['eye-star','eye-star.jpg'],['grapes','grapes.jpg'],['shush','shush.webp']];
const MIME={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
// Never edited, only packed. The page keeps them exactly as they are.
const PAYLOADS=[['wheelieData','games/sf-wheelie-life/game.html'],['driftData','games/drift-rng/game.html']];

const stop=message=>{throw new Error(message)};
const json=(...p)=>{try{return JSON.parse(text(...p))}catch(e){stop(p.join('/')+' is not valid JSON: '+e.message)}};
// JSON inside a script tag must not contain a "<" that could end the tag.
const inline=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const tight=svg=>svg.replace(/<!--[\s\S]*?-->/g,'').replace(/>\s+</g,'><').trim();
// A plain replacement: no special meaning for $ signs, and a missing or doubled marker is an error.
function put(page,marker,value){
  const n=page.split(marker).length-1;
  if(n<1)stop('Marker '+marker+' is missing');
  return page.split(marker).join(value);
}

function checkGames(data){
  const STATUS=['playable','beta','soon','maintenance','break'],ids=new Set(),routes=new Set();
  const cats=new Set(data.categories.map(c=>c.id));
  for(const g of data.games){
    const at='games.json, '+(g.id||g.title||'a game')+': ';
    if(!/^[a-z][a-z0-9-]*$/.test(g.id||''))stop(at+'bad id');
    if(ids.has(g.id))stop(at+'id used twice');ids.add(g.id);
    if(!g.title||!g.blurb||!g.cover||!g.accent)stop(at+'title, blurb, cover and accent are all needed');
    if(!STATUS.includes(g.status))stop(at+'unknown status '+g.status);
    if(!['main','mini','lab'].includes(g.shelf))stop(at+'unknown shelf '+g.shelf);
    for(const c of g.categories||[])if(!cats.has(c))stop(at+'unknown category '+c);
    if(g.launch){
      if(!/^[a-z][a-z0-9-]*$/.test(g.launch.route||''))stop(at+'bad route');
      if(routes.has(g.launch.route))stop(at+'route used twice');routes.add(g.launch.route);
      if(!g.version||!g.build)stop(at+'a game you can start needs a version and a build number');
      for(const k of ['released','updated'])if(!/^\d{4}-\d{2}-\d{2}$/.test(g[k]||''))stop(at+k+' must look like 2026-12-27');
      if(g.launch.type==='frame'&&!PAYLOADS.some(p=>p[0]===g.launch.payload))stop(at+'unknown payload');
    }else if(['playable','beta','break'].includes(g.status))stop(at+'says it can be played but has nothing to start');
  }
}

function build(){
  const games=json('src/data/games.json'),updates=json('src/data/updates.json'),content=json('content/announcements.json');
  checkGames(games);

  const css=put(STYLES.map(f=>text(f)).join('\n'),'%%FONT%%','data:font/ttf;base64,'+base64('src/art/berb-pixel.ttf'));

  // The drift cover uses named gradients. They move to one shared place, because the cover is drawn several times.
  let shared='';
  const withoutDefs=svg=>svg.replace(/<defs>([\s\S]*?)<\/defs>/,(all,inside)=>{shared+=inside;return ''});
  const drawings={
    duck:tight(text('src/art/duck.svg')),crown:tight(text('src/art/crown.svg')),horns:tight(text('src/art/horns.svg')),
    sky:tight(withoutDefs(text('src/art/sakura-sky.svg'))),car:tight(withoutDefs(text('src/art/drift-car.svg'))),
    posters:Object.fromEntries(POSTERS.map(p=>[p,tight(text('games/mini/posters/'+p+'.svg'))]))
  };
  const icons=tight(text('src/art/icons.svg'))+tight(text('src/art/icons-launcher.svg'))+'<svg class="defs" aria-hidden="true"><defs>'+tight(shared)+'</defs></svg>';

  let js=SCRIPTS.map(f=>{const p=f.includes('/')?f:'src/js/'+f+'.js';return '// ======== '+p+'\n'+text(p).trimEnd()}).join('\n\n');
  js=put(js,'%%DRAWINGS%%',inline(drawings));
  js=put(js,'%%GAMES%%',inline(games));
  js=put(js,'%%UPDATES%%',inline(updates));
  js=put(js,'%%CONTENT%%',inline(content));
  if(/<\/script|<!--/i.test(js))stop('The scripts contain text that would end the script tag early');
  try{new Function(js)}catch(e){stop('The scripts do not parse: '+e.message)}

  const art=ART.map(([name,f])=>'<script type="text/plain" id="art-'+name+'" data-mime="'+MIME[path.extname(f)]+'">'+base64('src/art/'+f)+'</script><script>window.berbArt&&berbArt("'+name+'")</script>').join('\n');
  const payloads=PAYLOADS.map(([id,f])=>'<script id="'+id+'" type="application/octet-stream">'+base64(f)+'</script>').join('\n');

  let page=text('src/index.template.html');
  page=put(page,'%%FAVICON%%','data:image/svg+xml;base64,'+base64('src/art/favicon.svg'));
  page=put(page,'%%CSS%%',css.trimEnd());
  page=put(page,'%%ICONS%%',icons);
  page=put(page,'%%DUCK%%',drawings.duck);
  page=put(page,'%%ARROW%%',tight(text('src/art/arrow.svg')));
  page=put(page,'%%JS%%',js);
  page=put(page,'%%ART%%',art);
  page=put(page,'%%PAYLOADS%%',payloads);
  const left=page.match(/%%[A-Z]+%%/);
  if(left)stop('Marker '+left[0]+' was not filled in');
  return page;
}

module.exports={build,sha,PAYLOADS,root};
if(require.main===module){
  try{
    const page=build(),target=file('index.html');
    if(process.argv.includes('--check')){
      const same=fs.existsSync(target)&&fs.readFileSync(target,'utf8')===page;
      console.log(same?'index.html matches the sources.':'index.html is out of date. Run: node tools/build.cjs');
      process.exitCode=same?0:1;
    }else{
      fs.writeFileSync(target,page);
      console.log('index.html written, '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MB');
      for(const [id,f] of PAYLOADS)console.log('  '+id+' '+sha(fs.readFileSync(file(f))).slice(0,16)+'  '+f);
    }
  }catch(e){console.error('Build stopped. '+e.message);process.exitCode=1}
}
