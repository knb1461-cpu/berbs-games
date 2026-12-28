// The site's own characters as pictures for a canvas. Used by table tennis and by the mini games.
// People.get(id) gives {image,x,y,w,h,glow,tall}, or nothing while the picture is still on its way: just ask again in the next frame.
const People=(()=>{
  const TAU=Math.PI*2;
  // A pig of our own, in the same thick lines as Berb. 100 by 100.
  function drawPig(c){
    c.lineWidth=4;c.strokeStyle='#2b0b22';c.lineJoin='round';
    const shape=(f,d)=>{const p=new Path2D(d);c.fillStyle=f;c.fill(p);c.stroke(p)};
    shape('#f07ba6','M22 30Q12 8 20 6Q36 8 42 22ZM78 30Q88 8 80 6Q64 8 58 22Z');
    shape('#ff9fc0','M50 14C80 14 92 36 92 60C92 86 74 96 50 96C26 96 8 86 8 60C8 36 20 14 50 14Z');
    c.fillStyle='#ffc3d6';c.beginPath();c.ellipse(50,78,26,14,0,0,TAU);c.fill();
    shape('#5df7ee','M11 34Q50 20 89 34L91 45Q50 31 9 45Z');
    shape('#ff7ba8','M50 47C64 47 70 54 70 61C70 69 62 74 50 74C38 74 30 69 30 61C30 54 36 47 50 47Z');
    c.fillStyle='#2b0b22';for(const x of [43,57]){c.beginPath();c.ellipse(x,61,3.4,5,0,0,TAU);c.fill()}
    for(const x of [30,70]){c.beginPath();c.ellipse(x,47,3.6,5,0,0,TAU);c.fill()}
    c.lineWidth=3.4;c.beginPath();c.moveTo(22,38);c.lineTo(36,42);c.moveTo(78,38);c.lineTo(64,42);c.stroke();
  }

  const pictures={};
  // Loads a character once. Gives back {image, x, y, w, h, glow} or nothing while it is still on its way.
  function get(id){
    if(pictures[id])return pictures[id].ready?pictures[id]:null;
    const p=pictures[id]={ready:false,glow:id==='star',tall:{duck:.62,love:.74,rage:.76,pig:.66,star:.98,shush:.6}[id]||.62};
    const done=(image,x,y,w,h)=>Object.assign(p,{ready:true,image,x,y,w,h});
    if(id==='pig'){const cv=document.createElement('canvas');cv.width=cv.height=300;const c=cv.getContext('2d');c.scale(3,3);drawPig(c);done(cv,0,0,300,300);return p}
    const image=new Image();
    image.onload=()=>{const w=image.naturalWidth||228,h=image.naturalHeight||228;id==='love'?done(image,0,0,w/2,h):id==='rage'?done(image,w/2,0,w/2,h):done(image,0,0,w,h)};
    if(id==='duck'){const svg=duckNode();svg.setAttribute('xmlns',ns);svg.setAttribute('width','304');svg.setAttribute('height','304');image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))}
    else{const src=artURL[id==='star'?'eye-star':id==='shush'?'shush':'stickers'];if(!src){delete pictures[id];return null}image.src=src}
    return null;
  }

  // A photo that is part of the page, such as the pig of Pig Panic.
  const photos={};
  function photo(name){
    if(!photos[name]&&artURL[name]){photos[name]=new Image();photos[name].src=artURL[name]}
    const i=photos[name];return i&&i.complete&&i.naturalWidth?i:null;
  }
  return {get,photo,drawPig};
})();
