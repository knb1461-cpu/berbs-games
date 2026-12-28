// What everybody may read (announcements, game status, changelog, settings) and what everybody may send (feedback).

const NEWS_COLUMNS='id,type,icon,title,message,link_label,link_to,publish_at,expires_at,dismissible,draft,created_at,updated_at';
// The same shape as content/announcements.json, so the website treats both the same way.
const newsCard=r=>({id:r.id,type:r.type,icon:r.icon||undefined,title:r.title||undefined,message:r.message,publishAt:r.publish_at,expiresAt:r.expires_at,dismissible:r.dismissible,
  link:r.link_to&&r.link_label?{label:r.link_label,to:r.link_to}:undefined});
const UPDATE_COLUMNS='id,game,title,version,build,day,body';
const PARTS=['added','changed','fixed','known'];
const updateCard=r=>{
  const body=readItems(r.body);
  return {id:r.id,game:r.game,title:r.title,version:r.version,build:r.build,date:r.day,...Object.fromEntries(PARTS.map(k=>[k,Array.isArray(body[k])?body[k].filter(t=>typeof t==='string'):[]]))};
};
const gameCard=r=>({game:r.game,status:r.status||'',access:r.access,note:r.note});

let page=null;   // everybody asks for the same thing, so the answer is kept for a few seconds
actions.content=async()=>{
  const now=clock();
  if(page&&now>=page.at&&now-page.at<(options.keepPage??10000))return page.value;
  const [news,games,updates,site]=await Promise.all([db.rows('announcements',{draft:false},NEWS_COLUMNS,'order=created_at.desc&limit=200'),
    db.rows('game_settings',{},'game,status,access,note'),db.rows('game_updates',{},UPDATE_COLUMNS,'order=day.desc&limit=200'),settings()]);
  const {ownNews,...open}=site;
  const value={
    // null means: the dashboard was never used for announcements, so the website keeps using its own file.
    // What is scheduled for later stays here until its time has come.
    announcements:ownNews?news.map(newsCard).filter(n=>Logic.newsState(n,now)!=='scheduled'):null,
    games:games.map(gameCard),updates:updates.map(updateCard),settings:open,now:iso(now)
  };
  page={at:now,value};
  return value;
};

actions.feedback=async(input,request)=>{
  const site=await settings(),me=input.token?await player(input):null;
  if(site.feedback==='off')refuse('closed','The feedback box is closed right now.');
  if(site.feedback==='accounts'&&!me)refuse('accounts','Sign in to send feedback.');
  // The website makes up the ticket, so a message that arrives twice is stored once.
  const ticket=typeof input.ticket==='string'&&/^[\w-]{16,60}$/.test(input.ticket)?input.ticket:hex(bytes(12));
  if(await db.one('feedback',{ticket},'id'))return {};
  const message=tidy(input.message,2000),full='That is plenty for one day. Thank you! Send more tomorrow.';
  if(message.length<5)refuse('message','Write a little more, so it can be understood.');
  if(!Rules.FEEDBACK.includes(input.kind))refuse('kind','Pick what this is about.');
  if(me)await limit('feedback',me.id,15,86400,full);
  else{
    await limit('feedback',await visitor(request),20,86400,full);
    await limit('feedback','guests',150,86400,'The box is full for today. Please try again tomorrow.');
  }
  await db.addNew('feedback',[{ticket,player:me?me.id:null,kind:input.kind,game:line(input.game,31).replace(/[^a-z0-9-]/g,''),message,build:line(input.build,60),browser:line(input.browser,120)}],'ticket','id');
  return {};
};
