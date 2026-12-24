'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs');
const key=()=>crypto.randomBytes(24).toString('hex');
process.env.LD_LOCAL='1';delete process.env.VERCEL;
process.env.ADMIN_KEY=key();process.env.OPENAI_API_KEY='mock';delete process.env.MAX_AI_TURNS;
const api=require('../api/game');
let time=Date.now(),fail=false,noShare=false,bad=false,contexts=[],pending=0,peak=0;
Date.now=()=>time;
global.fetch=async(url,opt)=>{
  if(url.endsWith('moderations'))return {ok:true,json:async()=>({results:[{flagged:false}]})};
  if(fail)throw Error();
  const x=JSON.parse(JSON.parse(opt.body).messages[1].content);contexts.push(x);
  assert(!x.page||x.page[0]!==x.commande);
  peak=Math.max(peak,++pending);
  await new Promise(resolve=>setTimeout(resolve,4));pending--;
  const board=Object.fromEntries(x.tableau.map(t=>t.split(' ')));
  const ordre=bad?1:x.manoeuvre?+board[x.manoeuvre.source]+x.manoeuvre.variation:x.commande&&!x.tableau.join('').includes('？')?+board[x.commande]:0;
  return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({ordre,partager:!noShare,radio:'J’attends le signal !'})}}]})};
};
async function call(body,status=200){
  let r;const res={statusCode:200,setHeader(){},end(s){r=JSON.parse(s)}};
  await api({method:'POST',headers:{'content-type':'application/json'},body},res);
  assert.equal(res.statusCode,status,JSON.stringify(r.error));return r;
}
const el={};
const ui=vm.createContext({document:{querySelector:s=>el[s]??={},getElementById:s=>el['#'+s]},URLSearchParams,localStorage:{getItem:()=>''},location:{search:''}});
for(const file of ['flight','app'])vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ui);
async function test(n){
 const {room,host}=await call({op:'create',password:process.env.ADMIN_KEY});
 let round=0;
 const ids=Array.from({length:n},key);
 const h=(op,status=200)=>call({op,round,room,host,flight:true},status);
 const p=(i,op,extra={},status=200)=>call({op,round,room,player:ids[i],...extra},status);
 for(let i=0;i<n;i++){
   await p(i,'join',{name:'Pilote '+i,icon:i%12});
   await p(i,'profile',{a:{role:0,fault:0,tactic:1,bad:2,cash:0,style:0,phrase:'Salut',topic:'sport',story:'',avoid:''}});
   await p(i,'ready');
 }
 if(n===2){await h('start',400);return}
 const next=async()=>{
   let current=await h('state');
   if(current.phase==='pause'){time+=12000;return h('tick')}
   const t=current.turn;
   for(let j=0;j<2*n+3;j++){
     time+=6000; current=await h('tick');
     if(current.phase==='break'||(current.turn>t&&!current.flight.finishing))return current;
   }
   throw Error('Aucun tour résolu');
 };
 assert(ui.consoleView(await h('state')).includes('Lancer le décollage'));
 let s=await h('start');round++;
 assert.equal(s.cap,1000);
 assert.equal(s.flight.team.length,n);
 assert.equal(new Set(s.flight.team.map(x=>x.job)).size,n);
 assert.equal(s.flight.stage,0);assert(!JSON.stringify(s).includes('"table"'));
 await p(0,'tick',{},400);await p(0,'joker',{text:'x'},400);
 await p(0,'hint',{text:'privé'});assert(!JSON.stringify(await p(1,'state')).includes('privé'));
 if(n===3){
   await p(0,'sos');await p(1,'sos',{},400);
   await p(1,'boost');await p(1,'boost',{},400);assert((await p(2,'boost')).flight.boost);
   noShare=true;
   for(let i=0;i<20;i++)s=await next();
   assert.equal(s.phase,'break');assert.equal(s.flight.stage,0);noShare=false;
   s=await h('retry');round++;assert.equal(s.flight.attempt,2);
   bad=true;await next();bad=false;assert(contexts.at(-1).memoire);
   await p(0,'repair');await p(1,'repair',{},400);
   await h('end');s=await h('retry');round++;assert.equal(s.flight.attempt,3);
   await h('end');await h('retry',400);await h('lobby');return;
 }
 time+=11000;
 await Promise.all([h('tick'),h('tick'),h('tick')]);
 s=await h('state');assert.equal(s.turn,1);assert.equal(s.spent,n);
 assert.equal(s.chat.length,1);assert.equal(s.flight.remaining,n-1);
 time+=4999;assert.equal((await h('tick')).chat.length,1);
 time++;await Promise.all([h('tick'),h('tick')]);
 assert.equal((await h('state')).chat.length,2);
 assert(ui.flightTV(s).includes('LD–03'));assert(ui.flightHost(s).includes('Équipage'));
 assert(ui.flightPhone(await p(1,'state')).includes('Oreillette'));
 ui.radio(s);assert(el['#transmissions'].innerHTML.includes('Pilote'));
 await h('pause');assert.equal((await next()).turn,1);await h('resume');
 const crew=new Set();
 for(let i=2;i<=14;i++){
   fail=i===4;s=await next();
   if(fail)assert(s.chat.at(-1)&&s.fallback);
   s.flight.team.forEach(x=>crew.add(x.name));
   assert.equal(s.flight.stage,i<4?0:i<7?1:i<10?2:i<14?3:4);
   if(i===10)assert(s.flight.alarm);
   if([2,3,6,9].includes(i))assert(s.flight.brief);
 }
 assert.equal(crew.size,n);
 for(let i=0;i<14;i++){
   const batch=s.chat.slice(i*n,(i+1)*n);
   assert.equal(new Set(batch.map(m=>m.author)).size,n);
   assert(batch.every(m=>m.text&&!m.text.includes('undefined')));
 }
 assert(s.flight.report.stats.every(x=>x.turns===14));
 assert.equal(s.chat.length,14*n);assert.equal(s.flight.stage,4);assert.equal(s.phase,'break');
 assert(ui.flightTV(s).includes('Mission accomplie'));
 assert.equal(s.spent,14*n);
 await h('retry',400);assert(!(await h('lobby')).flight);
 if(n===8){
   // Simuler le retour dans un salon déjà proche de sa limite.
   const db=require('../lib/db');
   const {g,v}=await db('read',{k:room,who:''});
   g.spent=997;
   assert(await db('save',{k:room,v,d:g}));
   const old=contexts.length;
   assert.equal((await h('start')).spent,997);round++;
   time+=6000;
   await Promise.all([h('tick'),h('tick')]);
   for(let j=1;j<n;j++){time+=6000;s=await h('tick')}
   assert.equal(s.spent,1000);assert.equal(contexts.length-old,3);
   assert.equal(s.chat.length,8);assert.equal(s.fallback,5);
   time+=6000;s=await h('tick');
   assert.equal(s.spent,1000);assert.equal(contexts.length-old,3);
 }
}
(async()=>{for(const n of [2,3,5,8,11,15])await test(n);assert.equal(peak,15);console.log('OK · décollage, équipage complet, concurrence, votes, incident, échec, victoire, reprise et vues simulées')})().catch(e=>{console.error(e);process.exitCode=1});

