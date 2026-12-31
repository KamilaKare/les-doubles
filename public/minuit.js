'use strict';
const $=id=>document.getElementById(id);
const test=location.hash==='#test';
$('test').hidden=!test;
// Le passage à 2027 à Paris a lieu le 31 décembre à 23 h UTC.
const target=test?Date.now()+12000:Date.parse('2027-01-01T00:00:00+01:00');
const pad=n=>String(n).padStart(2,'0');
let previous;
function tick(){
 const n=Math.max(0,Math.ceil((target-Date.now())/1000));
 if(n===previous)return;
 if(n===0){
  document.body.className='win';
  $('title').textContent='Bonne année !';
  $('clock').textContent='2027';
  $('sub').textContent='✦ Santé, amour et bonheur ✦';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)fireworks();
 }else if(n<=10){
  document.body.className='final';
  $('clock').textContent=n;
  $('sub').textContent='Tous ensemble !';
 }else{
  document.body.className='';
  $('clock').textContent=[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(pad).join(':');
 }
 previous=n;
}
function fireworks(){
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 let particles=[],last=performance.now(),next=last,end=last+60000;
 function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(canvas.width!==innerWidth||canvas.height!==innerHeight){canvas.width=innerWidth;canvas.height=innerHeight}
  ctx.clearRect(0,0,innerWidth,innerHeight);
  if(now>=next&&now<end){
   const x=(.06+Math.random()*.88)*innerWidth,y=(.07+Math.random()*.6)*innerHeight;
   const color=['#ffd071','#fff6cb','#ff978d','#a6d9ff'][Math.floor(Math.random()*4)];
   for(let i=0;i<110;i++){
    const angle=Math.random()*2*Math.PI,speed=(.06+Math.random()*.32)*Math.min(innerWidth,innerHeight);
    particles.push({x,y,vx:speed*Math.cos(angle),vy:speed*Math.sin(angle),life:.8+Math.random(),color});
   }
   next=now+250+Math.random()*370;
  }
  ctx.globalCompositeOperation='lighter';
  for(const p of particles){
   ctx.globalAlpha=Math.max(0,Math.min(1,p.life));ctx.strokeStyle=p.color;ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(p.x,p.y);p.x+=p.vx*dt;p.y+=p.vy*dt;
   p.vy+=115*dt;p.life-=dt;ctx.lineTo(p.x,p.y);ctx.stroke();
  }
  particles=particles.filter(p=>p.life>0);
  if(now<end||particles.length)requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
let lock;
async function awake(){
 if(!document.hidden&&(!lock||lock.released)){
  try{lock=await navigator.wakeLock?.request('screen')}catch{}
 }
}
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
 $('full').blur();
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
 awake();
};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'});
document.addEventListener('visibilitychange',()=>{tick();awake()});
tick();setInterval(tick,100);awake();
