'use strict';
// Répétition locale sans Supabase. Seul cet ordinateur est autorisé.
const http=require('node:http'),fs=require('node:fs');
const api=require('./api/game'),quiz=require('./api/quiz');
if(!process.env.LD_TEST_DB)process.env.LD_LOCAL='1';
const localKey=process.env.ADMIN_KEY?'':require('node:crypto').randomBytes(18).toString('hex');
process.env.ADMIN_KEY ||= localKey;
const types={'/quiz.html':'text/html','/quiz.css':'text/css','/quiz.js':'text/javascript','/':'text/html','/style.css':'text/css','/replay.json':'application/json','/flight.js':'text/javascript','/app.js':'text/javascript','/qr.js':'text/javascript'};
http.createServer(async(req,res)=>{
  const path=req.url.split('?')[0].replace(/^\/quiz$/, '/quiz.html');
  if(path==='/api/game'||path==='/api/quiz'){
    let data='';for await(const chunk of req)data+=chunk;
    req.body=data;return (path==='/api/quiz'?quiz:api)(req,res);
  }
  if(!Object.hasOwn(types,path)){res.writeHead(404);res.end();return}
  res.setHeader('content-type',types[path]+'; charset=utf-8');
  res.end(fs.readFileSync(__dirname+'/public'+(path==='/'?'/index.html':path)));
}).listen(3145,'127.0.0.1',()=>console.log('http://127.0.0.1:3145 · clé temporaire locale uniquement',localKey));