// Reproduction du dernier tour : la coque cède alors qu’il reste du carburant.
{
 const sim=require('../lib/flight');
 const g={people:{a:{},b:{},c:{}}};
 sim.launch(g,['a','b','c']);
 Object.assign(g.flight,{hull:9,stage:2,heat:93,balance:0,fuel:63,energy:56,
   table:{Cap:2,'Poussée':4,Roulis:5},send:{Cap:2,'Poussée':4,Roulis:5}});
 sim.resolve(g,[{id:'a',key:'Cap',order:2},{id:'b',key:'Poussée',order:4},{id:'c',key:'Roulis',order:2}],()=>{});
 assert.match(g.flight.goal,/coque détruite/);
 assert.equal(g.flight.fuel,58);assert.equal(g.flight.energy,52);
 assert.match(g.flight.correction,/Roulis : 2 au lieu de 5/);
}

// Les nouvelles manœuvres ne se débloquent jamais à l'horloge.
{
 const sim=require('../lib/flight');
 for(let i=0;i<100;i++){
   const crew=['a','b','c'];
   const g={people:{a:{},b:{},c:{}}};
   sim.launch(g,crew);
   const send=orders=>sim.resolve(g,sim.duty(g).map(x=>({...x,share:true,order:orders[x.key]||0,ms:1})),()=>{});
   send({});
   const {Vanne:v,Batterie:b}=g.flight.send;
   send({Vanne:v,Batterie:b});
   send({Vanne:v,Batterie:b});
   assert.equal(g.flight.step,1);
   assert.equal(g.flight.stage,0);
   assert.match(g.flight.correction,/au lieu de/);
   send({Vanne:v+1,Batterie:b-1});
   assert.equal(g.flight.step,2);
   send({Vanne:b-1,Batterie:v+1});
   assert.equal(g.flight.stage,1);
   send({});
   const {Verrou:l,Pince:p}=g.flight.send;
   send({Verrou:l,Pince:p});
   send({Verrou:p+1,Pince:l+1});
   assert.equal(g.flight.stage,2);
   send({});
   const base={...g.flight.send};
   send(base);
   const delta=g.flight.brief.includes('ouest')?1:-1;
   send({...base,Cap:base.Cap+delta,Roulis:base.Roulis-delta});
   assert.equal(g.flight.stage,3);
   assert(g.flight.alarm);
 }
}
