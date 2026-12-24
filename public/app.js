
'use strict';
const $=s=>document.querySelector(s),root=$('#root'),nav=$('#nav');
const esc=x=>String(x??'').replace(/[<>"'&]/g,z=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[z]));
const icons=Array.from('🦁🦋🐯🦊🐺🐼🦅🐨🐙🦉🐧🦌');
const colors=['#ffc47c','#b8a5ff','#ff9991','#f5b88e','#bbd8fc','#ebe7ff','#bde59d','#fdaecf','#f3abdc','#f3d37f','#9cead7','#e4b58b'];
const reactions=['😂','😭','❤️','🔥','👏','🤡'];
const scenes=[
 ['✈️ Bloqués à Bali','Vous êtes à Bali. Le vol part dans une heure et personne n’a réservé les billets retour. Que faites-vous ?'],
 ['🎄 Noël catastrophe','Toute la nourriture du réveillon a disparu. Les invités sonnent déjà à la porte.'],
 ['💰 Le jackpot','Vous avez gagné dix millions au loto avec un ticket commun. Qui décide du partage ?'],
 ['🏝️ Sur une île','Sur une île déserte, vous avez une valise, un chargeur et un poulet. Comment vous organisez-vous ?'],
 ['🏠 Sous le même toit','Vous devez vivre un an ensemble. Décidez du règlement et de la répartition des chambres.'],
 ['🇨🇲 Retour au pays','Vous avez 100 millions de FCFA pour monter une entreprise au Cameroun. Que lancez-vous ensemble ?'],
 ['💍 Mariage express','Un mariage à organiser pour demain, 200 invités et 500 euros de budget.'],
 ['🚔 Au poste','Au commissariat, expliquez pourquoi votre voiture transportait 45 sapins à trois heures du matin.'],
 ['🍗 Dernier morceau','Le dernier poulet braisé a disparu. Sur la table, un seul indice, une serviette pleine de sauce.'],
 ['🚀 La start-up','Vous avez 24 heures pour monter un business rentable avec 50 euros et un minibus.']
];
const prompts=[
 ['role','Dans le groupe, tu es…',['Le comique','Le stratège','Le moteur du groupe','Le fin observateur','Le provocateur','Le diplomate']],
 ['phrase','Ton expression culte ?','« C’est comment même ? »',65],
 ['fault','Ton petit défaut ?',['Toujours avoir raison','Être en retard','Trop parler','Tout prendre à cœur','Compter chaque sou','Rire de tout']],
 ['bad','Ta mauvaise foi sur 10 ?','range'],
 ['tactic','En cas de galère, tu préfères…',['Proposer une solution','Trouver le responsable','Faire une blague','Laisser faire les autres','Prendre le contrôle','Dramatiser']],
 ['cash','Ton rapport à l’argent ?',['Je profite','Je négocie tout','Je cherche à investir','J’aime partager','Qui paie ?','Je ne regarde jamais le solde']],
 ['topic','Ton sujet favori ?','Le foot, la cuisine, les voyages…',60],
 ['story','Une anecdote à ressortir ce soir ?','Facultatif · seulement si tu veux la partager',140],
 ['style','Le ton de ton double ?',['Doux et bienveillant','Taquin et complice','Sarcastique','Théâtral et extravagant']],
 ['avoid','Un sujet à éviter ?','Facultatif · un thème général suffit',90]
];
const art=`<svg class="art" viewBox="0 0 390 176" aria-hidden="true">
<path fill="#dfff82" id="spark" d="M37 67Q39 91 56 93Q39 95 37 119Q35 95 18 93Q35 91 37 67"/>
<use href="#spark" transform="translate(331 -30) scale(.67)"/><use href="#spark" transform="translate(159 -22) scale(.4)"/>
<g transform="rotate(-10 129 107)"><path fill="#bba9ff" d="M61 155V96a68 65 0 0 1 136 0v59l-24-11-23 13-21-13-22 13-23-13Z"/>
<g fill="#191532"><ellipse cx="121" cy="93" rx="8" ry="15"/><ellipse cx="158" cy="93" rx="8" ry="15"/></g>
<path d="M126 118q13 14 26 0" fill="none" stroke="#191532" stroke-width="6" stroke-linecap="round"/>
<path d="M72 54Q73 0 29 24Q91 -17 163 47" fill="#fc786c"/><circle cx="31" cy="25" r="13" fill="#fff5df"/><path d="M68 58q44-25 98-10" fill="none" stroke="#fff5df" stroke-width="19" stroke-linecap="round"/></g>
<g transform="rotate(10 254 110)"><path fill="#ff9388" d="M190 151v-43a70 64 0 0 1 140 0v43l-23-10-24 13-23-12-24 12-23-12Z"/>
<path d="M215 96q10-16 20 0m18 0q11-16 21 0" fill="none" stroke="#201732" stroke-width="7" stroke-linecap="round"/>
<path fill="#211732" d="M223 110h46q-24 39-46 0"/><path d="M240 40q22-38 49-21l19 33" fill="#e1ff80"/><circle cx="289" cy="18" r="11" fill="#fff5df"/><path d="M231 46l75 11" stroke="#e1ff80" stroke-width="20" stroke-linecap="round"/></g></svg>`;
const face=i=>`<span class="face" style="--c:${colors[i%12]}">${icons[i%12]}</span>`;
const btn=(a,t,c='alt',arg='')=>`<button type="button" class="${c}" data-act="${a}" data-arg="${esc(arg)}">${t}</button>`;
const tag=(t,w=false)=>`<span class="tag ${w?'warn':''}">${t}</span>`;
const options=arr=>arr.map((t,i)=>`<option value="${i}">${esc(t)}</option>`).join('');
const format=s=>s.roster.filter(p=>p.ready).length+' / '+s.roster.length+' prêts';
let q=new URLSearchParams(location.search),room=(q.get('r')||'').toUpperCase(),mode=q.get('m')||'player';
let host=localStorage.getItem('host:'+room),player=localStorage.getItem('player:'+room);
let domain=localStorage.getItem('domain:'+room)||location.origin,participate=()=>domain+'/?r='+room;
let data,oldKey='',busy=false,ticking=false,timer,step=0,answers={},icon=0,sound=false,lastCount=-1,lastN='',requestN=0,rendered=0;
const go=(r,m='player')=>location.assign('/?r='+encodeURIComponent(r)+'&m='+m);
function note(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,4400)}
function ding(){
  if(!sound)return;
  try{const c=new AudioContext(),o=c.createOscillator(),v=c.createGain();o.connect(v);v.connect(c.destination);
    o.frequency.value=660;v.gain.value=.06;v.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.32);o.start();o.stop(c.currentTime+.34);o.onended=()=>c.close()}catch{}
}
async function raw(op,args={}){
  const res=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',
    body:JSON.stringify({op,room,player:mode==='player'?player:undefined,host:mode==='player'?undefined:host,round:data?.round,...args}),
    signal:AbortSignal.timeout(36000)});
  const s=await res.json();if(!res.ok)throw Error(s.error);return s;
}
async function update(op='state',args={}){
  const n=++requestN;
  try{
    const s=await raw(op,args);
    if(op==='profile'){signature='';editing=false}
    if(s.deleted){localStorage.removeItem('host:'+room);location.assign('/');return}
    if(n>=rendered){rendered=n;data=s;paint()}
    return true;
  }catch(e){note(e.name==='Error'?e.message:'Connexion interrompue. Nouvelle tentative automatique.');return false}
}
function home(admin=false){
  nav.innerHTML=btn(admin?'home':'admin',admin?'Jouer':'Organiser','alt tiny');
  root.innerHTML=`<div class="home"><section class="hero">${art}<h1 class="title">Les <i>Doubles.</i></h1>
   <p>Crée ton double IA. Regarde-le improviser avec tes amis. Sauras-tu les reconnaître ?</p></section>
   <section class="card stack"><div class="eyebrow">01 · Qui suis-je ? &nbsp; / &nbsp; 02 · Le traître de Noël · 03 · Décollage</div>
   ${admin?`<h2>Aux commandes</h2><form id="create" class="stack">
   <label>Clé de l’organisateur<input id="password" type="password" autocomplete="off" required></label>
   <button>Créer le salon</button>${btn('demo','Répétition · 8 doubles fictifs','purple')}
   <hr><label>Reprendre ou piloter sur mobile<input class="code" maxlength="6" id="resume" placeholder="CODE"></label>
   ${btn('login','Reprendre avec la même clé')}</form>`:
    `<h2>Entre dans la partie</h2><form id="enter" class="stack"><label>Code à l’écran<input id="code" class="code" required maxlength="6" minlength="6" placeholder="· · · · · ·" autocomplete="off"></label>
    <button>Rejoindre le salon →</button></form><hr>${btn('admin','Je suis l’organisateur','alt wide')}<small>Sans compte · Environ deux minutes de préparation</small>`}</section></div>`;
}
function join(){
  return `<section class="card stack narrow">${tag('Salon '+room)}<h1>À toi de jouer.</h1>
  <form class="stack" id="join"><label>Ton prénom ou pseudo<input required id="name" maxlength="22" placeholder="Lou" autocomplete="off"></label>
  <div>Choisis ton avatar</div><div class="icons">${icons.map((a,i)=>btn('avatar',a,'alt '+(i===icon?'selected':''),i)).join('')}</div>
  <small>Humour bienveillant. Tes réponses servent à faire parler ton double et peuvent ressortir en public. En mode IA, les éléments utiles sont transmis à OpenAI. Évite les infos sensibles. Salon accessible 24 h.</small>
  <button>Créer mon double →</button></form></section>`;
}
function quiz(){
  const [key,title,values,max]=prompts[step],v=answers[key];
  return `<section class="stack narrow"><div class="row">${face(myPlayer().icon)}<strong>${esc(myPlayer().name)} IA</strong><span class="stretch"></span>${tag((step+1)+' / 10')}</div>
  <progress max="10" value="${step+1}"></progress><section class="card stack">
  <h2>${esc(title)}</h2>${Array.isArray(values)?values.map((t,i)=>btn('answer',t,'choice alt '+(v===i?'selected':''),i)).join(''):
  `<form id="answer" class="stack">${values==='range'?`<input type="range" min="0" max="10" value="${v??5}" id="field"><div class="line between">😇 <b id="score">${v??5} / 10</b> 😈</div>`:
  `<input id="field" placeholder="${esc(values)}" maxlength="${max}" value="${esc(v)}" ${['story','avoid'].includes(key)?'':'required'} autocomplete="off">`}
  <button>${step===9?'Voir mon portrait':'Continuer →'}</button></form>`}
  ${step?btn('back','← Retour','alt tiny'):''}</section></section>`;
}
function myPlayer(){return data.roster.find(p=>p.ref===data.own?.ref)}
function playerLobby(s){
  const p=s.own,me=myPlayer();
  if(!p.a||editing)return quiz();
  const friends=s.roster.filter(x=>x.ref!==p.ref&&!p.sent.includes(x.ref));
  return `<div class="narrow stack"><section class="card stack">
   <div class="row">${face(me.icon)}<h2 style="margin:0">${esc(me.name)} IA</h2></div>
   ${p.ready?tag('Prêt · Regarde la télévision'):tag('Portrait à valider',true)}
   <div>${esc(p.portrait)}</div><h3>« ${esc(p.a.phrase)} »</h3>
   <small>Mauvaise foi · ${p.a.bad}/10</small>
   ${p.ready?'':btn('ready','C’est tout moi !','wide')}${btn('edit','Modifier mon double','alt tiny')}</section>
   <section class="card stack"><h3>Ce que mes amis proposent</h3>
   ${p.offers.map(o=>`<div><b>${esc(o.from)}</b> · ${esc(o.text)}<div class="line">${btn('accept','Accepter','tiny',o.key)}${btn('decline','Refuser','alt tiny',o.key)}</div></div>`).join('')||'<small>Aucune suggestion en attente.</small>'}
   ${p.accepted.map(t=>`<div class="good">✓ ${esc(t)}</div>`).join('')}
   <small>Ton double n’utilise que ce que tu acceptes.</small></section>
   ${friends.length?`<form class="card stack" id="offer"><h3>Un trait pour un ami</h3><select id="friend">${friends.map(x=>`<option value="${x.ref}">${esc(x.name)}</option>`).join('')}</select>
   <input required maxlength="90" id="trait" placeholder="Parle de foot même au réveillon…"><button class="purple">Proposer en privé</button></form>`:''}
   ${tag(format(s))}</div>`;
}


