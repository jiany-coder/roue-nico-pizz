const ADMIN_HASH='304204fc68dcea64d76d05f402f2ccfa3381663e2f03545fa94e2956c5a45cd0';
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const ok=async r=>(await sha(r.headers.get('x-admin-key')||''))===ADMIN_HASH;
export async function onRequestGet({request,env}){
  if(!await ok(request))return json({error:'auth'},401);
  const rows=[];let cursor;
  do{const l=await env.WHEEL.list({prefix:'p:',cursor});
    const vals=await Promise.all(l.keys.map(k=>env.WHEEL.get(k.name)));
    l.keys.forEach((k,i)=>{try{rows.push({code:k.name.slice(2),...JSON.parse(vals[i])});}catch(e){}});
    cursor=l.list_complete?null:l.cursor;}while(cursor);
  rows.sort((a,b)=>b.at-a.at);
  return json({rows});
}
export async function onRequestPost({request,env}){
  if(!await ok(request))return json({error:'auth'},401);
  const {code,redeemed}=await request.json().catch(()=>({}));
  const raw=code&&await env.WHEEL.get('p:'+String(code).toUpperCase());
  if(!raw)return json({error:'notfound'},404);
  const p=JSON.parse(raw);p.redeemed=redeemed?Date.now():0;
  await env.WHEEL.put('p:'+String(code).toUpperCase(),JSON.stringify(p));
  return json({ok:true});
}
