'use strict';
const {randomInt,randomBytes}=require('node:crypto');
const {bank,pools}=require('./quiz-bank.json');
const categories=[...new Set(bank.map(x=>x.cat))];
const weights={Cameroun:16,Afrique:14,Sport:10,Musique:10,Gastronomie:10,Monde:12,Sciences:11,Cinéma:6,France:5,Insolite:6};
const styles=['Professionnel','Humour','Ambiance 237','Chambreur'];
const teamNames=['🦁 Lions indomptables','🐘 Éléphants','🦅 Super Eagles','🦊 Fennecs','🐆 Panthères','⭐ Black Stars','🦈 Requins bleus','🐎 Étalons','🐊 Crocodiles','🦓 Zèbres'];
const nonce=()=>randomBytes(12).toString('hex');
class Input extends Error{}
function check(ok,msg='Action indisponible. Actualise la page.'){if(!ok)throw new Input(msg)}
function clean(x,max=90){
 check(typeof x==='string');const s=x.normalize('NFC').replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').trim();
 check(s&&s.length<=max,'Vérifie la longueur du texte.');return s;
}
function norm(s){return s.normalize('NFD').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9]/g,'')}
function shuffle(values){
 const a=values.slice();
 for(let i=a.length-1;i>0;i--){let j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function fresh(){return {phase:'lobby',people:{},seen:[],sides:[],step:nonce(),match:0,round:0,comment:'Bienvenue dans Cap sur 2027 ! Scannez le QR code et choisissez votre avatar.',style:2,history:[]}}
function draw(g,b){
 check(['solo','team','test'].includes(b.mode));
 const all=shuffle(Object.values(g.people).map(p=>p.ref));
 const n=all.length,test=b.mode==='test',team=test||b.mode==='team';
 if(test)check(n===2,'Le test 1 contre 1 demande exactement deux joueurs inscrits.');
 else check(n>=(team?6:1),team?'Il faut au moins 6 joueurs pour deux équipes de 3.':'Attends un joueur.');
 check(Number.isInteger(b.count)&&b.count>=2&&b.count<=50);
 check([0,8,15,20,30,45,60].includes(b.seconds)&&[0,1,2,3].includes(b.level)&&Number.isInteger(b.style)&&styles[b.style]);
 check(Array.isArray(b.cats));
 const cats=categories.filter(c=>b.cats?.includes(c));
 const rows=bank.map((x,i)=>i).filter(i=>cats.includes(bank[i].cat)&&(!b.level||b.level===bank[i].level));
 // Réserver la finale avant de répartir les questions ordinaires.
 const requested=b.finalCat||'';
 check(!requested||categories.includes(requested),'Thème de finale inconnu.');
 const optionsFinal=bank.map((_,i)=>i).filter(i=>(requested?bank[i].cat===requested:cats.includes(bank[i].cat))&&(!b.level||bank[i].level===b.level));
 check(optionsFinal.length,'Aucune finale à ce niveau dans ce thème. Change de thème ou de niveau.');
 let themes=[...new Set(optionsFinal.map(i=>bank[i].cat))];
 if(themes.length>1)themes=themes.filter(cat=>cat!==g.lastFinal);
 const theme=shuffle(themes)[0];
 const finalists=shuffle(optionsFinal.filter(i=>bank[i].cat===theme));
 const final=finalists.sort((a,b)=>Number(g.seen.includes(a))-Number(g.seen.includes(b))||bank[b].level-bank[a].level)[0];
 const regular=rows.filter(i=>i!==final);
 check(regular.length>=b.count,'Pas assez de questions. Ajoute des catégories, choisis tous les niveaux ou réduis le nombre.');
 delete g.challenge;const deck=[],counts={},poolUse={};
 const poolsLeft=[shuffle(regular.filter(i=>!g.seen.includes(i))),shuffle(regular.filter(i=>g.seen.includes(i)))];
 for(let j=0;j<b.count;j++){
   let active=poolsLeft[0].length?poolsLeft[0]:poolsLeft[1];
   const available=shuffle([...new Set(active.map(i=>bank[i].cat))]);
   const cat=available.sort((a,b)=>((counts[a]||0)+.5)/weights[a]-((counts[b]||0)+.5)/weights[b])[0];
   let options=active.filter(i=>bank[i].cat===cat);
   // En mode mixte, privilégier un défi sur trois.
   if(!b.level&&j%3===2&&options.some(i=>bank[i].level===3))
    options=options.filter(i=>bank[i].level===3);
   const prefer=['normal','normal','vf','normal','indices','estimation'][j%6];
   const filtered=options.filter(i=>(bank[i].type||'normal')===prefer);
   if(filtered.length)options=filtered;
   const i=options.sort((a,b)=>(poolUse[bank[a].pool]||0)-(poolUse[bank[b].pool]||0))[0];
   active.splice(active.indexOf(i),1);counts[cat]=(counts[cat]||0)+1;
   if(bank[i].pool!=null)poolUse[bank[i].pool]=(poolUse[bank[i].pool]||0)+1;
   deck.push(i);
 }
 deck.push(final);
 const size=test?2:team?Math.ceil(n/4):n;
 const sides=Array.from({length:size},(_,i)=>({id:i,name:team?teamNames[i]||'Équipe '+(i+1):all.map(ref=>who(g,ref).name)[i],members:[],points:0,streak:0,used:[],wins:0,fast:0,cm:0,af:0,near:0,late:0,bestRise:0}));
 all.forEach((ref,i)=>sides[i%size].members.push(ref));
 Object.assign(g,{mode:team?'team':'solo',match:g.match+1,phase:'draw',lock:0,level:b.level,step:nonce(),deck,sides,style:b.style,seconds:b.seconds,round:0,idx:-1,cur:null,history:[],comment:test?'Test un contre un ! Chacun est capitaine de son équipe.':team?'Voici les équipes ! Le capitaine change à chaque question.':'À chacun son téléphone ! Bonne chance à toutes et à tous.'});
}
function who(g,ref){return Object.values(g.people).find(x=>x.ref===ref)}
const captain=(g,s)=>s.members[(g.round-1)%s.members.length];
const ranking=g=>g.sides.slice().sort((a,b)=>b.points-a.points||a.id-b.id);
function prepare(g,duel=null){
 if(!duel)g.idx++;
 g.round++;
 const last=!duel&&g.idx===g.deck.length-1;
 const id=duel?duel.card:g.deck[g.idx],x=bank[id];
 g.seen=[...new Set([...g.seen,id])];
 let type=x.type||(g.idx%3===1?'open':'qcm');
 if(duel||last)type=x.type||'qcm';
 let choices=type==='qcm'?shuffle([x.a[0],...shuffle(pools[x.pool].filter(y=>y!==x.a[0])).slice(0,3)]):type==='vf'?['Vrai','Faux']:[];
 const base=[0,100,150,200][x.level];
 const duration=g.seconds||(g.mode==='team'?30:({vf:8,open:30,estimation:25,indices:30,qcm:15}[type]));
 const current={id,type,choices,base,duration,last,duel:duel?.ids||null,bets:{},responses:{},powers:{},before:g.sides.map(s=>({...s,used:[...s.used]}))};
 g.cur=current;g.step=nonce();g.phase=last?'bet':'read';g.comment='';
 if(last){g.lastFinal=x.cat;current.betEnd=Date.now()+30000;}
}
function eligible(g){return g.sides.filter(s=>!g.cur.duel||g.cur.duel.includes(s.id))}
function power(g,s,name,b){
 const c=g.cur;
 check(!c.last&&!c.duel&&!s.used.includes(name)&&!c.powers[s.id],'Un seul joker par question et une fois chacun.');
 const q=bank[c.id],p={name};
 if(name==='half'){
  check(c.type==='qcm');p.remove=shuffle(c.choices.filter(t=>t!==q.a[0])).slice(0,2);
 }else if(name==='hint'){
  check(!['vf','indices','estimation'].includes(c.type));
  const answer=q.a[0];
  if(/^\d/.test(answer)){
   const value=parseFloat(answer.replace(',','.'));
   p.hint='La réponse est comprise entre '+Math.max(0,Math.floor(value/5)*5)+' et '+(Math.floor(value/5)*5+5)+' (borne haute exclue).';
  }else p.hint='Première lettre « '+answer[0]+' » · '+answer.replace(/\s/g,'').length+' caractères hors espaces.';
 }else if(name==='duel'){
  check(!g.challenge&&g.sides.some(t=>t.id===b.target&&t!==s),'Un défi est déjà réservé ou adversaire invalide.');
  const cards=shuffle(g.deck.map(i=>bank[i].cat));
  const card=shuffle(bank.map((_,i)=>i)).find(i=>!g.deck.includes(i)&&!g.seen.includes(i)&&cards.includes(bank[i].cat)&&(!g.level||bank[i].level===g.level)&&bank[i].pool!=null);
  check(card!==undefined,'Aucune question bonus disponible.');
  g.challenge={card,ids:[s.id,b.target]};
 }else check(['double','shield'].includes(name));
 const draft=c.drafts?.[s.id];
 if(draft&&p.remove?.includes(draft.value))draft.value='';
 c.powers[s.id]=p;s.used.push(name);
}
function input(g,p,b){
 const c=g.cur,s=eligible(g).find(t=>captain(g,t)===p.ref);
 check(s,'Seul le capitaine du tour peut valider.');
 const now=Date.now();
 if(b.op==='bet'){
   check(g.phase==='bet'&&now<c.betEnd&&c.bets[s.id]==null&&Number.isInteger(b.amount)&&b.amount>=0&&b.amount<=Math.floor(s.points/2),'Mise invalide ou déjà enregistrée.');
   c.bets[s.id]=b.amount;return;
 }
 check(g.phase==='live'&&now<c.end&&!c.responses[s.id],'Temps écoulé ou réponse déjà envoyée.');
 if(b.op==='joker')return power(g,s,b.name,b);
 const editing=b.op==='draft';
 const value=editing&&b.value===''?'':clean(b.value);
 if(editing){
  c.drafts??={};
  check(Number.isSafeInteger(b.seq)&&b.seq>(c.drafts[s.id]?.seq||0),'Choix déjà actualisé.');
  if(!value){c.drafts[s.id]={value,seq:b.seq};return}
 }
 if(c.choices.length)check(c.choices.includes(value)&&!c.powers[s.id]?.remove?.includes(value));
 if(c.type==='estimation')check(/^\d{1,10}([.,]\d{1,4})?$/.test(value),'Entre un nombre positif sans unité.');
 if(editing){c.drafts[s.id]={value,seq:b.seq};return}
 if(c.drafts)delete c.drafts[s.id];
 c.responses[s.id]={value,ms:Math.max(0,now-c.start)};
}
// Seule la dernière saisie reçue avant échéance compte. Aucun bonus de vitesse à zéro.
function finalizeDrafts(g){
 const c=g.cur;
 if(Date.now()<c.end)return;
 for(const {id} of eligible(g)){
  const value=c.drafts?.[id]?.value;
  if(value&&!c.responses[id]&&!c.powers[id]?.remove?.includes(value))
   c.responses[id]={value,ms:c.duration*1000,automatic:true};
 }
 delete c.drafts;
}
function evaluate(g){
 const c=g.cur,q=bank[c.id],answers=Object.values(c.responses);
 if(c.type==='estimation'){
   const diff=a=>Math.abs(Number(a.value.replace(',','.'))-Number(q.a[0]));
   const min=Math.min(...answers.map(diff));for(const a of answers)a.ok=diff(a)===min;
 }else for(const a of answers){
   if(c.choices.length)a.ok=a.value===q.a[0];
   else if(/^\d+([.,]\d+)?$/.test(q.a[0]))a.ok=a.value.replace(',','.')===q.a[0].replace(',','.');
   else a.ok=q.a.some(x=>norm(x)===norm(a.value));
 }
}
// Recalcul idempotent depuis les points d'avant question, y compris après arbitrage.
function score(g){
 const c=g.cur,previous=c.before.slice().sort((a,b)=>b.points-a.points||a.id-b.id);
 for(const side of eligible(g)){
   const id=side.id,a=c.responses[id],power=c.powers[id]?.name,ok=!!a?.ok;
   Object.assign(side,c.before[id],{used:side.used});
   const streak=ok?side.streak+1:0;
   const speed=ok?Math.round(50*Math.max(0,1-a.ms/(c.duration*1000))):0;
   const base=c.type==='indices'?300-100*Math.min(2,Math.floor((a?.ms||0)*3/(1000*c.duration))):c.base;
   let change=ok?base+(c.type==='indices'?0:speed)+(streak%3===0?100:0):0;
   if(!ok&&power==="double")change=-100;
   if(ok&&power==='double')change*=2;
   if(c.last)change=(ok?1:-1)*(c.bets[id]||0);
   if(c.duel)change=ok?100:0;
   side.points=Math.max(0,side.points+change);
   side.delta=side.points-c.before[id].points;
   if(!c.duel&&!c.last)side.streak=power==='shield'&&!ok?side.streak:streak;
   if(ok){side.wins++;side.fast+=speed;if(bank[c.id].cat==='Cameroun')side.cm++;if(bank[c.id].cat==='Afrique')side.af++;if(c.type==='estimation')side.near++}
   if(!a||a.ms>c.duration*850)side.late++;
 }
 const order=ranking(g);
 order.forEach((s,i)=>s.bestRise=Math.max(s.bestRise,previous.findIndex(x=>x.id===s.id)-i));
}
function next(g){
 if(g.phase==='show'){
   const c=g.cur;
   g.history.push({cat:bank[c.id].cat,correct:Object.values(c.responses).filter(a=>a.ok).length,leader:ranking(g)[0].name});
   if(c.last){g.phase='done';g.step=nonce();g.comment='Bravo à tous et bonne année 2027 !';return}
 }
 const duel=g.challenge;delete g.challenge;prepare(g,duel);
}
function reading(g){
 check(g.phase==='read');
 return bank[g.cur.id].q;
}
module.exports={categories,styles,bank,check,Input,clean,norm,fresh,draw,eligible,who,captain,ranking,input,finalizeDrafts,evaluate,score,next,reading,nonce};