function qr(){
  const q=qrcode(0,'M');q.addData(participate());q.make();
  return `<div class="qr">${q.createSvgTag(5,12)}</div>`;
}
function people(s){
  return `<div class="grid">${s.roster.map(p=>`<div class="person">${face(p.icon)}<strong>${esc(p.name)} IA</strong>
    <small class="${p.ready?'good':'gold'}">${p.ready?'✓ Prêt':'En préparation'}</small><br><small>${p.online?'● En ligne':'○ Absent'}</small></div>`).join('')}</div>`;
}
function displayLobby(s){
  return `<div class="lobby"><section class="card center stack"><h2>Scanne pour jouer</h2>${qr()}
    <strong class="code">${esc(room)}</strong><small style="overflow-wrap:anywhere">${esc(domain)}</small></section>
    <section class="stack"><div class="eyebrow">01 &nbsp; / &nbsp; Qui suis-je ?</div><h1>${s.open?'On se retrouve ici.':'Le salon est fermé.'}</h1>
    <div class="line">${tag(format(s))}${tag(s.online+' en ligne')}${s.demo?tag('Démo sans IA',true):''}</div>
    ${people(s)}${!s.roster.length?art:''}</section></div>`;
}
const phaseNames={lobby:'Salon',play:'En direct',pause:'Pause',vote:'Vote',break:'Entracte',results:'Résultats'};
function messages(s,phone=false){
  const subset=phone?s.chat.slice(-3):s.chat;
  return `<div class="feedwrap"><div class="feed">${subset.map(m=>`<div class="${m.icon<0?'event':'bubble'}" style="--c:${colors[m.icon]}">
  ${m.icon<0?'⚡ ':face(m.icon)}<div class="body"><strong>${esc(m.author)}${m.human?' · Joker humain':''}</strong>${esc(m.text)}
  <div class="reactions">${reactions.map((e,i)=>phone?btn('react',e+' '+(m.reactions[i]||''),m.mine===e?'selected':'',m.n+'|'+i):m.reactions[i]?`<span>${e} ${m.reactions[i]}</span>`:'').join('')}</div></div></div>`).join('')||'<p class="center">Les doubles préparent leur entrée…</p>'}</div></div>`;
}
function results(s){
  if(s.traitor){
    const {suspects,outcome}=s.verdict, culprit=suspects.find(p=>p.guilty);
    return `<section class="stack narrow"><div class="eyebrow">🕵🏾 Le traître de Noël · Verdict</div>
      <h1>${esc(culprit.name)} IA</h1><h2>${outcome}</h2>
      <div class="card stack">${suspects.map(p=>`<div class="row">${face(p.icon)}<b class="stretch">${esc(p.name)} IA ${p.guilty?'· Traître':''}</b>${tag(p.count+' voix',p.guilty)}</div>`).join('')}</div>
      <small>Le traître devait éviter d’arriver seul en tête des votes.</small></section>`;
  }
  return `<div class="stack"><h1>Bas les masques !</h1><div class="split"><section class="card stack"><h2>Qui était qui ?</h2>
  ${s.key.map((name,i)=>`<div class="row">${face(i%12)}<b class="stretch">${s.aliases[i]}</b><span>${esc(name)} IA</span></div>`).join('')}</section>
  <section class="card stack"><h2>Le classement</h2>${s.rank.map((p,i)=>`<div class="row"><strong class="stretch">${i===0?'🏆 ':''}${esc(p.name)}</strong>${tag(p.points+' pts')}</div>`).join('')||'<p>Aucun bulletin.</p>'}
  <small>100 points par ami reconnu. Ton propre double ne compte pas.</small></section></div></div>`;
}
function banner(s){
  return `<div class="line between"><div class="line">${tag(phaseNames[s.phase],s.phase!=='play')}<b>${s.traitor?'🕵🏾 Le traître de Noël':s.secret?'Incognito':'Découverte'}</b></div>
  ${s.phase==='vote'?tag(s.votes+' votes reçus'):tag(s.turn+' / '+s.max+' répliques')}</div><div class="scene">${esc(s.scene)}</div>${s.traitor?`<strong>${esc(s.clue||'Un double ment. Repérez les contradictions avant le vote. Indice à mi-parcours !')}</strong>`:''}`;
}
function screen(s){
  if(s.phase==='lobby')return displayLobby(s);
  if(s.phase==='results')return results(s);
  return `<section class="stack">${banner(s)}${messages(s)}
  <div class="line between">${s.phase==='vote'?tag(s.traitor?'Qui ment ? Votez sur vos téléphones !':'À vos téléphones ! Associez les doubles aux prénoms.'):s.phase==='break'?tag('Fin de la découverte · Place aux masques'):s.phase==='pause'?tag('En pause',true):`<b>${s.thinking?esc(s.thinking)+' écrit…':'✦ À suivre…'}</b>`}
   <small>${s.demo?'Répétition · Répliques locales':!s.live?'Mode sans IA':s.fallback?'Répliques de secours utilisées':''}</small></div></section>`;
}
function phone(s){
  const p=s.own;
  if(s.phase==='lobby')return playerLobby(s);
  if(s.phase==='results')return results(s);
  if(s.phase==='vote'&&p.playing&&!p.voted){
    const choices=s.roster.filter(x=>x.playing).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>`<option value="${p.ref}">${esc(p.name)}</option>`).join('');
    if(s.traitor)return `<form class="stack card narrow" id="vote">
      <div class="eyebrow">🕵🏾 Le traître de Noël</div><h2>Qui a menti ?</h2>
      <p>${esc(s.clue)}</p><label>Ton suspect<select required id="suspect"><option value="">Choisir un double</option>${choices}</select></label>
      <small>Même ton double peut être coupable. Vote unique et secret. En cas d’égalité en tête, le traître gagne.</small>
      <button>Valider mon accusation</button></form>${messages(s)}`;
    return `<form class="stack card narrow" id="vote"><h2>À toi de deviner</h2><p>Un prénom différent par masque, toi compris. Seuls les autres rapportent des points.</p>
     ${s.aliases.map((t,i)=>`<div class="row">${face(i%12)}<b class="stretch">${t}</b><select aria-label="${t}" style="width:49%" required id="v${i}"><option value="">Qui ?</option>${choices}</select></div>`).join('')}
     <button>Valider mon vote</button></form>`;
  }
  return `<div class="stack narrow">${banner(s)}
   ${s.phase==='vote'?tag(p.voted?'Vote enregistré !':'Regarde la TV'):''}
   ${s.phase==='play'&&!s.secret&&!s.traitor&&p.playing?`<section class="card stack">
    ${p.hint?tag('Instruction reçue · En attente'):''}
    ${s.live&&p.hints&&!p.hint?`<form id="hint" class="stack"><label>🎧 Oreillette · ${p.hints} restantes<input id="hintText" required maxlength="120" placeholder="Défends Lou…"></label><button>Souffler à mon double</button></form>`:''}
    ${!p.used&&!p.hint?`<details id="human"><summary>Joker humain · 1 disponible</summary><form id="joker" class="stack"><input maxlength="180" required id="jokerText" placeholder="Ma prochaine réplique…"><button class="purple">Prendre la parole</button></form></details>`:''}
    ${p.used?'<small>Joker utilisé</small>':''}</section>`:''}
   ${s.secret?'<small>Masques en place. Observe les tics de langage !</small>':''}${messages(s,true)}</div>`;
}
const cases=[
  ['🎁 Le casse du réveillon','À minuit, les cadeaux ont été remplacés par des boîtes de sardines. Un seul double a fait le coup. Où étiez-vous au douzième coup de minuit ?'],
  ['🍗 Le poulet disparu','À minuit, quelqu’un a vendu tout le poulet braisé du réveillon au voisin. Il reste un ticket de caisse et une tong. Confrontez vos alibis.'],
  ['🎤 Le vocal de la honte','À minuit, un double a envoyé le karaoké du réveillon à toute la famille. Le téléphone était près du sapin. Qui y avait accès ?']
];
function startPanel(s){
  const ready=s.roster.filter(p=>p.ready).length;
  return `<div class="stack"><section class="card stack">
    <div class="eyebrow">03 · Coopération · 3 doubles minimum</div><h2>🚀 Mission Noël</h2>
    <p>20 tours pour décoller ensemble. Un manuel partagé, une panne surprise et trois essais. Ouvre la TV avant le départ.</p>
    <small>${ready} doubles prêts · Tous participent à chaque tour. Jusqu’à ${ready*20} décisions IA par essai hors interruptions. Les téléphones donnent accès aux secours.</small>
    <label>Temps de lecture par message<select id="pace"><option value="4">4 secondes · Dynamique</option><option selected value="5">5 secondes · Normal</option><option value="7">7 secondes · Tranquille</option><option value="9">9 secondes · Détente</option></select></label>
    ${btn('launch','Lancer le décollage','purple')}</section>
    <form class="card stack" id="start"><h2>Lancer une scène</h2>
    <label>Mode<select id="secret"><option value="no">1 · Découverte · Prénoms visibles</option><option value="yes" ${s.phase==='break'?'selected':''}>1 · Incognito · Deviner les doubles</option><option value="traitor">2 · 🕵🏾 Le traître de Noël</option></select></label>
    <small id="rules" hidden>3 doubles prêts minimum. Un coupable secret, un indice à mi-parcours et un vote par personne. En cas d’égalité en tête, le traître gagne.</small>
    <label>Scénario<select id="preset">${options(scenes.map(x=>x[0]))}<option value="free">✎ Scénario libre</option></select></label>
    <textarea id="scene" required maxlength="330" aria-label="Situation à jouer">${scenes[0][1]}</textarea>
    <div class="split"><label>Répliques<input type="number" id="max" min="4" max="60" placeholder="Auto · ${ready*4}" value="${s.demo?12:''}"></label>
    <label>Pause entre deux (s)<input type="number" id="speed" min="2" max="15" value="${s.demo?3:7}"></label></div>
    <small>Champ vide = 4 répliques par double prêt en moyenne. Sinon, saisis un total de 4 à 60. Un tour minimum par double. Laisse la télévision ou la console ouverte.</small>
    <button>▶ Lancer la scène</button></form></div>`;
}
function consoleView(s){
  const playing=['play','pause'].includes(s.phase);
  return `<div class="stack"><div class="line between"><h2>Ta console · ${room}</h2>${tag(phaseNames[s.phase])}</div>
   <div class="line">${tag(format(s))}${tag(s.online+' en ligne')}${tag(s.demo?'Démo sans appels IA':s.live?Math.max(0,s.cap-s.spent)+' décisions IA restantes sur '+s.cap:'Sans clé IA · Répliques locales',!s.live)}
   ${s.fallback&&s.live?tag(s.fallback+' réponses de secours',true):''}</div>
   <div class="line">${btn('screen','📺 Ouvrir la TV','purple')}${btn('copy','Copier le lien invité')}${btn('play','Jouer aussi')}</div>
   ${s.live&&s.spent>=s.cap?tag('Limite atteinte · Répliques locales',true):''}
   <div class="split"><section class="stack">
   ${s.phase==='lobby'?`<div class="card stack"><div class="line between"><h3>Invités</h3>${btn('toggle',s.open?'Fermer les entrées':'Rouvrir','alt tiny')}</div>
    ${s.roster.map(p=>`<div class="row">${face(p.icon)}<div class="stretch"><b>${esc(p.name)}</b><br><small>${p.ready?'✓ Prêt':'Prépare son double'} · ${p.online?'En ligne':'Absent'}</small></div>
    ${btn('reset','Refaire','alt tiny',p.ref)}${btn('remove','Retirer','danger tiny',p.ref)}</div>`).join('')||'<p>Ouvre la TV pour afficher le QR code.</p>'}</div>`:
    `<div class="card stack">${banner(s)}
    ${playing?`<div class="line">${btn(s.phase==='play'?'pause':'resume',s.phase==='play'?'Pause':'Reprendre','')}${btn('end',s.secret||s.traitor?'Passer au vote':'Terminer la scène')}</div>
    <form class="stack" id="event"><input id="news" required maxlength="200" placeholder="Nouvel événement…"><div class="line">${btn('chaos','🎲 Idée surprise','alt tiny')}<button class="tiny purple">Publier</button></div></form>`:''}
    ${s.phase==='vote'?btn('results',s.traitor?'Dévoiler le traître':'Dévoiler les identités',''):''}
    ${['results','break'].includes(s.phase)?btn('lobby','Rouvrir le salon'):''}
    </div>`}
   ${s.phase==='results'?results(s):''}
   <details id="hostHelp" class="card"><summary>Accès et fin de partie</summary><p>Sur ton téléphone, ouvre ${esc(domain)} puis Organiser. Entre la clé et le code ${room} pour reprendre la console. Lien public à tester en navigation privée.</p>
   ${btn('delete','Supprimer cette partie','danger')}</details></section>
   ${['lobby','break','results'].includes(s.phase)?startPanel(s):`<section class="card stack"><h3>Dernières interventions</h3>${s.chat.slice(-5).reverse().map(m=>`<div><b>${esc(m.author)}</b> · ${esc(m.text)} ${btn('hide','Masquer','alt tiny',m.n)}</div>`).join('')||'En attente…'}</section>`}</div></div>`;
}


