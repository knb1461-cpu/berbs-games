/* Runs before the first paint: the dashboard uses the theme that is set on the website. */
(function(){
  var root=document.documentElement,get=function(k){try{return JSON.parse(localStorage.getItem('berbs.games.setting.'+k))}catch(e){return null}};
  var theme=get('theme');if(theme==='light'||theme==='classic')root.dataset.theme=theme;
  if(get('motion')==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches)root.dataset.motion='off';
})();
