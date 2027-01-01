// Big things are loaded when they are needed: the other six rooms and the cast of China Mode. In the finished game they are
// normal script files next to the page, so it also works from a folder on the disk.
const have=new Map();
export function part(name,turn=0){
  if(have.has(name))return have.get(name);const P=globalThis.POOL24Z,p=P&&P.load?P.load(name,turn):import('./'+name+'.js');have.set(name,p);p.catch(()=>have.delete(name));return p;
}
export const ready=name=>have.has(name);
export const sleeping=ms=>new Promise(r=>setTimeout(r,ms));
// Numbers packed as text
export function bytes(text){if(!text)return null;const s=atob(text),o=new Uint8Array(s.length);for(let i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o}