let signature='',editing=false;
function paint(){
  const s=data;
  const key=[mode,s.phase,s.round,s.join,s.own?.ref,s.own?.ready,!!s.own?.a].join('|');
  const same=key===oldKey;
  const value=JSON.stringify(s);
  if(same&&value===signature)return;
  if(same&&document.activeElement?.matches('input,textarea,select')&&!busy&&mode!=='host')return;
  signature=value;oldKey=key;
  const focus=same?document.activeElement?.id:null;
  const offset=focus?document.activeElement.selectionStart:null;
  const keep={};
  if(same)root.querySelectorAll('input,textarea,select,details').forEach(e=>{
    if(e.id)keep[e.id]=e.tagName==='DETAILS'?e.open:e.value;
  });
  const changed=lastN!==s.chat?.at(-1)?.n,count=s.roster?.length;
  if(lastCount!==-1&&(count>lastCount||changed&&s.chat?.length))ding();
  lastCount=count;lastN=s.chat?.at(-1)?.n;
  root.className=mode==='tv'?(s.flight?'tele mission':'tele'):'';
  nav.innerHTML=mode==='tv'?btn('sound',sound?'🔊 Son':'🔇 Son','alt tiny')+btn('full','⛶ Plein écran','alt tiny'):tag(room);
  if(s.flight&&mode==='tv'){renderFlight(s);if(!same)window.scrollTo(0,0);return}
  const oldScroll=$('.feedwrap')?.scrollTop;
  root.innerHTML=s.join?(s.open?join():'<h2 class="center">Les entrées sont fermées.</h2>'):
     s.flight?(mode==='host'?flightHost(s):flightPhone(s)):
     mode==='tv'?screen(s):mode==='host'?consoleView(s):phone(s);
  if(keep.secret==='traitor'&&$('#preset'))configureScene(true);
  for(const [id,v] of Object.entries(keep)){
    const e=document.getElementById(id);
    if(!e)continue;
    if(e.tagName==='DETAILS')e.open=v;else if(e.tagName!=='SELECT'||[...e.options].some(x=>x.value===v))e.value=v;
  }
  if(focus&&document.getElementById(focus)){
    const el=document.getElementById(focus);
    el.focus({preventScroll:true});
    if(offset!=null)el.setSelectionRange(offset,offset);
  }
  if(!same)window.scrollTo(0,0);
  if(changed)root.querySelector('.feed > :last-child')?.classList.add('arrive');
  const wrap=$('.feedwrap');
  if(wrap)wrap.scrollTop=changed||oldScroll===undefined?wrap.scrollHeight:oldScroll;
}
async function auth(op,demo=false){
  const password=$('#password').value;
  if(!password)return note('Saisis ta clé organisateur.');
  const result=await raw(op,{password,demo,room:$('#resume').value.trim().toUpperCase()});
  localStorage.setItem('host:'+result.room,result.host);
  localStorage.setItem('domain:'+result.room,result.domain||location.origin);
  go(result.room,'host');
}
async function nextAnswer(v){
  const [key]=prompts[step];answers[key]=v;
  if(step<9){step++;root.innerHTML=quiz();window.scrollTo(0,0)}
  else {editing=false;if(await update('profile',{a:answers}))step=0;else editing=true}
}
async function act(a,arg,button){
  switch(a){
    case 'launch':if(confirm('Lancer la mission avec tous les doubles prêts ?'))return update('start',{flight:true,pace:+val('pace')});return;
    case 'repair':case 'sos':if(confirm('Utiliser cette aide pour tout l’équipage ?'))return update(a);return;
    case 'admin':return home(true);
    case 'home':return home();
    case 'demo':return auth('create',true);
    case 'login':return auth('login');
    case 'avatar':icon=+arg;document.querySelectorAll('.icons button').forEach(x=>x.classList.toggle('selected',x===button));return;
    case 'answer':return nextAnswer(+arg);
    case 'back':step--;root.innerHTML=quiz();return;
    case 'accept':case 'decline':return update(a,{key:arg});
    case 'edit':answers={...data.own.a};step=0;editing=true;
      if(data.own.ready&&!await update('edit')){editing=false;return}
      root.innerHTML=quiz();return;
    case 'play':window.open('/?r='+room,'_blank','noopener');return;
    case 'screen':window.open('/?m=tv&r='+room,'_blank','noopener');return;
    case 'sound':sound=!sound;button.textContent=sound?'🔊 Son':'🔇 Son';ding();return;
    case 'full':return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
    case 'copy':try{await navigator.clipboard.writeText(participate());note('Lien invité copié.')}catch{prompt('Copie ce lien',participate())}return;
    case 'react':{const [n,i]=arg.split('|');return update(a,{n,emoji:reactions[i]})}
    case 'hide':return update(a,{n:arg});
    case 'reset':case 'remove':if(confirm('Confirmer cette action sur le double ?'))await update(a,{ref:arg});return;
    case 'end':case 'results':if(confirm(a==='end'?(data.flight?'Interrompre cet essai ?':'Arrêter la discussion ?'):'Fermer les votes et révéler les identités ?'))await update(a);return;
    case 'delete':if(prompt('Pour supprimer toute la partie, recopie '+room)===room)await update(a,{confirm:room});return;
    case 'chaos':{
      const events=['Un vocal vient de partir par erreur dans le groupe familial.','Il reste 2 % de batterie sur le dernier téléphone.','Un inconnu propose son aide en échange d’une chanson en public.','Quelqu’un a coché « paiement en douze fois » pour tout le groupe.','La seule personne qui connaît le plan vient de s’endormir.','Un enfant de six ans vient de trouver la solution.'];
      $('#news').value=events[Math.floor(Math.random()*events.length)];return;
    }
    default:return update(a);
  }
}
function val(id){return document.getElementById(id).value.trim()}
async function submit(id){
  switch(id){
    case 'enter':return go(val('code').toUpperCase());
    case 'create':return auth('create');
    case 'join':return update('join',{name:val('name'),icon});
    case 'answer':return nextAnswer(step===3?+val('field'):val('field'));
    case 'start':return update('start',{traitor:val('secret')==='traitor',auto:!val('max'),scene:val('scene'),secret:val('secret')==='yes',speed:+val('speed'),max:+val('max')});
    case 'vote':return update('vote',data.traitor?{suspect:val('suspect')}:{answers:data.aliases.map((_,i)=>val('v'+i))});
    case 'offer':if(await update(id,{ref:val('friend'),text:val('trait')})){note('Suggestion envoyée.');if($('#trait'))$('#trait').value=''}return;
    case 'event':if(await update(id,{text:val('news')}))$('#news').value='';return;
    case 'hint':case 'joker':if(await update(id,{text:val(id+'Text')}))note('Reçu par ton double.');return;
  }
}
async function run(fn){
  if(busy)return;busy=true;
  try{await fn()}catch(e){note(e.name==='Error'?e.message:'Action impossible. Vérifie la connexion.')}finally{busy=false}
}
document.onclick=e=>{const b=e.target.closest('button[data-act]');if(b)run(()=>act(b.dataset.act,b.dataset.arg,b))};
document.onsubmit=e=>{e.preventDefault();run(()=>submit(e.target.id))};
document.oninput=e=>{if(e.target.type==='range')$('#score').textContent=e.target.value+' / 10'};
function configureScene(traitor){
  const pool=traitor?cases:scenes;
  $('#rules').hidden=!traitor;
  $('#preset').innerHTML=options(pool.map(x=>x[0]))+'<option value="free">✎ Scénario libre</option>';
  $('#scene').value=pool[0][1];
}
document.onchange=e=>{
  if(e.target.id==='secret'&&($('#rules').hidden===(val('secret')==='traitor')))configureScene(val('secret')==='traitor');
  if(e.target.id==='preset')$('#scene').value=(val('secret')==='traitor'?cases:scenes)[e.target.value]?.[1]||'';
};
async function refresh(){
  if(!busy&&!document.hidden)await update();
  setTimeout(refresh,mode==='player'?3200:2400);
}
async function tick(){
  if(!document.hidden&&!ticking&&!busy&&data?.phase==='play'){
    ticking=true;await update('tick');ticking=false;
  }
  setTimeout(tick,mode==='tv'?1100:2200);
}
if(!room&&q.get('vol')==='demo')replay();
else if(!room&&!q.has('admin')&&!q.has('jouer'))invitation();
else if(!room)home(q.has('admin'));
else if(!/^[A-Z2-9]{6}$/.test(room)||!['player','host','tv'].includes(mode)){home();note('Vérifie ton code.')}
else if(mode!=='player'&&!host){home(true);$('#resume').value=room}
else{
  if(mode==='player'&&!player){
    player=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
    localStorage.setItem('player:'+room,player);
  }
  root.innerHTML='<div class="center"><h2>Connexion au salon…</h2><a class="brand" href="/">Retour à l’accueil</a></div>';
  if(mode!=='player')tick();

  if(mode==='tv'&&navigator.wakeLock){
    const wake=()=>{if(!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};
    wake();document.addEventListener('visibilitychange',wake);
  }
  refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy)update()});
}


