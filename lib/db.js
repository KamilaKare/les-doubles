'use strict';
// En local uniquement, le serveur de répétition utilise une base éphémère.
const rooms=new Map(), presence=new Map(), hits=new Map();
async function rpc(name,args) {
  if(process.env.LD_LOCAL==='1'&&!process.env.VERCEL) {
    const {k,v,d,who,bucket,cap}=args;
    const row=rooms.get(k);
    if(name==='limit'){
      const id=bucket+Math.floor(Date.now()/60000);
      hits.set(id,1+(hits.get(id)||0)); return hits.get(id)<=cap;
    }
    if(name==='read'){
      if(!row)return null;
      if(row.g.people[who])presence.set(k+who,Date.now());
      return {...structuredClone(row),online:Object.keys(row.g.people).filter(x=>Date.now()-presence.get(k+x)<40000)};
    }
    if((row?.v||0)!==v)return false;
    if(d===null)rooms.delete(k); else rooms.set(k,{v:v+1,g:structuredClone(d)});
    return true;
  }
  const base=(process.env.SUPABASE_URL||'').replace(/\/$/,'');
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)||!process.env.SUPABASE_SECRET_KEY)throw Error();
  const response=await fetch(base+'/rest/v1/rpc/ld_'+name,{
    method:'POST',headers:{apikey:process.env.SUPABASE_SECRET_KEY,'Content-Type':'application/json'},
    body:JSON.stringify(args),signal:AbortSignal.timeout(6000),redirect:'error',cache:'no-store'
  });
  if(!response.ok)throw Error();
  return response.json();
}
module.exports=rpc;
