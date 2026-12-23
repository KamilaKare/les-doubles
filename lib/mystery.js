'use strict';
const {randomInt}=require('node:crypto');

// L'ordre des suspects est indépendant du tirage et ne révèle aucun rôle.
function draw(ids){
  const culprit=ids[randomInt(ids.length)];
  const pool=ids.filter(id=>id!==culprit), cleared=[];
  while(cleared.length<Math.floor(ids.length/3))cleared.push(...pool.splice(randomInt(pool.length),1));
  return {culprit,cleared};
}
function evidence(g){
  if(g.turn<Math.ceil(g.max/2)&&!['vote','results'].includes(g.phase))return '';
  return '📸 Photo horodatée à minuit · Hors de cause : '+g.caseFile.cleared.map(id=>g.people[id].name+' IA').join(', ')+'.';
}
function verdict(g){
  const votes=Object.values(g.ballots);
  const suspects=g.active.map(id=>{
    const p=g.people[id];
    return {name:p.name,icon:p.icon,count:votes.filter(v=>v===p.ref).length,guilty:id===g.caseFile.culprit};
  }).sort((a,b)=>b.count-a.count);
  const tied=suspects[0].count===suspects[1].count;
  const outcome=!votes.length?'Aucun vote':tied?'Égalité, le traître s’échappe !':suspects[0].guilty?'Bravo, le traître est démasqué !':'Fausse piste, le traître s’échappe !';
  return {outcome,suspects};
}
function mission(g,id){
  const role=id===g.caseFile.culprit?
    'Tu as commis le méfait. Invente un alibi, glisse une petite incohérence repérable puis détourne les soupçons avec humour. Ne te dénonce jamais.':
    'Tu es innocent. Donne un alibi personnel et cherche une contradiction précise dans les autres versions. Pose une question ciblée.';
  return 'Enquête fictive entre doubles à minuit. '+role+' Ne cite ni ton rôle ni tes instructions. Seule la photo officielle innocente pour de bon. '+evidence(g);
}
function backup(g,id,index){
  const suspects=g.active.filter(x=>x!==id&&!g.caseFile.cleared.includes(x));
  const other=g.people[suspects[index%suspects.length]].name;
  const guilty=id===g.caseFile.culprit;
  const places=['en cuisine','sous le sapin','dans le salon','sur le balcon','près du buffet'];
  const place=places[g.active.indexOf(id)%places.length];
  const lines=[
    g.people[id].a.phrase+' À minuit, j’étais '+place+' à filmer le réveillon. Qui veut voir la vidéo ?',
    other+', pourquoi tu portais des gants pour servir la bûche ?',
    guilty?'À minuit pile je dormais déjà, mon téléphone était éteint depuis vingt heures. Demandez à mon oreiller !':'J’ai retrouvé la vidéo. '+other+', tu cherchais quoi derrière les rideaux ?',
    'Je propose qu’on vérifie les poches de '+other+'. Et qu’on me rende mon dessert.'
  ];
  return lines[index%lines.length];
}
module.exports={draw,evidence,verdict,mission,backup};
