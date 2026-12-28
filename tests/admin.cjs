'use strict';
// Helpers for the dashboard tests: the real admin page, with the real server function behind it.
// The "USB drive" is a throwaway folder on this computer. Every name, PIN, key and code is made up for one run.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const server=require('./server.cjs'),{world,fill,askOpen,js}=require('./cloud.cjs');
const {word}=server;

async function office(options={}){
  const w=await world({setupCode:word()+word(),...options}),usb=fs.mkdtempSync(path.join(os.tmpdir(),'berb-usb-'));
  return {...w,usb,file:name=>path.join(usb,name),close:async()=>{await w.close();fs.rmSync(usb,{recursive:true,force:true})}};
}
// An admin who exists already, with the key file on the drive.
async function owner(o,username='TheBoss'){
  const me=await server.makeAdmin(o.s,username);me.keyFile=o.file(username+'-key.json');fs.writeFileSync(me.keyFile,me.key.file);return me;
}
const page=(b,o,hash='',size=[1366,768])=>b.open(o.base+'admin.html'+hash,size);
const wrong=p=>p.eval("(document.querySelector('#view .wrong[role=alert]:not([hidden])')||{textContent:''}).textContent");
const title=p=>p.eval("(document.querySelector('#view h1')||{textContent:''}).textContent");
const onScreen=(p,text,ms=9000)=>p.until('(document.querySelector("#view h1")||{textContent:""}).textContent==='+js(text),ms);
// Presses the button of a form and waits until the page has made up its mind.
async function send(p,form,button='[type=submit]'){
  await p.eval('window.formWas=document.querySelector('+js(form)+');1');await p.click(form+' '+button);
  await p.until('(()=>{const f=document.querySelector('+js(form)+');return !f||f!==formWas||!f.querySelector(".wrong[role=alert]").hidden&&!f.querySelector("[type=submit]").disabled||document.querySelector("#ask").open})()',20000);
}
async function signIn(p,username,password){await onScreen(p,'Sign in');await fill(p,'#door',{username,password});await send(p,'#door');return wrong(p)}
const key=async(p,file)=>{await p.eval("document.querySelector('#drop').className='drop';1");await p.files('#keyFile',[file]);await p.until("/is-(good|bad)/.test(document.querySelector('#drop').className)");return p.eval("document.querySelector('#drop').classList.contains('is-good')")};
// Dropped with the mouse, like a file from a window next to the browser.
async function drop(p,sel,files){
  const {x,y}=await p.spot(sel),data={items:[],files,dragOperationsMask:1};
  for(const type of ['dragEnter','dragOver','drop'])await p.send('Input.dispatchDragEvent',{type,x,y,data});
}
async function openDesk(p,me){
  const bad=await signIn(p,me.username,me.password);if(bad)throw Error('signing in: '+bad);
  await onScreen(p,'Open the dashboard');await fill(p,'#door',{pin:me.pin});if(!await key(p,me.keyFile))throw Error('the key file was refused');
  await send(p,'#door');await p.until("!!document.querySelector('.desk')",12000);
}
async function tab(p,id){await p.click('#menu a[href="#/'+id+'"]');await p.until("document.querySelector('#menu [aria-current=page]').getAttribute('href')==='#/"+id+"'")}
const row=id=>'[data-row="'+id+'"]';
// Fills in a box that asks something, and presses its yes button.
async function answer(p,heading,values={}){await askOpen(p,heading);await fill(p,'#askForm',values);await p.click('#askYes')}
const saysNo=async p=>{await p.until("!document.querySelector('#askWrong').hidden",15000);return p.eval("document.querySelector('#askWrong').textContent")};

module.exports={office,owner,page,wrong,title,onScreen,send,signIn,key,drop,openDesk,tab,row,answer,saysNo};
