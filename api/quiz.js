'use strict';
const {randomInt,randomBytes,createHash,timingSafeEqual}=require('node:crypto');
const db=require('../lib/db'),Q=require('../lib/quiz'),tara=require('../lib/tara');
const {check,bank,eligible,captain,nonce}=Q;
const digest=s=>createHash('sha256').update(s).digest();
const hash=s=>digest(s).toString('hex');
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code=()=>Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');
function view(g,me,host,online){
 const p=g.people[me],c=g.cur,t=Date.now(),show=['show','done'].includes(g.phase);
 const players=Object.entries(g.people).map(([id,a])=>({...a,online:online.includes(id)}));
 const side=g.sides.find(s=>s.members.includes(p?.ref));
 const v={phase:g.phase,step:g.step,now:t,players,me:p?.ref,match:g.match,mode:g.mode,style:g.style,comment:g.comment,
   round:g.round,total:g.deck?.length,number:g.idx+1,mine:side?.id,
   sides:Q.ranking(g).map(s=>({...s,cap:c?captain(g,s):null,used:undefined}))};
 if(host)v.categories=Q.categories;
 if(!c)return v;
 const q=bank[c.id],id=side?.id;
 v.cat=q.cat;v.last=c.last;v.duel=c.duel;v.active=eligible(g).map(s=>s.id);
 v.can=!!side&&captain(g,side)===p.ref&&v.active.includes(id);
 if(g.phase==='bet'){v.end=c.betEnd;v.received=Object.keys(c.bets).length;v.bet=c.bets[id];return v}
 const hints=q.h.split(/\s*;\s*/);
 const progress=c.start?Math.min(2,Math.max(0,Math.floor((t-c.start)*3/(c.duration*1000)))):0;
 Object.assign(v,{type:c.type,title:q.q,choices:c.choices,points:c.duel?100:c.type==='indices'?300-progress*100:c.base,
   hints:c.type==='indices'?hints.slice(0,show?2:progress):[],start:c.start,end:c.end,seconds:c.duration,
   received:Object.keys(c.responses).length,own:c.responses[id]?.value,used:side?.used,power:c.powers[id],stake:c.bets[id],
   busy:g.lock>Date.now(),challenge:!!g.challenge});
 if(host&&g.phase==='live')v.confirmed=Object.keys(c.responses).map(Number);
 if(v.can&&g.phase==='live'&&!c.responses[id])v.draft=c.drafts?.[id];
 if(show){
   v.answer=q.a[0];v.explain=c.explain;v.offline=c.offline;
   v.results=eligible(g).map(s=>({id:s.id,answer:c.responses[s.id]?.value,ok:!!c.responses[s.id]?.ok,delta:s.delta,bet:c.bets[s.id],ai:!!c.responses[s.id]?.ai}));
 }
 return v;
}
async function main(b,ip){
 const op=b.op,admin=process.env.ADMIN_KEY;
 check(admin?.length>=24,'Configuration incomplète.');
 const limit=async(tag,n)=>check(await db('limit',{bucket:hash('Q:'+tag),cap:n}),'Patiente une minute.');
 if(['join','login','create'].includes(op))await limit(ip+(op==='join'?'join':'host'),op==='join'?120:12);
 const room=op==='create'?code():b.room;
 check(typeof room==='string'&&/^[A-Z2-9]{6}$/.test(room),'Vérifie le code du salon.');
 const k='Q:'+room,token=hash(admin+'|quiz|'+room);
 if(['login','create'].includes(op)){
   check(typeof b.password==='string'&&timingSafeEqual(digest(b.password),digest(admin)),'Clé incorrecte.');
   check(op==='create'?await db('save',{k,v:0,d:Q.fresh()}):await db('read',{k,who:''}),'Salon absent ou expiré.');
   return {room,host:token};
 }
 const host=typeof b.host==='string'&&timingSafeEqual(digest(b.host),digest(token));
 const me=typeof b.player==='string'&&/^[a-f0-9]{48}$/.test(b.player)?hash(k+b.player):'';
 check(host||me);
 if(!host&&op!=='state'&&op!=='join')await limit(op==='draft'?'draft'+me:me,op==='draft'?240:60);
 for(let i=0;i<24;i++){
   const row=await db('read',{k,who:me});check(row,'Salon absent ou expiré.');
   const {g,v,online}=row,p=g.people[me],c=g.cur;
   const result=()=>view(g,me,host,online);
   if(op==='state')return host||p?result():{join:true,open:g.phase==='lobby'};
   if(op==='join'){
     check(me);if(p)return result();
     check(g.phase==='lobby','Inscriptions fermées.');
     const name=Q.clean(b.name,22);check(/^[\p{L}\p{M}][\p{L}\p{M} 0-9’'-]*$/u.test(name),'Prénom ou pseudo invalide.');
     check(!Object.values(g.people).some(a=>Q.norm(a.name)===Q.norm(name)),'Pseudo déjà pris.');
     check(Number.isInteger(b.icon)&&b.icon>=0&&b.icon<30);
     g.people[me]={name,icon:b.icon,ref:nonce()};
   }else{
    check(g.step===b.step,'La partie a avancé.');
    if(['draft','answer','joker','bet'].includes(op)){
      check(p&&c);Q.input(g,p,b);
    }else{
     check(host,'Accès organisateur requis.');
     if(op==='audio'){
       await limit('audio'+k,24);
       const line=g.phase==='read'?Q.reading(g):g.phase==='show'?'La bonne réponse était '+bank[c.id].a[0]+'. '+c.explain+' '+g.comment:g.comment;
       check(line&&['read','show','draw','lobby','done'].includes(g.phase));
       try{return {pcm:await tara.voice(line,g)}}catch{return {fallback:true}}
     }
     if(op==='comment'){
       check(['show','done','draw','lobby'].includes(g.phase));await limit('comment'+k,12);g.comment=await tara.remark(g);g.step=nonce();
     }else if(op==='remove'){
       check(g.phase==='lobby');for(const [id,x] of Object.entries(g.people))if(x.ref===b.ref)delete g.people[id];
     }else if(op==='lobby'){
       check(['draw','done','show','read','live','bet'].includes(g.phase));
       Object.assign(g,{phase:'lobby',step:nonce(),cur:null,sides:[],comment:'Tout le monde est prêt ?'});delete g.challenge;
     }else if(op==='draw'){
       check(['lobby','draw','done'].includes(g.phase));Q.draw(g,b);g.voice=b.voice==='cedar'?'cedar':'marin';
     }else if(op==='next'){
       check(['draw','show'].includes(g.phase));Q.next(g);
     }else if(op==='closeBet'){
       check(g.phase==='bet');g.phase='read';g.step=nonce();
     }else if(op==='go'){
       check(g.phase==='read');g.phase='live';g.step=nonce();c.start=Date.now();c.end=c.start+c.duration*1000;
     }else if(op==='grade'){
       check(g.phase==='live'&&(Date.now()>=c.end||Object.keys(c.responses).length===eligible(g).length),'Réponses encore ouvertes.');
       check(!(g.lock>Date.now()),'Tara corrige déjà.');
       Q.finalizeDrafts(g);
       g.lock=Date.now()+24000;
       if(!await db('save',{k,v,d:g}))continue;
       Q.evaluate(g);await tara.judge(g);Q.score(g);
       g.comment=(g.round%3===0||c.last)?await tara.remark(g):'';
       g.phase='show';g.step=nonce();g.lock=0;
       check(await db('save',{k,v:v+1,d:g}),'Partie modifiée, réessaie.');return result();
     }else if(op==='correct'){
       check(g.phase==='show'&&Number.isInteger(b.id)&&c.responses[b.id]);
       c.responses[b.id].ok=!c.responses[b.id].ok;Q.score(g);g.comment='Arbitrage validé, classement mis à jour.';g.step=nonce();
     }else check(false);
    }
   }
   if(await db('save',{k,v,d:g}))return result();
 }
 check(false,'Beaucoup de connexions, réessaie.');
}
module.exports=async(req,res)=>{
 res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store');
 try{
   check(req.method==='POST'&&/^application\/json\b/.test(req.headers['content-type']||'')&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'),'POST JSON attendu.');
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
   check(body&&Buffer.byteLength(JSON.stringify(body))<8000);
   res.end(JSON.stringify(await main(body,req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'local')));
 }catch(e){res.statusCode=e instanceof Q.Input?400:503;res.end(JSON.stringify({error:e instanceof Q.Input?e.message:'Connexion interrompue, réessaie.'}))}
};
