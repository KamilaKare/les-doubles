'use strict';
// Illustration vectorielle de la régie. Le même ciel reste monté entre les tours.
function spaceport(f){
  const stars=Array.from({length:210},(_,i)=>`<circle cx="${i*113%1200-300}" cy="${(i*i*31+57*i)%540}" r="${i%7===0?2:1}" opacity="${.25+i%5*.15}"/>`).join('');
  return `<div class="port" data-level="${f.stage}" data-state="${flightState(f)}">
  <svg viewBox="-300 0 1200 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Fusée de Noël sur sa trajectoire">
  <defs>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#090e2d"/><stop offset=".54" stop-color="#383580"/><stop offset="1" stop-color="#ff9e84"/></linearGradient>
    <linearGradient id="metal"><stop stop-color="#868ed5"/><stop offset=".33" stop-color="#fff"/><stop offset=".62" stop-color="#fffbef"/><stop offset="1" stop-color="#8586ca"/></linearGradient>
    <linearGradient id="paint"><stop stop-color="#ac284b"/><stop offset=".4" stop-color="#ff795d"/><stop offset="1" stop-color="#e73154"/></linearGradient>
    <linearGradient id="plume" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".27" stop-color="#fff28a"/><stop offset=".6" stop-color="#ff883c"/><stop offset="1" stop-color="#fd4166" stop-opacity="0"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#ffb57e"/><stop offset="1" stop-color="#ff8758" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="36" height="48" patternUnits="userSpaceOnUse"><path d="M0 0L36 48H0L36 0Z" fill="none" stroke="#525479" stroke-width="5"/></pattern>
    <g id="tree"><path d="M0 0L-14 40H-8L-23 64H-13L-30 90H30L13 64H23L8 40H14Z" fill="#192347"/><path d="M0 0L-10 30L0 25L10 30Z" fill="#c2dbfd"/></g>
  </defs>
  <rect x="-300" width="1200" height="560" fill="url(#night)"/>
  <rect class="void" x="-300" width="1200" height="560" fill="#080d29"/>
  <g fill="#fff">${stars}<path d="M92 101l3 13 13 3-13 3-3 13-3-13-13-3 13-3zM485 211l2 9 9 2-9 2-2 9-2-9-9-2 9-2z"/></g>
  <g transform="translate(24 44)"><circle cx="460" cy="106" r="44" fill="#ffeac1"/><path d="M428 76a44 44 0 0 0 60 64A45 45 0 0 1 428 76" fill="#ecbbbf"/></g>
  <g class="earth"><circle cx="300" cy="1140" r="749" fill="#3171ba" stroke="#83e9ff" stroke-width="12"/><path d="M-20 525Q240 360 620 490M85 552Q300 458 383 520" stroke="#d7f6ff" stroke-opacity=".55" fill="none" stroke-width="18"/></g>
  <g class="ground">
    <path d="M-300 365L-155 287 0 340 104 284 205 391 415 367 526 300 620 350 740 277 900 390V560H-300" fill="#515086"/>
    <path d="M-300 365L-155 287 0 340 104 284 173 357 109 327 94 339 77 320Z M467 336L526 300 620 350 537 334 513 324Z" fill="#ffe2e7"/>
    <path d="M-300 400L0 410Q90 359 244 435T600 390T900 378V560H-300" fill="#242c59"/>
    <use href="#tree" x="30" y="346"/><use href="#tree" x="72" y="380"/><use href="#tree" x="542" y="362"/><use href="#tree" x="590" y="340"/>
    <path d="M-300 440L0 437Q100 421 310 460T610 432T900 457V560H-300" fill="#c8d6fc"/>
    <g transform="translate(144 228) scale(.52)">
    <rect x="162" y="172" width="36" height="319" fill="url(#grid)" stroke="#212943" stroke-width="9"/>
    <path d="M180 169V119" stroke="#192347" stroke-width="5"/><circle cx="180" cy="120" r="6" fill="#ff544c"/>
    <path class="arm" d="M152 190H285V204H152ZM152 330H281V344H152Z" fill="#283253"/>
    <path d="M119 475H481L504 512H96Z" fill="#182042"/><path d="M144 490H454" stroke="#f8c46f" stroke-width="6" stroke-dasharray="14 12"/></g>
  </g>
  <g class="ship"><g class="shake">
    <g class="fire"><circle cx="300" cy="490" r="122" fill="url(#halo)"/><path d="M265 451Q262 514 300 634Q338 514 335 451" fill="url(#plume)"/><path d="M281 450L300 553 319 450Z" fill="#ffffdd"/></g>
    <path d="M265 417L252 461H348L335 417Z" fill="#31355a"/><path d="M258 445H342" stroke="#9ea7da" stroke-width="6"/>
    <path d="M266 313Q201 360 207 458L263 415H337L393 458Q399 360 334 313Z" fill="url(#paint)"/>
    <path d="M300 128Q228 202 262 429H338Q372 202 300 128Z" fill="url(#metal)"/>
    <path d="M300 128Q269 160 258 211Q300 198 342 211Q331 160 300 128M257 393H343L338 429H262Z" fill="url(#paint)"/>
    <circle cx="300" cy="263" r="36" fill="#69689a"/><circle cx="300" cy="263" r="29" fill="#14224d" stroke="#f1edfc" stroke-width="4"/>
    <path d="M281 259Q285 246 300 245" fill="none" stroke="#85def6" stroke-width="5" stroke-linecap="round"/>
    <path d="M300 310L306 328 324 333 306 339 300 357 294 339 276 333 294 328Z" fill="#e94053"/>
    <text x="300" y="381" text-anchor="middle" fill="#393357" font-size="15" font-weight="900">LD • 03</text>
  </g></g>
  <g class="smoke" transform="translate(144 228) scale(.52)" fill="#ffefe6">${Array.from({length:13},(_,i)=>`<circle cx="${120+i*30}" cy="${520+i%3*17}" r="${32+i%4*8}" style="animation-delay:-${i*.17}s"/>`).join('')}</g>
  <g class="blast"><circle cx="300" cy="300" r="230" fill="url(#halo)"/><path d="M300 90L334 240 475 155 380 295 519 355 351 348 386 497 283 370 154 459 223 318 96 233 252 245Z" fill="#ffa149"/><circle cx="300" cy="300" r="74" fill="#fff6ae"/></g>
  </svg><div class="beacon">✦ &nbsp; PÔLE NORD &nbsp; / &nbsp; LD–03</div></div>`;
}
function flightState(f){return f.over?(f.stage===4?'orbit':f.goal==='Vol interrompu'?'stop':'lost'):f.alarm?'alarm':'on'}
function instruments(s){
  const f=s.flight;
  const gauges=[['Coque',f.hull],['Carburant',f.fuel],['Énergie',f.energy],['Stabilité',f.balance],['Moteur',f.heat],['Tours restants',20-s.turn]];
  return `<div class="instruments">
    <div class="line between"><b class="eyebrow">Mission 03 · Essai ${f.attempt}/3</b>${tag(s.phase==='pause'?'Pause':f.over?'Fin de vol':f.busy?'Transmission…':'Tour '+s.turn+'/20',f.alarm)}</div>
    <h2 class="${f.alarm||f.over&&f.stage!==4?'red':''}">${f.progress?f.progress+' · ':''}${esc(f.goal)}</h2>
    <div class="stages">${['Allumage','Libération','Montée','Évasion'].map((t,i)=>`<span class="${f.stage>i?'done':f.stage===i?'now':''}">${t}</span>`).join('')}</div>
    <div class="meters">${gauges.map(([t,v],i)=>`<div><div>${t} <b>${Math.max(0,v)}${i===4?' °C':i===5?'':' %'}</b></div><i><em style="width:${Math.max(0,Math.min(100,i===5?v*5:v))}%;background:${(i===4?v>80:i===5?v<5:v<30)?'#ff826d':i===5?'#ffcd79':'#88efd7'}"></em></i></div>`).join('')}</div>
    <div class="board">${f.over?'Boîte noire':(f.brief?'Base · ':'')+f.board.map(esc).join('　·　')+(f.brief?'<br>'+esc(f.brief):'')}</div>
    <div class="history">${f.log.slice(-3).reverse().map(t=>`<div>${esc(t)}</div>`).join('')}</div>
  </div>`;
}
function awards(f){
  const r=f.report;
  return `<section class="prizes">${[['🏅 Commandes réussies',r.hero],['🧠 Pages partagées',r.brain],['🫣 Ordres ratés',r.risk],['🐢 Réponse la plus lente',r.slow]].filter(a=>a[1]).map(([t,name])=>`<div>${t}<br><b>${esc(name)} IA</b></div>`).join('')}</section>`;
}
// Ne jamais détacher le SVG entre deux tours, sinon le navigateur coupe les transitions.
function renderFlight(s){
  const sky=$('.port');
  if(!sky)root.innerHTML=flightTV(s);
  else{
    sky.dataset.level=s.flight.stage;
    sky.dataset.state=flightState(s.flight);
    $('.instruments').outerHTML=instruments(s);
    root.lastElementChild.outerHTML=flightFooter(s);
  }
  radio(s);
}
function flightTV(s){
  return `<div class="station">${spaceport(s.flight)}${instruments(s)}</div>${flightFooter(s)}`;
}
function flightFooter(s){
  const f=s.flight;
  return f.over?awards(f):`<section class="radio"><div class="eyebrow">● &nbsp; Radio de bord &nbsp; / &nbsp; ${s.demo?'Répétition':s.fallback?'Secours local utilisé':'Équipage'}</div>
    <div id="transmissions"></div></section>`;
}
// Le serveur cadence la diffusion commune à la TV et aux téléphones.
function radio(s){
  const target=$('#transmissions');
  if(!target)return;
  const m=s.chat.at(-1);
  target.innerHTML=m?`<div><b>${esc(m.author)}</b> &nbsp;${esc(m.text)}</div>`:'Équipage en place. En attente du premier signal…';
}
function flightPhone(s){
  const f=s.flight,p=s.own,role=f.team.find(a=>a.me);
  return `<div class="stack narrow">${instruments(s)}
    ${f.over?awards(f):`<section class="card stack"><h3>${role?esc(role.job)+' · '+esc(role.key||'Transmission'):p.playing?'Équipage':'Spectateur'}</h3>
    ${p.playing&&!f.finishing&&s.phase==='play'?`
    ${s.live&&p.hints&&!p.hint?`<form id="hint" class="stack"><label>Oreillette · ${p.hints} restantes<input id="hintText" required maxlength="120" placeholder="Attends le signal de Cindy !"></label><button>Souffler à mon double</button></form>`:p.hint?'Consigne en attente':''}
    <small>Une utilisation collective par aide et par essai.</small>
    ${!f.sos&&f.board.some(x=>x.includes('？'))?btn('sos','SOS · Révéler un réglage'):''}
    ${!f.repair&&f.hull<100?btn('repair','Réparer la coque · +30'):''}
    ${f.boost?tag('Batterie de secours activée'):f.voted?tag('Vote reçu · '+f.votes+'/'+f.needed):btn('boost','Voter pour la batterie de secours · '+f.votes+'/'+f.needed,'purple')}`:''}</section>`}
    ${messages(s)}</div>`;
}
function flightHost(s){
  const f=s.flight;
  return `<div class="stack">
    <div class="line">${btn('screen','📺 Ouvrir la TV','purple')}${btn('play','Jouer aussi')}${tag(s.demo?'Répétition':Math.max(0,s.cap-s.spent)+' décisions IA restantes sur '+s.cap)}${s.fallback?tag(s.fallback+' décisions locales',true):''}</div>
    <div class="split"><div class="stack">${instruments(s)}
    <div class="line">${f.over?`${f.stage<4&&f.attempt<3?btn('retry','Relancer · Essai '+(f.attempt+1),''):''}${btn('lobby','Rouvrir le salon')}`:
    btn(s.phase==='pause'?'resume':'pause',s.phase==='pause'?'Reprendre':'Pause')+(f.finishing?'':btn('end','Interrompre le vol','danger'))}</div>
    ${f.over?`<p>${esc(f.report.memory)}</p>${awards(f)}`:''}</div>
    <div class="card stack">${f.over?'<h3>Bilan des commandes</h3>'+f.report.stats.map(x=>`<div>${esc(x.name)} · ${x.good} réussies / ${x.errors} ratées · ${x.pages} pages</div>`).join(''):
    '<h3>Équipage au complet</h3>'+f.team.map(x=>`<div>${esc(x.name)} IA · ${x.job} · ${x.key||'Liaison'}</div>`).join('')}
    ${s.chat.slice(-f.team.length).reverse().map(m=>`<div><b>${esc(m.author)}</b> ${esc(m.text)} ${btn('hide','Masquer','alt tiny',m.n)}</div>`).join('')}</div></div></div>`;
}

async function replay(){
  root.className='tele mission';
  nav.innerHTML=btn('full','⛶ Plein écran','alt tiny');
  try{
    const r=await fetch('/replay.json');
    const frames=await r.json();
    let i=0;
    function draw(){
      const frame=frames[i];
      // Aperçu accéléré : une intervention représentative par tour.
      renderFlight({...frame,chat:frame.chat.length?[frame.chat[i%frame.chat.length]]:[]});
      if(i+1<frames.length)setTimeout(()=>{i++;draw()},4100);
      else root.insertAdjacentHTML('beforeend','<p class="center"><a href="?vol=demo">Revoir le vol</a> · <a href="?admin=1">Organiser une partie</a></p>');
    }
    draw();
  }catch{root.textContent='Aperçu indisponible. Recharge la page.'}
}
