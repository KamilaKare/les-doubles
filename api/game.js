'use strict';
const {randomInt,randomBytes,createHash,timingSafeEqual}=require('node:crypto');
const flight=require('../lib/flight');
const db=require('../lib/db');
const {generate,choose,portrait,label,samples,alias}=require('../lib/actors');
const token=()=>randomBytes(24).toString('hex');
const digest=s=>createHash('sha256').update(s).digest();
const hash=s=>digest(s).toString('hex');
const code=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');
const mystery=require("../lib/mystery");
const cap=Math.min(1000,Math.max(1,parseInt(process.env.MAX_AI_TURNS)||1000));
const emoji=['😂','😭','❤️','🔥','👏','🤡'];
class UserError extends Error{}
function must(ok,msg='Vérifie les champs renseignés.'){if(!ok)throw new UserError(msg)}
function clean(v,max=100,min=1){
  must(typeof v==='string');const s=v.normalize('NFC').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
  must(s.length>=min&&s.length<=max);return s;
}
function num(v,max,min=0){must(Number.isInteger(v)&&v>=min&&v<=max);return v}
function profile(a){
  must(a&&typeof a==='object');
  return {role:num(a.role,5),fault:num(a.fault,5),tactic:num(a.tactic,5),bad:num(a.bad,10),
    cash:num(a.cash,5),style:num(a.style,3),phrase:clean(a.phrase,65),topic:clean(a.topic,60),
    story:clean(a.story,140,0),avoid:clean(a.avoid,90,0)};
}
function shuffled(ids){
  const arr=ids.slice();
  for(let i=arr.length-1;i>0;i--){const j=randomInt(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr;
}
function player(name,icon){return {name,icon,ref:token().slice(0,12),ready:false,accepted:[],offers:[],sent:[],hints:3}}
function fresh(demo){
  const g={phase:'lobby',open:true,demo,people:{},chat:[],round:0,turn:0,secret:false,active:[],mask:[],spent:0,speed:7,events:[],ballots:{},created:Date.now()};
  if(demo)samples.forEach(([name,role,fault,phrase,tactic,cash,topic],i)=>{
    const p=player(name,i);p.bot=i;p.ready=true;p.a={role,fault,phrase,tactic,cash,topic,style:1,bad:6,avoid:'',story:''};
    g.people[token()]=p;
  });
  return g;
}
function begin(g,b){
  must(['lobby','break','results'].includes(g.phase),'Une scène est déjà en cours.');
  g.active=Object.keys(g.people).filter(x=>g.people[x].ready);
  must(g.active.length>=2,'Il faut au moins deux doubles prêts.');
  if(b.flight===true){
    must(g.active.length>=3,'Il faut trois doubles prêts pour décoller.');
    flight.launch(g,shuffled(g.active));
    g.speed=g.flight.pace=num(b.pace??5,9,4);return;
  }
  g.flight=null;
  if(b.traitor)must(g.active.length>=3,'Il faut trois doubles prêts pour enquêter.');
  g.caseFile=b.traitor===true?mystery.draw(g.active):null;
  g.secret=!g.caseFile&&b.secret===true;
  g.scene=clean(b.scene,330); g.round++;g.turn=0;
  g.speed=num(b.speed,15,2);g.max=Math.max(g.active.length,b.auto===true?4*g.active.length:num(b.max,60,4));
  g.chat=[];g.mask=shuffled(g.active);g.events=[];g.ballots={};
  g.phase='play';g.open=false;g.next=Date.now();g.lock=null;
  for(const p of Object.values(g.people)){p.hints=3;p.hint='';p.joker='';p.used=false}
}
function end(g){g.phase=g.secret||g.caseFile?'vote':'break';g.lock=null}
function live(g){return !g.demo&&!!process.env.OPENAI_API_KEY}
function summary(g,me,admin,online){
  const p=g.people[me],results=g.phase==='results';
  const ids=g.active,ref=x=>g.people[x].ref;
  const roster=Object.entries(g.people).map(([id,q])=>({name:q.name,icon:q.icon,ref:q.ref,ready:q.ready,online:q.bot!==undefined||online.includes(id),playing:ids.includes(id)}));
  const chat=g.chat.map(m=>({n:m.n,text:m.text,author:m.by?label(g,m.by):'Rebondissement',
    icon:!m.by?-1:g.secret?g.mask.indexOf(m.by)%12:g.people[m.by].icon,
    human:!!m.human&&['break','results'].includes(g.phase),mine:m.reacts[me],
    reactions:emoji.map(e=>Object.values(m.reacts).filter(r=>r===e).length)}));
  const own=p?{ref:p.ref,a:p.a,portrait:p.a?portrait(p.a):'',offers:p.offers,accepted:p.accepted,sent:p.sent,
    hint:!!p.hint,hints:p.hints,used:p.used,ready:p.ready,voted:!!g.ballots[me],playing:ids.includes(me)}:null;
  const out={phase:g.phase,round:g.round,secret:g.secret,open:g.open,demo:g.demo,scene:g.scene,chat,roster,own,
    turn:g.turn,max:g.max,speed:g.speed,online:roster.filter(x=>x.online).length,aliases:g.secret?g.mask.map((_,i)=>alias(i)):[],
    thinking:g.phase==='play'&&g.lock&&!g.flight?label(g,g.lock.id):null,votes:Object.keys(g.ballots).length,
    live:live(g),fallback:g.chat.filter(m=>m.fallback).length,expires:g.created+86400000};
  if(admin)Object.assign(out,{spent:g.spent,cap});
  if(g.flight)out.flight=flight.snapshot(g,me);
  if(g.caseFile){
    out.traitor=true;
    out.clue=mystery.evidence(g);
    if(results)out.verdict=mystery.verdict(g);
  }else if(results){
    out.key=g.mask.map(x=>g.people[x].name);
    out.rank=Object.entries(g.ballots).map(([id,answers])=>({name:g.people[id].name,
      points:100*g.mask.filter((x,i)=>x!==id&&answers[i]===ref(x)).length})).sort((a,b)=>b.points-a.points);
  }
  return out;
}
function message(g,text,by=null,extra={}){
  g.chat.push({text,by,...extra,n:token().slice(0,10),reacts:{}});
}
function change(g,b,id,host){
  const p=g.people[id],list=Object.values(g.people);
  const target=list.find(x=>x.ref===b.ref);
  const lobby=g.phase==='lobby';
  if(b.op==='join'){
    if(p)return;
    must(g.open&&lobby,'Les inscriptions sont fermées.');
    const name=clean(b.name,22);must(/^[\p{L}\p{M}][\p{L}\p{M} ’'0-9-]*$/u.test(name),'Prénom invalide.');
    must(!list.some(x=>x.name.localeCompare(name,'fr',{sensitivity:'base'})===0),'Prénom pris. Ajoute une initiale.');
    g.people[id]=player(name,num(b.icon,11));return;
  }
  const personal=['profile','ready','edit','offer','accept','decline','react','vote','hint','joker','repair','sos','boost'];
  if(personal.includes(b.op))must(p,'Rejoins la partie sur ton téléphone.');
  else must(host,'Accès organisateur requis.');
  if(['profile','ready','edit','offer','accept','decline','remove','reset','toggle'].includes(b.op))must(lobby,'Le salon est fermé.');
  if(!lobby&&b.op!=='state')must(b.round===g.round,'Actualise la partie.');
  switch(b.op){
    case 'profile':p.a=profile(b.a);p.ready=false;break;
    case 'ready':must(p.a);p.ready=true;break;
    case 'edit':p.ready=false;break;
    case 'offer':
      must(target&&target!==p&&!p.sent.includes(target.ref)&&target.offers.length<12,'Suggestion déjà envoyée ou boîte pleine.');
      target.offers.push({from:p.name,text:clean(b.text,90),key:token().slice(0,10)});p.sent.push(target.ref);break;
    case 'accept':case 'decline':{
      const o=p.offers.find(x=>x.key===b.key);must(o);
      if(b.op==='accept'){must(p.accepted.length<5,'Cinq suggestions maximum.');p.accepted.push(o.text)}
      p.offers=p.offers.filter(x=>x!==o);break;
    }
    case 'repair':case 'sos':case 'boost':
      must(g.flight&&!g.flight.ending&&g.phase==='play'&&g.active.includes(id)&&flight.help(g,id,b.op),'Aide déjà utilisée ou inutile pour le moment.');break;
    case 'hint':case 'joker':
      must(!g.flight||(!g.flight.ending&&b.op==='hint'),'Joker indisponible en vol.');
      must(g.phase==='play'&&g.active.includes(id)&&!g.secret&&!g.caseFile,'Disponible en découverte uniquement.');
      must(!p.hint&&!p.joker,'Ton intervention est en attente.');
      if(b.op==='hint'){must(p.hints>0&&live(g),'Oreillette indisponible.');p.hint=clean(b.text,120);p.hints--}
      else {must(!p.used);p.used=true;p.joker=clean(b.text,180)}
      break;
    case 'react':{
      const m=g.chat.find(x=>x.n===b.n);must(m&&emoji.includes(b.emoji));
      if(m.reacts[id]===b.emoji)delete m.reacts[id];else m.reacts[id]=b.emoji;break;
    }
    case 'vote':{
      must(g.phase==='vote'&&g.active.includes(id)&&!g.ballots[id],'Vote fermé ou déjà reçu.');
      if(g.caseFile){
        must(g.active.some(x=>g.people[x].ref===b.suspect),'Choisis un double en jeu.');
        g.ballots[id]=b.suspect;break;
      }
      const a=b.answers;must(Array.isArray(a)&&a.length===g.active.length&&new Set(a).size===a.length&&a.every(r=>g.active.some(x=>g.people[x].ref===r)),'Attribue un prénom différent à chaque masque.');
      g.ballots[id]=a;break;
    }
    case 'toggle':g.open=!g.open;break;
    case 'remove':case 'reset':{
      must(target);const x=Object.keys(g.people).find(k=>g.people[k]===target);
      if(b.op==='remove')delete g.people[x];else g.people[x]=player(target.name,target.icon);break;
    }
    case 'retry':
      must(g.phase==='break'&&g.flight&&g.flight.attempt<3&&g.flight.stage<4);
      flight.launch(g,g.active,g.flight);break;
    case 'start':begin(g,b);break;
    case 'pause':must(g.phase==='play');g.phase='pause';g.lock=null;break;
    case 'resume':must(g.phase==='pause');g.phase='play';g.next=Date.now()+(g.flight?(g.flight.pace||5)*1000:0);break;
    case 'end':must(['play','pause'].includes(g.phase)&&!g.flight?.ending);if(g.flight)flight.finish(g,'Vol interrompu');else end(g);break;
    case 'event':{
      must(!g.flight);
      must(['play','pause'].includes(g.phase)&&g.events.length<6,'Six événements maximum.');
      const text=clean(b.text,200);g.events.push(text);message(g,text);g.lock=null;break;
    }
    case 'hide':{
      const m=g.chat.find(x=>x.n===b.n);must(m);m.text='Message masqué.';m.reacts={};break;
    }
    case 'results':must(g.phase==='vote');g.phase='results';break;
    case 'lobby':must(['break','results'].includes(g.phase));g.phase='lobby';g.caseFile=null;g.flight=null;g.open=true;g.chat=[];g.secret=false;g.mask=[];g.active=[];g.scene='';g.ballots={};break;
    default:must(false);
  }
}
async function handle(b,ip){
  const k=b.room||'',op=b.op;
  must(typeof op==='string');
  const auth=process.env.ADMIN_KEY;
  if(!auth||auth.length<24)throw new UserError('Configuration du serveur incomplète. Vérifie ADMIN_KEY (24 caractères minimum).');
  if(['create','login','join'].includes(op)){
    must(await db('limit',{bucket:hash(ip+(op==='join'?'join':'host')),cap:op==='join'?100:12}),'Patiente une minute.');
  }
  if(op==='create'||op==='login'){
    must(typeof b.password==='string'&&timingSafeEqual(digest(b.password),digest(auth)),'Clé organisateur incorrecte.');
    const room=op==='create'?code():k;
    must(/^[A-Z2-9]{6}$/.test(room));
    if(op==='create')must(await db('save',{k:room,v:0,d:fresh(b.demo===true)}),'Recommence pour obtenir un autre code.');
    else must(await db('read',{k:room,who:''}),'Partie introuvable.');
    return {room,host:hash(auth+'|host|'+room),domain:process.env.PUBLIC_ORIGIN||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL?'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL:'')};
  }
  must(typeof k==='string'&&/^[A-Z2-9]{6}$/.test(k),'Code invalide.');
  const host=typeof b.host==='string'&&timingSafeEqual(digest(b.host),digest(hash(auth+'|host|'+k)));
  const id=typeof b.player==='string'&&/^[a-f0-9]{48}$/.test(b.player)?hash(k+b.player):'';
  must(host||id,'Session absente.');
  if(op==='join')must(id);
  if(op!=='join'&&!host&&op!=='state')must(await db('limit',{bucket:hash('act'+id),cap:55}),'Un peu moins vite !');
  let ticket=null,reply=null;
  for(let i=0;i<12;i++){
    const row=await db('read',{k,who:id});
    must(row,'Partie introuvable ou terminée.');
    const {g,v,online}=row;
    const view=()=>summary(g,id,host,online);
    if(!host&&!g.people[id]&&op==='state')return {join:true,open:g.open};
    if(op==='state')return view();
    if(op==='delete'){must(host&&b.confirm===k);if(await db('save',{k,v,d:null}))return {deleted:true};continue}
    if(op==='tick'){
      must(host);
      if(g.phase!=='play')return view();
      if(g.flight){
        // Les décisions sont simultanées. La radio dépile une seule phrase par échéance.
        const f=g.flight,delay=(f.pace||5)*1000;
        if(!ticket&&(f.queue?.length||f.ending)){
          if(g.next>Date.now())return view();
          if(f.queue?.length){g.chat.push(f.queue.shift());g.next=Date.now()+delay}
          else {g.phase='break';f.ending=false}
        }else if(ticket){
          if(g.lock?.ticket!==ticket)return view();
          const first=g.chat.length;
          flight.resolve(g,reply,message);
          f.queue=g.chat.splice(first+1);
          if(g.phase==='break'){g.phase='play';f.ending=true}
          g.lock=null;g.next=Date.now()+delay;
        }else{
          if(g.next>Date.now()||g.lock?.until>Date.now())return view();
          const team=flight.duty(g);
          const slots=live(g)?Math.max(0,Math.min(team.length,cap-g.spent)):0;
          const t=token();
          g.lock={ticket:t,until:Date.now()+35000};
          g.spent+=slots;
          if(!await db('save',{k,v,d:g}))continue;
          ticket=t;
          reply=await Promise.all(team.map((x,j)=>flight.decide(g,x,j<slots)));
          continue;
        }
      }else if(ticket){
        if(g.lock?.ticket!==ticket)return view();
        const q=g.people[g.lock.id];
        if(q.hint===g.lock.hint)q.hint='';
        if(q.joker===g.lock.joker)q.joker='';
        message(g,reply.text,g.lock.id,{human:reply.human,fallback:reply.fallback});
        g.turn++;g.lock=null;g.next=Date.now()+g.speed*1000;
        if(g.turn>=g.max)end(g);
      }else{
        if(g.next>Date.now()||g.lock?.until>Date.now())return view();
        const actor=choose(g),q=g.people[actor],use=live(g)&&g.spent<cap;
        const t=token();g.lock={id:actor,ticket:t,until:Date.now()+35000,hint:q.hint,joker:q.joker};
        if(use)g.spent++;
        if(!await db('save',{k,v,d:g}))continue;
        ticket=t;reply=await generate(g,actor,use);continue;
      }
    }else change(g,b,id,host);
    if(await db('save',{k,v,d:g}))return view();
  }
  throw new UserError('Plusieurs actions simultanées. Réessaie.');
}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
  try{
    must(req.method==='POST'&&/^application\/json\b/.test(req.headers['content-type']||''),'Requête JSON POST attendue.');
    must(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin','Origine refusée.');
    const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
    must(b&&Buffer.byteLength(JSON.stringify(b))<32000);
    const out=await handle(b,req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'local');
    res.end(JSON.stringify(out));
  }catch(e){
    res.statusCode=e instanceof UserError?400:503;
    res.end(JSON.stringify({error:e instanceof UserError?e.message:'Connexion interrompue. Vérifie le serveur et Supabase.'}));
  }
};
