'use strict';
(()=>{
const $=id=>document.getElementById(id),root=$('root'),nav=$('nav');
const params=new URLSearchParams(location.search),room=(params.get('r')||'').trim().toUpperCase(),mode=params.get('m');
const tv=mode==='tv',admin=mode==='host',staff=admin||tv,link='/quiz?r='+encodeURIComponent(room);
const icons=Array.from('🦁🦋🐯🦊🐺🐼🦅🐨🐙🦉🐧🦌🐵🐶🐸🐱🐻🐰🐥🐢🐬🐘🦒🐊🦄🐝🐳🐲🍍👑');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const btn=(op,label,cls='alt tiny',a='')=>`<button type="button" class="${cls}" data-op="${op}" ${a}>${label}</button>`;
const tag=(line)=>`<div class="tara"><span class="orb">✦</span><div><div class="kicker">Tara · Présentatrice IA</div>${esc(line)}</div></div>`;
const rules=`<details class="side"><summary>Comment jouer ?</summary><p>En solo, chacun répond sur son téléphone. En équipe, discutez et laissez le capitaine 👑 valider. Il change à chaque question. Modifiez votre choix jusqu’à la validation définitive. À zéro, le dernier choix sauvegardé est retenu sans bonus de vitesse.</p>
<p>Bonne réponse · 100, 150 ou 200 points selon la difficulté, jusqu’à 50 de rapidité et 100 toutes les trois bonnes réponses consécutives. Erreur · 0 point. À l’estimation, la réponse la plus proche gagne. Avec les indices, la valeur descend de 300 à 100 points.</p>
<p>Un joker par question, chacun une fois par partie. Le 50/50 retire deux choix. L’indice donne l’initiale ou une fourchette numérique. Le bouclier protège la série. Le double multiplie le gain par deux ou coûte 100 points. Le défi ajoute un face-à-face bonus de 100 points pour chaque bonne réponse.</p>
<p>En finale, misez jusqu’à la moitié de votre score sur le thème annoncé. Seule la mise est gagnée ou perdue. Sans mise, le score reste inchangé.</p></details>`;
let s,offset=0,locked=false,polling=false,revision=0,timeout,config,beepAt,autoAt=0;
let choice='',seq=0,saveTimer,note='',sending=false;
const host=staff&&localStorage.getItem('quiz-host:'+room);
let player;
if(room&&!staff){
 const key='quiz-player:'+room;
 player=localStorage.getItem(key)||Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
 localStorage.setItem(key,player);
}
function warn(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').hidden=true,4200)}
async function call(op,data={}){
 const r=await fetch('/api/quiz',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,room,player,host,step:s?.step,...data}),signal:AbortSignal.timeout(38000)});
 const v=await r.json();if(!r.ok)throw Error(v.error||'Réessaie.');return v;
}
async function act(op,data={},silent=false){
 if(locked)return;locked=true;revision++;
 try{
  const v=await call(op,data);
  if(v.host){
    localStorage.setItem('quiz-host:'+v.room,v.host);
    location.href='/quiz?r='+v.room+'&m=host';return;
  }
  accept(v);
 }catch(e){if(!silent)warn(e.message)}
 finally{locked=false}
}
async function poll(){
 if(locked||polling)return;polling=true;
 const id=revision;
 try{const v=await call('state');if(id===revision)accept(v)}
 catch(e){if(!s)root.innerHTML='<div class="narrow card">'+esc(e.message)+' <a href="/quiz">Accueil</a></div>';else warn('Reconnexion en cours…')}
 finally{polling=false}
}
function start(){
 const manage=params.has('admin')||staff;
 nav.innerHTML='<a href="/programme">✦ Programme de la soirée</a>';
 root.innerHTML=`<div class="hero"><section class="stack"><div class="kicker">31 décembre · Le grand quiz</div><h1 class="title">Cap sur <br><em>2027</em></h1>${tag('Du Cameroun au bout du monde… qui va finir l’année en tête ?')}</section>
 <form id="home" class="card stack"><h2>${manage?'Régie de la soirée':'Rejoindre la partie'}</h2>
 ${manage?'<label>Clé organisateur<input type="password" name="password" required autocomplete="current-password"></label>':''}
 <label>Code du salon ${manage?'· laisser vide pour créer':''}<input id="code" name="code" maxlength="6" minlength="6" placeholder="ABC123" value="${esc(room)}" ${manage?'':'required'}></label>
 <button>${manage?'Créer ou reprendre':'Entrer'} →</button><a href="/quiz${manage?'':'?admin=1'}">${manage?'Je suis joueur':'Organiser une partie'}</a></form></div>`;
}
const who=ref=>s.players.find(p=>p.ref===ref);
const name=ref=>who(ref)?icons[who(ref).icon]+' '+esc(who(ref).name):'';
const side=id=>s.sides.find(x=>x.id===id);
const label=x=>s.mode==='solo'?name(x.members[0]):esc(x.name);
function roster(){
 if(!$('players'))return;
 $('players').innerHTML=`<h2>${s.players.length} en piste</h2><div class="line">${s.players.map(p=>`<span class="badge">${name(p.ref)} ${p.online?'🟢':'○'} ${admin?btn('remove','×','alt tiny','data-ref="'+p.ref+'"'):''}</span>`).join('')}</div>`;
}
function select(key,title,values,selected=0){
 return `<label>${title}<select name="${key}">${values.map((v,i)=>{const [k,t]=Array.isArray(v)?v:[i,v];return `<option value="${k}" ${k===selected?'selected':''}>${t}</option>`}).join('')}</select></label>`;
}
function lobby(){
 const qr=qrcode(0,'M');qr.addData(location.origin+link);qr.make();
 const invite=`<div class="card center stack"><div class="kicker">Scannez pour jouer</div><div class="qr">${qr.createSvgTag(5,12)}</div><div class="code">${room}</div>${admin?btn('copy','Copier le lien des joueurs'):'<p>'+esc(location.host)+'/quiz</p>'}</div>`;
 const form=staff?`<form id="setup" class="card stack"><h2>Préparer le quiz</h2>
 <div class="pair">${select('mode','Format',[['solo','Individuel'],['team','Équipes de 3 ou 4'],['test','Test 1 contre 1']],s.mode||'solo')}<label>Questions + finale<input type="number" min="2" max="50" value="15" name="count" required></label>
 ${select('level','Difficulté',['Toutes','Facile','Moyen','Difficile'])}${select('seconds','Minuteur',[0,8,15,20,30,45,60].map(x=>[x,x?x+' s':'Auto']))}
 ${select('style','Ton de Tara',['Professionnel','Humour','Ambiance 237','Chambreur'],2)}${select('voice','Voix IA',[['marin','Marin'],['cedar','Cedar']])}</div>
 ${select('finalCat','Thème de la finale',[['','Surprise parmi les catégories cochées'],...s.categories.map(x=>[x,x])],'')}
 <details><summary>Catégories des questions ordinaires</summary><div class="pair">${s.categories.map(x=>`<label><input type="checkbox" name="cats" value="${esc(x)}" checked> ${esc(x)}</label>`).join('')}</div></details><button>Valider la sélection →</button></form>`:'';
 return `<div class="${staff?'cols':'narrow'}"><div class="stack"><h1>${staff?'Qui est de la partie ?':name(s.me)+' · En piste !'}</h1>${tag(s.comment)}<div id="players" class="stack"></div>${tv?'':rules}${admin?invite:''}</div>${tv?`<div class="stack"><div id="invite">${invite}</div><div id="settings" hidden>${form}</div></div>`:form}</div>`;
}
function teams(){
 return `<div class="grid">${s.sides.map(x=>`<article class="side ${x.id===s.mine?'selected':''}"><strong>${label(x)}</strong>${s.mode==='team'?x.members.map(r=>'<p>'+name(r)+'</p>').join(''):''}</article>`).join('')}</div>`;
}
function rank(){
 return `<section class="card"><h2>Classement</h2>${s.sides.map((x,i)=>`<div class="row"><b>${s.sides.findIndex(t=>t.points===x.points)+1}</b><strong class="fill ${s.mine===x.id?'good':''}">${label(x)} ${x.streak>=3?'🔥':''}</strong><b>${x.points} pts</b></div>`).join('')}</section>`;
}
function jokers(){
 if(s.last||s.duel)return '<small>Pas de joker en finale ni pendant un défi.</small>';
 if(staff)return '<small>🃏 Jokers sur le téléphone des capitaines ou des joueurs solo.</small>';
 if(s.power)return `<b class="good">🃏 Joker activé · ${esc(s.power.hint||powers[s.power.name])}</b>`;
 if(!s.can)return '<small>🃏 Seul le capitaine peut jouer un joker ce tour.</small>';
 if(s.own!=null)return '';
 const list=Object.keys(powers).filter(k=>!s.used.includes(k)&&(k!=='half'||s.type==='qcm')&&(k!=='hint'||['qcm','open'].includes(s.type))&&(k!=='duel'||!s.challenge&&s.sides.length>1));
 return list.length?`<section class="jokers"><strong>🃏 Jokers · ${list.length}</strong> <small>${s.phase==='read'?'Dès le départ du chrono':'Un seul avant de répondre'}</small><div class="line">${list.map(k=>btn('joker',powers[k],'tiny','data-key="'+k+'" '+(s.phase==='read'?'disabled':''))).join('')}</div><div hidden id="duels">${s.sides.filter(x=>x.id!==s.mine).map(x=>btn('challenge',label(x),'tiny','data-id="'+x.id+'"')).join(' ')}</div></section>`:'<small>🃏 Aucun joker disponible sur cette question.</small>';
}
const powers={half:'50/50',hint:'Indice',double:'×2 ou −100',shield:'Bouclier',duel:'Défier…'};
function play(){
 const mine=side(s.mine),bet=s.phase==='bet',read=s.phase==='read',able=s.can&&!read&&s.own==null&&s.bet==null;
 const max=Math.floor((mine?.points||0)/2);
 const status=s.duel?'Défi · '+s.duel.map(id=>label(side(id))).join(' vs '):s.last?'Grande finale':'Question '+s.number+' / '+(s.total-1);
 const cap=s.mode==='team'?s.sides.filter(x=>s.active.includes(x.id)&&(staff||x===mine)).map(x=>`<span class="badge">${label(x)} · 👑 ${x.cap===s.me?'À toi de valider':name(x.cap)}</span>`).join(' '):'';
 const head=`<div class="line between"><span class="kicker">${status} · ${esc(s.cat)}</span>${read?'<b>Lecture · '+s.seconds+' s pour répondre ensuite</b>':'<span class="clock" id="clock"></span>'}</div>
 ${read?'':'<progress id="time"></progress>'}<div id="count"></div>${staff&&!bet&&!read?'<div id="statusList" class="line"></div>':cap?'<div>'+cap+'</div>':''}${mine&&!s.can?'<p>'+(!s.active.includes(s.mine)?'Spectateur du défi':'Échangez vos idées, votre capitaine répond.')+'</p>':''}`;
 if(bet)return head+`<h1>Misez sur le thème <em>${esc(s.cat)}</em></h1><p>Une bonne réponse rapporte la mise, une erreur la fait perdre.</p>${able?`<form class="stack" id="wager"><label>De 0 à ${max} points<input name="amount" type="number" min="0" max="${max}" required value="${Math.ceil(max/2)}"></label><button>Valider la mise</button></form>`:s.bet!=null?'<b>Mise enregistrée · '+s.bet+' pts</b>':''}${rank()}`;
 const types={qcm:'QCM',open:'Réponse libre',indices:'Indices progressifs',estimation:'Au plus proche · nombre sans unité',vf:'Vrai ou faux'};
 const options=s.choices.map((x,i)=>`<button class="option" data-op="choice" data-id="${i}" ${!able||s.power?.remove?.includes(x)?'disabled':''}><i>${'ABCD'[i]}</i>${s.power?.remove?.includes(x)?'—':esc(x)}</button>`).join('');
 return head+`<h1>${esc(s.title)}</h1><div class="line"><strong>${types[s.type]}</strong><b id="pts"></b></div><div id="hints"></div>${jokers()}
 ${options?'<div class="options">'+options+'</div>':able?`<form id="answer" class="stack"><input maxlength="90" name="value" aria-label="Réponse" placeholder="Ta réponse…" autocomplete="off" ${s.type==='estimation'?'inputmode="decimal"':''} required></form>`:''}
 ${able?`<div class="confirm stack"><button id="validate" type="button" data-op="validate" disabled>Je valide ma réponse</button><small id="draftNote" role="status"></small></div>`:''}
 ${s.own!=null?'<b class="good">✓ Réponse enregistrée · '+esc(s.own)+'</b>':''}
 ${read?tag('Préparez-vous… le chrono démarre après la lecture.')+(staff?btn('go','Démarrer le chrono manuellement',''):''):''}${admin&&!read?btn('grade','Corriger dès la clôture'):''}`;
}
function results(){
 return `<div class="cols"><div class="stack"><div class="kicker">${esc(s.title)}</div><h1 class="good">${esc(s.answer)}</h1>${tag(s.explain+' '+s.comment)}
 ${s.offline?'<small>Correction de secours · réponses de référence</small>':''}
 <div class="card">${s.results.map(r=>`<div class="row"><strong class="fill">${label(side(r.id))}<br><small>${esc(r.answer??'Sans réponse')} ${r.ai?'· accepté par Tara':''}</small></strong><span class="${r.ok?'good':'bad'}">${r.ok?'✓':'×'} ${r.delta>0?'+':''}${r.delta}</span>${admin&&r.answer?btn('correct',r.ok?'Refuser':'Accepter','tiny alt','data-id="'+r.id+'"'):''}</div>`).join('')}</div></div>${rank()}</div>`;
}
function finish(){
 const awards={wins:'🎯 Bonnes réponses',cm:'🇨🇲 Expert Cameroun',af:'🌍 Expert Afrique',fast:'⚡ Rapidité',near:'📏 Estimations',bestRise:'🚀 Remontée'};
 return `<div class="confetti">${Array.from({length:75},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#ffe28e','#67edcc','#f390df'][i%3]};animation-delay:${Math.random()*2}s"></i>`).join('')}</div>
 <div class="center stack"><div class="kicker">🏆 Victoire · ${s.sides[0].points} points</div><h1>${s.sides.filter(x=>x.points===s.sides[0].points).map(label).join(' & ')}</h1></div>
 ${tag(s.comment)}<div class="cols">${rank()}<div class="grid">${Object.entries(awards).map(([k,a])=>{const n=Math.max(...s.sides.map(x=>x[k]));return n?`<div class="side"><b>${a}</b><p>${s.sides.filter(x=>x[k]===n).map(label).join(', ')}</p></div>`:''}).join('')}</div></div>`;
}
function render(){
 if(s.join){nav.innerHTML='';
  root.innerHTML=s.open?`<form id="join" class="card stack narrow"><h2>À toi de jouer !</h2><label>Prénom ou pseudo<input name="name" required maxlength="22" autocomplete="given-name"></label><input type="hidden" name="icon" value="0"><div class="avatars">${icons.map((x,i)=>btn('avatar',x,'alt '+(i?'':'selected'),'data-id="'+i+'"')).join('')}</div><small>Ton pseudo, ton avatar et tes réponses seront visibles sur la TV. Tara peut traiter tes réponses et commenter ton score avec OpenAI. Évite les informations privées.</small><button>Rejoindre le salon</button></form>`:'<h2>Partie en cours. Attends le retour au salon.</h2>';return;
 }
 nav.innerHTML=tv?btn('sound',enabled?'Couper Tara':'Activer Tara · voix IA')+btn('full','Plein écran'):admin?`<a href="${link}&m=tv" target="_blank" rel="noopener">Ouvrir la TV ↗</a>`:name(s.me);
 nav.insertAdjacentHTML('beforeend',`<span class="badge">${room}</span>`);
 const ph=s.phase;
 if(ph!=='lobby'&&s.mode==='team'&&s.players.length===2)
  nav.insertAdjacentHTML('beforeend','<b>Test 1 contre 1</b>');
 let bar='';
 if(staff){
  if(tv&&ph==='lobby')bar+=btn('settings','Préparer le quiz →','');
  if(ph==='draw'||ph==='show')bar+=btn('next',ph==='draw'?'Lancer le quiz →':s.last?'Voir le podium →':s.challenge?'Lancer le défi →':'Suite →','');
  if(ph==='draw'&&config)bar+=btn('redraw','Remélanger');
  if((admin||ph==='show'||ph==='done')&&['lobby','draw','show','done'].includes(ph))bar+=btn('comment','✦ Micro à Tara');
  if(ph!=='lobby'&&(admin||ph==='done'))bar+=btn('lobby',ph==='done'?'Rejouer':'Retour au salon');
 }
 const main=ph==='lobby'?lobby():ph==='draw'?tag(s.comment)+teams()+rules:ph==='show'?results():ph==='done'?finish():play();
 root.innerHTML=`<div class="stack ${staff?'':'narrow'}">${bar?'<div class="line controls">'+bar+'</div>':''}${main}</div>`;
 roster();
}
function paintChoice(){
 const button=$('validate');if(!button)return;
 const closed=Date.now()+offset>=s.end;
 const invalid=s.type==='estimation'&&!/^\d{1,10}([.,]\d{1,4})?$/.test(choice.trim());
 button.disabled=closed||sending||!choice.trim()||invalid;
 button.textContent=sending?'Validation…':'Je valide ma réponse';
 $('draftNote').textContent=closed?'Temps écoulé':note||'Modifiable avant validation. À zéro, le dernier choix sauvegardé compte.';
 for(const b of root.querySelectorAll('[data-op="choice"]')){
  const value=s.choices[Number(b.dataset.id)];
  b.setAttribute('aria-pressed',String(choice===value));
  b.disabled=closed||sending||!!s.power?.remove?.includes(value);
 }
 if($('answer'))$('answer').elements.value.readOnly=closed||sending;
}
function edit(value,delay=0){
 if(sending||!s.can||s.phase!=='live'||s.own!=null||Date.now()+offset>=s.end)return;
 choice=value;
 clearTimeout(saveTimer);
 const step=s.step,number=seq=Math.max(seq+1,Date.now());
 const invalid=s.type==='estimation'&&value.trim()&&!/^\d{1,10}([.,]\d{1,4})?$/.test(value.trim());
 note=invalid?'Nombre incomplet, saisis un nombre sans unité.':'Sauvegarde…';
 paintChoice();
 const save=async()=>{
  if(s.step!==step||s.own!=null||number!==seq)return;
  try{
   const v=await call('draft',{value:invalid?'':value.trim(),seq:number});
   if(s.step!==step||s.own!=null||number!==seq)return;
   if(!invalid)note=v.draft?.value?'✓ Sauvegardé · modifiable jusqu’à validation ou fin du chrono.':'Choix effacé.';
  }catch{
   if(s.step!==step||s.own!=null||number!==seq)return;
   note='Modification non sauvegardée. Réessaie ou valide directement.';
  }
  paintChoice();
 };
 if(delay&&s.end-Date.now()-offset>1300)saveTimer=setTimeout(save,delay);
 else save();
}
async function confirmAnswer(){
 if(locked||sending||!$('validate')||$('validate').disabled)return;
 sending=true;paintChoice();
 try{await act('answer',{value:choice.trim()})}
 finally{sending=false;paintChoice()}
}
document.addEventListener('input',e=>{
 if(e.target.form?.id==='answer')edit(e.target.value,260);
});
function accept(v){
 const old=s;
 const key=x=>JSON.stringify([x?.step,x?.me,x?.open,x?.own,x?.power,x?.bet,x?.challenge]);
 s=v;offset=(v.now||Date.now())-Date.now();
 if(!old||key(old)!==key(v)){
  if(old?.step!==v.step||old?.me!==v.me){
   if(saveTimer)clearTimeout(saveTimer);
   choice=v.draft?.value||'';seq=v.draft?.seq||0;note=choice?'✓ Sauvegardé · encore modifiable.':'';
  }
  if(v.power?.remove?.includes(choice)){
   choice='';seq++;note='Choix retiré par le 50/50. Sélectionne une autre réponse.';
  }
  render();
  if($('answer'))$('answer').elements.value.value=choice;
  paintChoice();
  if(old?.step!==v.step){window.scrollTo(0,0);autoAt=0;stopVoice();speak()}
 }else if(v.phase==='lobby'&&JSON.stringify(old.players)!==JSON.stringify(v.players))roster();
 if($('statusList'))$('statusList').innerHTML=s.sides.filter(x=>s.active.includes(x.id)).map(x=>
  `<span class="badge">${label(x)} ${s.mode==='team'?'· 👑 '+name(x.cap):''} ${s.confirmed?.includes(x.id)?'🟢 Validée':s.busy?'· Terminé':'🟠 En réflexion'}</span>`).join('');
 if($('pts'))$('pts').textContent=s.last?(s.stake!=null?'Mise · '+s.stake:''):s.points+' pts';
 if($('hints'))$('hints').textContent=s.hints.join(' · ');
 tick();
}
let enabled=false,ac,source,epoch=0;
function stopVoice(){
 epoch++;source?.stop();source=null;
 if(tv)window.speechSynthesis?.cancel();
 document.body.classList.remove('talking');
}
function localVoice(line){
 return new Promise(resolve=>{
  if(!window.speechSynthesis)return resolve();
  const u=new SpeechSynthesisUtterance(line);u.lang='fr-FR';
  const timer=setTimeout(()=>{speechSynthesis.cancel();resolve()},30000);
  u.onend=u.onerror=()=>{clearTimeout(timer);resolve()};speechSynthesis.speak(u);
 });
}
async function speak(){
 if(!tv||!enabled||!['read','show','draw','lobby','done'].includes(s?.phase))return;
 const id=epoch,read=s.phase==='read';
 const line=read?s.title:s.phase==='show'?'La bonne réponse était '+s.answer+'. '+s.explain+' '+s.comment:s.comment;
 document.body.classList.add('talking');
 try{
  const {pcm}=await call('audio');
  if(id!==epoch)return;
  if(!pcm||ac?.state!=='running')throw Error();
  const data=new Int16Array(Uint8Array.from(atob(pcm),x=>x.charCodeAt(0)).buffer);
  const buffer=ac.createBuffer(1,data.length,24000),out=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)out[i]=data[i]/32768;
  source=ac.createBufferSource();source.buffer=buffer;source.connect(ac.destination);
  await new Promise(resolve=>{source.onended=resolve;source.start()});
 }catch{
  if(id!==epoch)return;
  warn('Voix de secours du navigateur');await localVoice(line);
 }
 if(id!==epoch)return;
 document.body.classList.remove('talking');source=null;
 if(read)act('go');
}
function tick(){
 if(!s||!['live','bet'].includes(s.phase))return;
 const left=Math.max(0,s.end-Date.now()-offset),secs=Math.ceil(left/1000);
 const ready=left===0||s.received===s.active.length;
 if(ready)paintChoice();
 $('clock').textContent=ready?'Terminé':secs+' s';
 $('time').max=s.phase==='bet'?30:s.seconds;$('time').value=left/1000;
 $('count').textContent=ready?(s.phase==='bet'?'Mises closes':'Tara corrige…'):s.received+' / '+s.active.length+(s.phase==='bet'?' mises':' réponses');
 if(tv&&enabled&&ac&&secs<=5&&!ready&&beepAt!==secs){
  beepAt=secs;const o=ac.createOscillator(),gain=ac.createGain();gain.gain.value=.04;o.frequency.value=740;
  o.connect(gain);gain.connect(ac.destination);o.start();o.stop(ac.currentTime+.09);
 }
 if(staff&&ready&&!s.busy&&!locked&&Date.now()>autoAt){
  autoAt=Date.now()+3200;act(s.phase==='bet'?'closeBet':'grade',{},true);
 }
}
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,data=new FormData(f),v=Object.fromEntries(data);
 if(f.id==='home'){
  const code=v.code.toUpperCase().trim();
  if(v.password)return act(code?'login':'create',{password:v.password,room:code});
  location.href='/quiz?r='+encodeURIComponent(code);return;
 }
 if(f.id==='setup'){
  config={...v,cats:data.getAll('cats')};
  for(const k of ['count','level','style','seconds'])config[k]=Number(v[k]);
  return act('draw',config);
 }
 if(f.id==='join')return act('join',{name:v.name,icon:Number(v.icon)});
 if(f.id==='wager')return act('bet',{amount:Number(v.amount)});
 if(f.id==='answer')confirmAnswer();
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-op]');if(!b)return;
 const {op,id,key,ref}=b.dataset;
 switch(op){
 case 'settings':
  $('settings').hidden=!$('settings').hidden;
  $('invite').hidden=!$('settings').hidden;
  b.textContent=$('settings').hidden?'Préparer le quiz →':'Afficher le QR code';
  window.scrollTo(0,0);return;
 case 'avatar':$('join').elements.icon.value=id;document.querySelector('.avatars .selected')?.classList.remove('selected');b.classList.add('selected');return;
 case 'copy':try{await navigator.clipboard.writeText(location.origin+link);warn('Lien copié')}catch{prompt('Lien',location.origin+link)}return;
 case 'sound':
  enabled=!enabled;stopVoice();b.textContent=enabled?'Couper Tara':'Activer Tara · voix IA';
  if(enabled){try{ac??=new AudioContext();await ac.resume()}catch{}speak()}return;
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();return;
 case 'remove':if(confirm('Retirer ce joueur ?'))act(op,{ref});return;
 case 'lobby':if(s.phase!=='done'&&!confirm('Arrêter la partie et effacer les scores ?'))return;break;
 case 'correct':return act(op,{id:Number(id)});
 case 'redraw':return act('draw',config);
 case 'joker':if(key==='duel'){$('duels').hidden=!$('duels').hidden;return}return act(op,{name:key});
 case 'challenge':return act('joker',{name:'duel',target:Number(id)});
 case 'choice':return edit(s.choices[Number(id)]);
 case 'validate':return confirmAnswer();
 }
 act(op);
});
if(!room||(staff&&!host))start();
else{document.body.classList.toggle('tv',tv);root.textContent='Connexion…';poll();setInterval(poll,1450);setInterval(tick,160)}
})();