function invitation(){
  nav.innerHTML='<a href="/?admin=1">Organiser</a><a class="joinNow" href="/?jouer=1">Jouer →</a>';
  root.innerHTML=`<article class="noel">
  <section class="carte">
    <div class="dateNoel">Jeudi 24 décembre 2026</div>
    <h1>Réveillon<br><i>de Noël</i></h1>
    <p>Vous êtes chaleureusement invités à célébrer le réveillon de Noël avec nous ! 🎅🏽🎁</p>
    <div class="heure">✦ &nbsp; Dès <time datetime="2026-12-24T19:30:00+01:00">19h30</time> &nbsp; ✦</div>
    <svg viewBox="0 0 440 250" aria-hidden="true">
      <defs>
        <path id="etoile" d="M0-12 Q1-1 9 0 Q1 1 0 12 Q-1 1-9 0 Q-1-1 0-12" fill="#ffda86"/>
        <g id="paquet"><rect x="-32" y="-43" width="64" height="43" rx="3"/><rect x="-35" y="-48" width="70" height="10" rx="2"/><path d="M0 0V-48C-30-74-28-42 0-48C26-76 29-44 0-48" stroke="#ffe0a0" stroke-width="5" fill="none"/></g>
      </defs>
      <ellipse cx="220" cy="228" rx="185" ry="12" fill="#002c29"/>
      <use href="#etoile" x="81" y="106"/><use href="#etoile" x="359" y="66"/><use href="#etoile" x="302" y="124"/><use href="#etoile" x="158" y="55"/>
      <path d="M220 42Q200 87 166 100L191 102Q169 133 139 145L170 149Q151 179 110 196Q217 223 330 196Q293 179 270 149L301 145Q268 131 249 102L274 100Q240 84 220 42" fill="#318367"/>
      <path d="M220 42L220 209Q270 209 330 196Q293 179 270 149L301 145Q268 131 249 102L274 100Q240 84 220 42" fill="#20664f"/>
      <path d="M191 102Q234 110 264 90M161 131Q217 171 285 136M146 175Q220 205 293 174" fill="none" stroke="#ffda86" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>
      <path d="M220 5L226 25L247 24L230 37L237 57L220 45L203 57L210 37L193 24L214 25Z" fill="#ffcf70"/>
      <g fill="#fa6657"><circle cx="211" cy="81" r="7"/><circle cx="243" cy="126" r="9"/><circle cx="189" cy="162" r="8"/><circle cx="278" cy="188" r="8"/></g>
      <g fill="#ffda86"><circle cx="199" cy="121" r="6"/><circle cx="236" cy="167" r="6"/><circle cx="144" cy="84" r="3"/><circle cx="315" cy="83" r="3"/></g>
      <use href="#paquet" transform="translate(134 227) scale(1.16)" fill="#d74b43"/><use href="#paquet" transform="translate(188 233) scale(.68)" fill="#cb8538"/>
      <use href="#paquet" transform="translate(305 230) scale(.95)" fill="#bb3a3b"/><use href="#paquet" transform="translate(352 232) scale(.61)" fill="#528d73"/>
    </svg>
    <a class="joinNow" href="/?jouer=1">Rejoindre les jeux →</a>
  </section>
  <section class="programme">
    <h2>Au programme</h2>
    <ol>
      <li><span>🥂</span><div><h3>Accueil &amp; apéritif</h3><p>On trinque ensemble dès 19h30.</p></div></li>
      <li><span>🍽️</span><div><h3>Dîner de Noël</h3></div></li>
      <li><span>🎲</span><div><h3>Christmas Games</h3><p>Musique, danse, karaoké et bonne humeur ! Puis créez votre double IA sur votre téléphone pour trois manches sur grand écran.</p>
        <div class="manches">
         <p>🎭 <b>Qui suis-je ?</b> Reconnaissez vos amis derrière les répliques de leurs doubles masqués.</p>
         <p>🕵🏾 <b>Le traître de Noël</b> Écoutez les alibis et votez pour démasquer le coupable. Même votre double peut vous mentir !</p>
         <p>🚀 <b>Mission Noël</b> Aidez vos doubles à faire décoller la fusée et à rejoindre l’orbite en 20 tours.</p>
        </div></div></li>
      <li><span>🎁</span><div><h3>Secret Santa &amp; échange de cadeaux</h3><p>Un cadeau pour la personne que vous avez tirée au sort. Budget maximum de 20 €.</p></div></li>
      <li><span>📸</span><div><h3>Photos souvenirs</h3><p>Petits mots et vœux pour la nouvelle année.</p></div></li>
    </ol>
    <aside><b>Dress code</b> · Une petite touche de rouge, de blanc, de vert ou de doré pour être dans l’esprit de Noël. ❤️💚✨</aside>
    <a class="joinNow" href="/?jouer=1">Rejoindre les jeux →</a>
  </section></article>`;
}
