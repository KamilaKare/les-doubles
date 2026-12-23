'use strict';
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const key=()=>randomBytes(24).toString('hex');
process.env.ADMIN_KEY=key();
process.env.LD_LOCAL='1';
delete process.env.VERCEL;
process.env.OPENAI_API_KEY='mock';
const api=require('../api/game');
let calls=0,dialogues=[];
global.fetch=async(url,o)=>{
  if(url.endsWith('moderations'))return {ok:true,json:async()=>({results:[{flagged:false}]})};
  calls++;
  const ctx=JSON.parse(JSON.parse(o.body).messages[1].content);dialogues.push(ctx);
  await new Promise(resolve=>setTimeout(resolve,35));
  return {ok:true,json:async()=>({choices:[{message:{content:'Quelqu’un a pensé au retour ?'}}]})};
};
async function call(body,expect=200){
  let out;const res={statusCode:200,setHeader(){},end(s){out=JSON.parse(s)}};
  await api({method:'POST',headers:{'content-type':'application/json'},body},res);
  assert.equal(res.statusCode,expect,JSON.stringify(out.error));return out;
}
async function run(){
 const password=process.env.ADMIN_KEY;
 await call({op:'create',password:'incorrect'},400);
 const {room,host}=await call({op:'create',password});
 const admin=(op,x={})=>call({room,host,op,round:0,...x});
 const ids=Array.from({length:9},key);
 const person=(i,op,x={},status)=>call({room,player:ids[i],op,round:0,...x},status);
 const a={role:2,tactic:3,style:1,bad:6,cash:0,fault:2,topic:'cuisine',phrase:'Dis donc',story:'',avoid:''};
 await Promise.all(ids.map((_,i)=>person(i,'join',{name:'Ami'+i,icon:i})));
 await person(0,'start',{},400);
 for(let i=0;i<ids.length;i++){
   await person(i,'profile',{a:{...a,story:'privé'+i}});
   await person(i,'ready');
 }
 const view=await admin('state');
 assert.equal(view.roster.length,9);assert(!JSON.stringify(view).includes('privé'));
 const ref=(await person(0,'state')).own.ref;
 await person(1,'offer',{ref,text:'aime le cacao'});
 const s=await person(0,'state');
 assert.equal(s.own.accepted.length,0);
 assert(!JSON.stringify(await person(2,'state')).includes('cacao'));
 await person(0,'accept',{key:s.own.offers[0].key});
 assert.equal((await person(0,'state')).own.accepted.length,1);
 const spec={secret:false,scene:'Bali',max:9,speed:2};
 await admin('start',spec);
 await Promise.all(Array.from({length:8},()=>admin('tick')));
 assert.equal(calls,1);assert.equal((await admin('state')).turn,1);
 await admin('pause',{round:1});
 assert.equal((await admin('tick')).turn,1);
 await admin('resume',{round:1});
 await admin('tick');assert.equal(dialogues[1].messages.length,1);
 await admin('end',{round:1});
 const anon=await admin('start',{...spec,secret:true,round:1});
 assert.equal(anon.key,undefined);
 await person(0,'joker',{round:2,text:'Mon nom'},400);
 await admin('tick');const snap=await person(1,'state');
 assert(!snap.chat[0].author.includes('Ami'));assert.equal(snap.chat[0].by,undefined);
 await admin('end',{round:2});
 const ballot={round:2,answers:view.roster.map(x=>x.ref)};
 await person(1,'vote',ballot);await person(1,'vote',ballot,400);
 const end=await admin('results',{round:2});assert.equal(end.key.length,9);
 assert(end.rank[0].points<=800);
 await admin('delete',{confirm:room});
 await person(1,'state',{},400);
 console.log('OK · neuf joueurs, rôles, confidentialité, suggestions, concurrence, pause, incognito, votes et suppression. IA simulée.');
}
run().catch(e=>{console.error(e);process.exitCode=1});
