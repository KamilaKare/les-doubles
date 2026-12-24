'use strict';
// Scénario de démonstration public, fabriqué hors ligne avec le simulateur du jeu.
const sim=require('../lib/flight'),fs=require('node:fs');
const names=['Lola','Noé','Lou','Sacha','Léa'];
const g={people:Object.fromEntries(names.map(name=>[name,{name,a:{role:0,tactic:1,topic:'Noël',fault:1,cash:0,style:1}}]))};
sim.launch(g,names);
const frames=[];
function frame(){
 const flight=sim.snapshot(g,'');
 const chat=g.chat.slice(-5).map(m=>({author:m.by+' IA',text:m.text}));
 frames.push({flight,chat,phase:g.phase,turn:g.turn,demo:true});
}
(async()=>{
 frame();
 while(g.phase==='play'){
   const answers=await Promise.all(sim.duty(g).map(x=>sim.decide(g,x,false)));
   sim.resolve(g,answers,(s,text,by)=>s.chat.push({text,by}));frame();
 }
 fs.writeFileSync('public/replay.json',JSON.stringify(frames));
})();
