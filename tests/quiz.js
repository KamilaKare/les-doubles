'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs');
const key=()=>crypto.randomBytes(24).toString('hex');
process.env.LD_LOCAL='1';delete process.env.VERCEL;delete process.env.OPENAI_API_KEY;
process.env.ADMIN_KEY=key();
const api=require('../api/quiz'),Q=require('../lib/quiz'),db=require('../lib/db');
async function call(body,status=200){
 let v;const res={statusCode:200,setHeader(){},end(s){v=JSON.parse(s)}};
 await api({method:'POST',headers:{'content-type':'application/json'},body},res);
 assert.equal(res.statusCode,status,v.error||body.op);return v;
}
const opts={mode:'team',count:2,style:2,level:0,seconds:0,cats:Q.categories};
function surface(m){
 const el={},doc={getElementById:id=>['root','nav','players','clock','time','count'].includes(id)?el[id]??={insertAdjacentHTML(){}}:null,addEventListener(){},body:{classList:{toggle(){},remove(){}}}};
 const ui=vm.createContext({document:doc,window:{scrollTo(){}},URLSearchParams,localStorage:{getItem:()=>key(),setItem(){}},location:{search:'?r=ABCDEF&m='+m,origin:'https://example.org'},fetch:()=>new Promise(()=>{}),AbortSignal,setInterval(){},qrcode:require('../public/qr')});
 vm.runInContext(fs.readFileSync('public/quiz.js','utf8').replace('function accept(v)','globalThis.renderState=accept;function accept(v)'),ui);
 return v=>{
  ui.renderState(v);
  const html=el.root.innerHTML;
  assert(html.length>25);
  if(m==='player'){
   if(v.phase==='live'&&v.can&&!v.own)assert(html.includes('Je valide ma réponse'));
   if(v.phase==='live'&&v.can&&!v.last&&!v.duel&&!v.power&&!v.own&&!v.used.length){
    assert(html.includes('🃏 Jokers'));
    assert(html.indexOf('data-op="joker"')<html.indexOf(v.choices.length?'class="options"':'id="answer"'));
   }
   if(!v.can||v.last||v.duel||v.own)assert(!html.includes('data-op="joker"'));
   assert(!/data-op="(next|settings|lobby)"|id="setup"/.test(html));return;
  }
  if(v.phase==='lobby'){
   assert(html.includes('id="setup"')&&html.includes('name="finalCat"'));
   if(m==='tv')assert(html.includes('data-op="settings"'));
  }
  if(v.phase==='live')assert(html.includes('id="statusList"'));
  if(v.phase==='draw')assert(html.includes('Lancer le quiz →'));
  if(v.phase==='show')assert(html.includes(v.last?'Voir le podium →':v.challenge?'Lancer le défi →':'Suite →'));
  if(v.phase==='done')assert(html.includes('Rejouer'));
  if(['live','read','bet'].includes(v.phase))assert(!html.includes('data-op="next"'));
 };
}
async function voiceGuard(){
 const {voice}=require('../lib/tara'),original=global.WebSocket;
 const title='Quelle est la capitale du Cameroun ?';
 let transcript=title;
 global.WebSocket=class {
  constructor(){queueMicrotask(()=>{
   const emit=data=>this.onmessage({data:JSON.stringify(data)});
   emit({type:'response.output_audio.delta',delta:'AAAA'});
   if(transcript)emit({type:'response.output_audio_transcript.done',transcript});
   emit({type:'response.done',response:{status:'completed'}});
  })}
  close(){}
 };
 process.env.OPENAI_API_KEY='mock';
 try{
  assert.equal(await voice(title,{phase:'read'}),'AAAA');
  transcript=title+' Yaoundé !';
  await assert.rejects(voice(title,{phase:'read'}));
  transcript='';
  await assert.rejects(voice(title,{phase:'read'}));
 }finally{global.WebSocket=original;delete process.env.OPENAI_API_KEY}
}
async function run(){
 await voiceGuard();
 const game=Q.fresh();
 game.people.a={ref:'a',name:'A'};
 for(const finalCat of Q.categories){
  Q.draw(game,{...opts,mode:'solo',level:3,count:50,finalCat});
  assert.equal(Q.bank[game.deck.at(-1)].cat,finalCat);
  assert(game.deck.every(i=>Q.bank[i].level===3));
  assert.equal(new Set(game.deck).size,51);
 }
 for(let i=0;i<100;i++){
  const last=game.lastFinal;
  Q.draw(game,{...opts,mode:'solo',cats:['Musique','Monde']});
  Q.next(game);Q.next(game);Q.next(game);
  assert.equal(game.phase,'bet');
  assert.notEqual(game.lastFinal,last);
 }
 Q.draw(game,{...opts,mode:'solo',cats:['Musique'],finalCat:'Sport'});
 assert.equal(Q.bank[game.deck.at(-1)].cat,'Sport');
 assert(game.deck.slice(0,-1).every(i=>Q.bank[i].cat==='Musique'));
 assert.throws(()=>Q.draw(game,{...opts,mode:'solo',finalCat:'inconnu'}),Q.Input);
 const {pools}=require('../lib/quiz-bank.json');
 for(const item of Q.bank.filter(x=>!x.type)){
  assert(pools[item.pool].includes(item.a[0]));
  assert(new Set(pools[item.pool]).size>=4);
 }
 const views=['host','tv','player'].map(surface);
 const check=v=>{views[0](v);views[1](v);views[2]({...v,categories:undefined});return v};
 await call({op:'create',password:'wrong'},400);
 const auth=await call({op:'create',password:process.env.ADMIN_KEY}),{room}=auth;
 const ids=Array.from({length:7},key);
 let step;
 const h=async(op,extra={},status=200)=>{
  const v=await call({...auth,op,step,...extra},status);
  if(v.phase){step=v.step;check(v)}return v;
 };
 const p=(player,op,extra={},status=200)=>call({room,player,step,op,...extra},status);
 await h('state');
 views[2](await p(ids[0],'state'));
 await Promise.all(ids.map((id,i)=>p(id,'join',{name:'Pilote '+i,icon:i})));
 await p(ids[0],'draw',opts,400);
 await h('draw',{...opts,mode:'test'},400);
 const first=await h('draw',opts);assert.deepEqual(first.sides.map(x=>x.members.length),[4,3]);
 let prev=[];
 for(let i=0;i<3;i++){
  const r=await h('next');assert(!r.answer);
  if(i===2){assert.equal(r.phase,'bet');assert(!r.title);
   for(const id of ids)if((await p(id,'state')).can)await p(id,'bet',{amount:10});
   await h('closeBet');
  }
  await h('go');
  const g=(await db('read',{k:'Q:'+room,who:''})).g;
  const value=Q.bank[g.cur.id].a[0],caps=[];
  for(const id of ids){
    const v=await p(id,'state');views[2](v);assert(!v.answer&&!v.results);
    if(v.can){
     caps.push(id);assert(!prev.includes(id));
     if(!i)await p(id,'joker',{name:'double'});
     await p(id,'answer',{value});
    }
    await p(id,'draft',{value,seq:1},400);
    await p(id,'answer',{value},400);
  }
  prev=caps;assert.equal(caps.length,2);
  const a=await h('grade');assert(a.results.every(x=>x.ok));
  await h('grade',{},400);
  const b=await h('correct',{id:0});assert(!b.results[0].ok);
  assert.deepEqual((await h('correct',{id:0})).sides,a.sides);
 }
 assert.equal((await h('next')).phase,'done');await h('lobby');
 await h('draw',{...opts,mode:'solo'});await h('next');await h('go');
 const v=await p(ids[0],'state');
 await p(ids[0],'joker',{name:'duel',target:v.mine===0?1:0});
 const real=Date.now;Date.now=()=>v.end+100;
 await p(ids[0],'answer',{value:'test'},400);await h('grade');
 assert.equal((await h('next')).active.length,2);Date.now=real;
 await h('lobby');
 const roster=(await h('state')).players;
 for(const x of roster.slice(2))await h('remove',{ref:x.ref});
 await h('draw',opts,400);
 const test=await h('draw',{...opts,mode:'test'});
 assert.equal(test.mode,'team');
 assert.deepEqual(test.sides.map(x=>x.members.length),[1,1]);
 assert.equal(new Set(test.sides.map(x=>x.name)).size,2);
 const pair=[];
 for(const id of ids)if(!(await p(id,'state')).join)pair.push(id);
 for(let i=0;i<3;i++){
  const question=await h('next');
  if(i===2){
   assert.equal(question.phase,'bet');
   for(const id of pair)await p(id,'bet',{amount:10});
   await h('closeBet');
  }
  const current=(await db('read',{k:'Q:'+room,who:''})).g;
  assert.equal(Q.reading(current),Q.bank[current.cur.id].q);
  await h('grade',{},400);
  const live=await h('go');assert.equal(live.active.length,2);
  const ref=(await db('read',{k:'Q:'+room,who:''})).g.cur.id;
  for(const id of pair){
   const state=await p(id,'state');views[2](state);assert(state.can);
   await p(id,'answer',{value:Q.bank[ref].a[0]});
   if(id===pair[0]){
    await h('grade',{},400);
    await h('audio',{},400);
    assert.equal((await h('state')).answer,undefined);
   }
  }
  const result=await h('grade');assert.equal(result.received,2);
  if(i===2)assert(result.results.every(x=>x.delta===10));
 }
 assert.equal((await h('next')).phase,'done');
 assert.equal((await h('lobby')).mode,'team');
 await h('draw',opts,400);
 // Un QCM et une saisie libre, avec une validation explicite et une automatique.
 await h('draw',{...opts,mode:'test',cats:['Musique'],level:3});
 for(let i=0;i<2;i++){
  const r=await h('next');assert.equal(r.type,i?'open':'qcm');
  const current=(await db('read',{k:'Q:'+room,who:''})).g;
  const correct=Q.bank[current.cur.id].a[0];
  const wrong=i?'autre':r.choices.find(x=>x!==correct);
  const started=await h('go');
  const [a,b]=pair;
  const first=await p(a,'draft',{value:wrong,seq:1});
  assert.equal(first.received,0);assert.equal(first.draft.value,wrong);
  await p(a,'draft',{value:'',seq:2});
  assert.equal((await p(a,'state')).draft.value,'');
  await p(a,'draft',{value:correct,seq:4});
  await p(a,'draft',{value:wrong,seq:3},400);
  assert.equal((await p(a,'state')).draft.value,correct);
  assert.equal((await p(b,'state')).draft,undefined);
  assert.equal((await h('state')).draft,undefined);
  await p(b,'draft',{value:wrong,seq:1});
  if(!i)await p(b,'joker',{name:'half'});
  await p(b,'answer',{value:correct});
  await p(b,'draft',{value:wrong,seq:2},400);
  const status=await h('state');
  assert.equal(status.received,1);assert.equal(status.confirmed.length,1);
  assert(!status.own&&!status.results&&!status.answer);
  await h('grade',{},400);
  Date.now=()=>started.end+5;
  await p(a,'draft',{value:wrong,seq:5},400);
  const graded=await h('grade');Date.now=real;
  assert.equal(graded.received,2);
  assert(graded.results.every(x=>x.ok&&x.answer===correct));
  assert.equal(graded.results.find(x=>x.id===first.mine).delta,200);
  assert(graded.results.find(x=>x.id!==first.mine).delta>200);
 }
 // Un choix supprimé par le 50/50 ne doit jamais être retenu à zéro.
 const g0=Q.fresh();
 g0.people.a={name:'A',ref:'a'};
 Q.draw(g0,{...opts,mode:'solo',cats:['Musique'],level:3});Q.next(g0);
 const c=g0.cur;g0.phase='live';c.start=Date.now();c.end=c.start+15000;
 const incorrect=c.choices.find(x=>x!==Q.bank[c.id].a[0]);
 c.choices=[Q.bank[c.id].a[0],incorrect,'autre'];
 Q.input(g0,g0.people.a,{op:'draft',seq:1,value:incorrect});
 Q.input(g0,g0.people.a,{op:'joker',name:'half'});
 assert.equal(c.drafts[0].value,'');
 Date.now=()=>c.end+1;Q.finalizeDrafts(g0);Date.now=real;
 assert(!c.responses[0]);
 for(let n=6;n<=50;n++){
  const g=Q.fresh();
  for(let i=0;i<n;i++)g.people[i]={ref:String(i)};
  Q.draw(g,{...opts,count:50});
  assert.equal(new Set(g.deck).size,51);
  assert(g.sides.every(x=>[3,4].includes(x.members.length)));
 }
 console.log('Quiz OK · 1 contre 1 et retour au format normal, 7 joueurs, régie, TV, équipes, finale, corrections, solo, défi, chrono');
}
run().catch(e=>{console.error(e);process.exitCode=1});
