'use strict';
const assert=require('node:assert/strict');
const {generate}=require('../lib/actors');
const {shortLine}=require('../lib/budget');
const a={role:1,fault:2,tactic:2,cash:0,style:1,phrase:'Bravo',topic:'sport',story:'',bad:5,avoid:''};
const g={active:['p'],people:{p:{a,name:'Lou',accepted:[]}},scene:'Bali',events:[],turn:0,max:60,chat:[]};
let captured;
process.env.OPENAI_API_KEY='mock';
global.fetch=async (url,opt)=>{
  if(url.endsWith('/moderations'))return {ok:true,json:async()=>({results:[{flagged:false}]})};
  captured=JSON.parse(opt.body);
  return {ok:true,json:async()=>({choices:[{message:{content:'mot '.repeat(60)}}]})};
};
async function run(){
 for (const n of [10,100,1000]){
   g.chat=Array.from({length:n},(_,i)=>({by:'p',text:'message '+i}));
   const out=await generate(g,'p',true);
   assert.equal(captured.max_completion_tokens,120);
   const payload=JSON.parse(captured.messages[1].content);
   assert.equal(payload.messages.length,10);
   assert.equal(payload.messages[0][1],'message '+(n-10));
   assert.equal(out.text.split(' ').length,32);
 }
 g.chat.forEach((m,i)=>m.text='🎅'.repeat(120)+i);
 await generate(g,'p',true);
 const json=captured.messages[1].content;
 assert(Buffer.byteLength(json)<=6000);
 assert(JSON.parse(json).messages.at(-1)[1].endsWith('999'));
 for(const text of ['a'.repeat(300),'🎄'.repeat(200),'cadeau '.repeat(100)]){
   const out=shortLine(text);assert(out.length<=250&&out.isWellFormed()&&out.split(' ').length<=32);
 }
 console.log('OK · historique glissant jusqu’à 1 000 messages, UTF-8 et limites de sortie');
}
run().catch(e=>{console.error(e);process.exitCode=1});
